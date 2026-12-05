"""Shared project paths.

Keeping paths in one place makes the beginner version of the app easier to
follow and avoids hard-coding folders across multiple files.
"""

from pathlib import Path

from dotenv import load_dotenv


import os

PROJECT_ROOT = Path(__file__).resolve().parent.parent
# RAG_DATA_DIR lets a host point the index at a persistent disk (e.g. /var/data).
DATA_DIR = Path(os.getenv("RAG_DATA_DIR") or PROJECT_ROOT / "data")
UPLOAD_DIR = DATA_DIR / "uploads"
CHROMA_DIR = DATA_DIR / "chroma"


def get_openai_api_key(ui_key: str | None = None) -> str | None:
    """Return the OpenAI API key from the UI first, then from .env.

    The Streamlit UI key is only kept in session_state and should be passed into
    this function by callers. If no UI key is available, local development can
    still use OPENAI_API_KEY from a .env file.
    """
    if ui_key and ui_key.strip():
        return ui_key.strip()

    load_dotenv()

    import os

    from rag.llm import provider

    # The selected provider's key first (so a Gemini choice never gets a Groq key),
    # then OpenAI, Groq, Gemini (see rag/llm.py for how each is used).
    preferred = {"openai": "OPENAI_API_KEY", "anthropic": "ANTHROPIC_API_KEY", "groq": "GROQ_API_KEY",
                 "gemini": "GEMINI_API_KEY"}[provider()]
    for name in (preferred, "OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GROQ_API_KEY", "GEMINI_API_KEY"):
        env_key = os.getenv(name)
        if env_key and env_key.strip():
            return env_key.strip()

    return None
