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


def _course_router(monkeypatch, query=None):
    monkeypatch.setattr(api, "route_turn", lambda m, h, mem, k: {"mode": "course", "reply": "", "query": query or m, "remember": []})


def test_ask_adds_general_answer_only_when_refused(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    monkeypatch.setattr(api, "_require_key", lambda: "key")
    monkeypatch.setattr(api, "general_answer", lambda q, k, c="": "General: " + q)
    monkeypatch.delenv("RAG_GENERAL_FALLBACK", raising=False)
    _course_router(monkeypatch)
    client = TestClient(api.app)
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": "x", "refused": True, "citations": [], "trace": []})
    assert client.post("/ask", json={"question": "Who won?"}).json()["general_answer"] == "General: Who won?"
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": "x", "refused": False, "citations": [], "trace": []})
    assert client.post("/ask", json={"question": "radian?"}).json()["general_answer"] is None


def test_small_talk_is_answered_without_searching(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    monkeypatch.setattr(api, "_require_key", lambda: "key")
    monkeypatch.setattr(api, "route_turn", lambda m, h, mem, k: {
        "mode": "chat", "reply": "Hi Aadhar! What's your doubt?", "query": m, "remember": ["The student's name is Aadhar."]})
    monkeypatch.setattr(api.service, "ask", lambda q, k: (_ for _ in ()).throw(AssertionError("searched")))
    body = TestClient(api.app).post("/ask", json={"question": "hi my name is aadhar"}).json()
    assert body["mode"] == "chat" and body["answer"].startswith("Hi Aadhar")
    assert body["remember"] == ["The student's name is Aadhar."] and body["citations"] == []


def test_follow_up_is_searched_as_a_standalone_question(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    monkeypatch.setattr(api, "_require_key", lambda: "key")
    seen = {}

    def router(message, history, memory, key):
        seen.update(history=history, memory=memory)
        return {"mode": "course", "reply": "", "query": "What is the period of cosine?", "remember": []}

    monkeypatch.setattr(api, "route_turn", router)
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": q, "refused": False, "citations": [], "trace": []})
    body = TestClient(api.app).post("/ask", json={
        "question": "and cosine?",
        "history": [{"role": "user", "content": "period of sine?"}, {"role": "assistant", "content": "2π"}],
        "memory": ["The student's name is Aadhar."],
    }).json()
    assert body["question"] == "and cosine?" and body["answer"] == "What is the period of cosine?"
    assert body["query"] == "What is the period of cosine?" and body["mode"] == "course"
    assert len(seen["history"]) == 2 and seen["memory"] == ["The student's name is Aadhar."]


def test_router_failure_still_answers(monkeypatch):
    monkeypatch.setattr(api, "API_TOKEN", "")
    monkeypatch.setattr(api, "_require_key", lambda: "key")
    monkeypatch.setattr(api, "route_turn", lambda *a: (_ for _ in ()).throw(RuntimeError("down")))
    monkeypatch.setattr(api.service, "ask", lambda q, k: {"question": q, "answer": "ok", "refused": False, "citations": [], "trace": []})
    assert TestClient(api.app).post("/ask", json={"question": "radian?"}).json()["answer"] == "ok"
