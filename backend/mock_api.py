"""MOCK endpoints for every contract route in PLAN.md section 4 that isn't real yet.

Every response here has "mock": True, and the UI shows a "Mock data" badge for it.
Lane B: replace each route with real code in another module, then delete it from this file.
No mock may remain on the demo path at the 3:15 freeze.
"""
from datetime import date, datetime, timezone

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

router = APIRouter(tags=["mock"])

TEACHERS = [
    {"id": "rivera", "name": "Ms. Rivera", "grade": "Grade 3"},
    {"id": "chen", "name": "Mr. Chen", "grade": "Grade 4"},
]
STUDENTS = [{"id": s.lower(), "name": s} for s in ["Maya", "Leo", "Sam", "Priya", "Ava", "Noah"]]
_BY_ID = {s["id"]: s for s in STUDENTS}

MULT = {"id": "multiplication", "name": "Multiplication facts"}
DIV = {"id": "division", "name": "Division facts"}
SHAPES = {"id": "shapes", "name": "Shapes"}
PLACE = {"id": "place_value", "name": "Place value"}


def _mem(enabled: bool, lookups: int) -> dict:
    return {"enabled": enabled, "lookups": lookups if enabled else 0}


def _test_source(label: str, day: str) -> dict:
    return {"dataset": "student_tests", "kind": "test", "label": label, "date": day}


def _note_source(author: str, day: str, excerpt: str) -> dict:
    return {"dataset": "teacher_notes", "kind": "note", "label": f"{author}'s note", "date": day, "author": author, "excerpt": excerpt}


SPRING = _test_source("Grade 3 Spring Math Test", "2026-04-21")
SKILL_MAP = {"dataset": "skill_map", "kind": "skill_map", "label": "Skill map: Fractions builds on Multiplication and Division"}


def _suggestion(sid: str, student_id: str, text: str, why: str, sources: list, status: str = "proposed", replaces=None) -> dict:
    return {
        "id": sid, "student_id": student_id, "text": text, "why": why, "sources": sources,
        "status": status, "agent": "coach", "replaces": replaces,
        "created_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }


SUGGESTIONS = {
    "sug-maya-1": _suggestion(
        "sug-maya-1", "maya", "Grid-paper arrays for times tables, 10 minutes three times a week.",
        "Arrays clicked for Maya in Grade 3, and she's strong in shapes.",
        [_note_source("Ms. Rivera", "2026-02-10", "Grid-paper arrays are still working for Maya."), SPRING],
    ),
    "sug-leo-1": _suggestion(
        "sug-leo-1", "leo", "Short partner practice on times tables instead of long worksheets.",
        "Leo does better with a partner; flash cards didn't work for him.",
        [_note_source("Ms. Rivera", "2026-03-05", "Leo does better working with a partner than alone."), SPRING],
    ),
    "sug-sam-1": _suggestion(
        "sug-sam-1", "sam", "Skip-counting songs for the 6s and 7s, and showing each step.",
        "Skip-counting helped Sam remember his facts.",
        [_note_source("Ms. Rivera", "2026-01-14", "Skip-counting songs helped him remember the 6s and 7s."), SPRING],
    ),
}

GENERIC_ADVICE = [
    "Fractions can be hard. Consider reviewing multiplication before Unit 3.",
    "Use visual models like fraction strips.",
]


class NoteIn(BaseModel):
    teacher_id: str
    student_id: str
    text: str


class DecisionIn(BaseModel):
    teacher_id: str
    decision: str


class BuildAskIn(BaseModel):
    question: str


@router.get("/teachers")
def teachers() -> dict:
    return {"teachers": TEACHERS, "mock": True}


@router.get("/class")
def class_roster(memory: bool = True) -> dict:
    return {"class_name": "Room 4", "students": STUDENTS if memory else [], "memory": _mem(memory, 1), "mock": True}


@router.post("/notes", status_code=201)
def add_note(body: NoteIn) -> dict:
    if body.student_id not in _BY_ID:
        raise HTTPException(404, "We don't know that student yet.")
    author = next((t["name"] for t in TEACHERS if t["id"] == body.teacher_id), "Unknown teacher")
    today = date.today().isoformat()
    note = {
        "id": f"note-mock-{int(datetime.now().timestamp())}", "student_id": body.student_id, "text": body.text,
        "author": author, "date": today, "source": _note_source(author, today, body.text),
    }
    return {"note": note, "mock": True}


@router.get("/students/{student_id}")
def student_page(student_id: str, memory: bool = True) -> dict:
    student = _BY_ID.get(student_id)
    if not student:
        raise HTTPException(404, "We don't know that student yet.")
    tests = [
        {"id": "g2-spring", "label": "Grade 2 Spring", "date": "2025-04-22"},
        {"id": "g3-fall", "label": "Grade 3 Fall", "date": "2025-11-14"},
        {"id": "g3-spring", "label": "Grade 3 Spring", "date": "2026-04-21"},
    ]
    if not memory:
        return {"student": student, "tests": [], "skills": [], "strengths": [], "helped_before": [],
                "try_next": None, "notes": [], "memory": _mem(False, 0), "mock": True}
    skills = [
        {"skill": MULT, "first_gap_test_id": "g3-fall", "cells": [
            {"test_id": "g2-spring", "level": "not_tested", "score": None},
            {"test_id": "g3-fall", "level": "shaky", "score": {"correct": 4, "total": 8}},
            {"test_id": "g3-spring", "level": "gap", "score": {"correct": 3, "total": 8}}]},
        {"skill": SHAPES, "first_gap_test_id": None, "cells": [
            {"test_id": t["id"], "level": "strong", "score": {"correct": 8, "total": 8}} for t in tests]},
    ]
    return {
        "student": student, "tests": tests, "skills": skills,
        "strengths": [{"text": "Shapes: strong on every test", "sources": [SPRING]}],
        "helped_before": [{"text": "Drawing arrays as rectangles on grid paper", "teacher": "Ms. Rivera", "date": "2025-10-02",
                           "sources": [_note_source("Ms. Rivera", "2025-10-02", "When she drew arrays as rectangles on grid paper, 6x7 finally clicked.")]}],
        "try_next": SUGGESTIONS.get(f"sug-{student_id}-1"),
        "notes": [{"id": "note-1", "student_id": student_id, "text": "Mock note: grid-paper arrays are still working.",
                   "author": "Ms. Rivera", "date": "2026-02-10",
                   "source": _note_source("Ms. Rivera", "2026-02-10", "Grid-paper arrays are still working.")}],
        "memory": _mem(True, 3), "mock": True,
    }


@router.post("/plan")
async def plan(file: UploadFile = File(...), memory: bool = Form(True)) -> dict:
    await file.read()
    units = [
        {"id": "unit-1", "name": "Unit 1: Place Value & Rounding", "builds_on": [PLACE] if memory else [],
         "needs_help": [{"student": _BY_ID["noah"], "reason": "Place value has been shaky since Grade 2.",
                         "skills": [{"skill": PLACE, "level": "shaky", "score": {"correct": 4, "total": 8}}],
                         "sources": [_test_source("Grade 3 Fall Math Test", "2025-11-14")], "suggestion": None}] if memory else [],
         "already_strong": [], "message": None},
        {"id": "unit-3", "name": "Unit 3: Fractions", "builds_on": [MULT, DIV] if memory else [],
         "needs_help": [
             {"student": _BY_ID[sid], "reason": f"{_BY_ID[sid]['name']}'s multiplication and division were {lvl} on the Grade 3 Spring test.",
              "skills": [{"skill": MULT, "level": lvl, "score": {"correct": c, "total": 8}}],
              "sources": [SPRING, SKILL_MAP], "suggestion": SUGGESTIONS[f"sug-{sid}-1"]}
             for sid, lvl, c in [("maya", "gap", 3), ("leo", "gap", 2), ("sam", "shaky", 4)]
         ] if memory else [],
         "already_strong": [_BY_ID[s] for s in ("priya", "ava", "noah")] if memory else [], "message": None},
        {"id": "unit-4", "name": "Unit 4: Angles & Shapes", "builds_on": [SHAPES] if memory else [], "needs_help": [],
         "already_strong": STUDENTS if memory else [], "message": "Nobody needs extra help for this unit." if memory else None},
    ]
    return {"units": units, "generic_advice": [] if memory else GENERIC_ADVICE,
            "memory": _mem(memory, 4), "agent": "planner", "mock": True}


@router.post("/suggestions/{suggestion_id}/decision")
def decide(suggestion_id: str, body: DecisionIn) -> dict:
    sug = SUGGESTIONS.get(suggestion_id)
    if not sug or body.decision not in ("approve", "reject"):
        raise HTTPException(404, "That suggestion isn't available any more.")
    return {"suggestion": {**sug, "status": "approved" if body.decision == "approve" else "rejected"}, "mock": True}


@router.post("/exams")
async def exams(file: UploadFile = File(...), memory: bool = Form(True)) -> dict:
    await file.read()
    leo_new = _suggestion(
        "sug-leo-2", "leo", "Practice times tables as basketball scoring problems with a partner.",
        "Partner practice alone didn't move his score; Ms. Rivera's newest note says he sticks with scoring problems.",
        [_note_source("Ms. Rivera", date.today().isoformat(), "Leo loves basketball."), SPRING], replaces="sug-leo-1",
    )
    rows = [
        {"student": _BY_ID["maya"], "skill": MULT, "before": {"correct": 3, "total": 8}, "after": {"correct": 7, "total": 8},
         "before_level": "gap", "after_level": "strong", "tried": {**SUGGESTIONS["sug-maya-1"], "status": "approved"},
         "result": "improved", "new_suggestion": None},
        {"student": _BY_ID["leo"], "skill": MULT, "before": {"correct": 2, "total": 8}, "after": {"correct": 2, "total": 8},
         "before_level": "gap", "after_level": "gap", "tried": {**SUGGESTIONS["sug-leo-1"], "status": "approved"},
         "result": "no_change", "new_suggestion": leo_new},
    ] if memory else []
    return {"exam": {"id": "unit3-exam", "label": "Grade 4 Unit 3 Exam", "date": "2026-11-06"}, "rows": rows,
            "memory": _mem(memory, 5), "agent": "checker", "mock": True}


@router.post("/reset")
def reset() -> dict:
    return {"status": "ok", "mock": True}


@router.post("/build/ask")
def build_ask(body: BuildAskIn) -> dict:
    return {"answer": "Mock answer: we tested whether the skill map made the Unit 3 plan better.",
            "sources": [{"dataset": "build_history", "kind": "checkpoint", "label": "Entire checkpoint (mock)"}],
            "memory": _mem(True, 1), "mock": True}
