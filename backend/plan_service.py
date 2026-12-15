"""POST /plan: from an uploaded syllabus, which students need help in each unit, and why.

Everything about students comes from Cognee at runtime (recalled tests, notes, skill map).
With memory off nothing here calls Cognee.
"""
import asyncio
import re

import memory as mem
from llm import complete

NOT_STRONG = ("shaky", "gap")


def norm(s: str) -> str:
    return re.sub(r"[^a-z]+", " ", s.lower().replace("&", " and ")).strip()


def parse_syllabus(text: str) -> list[dict]:
    units = []
    for r in text.splitlines():
        cells = [c.strip() for c in r.strip().strip("|").split("|")]
        m = re.match(r"Unit (\d+): (.+)", cells[0]) if r.startswith("|") and cells else None
        if m:
            units.append({"id": f"unit-{m.group(1)}", "name": cells[0], "title": m.group(2),
                          "topics": cells[2] if len(cells) > 2 else ""})
    return units


def latest(tests: list[dict], student_id: str, skill_name: str):
    """The student's most recent score for a skill: (level, correct, total, test) or None."""
    for t in reversed(tests):
        sc = t["scores"].get(student_id, {}).get(skill_name)
        if sc:
            return mem.level_for(sc[0]), sc[0], sc[1], t
    return None


def test_source(t: dict) -> dict:
    return {"dataset": "student_tests", "kind": "test", "label": t["full_label"], "date": t["date"]}


async def build_units(syllabus_text: str, lookups: mem.Lookups) -> list[dict]:
    units = parse_syllabus(syllabus_text)
    tests = mem.parse_tests(await mem.chunks("student_tests", "scores", lookups))
    people = mem.roster(tests)
    skill_names = sorted({s for t in tests for s in t["skills"]})
    out = []
    for u in units:
        # v1: no skill map. A unit can only be matched to a skill the tests measure directly.
        topic = norm(u["title"])
        own = [s for s in skill_names if norm(s) in topic]
        flagged, strong = [], []
        for p in people:
            rows = [(s, latest(tests, p["id"], s)) for s in own]
            weak = [(s, r) for s, r in rows if r and r[0] in NOT_STRONG]
            if weak:
                flagged.append({
                    "student": p,
                    "reason": f"{p['name']} was {weak[0][1][0]} in {weak[0][0]}.",
                    "skills": [{"skill": {"id": mem.skill_id(s), "name": s}, "level": r[0],
                                "score": {"correct": r[1], "total": r[2]}} for s, r in weak],
                    "sources": [test_source(weak[0][1][3])], "suggestion": None})
            else:
                strong.append(p)
        out.append({"id": u["id"], "name": u["name"], "builds_on": [], "needs_help": flagged,
                    "already_strong": strong,
                    "message": None if flagged else "Nobody needs extra help for this unit."})
    return out
