"""One place that decides which provider, models and endpoint the pipeline uses.

OpenAI is used when OPENAI_API_KEY is set. Otherwise, if GEMINI_API_KEY is set,
the same OpenAI client talks to Google's OpenAI-compatible Gemini endpoint
(https://ai.google.dev/gemini-api/docs/openai), so the rest of the code does not change.
"""

from __future__ import annotations

import os

from langchain_openai import ChatOpenAI, OpenAIEmbeddings

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"

DEFAULTS = {
    "openai": {"chat": "gpt-4o-mini", "embedding": "text-embedding-3-small"},
    # Stable models recommended in Google's model list as of Dec 2026; override with env vars.
    "gemini": {"chat": "gemini-3.5-flash-lite", "embedding": "gemini-embedding-001"},
}


def provider() -> str:
    """'openai' if an OpenAI key is configured, else 'gemini' if a Gemini key is, else 'openai'."""
    forced = os.getenv("RAG_PROVIDER", "").strip().lower()
    if forced in DEFAULTS:
        return forced
    if os.getenv("OPENAI_API_KEY", "").strip():
        return "openai"
    if os.getenv("GEMINI_API_KEY", "").strip():
        return "gemini"
    return "openai"


def base_url() -> str | None:
    explicit = os.getenv("RAG_BASE_URL", "").strip()
    if explicit:
        return explicit
    return GEMINI_BASE_URL if provider() == "gemini" else None


def chat_model_name() -> str:
    return os.getenv("RAG_CHAT_MODEL", "").strip() or DEFAULTS[provider()]["chat"]


def embedding_model_name() -> str:
    return os.getenv("RAG_EMBEDDING_MODEL", "").strip() or DEFAULTS[provider()]["embedding"]


def make_chat_model(api_key: str) -> ChatOpenAI:
    return ChatOpenAI(model=chat_model_name(), temperature=0, api_key=api_key, base_url=base_url())


def make_embeddings(api_key: str) -> OpenAIEmbeddings:
    if provider() == "openai" and not os.getenv("RAG_BASE_URL"):
        return OpenAIEmbeddings(model=embedding_model_name(), api_key=api_key)
    # Non-OpenAI endpoints take plain strings, not tiktoken token arrays, and smaller batches.
    return OpenAIEmbeddings(
        model=embedding_model_name(),
        api_key=api_key,
        base_url=base_url(),
        check_embedding_ctx_length=False,
        chunk_size=int(os.getenv("RAG_EMBEDDING_BATCH", "100")),
    )
