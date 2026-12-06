"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronLeft, ChevronRight, Hand, LoaderCircle, Pause, Play, RotateCcw, ShieldCheck, Sparkles, Volume2, VolumeX,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { CiteChips, PassageList } from "@/components/citations";
import { boardAt, Chalkboard, describe, textBox } from "@/components/chalkboard";
import { SectionSelect, useSections } from "@/components/sections";
import { type BoardOp, type BoardStep, boardLesson, errorText, type Passage } from "@/lib/athenix";

type PlayStep = BoardStep & { passages: Passage[]; question?: string };

const STARTERS = [
  "The unit circle: sine and cosine as coordinates",
  "Converting degrees to radians",
  "Graph of y = 2 sin(x) — amplitude and period",
  "The Law of Cosines",
  "Pythagorean identity sin²θ + cos²θ = 1",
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

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  return (
    english.find((v) => /natural|neural/i.test(v.name)) ??
    english.find((v) => /google uk english|google us english/i.test(v.name)) ??
    english[0] ?? null
  );
}

function BoardApp() {
  const params = useSearchParams();
  const { sections } = useSections();
  const [topic, setTopic] = useState(params.get("topic") ?? "");
  const [source, setSource] = useState(params.get("source") ?? "");
  const [title, setTitle] = useState("");
  const [steps, setSteps] = useState<PlayStep[]>([]);
  const [current, setCurrent] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifier, setVerifier] = useState<{ fixes: number; issues: string[] } | null>(null);
  const [general, setGeneral] = useState(false);
  const [hand, setHand] = useState("");
  const [handOpen, setHandOpen] = useState(false);
  const lessonTopic = useRef("");
  const autoStarted = useRef(false);
  const timer = useRef<number | null>(null);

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
    window.speechSynthesis?.cancel();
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
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!muted && synth && step.say) {
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(step.say);
      const voice = pickVoice();
      if (voice) utterance.voice = voice;
      utterance.rate = 1.02;
      const started = Date.now();
      utterance.onend = () => {
        const wait = Math.max(500, drawTime - (Date.now() - started));
        timer.current = window.setTimeout(advance, wait);
      };
      utterance.onerror = () => { timer.current = window.setTimeout(advance, Math.max(drawTime, 3000)); };
      synth.speak(utterance);
    } else {
      const words = step.say.split(/\s+/).length;
      timer.current = window.setTimeout(advance, Math.max(drawTime, 1200 + words * 330));
    }
    return () => { cancelled = true; stopVoice(); };
  }, [playing, current, step, steps.length, muted, stopVoice]);

  useEffect(() => () => stopVoice(), [stopVoice]);

  const teach = useCallback(async (text: string, file: string, autoplay: boolean) => {
    const t = text.trim();
    if (!t) return;
    stopVoice();
    setPlaying(false);
    setBusy("Reading the course and planning the board…");
    setError(null);
    setNotice(null);
    try {
      const lesson = await boardLesson(t, { source: file || null });
      if (lesson.declined) {
        setSteps([]); setCurrent(-1); setTitle(""); setVerifier(null); setGeneral(false);
        setNotice(lesson.message || "The course material does not cover this topic, so Athenix will not teach it.");
        return;
      }
      lessonTopic.current = t;
      setTitle(lesson.title || t);
      setVerifier(lesson.verifier);
      setGeneral(Boolean(lesson.general));
      setSteps(lesson.steps.map((s) => ({ ...s, passages: lesson.passages })));
      setCurrent(0);
      setPlaying(autoplay);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }, [stopVoice]);

  // Arriving from Proof or Studio with ?topic=…: prepare the lesson, wait for Play.
  useEffect(() => {
    const initial = params.get("topic");
    if (initial && !autoStarted.current) {
      autoStarted.current = true;
      void teach(initial, params.get("source") ?? "", false);
    }
  }, [params, teach]);

  async function raiseHand() {
    const q = hand.trim();
    if (!q || !steps.length) return;
    stopVoice();
    setPlaying(false);
    setBusy("Thinking about your question…");
    setError(null);
    try {
      const at = Math.max(current, 0);
      const onBoard = boardAt(steps, at);
      const result = await boardLesson(lessonTopic.current, {
        question: q,
        board: onBoard.map((item) =>
          item.op === "write"
            ? { id: item.id, label: describe(item), text: true, box: textBox(item) }
            : { id: item.id, label: describe(item) },
        ),
        source: source || null,
      });
      if (result.declined || !result.steps.length) {
        setNotice(`“${q}” — ${result.message || "the course material does not cover this, so Athenix will not answer it."}`);
        return;
      }
      const existing = new Set(onBoard.map((i) => i.id));
      const extra = namespace(result.steps, `q${Date.now().toString(36)}_`, existing).map((s, i) => ({
        ...s,
        passages: result.passages,
        question: i === 0 ? q : undefined,
      }));
      setSteps((all) => [...all.slice(0, at + 1), ...extra, ...all.slice(at + 1)]);
      setVerifier((v) => (v ? { fixes: v.fixes + result.verifier.fixes, issues: [...v.issues, ...result.verifier.issues] } : result.verifier));
      setHand("");
      setHandOpen(false);
      setCurrent(at + 1);
      setPlaying(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  const go = (index: number) => {
    stopVoice();
    setCurrent(Math.min(Math.max(index, 0), steps.length - 1));
  };

  return (
    <Shell wide>
      <div className="ax-board-page">
        <form
          className="ax-board-bar"
          onSubmit={(e) => { e.preventDefault(); void teach(topic, source, true); }}
        >
          <span className="ax-agent ax-tone-board"><Sparkles size={15} /> Board</span>
          <input
            className="ax-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What should the professor teach? e.g. the unit circle"
            maxLength={300}
          />
          <SectionSelect sections={sections} value={source} onChange={setSource} anyLabel="Any section" />
          <button className="ax-btn ax-btn-board" disabled={Boolean(busy) || !topic.trim()} type="submit">
            {busy && !handOpen ? <LoaderCircle className="ax-spin" size={16} /> : <Sparkles size={15} />} Teach
          </button>
        </form>

        <div className="ax-board-layout">
          <section className="ax-board-stage">
            <div className="ax-board-frame">
              <Chalkboard items={items} current={current} />
              {!steps.length && !busy ? (
                <div className="ax-board-empty">
                  {notice ? <p className="ax-board-notice">{notice}</p> : <p>Pick a topic and the professor will teach it here, step by step, from the course material.</p>}
                  <div className="ax-examples">
                    {STARTERS.map((s) => (
                      <button key={s} type="button" className="ax-pill ax-pill-dark" onClick={() => { setTopic(s); void teach(s, source, true); }}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
              {busy ? <div className="ax-board-busy"><LoaderCircle className="ax-spin" size={18} /> {busy}</div> : null}
            </div>

            {steps.length ? (
              <div className="ax-caption">
                <div className="ax-controls">
                  <button type="button" className="ax-icon" onClick={() => go(current - 1)} disabled={current <= 0} aria-label="Previous step"><ChevronLeft size={18} /></button>
                  <button
                    type="button"
                    className="ax-icon ax-icon-main"
                    onClick={() => {
                      if (playing) { stopVoice(); setPlaying(false); }
                      else { if (current >= steps.length - 1) setCurrent(0); setPlaying(true); }
                    }}
                    aria-label={playing ? "Pause" : "Play"}
                  >
                    {playing ? <Pause size={18} /> : current >= steps.length - 1 && current > 0 ? <RotateCcw size={18} /> : <Play size={18} />}
                  </button>
                  <button type="button" className="ax-icon" onClick={() => go(current + 1)} disabled={current >= steps.length - 1} aria-label="Next step"><ChevronRight size={18} /></button>
                  <span className="ax-step-count">{current + 1} / {steps.length}</span>
                  <button type="button" className="ax-icon" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute narration" : "Mute narration"}>
                    {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  </button>
                  <button type="button" className={`ax-btn ax-btn-hand${handOpen ? " is-on" : ""}`} onClick={() => { setHandOpen((o) => !o); stopVoice(); setPlaying(false); }}>
                    <Hand size={15} /> Raise hand
                  </button>
                </div>
                {handOpen ? (
                  <form className="ax-hand" onSubmit={(e) => { e.preventDefault(); void raiseHand(); }}>
                    <input
                      className="ax-input"
                      autoFocus
                      value={hand}
                      onChange={(e) => setHand(e.target.value)}
                      placeholder="Ask about what is on the board, e.g. why is the radius 1?"
                      maxLength={1000}
                    />
                    <button className="ax-btn ax-btn-board" type="submit" disabled={Boolean(busy) || !hand.trim()}>
                      {busy ? <LoaderCircle className="ax-spin" size={15} /> : null} Ask
                    </button>
                  </form>
                ) : null}
                {step ? (
                  <div className="ax-say">
                    {step.question ? <p className="ax-asked">You asked: “{step.question}”</p> : null}
                    <p>{step.say}</p>
                    <CiteChips cite={step.cite} passages={step.passages} />
                  </div>
                ) : null}
              </div>
            ) : null}
            {error ? <p className="ax-error">{error}</p> : null}
            {notice && steps.length ? <p className="ax-board-notice ax-light">{notice}</p> : null}
          </section>

          {steps.length ? (
            <aside className="ax-board-side">
              <h2>{title}</h2>
              {general ? (
                <p className="ax-general-tag">
                  General knowledge: your course does not cover this, so these steps have no citations.
                </p>
              ) : null}
              {verifier && !general ? (
                <p className="ax-verifier" title={verifier.issues.join("\n") || "Nothing needed fixing."}>
                  <ShieldCheck size={15} /> Verified: every step cites the course
                  {verifier.fixes ? ` · ${verifier.fixes} drawing fix${verifier.fixes === 1 ? "" : "es"}` : ""}
                </p>
              ) : null}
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
              <PassageList passages={passages} />
            </aside>
          ) : null}
        </div>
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
