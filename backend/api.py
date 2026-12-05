"""FastAPI service exposing the agentic RAG tutor to the whiteboard frontend.

Run:  uvicorn api:app --port 8000   (from the backend folder)
"""

from __future__ import annotations

from dotenv import load_dotenv

load_dotenv()  # before importing rag.*, which reads model settings from the environment

from pathlib import Path  # noqa: E402
from typing import Any  # noqa: E402

from fastapi import FastAPI, File, HTTPException, UploadFile  # noqa: E402
from fastapi.concurrency import run_in_threadpool  # noqa: E402
from pydantic import BaseModel, Field  # noqa: E402

from rag import service  # noqa: E402
from rag.config import UPLOAD_DIR, get_openai_api_key  # noqa: E402
from rag.ingest import SUPPORTED_EXTENSIONS  # noqa: E402
from rag.quiz import generate_quiz_question, grade_quiz_answer  # noqa: E402

MAX_UPLOAD_BYTES = 50 * 1024 * 1024

app = FastAPI(title="RAGtutor API", version="1.0.0")


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


class QuizRequest(BaseModel):
    topic: str | None = Field(default=None, max_length=500)


class GradeRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=4000)
    source_chunks: list[dict[str, Any]]


def _require_key() -> str:
    key = get_openai_api_key()
    if not key:
        raise HTTPException(503, "OPENAI_API_KEY is not set for the backend (backend/.env).")
    return key


@app.get("/health")
def health() -> dict[str, Any]:
    return {"ok": True, "openai_key_configured": bool(get_openai_api_key())}


@app.get("/documents")
def documents() -> dict[str, Any]:
    return {"documents": service.list_documents()}


@app.post("/documents")
async def upload_documents(files: list[UploadFile] = File(...)) -> dict[str, Any]:
    key = _require_key()
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    results = []
    for upload in files:
        name = Path(upload.filename or "").name
        if not name or Path(name).suffix.lower() not in SUPPORTED_EXTENSIONS:
            results.append({"filename": name, "status": "rejected", "reason": "unsupported file type"})
            continue
        data = await upload.read()
        if len(data) > MAX_UPLOAD_BYTES:
            results.append({"filename": name, "status": "rejected", "reason": "file larger than 50 MB"})
            continue
        saved = UPLOAD_DIR / name
        saved.write_bytes(data)
        try:
            results.append(await run_in_threadpool(service.index_file, saved, key))
        except Exception as error:  # surface extraction/embedding failures per file
            results.append({"filename": name, "status": "error", "reason": str(error)})
    return {"results": results}


@app.delete("/documents/{filename}")
def delete_document(filename: str) -> dict[str, Any]:
    removed = service.delete_document(filename, UPLOAD_DIR)
    return {"filename": filename, "chunks_removed": removed}


@app.post("/ask")
async def ask(request: AskRequest) -> dict[str, Any]:
    key = _require_key()
    return await run_in_threadpool(service.ask, request.question.strip(), key)


@app.post("/quiz")
async def quiz(request: QuizRequest) -> dict[str, Any]:
    key = _require_key()
    return await run_in_threadpool(generate_quiz_question, request.topic, key)


@app.post("/quiz/grade")
async def grade(request: GradeRequest) -> dict[str, Any]:
    key = _require_key()
    return await run_in_threadpool(
        grade_quiz_answer, request.question, request.answer, request.source_chunks, key
    )
