"""One place that decides which provider, models and endpoints the pipeline uses.

Chat (generation, grading, quiz) and embeddings are configured separately:

* Chat goes to OpenAI when OPENAI_API_KEY is set, else Claude when
  ANTHROPIC_API_KEY is set, else Groq, else Gemini. Groq and Gemini expose
  OpenAI-compatible endpoints; Claude goes through the official anthropic SDK.
* Embeddings go to the provider's own embedding model, unless RAG_EMBED_BASE_URL
  points at a local OpenAI-compatible server (llama.cpp's llama-server). Groq has
  no embedding model, so with Groq an open model runs inside the app (fastembed).
"""

from __future__ import annotations

import os

from langchain_openai import ChatOpenAI, OpenAIEmbeddings

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/"
GROQ_BASE_URL = "https://api.groq.com/openai/v1"
LOCAL_EMBED_BASE_URL = "http://127.0.0.1:8081/v1"

DEFAULTS = {
    "openai": {"chat": "gpt-4o-mini", "embedding": "text-embedding-3-small"},
    # Stable models recommended in Google's model list as of Dec 2026; override with env vars.
    "gemini": {"chat": "gemini-3.5-flash-lite", "embedding": "gemini-embedding-001"},
    # Groq serves open-weight chat models only; embeddings run locally.
    # gpt-oss-120b is Groq's strongest model on the free developer plan (Dec 2026);
    # llama-3.3-70b-versatile moved to Enterprise-only and now returns 404.
    "groq": {"chat": "openai/gpt-oss-120b", "embedding": "nomic-embed-text-v1.5"},
    # Anthropic has no embedding model either; embeddings run locally.
    "anthropic": {"chat": "claude-sonnet-5-5", "embedding": "nomic-embed-text-v1.5"},
}


def provider() -> str:
    """'openai', 'groq' or 'gemini', from RAG_PROVIDER or whichever key is set (else 'groq')."""
    forced = os.getenv("RAG_PROVIDER", "").strip().lower()
    if forced in DEFAULTS:
        return forced
    if os.getenv("OPENAI_API_KEY", "").strip():
        return "openai"
    if os.getenv("ANTHROPIC_API_KEY", "").strip():
        return "anthropic"
    if os.getenv("GROQ_API_KEY", "").strip():
        return "groq"
    if os.getenv("GEMINI_API_KEY", "").strip():
        return "gemini"
    # No key at all: default to the free setup (Groq chat + local embeddings).
    return "groq"


def base_url() -> str | None:
    explicit = os.getenv("RAG_BASE_URL", "").strip()
    if explicit:
        return explicit
    return {"gemini": GEMINI_BASE_URL, "groq": GROQ_BASE_URL}.get(provider())


def embedding_backend() -> str:
    """'server' (local OpenAI-compatible server), 'fastembed' (in-process) or the chat provider."""
    if os.getenv("RAG_EMBED_BASE_URL", "").strip():
        return "server"
    forced = os.getenv("RAG_EMBEDDINGS", "").strip().lower()
    if forced in ("fastembed", "server"):
        return forced
    # Groq and Anthropic have no embedding model: run one inside the app (works on Streamlit Cloud).
    return "fastembed" if provider() in ("groq", "anthropic") else provider()


def embeddings_are_local() -> bool:
    return embedding_backend() in ("fastembed", "server")


def embed_base_url() -> str | None:
    """Where embeddings are computed when they go over HTTP (None for in-process)."""
    backend = embedding_backend()
    if backend == "server":
        return os.getenv("RAG_EMBED_BASE_URL", "").strip() or LOCAL_EMBED_BASE_URL
    if backend == "fastembed":
        return None
    return base_url()


def chat_model_name() -> str:
    return os.getenv("RAG_CHAT_MODEL", "").strip() or DEFAULTS[provider()]["chat"]


FASTEMBED_MODEL = "nomic-ai/nomic-embed-text-v1.5-Q"


def embedding_model_name() -> str:
    explicit = os.getenv("RAG_EMBEDDING_MODEL", "").strip()
    if explicit:
        return explicit
    backend = embedding_backend()
    if backend == "fastembed":
        return FASTEMBED_MODEL
    if backend == "server":
        return DEFAULTS["groq"]["embedding"]
    return DEFAULTS[provider()]["embedding"]


class _Reply:
    def __init__(self, content: str):
        self.content = content


class ClaudeChat:
    """Claude through the official anthropic SDK, with the one method the pipeline uses.

    The pipeline only calls ``model.invoke(prompt)`` and reads ``.content``.
    Claude Sonnet 5.5 thinks adaptively by default and rejects temperature, so neither is
    sent; effort is set explicitly. On a safety refusal the API re-runs the request
    on a fallback model (``fallbacks: "default"``).
    """

    def __init__(self, model: str, api_key: str):
        import anthropic

        self.model = model
        self._client = anthropic.Anthropic(api_key=api_key)

    def invoke(self, prompt: str) -> _Reply:
        response = self._client.beta.messages.create(
            model=self.model,
            max_tokens=16000,
            output_config={"effort": os.getenv("RAG_CLAUDE_EFFORT", "medium")},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            messages=[{"role": "user", "content": prompt}],
        )
        if response.stop_reason == "refusal":
            raise RuntimeError("Claude declined this request (refusal).")
        return _Reply("".join(b.text for b in response.content if b.type == "text"))


def make_chat_model(api_key: str):
    if provider() == "anthropic" and not os.getenv("RAG_BASE_URL", "").strip():
        return ClaudeChat(chat_model_name(), api_key)
    return ChatOpenAI(model=chat_model_name(), temperature=0, api_key=api_key, base_url=base_url())


def _nomic(model: str) -> bool:
    return "nomic" in model.lower()


class PrefixedEmbeddings(OpenAIEmbeddings):
    """Nomic embedding models expect task prefixes on queries and documents."""

    def embed_documents(self, texts, chunk_size=None, **kwargs):
        return super().embed_documents([f"search_document: {t}" for t in texts], chunk_size, **kwargs)

    def embed_query(self, text, **kwargs):
        return super().embed_query(f"search_query: {text}", **kwargs)


_FASTEMBED_CACHE: dict[str, object] = {}


class FastEmbedEmbeddings:
    """In-process ONNX embeddings (fastembed); same interface as LangChain embeddings.

    The model (~130 MB for nomic-embed-text-v1.5-Q) downloads once, then is cached
    on disk and kept in memory for the life of the process.
    """

    def __init__(self, model: str):
        self.model_name = model
        if model not in _FASTEMBED_CACHE:
            from fastembed import TextEmbedding

            _FASTEMBED_CACHE[model] = TextEmbedding(model_name=model)
        self._model = _FASTEMBED_CACHE[model]

    def _embed(self, texts):
        # Normalise to unit length so Chroma's L2 distance ranks exactly like cosine.
        out = []
        for vector in self._model.embed(list(texts), batch_size=16):
            norm = float((vector * vector).sum()) ** 0.5 or 1.0
            out.append((vector / norm).tolist())
        return out

    def embed_documents(self, texts):
        prefix = "search_document: " if _nomic(self.model_name) else ""
        return self._embed(prefix + t for t in texts)

    def embed_query(self, text):
        prefix = "search_query: " if _nomic(self.model_name) else ""
        return self._embed([prefix + text])[0]


def make_embeddings(api_key: str | None):
    backend = embedding_backend()
    model = embedding_model_name()
    if backend == "fastembed":
        return FastEmbedEmbeddings(model)
    url = embed_base_url()
    if backend == "openai" and not os.getenv("RAG_BASE_URL"):
        return OpenAIEmbeddings(model=model, api_key=api_key)
    local = backend == "server"
    cls = PrefixedEmbeddings if _nomic(model) else OpenAIEmbeddings
    # Non-OpenAI endpoints take plain strings, not tiktoken token arrays, and smaller batches.
    return cls(
        model=model,
        # A local llama-server needs no key; the client still requires a value.
        api_key="local" if local else api_key,
        base_url=url,
        check_embedding_ctx_length=False,
        chunk_size=int(os.getenv("RAG_EMBEDDING_BATCH", "32" if local else "100")),
    )
