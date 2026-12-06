"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Shell } from "@/components/shell";
import { UnitCircle } from "@/components/unit-circle";
import { type Health, health, sectionLabel } from "@/lib/athenix";
import { masteryBySection, useNow, useStudy } from "@/lib/study-store";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CLAIM =
  "Course answers cite the exact passage they came from. Anything the course does not cover is answered from general knowledge, and labelled that way.";
const CLAIM_WORDS = CLAIM.split(" ");
/** "cite the exact passage" and "labelled that way." carry the promise, so they take the Proof colour. */
const isKey = (i: number) => (i >= 2 && i <= 5) || i >= CLAIM_WORDS.length - 3;

const STAGES = [
  { name: "Retrieve", text: "Hybrid search finds the passages: meaning and keywords, fused into one ranking.", code: "embeddings + BM25 → RRF" },
  { name: "Grade", text: "An agent checks the evidence is enough. If not, it rewrites the query and tries again, or stops.", code: "answer · retry ×3 · stop" },
  { name: "Cite", text: "Answers, board steps, notes, cards and quiz items all point at numbered passages.", code: "[file, page, chunk]" },
  { name: "Verify in code", text: "Every citation must match a retrieved passage. Board drawings are bounds-checked. The rest is labelled general knowledge.", code: "unverified → repair once → decline" },
];

const LEVELS = [22, 46, 30, 64, 38, 80, 52, 96, 60, 84, 44, 70, 34, 56, 26, 40];

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [question, setQuestion] = useState("");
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

  useGSAP(() => {
    const scroller = root.current?.closest(".ax-main");
    if (!scroller) return;
    const media = gsap.matchMedia();

    // Cards below the fold rise in as they arrive; cards already on screen are left alone.
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const cards = gsap.utils.toArray<HTMLElement>(".ax-agent-card");
      const below = cards.filter((card) => card.getBoundingClientRect().top > window.innerHeight);
      gsap.set(below, { opacity: 0, y: 36 });
      ScrollTrigger.batch(cards, {
        scroller,
        start: "top 90%",
        once: true,
        onEnter: (batch) => {
          batch.forEach((card) => card.classList.add("is-in"));
          gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.08, overwrite: true, clearProps: "transform" });
        },
      });

      gsap.fromTo(".ax-word", { opacity: 0.16 }, {
        opacity: 1, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: ".ax-claim", scroller, start: "top 82%", end: "bottom 48%", scrub: true },
      });
    });

    // The pipeline is pinned (CSS sticky) on larger screens; scroll position runs the four checks.
    media.add("(prefers-reduced-motion: no-preference) and (min-width: 861px) and (min-height: 620px)", () => {
      const stages = gsap.utils.toArray<HTMLElement>(".ax-stage");
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ".ax-pipe", scroller, start: "top top", end: "bottom bottom", scrub: 0.3 },
      });
      timeline.fromTo(".ax-pipe-fill", { scaleY: 0 }, { scaleY: 1, duration: stages.length }, 0);
      stages.forEach((stage, i) => {
        timeline.fromTo(stage, { opacity: 0.22, x: 14 }, { opacity: 1, x: 0, duration: 0.45, ease: "power2.out" }, i * 0.95);
      });
    });

    // Without scroll effects the cards still need their "arrived" state.
    media.add("(prefers-reduced-motion: reduce)", () => {
      gsap.utils.toArray<HTMLElement>(".ax-agent-card").forEach((card) => card.classList.add("is-in"));
    });
  }, { scope: root });

  function askFromHere(event: React.FormEvent) {
    event.preventDefault();
    const q = question.trim();
    router.push(q ? `/proof?q=${encodeURIComponent(q)}` : "/proof");
  }

  return (
    <Shell home>
      <div ref={root}>
        <section className="ax-hero">
          <h1 className="ax-hero-title">
            <span className="ax-line"><span style={{ "--d": 0 } as React.CSSProperties}>A tutor that answers anything,</span></span>
            <span className="ax-line"><span style={{ "--d": 1 } as React.CSSProperties}>and shows you <em>the source</em>.</span></span>
          </h1>

          <div className="ax-hero-sub">
            <p className="ax-lede ax-rise" style={{ "--d": 4 } as React.CSSProperties}>
Ask it anything. Right now its course is trigonometry, from the OpenStax Precalculus textbook, so those
              answers link to the exact passage in the book. Anything else it answers from general knowledge and tells
              you so.
            </p>
            <div className="ax-rise" style={{ "--d": 5 } as React.CSSProperties}>
              <form className="ax-hero-ask" onSubmit={askFromHere}>
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Why is the period of tangent π?"
                  aria-label="Ask the course a question"
                  maxLength={2000}
                />
                <button className="ax-btn" type="submit">Ask the course <ArrowRight size={16} /></button>
              </form>
              {status ? null : (
                <p className="ax-status" role="status">
                  {offline ? (
                    <><span className="ax-dot" /> The course service is not reachable. It may be waking up; try again in a minute.</>
                  ) : (
                    <><span className="ax-dot is-wait" /> Connecting to the course…</>
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="ax-rise" style={{ "--d": 6 } as React.CSSProperties}>
            <UnitCircle />
          </div>
        </section>

        {due || weakest ? (
          <section className="ax-today" aria-label="Pick up where you left off">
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

        <section className="ax-bento" aria-label="What Athenix does">
          <Link href="/proof" className="ax-agent-card ax-tone-proof">
            <h2>Ask a question. <span>See the passage.</span></h2>
            <p>It searches the textbook, checks it found enough to answer, and shows you each passage it used so you can read it yourself.</p>
            <div className="ax-vig ax-vig-proof" aria-hidden>
              <div className="ax-mini-slip">
                <div><span>§5.1 · chunk 4</span><b>VERIFIED</b></div>
                <div><span>§5.1 · chunk 5</span><b>VERIFIED</b></div>
                <div><span>§5.2 · chunk 2</span><b>VERIFIED</b></div>
              </div>
            </div>
            <span className="ax-go">Open Proof <ArrowRight size={16} /></span>
          </Link>

          <Link href="/board" className="ax-agent-card ax-tone-board">
            <h2>Watch it <span>taught in chalk.</span></h2>
            <p>Pick a topic and it is drawn and talked through step by step. Raise your hand and it answers on the same board.</p>
            <div className="ax-vig ax-vig-board" aria-hidden>
              <svg viewBox="0 0 400 160" preserveAspectRatio="none" fill="none" strokeLinecap="round">
                <line x1="16" y1="80" x2="384" y2="80" stroke="#edeadb" strokeOpacity="0.4" strokeWidth="1.5" />
                <path className="is-first" pathLength={1} stroke="#f2b544" strokeWidth="3" d="M16 80C47 10 77 10 108 80S169 150 200 80 261 10 292 80 353 150 384 80" />
                <path className="is-second" pathLength={1} stroke="#8ec5f2" strokeWidth="3" d="M16 30C47 30 77 130 108 130S169 30 200 30 261 130 292 130 353 30 384 30" />
              </svg>
            </div>
            <span className="ax-go">Open Board <ArrowRight size={16} /></span>
          </Link>

          <Link href="/studio" className="ax-agent-card ax-tone-studio">
            <h2>Practise <span>until it sticks.</span></h2>
            <p>Notes, flashcards and quizzes for any section. Cards come back just before you would forget them.</p>
            <div className="ax-vig ax-vig-studio" aria-hidden>
              <span>2π radians</span>
              <span>sin t = y</span>
              <span>What is one radian?</span>
            </div>
            <span className="ax-go">Open Studio <ArrowRight size={16} /></span>
          </Link>

          <Link href="/live" className="ax-agent-card ax-tone-live">
            <h2>Talk it through <span>out loud.</span></h2>
            <p>A voice tutor on a shared whiteboard. It sees what you draw, reads your PDFs, runs code, and checks facts against the course.</p>
            <div className="ax-vig ax-vig-live" aria-hidden>
              {LEVELS.map((h, i) => <i key={i} style={{ "--h": h } as React.CSSProperties} />)}
            </div>
            <span className="ax-go">Open Live <ArrowRight size={16} /></span>
          </Link>
        </section>

        <p className="ax-claim">
          {CLAIM_WORDS.map((word, i) => (
            <span key={i} className={`ax-word${isKey(i) ? " is-key" : ""}`}>{word}</span>
          ))}
        </p>

        <section className="ax-pipe">
          <div className="ax-pipe-pin">
            <div className="ax-pipe-head">
              <h2>How it stays honest</h2>
              <p>Four checks run in this order on every answer. The last one is plain code, not a model.</p>
            </div>
            <ol className="ax-pipe-stages">
              <li className="ax-pipe-rail" aria-hidden><span className="ax-pipe-fill" /></li>
              {STAGES.map((stage) => (
                <li key={stage.name} className="ax-stage">
                  <h3>{stage.name}</h3>
                  <p>{stage.text}</p>
                  <code>{stage.code}</code>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="ax-close">
          <h2>Ask it something. Check the source.</h2>
          <div className="ax-close-actions">
            <Link href="/proof" className="ax-btn">Ask the course <ArrowRight size={16} /></Link>
            <Link href="/board" className="ax-btn ax-btn-ghost">Watch a lesson <ArrowUpRight size={16} /></Link>
          </div>
        </section>
        <p className="ax-foot">Course material: OpenStax Precalculus 2e, chapters 5 to 8 (trigonometry), CC BY-NC-SA 4.0.</p>
      </div>
    </Shell>
  );
}
