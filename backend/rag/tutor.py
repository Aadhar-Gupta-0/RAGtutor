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
in short steps, drawing as you talk, using ONLY the numbered passages.

Topic: {topic}
{interrupt}
Passages:
{passages}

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
- {{"op":"write","id":"t1","x":80,"y":90,"text":"...","size":"s|m|l|xl","color":"chalk"}}   (x,y = left/baseline; keep text under 60 characters per op; use plain-text maths like sin(θ) = opp/hyp)
- {{"op":"line","id":"l1","x1":0,"y1":0,"x2":100,"y2":0,"color":"amber","arrow":false,"dash":false}}
- {{"op":"rect","id":"r1","x":0,"y":0,"w":100,"h":50,"color":"blue"}}
- {{"op":"ellipse","id":"e1","cx":400,"cy":400,"rx":150,"ry":150,"color":"chalk"}}
- {{"op":"plot","id":"p1","expr":"2*sin(x)","x":900,"y":150,"w":600,"h":320,"xmin":-6.3,"xmax":6.3,"ymin":-3,"ymax":3,"color":"amber"}}   (axes with a graph of y = expr; expr may use x, numbers, + - * / ^, sin cos tan sqrt abs log exp, pi)
- {{"op":"erase","id":"x1","target":"t1"}}   and   {{"op":"clear","id":"c1"}}

Rules:
- 4 to 8 steps. Each step: "say" is what you speak; "ops" are drawn while you say it.
- Every step cites the passage numbers that support what it says.
- Lay things out so nothing overlaps: titles near the top, a diagram on one side, working on the other.
- Use only facts in the passages. If they do not cover the topic, return {{"declined": true, "title": "", "steps": []}}.
""".strip()

INTERRUPT_BLOCK = """
The student interrupted the lesson with this question: "{question}"
What is already on the board (id: content): {board}
Answer the question in 2 to 4 steps. Reuse the board: point at existing items with
new arrows or highlights, write in free space, or start with a "clear" op if the board is full.
""".rstrip()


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


def verify_lesson(raw: dict[str, Any], passage_count: int, known_ids: set[str] | None = None) -> dict[str, Any]:
    """Clean a model lesson so the player can trust it; report what was fixed."""
    issues: list[str] = []
    ids = set(known_ids or ())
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
            elif clean["op"] == "erase":
                ids.discard(clean["target"])
            else:
                while clean["id"] in ids:
                    clean["id"] += "_"
                ids.add(clean["id"])
            ops.append(clean)
        if not say and not ops:
            continue
        if say and not cite:
            issues.append(f"step {len(steps) + 1}: no valid citation")
        steps.append({"say": say, "cite": cite, "ops": ops})
    grounded = any(step["cite"] for step in steps)
    declined = bool(raw.get("declined")) or not steps or not grounded
    return {
        "title": _text(raw.get("title"), 120),
        "declined": declined,
        "message": DECLINE if declined else "",
        "steps": [] if declined else steps,
        "verifier": {"fixes": len(issues), "issues": issues[:20]},
    }


def board_lesson(
    topic: str,
    api_key: str,
    question: str | None = None,
    board: list[dict[str, Any]] | None = None,
    source: str | None = None,
) -> dict[str, Any]:
    """A grounded chalkboard lesson, or a short continuation answering an interruption."""
    query = f"{topic} {question}" if question else topic
    passages = gather_passages(query, api_key, source)
    if not passages:
        return {"title": "", "declined": True, "message": DECLINE, "steps": [], "passages": [],
                "verifier": {"fixes": 0, "issues": []}}
    board = board or []
    interrupt = ""
    if question:
        summary = "; ".join(f"{_text(b.get('id'), 40)}: {_text(b.get('label'), 60)}" for b in board[:40]) or "(empty)"
        interrupt = INTERRUPT_BLOCK.format(question=question.replace('"', "'"), board=summary)
    prompt = BOARD_PROMPT.format(
        topic=topic, interrupt=interrupt, passages=_passages_block(passages), w=BOARD_W, h=BOARD_H
    )
    lesson = verify_lesson(_call(prompt, api_key), len(passages), {str(b.get("id")) for b in board})
    lesson["passages"] = passages
    return lesson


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


def verify_studio(kind: str, raw: dict[str, Any], count: int) -> dict[str, Any]:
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
    grounded = any(item.get("cite") for item in items)
    result["declined"] = bool(raw.get("declined")) or not items or not grounded
    result["message"] = DECLINE if result["declined"] else ""
    return result


def studio_generate(kind: str, topic: str, api_key: str, source: str | None = None, count: int = 8) -> dict[str, Any]:
    if kind not in STUDIO_PROMPTS:
        raise ValueError(f"unknown kind {kind!r}")
    count = max(3, min(int(count), 15))
    passages = gather_passages(topic, api_key, source, k=8 if source else 6)
    if not passages:
        return {"kind": kind, "title": "", "declined": True, "message": DECLINE, "passages": []}
    task = STUDIO_PROMPTS[kind].format(count=count).strip()
    prompt = STUDIO_FRAME.format(task=task, topic=topic, passages=_passages_block(passages))
    result = verify_studio(kind, _call(prompt, api_key), len(passages))
    result["passages"] = passages
    return result
