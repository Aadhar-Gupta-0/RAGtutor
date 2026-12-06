"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenCheck, Layers, Mic, PenLine } from "lucide-react";
import { Shell } from "@/components/shell";
import { type Health, health } from "@/lib/athenix";
import { masteryBySection, useNow, useStudy } from "@/lib/study-store";
import { sectionLabel } from "@/lib/athenix";

const AGENTS = [
  {
    href: "/proof", tone: "proof", icon: BookOpenCheck, name: "Proof",
    line: "Ask anything. Get an answer with receipts.",
    body: "An agent retrieves passages, grades whether they are enough, retries with a rewritten query, and answers with verified citations. Anything outside the course gets a labelled general answer.",
  },
  {
    href: "/board", tone: "board", icon: PenLine, name: "Board",
    line: "A professor that teaches on a chalkboard.",
    body: "Pick a topic and watch it drawn and narrated step by step: diagrams, graphs, working. Raise your hand mid-lesson and it answers on the same board.",
  },
  {
    href: "/studio", tone: "studio", icon: Layers, name: "Studio",
    line: "Notes, flashcards and quizzes that remember you.",
    body: "Generate cited study material for any section. Flashcards follow FSRS spaced repetition; quiz mistakes become your weak-spot map.",
  },
  {
    href: "/live", tone: "live", icon: Mic, name: "Live",
    line: "Talk it through on a shared whiteboard.",
    body: "A voice professor that sees your board, draws, reads your PDFs and runs code — and checks course facts with Proof. Voice needs an OpenAI key.",
  },
] as const;

export default function Home() {
  const [status, setStatus] = useState<Health | null>(null);
  const [offline, setOffline] = useState(false);
  const { state } = useStudy();
  const now = useNow();
  const due = now ? state.cards.filter((c) => c.memory.due <= now).length : 0;
  const weakest = useMemo(
    () => masteryBySection(state).filter((m) => m.mastery !== null).sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0))[0],
    [state],
  );

  useEffect(() => {
    health().then(setStatus).catch(() => setOffline(true));
  }, []);

  return (
    <Shell>
      <section className="ax-hero">
        <p className="ax-eyebrow">Athenix · wisdom with receipts</p>
        <h1>A tutor that answers anything,<br />and shows its receipts.</h1>
        <p className="ax-lede">
          Load a course and Athenix becomes four agents around it — a cited answer engine, a chalkboard professor, a study
          studio and a live voice tutor. Course answers cite the exact passage; anything the course does not cover is
          answered from general knowledge and clearly labelled. Today it is loaded with <em>OpenStax Precalculus 2e</em>,
          chapters 5–8.
        </p>
        <p className="ax-status">
          {status ? (
            <>
              <span className="ax-dot is-on" /> Course online · {status.provider} / {status.chat_model}
              {status.key_configured ? "" : " · no API key on the server"}
            </>
          ) : offline ? (
            <><span className="ax-dot" /> Course service unreachable — it may be waking up; try again in a minute.</>
          ) : (
            <><span className="ax-dot is-wait" /> Connecting to the course…</>
          )}
        </p>
      </section>

      {due || weakest ? (
        <section className="ax-today">
          {due ? (
            <Link href="/studio?tab=review" className="ax-card ax-today-item">
              <strong>{due} flashcard{due === 1 ? "" : "s"} due</strong><span>Review now <ArrowRight size={14} /></span>
            </Link>
          ) : null}
          {weakest ? (
            <Link href="/studio?tab=progress" className="ax-card ax-today-item">
              <strong>Weak spot: {weakest.section.startsWith("topic:") ? weakest.topic : sectionLabel(weakest.section)}</strong>
              <span>{Math.round((weakest.mastery ?? 0) * 100)}% mastery <ArrowRight size={14} /></span>
            </Link>
          ) : null}
        </section>
      ) : null}

      <section className="ax-agents">
        {AGENTS.map(({ href, tone, icon: Icon, name, line, body }) => (
          <Link key={href} href={href} className={`ax-agent-card ax-tone-${tone}`}>
            <span className="ax-agent-icon"><Icon size={22} strokeWidth={1.7} /></span>
            <h2>{name}</h2>
            <p className="ax-agent-line">{line}</p>
            <p>{body}</p>
            <span className="ax-go">Open {name} <ArrowRight size={14} /></span>
          </Link>
        ))}
      </section>

      <section className="ax-how">
        <h2>How it stays honest</h2>
        <ol>
          <li><strong>Retrieve.</strong> Hybrid search (meaning + keywords, fused with RRF) finds the passages.</li>
          <li><strong>Grade.</strong> An agent checks the evidence is enough; if not it rewrites the query and retries, or stops.</li>
          <li><strong>Cite.</strong> Answers, board steps, notes, cards and quiz items all point at numbered passages.</li>
          <li><strong>Verify in code.</strong> Citations must match retrieved passages; board drawings are bounds-checked and text kept apart; anything outside the course is labelled general knowledge.</li>
        </ol>
      </section>
    </Shell>
  );
}
