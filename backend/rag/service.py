"""High-level operations shared by the HTTP API, the Streamlit UI and the eval script."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from rag.chunking import chunk_documents
from rag.dedup import compute_file_hash, is_file_indexed, load_indexed_files, mark_file_indexed, save_indexed_files
from rag.graph import NOT_FOUND_ANSWER
from rag.ingest import SUPPORTED_EXTENSIONS, extract_text_from_file
from rag.rag import _extract_citation_keys, _normalize_page, run_agentic_rag
from rag.vectorstore import delete_chunks_for_source, index_chunks


def index_file(path: Path, openai_api_key: str | None = None) -> dict[str, Any]:
    """Extract, chunk, embed and store one saved file. Skips exact re-uploads."""
    if path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {path.suffix}")
    file_hash = compute_file_hash(path)
    if is_file_indexed(file_hash):
        return {"filename": path.name, "status": "skipped", "reason": "already indexed", "chunks": 0}

    sections = extract_text_from_file(path)
    chunks = chunk_documents(sections)
    delete_chunks_for_source(path.name)
    indexed = index_chunks(chunks, openai_api_key=openai_api_key)
    if indexed > 0:
        mark_file_indexed(file_hash, path.name)
        _drop_older_registry_entries(path.name, keep_hash=file_hash)
        return {"filename": path.name, "status": "indexed", "sections": len(sections), "chunks": indexed}
    return {"filename": path.name, "status": "empty", "reason": "no extractable text", "chunks": 0}


def list_documents() -> list[dict[str, Any]]:
    registry = load_indexed_files()
    return sorted(
        ({"filename": entry["filename"], "indexed_at": entry["indexed_at"], "hash": file_hash}
         for file_hash, entry in registry.items()),
        key=lambda item: item["filename"].lower(),
    )


def delete_document(filename: str, upload_dir: Path) -> int:
    removed = delete_chunks_for_source(filename)
    _drop_older_registry_entries(filename, keep_hash=None)
    saved = upload_dir / Path(filename).name
    if saved.exists():
        saved.unlink()
    return removed


def ask(question: str, openai_api_key: str | None = None) -> dict[str, Any]:
    """Run the agentic RAG graph and return the answer with resolved citations."""
    result = run_agentic_rag(question, openai_api_key=openai_api_key)
    answer: str = result["answer"]
    trace: list[dict[str, Any]] = result["trace"]
    refused = NOT_FOUND_ANSWER in answer

    final_chunks = trace[-1]["retrieved_chunks"] if trace else []
    by_key = {
        (str(c["metadata"].get("source", "")).strip(), _normalize_page(c["metadata"].get("page")),
         int(c["metadata"].get("chunk_id", -1))): c
        for c in final_chunks
    }
    citations = []
    for source, page, chunk_id in sorted(_extract_citation_keys(answer)):
        chunk = by_key.get((source, page, chunk_id))
        citations.append(
            {
                "source": source,
                "page": int(page) if page.isdigit() else None,
                "chunk_id": chunk_id,
                "text": chunk["text"] if chunk else None,
                "verified": chunk is not None,
            }
        )

    return {
        "question": question,
        "answer": answer,
        "refused": refused,
        "citations": citations,
        "trace": [
            {
                "attempt": step["attempt"],
                "query": step["query"],
                "decision": step["decision"],
                "reason": step["reason"],
                "rewritten_query": step["rewritten_query"],
                "retrieved": [
                    {
                        "source": c["metadata"].get("source"),
                        "page": c["metadata"].get("page"),
                        "chunk_id": c["metadata"].get("chunk_id"),
                        "distance": c.get("distance"),
                        "matched_by": c.get("matched_by", ["semantic"]),
                    }
                    for c in step["retrieved_chunks"]
                ],
            }
            for step in trace
        ],
    }


def _drop_older_registry_entries(filename: str, keep_hash: str | None) -> None:
    registry = load_indexed_files()
    pruned = {h: e for h, e in registry.items() if e.get("filename") != filename or h == keep_hash}
    if len(pruned) != len(registry):
        save_indexed_files(pruned)
