"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp, Brain, ChevronRight, CircleAlert, LoaderCircle, MessageSquare, PanelLeft, PenLine, SquarePen, Trash2, X,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { Prose } from "@/components/prose";
import { LessonBoard } from "@/components/lesson-board";
import {
  type Answer, ask, boardLesson, type Citation, errorText, type Lesson, passageLabel, sectionLabel,
} from "@/lib/athenix";
import {
  addQuestion, type Chat, deleteChat, forget, historyOf, remember, settleReply, startChat, useChats,
} from "@/lib/chats";
import { useNow } from "@/lib/study-store";

const EXAMPLES = [
  "Hi! My name is Aadhar and I'm preparing for my maths exam.",
  "What is a radian, and how do I convert degrees to radians?",
  "Draw the graph of y = sin x and explain its period.",
  "State the Law of Sines and when to use it.",
];

// Asking to see something drawn sends the answer to the board straight away.
const WANTS_BOARD = /\b(draw|sketch|plot|graph|diagram|show (me )?on the board|whiteboard|board)\b/i;

const citeKey = (c: Pick<Citation, "source" | "chunk_id">) => `${c.source}#${c.chunk_id}`;

function ago(then: number, now: number) {
  const m = Math.round((now - then) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
}

function ProofApp() {
  const params = useSearchParams();
  const { chats, memory } = useChats();
  const now = useNow();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [listOpen, setListOpen] = useState(true);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [boardBusy, setBoardBusy] = useState<string | null>(null);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);
  const asked = useRef(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const chat: Chat | undefined = chats.find((c) => c.id === activeId);

  const draw = useCallback(async (result: Answer) => {
    const topic = (result.query || result.question).slice(0, 300);
    setBoardBusy("Planning the board…");
    setBoardNotice(null);
    try {
      const next = await boardLesson(topic, { source: result.citations[0]?.source ?? null });
      if (next.declined || !next.steps.length) {
        setBoardNotice(next.message || "I could not draw that one. Try asking it another way.");
      } else {
        setLesson(next);
      }
    } catch (error) {
      setBoardNotice(errorText(error));
    } finally {
      setBoardBusy(null);
    }
  }, []);

  const submit = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    // The history is what came before this question; memory is shared by every chat.
    const history = historyOf(chat);
    let chatId = chat?.id;
    let replyId: string;
    if (chatId) {
      replyId = addQuestion(chatId, q);
    } else {
      ({ chatId, replyId } = startChat(q));
      setActiveId(chatId);
    }
    setQuestion("");
    setBusy(true);
    try {
      const result = await ask(q, history, memory);
      remember(result.remember ?? []);
      settleReply(chatId, replyId, { result });
      const answered = result.mode !== "chat" && (!result.refused || Boolean(result.general_answer));
      if (answered && WANTS_BOARD.test(q)) void draw(result);
    } catch (error) {
      settleReply(chatId, replyId, { error: errorText(error) });
    } finally {
      setBusy(false);
      field.current?.focus({ preventScroll: true });
    }
  }, [busy, chat, memory, draw]);

  // Arriving from the home page with ?q=…: ask it in a new chat, once.
  useEffect(() => {
    const initial = params.get("q");
    if (initial && !asked.current) {
      asked.current = true;
      void submit(initial);
    }
  }, [params, submit]);

  // Keep the newest message in view.
  const count = chat?.messages.length ?? 0;
  const lastPending = chat?.messages.at(-1)?.role === "assistant" && Boolean((chat?.messages.at(-1) as { pending?: boolean }).pending);
  useEffect(() => {
    if (!count) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bottom.current?.scrollIntoView({ block: "end", behavior: smooth ? "smooth" : "auto" });
  }, [count, lastPending, activeId]);

  const newChat = () => {
    setActiveId(null);
    setQuestion("");
    field.current?.focus();
  };

  return (
    <Shell wide>
      <div className={`ax-chat-page${listOpen ? " has-list" : ""}`}>
        {listOpen ? (
          <aside className="ax-chat-list" aria-label="Your chats">
            <button type="button" className="ax-btn ax-btn-ghost ax-btn-sm ax-new-chat" onClick={newChat}>
              <SquarePen size={15} /> New chat
            </button>
            <p className="ax-list-label">Chats</p>
            {chats.length ? (
              <ul className="ax-chat-items">
                {chats.map((c) => (
                  <li key={c.id} className={c.id === activeId ? "is-active" : undefined}>
                    <button type="button" onClick={() => setActiveId(c.id)} aria-current={c.id === activeId ? "true" : undefined}>
                      <MessageSquare size={14} aria-hidden />
                      <span>{c.title}</span>
                      <small>{now ? ago(c.updated, now) : ""}</small>
                    </button>
                    <button
                      type="button"
                      className="ax-chat-del"
                      aria-label={`Delete chat “${c.title}”`}
                      onClick={() => { deleteChat(c.id); if (c.id === activeId) setActiveId(null); }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ax-list-empty">Your conversations are saved here, in this browser.</p>
            )}

            <section className="ax-memory" aria-label="Memory">
              <p className="ax-list-label"><Brain size={14} aria-hidden /> Memory</p>
              {memory.length ? (
                <ul>
                  {memory.map((fact) => (
                    <li key={fact}>
                      <span>{fact}</span>
                      <button type="button" aria-label={`Forget: ${fact}`} onClick={() => forget(fact)}><X size={13} /></button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ax-list-empty">Tell me about yourself (your name, your class, your exam) and I will remember it in every chat.</p>
              )}
            </section>
          </aside>
        ) : null}

        <section className="ax-chat-col ax-tone-proof">
          <header className="ax-chat-top">
            <button type="button" className="ax-icon" onClick={() => setListOpen((o) => !o)} aria-label={listOpen ? "Hide chats" : "Show chats"} aria-expanded={listOpen}>
              <PanelLeft size={18} />
            </button>
            <h1>{chat?.title ?? "New chat"}</h1>
            <button type="button" className="ax-icon" onClick={newChat} aria-label="New chat"><SquarePen size={17} /></button>
          </header>

          <div className="ax-chat-scroll" aria-live="polite">
            {!chat ? (
              <div className="ax-chat-hello">
                <h2>{memory.length ? "Welcome back." : "Ask the course."}</h2>
                <p>
                  Answers come from your textbook and link to the exact passage. Anything the book does not cover is answered
                  from general knowledge and labelled. I remember the conversation, and what you tell me about yourself.
                </p>
                <ul className="ax-hello-list">
                  {EXAMPLES.map((e) => (
                    <li key={e}><button type="button" onClick={() => void submit(e)} disabled={busy}>{e}</button></li>
                  ))}
                </ul>
              </div>
            ) : (
              chat.messages.map((m) =>
                m.role === "user" ? (
                  <div key={m.id} className="ax-msg is-user"><p>{m.text}</p></div>
                ) : (
                  <div key={m.id} className="ax-msg is-bot">
                    {m.pending ? <Thinking /> : null}
                    {m.error ? <p className="ax-error">{m.error}</p> : null}
                    {m.result ? (
                      m.result.mode === "chat" ? (
                        <Prose text={m.result.answer} />
                      ) : (
                        <AnswerView result={m.result} onDraw={() => void draw(m.result!)} drawing={Boolean(boardBusy)} />
                      )
                    ) : null}
                  </div>
                ),
              )
            )}
            <div ref={bottom} />
          </div>

          <form className="ax-ask ax-chat-ask" onSubmit={(e) => { e.preventDefault(); void submit(question); }}>
            <textarea
              ref={field}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(question); } }}
              placeholder={chat ? "Reply, or ask a follow-up" : "Say hi, or ask anything"}
              aria-label="Your message"
              rows={1}
              maxLength={2000}
            />
            <button type="submit" className="ax-send" disabled={busy || !question.trim()} aria-label="Send">
              {busy ? <LoaderCircle className="ax-spin" size={20} /> : <ArrowUp size={20} />}
            </button>
          </form>
        </section>

        <section className="ax-chat-board" aria-label="Whiteboard">
          <LessonBoard lesson={lesson} busy={boardBusy} notice={boardNotice} />
        </section>
      </div>
    </Shell>
  );
}

/** The request is one call, so this shows the agent's stages without claiming which one is running. */
function Thinking() {
  return (
    <div className="ax-thinking" role="status" aria-label="Reading the conversation, searching the textbook, writing the answer">
      <p className="ax-stages">
        {["reading the chat", "searching the textbook", "writing"].map((stage, i) => (
          <span key={stage} style={{ "--d": i } as React.CSSProperties}>{stage}</span>
        ))}
      </p>
      <div className="ax-skel" aria-hidden><i /><i /><i /></div>
    </div>
  );
}

function AnswerView({ result, onDraw, drawing }: { result: Answer; onDraw: () => void; drawing: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const items = useRef(new Map<string, HTMLLIElement>());
  const verified = result.citations.filter((c) => c.verified).length;
  const general = result.refused && Boolean(result.general_answer);
  const canTeach = !result.refused || general;

  // A citation in the answer opens its line in the source list and brings it into view.
  const showSource = (key: string) => {
    setOpen(key);
    setFlash(key);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    items.current.get(key)?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
      {result.query ? <p className="ax-rewrote">Searched the book for <q>{result.query}</q></p> : null}
      <div className="ax-answer is-solo">
        <div className="ax-answer-main">
          {general ? (
            <>
              <Prose text={result.general_answer ?? ""} />
              <p className="ax-general-note">From general knowledge, not your textbook, so there are no sources to check.</p>
            </>
          ) : result.refused ? (
            <p className="ax-declined"><CircleAlert size={16} /> The course material does not cover this, so there is no answer to give.</p>
          ) : (
            <Prose text={result.answer} onCite={showSource} />
          )}
          {canTeach ? (
            <div className="ax-answer-actions">
              <button type="button" className="ax-btn ax-btn-board ax-btn-sm" onClick={onDraw} disabled={drawing}>
                <PenLine size={15} /> Draw it on the board
              </button>
            </div>
          ) : null}
        </div>

        {result.citations.length ? (
          <div className="ax-slip">
            <p className="ax-slip-head"><span>Sources</span><span>{verified}/{result.citations.length} verified</span></p>
            <ul className="ax-slip-items">
              {result.citations.map((c, i) => {
                const key = citeKey(c);
                const isOpen = open === key;
                return (
                  <li
                    key={i}
                    className={`ax-slip-item${flash === key ? " is-flash" : ""}`}
                    ref={(node) => { if (node) items.current.set(key, node); else items.current.delete(key); }}
                    onAnimationEnd={() => setFlash(null)}
                  >
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : key)}>
                      <span>
                        {passageLabel(c)}
                        <small>{sectionLabel(c.source)}</small>
                      </span>
                      <span className={`ax-stamp${c.verified ? "" : " is-bad"}`} style={{ "--d": i } as React.CSSProperties}>
                        {c.verified ? "verified" : "unverified"}
                      </span>
                    </button>
                    {isOpen && c.text ? <p>{c.text}</p> : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      {result.trace.length && !(general && !result.citations.length) ? (
        <details className="ax-trace">
          <summary><ChevronRight size={15} /> How it found this · {result.trace.length} search{result.trace.length === 1 ? "" : "es"}</summary>
          <ol>
            {result.trace.map((step) => (
              <li key={step.attempt} className="ax-attempt">
                <p>
                  Searched <q>{step.query}</q>
                  {step.decision ? <span className={`ax-verdict is-${step.decision}`}>{step.decision}</span> : null}
                </p>
                {step.reason ? <p className="ax-muted">{step.reason}</p> : null}
                {step.rewritten_query ? <p className="ax-muted">Rewrote the search to <q>{step.rewritten_query}</q></p> : null}
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </>
  );
}

export default function ProofPage() {
  return (
    <Suspense>
      <ProofApp />
    </Suspense>
  );
}
