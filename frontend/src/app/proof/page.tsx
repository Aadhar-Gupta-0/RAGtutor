"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUp, ChevronRight, CircleAlert, LoaderCircle, PanelLeft, PenLine, SquarePen, Trash2 } from "lucide-react";
import { Shell } from "@/components/shell";
import { Prose } from "@/components/prose";
import { type Answer, ask, type Citation, errorText, passageLabel, sectionLabel } from "@/lib/athenix";
import { addQuestion, type Chat, deleteChat, historyOf, remember, settleReply, startChat, useChats } from "@/lib/chats";

const citeKey = (c: Pick<Citation, "source" | "chunk_id">) => `${c.source}#${c.chunk_id}`;

/** First name from a remembered "The student's name is …" fact, for the greeting. */
function nameFrom(memory: string[]) {
  for (const fact of memory) {
    const m = fact.match(/name is ([A-Za-z][\w'-]*)/i);
    if (m) return m[1][0].toUpperCase() + m[1].slice(1);
  }
  return null;
}

function ProofApp() {
  const params = useSearchParams();
  const { chats, memory } = useChats();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  // "auto": open on wide screens, hidden on phones (decided in CSS) until the student toggles it.
  const [sidebar, setSidebar] = useState<"auto" | boolean>("auto");
  const asked = useRef(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const chat: Chat | undefined = chats.find((c) => c.id === activeId);
  const name = nameFrom(memory);

  const submit = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    // The history is what came before this message; memory is shared by every chat.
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
    } catch (error) {
      settleReply(chatId, replyId, { error: errorText(error) });
    } finally {
      setBusy(false);
      field.current?.focus({ preventScroll: true });
    }
  }, [busy, chat, memory]);

  // Arriving from the home page with ?q=…: ask it in a new chat, once.
  useEffect(() => {
    const initial = params.get("q");
    if (initial && !asked.current) {
      asked.current = true;
      void submit(initial);
    }
  }, [params, submit]);

  // Keep the newest message in view.
  const last = chat?.messages.at(-1);
  const settled = last?.role === "assistant" && !last.pending;
  useEffect(() => {
    if (!chat) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bottom.current?.scrollIntoView({ block: "end", behavior: smooth ? "smooth" : "auto" });
  }, [chat?.messages.length, settled, activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const newChat = () => {
    setActiveId(null);
    setQuestion("");
    field.current?.focus();
  };

  const composer = (
    <form className="ax-ask ax-chat-ask" onSubmit={(e) => { e.preventDefault(); void submit(question); }}>
      <textarea
        ref={field}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(question); } }}
        placeholder={chat ? "Reply to Athenix" : "Ask anything"}
        aria-label="Your message"
        rows={1}
        maxLength={2000}
        autoFocus
      />
      <button type="submit" className="ax-send" disabled={busy || !question.trim()} aria-label="Send">
        {busy ? <LoaderCircle className="ax-spin" size={20} /> : <ArrowUp size={20} />}
      </button>
    </form>
  );

  return (
    <Shell wide>
      <div className={`ax-chat-page${sidebar !== false ? " has-list" : ""}${sidebar === "auto" ? " is-auto" : ""}`}>
        {sidebar !== false ? (
          <aside className="ax-chat-list" aria-label="Your chats">
            <div className="ax-chat-list-top">
              <button type="button" className="ax-icon" onClick={() => setSidebar(false)} aria-label="Hide chats"><PanelLeft size={18} /></button>
            </div>
            <button type="button" className="ax-chat-new" onClick={newChat}>
              <SquarePen size={16} /> New chat
            </button>
            {chats.length ? (
              <>
                <p className="ax-list-label">Recents</p>
                <ul className="ax-chat-items">
                  {chats.map((c) => (
                    <li key={c.id} className={c.id === activeId ? "is-active" : undefined}>
                      <button type="button" onClick={() => setActiveId(c.id)} aria-current={c.id === activeId ? "true" : undefined}>
                        {c.title}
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
              </>
            ) : null}
          </aside>
        ) : null}

        <section className={`ax-chat-main ax-tone-proof${chat ? "" : " is-empty"}`}>
          {sidebar !== true ? (
            <div className="ax-chat-tools">
              <button type="button" className="ax-icon" onClick={() => setSidebar(true)} aria-label="Show chats"><PanelLeft size={18} /></button>
              <button type="button" className="ax-icon" onClick={newChat} aria-label="New chat"><SquarePen size={17} /></button>
            </div>
          ) : null}

          {chat ? (
            <>
              <div className="ax-chat-scroll" aria-live="polite">
                <div className="ax-chat-inner">
                  {chat.messages.map((m) =>
                    m.role === "user" ? (
                      <div key={m.id} className="ax-msg is-user"><p>{m.text}</p></div>
                    ) : (
                      <div key={m.id} className="ax-msg is-bot">
                        {m.pending ? <Thinking /> : null}
                        {m.error ? <p className="ax-error">{m.error}</p> : null}
                        {m.result ? (m.result.mode === "chat" ? <Prose text={m.result.answer} /> : <AnswerView result={m.result} />) : null}
                      </div>
                    ),
                  )}
                  <div ref={bottom} />
                </div>
              </div>
              <div className="ax-chat-dock">{composer}</div>
            </>
          ) : (
            <div className="ax-chat-hello">
              <h1>{name ? `What are we learning today, ${name}?` : "What are we learning today?"}</h1>
              {composer}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}

/** The request is one call, so this shows the agent's stages without claiming which one is running. */
function Thinking() {
  return (
    <div className="ax-thinking" role="status" aria-label="Thinking">
      <div className="ax-skel" aria-hidden><i /><i /><i /></div>
    </div>
  );
}

function AnswerView({ result }: { result: Answer }) {
  const [open, setOpen] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const items = useRef(new Map<string, HTMLLIElement>());
  const verified = result.citations.filter((c) => c.verified).length;
  const firstSource = result.citations[0]?.source;
  const general = result.refused && Boolean(result.general_answer);
  const canTeach = !result.refused || general;
  const topic = result.query || result.question;

  // A citation in the answer opens its line in the source list and brings it into view.
  const showSource = (key: string) => {
    setOpen(key);
    setFlash(key);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    items.current.get(key)?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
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
              <Link
                className="ax-btn ax-btn-board ax-btn-sm"
                href={`/board?topic=${encodeURIComponent(topic.slice(0, 300))}${firstSource ? `&source=${encodeURIComponent(firstSource)}` : ""}`}
              >
                <PenLine size={15} /> Teach me this on the board
              </Link>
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
