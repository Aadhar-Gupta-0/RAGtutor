"use client";

// Home. No sidebar. The headline's last word rolls through the four modes until one is
// picked; under it is one big question box (typing a question means Proof). Below, four full-screen
// chapters show the same question in each mode.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUp, BookOpenCheck, Check, Layers, Mic, Moon, PenLine, Sun } from "lucide-react";
import { Mark } from "@/components/shell";
import { health } from "@/lib/athenix";
import { useNow, useStudy } from "@/lib/study-store";
import { setTheme, useTheme } from "@/lib/theme";

type ModeId = "proof" | "board" | "studio" | "live";

const MODES = [
  {
    id: "proof", name: "Proof", icon: BookOpenCheck, verb: "asking", does: "Ask a question",
    desc: "Get a straight answer. When your course material covers it, you see the exact passage it came from.",
    placeholder: "Ask anything", cta: "Ask",
  },
  {
    id: "board", name: "Board", icon: PenLine, verb: "watching", does: "Watch it taught",
    desc: "A teacher draws it out on a chalkboard and talks you through it, one step at a time.",
    placeholder: "What should the lesson be about?", cta: "Teach me",
  },
  {
    id: "studio", name: "Studio", icon: Layers, verb: "practising", does: "Practise it",
    desc: "Turn any topic into notes, flashcards and a quiz. Cards come back just before you would forget them.",
    placeholder: "What do you want to practise?", cta: "Practise",
  },
  {
    id: "live", name: "Live", icon: Mic, verb: "talking", does: "Talk it through",
    desc: "Speak with a tutor who shares your whiteboard. It sees what you draw, and draws back.",
    placeholder: "Live is a voice conversation. Press Start talking to begin.", cta: "Start talking",
  },
] as const satisfies ReadonlyArray<{ id: ModeId } & Record<string, unknown>>;

const IDEAS = [
  "Why is the sky blue?",
  "Explain recursion with a small example",
  "What caused the French Revolution?",
  "How do vaccines train the immune system?",
  "What is opportunity cost?",
];

function hrefFor(mode: ModeId, text: string) {
  const q = text.trim();
  if (mode === "live") return "/live";
  if (!q) return `/${mode}`;
  return mode === "proof" ? `/proof?q=${encodeURIComponent(q)}` : `/${mode}?topic=${encodeURIComponent(q)}`;
}

const verbOf = (id: ModeId) => MODES.find((m) => m.id === id)!.verb;
const CYCLE_MS = 3000;

// A hand-drawn mark under the rolling word, different for each mode: a tick, a chalk wave,
// a double underline, a sound wave.
const MARKS: Record<ModeId, string> = {
  proof: "M6 24C70 14 150 30 226 20l16 13L288 6",
  board: "M4 22q18-18 36 0t36 0 36 0 36 0 36 0 36 0 36 0 36 0",
  studio: "M6 13C90 7 200 9 294 12M24 31c86-6 176-4 256-1",
  live: "M4 20h34l8-14 10 28 10-34 10 36 10-26 8 10h36l8-12 10 24 10-20 8 8h112",
};

export default function Home() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [mode, setModeRaw] = useState<ModeId>("proof");
  const [last, setLast] = useState<ModeId | null>(null);
  const [picked, setPicked] = useState(false);
  const [text, setText] = useState("");
  const [idea, setIdea] = useState(0);
  const auto = !picked && !text;
  const setMode = (next: ModeId) => { setLast(mode); setModeRaw(next); };
  const pick = (next: ModeId) => { setPicked(true); if (next !== mode) setMode(next); };
  const [offline, setOffline] = useState(false);
  const current = MODES.find((m) => m.id === mode)!;
  const { state } = useStudy();
  const now = useNow();
  const due = now ? state.cards.filter((c) => c.memory.due <= now).length : 0;

  // Wake the course service early (free hosting sleeps) and say so only if it is unreachable.
  useEffect(() => { health().catch(() => setOffline(true)); }, []);

  // The empty box suggests a different question every few seconds.
  useEffect(() => {
    if (text) return;
    const timer = window.setInterval(() => setIdea((i) => (i + 1) % IDEAS.length), 3600);
    return () => window.clearInterval(timer);
  }, [text]);

  // Each chapter plays its little demonstration when it comes into view.
  useEffect(() => {
    const scroller = root.current;
    if (!scroller) return;
    const seen = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.classList.add("is-in"); seen.unobserve(entry.target); }
    }, { root: scroller, threshold: 0.16 });
    scroller.querySelectorAll(".hx-watch").forEach((node) => seen.observe(node));
    return () => seen.disconnect();
  }, []);

  // Scroll-linked motion, on phones too: the big statements light up word by word, and
  // (where chapters stack) a chapter sinks back and dims as the next one slides over it.
  useEffect(() => {
    const scroller = root.current;
    if (!scroller || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scrubs = [...scroller.querySelectorAll<HTMLElement>(".hx-scrub")].map((el) => ({ el, words: [...el.querySelectorAll<HTMLElement>("span")], shown: -1 }));
    const chapters = [...scroller.querySelectorAll<HTMLElement>(".hx-ch")];
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const scrub of scrubs) {
        const box = scrub.el.getBoundingClientRect();
        if (box.bottom < -40 || box.top > vh + 40) continue;
        // 0 when the text enters at the bottom, 1 by the time it reaches the upper part of the screen
        const progress = Math.min(1, Math.max(0, (vh * 0.92 - box.top) / (vh * 0.5 + box.height * 0.6)));
        const lit = progress * (scrub.words.length + 2);
        if (Math.abs(lit - scrub.shown) < 0.02) continue;
        scrub.shown = lit;
        scrub.words.forEach((word, i) => { word.style.opacity = String(Math.min(1, Math.max(0.14, lit - i))); });
      }
      const stacked = chapters.length > 1 && getComputedStyle(chapters[0]).position === "sticky";
      chapters.forEach((chapter, i) => {
        const next = chapters[i + 1];
        if (!stacked || !next) { if (chapter.style.transform) { chapter.style.transform = ""; chapter.style.filter = ""; } return; }
        const top = chapter.getBoundingClientRect().top;
        const covered = Math.min(1, Math.max(0, 1 - (next.getBoundingClientRect().top - top) / chapter.offsetHeight));
        chapter.style.transform = covered ? `scale(${(1 - covered * 0.07).toFixed(4)})` : "";
        chapter.style.filter = covered ? `brightness(${(1 - covered * 0.45).toFixed(3)})` : "";
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => { scroller.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, []);

  // Until a mode is picked, the headline rolls through the four on its own.
  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => {
      setLast(mode);
      setModeRaw(MODES[(MODES.findIndex((m) => m.id === mode) + 1) % MODES.length].id);
    }, CYCLE_MS);
    return () => window.clearTimeout(timer);
  }, [auto, mode]);

  // Typing without having picked a mode means a question, so it goes to Proof.
  const type = (value: string) => {
    if (!picked && value && mode !== "proof") setMode("proof");
    setText(value);
  };

  const go = () => router.push(hrefFor(mode, text));
  const placeholder = mode === "live" ? current.placeholder : mode === "proof" ? IDEAS[idea] : current.placeholder;

  return (
    <div ref={root} className={`ax-shell hx ax-tone-${mode}`}>
      <Cursor />
      <header className="hx-top">
        <Link href="/" className="hx-brand" aria-label="Athenix home"><Mark /><span>Athenix</span></Link>
        <nav className="hx-nav" aria-label="Modes">
          {MODES.map((m) => <Link key={m.id} href={`/${m.id}`}>{m.name}</Link>)}
        </nav>
        <ThemeButton />
      </header>

      <section className="hx-hero">
        <h1 className="hx-title">
          <span className="hx-title-top">Learn anything by</span>
          <span className="hx-roll" aria-live="off">
            {last && last !== mode ? <span className={`hx-verb is-out ax-tone-${last}`} key={`out-${last}`} aria-hidden>{verbOf(last)}.</span> : null}
            <span className={`hx-verb ax-tone-${mode}`} key={mode}>
              {current.verb}.
              <svg className="hx-mark" viewBox="0 0 300 40" preserveAspectRatio="none" fill="none" aria-hidden>
                <path d={MARKS[mode]} pathLength={1} />
              </svg>
            </span>
          </span>
        </h1>

        <form className="hx-ask" onSubmit={(e) => { e.preventDefault(); go(); }}>
          <textarea
            value={text}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } }}
            placeholder={placeholder}
            aria-label={current.placeholder}
            rows={1}
            maxLength={2000}
            autoFocus
          />
          <button type="submit" className="hx-send" aria-label={current.cta} title={current.cta}>
            {mode === "live" ? <Mic size={22} /> : <ArrowUp size={24} />}
          </button>
        </form>

        <div className={`hx-switch${auto ? " is-auto" : ""}`} role="radiogroup" aria-label="How do you want to learn it?">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              className={`hx-pick ax-tone-${m.id}${mode === m.id ? " is-on" : ""}`}
              onClick={() => pick(m.id)}
            >
              <m.icon size={17} aria-hidden />
              <span>{m.name}</span>
              <i aria-hidden />
            </button>
          ))}
        </div>

        <p className="hx-mode-line" key={mode}>{current.desc}</p>

        {offline ? (
          <p className="hx-note" role="status">The course service is not reachable right now. It may be waking up; try again in a minute.</p>
        ) : due ? (
          <Link href="/studio?tab=review" className="hx-due">{due} flashcard{due === 1 ? "" : "s"} due for review <ArrowRight size={15} /></Link>
        ) : null}

        <a className="hx-more" href="#modes" aria-label="See the four ways to learn"><ArrowDown size={18} /></a>
      </section>

      <div className="hx-chapters" id="modes">
        <Scrub className="hx-lead" parts={[["One question,"], ["“Why do we have seasons?”,", true], ["four ways to learn it."]]} />

        <section className="hx-ch hx-ch-proof hx-watch ax-tone-proof">
          <div className="hx-ch-text">
            <p className="hx-ch-name"><BookOpenCheck size={18} /> Proof</p>
            <h2>Ask, and see where the answer came from.</h2>
            <p>Every claim carries a number. Click it and the passage from your book opens, checked against what the search actually found.</p>
            <Link href="/proof" className="hx-open">Open Proof <ArrowRight size={16} /></Link>
          </div>
          <div className="hx-ch-art"><SceneProof /></div>
        </section>

        <section className="hx-ch hx-ch-board hx-watch ax-tone-board">
          <div className="hx-ch-text">
            <p className="hx-ch-name"><PenLine size={18} /> Board</p>
            <h2>Watch it drawn out, one step at a time.</h2>
            <p>A teacher’s voice, a piece of chalk, and a board that fills in as the idea builds. Raise your hand whenever you get lost.</p>
            <Link href="/board" className="hx-open">Open Board <ArrowRight size={16} /></Link>
          </div>
          <div className="hx-ch-art"><SceneBoard /></div>
        </section>

        <section className="hx-ch hx-ch-studio hx-watch ax-tone-studio">
          <div className="hx-ch-text">
            <p className="hx-ch-name"><Layers size={18} /> Studio</p>
            <h2>Practise until it sticks.</h2>
            <p>Notes, flashcards and a quiz from any topic. Cards return just before you would forget them, and your mistakes decide what comes next.</p>
            <Link href="/studio" className="hx-open">Open Studio <ArrowRight size={16} /></Link>
          </div>
          <div className="hx-ch-art"><SceneStudio /></div>
        </section>

        <section className="hx-ch hx-ch-live hx-watch ax-tone-live">
          <div className="hx-ch-text">
            <p className="hx-ch-name"><Mic size={18} /> Live</p>
            <h2>Talk it through, out loud.</h2>
            <p>A voice tutor on a whiteboard you both draw on. It sees your sketch, points at it, and adds to it while it explains.</p>
            <Link href="/live" className="hx-open">Open Live <ArrowRight size={16} /></Link>
          </div>
          <div className="hx-ch-art"><SceneLive /></div>
        </section>
      </div>

      <section className="hx-say">
        <Scrub parts={[
          ["Add"], ["your own book,", true], ["a chapter or your notes. Answers, lessons, cards and quizzes are then built from it and point to"],
          ["the page they used.", true], ["What it does not cover still gets answered, and is marked as"], ["general knowledge.", true],
        ]} />
      </section>

      <section className="hx-end hx-watch">
        <h2>What do you want to learn?</h2>
        <button type="button" className="hx-end-btn" onClick={() => { root.current?.scrollTo({ top: 0, behavior: "smooth" }); root.current?.querySelector("textarea")?.focus({ preventScroll: true }); }}>
          Ask your first question <ArrowUp size={18} />
        </button>
        <p className="hx-foot">Athenix keeps your chats, lessons and study record in this browser.</p>
      </section>
    </div>
  );
}

/** A cursor for the home page: a dot in the current mode's colour with a ring that trails it
 *  on a spring. The ring opens up over anything clickable and steps aside in the text box. */
function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dot.current;
    const r = ring.current;
    const host = d?.parentElement;
    if (!d || !r || !host) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    let x = -100, y = -100;       // pointer
    let rx = -100, ry = -100;     // ring position
    let vx = 0, vy = 0;           // ring velocity
    let frame = 0;
    let before = 0;
    let started = false;

    const tick = (time: number) => {
      const dt = Math.min(0.032, (time - before) / 1000 || 0.016);
      before = time;
      // a critically damped spring pulls the ring to the pointer
      const k = 320, c = 2 * Math.sqrt(k);
      vx += (k * (x - rx) - c * vx) * dt;
      vy += (k * (y - ry) - c * vy) * dt;
      rx += vx * dt;
      ry += vy * dt;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) + Math.abs(vx) + Math.abs(vy) > 0.1 ? requestAnimationFrame(tick) : 0;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x = event.clientX;
      y = event.clientY;
      if (!started) { started = true; rx = x; ry = y; host.classList.add("has-cursor"); }
      d.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const target = event.target as HTMLElement | null;
      host.dataset.cursor = target?.closest("textarea, input") ? "text" : target?.closest("a, button") ? "link" : "";
      if (!frame) { before = performance.now(); frame = requestAnimationFrame(tick); }
    };
    const down = () => host.classList.add("is-pressing");
    const up = () => host.classList.remove("is-pressing");
    const leave = () => { host.classList.remove("has-cursor"); started = false; };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      host.classList.remove("has-cursor", "is-pressing");
    };
  }, []);

  return (
    <>
      <div ref={ring} className="hx-cursor-ring" aria-hidden><i /></div>
      <div ref={dot} className="hx-cursor-dot" aria-hidden><i /></div>
    </>
  );
}

/** A large statement whose words light up one by one as it scrolls into view. Parts marked
 *  true are the ones that matter, and stay in the full ink colour. */
function Scrub({ parts, className = "" }: { parts: Array<[string, boolean?]>; className?: string }) {
  return (
    <p className={`hx-scrub ${className}`}>
      {parts.flatMap(([text, key], p) =>
        text.split(" ").map((word, i) => <span key={`${p}-${i}`} className={key ? "is-key" : undefined}>{word} </span>),
      )}
    </p>
  );
}

function ThemeButton() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="hx-theme" onClick={() => setTheme(next)} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function SceneProof() {
  return (
    <div className="hs hs-proof" aria-hidden>
      <p className="hs-you">Why do we have seasons?</p>
      <div className="hs-answer">
        <p style={{ "--d": 0 } as React.CSSProperties}>Because Earth’s axis is tilted about 23.5°. For half the year the northern half leans toward the Sun and gets more direct light <b>1</b>.</p>
        <p style={{ "--d": 1 } as React.CSSProperties}>It is not about distance: Earth is actually closest to the Sun in January <b>2</b>.</p>
      </div>
      <div className="hs-slip">
        <span>Sources<small>2/2 verified</small></span>
        <i style={{ "--d": 0 } as React.CSSProperties}>Astronomy, ch. 4 · p. 112 <em>verified</em></i>
        <i style={{ "--d": 1 } as React.CSSProperties}>Astronomy, ch. 4 · p. 115 <em>verified</em></i>
      </div>
    </div>
  );
}

function SceneBoard() {
  return (
    <div className="hs hs-board" aria-hidden>
      <svg viewBox="0 0 520 290" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* orbit */}
        <ellipse className="hs-draw" pathLength={1} style={{ "--d": 0 } as React.CSSProperties} cx="260" cy="150" rx="205" ry="92" stroke="#edeadb" strokeOpacity=".4" strokeWidth="2" strokeDasharray="0.012 0.012" />
        {/* sun */}
        <circle className="hs-draw" pathLength={1} style={{ "--d": 1 } as React.CSSProperties} cx="260" cy="150" r="26" stroke="#f2b544" strokeWidth="3.5" />
        <path className="hs-draw" pathLength={1} style={{ "--d": 2 } as React.CSSProperties} stroke="#f2b544" strokeWidth="2.5" d="M260 108v-14M260 192v14M218 150h-14M302 150h14M230 120l-10-10M290 180l10 10M290 120l10-10M230 180l-10 10" />
        {/* earth, left: tilted toward the sun */}
        <circle className="hs-draw" pathLength={1} style={{ "--d": 3 } as React.CSSProperties} cx="70" cy="150" r="20" stroke="#8ec5f2" strokeWidth="3" />
        <path className="hs-draw" pathLength={1} style={{ "--d": 4 } as React.CSSProperties} stroke="#f2a0b6" strokeWidth="2.5" d="M58 184 82 116" />
        {/* earth, right */}
        <circle className="hs-draw" pathLength={1} style={{ "--d": 5 } as React.CSSProperties} cx="450" cy="150" r="20" stroke="#8ec5f2" strokeWidth="3" />
        <path className="hs-draw" pathLength={1} style={{ "--d": 6 } as React.CSSProperties} stroke="#f2a0b6" strokeWidth="2.5" d="M438 184 462 116" />
        {/* sunlight */}
        <path className="hs-draw" pathLength={1} style={{ "--d": 7 } as React.CSSProperties} stroke="#9bdda6" strokeWidth="2.5" d="M196 150H104m0 0 12-8m-12 8 12 8" />
      </svg>
      <span className="hs-hand" style={{ left: "7%", top: "14%", "--d": 4 } as React.CSSProperties}>tilt 23.5°</span>
      <span className="hs-hand" style={{ left: "22%", top: "56%", "--d": 7 } as React.CSSProperties}>direct light = summer</span>
      <span className="hs-hand" style={{ right: "5%", top: "14%", "--d": 6 } as React.CSSProperties}>six months later</span>
      <p className="hs-caption"><i /><span>“…so in June the north leans toward the Sun, and the light hits it head on.”</span></p>
    </div>
  );
}

function SceneStudio() {
  return (
    <div className="hs hs-studio" aria-hidden>
      <div className="hs-flash">
        <div className="hs-flash-in">
          <span className="is-front">What causes the seasons?<small>tap to flip</small></span>
          <span className="is-back">Earth’s 23.5° axial tilt, not its distance from the Sun.<small>answer</small></span>
        </div>
      </div>
      <div className="hs-rate">{["Again", "Hard", "Good", "Easy"].map((r, i) => <i key={r} className={i === 2 ? "is-pick" : ""}>{r}</i>)}</div>
      <div className="hs-quiz">
        <p>True or false: summer happens when Earth is closest to the Sun.</p>
        <span><i>True</i><i className="is-right"><Check size={14} /> False</i></span>
      </div>
      <div className="hs-mastery"><span>Seasons</span><b><i /></b><em>back in 3 days</em></div>
    </div>
  );
}

function SceneLive() {
  return (
    <div className="hs hs-live" aria-hidden>
      <svg viewBox="0 0 520 250" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* what the student drew */}
        <path className="hs-draw" pathLength={1} style={{ "--d": 0 } as React.CSSProperties} stroke="currentColor" strokeWidth="3" d="M150 128c0-34 26-58 58-58s60 22 60 56-24 60-58 60-60-24-60-58Z" />
        {/* the tutor answers on the same board */}
        <path className="hs-draw" pathLength={1} style={{ "--d": 3 } as React.CSSProperties} stroke="var(--ax-live)" strokeWidth="3" d="M186 196 232 60" />
        <path className="hs-draw" pathLength={1} style={{ "--d": 5 } as React.CSSProperties} stroke="var(--ax-live)" strokeWidth="3" d="M392 96C356 88 316 84 262 76m0 0 14-9m-14 9 12 11" />
      </svg>
      <span className="hs-tag" style={{ left: "31%", top: "50%", "--d": 1 } as React.CSSProperties}>you drew this</span>
      <span className="hs-tag is-tutor" style={{ left: "62%", top: "28%", "--d": 6 } as React.CSSProperties}>this is the tilt</span>
      <div className="hs-talk">
        <p className="is-you" style={{ "--d": 2 } as React.CSSProperties}>“So why is it colder in winter?”</p>
        <p style={{ "--d": 4 } as React.CSSProperties}>“Look at your Earth. See this line? That’s the tilt…”</p>
      </div>
      <div className="hs-mic"><Mic size={16} /><span>{[40, 80, 56, 96, 64, 88, 48, 72, 36, 60].map((h, i) => <i key={i} style={{ "--h": h, "--i": i } as React.CSSProperties} />)}</span>Listening</div>
    </div>
  );
}
