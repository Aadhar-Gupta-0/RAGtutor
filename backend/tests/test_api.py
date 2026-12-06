import api
from fastapi.testclient import TestClient


def test_token_required_when_configured(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "secret")
    client = TestClient(api.app)
    assert client.get("/health").status_code == 401
    assert client.get("/health", headers={"x-rag-token": "wrong"}).status_code == 401
    assert client.get("/health", headers={"x-rag-token": "secret"}).status_code == 200


def test_open_when_no_token(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    assert TestClient(api.app).get("/health").status_code == 200


def test_seed_indexes_supported_files_but_not_readme(monkeypatch, tmp_path):
    (tmp_path / "README.md").write_text("folder notes")
    (tmp_path / "chapter1.pdf").write_bytes(b"%PDF")
    (tmp_path / "notes.txt").write_text("text")
    (tmp_path / "image.png").write_bytes(b"png")
    indexed = []
    monkeypatch.setattr(api, "SEED_DIR", str(tmp_path))
    monkeypatch.setattr(api, "get_openai_api_key", lambda: "key")
    monkeypatch.setattr(api.service, "index_file", lambda path, key: indexed.append(path.name) or {"status": "indexed"})
    monkeypatch.setattr(api, "seed_status", {"state": "pending", "results": []})
    api._seed_course_folder()
    assert indexed == ["chapter1.pdf", "notes.txt"]
    assert api.seed_status["state"] == "done"


def test_ask_adds_general_answer_only_when_refused(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    monkeypatch.setattr(api, "_require_key", lambda: "key")
    monkeypatch.setattr(api, "general_answer", lambda q, k: "General: " + q)
    monkeypatch.delenv("RAG_GENERAL_FALLBACK", raising=False)
    client = TestClient(api.app)
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": "x", "refused": True, "citations": [], "trace": []})
    assert client.post("/ask", json={"question": "Who won?"}).json()["general_answer"] == "General: Who won?"
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": "x", "refused": False, "citations": [], "trace": []})
    assert client.post("/ask", json={"question": "radian?"}).json()["general_answer"] is None
