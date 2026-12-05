"use client";

// The student's study record, kept in this browser (localStorage): flashcard decks with
// FSRS memory, quiz answers, the wrong-answer log, and saved notes. Mastery is computed
// from it per section.

import { useCallback, useSyncExternalStore } from "react";
import { type CardMemory, newMemory, recallNow, review, type Rating } from "@/lib/fsrs";
import type { Notes, Passage } from "@/lib/athenix";

export type StudyCard = {
  id: string;
  front: string;
  back: string;
  section: string; // section file, or "topic:<text>" for a free topic
  topic: string;
  cites: Passage[];
  memory: CardMemory;
  added: number;
};

export type QuizAttempt = {
  id: string;
  at: number;
  section: string;
  topic: string;
  question: string;
  correct: boolean;
  given: string;
  expected: string;
  explanation: string;
  cites: Passage[];
  resolved?: boolean;
};

export type SavedNotes = { id: string; at: number; section: string; topic: string; notes: Notes };

export type StudyState = { version: 1; cards: StudyCard[]; attempts: QuizAttempt[]; notes: SavedNotes[] };

const KEY = "athenix.study.v1";
const EMPTY: StudyState = { version: 1, cards: [], attempts: [], notes: [] };

let cache: StudyState | null = null;
const listeners = new Set<() => void>();

function read(): StudyState {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as StudyState | null;
    cache = parsed?.version === 1 ? { ...EMPTY, ...parsed } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: StudyState) {
  cache = next;
  clock = Date.now();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage full or disabled: keep the in-memory copy for this visit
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

// A coarse clock for "is this card due?": ticks every 15 s and on every write.
let clock = 0;
const clockListeners = new Set<() => void>();
let ticker: number | null = null;

function subscribeClock(listener: () => void) {
  clockListeners.add(listener);
  if (ticker === null) {
    ticker = window.setInterval(() => { clock = Date.now(); clockListeners.forEach((l) => l()); }, 15_000);
  }
  return () => {
    clockListeners.delete(listener);
    if (!clockListeners.size && ticker !== null) { window.clearInterval(ticker); ticker = null; }
  };
}

const readClock = () => (clock ||= Date.now());

/** Current time (ms), refreshed every 15 seconds and after every study-data change. */
export const useNow = () => useSyncExternalStore(subscribeClock, readClock, () => 0);

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function useStudy() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);

  const addCards = useCallback(
    (cards: Array<{ front: string; back: string; cites: Passage[] }>, section: string, topic: string) => {
      const now = Date.now();
      const current = read();
      const known = new Set(current.cards.map((c) => c.front.toLowerCase()));
      const fresh = cards
        .filter((c) => !known.has(c.front.toLowerCase()))
        .map((c) => ({ ...c, id: uid(), section, topic, memory: newMemory(now), added: now }));
      write({ ...current, cards: [...current.cards, ...fresh] });
      return fresh.length;
    },
    [],
  );

  const rateCard = useCallback((id: string, rating: Rating) => {
    const current = read();
    write({ ...current, cards: current.cards.map((c) => (c.id === id ? { ...c, memory: review(c.memory, rating) } : c)) });
  }, []);

  const removeCard = useCallback((id: string) => {
    const current = read();
    write({ ...current, cards: current.cards.filter((c) => c.id !== id) });
  }, []);

  const recordAttempt = useCallback((attempt: Omit<QuizAttempt, "id" | "at">) => {
    const current = read();
    write({ ...current, attempts: [...current.attempts, { ...attempt, id: uid(), at: Date.now() }].slice(-500) });
  }, []);

  const resolveAttempt = useCallback((id: string) => {
    const current = read();
    write({ ...current, attempts: current.attempts.map((a) => (a.id === id ? { ...a, resolved: true } : a)) });
  }, []);

  const saveNotes = useCallback((notes: Notes, section: string, topic: string) => {
    const current = read();
    const others = current.notes.filter((n) => !(n.section === section && n.topic === topic));
    write({ ...current, notes: [{ id: uid(), at: Date.now(), section, topic, notes }, ...others].slice(0, 40) });
  }, []);

  const reset = useCallback(() => write(EMPTY), []);

  return { state, addCards, rateCard, removeCard, recordAttempt, resolveAttempt, saveNotes, reset };
}

export type SectionMastery = {
  section: string;
  topic: string;
  mastery: number | null; // 0..1
  quizCorrect: number;
  quizTotal: number;
  cards: number;
  recall: number | null;
};

/**
 * Mastery of a section: the average of (a) recent quiz accuracy with a Laplace prior and
 * (b) the mean FSRS recall probability of its reviewed cards. Null when there is no evidence.
 */
export function masteryBySection(state: StudyState, now = Date.now()): SectionMastery[] {
  const groups = new Map<string, SectionMastery>();
  const get = (section: string, topic: string) => {
    let group = groups.get(section);
    if (!group) {
      group = { section, topic, mastery: null, quizCorrect: 0, quizTotal: 0, cards: 0, recall: null };
      groups.set(section, group);
    }
    return group;
  };
  const recent = new Map<string, QuizAttempt[]>();
  for (const attempt of state.attempts) {
    recent.set(attempt.section, [...(recent.get(attempt.section) ?? []), attempt].slice(-20));
    get(attempt.section, attempt.topic);
  }
  for (const [section, attempts] of recent) {
    const group = get(section, attempts[0].topic);
    group.quizTotal = attempts.length;
    group.quizCorrect = attempts.filter((a) => a.correct).length;
  }
  const recalls = new Map<string, number[]>();
  for (const card of state.cards) {
    const group = get(card.section, card.topic);
    group.cards += 1;
    const r = recallNow(card.memory, now);
    if (r !== null) recalls.set(card.section, [...(recalls.get(card.section) ?? []), r]);
  }
  for (const group of groups.values()) {
    const parts: number[] = [];
    if (group.quizTotal) parts.push((group.quizCorrect + 1) / (group.quizTotal + 2));
    const values = recalls.get(group.section);
    if (values?.length) {
      group.recall = values.reduce((a, b) => a + b, 0) / values.length;
      parts.push(group.recall);
    }
    group.mastery = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
  }
  return [...groups.values()];
}

export const sectionKey = (source: string | null, topic: string) => source ?? `topic:${topic.trim().toLowerCase()}`;
