"""Conversation memory for the Ask chat.

Before the course is searched, one model call reads the chat so far, the facts the
student asked Athenix to remember, and the new message. It decides:

- "chat":   greetings, introductions, thanks, questions about the conversation itself
            ("what is my name?"). Answered directly and warmly; the textbook is not searched.
- "course": anything that needs knowledge. The message is rewritten into a standalone
            question ("and cosine?" -> "What is the period of the cosine function?"), and
            that question goes through the normal grounded, cited RAG pipeline.

It also returns short facts worth remembering about the student (name, class, goals),
which the app keeps across chats. Course facts still come only from retrieved passages:
memory changes how Athenix talks and what it searches for, never what it cites.
"""

from __future__ import annotations

from typing import Any

from rag.tutor import _call

MAX_TURNS = 12  # recent messages the model sees
MAX_TURN_CHARS = 1500
MAX_FACTS = 20
MAX_FACT_CHARS = 160

ROUTER_PROMPT = """
You are the conversation manager of Athenix, a friendly course tutor (today the course is
trigonometry from OpenStax Precalculus 2e). Read what you know about the student, the
conversation so far, and their new message. Return ONLY JSON:
{{"mode": "chat" | "course", "reply": "...", "query": "...", "remember": ["...", "..."]}}

mode:
- "chat" for greetings, introductions ("hi, my name is Aadhar"), thanks, small talk, and
  questions about the conversation or the student ("what's my name?", "what did I ask
  before?"). Write "reply": warm, short (1 to 3 sentences), use the student's name when you
  know it, and when it fits ask what they would like to learn or what their doubt is.
  Answer questions about the conversation only from what is shown below. Leave "query" empty.
  Never answer a knowledge question in "chat" mode, however simple or well known: facts,
  definitions, explanations, calculations and "what/why/how/who" questions about any topic
  are always "course", because Athenix may only answer from the course material.
- "course" for anything that needs knowledge: maths, any subject, any fact, a request to
  explain, solve or draw something. Write "query": the message rewritten as ONE standalone
  question that makes sense with no conversation, resolving words like "it", "that", "and
  cosine?" from the conversation. Keep the student's intent and wording; do not answer it.
  The query is used to search a textbook, so make it a plain question about the topic and
  drop instructions about how to respond: "Explain the Pythagoras theorem and draw it"
  becomes "What is the Pythagorean Theorem?"; "teach me radians step by step" becomes
  "What is a radian?". Leave "reply" empty.

remember: new, lasting facts the student shared about themselves (name, class or grade,
exam, goals, preferences such as "prefers short answers"), each a short third-person
sentence such as "The student's name is Aadhar." Only facts stated in the NEW message and
not already known. Use [] when there are none. Never store course content.

What you know about the student:
{memory}

Conversation so far (oldest first):
{history}

New message:
{message}
""".strip()


def clean_history(history: list[dict[str, Any]] | None) -> list[dict[str, str]]:
    """Keep the last MAX_TURNS well-formed user/assistant turns, each clipped."""
    turns: list[dict[str, str]] = []
    for turn in history or []:
        role = str(turn.get("role", "")).strip().lower()
        text = str(turn.get("content", "")).strip()
        if role in ("user", "assistant") and text:
            turns.append({"role": role, "content": text[:MAX_TURN_CHARS]})
    return turns[-MAX_TURNS:]


def clean_memory(memory: list[str] | None) -> list[str]:
    facts = [str(f).strip()[:MAX_FACT_CHARS] for f in memory or [] if str(f).strip()]
    return facts[-MAX_FACTS:]


def history_block(history: list[dict[str, str]]) -> str:
    if not history:
        return "(this is the first message)"
    return "\n".join(f"{'Student' if t['role'] == 'user' else 'Athenix'}: {t['content']}" for t in history)


def memory_block(memory: list[str]) -> str:
    return "\n".join(f"- {fact}" for fact in memory) if memory else "(nothing yet)"


def route_turn(
    message: str, history: list[dict[str, str]], memory: list[str], api_key: str
) -> dict[str, Any]:
    """Decide chat vs course, write the chat reply or the standalone query, and pick facts to keep."""
    raw = _call(
        ROUTER_PROMPT.format(memory=memory_block(memory), history=history_block(history), message=message),
        api_key,
    )
    mode = raw.get("mode") if raw.get("mode") in ("chat", "course") else "course"
    reply = str(raw.get("reply") or "").strip()
    query = str(raw.get("query") or "").strip()[:2000]
    if mode == "chat" and not reply:
        mode = "course"  # no usable reply: treat it as a question rather than say nothing
    known = {fact.lower() for fact in memory}
    remember: list[str] = []
    values = raw.get("remember")
    for fact in values if isinstance(values, list) else []:
        text = str(fact).strip()[:MAX_FACT_CHARS]
        if text and text.lower() not in known and len(remember) < 5:
            remember.append(text)
            known.add(text.lower())
    return {"mode": mode, "reply": reply, "query": query or message, "remember": remember}
