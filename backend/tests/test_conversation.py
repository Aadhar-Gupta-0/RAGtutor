from rag import conversation


def test_route_turn_cleans_model_output(monkeypatch):
    monkeypatch.setattr(conversation, "_call", lambda prompt, key: {
        "mode": "chat", "reply": "Hi Aadhar!", "query": "",
        "remember": ["The student's name is Aadhar.", "the student's name is aadhar.", "", "Known fact."],
    })
    turn = conversation.route_turn("hi I'm Aadhar", [], ["Known fact."], "key")
    assert turn == {"mode": "chat", "reply": "Hi Aadhar!", "query": "hi I'm Aadhar", "remember": ["The student's name is Aadhar."]}


def test_route_turn_falls_back_to_course_on_bad_output(monkeypatch):
    monkeypatch.setattr(conversation, "_call", lambda prompt, key: {"mode": "chat", "reply": ""})
    assert conversation.route_turn("what is a radian", [], [], "key")["mode"] == "course"
    monkeypatch.setattr(conversation, "_call", lambda prompt, key: {})
    turn = conversation.route_turn("what is a radian", [], [], "key")
    assert turn["mode"] == "course" and turn["query"] == "what is a radian"


def test_prompt_carries_history_and_memory(monkeypatch):
    seen = {}
    monkeypatch.setattr(conversation, "_call", lambda prompt, key: seen.setdefault("p", prompt) and {})
    history = conversation.clean_history([{"role": "user", "content": "period of sine?"}, {"role": "system", "content": "x"}])
    conversation.route_turn("and cosine?", history, ["The student's name is Aadhar."], "key")
    assert "Student: period of sine?" in seen["p"] and "Aadhar" in seen["p"] and "system" not in seen["p"]


def test_clean_history_keeps_recent_turns():
    turns = [{"role": "user", "content": str(i)} for i in range(30)]
    kept = conversation.clean_history(turns)
    assert len(kept) == conversation.MAX_TURNS and kept[-1]["content"] == "29"
