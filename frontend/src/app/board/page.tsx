"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp, ChevronLeft, ChevronRight, LoaderCircle, Pause, Play, Plus, RotateCcw, ShieldCheck, Volume2, VolumeX, X, Layers } from "lucide-react";
import { Shell, SideHistory } from "@/components/shell";
import { CiteChips, PassageList } from "@/components/citations";
import { boardAt, Chalkboard, describe, textBox } from "@/components/chalkboard";
import { SectionSelect, useSections } from "@/components/sections";
import { type BoardOp, type BoardStep, boardLesson, describeSection, errorText, type Passage } from "@/lib/athenix";
import { deleteLesson, type SavedStep, saveLesson, useLessons } from "@/lib/lessons";
import { narrate, preload } from "@/lib/narrator";

const STARTERS = [
  "How does a vaccine train the immune system?",
  "Why do we have seasons?",
  "How does compound interest grow?",
  "How supply and demand set a price",
];

/** Give a continuation's new ids a prefix so they never collide with later steps. */
function namespace(steps: BoardStep[], prefix: string, existing: Set<string>): BoardStep[] {
  const created = new Set<string>();
  for (const s of steps) for (const op of s.ops) if (op.op !== "erase" && op.op !== "clear") created.add(op.id);
  const rename = (id: string) => (created.has(id) && !existing.has(id) ? `${prefix}${id}` : id);
  return steps.map((s) => ({
    ...s,
    ops: s.ops.map((op): BoardOp => (op.op === "erase" ? { ...op, target: rename(op.target) } : { ...op, id: rename(op.id) })),
  }));
}

function BoardApp() {
  const params = useSearchParams();
  const { sections } = useSections();
  const lessons = useLessons();
  const [text, setText] = useState("");
  const [source, setSource] = useState(params.get("source") ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [steps, setSteps] = useState<SavedStep[]>([]);
  const [current, setCurrent] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifier, setVerifier] = useState<{ fixes: number; issues: string[] }>({ fixes: 0, issues: [] });
  const [general, setGeneral] = useState(false);
  const autoStarted = useRef(false);
  const timer = useRef<number | null>(null);
  const stopSpeech = useRef<(() => void) | null>(null);
  const menu = useRef<HTMLDivElement>(null);

  const items = useMemo(() => boardAt(steps, current), [steps, current]);
  const step = current >= 0 ? steps[current] : null;
  const passages = useMemo(() => {
    const seen = new Map<string, Passage>();
    for (const s of steps) for (const p of s.passages) seen.set(`${p.source}#${p.chunk_id}`, p);
    return [...seen.values()].map((p, i) => ({ ...p, n: i + 1 }));
  }, [steps]);

  const stopVoice = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    stopSpeech.current?.();
    stopSpeech.current = null;
  }, []);

  // Narrate the current step; when it finishes, move on while playing.
  useEffect(() => {
    if (!playing || !step) return;
    let cancelled = false;
    const advance = () => {
      if (cancelled) return;
      if (current < steps.length - 1) setCurrent((c) => c + 1);
      else setPlaying(false);
    };
    const drawTime = step.ops.length * 650 + 600;
    if (!muted && step.say) {
      const started = Date.now();
      stopSpeech.current = narrate(step.say, () => {
        timer.current = window.setTimeout(advance, Math.max(500, drawTime - (Date.now() - started)));
      });
      const upcoming = steps[current + 1]?.say;
      if (upcoming) void preload(upcoming);
    } else {
      const words = step.say.split(/\s+/).length;
      timer.current = window.setTimeout(advance, Math.max(drawTime, 1200 + words * 330));
    }
    return () => { cancelled = true; stopVoice(); };
  }, [playing, current, step, steps, muted, stopVoice]);

  useEffect(() => () => stopVoice(), [stopVoice]);

  // The + menu closes on a click outside it or Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menu.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [menuOpen]);

  const reset = useCallback(() => {
    stopVoice();
    setPlaying(false);
    setLessonId(null);
    setSteps([]); setCurrent(-1); setTitle(""); setTopic(""); setGeneral(false);
    setVerifier({ fixes: 0, issues: [] });
    setError(null); setNotice(null);
  }, [stopVoice]);

  const teach = useCallback(async (t: string, file: string, autoplay: boolean) => {
    const what = t.trim() || (file ? describeSection(file).title : "");
    if (!what) return;
    reset();
    setBusy("Reading the course and planning the board…");
    try {
      const lesson = await boardLesson(what, { source: file || null });
      if (lesson.declined || !lesson.steps.length) {
        setNotice(lesson.message || "The course material does not cover this topic, so Athenix will not teach it.");
        return;
      }
      const saved = lesson.steps.map((s) => ({ ...s, passages: lesson.passages }));
      const lessonTitle = lesson.title || what;
      setTopic(what);
      setTitle(lessonTitle);
      setVerifier(lesson.verifier);
      setGeneral(Boolean(lesson.general));
      setSteps(saved);
      setCurrent(0);
      setPlaying(autoplay);
      setLessonId(saveLesson({ title: lessonTitle, topic: what, source: file, general: Boolean(lesson.general), verifier: lesson.verifier, steps: saved }));
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }, [reset]);

  // Arriving from Proof or Studio with ?topic=…: prepare the lesson, wait for Play.
  useEffect(() => {
    const initial = params.get("topic");
    if (initial && !autoStarted.current) {
      autoStarted.current = true;
      void teach(initial, params.get("source") ?? "", false);
    }
  }, [params, teach]);

  /** A question about the board: answered on the same board, saved into the lesson. */
  async function raiseHand(q: string) {
    stopVoice();
    setPlaying(false);
    setBusy("Thinking about your question…");
    setError(null);
    try {
      const at = Math.max(current, 0);
      const onBoard = boardAt(steps, at);
      const result = await boardLesson(topic, {
        question: q,
        board: onBoard.map((item) =>
          item.op === "write"
            ? { id: item.id, label: describe(item), text: true, box: textBox(item) }
            : { id: item.id, label: describe(item) },
        ),
        source: source || null,
      });
      if (result.declined || !result.steps.length) {
        setNotice(`“${q}”: ${result.message || "the course material does not cover this, so Athenix will not answer it."}`);
        return;
      }
      const existing = new Set(onBoard.map((i) => i.id));
      const extra = namespace(result.steps, `q${Date.now().toString(36)}_`, existing).map((s, i) => ({
        ...s, passages: result.passages, question: i === 0 ? q : undefined,
      }));
      const next = [...steps.slice(0, at + 1), ...extra, ...steps.slice(at + 1)];
      const nextVerifier = { fixes: verifier.fixes + result.verifier.fixes, issues: [...verifier.issues, ...result.verifier.issues] };
      setSteps(next);
      setVerifier(nextVerifier);
      setCurrent(at + 1);
      setPlaying(true);
      setNotice(null);
      if (lessonId) saveLesson({ id: lessonId, title, topic, source, general, verifier: nextVerifier, steps: next });
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  function send() {
    const q = text.trim();
    if (busy) return;
    if (steps.length) {
      if (!q) return;
      setText("");
      void raiseHand(q);
    } else {
      if (!q && !source) return;
      setText("");
      void teach(q, source, true);
    }
  }

  function open(id: string) {
    const lesson = lessons.find((l) => l.id === id);
    if (!lesson) return;
    stopVoice();
    setLessonId(lesson.id);
    setTitle(lesson.title); setTopic(lesson.topic); setSource(lesson.source);
    setGeneral(lesson.general); setVerifier(lesson.verifier);
    setSteps(lesson.steps); setCurrent(0); setPlaying(false);
    setError(null); setNotice(null);
  }

  const go = (index: number) => {
    stopVoice();
    setCurrent(Math.min(Math.max(index, 0), steps.length - 1));
  };

  const togglePlay = () => {
    if (playing) { stopVoice(); setPlaying(false); return; }
    if (current >= steps.length - 1) setCurrent(0);
    setPlaying(true);
  };

  // Arrow keys step through the lesson and space plays or pauses, unless you are typing.
  const keys = useRef({ go, togglePlay, current, count: steps.length });
  useEffect(() => { keys.current = { go, togglePlay, current, count: steps.length }; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, button, a") || event.metaKey || event.ctrlKey || event.altKey) return;
      const k = keys.current;
      if (!k.count) return;
      if (event.key === "ArrowRight") k.go(k.current + 1);
      else if (event.key === "ArrowLeft") k.go(k.current - 1);
      else if (event.key === " ") { event.preventDefault(); k.togglePlay(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const finished = current >= steps.length - 1 && current > 0;
  const sourceName = source ? describeSection(source) : null;

  return (
    <Shell
      wide
      side={
        <SideHistory
          newLabel="New lesson"
          onNew={reset}
          items={lessons}
          activeId={lessonId}
          onPick={open}
          onDelete={(id) => { deleteLesson(id); if (id === lessonId) reset(); }}
          empty="Your lessons are saved here, so you can replay them."
        />
      }
    >
      <div className="ax-bd ax-tone-board">
        <div className={`ax-bd-stage${steps.length ? " has-steps" : ""}`}>
          <section className="ax-bd-main">
            <div className="ax-bd-fit">
              <div className="ax-bd-frame">
                <div className="ax-board-frame">
                  <Chalkboard items={items} current={current} />
                  {!steps.length && !busy ? (
                    <div className="ax-board-empty">
                      {notice ? <p className="ax-board-notice">{notice}</p> : <p>What should I teach you today?</p>}
                      <div className="ax-starters">
                        {STARTERS.map((s) => (
                          <button key={s} type="button" onClick={() => void teach(s, source, true)}>{s}</button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {busy ? (
                    <div className="ax-board-busy" role="status">
                      <svg className="ax-squiggle" viewBox="0 0 44 16" fill="none" aria-hidden>
                        <path d="M2 8C7 -2 12 -2 17 8S27 18 32 8 37 -2 42 8" pathLength={1} stroke="#f2b544" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                      {busy}
                    </div>
                  ) : null}
                </div>
                <div className="ax-board-tray" aria-hidden><i /><i /><i /><b /></div>
              </div>
            </div>

            {steps.length ? (
              <div className="ax-bd-bar">
                <button type="button" className="ax-icon" onClick={() => go(current - 1)} disabled={current <= 0} aria-label="Previous step"><ChevronLeft size={18} /></button>
                <button type="button" className="ax-icon ax-icon-main" onClick={togglePlay} aria-label={playing ? "Pause" : finished ? "Play again" : "Play"}>
                  {playing ? <Pause size={20} /> : finished ? <RotateCcw size={20} /> : <Play size={20} />}
                </button>
                <button type="button" className="ax-icon" onClick={() => go(current + 1)} disabled={current >= steps.length - 1} aria-label="Next step"><ChevronRight size={18} /></button>
                <div className="ax-bd-say" key={current} aria-live="polite">
                  {step?.question ? <span className="ax-asked">You asked: “{step.question}” · </span> : null}
                  {step?.say}
                </div>
                <span className="ax-step-count">{current + 1} / {steps.length}</span>
                <button type="button" className="ax-icon" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn the voice on" : "Turn the voice off"}>
                  {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
              </div>
            ) : null}
            {error ? <p className="ax-error">{error}</p> : null}
            {notice && steps.length ? <p className="ax-board-notice ax-light">{notice}</p> : null}
          </section>

          {steps.length ? (
            <aside className="ax-bd-steps">
              <h2>{title}</h2>
              <Link className="ax-bd-next" href={`/studio?topic=${encodeURIComponent(title.slice(0, 300))}${source ? `&source=${encodeURIComponent(source)}` : ""}`}>
                <Layers size={14} /> Practise this in Studio
              </Link>
              {general ? (
                <p className="ax-bd-tag is-general">General knowledge · no citations</p>
              ) : (
                <p className="ax-bd-tag" title={verifier.issues.join("\n") || "Nothing needed fixing."}>
                  <ShieldCheck size={14} /> Cites the course
                </p>
              )}
              <ol className="ax-outline">
                {steps.map((s, i) => (
                  <li key={i} className={i === current ? "is-current" : i < current ? "is-done" : undefined}>
                    <button type="button" onClick={() => go(i)}>
                      {s.question ? <span className="ax-q-tag">Q</span> : null}
                      {s.say}
                    </button>
                  </li>
                ))}
              </ol>
              {step ? <CiteChips cite={step.cite} passages={step.passages} /> : null}
              <PassageList passages={passages} />
            </aside>
          ) : null}
        </div>

        <form className="ax-bd-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <div className="ax-bd-plus" ref={menu}>
            <button type="button" className="ax-bd-plus-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Add a PDF to teach from">
              <Plus size={20} />
            </button>
            {menuOpen ? (
              <div className="ax-bd-menu">
                <p className="ax-side-label">Teach from your own book or notes</p>
                <SectionSelect sections={sections} value={source} onChange={setSource} addOnly />
              </div>
            ) : null}
          </div>
          {sourceName ? (
            <span className="ax-bd-chip" title={sourceName.title}>
              {sourceName.code ? `§${sourceName.code}` : sourceName.title}
              <button type="button" onClick={() => setSource("")} aria-label="Stop teaching from this file"><X size={13} /></button>
            </span>
          ) : null}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder={steps.length ? "Raise your hand: ask about this board" : "What should I teach you?"}
            aria-label={steps.length ? "Your question about the board" : "Lesson topic"}
            rows={1}
            maxLength={1000}
          />
          <button type="submit" className="ax-send" disabled={Boolean(busy) || (!text.trim() && !(source && !steps.length))} aria-label={steps.length ? "Ask" : "Teach it"}>
            {busy ? <LoaderCircle className="ax-spin" size={20} /> : <ArrowUp size={20} />}
          </button>
        </form>
      </div>
    </Shell>
  );
}

export default function BoardPage() {
  return (
    <Suspense>
      <BoardApp />
    </Suspense>
  );
}
