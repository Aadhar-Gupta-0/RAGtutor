"use client";

// Conversations and memory for the Ask chat, kept in this browser (localStorage).
// - chats: each conversation's messages; the recent ones are sent with every question so
//   Athenix can follow the thread ("and cosine?", "what's my name?").
// - memory: short facts the student shared about themselves ("The student's name is Aadhar."),
//   kept across all chats like ChatGPT's memory, and removable one by one.

import { useSyncExternalStore } from "react";
import type { Answer } from "@/lib/athenix";

export type ChatMessage =
  | { id: string; role: "user"; text: string; at: number }
  | { id: string; role: "assistant"; at: number; pending?: boolean; result?: Answer; error?: string };

export type Chat = { id: string; title: string; created: number; updated: number; messages: ChatMessage[] };

export type ChatState = { version: 1; chats: Chat[]; memory: string[] };

const KEY = "athenix.chats.v1";
const EMPTY: ChatState = { version: 1, chats: [], memory: [] };
const MAX_CHATS = 50;

let cache: ChatState | null = null;
const listeners = new Set<() => void>();

function read(): ChatState {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as ChatState | null;
    cache = parsed?.version === 1 ? { ...EMPTY, ...parsed } : EMPTY;
    // A reload mid-answer leaves a pending message behind: mark it as interrupted.
    cache = {
      ...cache,
      chats: cache.chats.map((c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.role === "assistant" && m.pending ? { ...m, pending: false, error: "Interrupted. Ask again." } : m,
        ),
      })),
    };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: ChatState) {
  cache = next;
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

export const useChats = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const titleFrom = (text: string) => {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > 48 ? `${t.slice(0, 46)}…` : t;
};

function updateChat(id: string, change: (chat: Chat) => Chat) {
  const state = read();
  write({ ...state, chats: state.chats.map((c) => (c.id === id ? change(c) : c)) });
}

/** Start a chat with its first question; returns the chat id and the pending reply's id. */
export function startChat(text: string) {
  const state = read();
  const now = Date.now();
  const replyId = uid();
  const chat: Chat = {
    id: uid(), title: titleFrom(text), created: now, updated: now,
    messages: [
      { id: uid(), role: "user", text, at: now },
      { id: replyId, role: "assistant", at: now, pending: true },
    ],
  };
  write({ ...state, chats: [chat, ...state.chats].slice(0, MAX_CHATS) });
  return { chatId: chat.id, replyId };
}

/** Add a question to a chat; returns the pending reply's id. */
export function addQuestion(chatId: string, text: string) {
  const now = Date.now();
  const replyId = uid();
  updateChat(chatId, (c) => ({
    ...c, updated: now,
    messages: [...c.messages, { id: uid(), role: "user", text, at: now }, { id: replyId, role: "assistant", at: now, pending: true }],
  }));
  return replyId;
}

export function settleReply(chatId: string, replyId: string, outcome: { result?: Answer; error?: string }) {
  updateChat(chatId, (c) => ({
    ...c, updated: Date.now(),
    messages: c.messages.map((m) => (m.id === replyId && m.role === "assistant" ? { ...m, pending: false, ...outcome } : m)),
  }));
}

export function deleteChat(chatId: string) {
  const state = read();
  write({ ...state, chats: state.chats.filter((c) => c.id !== chatId) });
}

export function remember(facts: string[]) {
  if (!facts.length) return;
  const state = read();
  const known = new Set(state.memory.map((f) => f.toLowerCase()));
  const fresh = facts.filter((f) => !known.has(f.toLowerCase()));
  if (fresh.length) write({ ...state, memory: [...state.memory, ...fresh].slice(-20) });
}

export function forget(fact: string) {
  const state = read();
  write({ ...state, memory: state.memory.filter((f) => f !== fact) });
}

/** What the assistant said, as plain text for the conversation history sent to the model. */
export function replyText(m: ChatMessage): string {
  if (m.role === "user") return m.text;
  if (!m.result) return "";
  const r = m.result;
  const text = r.refused ? r.general_answer ?? "The course does not cover that." : r.answer;
  // Citations are noise in the history; the model only needs what was said.
  return text.replace(/\s*\[[^\]]*chunk\s*\d+[^\]]*\]/gi, "");
}

/** The recent turns of a chat, oldest first, for the backend's conversation memory. */
export function historyOf(chat: Chat | undefined, limit = 12) {
  if (!chat) return [];
  return chat.messages
    .filter((m) => m.role === "user" || (m.result && !m.pending))
    .map((m) => ({ role: m.role, content: replyText(m).slice(0, 1500) }))
    .filter((t) => t.content)
    .slice(-limit);
}
