"""Board lessons and Studio material, grounded in retrieved passages.

Both features follow the same pattern as the Q&A agent:

1. retrieve passages for the topic (hybrid search, optionally limited to one section file),
2. ask the chat model for strict JSON that cites passages by number,
3. verify the JSON in code: unknown fields are dropped, coordinates are clamped to the
   board, citations must point at a retrieved passage, and an empty or ungrounded result
   is turned into a decline.

The model never sees anything except the numbered passages, and it is told to decline
when they do not cover the topic.
"""

from __future__ import annotations

import json
import math
import os
import re
from typing import Any

from rag.llm import make_chat_model
from rag.vectorstore import retrieve_chunks

BOARD_W, BOARD_H = 1600, 900
COLORS = {"chalk", "amber", "blue", "green", "pink", "violet"}
SIZES = {"s", "m", "l", "xl"}
MAX_STEPS = 12
MAX_OPS_PER_STEP = 10
DECLINE = "The course materials do not cover this topic."


# --------------------------------------------------------------------------- retrieval

def gather_passages(topic: str, api_key: str, source: str | None = None, k: int = 6) -> list[dict[str, Any]]:
    """Top passages for a topic, numbered from 1 for citation."""
    filters = [source] if source else None
    chunks = retrieve_chunks(topic, k=k, openai_api_key=api_key, source_filters=filters)
    passages = []
    for number, chunk in enumerate(chunks, start=1):
        meta = chunk.get("metadata", {})
        passages.append(
            {
                "n": number,
                "source": meta.get("source"),
                "page": meta.get("page"),
                "chunk_id": meta.get("chunk_id"),
                "text": str(chunk.get("text", "")).strip(),
            }
        )
    return [p for p in passages if p["text"]]


def _passages_block(passages: list[dict[str, Any]]) -> str:
    return "\n\n".join(f"[{p['n']}] ({p['source']}, chunk {p['chunk_id']})\n{p['text']}" for p in passages)


def parse_json(content: str) -> dict[str, Any]:
    """The first JSON object in a model reply (tolerates code fences and prose around it)."""
    text = content.strip()
    fenced = re.search(r"```(?:json)?\s*(.*?)```", text, re.S)
    if fenced:
        text = fenced.group(1).strip()
    try:
        value = json.loads(text)
        return value if isinstance(value, dict) else {}
    except json.JSONDecodeError:
        pass
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end > start:
        try:
            value = json.loads(text[start : end + 1])
            return value if isinstance(value, dict) else {}
        except json.JSONDecodeError:
            return {}
    return {}


def _call(prompt: str, api_key: str) -> dict[str, Any]:
    reply = make_chat_model(api_key).invoke(prompt)
    return parse_json(str(reply.content))


def _cites(value: Any, count: int) -> list[int]:
    """Keep only citation numbers that point at a retrieved passage."""
    if not isinstance(value, list):
        value = [value]
    out: list[int] = []
    for item in value:
        try:
            number = int(item)
        except (TypeError, ValueError):
            continue
        if 1 <= number <= count and number not in out:
            out.append(number)
    return out


def _text(value: Any, limit: int) -> str:
    return str(value or "").strip()[:limit]


# --------------------------------------------------------------------------- board

BOARD_PROMPT = """
You are Athenix Board, a professor teaching at a chalkboard. Teach the topic below
in short steps, drawing as you talk, {source_intro}

Topic: {topic}
{interrupt}
{passages_block}

The board is {w} x {h} units, origin top-left, x to the right, y down.
Return ONLY JSON of this shape:
{{
  "title": "short lesson title",
  "declined": false,
  "steps": [
    {{"say": "one or two spoken sentences", "cite": [1], "ops": [ ...drawing ops... ]}}
  ]
}}

Drawing ops (every op has a unique "id"; colors: chalk, amber, blue, green, pink, violet):
- {{"op":"write","id":"t1","x":80,"y":90,"text":"...","size":"s|m|l|xl","color":"chalk"}}   (x,y = left end of the text baseline; plain-text maths like sin(θ) = opp/hyp)
- {{"op":"line","id":"l1","x1":0,"y1":0,"x2":100,"y2":0,"color":"amber","arrow":false,"dash":false}}
- {{"op":"rect","id":"r1","x":0,"y":0,"w":100,"h":50,"color":"blue"}}
- {{"op":"ellipse","id":"e1","cx":400,"cy":400,"rx":150,"ry":150,"color":"chalk"}}
- {{"op":"plot","id":"p1","expr":"2*sin(x)","x":900,"y":150,"w":600,"h":320,"xmin":-6.3,"xmax":6.3,"ymin":-3,"ymax":3,"color":"amber"}}   (axes with a graph of y = expr; expr may use x, numbers, + - * / ^, sin cos tan sqrt abs log exp, pi)
- {{"op":"erase","id":"x1","target":"t1"}}   and   {{"op":"clear","id":"c1"}}

Layout (follow strictly, the board must stay tidy):
- Title row: one "xl" or "l" title at y about 90, x about 60.
- Left half (x 40 to 760, y 150 to 860) is for the diagram or graph.
- Right half (x 820 to 1560, y 150 to 860) is a column of writing: one line per write op,
  each new line at least 70 units below the previous one (100 below for "l"), at most 32 characters per line.
- A "write" of N characters is about N x 20 units wide at size "m" (N x 27 at "l"); keep it inside its half.
- Labels on a diagram sit beside the point they name, offset by 20 to 40 units, never on top of a line.
- Never draw a line or arrow through text; point at things from the side.
- When the right column is full, "erase" old lines or start the step with a "clear" op.

Rules:
- 4 to 8 steps. Each step: "say" is what you speak; "ops" are drawn while you say it.
- {cite_rule}
- {decline_rule}
""".strip()

GROUNDED = {
    "source_intro": "using ONLY the numbered passages.",
    "cite_rule": "Every step cites the passage numbers that support what it says.",
    "decline_rule": 'Use only facts in the passages. If they do not cover the topic, return {"declined": true, "title": "", "steps": []}.',
}
GENERAL = {
    "source_intro": "from your own general knowledge (the course material does not cover this topic).",
    "cite_rule": 'There are no passages, so every step has "cite": []. Be accurate; never invent sources.',
    "decline_rule": 'If the topic is harmful or not something a teacher would teach, return {"declined": true, "title": "", "steps": []}.',
}

INTERRUPT_BLOCK = """
The student interrupted the lesson with this question: "{question}"
What is already on the board (id: content and position): {board}
Answer the question in 2 to 4 steps. Reuse the board: point at existing items with
new arrows from the side, write only in free space (check the positions above), or start with a "clear" op if the board is full.
""".rstrip()

# Size of each text size in board units; the Caveat chalk font is about 0.45 em wide per character.
TEXT_PX = {"s": 30, "m": 40, "l": 54, "xl": 70}


def text_box(op: dict[str, Any]) -> tuple[float, float, float, float]:
    size = TEXT_PX.get(op.get("size", "m"), 40)
    width = len(str(op.get("text", ""))) * size * 0.45
    return (float(op["x"]), float(op["y"]) - size * 0.85, width, size * 1.05)


def _overlap(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> bool:
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def place_text(op: dict[str, Any], others: list[tuple[float, float, float, float]]) -> bool:
    """Keep text on the board and off other text: move it left to fit, then down (or up) to free space.
    Returns True when the op was moved."""
    moved = False
    box = text_box(op)
    if box[0] + box[2] > BOARD_W - 10:
        op["x"] = round(max(10.0, BOARD_W - 10 - box[2]), 1)
        box = text_box(op)
        moved = True
    if not any(_overlap(box, other) for other in others):
        return moved
    step = box[3] + 14
    original_y = op["y"]
    candidates = [original_y + step * k for k in range(1, 12)] + [original_y - step * k for k in range(1, 12)]
    for y in candidates:
        if not (box[3] + 20 <= y <= BOARD_H - 10):
            continue
        trial = (box[0], y - (original_y - box[1]), box[2], box[3])
        if not any(_overlap(trial, other) for other in others):
            op["y"] = round(y, 1)
            return True
    return moved


def _num(value: Any, default: float, low: float, high: float) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        number = default
    if math.isnan(number) or math.isinf(number):
        number = default
    return round(min(max(number, low), high), 1)


SAFE_EXPR = re.compile(r"^[0-9x+\-*/^().,\s]*(?:(?:sin|cos|tan|sqrt|abs|log|exp|pi)[0-9x+\-*/^().,\s]*)*$")


def verify_op(op: Any, known_ids: set[str], index: int) -> tuple[dict[str, Any] | None, str | None]:
    """Return a cleaned op, or None with the reason it was dropped."""
    if not isinstance(op, dict):
        return None, "op is not an object"
    kind = str(op.get("op", "")).lower()
    op_id = _text(op.get("id"), 40) or f"auto{index}"
    color = op.get("color") if op.get("color") in COLORS else "chalk"
    clean: dict[str, Any] = {"op": kind, "id": op_id}
    if kind == "write":
        text = _text(op.get("text"), 120)
        if not text:
            return None, f"{op_id}: empty text"
        clean.update(
            x=_num(op.get("x"), 80, 0, BOARD_W - 20),
            y=_num(op.get("y"), 80, 30, BOARD_H - 10),
            text=text,
            size=op.get("size") if op.get("size") in SIZES else "m",
            color=color,
        )
    elif kind == "line":
        clean.update(
            x1=_num(op.get("x1"), 0, 0, BOARD_W), y1=_num(op.get("y1"), 0, 0, BOARD_H),
            x2=_num(op.get("x2"), 0, 0, BOARD_W), y2=_num(op.get("y2"), 0, 0, BOARD_H),
            color=color, arrow=bool(op.get("arrow")), dash=bool(op.get("dash")),
        )
    elif kind == "rect":
        x, y = _num(op.get("x"), 0, 0, BOARD_W - 10), _num(op.get("y"), 0, 0, BOARD_H - 10)
        clean.update(x=x, y=y, w=_num(op.get("w"), 100, 10, BOARD_W - x), h=_num(op.get("h"), 60, 10, BOARD_H - y), color=color)
    elif kind == "ellipse":
        cx, cy = _num(op.get("cx"), 400, 0, BOARD_W), _num(op.get("cy"), 400, 0, BOARD_H)
        clean.update(
            cx=cx, cy=cy,
            rx=_num(op.get("rx"), 100, 5, max(5.0, min(cx, BOARD_W - cx))),
            ry=_num(op.get("ry"), 100, 5, max(5.0, min(cy, BOARD_H - cy))),
            color=color,
        )
    elif kind == "plot":
        expr = _text(op.get("expr"), 80).lower()
        if not expr or not SAFE_EXPR.match(expr):
            return None, f"{op_id}: unsupported expression"
        x, y = _num(op.get("x"), 900, 0, BOARD_W - 100), _num(op.get("y"), 150, 0, BOARD_H - 100)
        xmin, xmax = _num(op.get("xmin"), -6.3, -1000, 1000), _num(op.get("xmax"), 6.3, -1000, 1000)
        ymin, ymax = _num(op.get("ymin"), -2, -1000, 1000), _num(op.get("ymax"), 2, -1000, 1000)
        if xmax <= xmin or ymax <= ymin:
            return None, f"{op_id}: empty plot range"
        clean.update(
            expr=expr, x=x, y=y,
            w=_num(op.get("w"), 600, 100, BOARD_W - x), h=_num(op.get("h"), 300, 100, BOARD_H - y),
            xmin=xmin, xmax=xmax, ymin=ymin, ymax=ymax, color=color,
        )
    elif kind == "erase":
        target = _text(op.get("target"), 40)
        if target not in known_ids:
            return None, f"{op_id}: erase of unknown id {target!r}"
        clean["target"] = target
    elif kind == "clear":
        pass
    else:
        return None, f"{op_id}: unknown op {kind!r}"
    return clean, None


def verify_lesson(
    raw: dict[str, Any],
    passage_count: int,
    known_ids: set[str] | None = None,
    known_boxes: dict[str, tuple[float, float, float, float]] | None = None,
    require_cites: bool = True,
) -> dict[str, Any]:
    """Clean a model lesson so the player can trust it; report what was fixed.

    Text that would land on other text is moved to free space. With require_cites, a lesson
    with no valid citation is declined (general-knowledge lessons are labelled instead)."""
    issues: list[str] = []
    ids = set(known_ids or ())
    boxes = dict(known_boxes or {})
    steps = []
    for step in (raw.get("steps") or [])[:MAX_STEPS]:
        if not isinstance(step, dict):
            continue
        say = _text(step.get("say"), 600)
        cite = _cites(step.get("cite", []), passage_count)
        ops = []
        for index, op in enumerate((step.get("ops") or [])[:MAX_OPS_PER_STEP]):
            clean, problem = verify_op(op, ids, len(ids) + index)
            if problem:
                issues.append(problem)
                continue
            if clean["op"] == "clear":
                ids.clear()
                boxes.clear()
            elif clean["op"] == "erase":
                ids.discard(clean["target"])
                boxes.pop(clean["target"], None)
            else:
                while clean["id"] in ids:
                    clean["id"] += "_"
                ids.add(clean["id"])
                if clean["op"] == "write":
                    if place_text(clean, list(boxes.values())):
                        issues.append(f"{clean['id']}: moved text off other text")
                    boxes[clean["id"]] = text_box(clean)
            ops.append(clean)
        if not say and not ops:
            continue
        if require_cites and say and not cite:
            issues.append(f"step {len(steps) + 1}: no valid citation")
        steps.append({"say": say, "cite": cite, "ops": ops})
    grounded = any(step["cite"] for step in steps) or not require_cites
    declined = bool(raw.get("declined")) or not steps or not grounded
    return {
        "title": _text(raw.get("title"), 120),
        "declined": declined,
        "message": DECLINE if declined else "",
        "steps": [] if declined else steps,
        "verifier": {"fixes": len(issues), "issues": issues[:20]},
    }


def general_fallback_enabled() -> bool:
    """Off by default: Athenix answers only from the indexed course material and declines
    everything else. Setting RAG_GENERAL_FALLBACK=1 lets it answer other questions from
    general knowledge, clearly labelled."""
    return os.getenv("RAG_GENERAL_FALLBACK", "0").strip().lower() in ("1", "true", "yes", "on")


def _board_items(board: list[dict[str, Any]]) -> tuple[str, set[str], dict[str, tuple[float, float, float, float]]]:
    summary, ids, boxes = [], set(), {}
    for item in board[:60]:
        item_id = _text(item.get("id"), 40)
        if not item_id:
            continue
        ids.add(item_id)
        summary.append(f"{item_id}: {_text(item.get('label'), 90)}")
        box = item.get("box")
        if item.get("text") and isinstance(box, list) and len(box) == 4:
            try:
                boxes[item_id] = tuple(float(v) for v in box)  # type: ignore[assignment]
            except (TypeError, ValueError):
                pass
    return "; ".join(summary) or "(empty)", ids, boxes


def board_lesson(
    topic: str,
    api_key: str,
    question: str | None = None,
    board: list[dict[str, Any]] | None = None,
    source: str | None = None,
) -> dict[str, Any]:
    """A chalkboard lesson, or a short continuation answering an interruption.

    Grounded in the course first; if the course does not cover it, a general-knowledge
    lesson marked "general": true (no citations), unless the fallback is turned off."""
    summary, ids, boxes = _board_items(board or [])
    interrupt = INTERRUPT_BLOCK.format(question=question.replace('"', "'"), board=summary) if question else ""
    query = f"{topic} {question}" if question else topic
    passages = gather_passages(query, api_key, source)
    lesson: dict[str, Any] = {"declined": True}
    if passages:
        prompt = BOARD_PROMPT.format(
            topic=topic, interrupt=interrupt, w=BOARD_W, h=BOARD_H,
            passages_block="Passages:\n" + _passages_block(passages), **GROUNDED,
        )
        lesson = verify_lesson(_call(prompt, api_key), len(passages), ids, boxes)
        lesson["passages"] = passages
        lesson["general"] = False
    if lesson["declined"] and general_fallback_enabled():
        subject = question or topic
        prompt = BOARD_PROMPT.format(
            topic=subject if not question else topic, interrupt=interrupt, w=BOARD_W, h=BOARD_H,
            passages_block="", **GENERAL,
        )
        general = verify_lesson(_call(prompt, api_key), 0, ids, boxes, require_cites=False)
        if not general["declined"]:
            general.update(passages=[], general=True)
            return general
    if lesson["declined"]:
        return {"title": "", "declined": True, "message": DECLINE, "steps": [], "passages": [],
                "general": False, "verifier": {"fixes": 0, "issues": []}}
    return lesson


def general_answer(question: str, api_key: str, context: str = "") -> str:
    """A plain answer from the model's general knowledge, for questions the course does not cover.

    context is the conversation so far and what Athenix remembers about the student, so the
    answer can follow on naturally (for example use their name); it is never a source of facts.
    """
    prompt = (
        "You are Athenix, a friendly tutor. The student's course materials do not cover this question, "
        "so answer it from your general knowledge: clear, accurate and concise (under 250 words), "
        "using short Markdown paragraphs or a list where it helps. Do not invent citations or sources. "
        "If you are not sure of a fact, say so. Decline only if the request is harmful.\n\n"
        + (f"{context}\n\n" if context else "")
        + f"Question: {question}"
    )
    return str(make_chat_model(api_key).invoke(prompt).content).strip()


# --------------------------------------------------------------------------- studio

STUDIO_PROMPTS = {
    "notes": """
Write concise study notes on the topic below using ONLY the numbered passages.
Return ONLY JSON:
{{"title": "...", "declined": false,
  "sections": [{{"heading": "...", "points": ["...", "..."], "cite": [1, 2]}}],
  "key_terms": [{{"term": "...", "meaning": "...", "cite": [1]}}]}}
Rules: 3 to 6 sections, 2 to 5 short points each, plain-text maths (e.g. sin²θ + cos²θ = 1).
""",
    "flashcards": """
Write {count} flashcards on the topic below using ONLY the numbered passages.
Return ONLY JSON:
{{"title": "...", "declined": false,
  "cards": [{{"front": "a question or term", "back": "the answer, one or two sentences", "cite": [1]}}]}}
Rules: one idea per card; mix definitions, formulas and short worked facts; plain-text maths.
""",
    "quiz": """
Write a {count}-question quiz on the topic below using ONLY the numbered passages.
Return ONLY JSON:
{{"title": "...", "declined": false,
  "questions": [
    {{"type": "mcq", "question": "...", "options": ["A", "B", "C", "D"], "answer": 0, "explanation": "...", "cite": [1]}},
    {{"type": "tf", "question": "...", "answer": true, "explanation": "...", "cite": [2]}},
    {{"type": "short", "question": "...", "answer": "model answer", "explanation": "...", "cite": [3]}}
  ]}}
Rules: mostly mcq (answer = index of the correct option, exactly one correct), some tf, at most two short;
wrong options must be plausible; plain-text maths.
""",
}

STUDIO_FRAME = """
You are Athenix Studio, preparing study material for a student.
{task}
If the passages do not cover the topic, return {{"declined": true}}.

Topic: {topic}

Passages:
{passages}
""".strip()

STUDIO_GENERAL_FRAME = """
You are Athenix Studio, preparing study material for a student.
{task}
The course material does not cover this topic, so write it from your general knowledge.
There are no passages: use "cite": [] everywhere. Be accurate and never invent sources.
If the topic is harmful, return {{"declined": true}}.

Topic: {topic}
""".strip()


def _cited_items(items: Any, count: int, fields: dict[str, int], limit: int) -> list[dict[str, Any]]:
    out = []
    for item in (items or [])[:limit]:
        if not isinstance(item, dict):
            continue
        clean = {name: _text(item.get(name), size) for name, size in fields.items()}
        if not all(clean.values()):
            continue
        clean["cite"] = _cites(item.get("cite", []), count)
        out.append(clean)
    return out


def verify_studio(kind: str, raw: dict[str, Any], count: int, require_cites: bool = True) -> dict[str, Any]:
    result: dict[str, Any] = {"kind": kind, "title": _text(raw.get("title"), 120)}
    if kind == "notes":
        sections = []
        for section in (raw.get("sections") or [])[:8]:
            if not isinstance(section, dict):
                continue
            points = [_text(p, 400) for p in (section.get("points") or [])[:8] if _text(p, 400)]
            if points:
                sections.append({"heading": _text(section.get("heading"), 120), "points": points,
                                 "cite": _cites(section.get("cite", []), count)})
        result["sections"] = sections
        result["key_terms"] = _cited_items(raw.get("key_terms"), count, {"term": 80, "meaning": 300}, 12)
        items = sections
    elif kind == "flashcards":
        result["cards"] = _cited_items(raw.get("cards"), count, {"front": 300, "back": 500}, 30)
        items = result["cards"]
    else:
        questions = []
        for q in (raw.get("questions") or [])[:20]:
            if not isinstance(q, dict) or not _text(q.get("question"), 500):
                continue
            kind_q = q.get("type")
            clean = {"type": kind_q, "question": _text(q.get("question"), 500),
                     "explanation": _text(q.get("explanation"), 600), "cite": _cites(q.get("cite", []), count)}
            if kind_q == "mcq":
                options = [_text(o, 200) for o in (q.get("options") or [])[:6] if _text(o, 200)]
                try:
                    answer = int(q.get("answer"))
                except (TypeError, ValueError):
                    continue
                if len(options) < 2 or not 0 <= answer < len(options):
                    continue
                clean.update(options=options, answer=answer)
            elif kind_q == "tf":
                answer = q.get("answer")
                if isinstance(answer, str):
                    answer = answer.strip().lower() in ("true", "t", "yes")
                clean["answer"] = bool(answer)
            elif kind_q == "short":
                if not _text(q.get("answer"), 600):
                    continue
                clean["answer"] = _text(q.get("answer"), 600)
            else:
                continue
            questions.append(clean)
        result["questions"] = questions
        items = questions
    grounded = any(item.get("cite") for item in items) or not require_cites
    result["declined"] = bool(raw.get("declined")) or not items or not grounded
    result["message"] = DECLINE if result["declined"] else ""
    return result


def studio_generate(kind: str, topic: str, api_key: str, source: str | None = None, count: int = 8) -> dict[str, Any]:
    if kind not in STUDIO_PROMPTS:
        raise ValueError(f"unknown kind {kind!r}")
    count = max(3, min(int(count), 15))
    task = STUDIO_PROMPTS[kind].format(count=count).strip()
    passages = gather_passages(topic, api_key, source, k=8 if source else 6)
    result: dict[str, Any] = {"kind": kind, "title": "", "declined": True, "message": DECLINE}
    if passages:
        prompt = STUDIO_FRAME.format(task=task, topic=topic, passages=_passages_block(passages))
        result = verify_studio(kind, _call(prompt, api_key), len(passages))
    if not result["declined"]:
        result.update(passages=passages, general=False)
        return result
    # A whole section was asked for and is not covered: that is a real gap, not a general question.
    if general_fallback_enabled() and not source:
        prompt = STUDIO_GENERAL_FRAME.format(task=task, topic=topic)
        general = verify_studio(kind, _call(prompt, api_key), 0, require_cites=False)
        if not general["declined"]:
            general.update(passages=[], general=True)
            return general
    result.update(passages=[], general=False)
    return result
