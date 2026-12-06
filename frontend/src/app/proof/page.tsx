"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUp, ArrowUpRight, ChevronRight, CircleAlert, LoaderCircle, PenLine } from "lucide-react";
import { PageHead, Shell } from "@/components/shell";
import { Prose } from "@/components/prose";
import { type Answer, ask, type Citation, errorText, passageLabel, sectionLabel } from "@/lib/athenix";

type Exchange = { id: number; question: string; result?: Answer; error?: string };

const EXAMPLES = [
  "What is a radian, and how do I convert degrees to radians?",
  "State the Law of Sines and when to use it.",
  "Why is the period of tangent π and not 2π?",
  "Who won the 2022 football World Cup?",
];

const citeKey = (c: Pick<Citation, "source" | "chunk_id">) => `${c.source}#${c.chunk_id}`;

function ProofApp() {
  const params = useSearchParams();
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Exchange[]>([]);
  const counter = useRef(0);
  const asked = useRef(false);
  const latest = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const submit = useCallback(async (text: string) => {
    const q = text.trim();
    if (!q) return;
    const id = ++counter.current;
    setHistory((h) => [...h, { id, question: q }]);
    setQuestion("");
    setBusy(true);
    try {
      const result = await ask(q);
      setHistory((h) => h.map((x) => (x.id === id ? { ...x, result } : x)));
    } catch (error) {
      setHistory((h) => h.map((x) => (x.id === id ? { ...x, error: errorText(error) } : x)));
    } finally {
      setBusy(false);
      field.current?.focus({ preventScroll: true });
    }
  }, []);

  // Arriving from the home page with ?q=…: ask it straight away, once.
  useEffect(() => {
    const initial = params.get("q");
    if (initial && !asked.current) {
      asked.current = true;
      void submit(initial);
    }
  }, [params, submit]);

  // Bring each new question to the top of the view, like a conversation.
  useEffect(() => {
    if (!history.length) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    latest.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
  }, [history.length]);

  const composer = (
    <form className="ax-ask" onSubmit={(e) => { e.preventDefault(); if (!busy) void submit(question); }}>
      <textarea
        ref={field}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!busy) void submit(question); } }}
        placeholder={history.length ? "Ask a follow-up" : "Ask anything"}
        aria-label="Your question"
        rows={1}
        maxLength={2000}
      />
      <button type="submit" className="ax-send" disabled={busy || !question.trim()} aria-label="Ask">
        {busy ? <LoaderCircle className="ax-spin" size={20} /> : <ArrowUp size={20} />}
      </button>
    </form>
  );

  return (
    <Shell>
      <div className={`ax-proof ax-tone-proof${history.length ? " has-thread" : ""}`}>
        {!history.length ? (
          <>
            <PageHead title="Ask the course" tone="proof">
              Answers come from the textbook and link to the exact passage. If the book does not cover your question,
              you still get an answer, marked as general knowledge.
            </PageHead>
            {composer}
            <ul className="ax-starters-list" aria-label="Questions to try">
              {EXAMPLES.map((e, i) => (
                <li key={e} className="ax-rise" style={{ "--d": i + 1 } as React.CSSProperties}>
                  <button type="button" onClick={() => void submit(e)} disabled={busy}>
                    <span>{e}</span><ArrowUpRight size={18} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div className="ax-thread" aria-live="polite">
              {history.map((x, i) => (
                <article key={x.id} className="ax-exchange" ref={i === history.length - 1 ? latest : undefined}>
                  <h2 className="ax-q">{x.question}</h2>
                  {!x.result && !x.error ? <Thinking /> : null}
                  {x.error ? <p className="ax-error">{x.error}</p> : null}
                  {x.result ? <AnswerView result={x.result} /> : null}
                </article>
              ))}
            </div>
            <div className="ax-ask-dock">{composer}</div>
          </>
        )}
      </div>
    </Shell>
  );
}

/** The request is one call, so this shows the agent's three stages without claiming which one is running. */
function Thinking() {
  return (
    <div className="ax-thinking" role="status" aria-label="Searching the textbook, checking the evidence, writing the answer">
      <p className="ax-stages">
        {["searching the textbook", "checking the evidence", "writing"].map((stage, i) => (
          <span key={stage} style={{ "--d": i } as React.CSSProperties}>{stage}</span>
        ))}
      </p>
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

  // A citation in the answer opens its line in the source list and brings it into view.
  const showSource = (key: string) => {
    setOpen(key);
    setFlash(key);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    items.current.get(key)?.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
      <div className={`ax-answer${result.citations.length ? "" : " is-solo"}`}>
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
                href={`/board?topic=${encodeURIComponent(result.question)}${firstSource ? `&source=${encodeURIComponent(firstSource)}` : ""}`}
              >
                <PenLine size={15} /> Teach me this on the board
              </Link>
            </div>
          ) : null}
        </div>

        {result.citations.length ? (
          <aside className="ax-slip-wrap" aria-label="Sources this answer cites">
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
              <p className="ax-slip-total">Each source is checked in code against what the search returned.</p>
            </div>
          </aside>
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
                {step.retrieved.length ? (
                  <p className="ax-hits">
                    {step.retrieved.map((r, i) => <span key={i}>{passageLabel(r)} · {r.matched_by.join("+")}</span>)}
                  </p>
                ) : null}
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
