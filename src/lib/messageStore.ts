/**
 * Message store — lightweight singleton for per-chat messages.
 * Mirrors the pattern from subscriptionStore.ts.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  text: string;
  type: "text" | "emoji" | "sticker" | "gif";
  sender: "me" | "them";
  timestamp: Date;
  status?: "sent" | "delivered" | "read";
  replyTo?: { id: string; text: string; sender: string };
  edited?: boolean;
  pinned?: boolean;
  deletedForMe?: boolean;
}

type Listener = (msgs: Message[]) => void;

// ─── Singleton state ──────────────────────────────────────────────────────────

const _store: Record<string, Message[]> = {};
const _listeners: Record<string, Set<Listener>> = {};

function notify(chatId: string) {
  const msgs = _store[chatId] ?? [];
  (_listeners[chatId] ?? new Set()).forEach((l) => l([...msgs]));
}

function ensureChat(chatId: string) {
  if (!_store[chatId]) _store[chatId] = [];
  if (!_listeners[chatId]) _listeners[chatId] = new Set();
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function getMessages(chatId: string): Message[] {
  ensureChat(chatId);
  return [...(_store[chatId] ?? [])];
}

export function setMessages(chatId: string, msgs: Message[]): void {
  ensureChat(chatId);
  _store[chatId] = [...msgs];
  notify(chatId);
}

export function addMessage(chatId: string, msg: Message): void {
  ensureChat(chatId);
  _store[chatId] = [...(_store[chatId] ?? []), msg];
  notify(chatId);
}

export function editMessage(chatId: string, id: string, newText: string): void {
  ensureChat(chatId);
  _store[chatId] = (_store[chatId] ?? []).map((m) =>
    m.id === id ? { ...m, text: newText, edited: true } : m
  );
  notify(chatId);
}

export function deleteMessage(chatId: string, id: string, forBoth: boolean): void {
  ensureChat(chatId);
  if (forBoth) {
    _store[chatId] = (_store[chatId] ?? []).filter((m) => m.id !== id);
  } else {
    _store[chatId] = (_store[chatId] ?? []).map((m) =>
      m.id === id ? { ...m, deletedForMe: true } : m
    );
  }
  notify(chatId);
}

export function pinMessage(chatId: string, id: string): void {
  ensureChat(chatId);
  _store[chatId] = (_store[chatId] ?? []).map((m) =>
    m.id === id ? { ...m, pinned: !m.pinned } : { ...m, pinned: false }
  );
  notify(chatId);
}

export function subscribeToChat(chatId: string, listener: Listener): () => void {
  ensureChat(chatId);
  _listeners[chatId].add(listener);
  return () => _listeners[chatId].delete(listener);
}
