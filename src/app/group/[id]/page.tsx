"use client";

import { useState, useRef } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BannerUpload } from "@/components/BannerUpload";
import { validateImageFile } from "@/lib/moderation";
import { showModerationToast } from "@/components/ModerationToast";

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_GROUPS: Record<string, {
  name: string;
  description: string;
  members: number;
  online: number;
  isAdmin: boolean;
  gradient: string;
  emoji: string;
}> = {
  "1": {
    name: "Космическая станция",
    description: "Обсуждаем всё о космических полётах, стыковках и жизни на орбите 🚀",
    members: 1_248,
    online: 87,
    isAdmin: true,
    gradient: "linear-gradient(135deg, #0d0d2b 0%, #2d1b69 50%, #00d4ff 100%)",
    emoji: "🛸",
  },
  "2": {
    name: "Марсианская база",
    description: "Готовимся к колонизации Марса. Обсуждаем технологии и планы.",
    members: 3_560,
    online: 214,
    isAdmin: false,
    gradient: "linear-gradient(135deg, #1a0a3d 0%, #4a1a8a 60%, #7b5ea7 100%)",
    emoji: "🔴",
  },
};

const MOCK_MESSAGES = [
  { id: "1", author: "Андромеда", text: "Стыковка прошла успешно! 🎉", time: "14:32", avatar: "А" },
  { id: "2", author: "Нейтрон", text: "Отличная работа команды 👏", time: "14:33", avatar: "Н" },
  { id: "3", author: "Плутон", text: "Когда следующий выход в открытый космос?", time: "14:35", avatar: "П" },
  { id: "4", author: "Андромеда", text: "Планируем на следующей неделе ✨", time: "14:36", avatar: "А" },
];

const MOCK_MEMBERS = [
  { id: "1", name: "Андромеда", role: "Администратор", online: true, avatar: "А" },
  { id: "2", name: "Нейтронная звезда", role: "Модератор", online: true, avatar: "Н" },
  { id: "3", name: "Плутон", role: "Участник", online: false, avatar: "П" },
  { id: "4", name: "Марс", role: "Участник", online: true, avatar: "М" },
  { id: "5", name: "Юпитер", role: "Участник", online: false, avatar: "Ю" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GroupPage() {
  const params = useParams();
  const id = (params?.id as string) ?? "1";
  const group = MOCK_GROUPS[id] ?? MOCK_GROUPS["1"];

  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [tab, setTab] = useState<"chat" | "members" | "media">("chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(MOCK_MESSAGES);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(file: File) {
    const result = validateImageFile(file);
    if (!result.ok) { showModerationToast(result.reason, "error"); return; }
    setAvatarUrl(URL.createObjectURL(file));
  }

  function sendMessage() {
    if (!message.trim()) return;
    setMessages((prev) => [...prev, {
      id: Date.now().toString(),
      author: "Вы",
      text: message.trim(),
      time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      avatar: "В",
    }]);
    setMessage("");
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Banner ──────────────────────────────────────────────────────────── */}
      <BannerUpload
        bannerUrl={bannerUrl}
        onBannerChange={setBannerUrl}
        editable={group.isAdmin}
        height={160}
        defaultGradient={group.gradient}
      />

      {/* ── Group header ────────────────────────────────────────────────────── */}
      <div
        className="glass flex-shrink-0 px-4 pb-4 -mt-10 relative z-10"
        style={{
          background: "rgba(8,10,30,0.92)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-end gap-4">
          {/* Group avatar */}
          <div
            className="relative group/av flex-shrink-0 cursor-pointer"
            onClick={() => group.isAdmin && avatarInputRef.current?.click()}
          >
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl overflow-hidden"
              style={{
                background: group.gradient,
                border: "3px solid rgba(8,10,30,0.92)",
                boxShadow: "0 0 16px rgba(0,212,255,0.3)",
              }}
              aria-label={`Аватар группы ${group.name}`}
            >
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Аватар" fill className="object-cover" unoptimized />
              ) : (
                <span aria-hidden="true">{group.emoji}</span>
              )}
            </div>
            {group.isAdmin && (
              <div className="absolute inset-0 rounded-2xl bg-black/50 opacity-0
                group-hover/av:opacity-100 transition-opacity flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </div>
            )}
            <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp"
              className="sr-only" aria-hidden="true"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAvatarChange(f); e.target.value = ""; }} />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-2">
            <h1 className="text-lg font-bold truncate" style={{ color: "var(--text-primary)" }}>
              {group.name}
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {group.members.toLocaleString("ru-RU")} участников · {group.online} онлайн
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pb-1">
            {group.isAdmin && (
              <Link
                href="#"
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                style={{ color: "var(--color-cyan)", border: "1px solid rgba(0,212,255,0.35)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(0,212,255,0.08)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
              >
                Управление
              </Link>
            )}
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
              style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              ···
            </button>
          </div>
        </div>

        {/* Description */}
        {group.description && (
          <p className="text-xs mt-3 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {group.description}
          </p>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mt-3">
          {(["chat", "members", "media"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
              style={{
                background: tab === t ? "rgba(0,212,255,0.12)" : "transparent",
                color: tab === t ? "var(--color-cyan)" : "var(--text-secondary)",
                border: tab === t ? "1px solid rgba(0,212,255,0.3)" : "1px solid transparent",
              }}
              aria-pressed={tab === t}
            >
              {t === "chat" ? "Чат" : t === "members" ? "Участники" : "Медиа"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Content ─────────────────────────────────────────────────────────── */}
      {tab === "chat" && (
        <>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
            style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}>
            {messages.map((msg) => (
              <div key={msg.id} className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{
                    background: "linear-gradient(135deg, rgba(74,26,138,0.7), rgba(0,212,255,0.3))",
                    color: "white",
                  }}
                  aria-hidden="true"
                >
                  {msg.avatar}
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-semibold" style={{ color: "var(--color-cyan)" }}>
                      {msg.author}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                      {msg.time}
                    </span>
                  </div>
                  <div
                    className="mt-0.5 px-3 py-2 rounded-2xl rounded-tl-sm text-sm"
                    style={{
                      background: "var(--glass-bubble-in)",
                      border: "1px solid var(--border-bubble-in)",
                      backdropFilter: "blur(12px)",
                      color: "var(--text-primary)",
                      maxWidth: "80%",
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div
            className="flex items-center gap-2 px-4 py-3 flex-shrink-0"
            style={{ borderTop: "1px solid var(--border-subtle)", background: "rgba(8,10,30,0.92)" }}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
              placeholder="Написать сообщение..."
              className="flex-1 rounded-2xl px-4 py-2.5 text-sm"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              aria-label="Сообщение в группу"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={!message.trim()}
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-150"
              style={{
                background: message.trim()
                  ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
                  : "rgba(255,255,255,0.05)",
                boxShadow: message.trim() ? "0 0 12px rgba(0,212,255,0.4)" : "none",
              }}
              aria-label="Отправить"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </>
      )}

      {tab === "members" && (
        <div className="flex-1 overflow-y-auto px-4 py-4"
          style={{ scrollbarWidth: "thin" }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-3"
            style={{ color: "var(--text-secondary)" }}>
            {MOCK_MEMBERS.length} участников
          </p>
          {MOCK_MEMBERS.map((m) => (
            <div key={m.id} className="flex items-center gap-3 py-2.5"
              style={{ borderBottom: "1px solid rgba(100,120,255,0.05)" }}>
              <div className="relative flex-shrink-0">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold"
                  style={{
                    background: "linear-gradient(135deg, rgba(74,26,138,0.6), rgba(0,212,255,0.3))",
                    color: "white",
                  }}
                  aria-hidden="true"
                >
                  {m.avatar}
                </div>
                {m.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full"
                    style={{ background: "#22c55e", border: "2px solid var(--color-space-base)" }}
                    aria-label="Онлайн" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {m.name}
                </p>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "media" && (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-4xl mb-3" aria-hidden="true">🖼️</p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Медиафайлы появятся здесь
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
