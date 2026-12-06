"""FastAPI service exposing the Athenix agentic RAG tutor to the whiteboard frontend.

Run:  uvicorn api:app --port 8000   (from the backend folder)
"""

from __future__ import annotations

from dotenv import load_dotenv

load_dotenv()  # before importing rag.*, which reads model settings from the environment

import os  # noqa: E402
import shutil  # noqa: E402
from pathlib import Path  # noqa: E402

# The textbook index ships with the repo (embedded in-app with fastembed), so a fresh
# host answers at once instead of re-embedding the dataset. It is copied to a working
# folder first so uploads never modify the committed copy.
_HERE = Path(__file__).resolve().parent
USING_SHIPPED_INDEX = False
if not os.getenv("RAG_DATA_DIR") and (_HERE / "index" / "chroma").is_dir():
    _work = _HERE / "data" / "athenix"
    if not (_work / "chroma").is_dir():
        shutil.copytree(_HERE / "index", _work, dirs_exist_ok=True, ignore=shutil.ignore_patterns("uploads"))
    os.environ["RAG_DATA_DIR"] = str(_work)
    os.environ.setdefault("RAG_EMBEDDINGS", "fastembed")
    USING_SHIPPED_INDEX = True

import hmac  # noqa: E402
import logging  # noqa: E402
import threading  # noqa: E402
from contextlib import asynccontextmanager  # noqa: E402
from typing import Any, Literal  # noqa: E402

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile  # noqa: E402
from fastapi.concurrency import run_in_threadpool  # noqa: E402
from pydantic import BaseModel, Field  # noqa: E402

from rag import llm, service  # noqa: E402
from rag.config import UPLOAD_DIR, get_openai_api_key  # noqa: E402
from rag.conversation import clean_history, clean_memory, history_block, memory_block, route_turn  # noqa: E402
from rag.ingest import SUPPORTED_EXTENSIONS  # noqa: E402
from rag.quiz import generate_quiz_question, grade_quiz_answer  # noqa: E402
from rag.tutor import board_lesson, general_answer, general_fallback_enabled, studio_generate  # noqa: E402

MAX_UPLOAD_BYTES = 50 * 1024 * 1024
API_TOKEN = os.getenv("RAG_API_TOKEN", "")
# The shipped index already holds the course files. Seeding would re-index them all, because
# file hashes differ between a Windows and a Linux checkout (line endings), and re-embedding
# 25 files on a 512 MB instance runs it out of memory.
SEED_DIR = "" if USING_SHIPPED_INDEX else os.getenv("RAG_SEED_DIR", "")
log = logging.getLogger("athenix")
seed_status: dict[str, Any] = {"state": "disabled" if not SEED_DIR else "pending", "results": []}


def _seed_course_folder() -> None:
    """Index every supported file in RAG_SEED_DIR. Already-indexed files are skipped by hash,
    so this is cheap after the first run and rebuilds the index on hosts without a persistent disk."""
    key = get_openai_api_key()
    folder = Path(SEED_DIR)
    if not key or not folder.is_dir():
        seed_status["state"] = "skipped: missing OPENAI_API_KEY or seed folder"
        return
    seed_status["state"] = "indexing"
    for path in sorted(folder.iterdir()):
        if path.suffix.lower() not in SUPPORTED_EXTENSIONS or path.name.lower() == "readme.md":
            continue
        try:
            seed_status["results"].append(service.index_file(path, key))
        except Exception as error:  # keep seeding the other files
            log.exception("Seeding %s failed", path.name)
            seed_status["results"].append({"filename": path.name, "status": "error", "reason": str(error)})
    seed_status["state"] = "done"


@asynccontextmanager
async def lifespan(_: FastAPI):
    if SEED_DIR:
        threading.Thread(target=_seed_course_folder, daemon=True).start()
    yield


def require_token(x_rag_token: str = Header(default="")) -> None:
    """When RAG_API_TOKEN is set, only callers that send it (the frontend proxy) are served."""
    if API_TOKEN and not hmac.compare_digest(x_rag_token.encode(), API_TOKEN.encode()):
        raise HTTPException(401, "Missing or invalid X-RAG-Token.")


app = FastAPI(title="Athenix API", version="1.1.0", lifespan=lifespan, dependencies=[Depends(require_token)])


class ChatTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=8000)


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    # Conversation memory: recent turns of this chat and facts the student asked Athenix to keep.
    history: list[ChatTurn] = Field(default_factory=list, max_length=60)
    memory: list[str] = Field(default_factory=list, max_length=40)


class QuizRequest(BaseModel):
    topic: str | None = Field(default=None, max_length=500)


class GradeRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=4000)
    source_chunks: list[dict[str, Any]]


class BoardRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=300)
    question: str | None = Field(default=None, max_length=1000)
    board: list[dict[str, Any]] = Field(default_factory=list, max_length=200)
    source: str | None = Field(default=None, max_length=300)


class StudioRequest(BaseModel):
    kind: Literal["notes", "flashcards", "quiz"]
    topic: str = Field(min_length=1, max_length=300)
    source: str | None = Field(default=None, max_length=300)
    count: int = Field(default=8, ge=3, le=15)


def _require_key() -> str:
    key = get_openai_api_key()
    if not key:
        raise HTTPException(503, "No API key: set ANTHROPIC_API_KEY, GEMINI_API_KEY or OPENAI_API_KEY for the backend.")
    return key


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "ok": True,
        "openai_key_configured": bool(get_openai_api_key()),  # kept for older frontends
        "key_configured": bool(get_openai_api_key()),
        "provider": llm.provider(),
        "chat_model": llm.chat_model_name(),
        "embedding_model": llm.embedding_model_name(),
        "seed": {"state": seed_status["state"], "files": len(seed_status["results"])},
    }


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
    message = request.question.strip()
    history = clean_history([t.model_dump() for t in request.history])
    memory = clean_memory(request.memory)

    # One call reads the conversation: small talk is answered directly; anything else is
    # rewritten into a standalone question for the grounded pipeline below.
    try:
        turn = await run_in_threadpool(route_turn, message, history, memory, key)
    except Exception:  # the router is a convenience: never let it block an answer
        log.exception("Conversation router failed; answering the message as a question")
        turn = {"mode": "course", "reply": "", "query": message, "remember": []}

    if turn["mode"] == "chat":
        return {
            "question": message, "answer": turn["reply"], "refused": False, "citations": [], "trace": [],
            "general_answer": None, "mode": "chat", "query": None, "remember": turn["remember"],
        }

    query = turn["query"]
    result = await run_in_threadpool(service.ask, query, key)
    # The course comes first. When it does not cover the question, add a general-knowledge
    # answer that the app labels as such; the grounded refusal itself is kept.
    result["general_answer"] = None
    if result["refused"] and general_fallback_enabled():
        context = ""
        if history or memory:
            context = (
                f"What you know about the student:\n{memory_block(memory)}\n\n"
                f"Conversation so far:\n{history_block(history)}"
            )
        result["general_answer"] = await run_in_threadpool(general_answer, query, key, context)
    result.update(question=message, mode="course", query=query if query != message else None, remember=turn["remember"])
    return result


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


@app.post("/board/lesson")
async def lesson(request: BoardRequest) -> dict[str, Any]:
    key = _require_key()
    return await run_in_threadpool(
        board_lesson, request.topic.strip(), key, (request.question or "").strip() or None, request.board,
        request.source,
    )


@app.post("/studio/generate")
async def studio(request: StudioRequest) -> dict[str, Any]:
    key = _require_key()
    return await run_in_threadpool(
        studio_generate, request.kind, request.topic.strip(), key, request.source, request.count
    )
