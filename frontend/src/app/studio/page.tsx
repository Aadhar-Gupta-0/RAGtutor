"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookText, Brain, Check, CircleAlert, Layers, ListChecks, LoaderCircle, PenLine, RotateCw, Target, Trash2, X,
} from "lucide-react";
import { PageHead, Shell } from "@/components/shell";
import { CiteChips, PassageList } from "@/components/citations";
import { SectionSelect, useSections } from "@/components/sections";
import {
  describeSection, errorText, type Flashcards, gradeShort, type Notes, type Passage, type Quiz, type QuizQuestion,
  sectionLabel, studioGenerate, type StudioKind,
} from "@/lib/athenix";
import { preview, type Rating } from "@/lib/fsrs";
import { masteryBySection, sectionKey, type StudyCard, useNow, useStudy } from "@/lib/study-store";

type Tab = "create" | "review" | "progress";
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

function StudioApp() {
  const params = useSearchParams();
  const initialTab = (params.get("tab") as Tab) || "create";
  const [tab, setTab] = useState<Tab>(["create", "review", "progress"].includes(initialTab) ? initialTab : "create");
  const study = useStudy();
  const now = useNow();
  const due = study.state.cards.filter((c) => c.memory.due <= now);

  return (
    <Shell>
      <PageHead title="Practice that remembers" tone="studio">
        Pick a section or type a topic, then choose what to make. Flashcards come back just before you would forget
        them, and quiz mistakes show you what to study next.
      </PageHead>
      <div className="ax-tabs-row">
        <div className="ax-tabs" role="tablist" style={{ "--i": ["create", "review", "progress"].indexOf(tab) } as React.CSSProperties}>
          <span className="ax-tabs-ind" aria-hidden />
          <button role="tab" aria-selected={tab === "create"} className={tab === "create" ? "is-active" : ""} onClick={() => setTab("create")}>
            <Layers size={15} /> Create
          </button>
          <button role="tab" aria-selected={tab === "review"} className={tab === "review" ? "is-active" : ""} onClick={() => setTab("review")}>
            <RotateCw size={15} /> Review {due.length ? <span className="ax-badge">{due.length}</span> : null}
          </button>
          <button role="tab" aria-selected={tab === "progress"} className={tab === "progress" ? "is-active" : ""} onClick={() => setTab("progress")}>
            <Target size={15} /> Progress
          </button>
        </div>
      </div>
      <div className="ax-panel" key={tab} role="tabpanel">
        {tab === "create" ? <Create study={study} initialSource={params.get("source") ?? ""} initialTopic={params.get("topic") ?? ""} /> : null}
        {tab === "review" ? <Review study={study} due={due} /> : null}
        {tab === "progress" ? <Progress study={study} /> : null}
      </div>
    </Shell>
  );
}

type Study = ReturnType<typeof useStudy>;

// ------------------------------------------------------------------ create

function Create({ study, initialSource, initialTopic }: { study: Study; initialSource: string; initialTopic: string }) {
  const { sections } = useSections();
  const [source, setSource] = useState(initialSource);
  const [topic, setTopic] = useState(initialTopic);
  const [busy, setBusy] = useState<StudioKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<{ result: Output; section: string; topic: string } | null>(null);

  const effectiveTopic = topic.trim() || (source ? describeSection(source).title : "");

  async function generate(kind: StudioKind) {
    if (!effectiveTopic) return;
    setBusy(kind);
    setError(null);
    try {
      const src = source || null;
      const result =
        kind === "notes" ? await studioGenerate("notes", effectiveTopic, src)
        : kind === "flashcards" ? await studioGenerate("flashcards", effectiveTopic, src, 10)
        : await studioGenerate("quiz", effectiveTopic, src, 6);
      const section = sectionKey(src, effectiveTopic);
      setOutput({ result, section, topic: effectiveTopic });
      if (result.kind === "notes" && !result.declined) study.saveNotes(result, section, effectiveTopic);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="ax-create">
        <div className="ax-make">
          {([
            ["notes", BookText, "Notes", "The section in short, with key terms."],
            ["flashcards", Brain, "Flashcards", "Ten cards to add to your deck."],
            ["quiz", ListChecks, "Quiz", "Six questions, marked as you go."],
          ] as const).map(([kind, Icon, label, hint], i) => (
            <button
              key={kind}
              type="button"
              className={`ax-make-tile${busy === kind ? " is-busy" : ""}`}
              style={{ "--c": `var(--chalk-${[1, 4, 2][i]})` } as React.CSSProperties}
              disabled={Boolean(busy) || !effectiveTopic}
              onClick={() => void generate(kind)}
            >
              <span className="ax-make-icon">{busy === kind ? <LoaderCircle className="ax-spin" size={22} /> : <Icon size={22} />}</span>
              <strong>{label}</strong>
              <span>{hint}</span>
            </button>
          ))}
        </div>
        <div className="ax-teach ax-studio-bar">
          <input
            className="ax-teach-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={source ? `Focus (optional). Default: ${describeSection(source).title}` : "Topic, such as inverse trigonometric functions"}
            aria-label="Topic"
            maxLength={300}
          />
          <div className="ax-pick">
            <SectionSelect sections={sections} value={source} onChange={setSource} anyLabel="Whole course" />
          </div>
        </div>
        {!effectiveTopic ? <p className="ax-muted">Type a topic or pick a section below, then choose what to make.</p> : null}
        {busy ? <p className="ax-muted" role="status">Reading the textbook and writing your {busy}. This takes 10 to 40 seconds.</p> : null}
        {error ? <p className="ax-error">{error}</p> : null}
      </div>

      {output?.result.general && !output.result.declined ? (
        <p className="ax-general-tag">
          General knowledge: your course does not cover “{output.topic}”, so this has no citations.
        </p>
      ) : null}
      {output ? (
        output.result.declined ? (
          <p className="ax-declined"><CircleAlert size={16} /> {output.result.message || "The course material does not cover this topic."}</p>
        ) : output.result.kind === "notes" ? (
          <NotesView notes={output.result} />
        ) : output.result.kind === "flashcards" ? (
          <CardsView key={output.section + output.result.title} deck={output.result} section={output.section} topic={output.topic} study={study} />
        ) : (
          <QuizView key={output.section + output.result.title} quiz={output.result} section={output.section} topic={output.topic} study={study} />
        )
      ) : null}
    </>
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
            {score < done ? "Your mistakes are in the wrong-answer log under Progress." : "Clean sweep."}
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
  const card = due[0];
  const total = study.state.cards.length;
  if (!total) {
    return <p className="ax-empty">No flashcards yet. Create some under <strong>Create → Flashcards</strong> and add them to your deck.</p>;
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
  const rate = (r: Rating) => { study.rateCard(card.id, r); setFlipped(false); };
  const colour = `var(--chalk-${[...card.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 5})`;
  return (
    <div className="ax-review">
      <ReviewKeys flipped={flipped} flip={() => setFlipped(true)} rate={rate} />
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

// ------------------------------------------------------------------ progress

function Progress({ study }: { study: Study }) {
  const { sections } = useSections();
  const now = useNow();
  const mastery = useMemo(() => masteryBySection(study.state, now || undefined), [study.state, now]);
  const byKey = new Map(mastery.map((m) => [m.section, m]));
  const weak = mastery.filter((m) => m.mastery !== null).sort((a, b) => (a.mastery ?? 0) - (b.mastery ?? 0)).slice(0, 3);
  const wrong = study.state.attempts.filter((a) => !a.correct && !a.resolved).slice(-30).reverse();
  const answered = study.state.attempts.length;
  const correct = study.state.attempts.filter((a) => a.correct).length;
  const chapters = new Map<string, typeof sections>();
  for (const s of sections) chapters.set(s.chapter, [...(chapters.get(s.chapter) ?? []), s]);
  const topics = mastery.filter((m) => m.section.startsWith("topic:"));

  return (
    <>
      <div className="ax-stats">
        {([
          [study.state.cards.length, "flashcards"],
          [`${answered ? Math.round((100 * correct) / answered) : 0}%`, `quiz accuracy (${answered} answered)`],
          [wrong.length, "open mistakes"],
          [study.state.notes.length, "notes saved"],
        ] as const).map(([value, label], i) => (
          <div key={label} style={{ "--d": i } as React.CSSProperties}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>

      <section className="ax-card">
        <h2>Knowledge map</h2>
        <p className="ax-muted">Each tile is a course section, shaded by mastery (quiz accuracy and flashcard recall). Grey means no evidence yet.</p>
        <div className="ax-map">
          {[...chapters].map(([chapter, list]) => (
            <div key={chapter} className="ax-map-row">
              <span className="ax-map-ch">{/^\d+$/.test(chapter) ? `Ch ${chapter}` : chapter}</span>
              {list.map((s, i) => {
                const m = byKey.get(s.file);
                const value = m?.mastery;
                return (
                  <Link
                    key={s.file}
                    href={`/studio?tab=create&source=${encodeURIComponent(s.file)}`}
                    className="ax-tile"
                    style={{ "--m": value ?? 0, "--d": i } as React.CSSProperties}
                    data-empty={value == null ? "" : undefined}
                    title={`${s.code} ${s.title}${value != null ? ` — ${Math.round(value * 100)}% mastery` : " — no evidence yet"}`}
                  >
                    <b>{s.code}</b>
                    <span>{value != null ? `${Math.round(value * 100)}%` : "—"}</span>
                  </Link>
                );
              })}
            </div>
          ))}
          {topics.length ? (
            <div className="ax-map-row">
              <span className="ax-map-ch">Topics</span>
              {topics.map((m) => (
                <span key={m.section} className="ax-tile ax-tile-wide" style={{ "--m": m.mastery ?? 0 } as React.CSSProperties} data-empty={m.mastery == null ? "" : undefined}>
                  <b>{m.topic}</b><span>{m.mastery != null ? `${Math.round(m.mastery * 100)}%` : "—"}</span>
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {weak.length ? (
        <section className="ax-card">
          <h2>Weak spots</h2>
          <ul className="ax-weak">
            {weak.map((m) => (
              <li key={m.section}>
                <span>
                  <strong>{labelFor(m.section, m.topic)}</strong>
                  <small>{Math.round((m.mastery ?? 0) * 100)}% · {m.quizCorrect}/{m.quizTotal} quiz{m.recall !== null ? ` · recall ${Math.round(m.recall * 100)}%` : ""}</small>
                </span>
                <Link className="ax-btn ax-btn-board" href={boardHref(m.section, m.topic)}><PenLine size={14} /> Teach me on the Board</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="ax-card">
        <h2>Wrong-answer log</h2>
        {wrong.length ? (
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
        ) : (
          <p className="ax-muted">No open mistakes. Take a quiz under Create.</p>
        )}
      </section>
      {answered || study.state.cards.length ? (
        <button type="button" className="ax-link" onClick={() => { if (window.confirm("Delete all your flashcards, quiz history and notes in this browser?")) study.reset(); }}>
          Reset my study data
        </button>
      ) : null}
    </>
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
