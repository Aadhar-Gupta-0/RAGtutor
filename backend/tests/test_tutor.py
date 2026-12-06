import json

from rag import tutor

PASSAGES = [
    {"n": 1, "source": "5.2_Unit-Circle.md", "page": 1, "chunk_id": 3, "text": "The unit circle has radius 1."},
    {"n": 2, "source": "5.2_Unit-Circle.md", "page": 1, "chunk_id": 4, "text": "sin t is the y-coordinate."},
]


def test_parse_json_handles_fences_and_prose():
    assert tutor.parse_json('```json\n{"a": 1}\n```') == {"a": 1}
    assert tutor.parse_json('Sure! {"a": 2} hope that helps') == {"a": 2}
    assert tutor.parse_json("not json") == {}


def test_verify_lesson_clamps_and_drops_bad_ops():
    raw = {
        "title": "Unit circle",
        "steps": [
            {"say": "Draw the circle.", "cite": [1, 9], "ops": [
                {"op": "ellipse", "id": "c", "cx": 400, "cy": 450, "rx": 900, "ry": 300},
                {"op": "write", "id": "t", "x": 5000, "y": -20, "text": "r = 1", "color": "neon"},
                {"op": "plot", "id": "p", "expr": "__import__('os')", "x": 0, "y": 0},
                {"op": "erase", "id": "e", "target": "missing"},
                {"op": "teleport", "id": "z"},
            ]},
            {"say": "Sine is the height.", "cite": [2], "ops": [
                {"op": "plot", "id": "p2", "expr": "2*sin(x)", "x": 900, "y": 150, "w": 600, "h": 300},
                {"op": "erase", "id": "e2", "target": "t"},
            ]},
        ],
    }
    lesson = tutor.verify_lesson(raw, passage_count=2)
    assert not lesson["declined"]
    first, second = lesson["steps"]
    assert first["cite"] == [1]
    assert [op["op"] for op in first["ops"]] == ["ellipse", "write"]
    circle, text = first["ops"]
    assert circle["rx"] == 400  # cannot extend past the left edge
    assert text["x"] <= tutor.BOARD_W and text["y"] >= 30 and text["color"] == "chalk"
    assert [op["op"] for op in second["ops"]] == ["plot", "erase"]
    assert lesson["verifier"]["fixes"] == 4  # 3 dropped ops + the off-board text pulled back in
    assert text["x"] + tutor.text_box(text)[2] <= tutor.BOARD_W


def test_lesson_without_valid_citations_is_declined():
    raw = {"title": "x", "steps": [{"say": "Made up.", "cite": [7], "ops": []}]}
    lesson = tutor.verify_lesson(raw, passage_count=2)
    assert lesson["declined"] and lesson["steps"] == [] and lesson["message"] == tutor.DECLINE


def test_board_lesson_uses_passages_and_interrupt(monkeypatch):
    prompts = []
    monkeypatch.setattr(tutor, "gather_passages", lambda topic, key, source=None, k=6: PASSAGES)

    class Fake:
        def invoke(self, prompt):
            prompts.append(prompt)
            reply = {"title": "Why", "steps": [{"say": "Because the radius is 1.", "cite": [1],
                                                "ops": [{"op": "line", "id": "a", "x1": 0, "y1": 0, "x2": 10, "y2": 10, "arrow": True}]}]}
            return type("R", (), {"content": json.dumps(reply)})()

    monkeypatch.setattr(tutor, "make_chat_model", lambda key: Fake())
    lesson = tutor.board_lesson("unit circle", "k", question="why radius 1?", board=[{"id": "c", "label": "circle"}])
    assert "interrupted" in prompts[0] and "c: circle" in prompts[0]
    assert lesson["steps"][0]["ops"][0]["arrow"] is True
    assert lesson["passages"] == PASSAGES


def test_board_lesson_declines_without_passages_when_fallback_off(monkeypatch):
    monkeypatch.setenv("RAG_GENERAL_FALLBACK", "0")
    monkeypatch.setattr(tutor, "gather_passages", lambda *a, **k: [])
    assert tutor.board_lesson("cooking", "k")["declined"]


def test_board_lesson_falls_back_to_labelled_general_knowledge(monkeypatch):
    monkeypatch.delenv("RAG_GENERAL_FALLBACK", raising=False)
    monkeypatch.setattr(tutor, "gather_passages", lambda *a, **k: PASSAGES)
    calls = []

    def fake_call(prompt, key):
        calls.append(prompt)
        if "ONLY the numbered passages" in prompt:
            return {"declined": True, "steps": []}
        return {"title": "Photosynthesis", "steps": [{"say": "Plants turn light into sugar.", "cite": [], "ops": [
            {"op": "write", "id": "t", "x": 60, "y": 90, "text": "Photosynthesis", "size": "xl"}]}]}

    monkeypatch.setattr(tutor, "_call", fake_call)
    lesson = tutor.board_lesson("photosynthesis", "k")
    assert len(calls) == 2 and "general knowledge" in calls[1]
    assert lesson["general"] is True and not lesson["declined"] and lesson["passages"] == []
    assert lesson["steps"][0]["cite"] == []


def test_overlapping_text_is_moved_to_free_space():
    raw = {"title": "t", "steps": [{"say": "x", "cite": [1], "ops": [
        {"op": "write", "id": "a", "x": 820, "y": 200, "text": "first line here", "size": "m"},
        {"op": "write", "id": "b", "x": 830, "y": 210, "text": "second line here", "size": "m"},
    ]}]}
    a, b = tutor.verify_lesson(raw, 1)["steps"][0]["ops"]
    assert not tutor._overlap(tutor.text_box(a), tutor.text_box(b))
    assert b["y"] > a["y"]


def test_interrupt_avoids_text_already_on_the_board():
    raw = {"title": "t", "steps": [{"say": "x", "cite": [1], "ops": [
        {"op": "write", "id": "new", "x": 820, "y": 200, "text": "answer", "size": "m"}]}]}
    on_board = {"old": (820.0, 166.0, 300.0, 42.0)}
    new = tutor.verify_lesson(raw, 1, {"old"}, on_board)["steps"][0]["ops"][0]
    assert not tutor._overlap(tutor.text_box(new), on_board["old"])


def test_studio_general_fallback_only_for_free_topics(monkeypatch):
    monkeypatch.delenv("RAG_GENERAL_FALLBACK", raising=False)
    monkeypatch.setattr(tutor, "gather_passages", lambda *a, **k: PASSAGES)

    def fake_call(prompt, key):
        if "Passages:" in prompt:
            return {"declined": True}
        return {"title": "Cells", "cards": [{"front": "Cell?", "back": "Unit of life", "cite": []}]}

    monkeypatch.setattr(tutor, "_call", fake_call)
    general = tutor.studio_generate("flashcards", "cells", "k")
    assert general["general"] is True and len(general["cards"]) == 1
    section = tutor.studio_generate("flashcards", "cells", "k", source="5.2_Unit-Circle.md")
    assert section["declined"] and section["general"] is False


def test_verify_studio_quiz_keeps_only_well_formed_questions():
    raw = {"title": "Quiz", "questions": [
        {"type": "mcq", "question": "Radius?", "options": ["1", "2"], "answer": 0, "cite": [1]},
        {"type": "mcq", "question": "Bad index", "options": ["1", "2"], "answer": 5, "cite": [1]},
        {"type": "tf", "question": "sin is y?", "answer": "true", "cite": [2]},
        {"type": "short", "question": "Define sine.", "answer": "", "cite": [2]},
        {"type": "essay", "question": "?", "cite": [1]},
    ]}
    result = tutor.verify_studio("quiz", raw, 2)
    assert [q["type"] for q in result["questions"]] == ["mcq", "tf"]
    assert result["questions"][1]["answer"] is True and not result["declined"]


def test_verify_studio_flashcards_and_notes():
    cards = tutor.verify_studio("flashcards", {"cards": [{"front": "r?", "back": "1", "cite": [1]}, {"front": "", "back": "x"}]}, 2)
    assert len(cards["cards"]) == 1 and not cards["declined"]
    notes = tutor.verify_studio("notes", {"sections": [{"heading": "H", "points": ["p"], "cite": [3]}]}, 2)
    assert notes["declined"]  # no valid citation anywhere
