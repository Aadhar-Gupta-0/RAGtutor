from rag import llm


def _clear(monkeypatch):
    for name in ("OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GROQ_API_KEY", "GEMINI_API_KEY", "RAG_PROVIDER", "RAG_BASE_URL", "RAG_EMBED_BASE_URL", "RAG_EMBEDDINGS", "RAG_CHAT_MODEL", "RAG_EMBEDDING_MODEL"):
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


def test_groq_key_uses_groq_chat_and_in_process_embeddings(monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("GROQ_API_KEY", "q")
    assert llm.provider() == "groq"
    assert llm.base_url() == llm.GROQ_BASE_URL
    assert llm.embedding_backend() == "fastembed"
    assert llm.embed_base_url() is None
    assert llm.embedding_model_name() == llm.FASTEMBED_MODEL


def test_embed_server_url_selects_prefixed_server_embeddings(monkeypatch):
    _clear(monkeypatch)
    monkeypatch.setenv("GROQ_API_KEY", "q")
    monkeypatch.setenv("RAG_EMBED_BASE_URL", "http://127.0.0.1:8081/v1")
    assert llm.embedding_backend() == "server"
    emb = llm.make_embeddings("q")
    assert isinstance(emb, llm.PrefixedEmbeddings)
    assert emb.openai_api_key.get_secret_value() == "local"


def test_anthropic_key_selects_claude_with_local_embeddings(monkeypatch):
    from rag.config import get_openai_api_key
    _clear(monkeypatch)
    monkeypatch.setenv("GROQ_API_KEY", "groq-key")
    monkeypatch.setenv("ANTHROPIC_API_KEY", "claude-key")
    assert llm.provider() == "anthropic"
    assert llm.chat_model_name() == "claude-sonnet-5-5"
    assert llm.embedding_backend() == "fastembed"
    assert get_openai_api_key() == "claude-key"


def test_claude_chat_sends_effort_and_returns_only_text(monkeypatch):
    from types import SimpleNamespace as NS
    _clear(monkeypatch)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "claude-key")
    calls = {}

    def fake_create(**kwargs):
        calls.update(kwargs)
        return NS(stop_reason="end_turn", content=[NS(type="thinking", thinking=""), NS(type="text", text='{"decision": "answer"}')])

    model = llm.make_chat_model("claude-key")
    assert isinstance(model, llm.ClaudeChat)
    monkeypatch.setattr(model._client.beta.messages, "create", fake_create)
    assert model.invoke("grade this").content == '{"decision": "answer"}'
    assert calls["model"] == "claude-sonnet-5-5"
    assert calls["output_config"] == {"effort": "medium"}
    assert calls["fallbacks"] == "default"
    assert "temperature" not in calls and "thinking" not in calls
