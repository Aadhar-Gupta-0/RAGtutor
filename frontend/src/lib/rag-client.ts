"use client";

import type { Editor } from "tldraw";
import { listLocalPdfDocuments } from "@/lib/pdf-library";
import { showPdfPage } from "@/shapes/pdf-shape";

export type CourseCitation = {
  source: string;
  page: number | null;
  chunk_id: number;
  text: string | null;
  verified: boolean;
};

export type CourseTraceStep = {
  attempt: number;
  query: string;
  decision: string;
  reason: string;
  rewritten_query: string;
  retrieved: Array<{
    source: string;
    page: number | null;
    chunk_id: number;
    distance: number | null;
    matched_by: string[];
  }>;
};

export type CourseAnswer = {
  question: string;
  answer: string;
  refused: boolean;
  /** set when the course did not cover the question: an uncited, general-knowledge answer */
  general_answer?: string | null;
  citations: CourseCitation[];
  trace: CourseTraceStep[];
};

export type CourseDocument = { filename: string; indexed_at: string; hash: string };

export type UploadResult = { filename: string; status: string; reason?: string; chunks?: number };

export type QuizItem = {
  question: string;
  expected_answer: string;
  source_chunks: Array<Record<string, unknown>>;
};

export type QuizGrade = {
  score: number;
  is_correct: boolean;
  feedback: string;
  ideal_answer: string;
  citation: string;
};

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/rag/${path}`, init);
  const body = (await response.json().catch(() => ({}))) as { detail?: unknown; error?: string };
  if (!response.ok) {
    const detail = typeof body.detail === "string" ? body.detail : body.error;
    throw new Error(detail ?? `Course service error (${response.status}).`);
  }
  return body as T;
}

const json = (payload: unknown): RequestInit => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});

export const askCourse = (question: string) => call<CourseAnswer>("ask", json({ question }));

export const listCourseDocuments = () =>
  call<{ documents: CourseDocument[] }>("documents").then((result) => result.documents);

export function uploadCourseFiles(files: File[]) {
  const form = new FormData();
  for (const file of files) form.append("files", file, file.name);
  return call<{ results: UploadResult[] }>("documents", { method: "POST", body: form }).then(
    (result) => result.results,
  );
}

export const deleteCourseDocument = (filename: string) =>
  call<{ chunks_removed: number }>(`documents/${encodeURIComponent(filename)}`, { method: "DELETE" });

export const generateQuiz = (topic?: string) => call<QuizItem>("quiz", json({ topic: topic || null }));

export const gradeQuiz = (item: QuizItem, answer: string) =>
  call<QuizGrade>("quiz/grade", json({ question: item.question, answer, source_chunks: item.source_chunks }));

export const courseHealth = () => call<{ ok: boolean; openai_key_configured: boolean }>("health");

/** Open a cited page on the board if that PDF has been dropped on it. */
export async function showCitationOnBoard(editor: Editor | null, source: string, page: number | null) {
  if (!editor) return "The board is not ready.";
  if (!page) return `${source} has no page numbers, so there is no page to open.`;
  const documents = await listLocalPdfDocuments();
  const matches = documents.filter((document) => document.name === source);
  if (!matches.length) return `${source} is in the course library but has not been dropped on the board.`;
  for (const match of matches) {
    const shown = await showPdfPage(editor, match.id, page);
    if (shown) return `Showing ${source}, page ${shown.page}.`;
  }
  return `${source} is not on the current board. Drop the PDF on the board to view its pages.`;
}
