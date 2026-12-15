"""Cubby backend: a small FastAPI server wrapping Cognee.

    GET  /health  -> is the server up, is a key configured, which datasets exist
    POST /ask     -> answer a question with Cognee recall, plus the source and dataset behind it

Run from the repo root:  .venv/bin/uvicorn main:app --app-dir backend --port 8000
"""
import asyncio
from contextlib import asynccontextmanager
from datetime import datetime, timezone
import logging
import os
import signal

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ask_service import ask as ask_question, known_sources
import build_history
import memory
import exam_service
import plan_service

logger = logging.getLogger("cubby")

@asynccontextmanager
async def lifespan(_: FastAPI):
    task = asyncio.create_task(_load_checkpoints())  # in the background, so the server starts at once
    yield
    task.cancel()


async def _load_checkpoints() -> None:
    try:
        await build_history.sync()
    except Exception:
        logger.exception("Could not load the checkpoint into build_history")


app = FastAPI(title="Cubby backend", version="0.1.0", lifespan=lifespan)

# The web app runs on localhost:3000 during the demo. Override with WEB_ORIGIN if needed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("WEB_ORIGIN", "http://localhost:3000")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# MOCK routes for the rest of the contract (PLAN.md section 4). Lane B replaces them one by one.


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    session_id: str | None = Field(default=None, max_length=200)


class MemorySource(BaseModel):
    dataset: str  # Cognee dataset name, one per source file
    source: str  # the sample file the dataset was loaded from, e.g. incident_note.md
    text: str  # what Cognee recalled from that dataset


class AskResponse(BaseModel):
    answer: str
    dataset: str  # dataset of the main answer
    source: str  # source file of the main answer
    memory: list[MemorySource]  # every recall result, so the UI can show the memory behind the answer


def _known_sources() -> dict[str, str]:
    return known_sources()


async def _raise_if_empty() -> None:
    """When memory is empty, say so plainly instead of a generic failure."""
    if await memory.is_empty():
        raise HTTPException(status_code=404, detail="Memory is empty. Load the sample data first.")


@app.get("/health")
async def health() -> dict:
    try:
        datasets = sorted(d.name for d in await memory.cognee.datasets.list_datasets())
    except Exception:
        datasets = sorted(_known_sources())
    return {
        "status": "ok",
        "llm_key_configured": bool(os.getenv("LLM_API_KEY")),
        "datasets": datasets,
        "mock": False,
    }


@app.post("/ask", response_model=AskResponse)
async def ask(req: AskRequest) -> AskResponse:
    if not os.getenv("LLM_API_KEY"):
        raise HTTPException(status_code=503, detail="No LLM key configured. Add LLM_API_KEY to .env and restart.")

    try:
        result = await ask_question(req.question, req.session_id)
    except Exception:
        logger.exception("Memory lookup failed")
        await _raise_if_empty()
        raise HTTPException(status_code=502, detail="Memory lookup failed. Please try again.")
    if not result:
        raise HTTPException(status_code=404, detail="Memory is empty. Load the sample data first.")
    return AskResponse(**result)


class NoteIn(BaseModel):
    teacher_id: str = Field(..., pattern="^(rivera|chen)$")
    student_id: str = Field(..., min_length=1, max_length=40)
    text: str = Field(..., min_length=1, max_length=1000)


@app.post("/notes", status_code=201)
async def add_note(body: NoteIn) -> dict:
    """Save a teacher's note into the teacher_notes dataset in Cognee (takes ~15-60 s)."""
    try:
        note = await memory.add_note(body.teacher_id, body.student_id.lower(), body.text)
    except Exception:
        logger.exception("Saving note failed")
        raise HTTPException(status_code=502, detail="We couldn't save that note. Please try again.")
    return {"note": note, "mock": False}


@app.get("/students/{student_id}")
async def student(student_id: str, memory_on: bool = Query(True, alias="memory")) -> dict:
    if not memory_on:
        return {"student": {"id": student_id, "name": student_id.capitalize()}, "tests": [], "skills": [],
                "strengths": [], "helped_before": [], "try_next": None, "notes": [],
                "memory": {"enabled": False, "lookups": 0}, "mock": False}
    try:
        page = await memory.student_page(student_id.lower())
    except Exception:
        logger.exception("Student page failed")
        await _raise_if_empty()
        raise HTTPException(status_code=502, detail="Memory lookup failed. Please try again.")
    if page is None:
        raise HTTPException(status_code=404, detail="We don't know that student yet.")
    lookups = page.pop("lookups")
    saved = page.pop("saved")
    return {**page, "try_next": plan_service.try_next(student_id.lower(), saved), "memory": {"enabled": True, "lookups": lookups}, "mock": False}


@app.post("/reset")
async def reset() -> dict:
    """Restore the pre-demo memory. The backend stops, ./dev.sh restores the saved snapshot and starts it again."""
    from cognee_setup import REPO_ROOT

    if not (REPO_ROOT / ".snapshots").exists():
        raise HTTPException(status_code=409, detail="No saved memory to restore yet.")
    (REPO_ROOT / ".reset-requested").write_text("reset")
    asyncio.get_running_loop().call_later(0.5, os.kill, os.getpid(), signal.SIGINT)
    return {"status": "ok", "mock": False}


@app.get("/teachers")
def teachers() -> dict:
    return {"teachers": [{"id": k, "name": n, "grade": g} for k, (n, g) in memory.TEACHERS.items()], "mock": False}


@app.get("/class")
async def class_roster(memory_on: bool = Query(True, alias="memory")) -> dict:
    if not memory_on:
        return {"class_name": "Room 4", "students": [], "memory": {"enabled": False, "lookups": 0}, "mock": False}
    lk = memory.Lookups()
    try:
        students = memory.roster(memory.parse_tests(await memory.chunks("student_tests", "students", lk)))
    except Exception:
        logger.exception("Class roster failed")
        await _raise_if_empty()
        raise HTTPException(status_code=502, detail="Memory lookup failed. Please try again.")
    return {"class_name": "Room 4", "students": students, "memory": {"enabled": True, "lookups": lk.count}, "mock": False}


@app.post("/plan")
async def plan(file: UploadFile = File(...), memory_on: bool = Form(True, alias="memory")) -> dict:
    text = (await file.read(200_000)).decode("utf-8", errors="replace")
    name = (file.filename or "syllabus.md")[:100]
    try:
        if not memory_on:  # memory off: no Cognee calls at all
            return {"units": plan_service.memory_off_units(text), "generic_advice": await plan_service.generic_advice(text),
                    "memory": {"enabled": False, "lookups": 0}, "agent": "planner", "mock": False}
        lk = memory.Lookups()
        units = await plan_service.build_units(text, name, lk)
    except Exception:
        logger.exception("Planning failed")
        await _raise_if_empty()
        raise HTTPException(status_code=502, detail="We couldn't build the plan. Please try again.")
    return {"units": units, "generic_advice": [], "memory": {"enabled": True, "lookups": lk.count},
            "agent": "planner", "mock": False}


class DecisionIn(BaseModel):
    teacher_id: str = Field(..., pattern="^(rivera|chen)$")
    decision: str = Field(..., pattern="^(approve|reject)$")


@app.post("/suggestions/{suggestion_id}/decision")
async def decide(suggestion_id: str, body: DecisionIn) -> dict:
    """Save the teacher's decision in the teaching_results dataset in Cognee (takes ~15 s)."""
    sug = plan_service.SUGGESTIONS.get(suggestion_id)
    if not sug:
        raise HTTPException(status_code=404, detail="That suggestion isn't available any more. Plan again to get a fresh one.")
    status = "approved" if body.decision == "approve" else "rejected"
    teacher = memory.TEACHERS[body.teacher_id][0]
    try:
        await memory.save_result("DECISION", {
            "at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "suggestion_id": sug["id"],
            "student_id": sug["student_id"], "status": status, "teacher": teacher, "text": sug["text"], "why": sug["why"],
            "replaces": sug.get("replaces"), "sources": sug["sources"], "agent": sug["agent"], "created_at": sug["created_at"]})
    except Exception:
        logger.exception("Saving decision failed")
        raise HTTPException(status_code=502, detail="We couldn't save that decision. Please try again.")
    sug["status"] = status
    plan_service.save_suggestions()
    return {"suggestion": sug, "mock": False}


@app.post("/exams")
async def exams(file: UploadFile = File(...), memory_on: bool = Form(True, alias="memory")) -> dict:
    text = (await file.read(200_000)).decode("utf-8", errors="replace")
    try:
        if not memory_on:  # memory off: no Cognee calls, so nothing to compare the exam with
            exam = exam_service.parse_exam(text)
            return {"exam": {"id": exam["id"], "label": exam["label"], "date": exam["date"]}, "rows": [],
                    "memory": {"enabled": False, "lookups": 0}, "agent": "checker", "mock": False}
        lk = memory.Lookups()
        result = await exam_service.check(text, lk)
    except ValueError:
        raise HTTPException(status_code=422, detail="That doesn't look like an exam file. Please upload the exam table.")
    except Exception:
        logger.exception("Exam check failed")
        await _raise_if_empty()
        raise HTTPException(status_code=502, detail="We couldn't check that exam. Please try again.")
    return {**result, "memory": {"enabled": True, "lookups": lk.count}, "agent": "checker", "mock": False}


class BuildAskIn(BaseModel):
    question: str = Field(..., min_length=1, max_length=1000)


@app.post("/build/ask")
async def build_ask(body: BuildAskIn) -> dict:
    """How was this built? Answered from the Entire checkpoint loaded into the build_history dataset."""
    try:
        result = await build_history.ask(body.question)
    except Exception:
        logger.exception("Build question failed")
        raise HTTPException(status_code=502, detail="Memory lookup failed. Please try again.")
    if not result:
        raise HTTPException(status_code=404, detail="No decision checkpoint has been added to memory yet.")
    lookups = result.pop("lookups")
    return {**result, "memory": {"enabled": True, "lookups": lookups}, "mock": False}
