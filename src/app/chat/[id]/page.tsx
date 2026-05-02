"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { MessageBubble, Message } from "@/components/chat/MessageBubble";

// ─── Types ────────────────────────────────────────────────────────────────────

type DestructTimer = "off" | "5s" | "30s" | "1m" | "1h" | "1d" | "1w";
type NotifMode = "all" | "mentions" | "off";
type NotifDuration = "1h" | "8h" | "2d" | "forever";

interface TimedMessage extends Message {
  destructAt?: number; // unix ms
  opacity?: number;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const CHAT_META: Record<string, { name: string; avatar: string; avatarColor: string; online: boolean }> = {
  "1": { name: "Андромеда", avatar: "А", avatarColor: "linear-gradient(135deg,#4a1a8a,#00d4ff)", online: true },
  "2": { name: "Космическая станция", avatar: "К", avatarColor: "linear-gradient(135deg,#2d1b69,#7b5ea7)", online: false },
  "3": { name: "Нейтронная звезда", avatar: "Н", avatarColor: "linear-gradient(135deg,#1a0a3d,#00d4ff)", online: true },
  "4": { name: "Туманность Ориона", avatar: "Т", avatarColor: "linear-gradient(135deg,#0d0d2b,#4a1a8a)", online: false },
  "5": { name: "Марсианская база", avatar: "М", avatarColor: "linear-gradient(135deg,#7b5ea7,#00d4ff)", online: true },
};

const DESTRUCT_OPTIONS: { value: DestructTimer; label: string; seconds: number | null }[] = [
  { value: "off",  label: "Выкл",    seconds: null },
  { value: "5s",   label: "5 сек",   seconds: 5 },
  { value: "30s",  label: "30 сек",  seconds: 30 },
  { value: "1m",   label: "1 мин",   seconds: 60 },
  { value: "1h",   label: "1 час",   seconds: 3600 },
  { value: "1d",   label: "1 день",  seconds: 86400 },
  { value: "1w",   label: "1 неделя",seconds: 604800 },
];

const NOTIF_MODES: { value: NotifMode; icon: string; label: string }[] = [
  { value: "all",      icon: "🔔", label: "Все уведомления" },
  { value: "mentions", icon: "🔕", label: "Только упоминания" },
  { value: "off",      icon: "🚫", label: "Отключить" },
];

const NOTIF_DURATIONS: { value: NotifDuration; label: string }[] = [
  { value: "1h",     label: "1 час" },
  { value: "8h",     label: "8 часов" },
  { value: "2d",     label: "2 дня" },
  { value: "forever",label: "Навсегда" },
];

const INITIAL_MESSAGES: TimedMessage[] = [
  { id: "m1", text: "Привет! Как дела на орбите? 🚀", type: "text", sender: "them", timestamp: new Date(Date.now() - 600000), status: "read" },
  { id: "m2", text: "Всё отлично, стыковка прошла успешно!", type: "text", sender: "me", timestamp: new Date(Date.now() - 540000), status: "read" },
  { id: "m3", text: "Отличные новости! Когда возвращаетесь?", type: "text", sender: "them", timestamp: new Date(Date.now() - 480000), status: "read" },
  { id: "m4", text: "Через 3 дня. Уже скучаю по Земле 🌍", type: "text", sender: "me", timestamp: new Date(Date.now() - 420000), status: "delivered" },
  { id: "m5", text: "Держитесь! Мы вас ждём 💫", type: "text", sender: "them", timestamp: new Date(Date.now() - 60000), status: "read" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCountdown(ms: number): string {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}с`;
  if (s < 3600) return `${Math.ceil(s / 60)}м`;
  if (s < 86400) return `${Math.ceil(s / 3600)}ч`;
  return `${Math.ceil(s / 86400)}д`;
}

function getDestructSeconds(timer: DestructTimer): number | null {
  return DESTRUCT_OPTIONS.find((o) => o.value === timer)?.seconds ?? null;
}

function getDestructLabel(timer: DestructTimer): string {
  return DESTRUCT_OPTIONS.find((o) => o.value === timer)?.label ?? "Выкл";
}

function getNotifLabel(mode: NotifMode): string {
  return NOTIF_MODES.find((m) => m.value === mode)?.label ?? "";
}

function getNotifIcon(mode: NotifMode): string {
  return NOTIF_MODES.find((m) => m.value === mode)?.icon ?? "🔔";
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ChatPage({ params }: { params: { id: string } }) {
  const chatId = params.id;
  const meta = CHAT_META[chatId] ?? { name: `Чат ${chatId}`, avatar: "?", avatarColor: "linear-gradient(135deg,#2d1b69,#00d4ff)", online: false };

  // ── State ──────────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<TimedMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  // Secret chat
  const [secretChat, setSecretChat] = useState(false);

  // Self-destruct timer
  const [destructTimer, setDestructTimer] = useState<DestructTimer>("off");
  const [showTimerMenu, setShowTimerMenu] = useState(false);

  // Notification settings
  const [notifMode, setNotifMode] = useState<NotifMode>("all");
  const [notifDuration, setNotifDuration] = useState<NotifDuration>("forever");
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // ── Draft: restore on mount ────────────────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem(`draft_${chatId}`);
    if (saved) setInput(saved);
  }, [chatId]);

  // ── Draft: save on input change ────────────────────────────────────────────
  useEffect(() => {
    if (input.trim()) {
      localStorage.setItem(`draft_${chatId}`, input);
    } else {
      localStorage.removeItem(`draft_${chatId}`);
    }
  }, [input, chatId]);

  // ── Scroll to bottom ───────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Self-destruct countdown ticker ────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setMessages((prev) =>
        prev
          .map((m) => {
            if (!m.destructAt) return m;
            const remaining = m.destructAt - now;
            if (remaining <= 0) return { ...m, opacity: 0 };
            return m;
          })
          .filter((m) => m.opacity !== 0)
      );
    }, 500);
    return () => clearInterval(interval);
  }, []);

  // ── Send message ───────────────────────────────────────────────────────────
  const sendMessage = useCallback(() => {
    const text = input.trim();
    if (!text) return;

    const secs = getDestructSeconds(destructTimer);
    const newMsg: TimedMessage = {
      id: `m${Date.now()}`,
      text,
      type: text.length <= 2 && /\p{Emoji}/u.test(text) ? "emoji" : "text",
      sender: "me",
      timestamp: new Date(),
      status: "sent",
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text, sender: "Вы" } : undefined,
      destructAt: secs ? Date.now() + secs * 1000 : undefined,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInput("");
    localStorage.removeItem(`draft_${chatId}`);
    setReplyTo(null);

    // Simulate status updates
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === newMsg.id ? { ...m, status: "delivered" } : m))
      );
    }, 800);
    setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === newMsg.id ? { ...m, status: "read" } : m))
      );
    }, 2000);
  }, [input, replyTo, destructTimer, chatId]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Close menus on outside click ───────────────────────────────────────────
  useEffect(() => {
    const handler = () => {
      setShowTimerMenu(false);
      setShowNotifMenu(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const stopProp = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div className="flex flex-col h-full" style={{ background: "transparent" }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header
        className="glass flex-shrink-0 flex items-center gap-3 px-4 py-3"
        style={{
          background: "var(--glass-card)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Back */}
        <Link
          href="/"
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
          style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)" }}
          aria-label="Назад"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>

        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold"
            style={{ background: meta.avatarColor, border: "1px solid rgba(100,120,255,0.2)", color: "white" }}
            aria-hidden="true"
          >
            {meta.avatar}
          </div>
          {meta.online && (
            <div
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full"
              style={{ background: "#22c55e", border: "2px solid var(--color-space-base)", boxShadow: "0 0 6px rgba(34,197,94,0.6)" }}
              aria-label="В сети"
            />
          )}
        </div>

        {/* Name + status */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
              {meta.name}
            </span>
            {secretChat && (
              <span
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0"
                style={{ background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.4)", color: "#22c55e" }}
              >
                🔒 E2EE
              </span>
            )}
          </div>
          <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {meta.online ? "В сети" : "Не в сети"}
          </p>
        </div>

        {/* Header actions */}
        <div className="flex items-center gap-1 flex-shrink-0">

          {/* Secret chat toggle */}
          <button
            type="button"
            onClick={() => setSecretChat((v) => !v)}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{
              background: secretChat ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)",
              border: secretChat ? "1px solid rgba(34,197,94,0.4)" : "1px solid transparent",
              color: secretChat ? "#22c55e" : "var(--text-secondary)",
            }}
            aria-label={secretChat ? "Отключить секретный чат" : "Включить секретный чат"}
            title="Секретный чат"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              {secretChat ? (
                <>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </>
              ) : (
                <>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                </>
              )}
            </svg>
          </button>

          {/* Notification bell */}
          <div className="relative" onClick={stopProp}>
            <button
              type="button"
              onClick={() => { setShowNotifMenu((v) => !v); setShowTimerMenu(false); }}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors relative"
              style={{
                background: showNotifMenu ? "rgba(0,212,255,0.1)" : "rgba(255,255,255,0.05)",
                color: notifMode !== "all" ? "var(--color-cyan)" : "var(--text-secondary)",
              }}
              aria-label="Уведомления"
              title="Уведомления"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                {notifMode === "off" && (
                  <line x1="1" y1="1" x2="23" y2="23" />
                )}
              </svg>
              {notifMode !== "all" && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full"
                  style={{ background: notifMode === "off" ? "#ef4444" : "var(--color-cyan)" }}
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Notification menu */}
            {showNotifMenu && (
              <div
                className="absolute right-0 top-10 z-50 rounded-xl overflow-hidden"
                style={{
                  background: "rgba(8,10,30,0.97)",
                  border: "1px solid var(--border-subtle)",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
                  minWidth: 220,
                }}
                role="menu"
                aria-label="Настройки уведомлений"
              >
                <div className="px-3 py-2 border-b" style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                    Уведомления
                  </p>
                </div>
                {NOTIF_MODES.map((m) => (
                  <button
                    key={m.value}
                    type="button"
                    role="menuitem"
                    onClick={() => setNotifMode(m.value)}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors text-left"
                    style={{
                      background: notifMode === m.value ? "rgba(0,212,255,0.08)" : "transparent",
                      color: notifMode === m.value ? "var(--color-cyan)" : "var(--text-primary)",
                    }}
                  >
                    <span className="text-base">{m.icon}</span>
                    {m.label}
                    {notifMode === m.value && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                        strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 ml-auto"
                        style={{ color: "var(--color-cyan)" }} aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                ))}
                <div className="px-3 py-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-xs font-semibold mb-1.5" style={{ color: "var(--text-secondary)" }}>
                    Длительность
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {NOTIF_DURATIONS.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setNotifDuration(d.value)}
                        className="px-2 py-1 rounded-lg text-xs transition-all"
                        style={{
                          background: notifDuration === d.value ? "rgba(0,212,255,0.15)" : "rgba(255,255,255,0.05)",
                          border: notifDuration === d.value ? "1px solid rgba(0,212,255,0.4)" : "1px solid var(--border-subtle)",
                          color: notifDuration === d.value ? "var(--color-cyan)" : "var(--text-secondary)",
                        }}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── E2EE Banner ─────────────────────────────────────────────────────── */}
      {secretChat && (
        <div
          className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5"
          style={{
            background: "rgba(34,197,94,0.08)",
            borderBottom: "1px solid rgba(34,197,94,0.2)",
          }}
          role="status"
          aria-live="polite"
        >
          <span className="text-base flex-shrink-0" aria-hidden="true">🔒</span>
          <p className="text-xs" style={{ color: "rgba(134,239,172,0.9)" }}>
            Сообщения зашифрованы сквозным шифрованием (Signal Protocol)
          </p>
        </div>
      )}

      {/* ── Messages ────────────────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto px-4 py-4"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
        aria-label="Сообщения"
      >
        {messages.map((msg) => {
          const remaining = msg.destructAt ? msg.destructAt - Date.now() : null;
          const isExpiring = remaining !== null && remaining < 10000;

          return (
            <div
              key={msg.id}
              style={{
                opacity: msg.opacity !== undefined ? msg.opacity : 1,
                transition: "opacity 0.5s ease",
              }}
            >
              {/* Secret chat: green tint border wrapper */}
              {secretChat ? (
                <div
                  className={`rounded-2xl mb-1 ${msg.sender === "me" ? "flex justify-end" : "flex justify-start"}`}
                  style={{
                    padding: "2px",
                    background: isExpiring
                      ? "linear-gradient(135deg, rgba(239,68,68,0.3), rgba(239,68,68,0.1))"
                      : "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))",
                    borderRadius: 18,
                  }}
                >
                  <div style={{ width: "100%" }}>
                    <MessageBubble
                      message={msg}
                      onReply={setReplyTo}
                      onEdit={() => {}}
                      onDelete={() => {}}
                      onPin={() => {}}
                      onForward={() => {}}
                    />
                    {remaining !== null && (
                      <div
                        className={`flex items-center gap-1 px-3 pb-1 text-[10px] ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                        style={{ color: isExpiring ? "#f87171" : "rgba(134,239,172,0.7)" }}
                      >
                        <span aria-hidden="true">⏱</span>
                        <span>{formatCountdown(remaining)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <MessageBubble
                    message={msg}
                    onReply={setReplyTo}
                    onEdit={() => {}}
                    onDelete={() => {}}
                    onPin={() => {}}
                    onForward={() => {}}
                  />
                  {remaining !== null && (
                    <div
                      className={`flex items-center gap-1 px-3 pb-1 text-[10px] ${msg.sender === "me" ? "justify-end" : "justify-start"}`}
                      style={{ color: isExpiring ? "#f87171" : "var(--text-secondary)" }}
                    >
                      <span aria-hidden="true">⏱</span>
                      <span>{formatCountdown(remaining)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Reply bar ───────────────────────────────────────────────────────── */}
      {replyTo && (
        <div
          className="flex-shrink-0 flex items-center gap-2 px-4 py-2"
          style={{
            background: "rgba(0,212,255,0.05)",
            borderTop: "1px solid rgba(0,212,255,0.15)",
          }}
        >
          <div
            className="flex-1 min-w-0 pl-2"
            style={{ borderLeft: "2px solid var(--color-cyan)" }}
          >
            <p className="text-[11px] font-semibold" style={{ color: "var(--color-cyan)" }}>
              Ответ
            </p>
            <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
              {replyTo.text}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: "rgba(255,255,255,0.08)", color: "var(--text-secondary)" }}
            aria-label="Отменить ответ"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
              strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {/* ── Input bar ───────────────────────────────────────────────────────── */}
      <div
        className="glass flex-shrink-0 px-3 py-3"
        style={{
          background: "var(--glass-card)",
          borderTop: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        {/* Timer badge (when active) */}
        {secretChat && destructTimer !== "off" && (
          <div className="flex items-center gap-1.5 mb-2 px-1">
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Таймер:</span>
            <span
              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
              style={{
                background: "rgba(239,68,68,0.15)",
                border: "1px solid rgba(239,68,68,0.35)",
                color: "#f87171",
              }}
            >
              ⏱ {getDestructLabel(destructTimer)}
            </span>
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Attach */}
          <button
            type="button"
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-secondary)" }}
            aria-label="Прикрепить файл"
            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-cyan)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
          </button>

          {/* Self-destruct timer button (secret chat only) */}
          {secretChat && (
            <div className="relative flex-shrink-0" onClick={stopProp}>
              <button
                type="button"
                onClick={() => { setShowTimerMenu((v) => !v); setShowNotifMenu(false); }}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
                style={{
                  background: destructTimer !== "off" ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.05)",
                  border: destructTimer !== "off" ? "1px solid rgba(239,68,68,0.35)" : "1px solid transparent",
                  color: destructTimer !== "off" ? "#f87171" : "var(--text-secondary)",
                }}
                aria-label="Таймер самоуничтожения"
                title="Таймер самоуничтожения"
              >
                <span className="text-base leading-none" aria-hidden="true">⏱</span>
              </button>

              {/* Timer menu */}
              {showTimerMenu && (
                <div
                  className="absolute bottom-11 left-0 z-50 rounded-xl overflow-hidden"
                  style={{
                    background: "rgba(8,10,30,0.97)",
                    border: "1px solid var(--border-subtle)",
                    backdropFilter: "blur(12px)",
                    boxShadow: "0 -8px 32px rgba(0,0,0,0.6)",
                    minWidth: 160,
                  }}
                  role="menu"
                  aria-label="Таймер самоуничтожения"
                >
                  <div className="px-3 py-2 border-b" style={{ borderColor: "var(--border-subtle)" }}>
                    <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                      Самоуничтожение
                    </p>
                  </div>
                  {DESTRUCT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="menuitem"
                      onClick={() => { setDestructTimer(opt.value); setShowTimerMenu(false); }}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors text-left"
                      style={{
                        background: destructTimer === opt.value ? "rgba(239,68,68,0.1)" : "transparent",
                        color: destructTimer === opt.value ? "#f87171" : "var(--text-primary)",
                      }}
                    >
                      {opt.label}
                      {destructTimer === opt.value && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                          strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"
                          style={{ color: "#f87171" }} aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Text input */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Написать сообщение..."
              rows={1}
              className="w-full resize-none rounded-xl px-3 py-2.5 text-sm"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                outline: "none",
                maxHeight: 120,
                lineHeight: "1.5",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = "auto";
                el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
              }}
              aria-label="Поле ввода сообщения"
            />
          </div>

          {/* Send */}
          <button
            type="button"
            onClick={sendMessage}
            disabled={!input.trim()}
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200"
            style={{
              background: input.trim()
                ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
                : "rgba(255,255,255,0.05)",
              boxShadow: input.trim() ? "0 0 16px rgba(0,212,255,0.4)" : "none",
              color: input.trim() ? "white" : "var(--text-secondary)",
            }}
            aria-label="Отправить сообщение"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
