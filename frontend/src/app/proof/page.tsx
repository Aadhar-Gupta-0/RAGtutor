"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CircleAlert, LoaderCircle, PenLine, Send } from "lucide-react";
import { PageHead, Shell } from "@/components/shell";
import { Prose } from "@/components/prose";
import { type Answer, ask, errorText, passageLabel, sectionLabel } from "@/lib/athenix";

type Exchange = { id: number; question: string; result?: Answer; error?: string };

const EXAMPLES = [
  "What is a radian, and how do I convert degrees to radians?",
  "State the Law of Sines and when to use it.",
  "Why is the period of tangent π and not 2π?",
  "Who won the 2022 football World Cup?",
];

export default function ProofPage() {
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<Exchange[]>([]);
  const counter = useRef(0);

  async function submit(text = question) {
    const q = text.trim();
    if (!q || busy) return;
    const id = ++counter.current;
    setHistory((h) => [{ id, question: q }, ...h]);
    setQuestion("");
    setBusy(true);
    try {
      const result = await ask(q);
      setHistory((h) => h.map((x) => (x.id === id ? { ...x, result } : x)));
    } catch (error) {
      setHistory((h) => h.map((x) => (x.id === id ? { ...x, error: errorText(error) } : x)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <PageHead eyebrow="Proof · answers with receipts" title="Ask the course" tone="proof">
        Course questions are answered from the indexed material, citing the exact passage. Anything the course does not
        cover is answered from general knowledge and clearly labelled as such, with no citations.
      </PageHead>

      <form className="ax-ask" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
        <textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(); } }}
          placeholder="Ask anything: the course first, then general knowledge…"
          rows={2}
          maxLength={2000}
        />
        <button type="submit" className="ax-btn ax-btn-primary" disabled={busy || !question.trim()}>
          {busy ? <LoaderCircle className="ax-spin" size={16} /> : <Send size={16} />} Ask
        </button>
      </form>
      {!history.length ? (
        <div className="ax-examples">
          {EXAMPLES.map((e) => (
            <button key={e} type="button" className="ax-pill" onClick={() => void submit(e)} disabled={busy}>
              {e}
            </button>
          ))}
        </div>
      ) : null}

      <div className="ax-thread">
        {history.map((x) => (
          <article key={x.id} className="ax-card ax-exchange">
            <h3 className="ax-q">{x.question}</h3>
            {!x.result && !x.error ? (
              <p className="ax-muted"><LoaderCircle className="ax-spin" size={14} /> Retrieving, grading the evidence, answering…</p>
            ) : null}
            {x.error ? <p className="ax-error">{x.error}</p> : null}
            {x.result ? <AnswerView result={x.result} /> : null}
          </article>
        ))}
      </div>
    </Shell>
  );
}

function AnswerView({ result }: { result: Answer }) {
  const verified = result.citations.filter((c) => c.verified).length;
  const topic = result.question;
  const firstSource = result.citations[0]?.source;
  return (
    <>
      {result.refused && result.general_answer ? (
        <>
          <p className="ax-general-tag">
            <CircleAlert size={15} /> Not in your course material. General-knowledge answer, with no citations:
          </p>
          <Prose text={result.general_answer} />
        </>
      ) : result.refused ? (
        <p className="ax-declined"><CircleAlert size={16} /> Not in the course material, so Athenix declines to answer.</p>
      ) : (
        <Prose text={result.answer} />
      )}
      {result.citations.length ? (
        <div className="ax-receipts">
          <p className="ax-receipt-head">
            <CheckCircle2 size={15} /> {verified} of {result.citations.length} citations verified against the retrieved passages
          </p>
          {result.citations.map((c, i) => (
            <details key={i} className="ax-receipt">
              <summary>
                <span className={c.verified ? "ax-ok" : "ax-bad"}>{c.verified ? "verified" : "unverified"}</span>
                {passageLabel(c)} — {sectionLabel(c.source)}
              </summary>
              {c.text ? <p>{c.text}</p> : null}
            </details>
          ))}
        </div>
      ) : null}
      <details className="ax-trace" hidden={Boolean(result.general_answer) && !result.citations.length}>
        <summary>Agent trace · {result.trace.length} attempt{result.trace.length === 1 ? "" : "s"}</summary>
        <ol>
          {result.trace.map((step) => (
            <li key={step.attempt}>
              <p>
                <strong>Attempt {step.attempt}</strong> searched “{step.query}” → <em>{step.decision || "—"}</em>
              </p>
              {step.reason ? <p className="ax-muted">{step.reason}</p> : null}
              {step.rewritten_query ? <p className="ax-muted">Rewrote the query: “{step.rewritten_query}”</p> : null}
              <p className="ax-muted">
                Retrieved: {step.retrieved.map((r) => `${passageLabel(r)} (${r.matched_by.join("+")})`).join(", ")}
              </p>
            </li>
          ))}
        </ol>
      </details>
      {!result.refused || result.general_answer ? (
        <Link
          className="ax-btn ax-btn-board"
          href={`/board?topic=${encodeURIComponent(topic)}${firstSource ? `&source=${encodeURIComponent(firstSource)}` : ""}`}
        >
          <PenLine size={15} /> Teach this on the Board
        </Link>
      ) : null}
    </>
  );
}
