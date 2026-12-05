from rag import llm


def _clear(monkeypatch):
    for name in ("OPENAI_API_KEY", "GEMINI_API_KEY", "RAG_PROVIDER", "RAG_BASE_URL", "RAG_CHAT_MODEL", "RAG_EMBEDDING_MODEL"):
        monkeypatch.delenv(name, raising=False)


def test_gemini_key_selects_gemini_endpoint_and_models(monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("GEMINI_API_KEY", "g")
    assert llm.provider() == "gemini"
    assert llm.base_url() == llm.GEMINI_BASE_URL
    assert llm.chat_model_name() == "gemini-3.5-flash-lite"
    assert llm.embedding_model_name() == "gemini-embedding-001"


def test_openai_key_wins_and_uses_default_endpoint(monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("GEMINI_API_KEY", "g")
    monkeypatch.setenv("OPENAI_API_KEY", "o")
    assert llm.provider() == "openai"
    assert llm.base_url() is None
    assert llm.chat_model_name() == "gpt-4o-mini"


def test_env_overrides_models(monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("GEMINI_API_KEY", "g")
    monkeypatch.setenv("RAG_CHAT_MODEL", "gemini-3.8-flash")
    assert llm.chat_model_name() == "gemini-3.8-flash"


def test_config_falls_back_to_gemini_key(monkeypatch):
    from rag.config import get_openai_api_key
    _clear(monkeypatch)
    monkeypatch.setenv("GEMINI_API_KEY", "g-key")
    assert get_openai_api_key() == "g-key"
