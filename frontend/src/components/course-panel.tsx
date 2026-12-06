"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, CheckCircle2, LoaderCircle, Send, Trash2, Upload, X } from "lucide-react";
import type { Editor } from "tldraw";
import {
  type CourseAnswer,
  type CourseDocument,
  type QuizGrade,
  type QuizItem,
  askCourse,
  courseHealth,
  deleteCourseDocument,
  generateQuiz,
  gradeQuiz,
  listCourseDocuments,
  showCitationOnBoard,
  uploadCourseFiles,
} from "@/lib/rag-client";

type Tab = "ask" | "quiz" | "library";

type Exchange = { id: string; question: string; result?: CourseAnswer; error?: string };

const ACCEPT = ".pdf,.txt,.md,.markdown,.docx";

function errorText(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export function CoursePanel({
  editor,
  open,
  onClose,
  libraryVersion,
}: {
  editor: Editor | null;
  open: boolean;
  onClose: () => void;
  libraryVersion: number;
}) {
  const [tab, setTab] = useState<Tab>("ask");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    courseHealth()
      .then((health) =>
        setStatus(health.openai_key_configured ? null : "The backend is running but has no API key (GEMINI_API_KEY or OPENAI_API_KEY)."),
      )
      .catch((error) => setStatus(errorText(error)));
  }, [open]);

  // Stay mounted while closed so the conversation is still there when reopened.
  return (
    <aside className="course-panel" aria-label="Course knowledge" hidden={!open}>
      <header className="course-panel-header">
        <div>
          <strong>Course knowledge</strong>
          <span>Answers only from your indexed materials</span>
        </div>
        <button type="button" aria-label="Close course panel" title="Close" onClick={onClose}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>
      <nav className="course-tabs" role="tablist">
        {(["ask", "quiz", "library"] as const).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            className={tab === id ? "course-tab-active" : ""}
            onClick={() => setTab(id)}
          >
            {id === "ask" ? "Ask" : id === "quiz" ? "Quiz" : "Library"}
          </button>
        ))}
      </nav>
      {status ? <p className="course-status" role="status">{status}</p> : null}
      {/* Tabs stay mounted (only hidden) so the Q&A thread and quiz survive tab switches. */}
      <div className="course-tab-panel" hidden={tab !== "ask"}><AskTab editor={editor} /></div>
      <div className="course-tab-panel" hidden={tab !== "quiz"}><QuizTab /></div>
      <div className="course-tab-panel" hidden={tab !== "library"}><LibraryTab version={libraryVersion} /></div>
    </aside>
  );
}

function AskTab({ editor }: { editor: Editor | null }) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Block body on purpose: newer browsers return a Promise from scrollIntoView,
    // and an effect must return nothing or a cleanup function.
    endRef.current?.scrollIntoView({ block: "end" });
  }, [exchanges]);

  async function submit() {
    const text = question.trim();
    if (!text || busy) return;
    const id = crypto.randomUUID();
    setExchanges((current) => [...current, { id, question: text }]);
    setQuestion("");
    setBusy(true);
    try {
      const result = await askCourse(text);
      setExchanges((current) => current.map((item) => (item.id === id ? { ...item, result } : item)));
    } catch (error) {
      setExchanges((current) => current.map((item) => (item.id === id ? { ...item, error: errorText(error) } : item)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="course-body">
      <div className="course-thread">
        {exchanges.length === 0 ? (
          <p className="course-empty">
            Ask a question about your course materials. Each answer cites the file, page and chunk it came from,
            and the tutor declines when the materials do not cover the question.
          </p>
        ) : null}
        {exchanges.map((exchange) => (
          <article key={exchange.id} className="course-exchange">
            <p className="course-question">{exchange.question}</p>
            {!exchange.result && !exchange.error ? (
              <p className="course-pending"><LoaderCircle className="spin" size={14} /> Retrieving and checking evidence…</p>
            ) : null}
            {exchange.error ? <p className="course-error">{exchange.error}</p> : null}
            {exchange.result ? (
              <>
                {exchange.result.refused && exchange.result.general_answer ? (
                  <>
                    <p className="course-answer">{exchange.result.general_answer.replace(/\*\*/g, "")}</p>
                    <p className="course-general-note">From general knowledge, not your course material.</p>
                  </>
                ) : (
                  <p className={`course-answer ${exchange.result.refused ? "course-answer-refused" : ""}`}>
                    {exchange.result.refused ? "Not covered by the course materials. " : null}
                    {exchange.result.answer}
                  </p>
                )}
                {exchange.result.citations.length ? (
                  <ul className="course-citations" aria-label="Citations">
                    {exchange.result.citations.map((citation) => (
                      <li key={`${citation.source}-${citation.page}-${citation.chunk_id}`}>
                        <button
                          type="button"
                          title={citation.text ?? "Citation did not match a retrieved chunk"}
                          className={citation.verified ? "" : "course-citation-unverified"}
                          onClick={async () => setNotice(await showCitationOnBoard(editor, citation.source, citation.page))}
                        >
                          {citation.verified ? <CheckCircle2 size={12} aria-hidden="true" /> : null}
                          {citation.source}
                          {citation.page ? `, p. ${citation.page}` : ""} · chunk {citation.chunk_id}
                        </button>
                        {citation.text ? (
                          <details>
                            <summary>Evidence</summary>
                            <blockquote>{citation.text.slice(0, 1200)}</blockquote>
                          </details>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <details className="course-trace">
                  <summary>How the agent decided ({exchange.result.trace.length} retrieval attempt{exchange.result.trace.length === 1 ? "" : "s"})</summary>
                  <ol>
                    {exchange.result.trace.map((step) => (
                      <li key={step.attempt}>
                        <strong>{step.decision || "—"}</strong> · query “{step.query}”
                        <p>{step.reason}</p>
                        <small>
                          {step.retrieved.length} chunks:{" "}
                          {step.retrieved
                            .slice(0, 5)
                            .map((chunk) => `${chunk.source}${chunk.page ? ` p.${chunk.page}` : ""} [${chunk.matched_by.join("+")}]`)
                            .join(", ")}
                          {step.retrieved.length > 5 ? "…" : ""}
                        </small>
                      </li>
                    ))}
                  </ol>
                </details>
              </>
            ) : null}
          </article>
        ))}
        <div ref={endRef} />
      </div>
      {notice ? <p className="course-status" role="status">{notice}</p> : null}
      <form
        className="course-input"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <textarea
          value={question}
          maxLength={2000}
          rows={2}
          placeholder="Ask about the course…"
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
        />
        <button type="submit" aria-label="Ask" title="Ask" disabled={busy || !question.trim()}>
          {busy ? <LoaderCircle className="spin" size={16} /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
}

function QuizTab() {
  const [topic, setTopic] = useState("");
  const [item, setItem] = useState<QuizItem | null>(null);
  const [answer, setAnswer] = useState("");
  const [grade, setGrade] = useState<QuizGrade | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run<T>(work: () => Promise<T>) {
    setBusy(true);
    setError(null);
    try {
      return await work();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="course-body course-quiz">
      <label>
        <span>Topic (optional)</span>
        <input value={topic} maxLength={500} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. price elasticity" />
      </label>
      <button
        type="button"
        className="course-primary"
        disabled={busy}
        onClick={() =>
          void run(async () => {
            const next = await generateQuiz(topic.trim());
            setItem(next);
            setAnswer("");
            setGrade(null);
          })
        }
      >
        {busy && !item ? <LoaderCircle className="spin" size={14} /> : null} New question from the materials
      </button>
      {item ? (
        <>
          <p className="course-question">{item.question}</p>
          <textarea rows={4} value={answer} maxLength={4000} onChange={(event) => setAnswer(event.target.value)} placeholder="Your answer…" />
          <button
            type="button"
            className="course-primary"
            disabled={busy || !answer.trim() || !item.source_chunks.length}
            onClick={() => void run(async () => setGrade(await gradeQuiz(item, answer.trim())))}
          >
            Grade my answer
          </button>
        </>
      ) : null}
      {grade ? (
        <div className={`course-grade ${grade.is_correct ? "course-grade-pass" : ""}`}>
          <strong>{grade.score}/100</strong>
          <p>{grade.feedback}</p>
          {grade.ideal_answer ? <p><em>Model answer:</em> {grade.ideal_answer}</p> : null}
          {grade.citation ? <small>{grade.citation}</small> : null}
        </div>
      ) : null}
      {error ? <p className="course-error">{error}</p> : null}
    </div>
  );
}

function LibraryTab({ version }: { version: number }) {
  const [documents, setDocuments] = useState<CourseDocument[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setDocuments(await listCourseDocuments());
    } catch (error) {
      setMessage(errorText(error));
    }
  }, []);

  useEffect(() => {
    // Load (and reload after board drops) the list of indexed documents.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh, version]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMessage("Extracting, chunking and embedding…");
    try {
      const results = await uploadCourseFiles([...files]);
      setMessage(results.map((result) => `${result.filename}: ${result.status}${result.reason ? ` (${result.reason})` : result.chunks ? ` (${result.chunks} chunks)` : ""}`).join(" · "));
      await refresh();
    } catch (error) {
      setMessage(errorText(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="course-body course-library">
      <label className="course-upload">
        {busy ? <LoaderCircle className="spin" size={15} /> : <Upload size={15} />}
        <span>Add course files (PDF, DOCX, TXT, MD)</span>
        <input type="file" accept={ACCEPT} multiple disabled={busy} onChange={(event) => void upload(event.target.files)} />
      </label>
      <p className="course-empty">PDFs dropped on the whiteboard are added here automatically.</p>
      {message ? <p className="course-status" role="status">{message}</p> : null}
      <ul className="course-docs">
        {documents.map((document) => (
          <li key={document.hash}>
            <BookOpen size={14} aria-hidden="true" />
            <span title={`Indexed ${new Date(document.indexed_at).toLocaleString()}`}>{document.filename}</span>
            <button
              type="button"
              aria-label={`Remove ${document.filename}`}
              title="Remove from course knowledge"
              onClick={async () => {
                await deleteCourseDocument(document.filename).catch((error) => setMessage(errorText(error)));
                await refresh();
              }}
            >
              <Trash2 size={13} aria-hidden="true" />
            </button>
          </li>
        ))}
        {!documents.length ? <li className="course-empty">No documents indexed yet.</li> : null}
      </ul>
    </div>
  );
}
