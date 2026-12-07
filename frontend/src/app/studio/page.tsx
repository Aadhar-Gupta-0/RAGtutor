"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, BookText, Brain, Check, CircleAlert, FileText, Layers, ListChecks, LoaderCircle, PenLine, Plus, RotateCw, Target, Trash2, X,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { CiteChips, PassageList } from "@/components/citations";
import { SectionSelect, useSections } from "@/components/sections";
import {
  describeSection, errorText, type Flashcards, gradeShort, type Notes, type Passage, type Quiz, type QuizQuestion,
  sectionLabel, studioGenerate, type StudioKind,
} from "@/lib/athenix";
import { preview, type Rating } from "@/lib/fsrs";
import { masteryBySection, sectionKey, type StudyCard, useNow, useStudy } from "@/lib/study-store";

type Output = Notes | Flashcards | Quiz;

const pick = (passages: Passage[], cite: number[]) => passages.filter((p) => cite.includes(p.n));

function labelFor(section: string, topic: string) {
  return section.startsWith("topic:") ? topic : sectionLabel(section);
}

function boardHref(section: string, topic: string) {
  const file = section.startsWith("topic:") ? "" : section;
  const t = file ? describeSection(file).title : topic;
  return `/board?topic=${encodeURIComponent(t)}${file ? `&source=${encodeURIComponent(file)}` : ""}`;
}

type View = "desk" | "review" | "progress" | { set: string };
type Job = { busy: StudioKind | null; error: string | null; output: { result: Output; section: string; topic: string } | null };

/** Everything the student has for one topic or file: its cards, notes and quiz answers. */
type StudySet = { key: string; title: string; topic: string; source: string | null; cards: number; due: number; notes: number; answered: number; mastery: number | null; at: number };

function buildSets(state: Study["state"], now: number): StudySet[] {
  const sets = new Map<string, StudySet>();
  const get = (key: string, topic: string) => {
    let set = sets.get(key);
    if (!set) {
      set = { key, title: labelFor(key, topic), topic, source: key.startsWith("topic:") ? null : key, cards: 0, due: 0, notes: 0, answered: 0, mastery: null, at: 0 };
      sets.set(key, set);
    }
    return set;
  };
  for (const c of state.cards) { const s = get(c.section, c.topic); s.cards += 1; if (c.memory.due <= now) s.due += 1; s.at = Math.max(s.at, c.added); }
  for (const n of state.notes) { const s = get(n.section, n.topic); s.notes += 1; s.at = Math.max(s.at, n.at); }
  for (const a of state.attempts) { const s = get(a.section, a.topic); s.answered += 1; s.at = Math.max(s.at, a.at); }
  for (const m of masteryBySection(state, now || undefined)) { const s = sets.get(m.section); if (s) s.mastery = m.mastery; }
  return [...sets.values()].sort((a, b) => b.at - a.at);
}

const KINDS = [
  ["notes", BookText, "Notes", "The topic in short, with key terms"],
  ["flashcards", Brain, "Flashcards", "Ten cards for your deck"],
  ["quiz", ListChecks, "Quiz", "Six questions, marked as you go"],
] as const;

function StudioApp() {
  const params = useSearchParams();
  const tab = params.get("tab");
  const [view, setView] = useState<View>(tab === "review" || tab === "progress" ? tab : "desk");
  const [job, setJob] = useState<Job>({ busy: null, error: null, output: null });
  const study = useStudy();
  const now = useNow();
  const due = study.state.cards.filter((c) => c.memory.due <= now);
  const sets = useMemo(() => buildSets(study.state, now), [study.state, now]);
  const mistakes = study.state.attempts.filter((a) => !a.correct && !a.resolved).length;
  const openSet = typeof view === "object" ? sets.find((s) => s.key === view.set) : undefined;

  async function generate(kind: StudioKind, topic: string, source: string | null) {
    if (!topic || job.busy) return;
    setView("desk");
    setJob({ busy: kind, error: null, output: null });
    try {
      const result =
        kind === "notes" ? await studioGenerate("notes", topic, source)
        : kind === "flashcards" ? await studioGenerate("flashcards", topic, source, 10)
        : await studioGenerate("quiz", topic, source, 6);
      const section = sectionKey(source, topic);
      setJob({ busy: null, error: null, output: { result, section, topic } });
      if (result.kind === "notes" && !result.declined) study.saveNotes(result, section, topic);
    } catch (e) {
      setJob({ busy: null, error: errorText(e), output: null });
    }
  }

  const newSet = () => { setJob({ busy: null, error: null, output: null }); setView("desk"); };

  return (
    <Shell
      // The sidebar lists what you have made, so it stays out of the way until there is something.
      startClosed={!sets.length}
      side={
        <>
          <button type="button" className="ax-side-item ax-side-new" onClick={newSet}><Plus size={17} /> <span>New study set</span></button>
          <p className="ax-side-label">Your sets</p>
          {sets.length ? (
            <ul className="ax-side-list">
              {sets.map((s) => (
                <li key={s.key} className={openSet?.key === s.key ? "is-active" : undefined}>
                  <button type="button" onClick={() => setView({ set: s.key })}>{s.title}</button>
                  {s.due ? <span className="sx-side-due" title={`${s.due} due`}>{s.due}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="ax-side-empty">Notes, cards and quizzes you make are kept here, by topic.</p>
          )}
        </>
      }
    >
      <div className="sx ax-tone-studio">
        <nav className="sx-nav" aria-label="Studio">
          {([["desk", "Make", Layers], ["review", "Review", RotateCw], ["progress", "Mistakes", Target]] as const).map(([id, label, Icon]) => (
            <button key={id} type="button" className={(typeof view === "string" ? view : "desk") === id && !openSet ? "is-on" : ""} onClick={() => (id === "desk" ? newSet() : setView(id))}>
              <Icon size={16} /> {label}
              {id === "review" && due.length ? <span className="ax-badge">{due.length}</span> : null}
              {id === "progress" && mistakes ? <span className="ax-badge">{mistakes}</span> : null}
            </button>
          ))}
        </nav>

        <div className="sx-view" key={typeof view === "string" ? view : view.set}>
          {openSet ? <SetView set={openSet} study={study} generate={generate} back={newSet} />
            : view === "review" ? <Review study={study} due={due} />
            : view === "progress" ? <Progress study={study} />
            : <Desk study={study} job={job} generate={generate} sets={sets} due={due.length} openSet={(key) => setView({ set: key })} go={setView}
                initialSource={params.get("source") ?? ""} initialTopic={params.get("topic") ?? ""} />}
        </div>
      </div>
    </Shell>
  );
}

type Study = ReturnType<typeof useStudy>;
type Generate = (kind: StudioKind, topic: string, source: string | null) => void;

// ------------------------------------------------------------------ desk: make something

function Desk({
  study, job, generate, sets, due, openSet, go, initialSource, initialTopic,
}: {
  study: Study; job: Job; generate: Generate; sets: StudySet[]; due: number; openSet: (key: string) => void; go: (view: View) => void;
  initialSource: string; initialTopic: string;
}) {
  const { sections } = useSections();
  const [source, setSource] = useState(initialSource);
  const [topic, setTopic] = useState(initialTopic);
  const effectiveTopic = topic.trim() || (source ? describeSection(source).title : "");
  const { busy, error, output } = job;
  const mistakes = study.state.attempts.filter((a) => !a.correct && !a.resolved).length;
  const idle = !busy && !output;

  return (
    <div className={`sx-desk${idle ? " is-idle" : ""}`}>
      {idle ? <h1 className="sx-hello">What do you want to practise?</h1> : null}

      <div className="sx-compose">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={source ? `Focus on something in “${describeSection(source).title}” (optional)` : "A topic from the course, like the unit circle or the Law of Sines"}
          aria-label="Topic"
          maxLength={300}
          autoFocus
        />
        <div className="sx-compose-row">
          <div className="sx-source">
            {source ? (
              <span className="sx-chip" title={describeSection(source).title}>
                <FileText size={14} /> <span>{describeSection(source).title}</span>
                <button type="button" onClick={() => setSource("")} aria-label="Remove this file"><X size={13} /></button>
              </span>
            ) : null}
            <SectionSelect sections={sections} value={source} onChange={setSource} addOnly />
          </div>
          <div className="sx-kinds">
            {KINDS.map(([kind, Icon, label, hint]) => (
              <button key={kind} type="button" className={`sx-kind is-${kind}${busy === kind ? " is-busy" : ""}`} disabled={Boolean(busy) || !effectiveTopic} onClick={() => generate(kind, effectiveTopic, source || null)} title={hint}>
                {busy === kind ? <LoaderCircle className="ax-spin" size={17} /> : <Icon size={17} />} {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {busy ? (
        <div className="sx-busy" role="status">
          <p>Writing your {busy}{effectiveTopic ? <> on <strong>{effectiveTopic}</strong></> : null}. This takes 10 to 40 seconds.</p>
          <div className="ax-skel" aria-hidden><i /><i /><i /></div>
        </div>
      ) : null}
      {error ? <p className="ax-error">{error}</p> : null}
      {!effectiveTopic && idle ? <p className="sx-hint">Type a topic or add a PDF, then choose Notes, Flashcards or Quiz.</p> : null}

      {output?.result.general && !output.result.declined ? (
        <p className="ax-general-tag">General knowledge: your material does not cover “{output.topic}”, so this has no citations.</p>
      ) : null}
      {output ? (
        output.result.declined ? (
          <p className="ax-declined"><CircleAlert size={16} /> That is not in my dataset, so I can’t make study material for it. Try a topic from the course, or add a PDF.</p>
        ) : output.result.kind === "notes" ? (
          <NotesView notes={output.result} />
        ) : output.result.kind === "flashcards" ? (
          <CardsView key={output.section + output.result.title} deck={output.result} section={output.section} topic={output.topic} study={study} />
        ) : (
          <QuizView key={output.section + output.result.title} quiz={output.result} section={output.section} topic={output.topic} study={study} />
        )
      ) : null}

      {idle ? (
        sets.length ? (
          <>
            <div className="sx-today">
              <button type="button" className="sx-tile is-due" onClick={() => go("review")} disabled={!due}>
                <strong>{due}</strong>
                <span>{due === 1 ? "card" : "cards"} due</span>
                <em>{due ? <>Review now <ArrowRight size={14} /></> : "All caught up"}</em>
              </button>
              <button type="button" className="sx-tile is-miss" onClick={() => go("progress")}>
                <strong>{mistakes}</strong>
                <span>open {mistakes === 1 ? "mistake" : "mistakes"}</span>
                <em>{mistakes ? <>Fix them <ArrowRight size={14} /></> : "None open"}</em>
              </button>
              <div className="sx-tile is-all">
                <strong>{study.state.cards.length}</strong>
                <span>cards in your deck</span>
                <em>across {sets.length} {sets.length === 1 ? "set" : "sets"}</em>
              </div>
            </div>
            <h2 className="sx-h">Your sets</h2>
            <div className="sx-sets">
              {sets.map((s, i) => (
                <button key={s.key} type="button" className="sx-set" style={{ "--c": `var(--chalk-${i % 5})`, "--m": s.mastery ?? 0 } as React.CSSProperties} onClick={() => openSet(s.key)}>
                  <span className="sx-set-ring" data-empty={s.mastery == null ? "" : undefined}>{s.mastery != null ? `${Math.round(s.mastery * 100)}` : "–"}</span>
                  <strong>{s.title}</strong>
                  <small>{[s.cards && `${s.cards} cards`, s.notes && "notes", s.answered && `${s.answered} answered`].filter(Boolean).join(" · ") || "empty"}</small>
                  {s.due ? <em>{s.due} due</em> : null}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="sx-how" aria-label="What Studio makes">
            <div className="sx-how-item is-notes">
              <div className="sx-how-art" aria-hidden><i /><i /><i /><b>key term</b></div>
              <strong>Notes</strong><span>The topic in short, with the terms worth knowing.</span>
            </div>
            <div className="sx-how-item is-flashcards">
              <div className="sx-how-art" aria-hidden><i /><i /><b>?</b></div>
              <strong>Flashcards</strong><span>Rate each one. It comes back just before you would forget it.</span>
            </div>
            <div className="sx-how-item is-quiz">
              <div className="sx-how-art" aria-hidden><i /><i className="is-right"><Check size={13} /></i><i /></div>
              <strong>Quiz</strong><span>Marked as you go. Mistakes are saved so you can fix them.</span>
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}

// ------------------------------------------------------------------ one set

function SetView({ set, study, generate, back }: { set: StudySet; study: Study; generate: Generate; back: () => void }) {
  const notes = study.state.notes.filter((n) => n.section === set.key);
  const cards = study.state.cards.filter((c) => c.section === set.key);
  const wrong = study.state.attempts.filter((a) => a.section === set.key && !a.correct && !a.resolved);
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  return (
    <div className="sx-setview">
      <button type="button" className="ax-link" onClick={back}><ArrowLeft size={14} /> Studio</button>
      <header className="sx-set-head">
        <div>
          <h1>{set.title}</h1>
          <p className="ax-muted">
            {set.cards} card{set.cards === 1 ? "" : "s"}{set.due ? ` (${set.due} due)` : ""} · {set.answered} quiz answer{set.answered === 1 ? "" : "s"}
            {set.mastery != null ? ` · ${Math.round(set.mastery * 100)}% mastery` : ""}
          </p>
        </div>
        <div className="sx-kinds">
          {KINDS.map(([kind, Icon, label]) => (
            <button key={kind} type="button" className={`sx-kind is-${kind}`} onClick={() => generate(kind, set.topic, set.source)}><Icon size={17} /> {kind === "notes" && notes.length ? "Redo notes" : `New ${label.toLowerCase()}`}</button>
          ))}
          <Link className="ax-btn ax-btn-board ax-btn-sm" href={boardHref(set.key, set.topic)}><PenLine size={15} /> Teach me</Link>
        </div>
      </header>

      {wrong.length ? (
        <section className="ax-card">
          <h2>Mistakes to fix</h2>
          <ul className="ax-wrong">
            {wrong.map((a) => (
              <li key={a.id}>
                <p className="ax-qtext">{a.question}</p>
                <p><span className="ax-bad">you said</span> {a.given} · <span className="ax-ok">answer</span> {a.expected}</p>
                {a.explanation ? <p className="ax-muted">{a.explanation}</p> : null}
                <button type="button" className="ax-link" onClick={() => study.resolveAttempt(a.id)}>Mark understood</button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {cards.length ? (
        <section className="ax-card">
          <h2>Flashcards</h2>
          <div className="ax-card-grid">
            {cards.map((c, i) => (
              <button
                type="button"
                key={c.id}
                className={`ax-flash${flipped.has(c.id) ? " is-flipped" : ""}`}
                style={{ "--c": `var(--chalk-${i % 5})` } as React.CSSProperties}
                aria-pressed={flipped.has(c.id)}
                onClick={() => setFlipped((f) => { const n = new Set(f); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })}
              >
                <FlashFaces front={c.front} back={c.back} flipped={flipped.has(c.id)} frontHint="tap to flip" backHint="answer" />
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {notes.map((n) => <NotesView key={n.id} notes={n.notes} />)}
      {!cards.length && !notes.length && !wrong.length ? <p className="ax-empty">Nothing saved for this set yet.</p> : null}
    </div>
  );
}

function NotesView({ notes }: { notes: Notes }) {
  return (
    <article className="ax-card ax-notes">
      <h2>{notes.title}</h2>
      {notes.sections.map((s, i) => (
        <section key={i}>
          <h3>{s.heading}</h3>
          <ul>{s.points.map((p, j) => <li key={j}>{p}</li>)}</ul>
          <CiteChips cite={s.cite} passages={notes.passages} />
        </section>
      ))}
      {notes.key_terms.length ? (
        <section>
          <h3>Key terms</h3>
          <dl className="ax-terms">
            {notes.key_terms.map((t, i) => (
              <div key={i}><dt>{t.term}</dt><dd>{t.meaning}</dd></div>
            ))}
          </dl>
        </section>
      ) : null}
      <PassageList passages={notes.passages} />
    </article>
  );
}

function CardsView({ deck, section, topic, study }: { deck: Flashcards; section: string; topic: string; study: Study }) {
  const [added, setAdded] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  return (
    <article className="ax-card">
      <div className="ax-row ax-between">
        <h2>{deck.title}</h2>
        <button
          type="button"
          className="ax-btn ax-btn-studio"
          disabled={added !== null}
          onClick={() => setAdded(study.addCards(deck.cards.map((c) => ({ front: c.front, back: c.back, cites: pick(deck.passages, c.cite) })), section, topic))}
        >
          {added === null ? `Add ${deck.cards.length} cards to my deck` : `Added ${added} new card${added === 1 ? "" : "s"}`}
        </button>
      </div>
      <div className="ax-card-grid">
        {deck.cards.map((c, i) => (
          <button
            type="button"
            key={i}
            className={`ax-flash${flipped.has(i) ? " is-flipped" : ""}`}
            style={{ "--c": `var(--chalk-${i % 5})` } as React.CSSProperties}
            aria-pressed={flipped.has(i)}
            onClick={() => setFlipped((f) => { const n = new Set(f); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
          >
            <FlashFaces front={c.front} back={c.back} flipped={flipped.has(i)} frontHint="tap to flip" backHint="answer" />
          </button>
        ))}
      </div>
      <PassageList passages={deck.passages} />
    </article>
  );
}

/** Both sides are in the page so the card can turn over; the hidden side is kept from screen readers. */
function FlashFaces({ front, back, flipped, frontHint, backHint }: { front: string; back: string; flipped: boolean; frontHint: string; backHint: string }) {
  return (
    <span className="ax-flash-inner">
      <span className="ax-flash-face ax-flash-front" aria-hidden={flipped}>
        <span>{front}</span>
        <span className="ax-flash-hint">{frontHint}</span>
      </span>
      <span className="ax-flash-face ax-flash-back" aria-hidden={!flipped}>
        <span>{back}</span>
        <span className="ax-flash-hint">{backHint}</span>
      </span>
    </span>
  );
}

function QuizView({ quiz, section, topic, study }: { quiz: Quiz; section: string; topic: string; study: Study }) {
  const [answers, setAnswers] = useState<Record<number, { correct: boolean; given: string; feedback?: string }>>({});
  const [pending, setPending] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const done = Object.keys(answers).length;
  const score = Object.values(answers).filter((a) => a.correct).length;

  function record(i: number, q: QuizQuestion, correct: boolean, given: string, feedback?: string) {
    setAnswers((a) => ({ ...a, [i]: { correct, given, feedback } }));
    const expected = q.type === "mcq" ? q.options[q.answer] : q.type === "tf" ? String(q.answer) : q.answer;
    study.recordAttempt({ section, topic, question: q.question, correct, given, expected, explanation: q.explanation, cites: pick(quiz.passages, q.cite) });
  }

  async function submitShort(i: number, q: Extract<QuizQuestion, { type: "short" }>) {
    const given = (drafts[i] ?? "").trim();
    if (!given) return;
    setPending(i);
    try {
      const grade = await gradeShort(q.question, given, pick(quiz.passages, q.cite).length ? pick(quiz.passages, q.cite) : quiz.passages);
      record(i, q, grade.is_correct, given, `${grade.score}/100. ${grade.feedback}`);
    } catch (e) {
      setAnswers((a) => ({ ...a, [i]: { correct: false, given, feedback: `Could not grade: ${errorText(e)}` } }));
    } finally {
      setPending(null);
    }
  }

  return (
    <article className="ax-card ax-quiz">
      <div className="ax-row ax-between">
        <h2>{quiz.title}</h2>
        <span className="ax-score">{done ? `${score} / ${done} correct` : `${quiz.questions.length} questions`}</span>
      </div>
      <ol>
        {quiz.questions.map((q, i) => {
          const a = answers[i];
          return (
            <li key={i} className={a ? (a.correct ? "is-right" : "is-wrong") : undefined}>
              <p className="ax-qtext">{q.question}</p>
              {q.type === "mcq" ? (
                <div className="ax-options">
                  {q.options.map((o, j) => (
                    <button
                      type="button"
                      key={j}
                      disabled={Boolean(a)}
                      className={a ? (j === q.answer ? "is-answer" : a.given === o ? "is-picked" : "") : ""}
                      onClick={() => record(i, q, j === q.answer, o)}
                    >
                      {String.fromCharCode(65 + j)}. {o}
                    </button>
                  ))}
                </div>
              ) : q.type === "tf" ? (
                <div className="ax-options ax-options-tf">
                  {[true, false].map((v) => (
                    <button
                      type="button"
                      key={String(v)}
                      disabled={Boolean(a)}
                      className={a ? (v === q.answer ? "is-answer" : a.given === String(v) ? "is-picked" : "") : ""}
                      onClick={() => record(i, q, v === q.answer, String(v))}
                    >
                      {v ? "True" : "False"}
                    </button>
                  ))}
                </div>
              ) : (
                <form className="ax-row" onSubmit={(e) => { e.preventDefault(); void submitShort(i, q); }}>
                  <input
                    className="ax-input"
                    disabled={Boolean(a)}
                    value={drafts[i] ?? ""}
                    onChange={(e) => setDrafts((d) => ({ ...d, [i]: e.target.value }))}
                    placeholder="Your answer"
                  />
                  <button className="ax-btn ax-btn-studio" disabled={Boolean(a) || pending === i}>
                    {pending === i ? <LoaderCircle className="ax-spin" size={15} /> : null} Check
                  </button>
                </form>
              )}
              {a ? (
                <div className="ax-feedback">
                  <p>{a.correct ? <><Check size={15} /> Correct.</> : <><X size={15} /> Not quite.</>} {a.feedback ?? ""}</p>
                  {q.type === "short" ? <p><strong>Model answer:</strong> {q.answer}</p> : null}
                  {q.explanation ? <p>{q.explanation}</p> : null}
                  <CiteChips cite={q.cite} passages={quiz.passages} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {done === quiz.questions.length && done ? (
        <div className="ax-quiz-end">
          <p>
            You scored <strong>{score} / {done}</strong>.{" "}
            {score < done ? "Your mistakes are saved under Mistakes." : "Clean sweep."}
          </p>
          {score < done ? (
            <Link className="ax-btn ax-btn-board" href={boardHref(section, topic)}><PenLine size={15} /> Teach me this on the Board</Link>
          ) : null}
        </div>
      ) : null}
      <PassageList passages={quiz.passages} />
    </article>
  );
}

// ------------------------------------------------------------------ review

function Review({ study, due }: { study: Study; due: StudyCard[] }) {
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const card = due[0];
  const total = study.state.cards.length;
  if (!total) {
    return <p className="ax-empty">No flashcards yet. Make some under <strong>Make → Flashcards</strong> and add them to your deck.</p>;
  }
  if (!card) {
    const next = Math.min(...study.state.cards.map((c) => c.memory.due));
    return (
      <p className="ax-empty">
        All caught up. {total} card{total === 1 ? "" : "s"} in your deck. Next review{" "}
        {new Date(next).toLocaleString(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit" })}.
      </p>
    );
  }
  const intervals = preview(card.memory);
  const rate = (r: Rating) => { study.rateCard(card.id, r); setFlipped(false); setDone((d) => d + 1); };
  const colour = `var(--chalk-${[...card.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 5})`;
  return (
    <div className="ax-review">
      <ReviewKeys flipped={flipped} flip={() => setFlipped(true)} rate={rate} />
      <div className="sx-session" aria-label={`${done} reviewed, ${due.length} to go`}><i style={{ "--p": done / (done + due.length) } as React.CSSProperties} /></div>
      <p className="ax-review-meta">
        <span className="ax-muted">{due.length} due · {labelFor(card.section, card.topic)}</span>
        <span className="ax-keys">space to flip · 1 to 4 to rate</span>
      </p>
      <div className="ax-review-card" key={card.id}>
        <button type="button" className={`ax-flash ax-flash-big${flipped ? " is-flipped" : ""}`} style={{ "--c": colour } as React.CSSProperties} aria-pressed={flipped} onClick={() => setFlipped(true)}>
          <FlashFaces front={card.front} back={card.back} flipped={flipped} frontHint="think, then tap to reveal" backHint="how well did you remember?" />
        </button>
      </div>
      {flipped ? (
        <>
          <div className="ax-rate">
            {([[1, "Again"], [2, "Hard"], [3, "Good"], [4, "Easy"]] as const).map(([r, label]) => (
              <button key={r} type="button" className={`ax-rate-${r}`} style={{ "--d": r - 1 } as React.CSSProperties} onClick={() => rate(r)}>
                <kbd aria-hidden>{r}</kbd>{label}<small>{intervals[r]}</small>
              </button>
            ))}
          </div>
          {card.cites.length ? (
            <CiteChips cite={card.cites.map((p) => p.n)} passages={card.cites} />
          ) : null}
        </>
      ) : null}
      <button type="button" className="ax-link" onClick={() => study.removeCard(card.id)}><Trash2 size={13} /> Remove this card</button>
    </div>
  );
}

/** Keyboard review: space or enter turns the card, 1 to 4 rate it. */
function ReviewKeys({ flipped, flip, rate }: { flipped: boolean; flip: () => void; rate: (r: Rating) => void }) {
  const latest = useRef({ flipped, flip, rate });
  useEffect(() => { latest.current = { flipped, flip, rate }; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select") || event.metaKey || event.ctrlKey || event.altKey) return;
      const now = latest.current;
      if (!now.flipped && (event.key === " " || event.key === "Enter")) { event.preventDefault(); now.flip(); }
      else if (now.flipped && ["1", "2", "3", "4"].includes(event.key)) now.rate(Number(event.key) as Rating);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}

// ------------------------------------------------------------------ mistakes

/** What to fix: the weakest topics, and every quiz question still answered wrong. */
function Progress({ study }: { study: Study }) {
  const now = useNow();
  const mastery = useMemo(() => masteryBySection(study.state, now || undefined), [study.state, now]);
  const weak = mastery.filter((m) => m.mastery !== null && m.mastery < 0.8).sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0)).slice(0, 3);
  const wrong = study.state.attempts.filter((a) => !a.correct && !a.resolved).slice(-30).reverse();
  const hasData = study.state.attempts.length || study.state.cards.length;

  return (
    <div className="sx-fix">
      <h1 className="sx-hello">{wrong.length ? `${wrong.length} ${wrong.length === 1 ? "mistake" : "mistakes"} to fix` : "Nothing to fix"}</h1>

      {weak.length ? (
        <section className="ax-card">
          <h2>Weakest topics</h2>
          <ul className="ax-weak">
            {weak.map((m) => (
              <li key={m.section}>
                <span>
                  <strong>{labelFor(m.section, m.topic)}</strong>
                  <small>{Math.round((m.mastery ?? 0) * 100)}% · {m.quizCorrect}/{m.quizTotal} quiz{m.recall !== null ? ` · recall ${Math.round(m.recall * 100)}%` : ""}</small>
                </span>
                <Link className="ax-btn ax-btn-board ax-btn-sm" href={boardHref(m.section, m.topic)}><PenLine size={14} /> Teach me on the Board</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {wrong.length ? (
        <section className="ax-card">
          <h2>Questions you got wrong</h2>
          <ul className="ax-wrong">
            {wrong.map((a) => (
              <li key={a.id}>
                <p className="ax-qtext">{a.question}</p>
                <p><span className="ax-bad">you said</span> {a.given} · <span className="ax-ok">answer</span> {a.expected}</p>
                {a.explanation ? <p className="ax-muted">{a.explanation}</p> : null}
                <div className="ax-row">
                  <CiteChips cite={a.cites.map((p) => p.n)} passages={a.cites} />
                  <Link className="ax-link" href={boardHref(a.section, a.topic)}>Teach on Board</Link>
                  <button type="button" className="ax-link" onClick={() => study.resolveAttempt(a.id)}>Mark understood</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="ax-empty">Quiz questions you get wrong are kept here until you mark them understood. Take a quiz under <strong>Make</strong>.</p>
      )}

      {hasData ? (
        <button type="button" className="ax-link" onClick={() => { if (window.confirm("Delete all your flashcards, quiz history and notes in this browser?")) study.reset(); }}>
          Reset my study data
        </button>
      ) : null}
    </div>
  );
}

/** Remount when the query changes (e.g. a knowledge-map tile opens Create for a section). */
function Keyed() {
  const params = useSearchParams();
  return <StudioApp key={params.toString()} />;
}

export default function StudioPage() {
  return (
    <Suspense>
      <Keyed />
    </Suspense>
  );
}
