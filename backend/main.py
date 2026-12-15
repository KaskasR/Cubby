"""Cubby backend: a small FastAPI server wrapping Cognee.

    GET  /health  -> is the server up, is a key configured, which datasets exist
    POST /ask     -> answer a question with Cognee recall, plus the source and dataset behind it

Run from the repo root:  .venv/bin/uvicorn main:app --app-dir backend --port 8000
"""
import logging
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from cognee_setup import cognee, dataset_name_for, source_files
from mock_api import router as mock_router

logger = logging.getLogger("cubby")

app = FastAPI(title="Cubby backend", version="0.1.0")

# The web app runs on localhost:3000 during the demo. Override with WEB_ORIGIN if needed.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("WEB_ORIGIN", "http://localhost:3000")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# MOCK routes for the rest of the contract (PLAN.md section 4). Lane B replaces them one by one.
app.include_router(mock_router)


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
    """dataset name -> source file name, for every sample file in data/."""
    return {dataset_name_for(p): p.name for p in source_files()}


@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "llm_key_configured": bool(os.getenv("LLM_API_KEY")),
        "datasets": sorted(_known_sources()),
        "mock": False,
    }


@app.post("/ask", response_model=AskResponse)
async def ask(req: AskRequest) -> AskResponse:
    if not os.getenv("LLM_API_KEY"):
        raise HTTPException(status_code=503, detail="No LLM key configured. Add LLM_API_KEY to .env and restart.")

    sources = _known_sources()
    try:
        results = await cognee.recall(req.question, datasets=list(sources), session_id=req.session_id)
    except Exception:
        logger.exception("Cognee recall failed")
        raise HTTPException(status_code=502, detail="Memory lookup failed. Check the backend logs.")

    memory = [
        MemorySource(
            dataset=r.dataset_name or "unknown",
            source=sources.get(r.dataset_name or "", "unknown"),
            text=r.text,
        )
        for r in results
        if getattr(r, "text", None)
    ]
    if not memory:
        raise HTTPException(status_code=404, detail="Nothing in memory answers that yet. Load the sample data first.")

    main = memory[0]
    return AskResponse(answer=main.text, dataset=main.dataset, source=main.source, memory=memory)
