"""Store and retrieve chunks with ChromaDB and OpenAI embeddings.

This module is the retrieval milestone only. It embeds chunks, saves them in a
persistent local Chroma database, and retrieves similar chunks for a question.
It does not call an LLM or generate answers yet.
"""

from typing import Any

import os

import chromadb
from langchain_openai import OpenAIEmbeddings

from rag.config import CHROMA_DIR, get_openai_api_key
from rag import llm
from rag.llm import make_embeddings
from rag.hybrid import BM25Index, fuse_chunks


COLLECTION_NAME = "agentic_rag_tutor"
HYBRID_ENABLED = os.getenv("RAG_HYBRID", "1") != "0"
# Five 800-character chunks: every labelled section was in the top 3 in our test,
# so 5 leaves margin for multi-part questions while keeping the prompt small.
TOP_K = int(os.getenv("RAG_TOP_K", "5"))

_bm25_cache: dict[str, object] = {"count": -1, "index": None, "ids": [], "docs": [], "metas": []}


def get_vectorstore():
    """Open the persistent Chroma collection used by the app."""
    CHROMA_DIR.mkdir(parents=True, exist_ok=True)

    client = chromadb.PersistentClient(path=str(CHROMA_DIR))
    return client.get_or_create_collection(name=COLLECTION_NAME)


def _get_embeddings(openai_api_key: str | None = None):
    """Create the OpenAI embedding model.

    A UI-provided key is preferred, with .env as a local development fallback.
    """
    api_key = get_openai_api_key(openai_api_key)
    local = llm.embeddings_are_local()

    if not api_key and not local:
        raise ValueError("API key is missing. Add one in the sidebar first.")
    api_key = api_key or "local"

    return make_embeddings(api_key)


def index_chunks(
    chunks: list[dict[str, Any]],
    openai_api_key: str | None = None,
) -> int:
    """Save embedded chunks in the persistent Chroma collection.

    Returns the number of non-empty chunks sent to Chroma.
    """
    collection = get_vectorstore()
    embeddings = _get_embeddings(openai_api_key)

    ids: list[str] = []
    documents: list[str] = []
    metadatas: list[dict[str, Any]] = []

    for chunk in chunks:
        text = str(chunk.get("text", "")).strip()
        metadata = dict(chunk.get("metadata", {}))

        if not text:
            continue

        ids.append(_chunk_id(metadata))
        documents.append(text)
        metadatas.append(_to_chroma_metadata(metadata))

    if not documents:
        return 0

    document_embeddings = embeddings.embed_documents(documents)

    # upsert lets a beginner click the button more than once without duplicate
    # ID errors. Existing chunks with the same ID are replaced.
    collection.upsert(
        ids=ids,
        documents=documents,
        metadatas=metadatas,
        embeddings=document_embeddings,
    )

    return len(documents)


def delete_chunks_for_source(source: str) -> int:
    """Delete existing Chroma chunks for one source filename.

    This is used before re-indexing a file so stale chunks with old metadata do
    not remain in the vector store.
    """
    collection = get_vectorstore()
    existing = collection.get(where={"source": source})
    ids = existing.get("ids", [])

    if not ids:
        return 0

    collection.delete(ids=ids)
    return len(ids)


def retrieve_chunks(
    query: str,
    k: int | None = None,
    openai_api_key: str | None = None,
    source_filters: list[str] | None = None,
) -> list[dict[str, Any]]:
    """Retrieve the top chunks: semantic + BM25 keyword search fused with RRF."""
    k = k or TOP_K
    semantic = semantic_retrieve(query, k, openai_api_key, source_filters)
    if not HYBRID_ENABLED:
        return semantic
    keyword = keyword_retrieve(query, k, source_filters)
    return fuse_chunks(semantic, keyword, limit=k)


def keyword_retrieve(
    query: str,
    k: int = 8,
    source_filters: list[str] | None = None,
) -> list[dict[str, Any]]:
    """BM25 keyword search over every stored chunk (index rebuilt when it changes)."""
    if not query.strip():
        return []
    collection = get_vectorstore()
    count = collection.count()
    if _bm25_cache["count"] != count:
        stored = collection.get(include=["documents", "metadatas"])
        _bm25_cache.update(
            count=count,
            ids=stored.get("ids", []),
            docs=stored.get("documents", []) or [],
            metas=stored.get("metadatas", []) or [],
            index=BM25Index(stored.get("documents", []) or []),
        )
    index = _bm25_cache["index"]
    if index is None:
        return []
    results: list[dict[str, Any]] = []
    allowed = set(source_filters or [])
    for position in index.top_k(query, k * 4):
        metadata = _from_chroma_metadata(_bm25_cache["metas"][position])
        if allowed and metadata["source"] not in allowed:
            continue
        results.append(
            {
                "id": _bm25_cache["ids"][position],
                "text": _bm25_cache["docs"][position],
                "metadata": metadata,
                "distance": None,
            }
        )
        if len(results) >= k:
            break
    return results


def semantic_retrieve(
    query: str,
    k: int = 8,
    openai_api_key: str | None = None,
    source_filters: list[str] | None = None,
) -> list[dict[str, Any]]:
    """Retrieve the nearest chunks by embedding similarity."""
    if not query.strip():
        return []

    collection = get_vectorstore()
    embeddings = _get_embeddings(openai_api_key)
    query_embedding = embeddings.embed_query(query)

    query_kwargs: dict[str, Any] = {
        "query_embeddings": [query_embedding],
        "n_results": k,
        "include": ["documents", "metadatas", "distances"],
    }

    if source_filters:
        if len(source_filters) == 1:
            query_kwargs["where"] = {"source": source_filters[0]}
        else:
            query_kwargs["where"] = {"source": {"$in": source_filters}}

    results = collection.query(**query_kwargs)

    retrieved_chunks: list[dict[str, Any]] = []
    ids = results.get("ids", [[]])[0]
    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for chunk_key, text, metadata, distance in zip(ids, documents, metadatas, distances):
        retrieved_chunks.append(
            {
                "id": chunk_key,
                "text": text,
                "metadata": _from_chroma_metadata(metadata),
                "distance": distance,
            }
        )

    return retrieved_chunks


def _chunk_id(metadata: dict[str, Any]) -> str:
    """Build a stable Chroma ID from chunk metadata."""
    source = metadata.get("source", "unknown")
    page = metadata.get("page")
    chunk_id = metadata.get("chunk_id", "0")

    return f"{source}:page-{page}:chunk-{chunk_id}"


def _to_chroma_metadata(metadata: dict[str, Any]) -> dict[str, Any]:
    """Convert app metadata into values Chroma can store."""
    page = metadata.get("page")

    return {
        "source": str(metadata.get("source", "")),
        "page": "" if page is None else page,
        "chunk_id": int(metadata.get("chunk_id", 0)),
    }


def _from_chroma_metadata(metadata: dict[str, Any]) -> dict[str, Any]:
    """Convert Chroma metadata back into the app's simple metadata shape."""
    page = metadata.get("page")

    return {
        "source": metadata.get("source"),
        "page": None if page == "" else page,
        "chunk_id": metadata.get("chunk_id"),
    }
