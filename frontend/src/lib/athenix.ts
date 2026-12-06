// Typed client for the Athenix course API (through the /api/rag proxy).
// Kept free of tldraw/PDF imports so the Proof, Board and Studio pages stay light.

export type Passage = { n: number; source: string; page: number | null; chunk_id: number; text: string };

export type Citation = { source: string; page: number | null; chunk_id: number; text: string | null; verified: boolean };

export type TraceStep = {
  attempt: number;
  query: string;
  decision: string;
  reason: string;
  rewritten_query: string;
  retrieved: Array<{ source: string; page: number | null; chunk_id: number; distance: number | null; matched_by: string[] }>;
};

/** general_answer is set when the course did not cover the question: an uncited, general-knowledge answer. */
export type Answer = {
  question: string; answer: string; refused: boolean; citations: Citation[]; trace: TraceStep[]; general_answer?: string | null;
  /** "chat": small talk answered from the conversation; "course": searched in the textbook. */
  mode?: "chat" | "course";
  /** The follow-up rewritten as a standalone question, when it differs from what was typed. */
  query?: string | null;
  /** Facts about the student to keep in memory. */
  remember?: string[];
};

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type Health = {
  ok: boolean;
  key_configured: boolean;
  provider: string;
  chat_model: string;
  embedding_model: string;
  seed: { state: string; files: number };
};

export type Color = "chalk" | "amber" | "blue" | "green" | "pink" | "violet";

export type BoardOp =
  | { op: "write"; id: string; x: number; y: number; text: string; size: "s" | "m" | "l" | "xl"; color: Color }
  | { op: "line"; id: string; x1: number; y1: number; x2: number; y2: number; color: Color; arrow: boolean; dash: boolean }
  | { op: "rect"; id: string; x: number; y: number; w: number; h: number; color: Color }
  | { op: "ellipse"; id: string; cx: number; cy: number; rx: number; ry: number; color: Color }
  | {
      op: "plot"; id: string; expr: string; x: number; y: number; w: number; h: number;
      xmin: number; xmax: number; ymin: number; ymax: number; color: Color;
    }
  | { op: "erase"; id: string; target: string }
  | { op: "clear"; id: string };

export type BoardStep = { say: string; cite: number[]; ops: BoardOp[] };

export type Lesson = {
  title: string;
  declined: boolean;
  message: string;
  steps: BoardStep[];
  passages: Passage[];
  verifier: { fixes: number; issues: string[] };
  /** true when the course did not cover the topic and the lesson comes from general knowledge (no citations) */
  general?: boolean;
};

export type StudioKind = "notes" | "flashcards" | "quiz";

export type Notes = {
  kind: "notes"; title: string; declined: boolean; message: string; passages: Passage[]; general?: boolean;
  sections: Array<{ heading: string; points: string[]; cite: number[] }>;
  key_terms: Array<{ term: string; meaning: string; cite: number[] }>;
};

export type Flashcards = {
  kind: "flashcards"; title: string; declined: boolean; message: string; passages: Passage[]; general?: boolean;
  cards: Array<{ front: string; back: string; cite: number[] }>;
};

export type QuizQuestion =
  | { type: "mcq"; question: string; options: string[]; answer: number; explanation: string; cite: number[] }
  | { type: "tf"; question: string; answer: boolean; explanation: string; cite: number[] }
  | { type: "short"; question: string; answer: string; explanation: string; cite: number[] };

export type Quiz = {
  kind: "quiz"; title: string; declined: boolean; message: string; passages: Passage[]; general?: boolean; questions: QuizQuestion[];
};

export type ShortGrade = { score: number; is_correct: boolean; feedback: string; ideal_answer: string };

export type CourseDocument = { filename: string; indexed_at: string; hash: string };

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/rag/${path}`, init);
  const body = (await response.json().catch(() => ({}))) as { detail?: unknown; error?: string };
  if (!response.ok) {
    const detail = typeof body.detail === "string" ? body.detail : body.error;
    if (!detail && [502, 503, 504].includes(response.status)) {
      throw new Error("The course service is waking up or restarting. Wait a minute and try again.");
    }
    throw new Error(detail ?? `Course service error (${response.status}).`);
  }
  return body as T;
}

const post = (payload: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

export const health = () => call<Health>("health");
export const ask = (question: string, history: ChatTurn[] = [], memory: string[] = []) =>
  call<Answer>("ask", post({ question, history, memory }));
export const listDocuments = () => call<{ documents: CourseDocument[] }>("documents").then((r) => r.documents);

export type UploadResult = { filename: string; status: "indexed" | "skipped" | "empty" | "rejected" | "error"; reason?: string; chunks?: number };

/** Files go through the website, which accepts at most about 4.5 MB per request. */
export const MAX_UPLOAD_MB = 4;
export const UPLOAD_TYPES = ".pdf,.txt,.md,.docx";

/** Add a book or chapter to the course: the backend reads, chunks and indexes it. */
export const uploadDocument = (file: File) => {
  const form = new FormData();
  form.append("files", file);
  return call<{ results: UploadResult[] }>("documents", { method: "POST", body: form }).then((r) => r.results[0]);
};

export const boardLesson = (
  topic: string,
  options: { question?: string; board?: Array<{ id: string; label: string; text?: boolean; box?: number[] }>; source?: string | null } = {},
) => call<Lesson>("board/lesson", post({ topic, question: options.question ?? null, board: options.board ?? [], source: options.source ?? null }));

export function studioGenerate(kind: "notes", topic: string, source?: string | null, count?: number): Promise<Notes>;
export function studioGenerate(kind: "flashcards", topic: string, source?: string | null, count?: number): Promise<Flashcards>;
export function studioGenerate(kind: "quiz", topic: string, source?: string | null, count?: number): Promise<Quiz>;
export function studioGenerate(kind: StudioKind, topic: string, source: string | null = null, count = 8) {
  return call<Notes | Flashcards | Quiz>("studio/generate", post({ kind, topic, source, count }));
}

/** Grade a short answer with the backend grader, using only the cited passages. */
export const gradeShort = (question: string, answer: string, passages: Passage[]) =>
  call<ShortGrade>(
    "quiz/grade",
    post({
      question,
      answer,
      source_chunks: passages.map((p) => ({
        text: p.text,
        metadata: { source: p.source, page: p.page, chunk_id: p.chunk_id },
      })),
    }),
  );

export const errorText = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");

// ---------------------------------------------------------------- sections

export type Section = { file: string; code: string; title: string; chapter: string };

/** "Precalculus2e_5.2_Unit-Circle-Sine-and-Cosine-Functions.md" -> 5.2 · Unit Circle: Sine and Cosine Functions */
export function describeSection(file: string): Section {
  const base = file.replace(/\.[a-z0-9]+$/i, "");
  const match = base.match(/(?:^|_)(\d+(?:\.\d+)*)_(.+)$/);
  const code = match?.[1] ?? "";
  const words = (match?.[2] ?? base).replace(/[-_]+/g, " ").trim();
  const title = words
    .replace(/^Unit Circle /, "Unit Circle: ")
    .replace(/\bNon right\b/, "Non-right")
    .replace(/Triangles Law of/, "Triangles: Law of")
    .replace(/^Double Angle Half Angle/, "Double-Angle, Half-Angle")
    .replace(/^Sum to Product and Product to Sum/, "Sum-to-Product and Product-to-Sum");
  // Files the student added have no section number: group them together.
  return { file, code, title, chapter: code.split(".")[0] || "Your uploads" };
}

export const sectionLabel = (file: string) => {
  const s = describeSection(file);
  return s.code ? `${s.code} ${s.title}` : s.title;
};

/** Short label for a passage chip, e.g. "§5.2 · chunk 4". */
export const passageLabel = (p: { source: string; chunk_id: number }) => {
  const s = describeSection(p.source);
  return `${s.code ? `§${s.code}` : s.title} · chunk ${p.chunk_id}`;
};
