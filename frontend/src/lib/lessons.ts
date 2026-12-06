"use client";

// Board lessons, kept in this browser (localStorage) so they can be replayed from the
// sidebar like chats. Questions asked mid-lesson are saved into the same lesson.

import { useSyncExternalStore } from "react";
import type { BoardStep, Passage } from "@/lib/athenix";

export type SavedStep = BoardStep & { passages: Passage[]; question?: string };

export type SavedLesson = {
  id: string;
  title: string;
  topic: string;
  source: string;
  general: boolean;
  verifier: { fixes: number; issues: string[] };
  steps: SavedStep[];
  updated: number;
};

const KEY = "athenix.lessons.v1";
const MAX = 30;
const EMPTY: SavedLesson[] = [];

let cache: SavedLesson[] | null = null;
const listeners = new Set<() => void>();

function read(): SavedLesson[] {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? (parsed as SavedLesson[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: SavedLesson[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage full: keep the newest half and try once more
    try { cache = next.slice(0, Math.ceil(next.length / 2)); window.localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* give up quietly */ }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) { cache = null; listener(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export const useLessons = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** Insert or update a lesson; the most recently used comes first. */
export function saveLesson(lesson: Omit<SavedLesson, "id" | "updated"> & { id?: string }): string {
  const id = lesson.id ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const record: SavedLesson = { ...lesson, id, updated: Date.now() };
  write([record, ...read().filter((l) => l.id !== id)].slice(0, MAX));
  return id;
}

export function deleteLesson(id: string) {
  write(read().filter((l) => l.id !== id));
}
