"use client";

// The chalkboard beside the chat: plays one lesson step by step, with narration.
// Uses the same drawing protocol, styles and voice as the Board page.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, ShieldCheck, Volume2, VolumeX } from "lucide-react";
import { boardAt, Chalkboard } from "@/components/chalkboard";
import { CiteChips } from "@/components/citations";
import type { Lesson } from "@/lib/athenix";
import { narrate, preload } from "@/lib/narrator";

export function LessonBoard({ lesson, busy, notice }: { lesson: Lesson | null; busy: string | null; notice: string | null }) {
  const steps = useMemo(() => lesson?.steps ?? [], [lesson]);
  const [current, setCurrent] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const timer = useRef<number | null>(null);
  const stopSpeech = useRef<(() => void) | null>(null);

  const stopVoice = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    stopSpeech.current?.();
    stopSpeech.current = null;
  }, []);

  // A new lesson starts from its first step and plays.
  const [shown, setShown] = useState<Lesson | null>(null);
  if (lesson !== shown) {
    setShown(lesson);
    setCurrent(lesson?.steps.length ? 0 : -1);
    setPlaying(Boolean(lesson?.steps.length));
  }

  const step = current >= 0 ? steps[current] : null;
  const items = useMemo(() => boardAt(steps, current), [steps, current]);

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

  const go = (index: number) => {
    stopVoice();
    setCurrent(Math.min(Math.max(index, 0), steps.length - 1));
  };
  const togglePlay = () => {
    if (playing) { stopVoice(); setPlaying(false); return; }
    if (current >= steps.length - 1) setCurrent(0);
    setPlaying(true);
  };
  const finished = current >= steps.length - 1 && current > 0;

  return (
    <div className="ax-side-board ax-tone-board">
      <div className="ax-side-board-head">
        <h2>{lesson?.title || "Whiteboard"}</h2>
        {lesson?.general ? (
          <span className="ax-side-tag">General knowledge</span>
        ) : lesson ? (
          <span className="ax-side-tag is-ok" title={lesson.verifier.issues.join("\n") || "Nothing needed fixing."}>
            <ShieldCheck size={13} /> Cites the course
          </span>
        ) : null}
      </div>
      <div className="ax-board-frame">
        <Chalkboard items={items} current={current} />
        {!steps.length && !busy ? (
          <div className="ax-board-empty">
            <p>{notice ?? "Ask me something, then press “Draw it” and I will work through it here."}</p>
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

      {steps.length ? (
        <div className="ax-caption">
          <div className="ax-controls">
            <button type="button" className="ax-icon" onClick={() => go(current - 1)} disabled={current <= 0} aria-label="Previous step"><ChevronLeft size={18} /></button>
            <button type="button" className="ax-icon ax-icon-main" onClick={togglePlay} aria-label={playing ? "Pause" : finished ? "Play again" : "Play"}>
              {playing ? <Pause size={20} /> : finished ? <RotateCcw size={20} /> : <Play size={20} />}
            </button>
            <button type="button" className="ax-icon" onClick={() => go(current + 1)} disabled={current >= steps.length - 1} aria-label="Next step"><ChevronRight size={18} /></button>
            <div className="ax-progress" role="group" aria-label="Lesson steps">
              {steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`ax-seg${i === current ? " is-current" : i < current ? " is-done" : ""}`}
                  onClick={() => go(i)}
                  aria-label={`Step ${i + 1} of ${steps.length}`}
                  aria-current={i === current ? "step" : undefined}
                />
              ))}
            </div>
            <span className="ax-step-count">{current + 1} / {steps.length}</span>
            <button type="button" className="ax-icon" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn the voice on" : "Turn the voice off"}>
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
          {step ? (
            <div className="ax-say" key={current} aria-live="polite">
              <p>{step.say}</p>
              <CiteChips cite={step.cite} passages={lesson?.passages ?? []} />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
