"use client";

import { useState } from "react";
import Link from "next/link";

export default function NewChannelPage() {
  const [channelName, setChannelName]   = useState("");
  const [description, setDescription]  = useState("");
  const [isPublic, setIsPublic]         = useState(true);
  const [handle, setHandle]             = useState("");

  function handleCreate() {
    if (!channelName.trim()) return;
    // TODO: wire up to real API
    alert(`Канал «${channelName}» создан (${isPublic ? "публичный" : "приватный"})`);
  }

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid var(--border-subtle)",
    color: "var(--text-primary)",
    outline: "none",
  };

  return (
    <div className="flex justify-center px-4 py-10 min-h-full">
      <div className="w-full max-w-lg">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            aria-label="Назад"
          >
            ←
          </Link>
          <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
            Новый канал
          </h1>
        </div>

        {/* ── Card ────────────────────────────────────────────────────────── */}
        <div
          className="glass rounded-2xl p-6 space-y-6"
          style={{
            background: "var(--glass-card)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
          }}
        >

          {/* ── Channel name ───────────────────────────────────────────────── */}
          <div>
            <label htmlFor="channel-name" className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}>
              Название канала <span style={{ color: "var(--color-cyan)" }}>*</span>
            </label>
            <input
              id="channel-name"
              type="text"
              value={channelName}
              maxLength={128}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder="Введите название..."
              className="w-full rounded-xl px-3 py-2.5 text-sm transition-colors"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
            />
          </div>

          {/* ── Description ────────────────────────────────────────────────── */}
          <div>
            <label htmlFor="channel-desc" className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}>
              Описание
            </label>
            <textarea
              id="channel-desc"
              value={description}
              maxLength={255}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="О чём этот канал..."
              className="w-full rounded-xl px-3 py-2.5 text-sm resize-none transition-colors"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
            />
            <p className="text-right text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {description.length}/255
            </p>
          </div>

          {/* ── Public / Private toggle ────────────────────────────────────── */}
          <div>
            <p className="text-xs mb-3 font-medium" style={{ color: "var(--text-secondary)" }}>
              Тип канала
            </p>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Тип канала">
              {[
                {
                  value: true,
                  label: "Публичный",
                  icon: "🌐",
                  desc: "Любой может найти и подписаться",
                },
                {
                  value: false,
                  label: "Приватный",
                  icon: "🔒",
                  desc: "Только по приглашению",
                },
              ].map((opt) => {
                const isSelected = isPublic === opt.value;
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => setIsPublic(opt.value)}
                    aria-pressed={isSelected}
                    className="flex flex-col items-start gap-1.5 p-4 rounded-xl text-left transition-all duration-150"
                    style={{
                      background: isSelected ? "rgba(0,212,255,0.1)" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${isSelected ? "rgba(0,212,255,0.5)" : "var(--border-subtle)"}`,
                      boxShadow: isSelected ? "0 0 12px rgba(0,212,255,0.2)" : "none",
                    }}
                  >
                    <span className="text-xl" aria-hidden="true">{opt.icon}</span>
                    <span className="text-sm font-semibold" style={{ color: isSelected ? "var(--color-cyan)" : "var(--text-primary)" }}>
                      {opt.label}
                    </span>
                    <span className="text-xs leading-snug" style={{ color: "var(--text-secondary)" }}>
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Username / handle (public only) ───────────────────────────── */}
          {isPublic && (
            <div>
              <label htmlFor="channel-handle" className="block text-xs mb-1.5 font-medium"
                style={{ color: "var(--text-secondary)" }}>
                Имя пользователя канала
              </label>
              <div className="relative">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-sm select-none"
                  style={{ color: "var(--text-secondary)" }}
                  aria-hidden="true"
                >
                  @
                </span>
                <input
                  id="channel-handle"
                  type="text"
                  value={handle}
                  maxLength={32}
                  onChange={(e) =>
                    setHandle(e.target.value.replace(/[^a-zA-Z0-9_]/g, "").toLowerCase())
                  }
                  placeholder="channel_handle"
                  className="w-full rounded-xl pl-7 pr-3 py-2.5 text-sm transition-colors"
                  style={inputStyle}
                  onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                  onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                />
              </div>
              <p className="text-xs mt-1.5 leading-snug" style={{ color: "var(--text-secondary)" }}>
                Публичная ссылка: <span style={{ color: "var(--color-cyan)" }}>
                  kosmogram.app/{handle || "channel_handle"}
                </span>
              </p>
            </div>
          )}

          {/* ── Create button ──────────────────────────────────────────────── */}
          <button
            type="button"
            onClick={handleCreate}
            disabled={!channelName.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150"
            style={{
              background: channelName.trim() ? "var(--color-cyan)" : "rgba(255,255,255,0.08)",
              color: channelName.trim() ? "#0a0a1a" : "var(--text-secondary)",
              boxShadow: channelName.trim() ? "0 0 16px rgba(0,212,255,0.45)" : "none",
              cursor: channelName.trim() ? "pointer" : "not-allowed",
            }}
          >
            Создать канал
          </button>
        </div>
      </div>
    </div>
  );
}
