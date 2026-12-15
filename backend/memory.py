"""Reading memory back out of Cognee, and writing to it.

Scores, notes and the skill map live only in Cognee. Every read here is a runtime Cognee recall
(raw chunks of the stored documents, so nothing is paraphrased), and `Lookups` counts them so the UI
can show how many memory lookups a response made. Plain code then parses the recalled text and does
the counting (levels, flags). With memory off, none of this runs.
"""
import asyncio
import hashlib
import re
from datetime import date

from cognee.modules.search.types import SearchType

from cognee_setup import cognee

STRONG_MIN, SHAKY_MIN = 6, 4  # Strong 6-8, Shaky 4-5, Gap 0-3 (of 8)

TEACHERS = {"rivera": ("Ms. Rivera", "Grade 3"), "chen": ("Mr. Chen", "Grade 4")}


class Lookups:
    """Counts Cognee calls made while building one response."""

    def __init__(self) -> None:
        self.count = 0


async def chunks(dataset: str, query: str, lookups: Lookups) -> list[str]:
    """Every stored chunk of one dataset, as raw text. One Cognee recall."""
    lookups.count += 1
    results = await cognee.recall(query, query_type=SearchType.CHUNKS, datasets=[dataset], top_k=100, auto_route=False)
    return [r.text for r in results if getattr(r, "text", None)]


def level_for(correct: int) -> str:
    return "strong" if correct >= STRONG_MIN else "shaky" if correct >= SHAKY_MIN else "gap"


def skill_id(name: str) -> str:
    s = re.sub(r"\bfacts\b", "", name.lower())
    return re.sub(r"[^a-z]+", "_", s).strip("_")


# ---- student_tests -------------------------------------------------------------------------------------------

def parse_tests(texts: list[str]) -> list[dict]:
    """[{id,label,date,teacher,skills:[name],scores:{student_id:{skill_name:(correct,total)}}}], oldest first."""
    tests = []
    for text in texts:
        for block in re.split(r"\n(?=## Test )", text):
            m = re.match(r"## Test \d+: (.+?) \((\d{4}-\d\d-\d\d)\)(?:, teacher (.+))?", block)
            if not m:
                continue
            label, day, teacher = m.group(1), m.group(2), (m.group(3) or "").strip()
            rows = [r for r in block.splitlines() if r.startswith("|")]
            if len(rows) < 3:
                continue
            head = [c.strip() for c in rows[0].strip("|").split("|")]
            scores = {}
            for r in rows[2:]:
                cells = [c.strip() for c in r.strip("|").split("|")]
                per = {}
                for name, cell in zip(head[1:], cells[1:]):
                    mm = re.match(r"(\d+)/(\d+)", cell)
                    if mm:
                        per[name] = (int(mm.group(1)), int(mm.group(2)))
                scores[cells[0].lower()] = per
            short = re.sub(r" Math Test$", "", label)
            tid = re.sub(r"[^a-z0-9]+", "-", short.lower()).strip("-")
            tid = re.sub(r"^grade-(\d)-", r"g\1-", tid)
            tests.append({"id": tid, "label": short, "full_label": label, "date": day, "teacher": teacher,
                          "skills": head[1:], "scores": scores})
    return sorted(tests, key=lambda t: t["date"])


def roster(tests: list[dict]) -> list[dict]:
    names: dict[str, str] = {}
    for t in tests:
        for sid in t["scores"]:
            names.setdefault(sid, sid.capitalize())
    return [{"id": i, "name": n} for i, n in names.items()]


# ---- teacher_notes -------------------------------------------------------------------------------------------

NOTE_RE = re.compile(r"^- (\d{4}-\d\d-\d\d) · (.+?)(?: \((Grade \d)\))? · ([^:]+): (.+)$", re.M)


def parse_notes(texts: list[str]) -> list[dict]:
    notes = []
    for text in texts:
        for m in NOTE_RE.finditer(text):
            day, author, grade, who, body = m.groups()
            sid = who.strip().lower()
            nid = "note-" + hashlib.sha256(f"{day}{author}{who}{body}".encode()).hexdigest()[:8]
            notes.append({"id": nid, "student_id": sid, "text": body.strip(), "author": author.strip(), "date": day,
                          "source": {"dataset": "teacher_notes", "kind": "note", "label": f"{author.strip()}'s note",
                                     "date": day, "author": author.strip(), "excerpt": body.strip()}})
    return sorted(notes, key=lambda n: (n["date"], n["id"]), reverse=True)  # newest first


def note_line(teacher_id: str, student_id: str, text: str) -> str:
    name, grade = TEACHERS[teacher_id]
    return f"- {date.today().isoformat()} · {name} ({grade}) · {student_id.capitalize()}: {' '.join(text.split())}"


async def add_note(teacher_id: str, student_id: str, text: str) -> dict:
    line = note_line(teacher_id, student_id, text)
    await cognee.remember(f"Source: teacher_notes (added in the app)\n\n{line}", dataset_name="teacher_notes")
    return parse_notes([line])[0]


# ---- skill_map -----------------------------------------------------------------------------------------------

def parse_skill_map(texts: list[str]) -> dict[str, list[str]]:
    out: dict[str, list[str]] = {}
    for text in texts:
        for r in text.splitlines():
            if r.startswith("|") and not r.startswith("|---") and "Builds on" not in r:
                cells = [c.strip() for c in r.strip("|").split("|")]
                if len(cells) == 2:
                    out[cells[0]] = [] if cells[1].startswith("(none") else [s.strip() for s in cells[1].split(",")]
    return out


# ---- the student page ----------------------------------------------------------------------------------------

HELPED_WORDS = re.compile(r"helped|clicked|working|better|finally|loves|great|quick", re.I)


async def student_page(student_id: str) -> dict | None:
    lk = Lookups()
    t_chunks, n_chunks, saved = await asyncio.gather(
        chunks("student_tests", student_id, lk), chunks("teacher_notes", student_id, lk), results(lk))
    tests = parse_tests(t_chunks)
    people = {s["id"]: s for s in roster(tests)}
    if student_id not in people:
        return None
    notes = [n for n in parse_notes(n_chunks) if n["student_id"] == student_id]
    # skills grid: one row per skill, one cell per test
    names: list[str] = []
    for t in tests:
        names += [s for s in t["skills"] if s not in names]
    skills = []
    for name in names:
        cells, first_gap = [], None
        for t in tests:
            sc = t["scores"].get(student_id, {}).get(name)
            if sc is None:
                cells.append({"test_id": t["id"], "level": "not_tested", "score": None})
                continue
            lvl = level_for(sc[0])
            cells.append({"test_id": t["id"], "level": lvl, "score": {"correct": sc[0], "total": sc[1]}})
            if first_gap is None and lvl in ("shaky", "gap"):
                first_gap = t["id"]
        skills.append({"skill": {"id": skill_id(name), "name": name}, "cells": cells, "first_gap_test_id": first_gap})
    test_src = {t["id"]: {"dataset": "student_tests", "kind": "test", "label": f"{t['full_label']}", "date": t["date"]} for t in tests}
    strengths = []
    for row in skills:
        tested = [c for c in row["cells"] if c["level"] != "not_tested"]
        if tested and all(c["level"] == "strong" for c in tested) and len(tested) >= 2:
            last = tested[-1]
            strengths.append({"text": f"Strong in {row['skill']['name']} ({last['score']['correct']}/{last['score']['total']} on the latest test).",
                              "sources": [test_src[last["test_id"]]]})
    helped = [{"text": n["text"], "teacher": n["author"], "date": n["date"], "sources": [n["source"]]}
              for n in notes if HELPED_WORDS.search(n["text"])]
    return {
        "student": people[student_id],
        "tests": [{"id": t["id"], "label": t["label"], "date": t["date"]} for t in tests],
        "skills": skills, "strengths": strengths, "helped_before": helped,
        "notes": notes, "lookups": lk.count, "saved": saved,
    }


async def remember_syllabus(filename: str, text: str) -> None:
    """Keep an uploaded syllabus in its own dataset, one per source."""
    await cognee.remember(f"Source: {filename}\n\n{text}", dataset_name="syllabus")


# ---- teaching_results: what the teacher decided, and how it turned out ------------------------------------------

RESULT_RE = re.compile(r"^- (DECISION|EXAM) (\{.*\})$", re.M)


async def save_result(kind: str, record: dict) -> None:
    """Append one JSON line to the teaching_results dataset in Cognee."""
    import json

    await cognee.remember(f"Source: teaching_results (written by the app)\n\n- {kind} {json.dumps(record)}",
                          dataset_name="teaching_results")


async def results(lookups: Lookups) -> list[dict]:
    """Every saved decision and exam result, oldest first. Empty if nothing has been saved yet."""
    import json

    try:
        texts = await chunks("teaching_results", "decisions and exam results", lookups)
    except Exception:
        return []
    out = []
    for text in texts:
        for kind, body in RESULT_RE.findall(text):
            try:
                out.append({"kind": kind, **json.loads(body)})
            except ValueError:
                pass
    return sorted(out, key=lambda r: r.get("at", ""))


async def is_empty() -> bool:
    """True when none of the three starting sources has been loaded into Cognee yet."""
    try:
        names = {d.name for d in await cognee.datasets.list_datasets()}
    except Exception as exc:
        # A store that was never created is empty; any other failure is a real error.
        return type(exc).__name__ == "DatabaseNotCreatedError"
    return not ({"student_tests", "teacher_notes", "skill_map"} & names)
