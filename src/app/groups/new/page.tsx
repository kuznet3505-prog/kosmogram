"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

// ─── Mock users ───────────────────────────────────────────────────────────────

const MOCK_USERS = [
  { id: "u1", name: "Андромеда",        username: "andromeda_x",   initials: "А" },
  { id: "u2", name: "Нейтронная звезда", username: "neutron_star",  initials: "Н" },
  { id: "u3", name: "Марсианская база",  username: "mars_base_42",  initials: "М" },
  { id: "u4", name: "Туманность Ориона", username: "orion_nebula",  initials: "Т" },
  { id: "u5", name: "Космическая станция", username: "space_station", initials: "К" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NewGroupPage() {
  const [groupName, setGroupName]       = useState("");
  const [description, setDescription]  = useState("");
  const [avatarUrl, setAvatarUrl]       = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [selected, setSelected]        = useState<Set<string>>(new Set());
  const avatarRef = useRef<HTMLInputElement>(null);

  const filteredUsers = MOCK_USERS.filter(
    (u) =>
      u.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      u.username.toLowerCase().includes(memberSearch.toLowerCase())
  );

  function toggleMember(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setAvatarUrl(URL.createObjectURL(file));
    e.target.value = "";
  }

  function handleCreate() {
    if (!groupName.trim()) return;
    // TODO: wire up to real API
    alert(`Группа «${groupName}» создана с ${selected.size} участниками`);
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
            Новая группа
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

          {/* ── Avatar upload ──────────────────────────────────────────────── */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => avatarRef.current?.click()}
              className="relative w-20 h-20 rounded-full group overflow-hidden flex items-center justify-center transition-all"
              style={{
                background: "linear-gradient(135deg, rgba(74,26,138,0.6), rgba(0,212,255,0.3))",
                border: "2px solid rgba(0,212,255,0.35)",
                boxShadow: "0 0 16px rgba(0,212,255,0.2)",
              }}
              aria-label="Загрузить аватар группы"
            >
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Аватар группы" fill className="object-cover" unoptimized />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth={1.8}
                  strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8" aria-hidden="true">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-xs text-white font-medium">Сменить</span>
              </div>
            </button>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Нажмите, чтобы загрузить фото группы
            </p>
            <input
              ref={avatarRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              aria-hidden="true"
              onChange={handleAvatarChange}
            />
          </div>

          {/* ── Group name ─────────────────────────────────────────────────── */}
          <div>
            <label htmlFor="group-name" className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}>
              Название группы <span style={{ color: "var(--color-cyan)" }}>*</span>
            </label>
            <input
              id="group-name"
              type="text"
              value={groupName}
              maxLength={128}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Введите название..."
              className="w-full rounded-xl px-3 py-2.5 text-sm transition-colors"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
            />
            <p className="text-right text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {groupName.length}/128
            </p>
          </div>

          {/* ── Description ────────────────────────────────────────────────── */}
          <div>
            <label htmlFor="group-desc" className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}>
              Описание
            </label>
            <textarea
              id="group-desc"
              value={description}
              maxLength={255}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="О чём эта группа..."
              className="w-full rounded-xl px-3 py-2.5 text-sm resize-none transition-colors"
              style={inputStyle}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
            />
            <p className="text-right text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {description.length}/255
            </p>
          </div>

          {/* ── Member search ──────────────────────────────────────────────── */}
          <div>
            <label htmlFor="member-search" className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}>
              Добавить участников
            </label>
            <div className="relative">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                style={{ color: "var(--text-secondary)" }} aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                id="member-search"
                type="search"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Поиск пользователей..."
                className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm transition-colors"
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              />
            </div>

            {/* User list */}
            <div className="mt-2 space-y-1">
              {filteredUsers.map((user) => {
                const isChecked = selected.has(user.id);
                return (
                  <label
                    key={user.id}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors"
                    style={{
                      background: isChecked ? "rgba(0,212,255,0.08)" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${isChecked ? "rgba(0,212,255,0.3)" : "transparent"}`,
                    }}
                  >
                    {/* Avatar */}
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-semibold"
                      style={{
                        background: "linear-gradient(135deg, rgba(74,26,138,0.7), rgba(0,212,255,0.35))",
                        color: "var(--text-primary)",
                      }}
                      aria-hidden="true"
                    >
                      {user.initials}
                    </div>
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                        {user.name}
                      </p>
                      <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                        @{user.username}
                      </p>
                    </div>
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleMember(user.id)}
                      className="sr-only"
                      aria-label={`Выбрать ${user.name}`}
                    />
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                      style={{
                        background: isChecked ? "var(--color-cyan)" : "rgba(255,255,255,0.08)",
                        border: `1.5px solid ${isChecked ? "var(--color-cyan)" : "rgba(255,255,255,0.2)"}`,
                        boxShadow: isChecked ? "0 0 8px rgba(0,212,255,0.4)" : "none",
                      }}
                      aria-hidden="true"
                    >
                      {isChecked && (
                        <svg viewBox="0 0 12 12" fill="none" stroke="#0a0a1a" strokeWidth={2}
                          strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                          <path d="M2 6l3 3 5-5" />
                        </svg>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {selected.size > 0 && (
              <p className="text-xs mt-2" style={{ color: "var(--color-cyan)" }}>
                Выбрано: {selected.size} участник{selected.size === 1 ? "" : selected.size < 5 ? "а" : "ов"}
              </p>
            )}
          </div>

          {/* ── Create button ──────────────────────────────────────────────── */}
          <button
            type="button"
            onClick={handleCreate}
            disabled={!groupName.trim()}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150"
            style={{
              background: groupName.trim() ? "var(--color-cyan)" : "rgba(255,255,255,0.08)",
              color: groupName.trim() ? "#0a0a1a" : "var(--text-secondary)",
              boxShadow: groupName.trim() ? "0 0 16px rgba(0,212,255,0.45)" : "none",
              cursor: groupName.trim() ? "pointer" : "not-allowed",
            }}
          >
            Создать группу
          </button>
        </div>
      </div>
    </div>
  );
}
