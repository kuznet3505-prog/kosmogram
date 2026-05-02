"use client";

import { useState } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Folder {
  id: string;
  icon: string;
  name: string;
  count: number;
  isDefault?: boolean;
}

// ─── Default folders ──────────────────────────────────────────────────────────

const DEFAULT_FOLDERS: Folder[] = [
  { id: "all",      icon: "💬", name: "Все чаты",     count: 24, isDefault: true },
  { id: "personal", icon: "👤", name: "Личные",        count: 8,  isDefault: true },
  { id: "groups",   icon: "👥", name: "Группы",        count: 5,  isDefault: true },
  { id: "channels", icon: "📢", name: "Каналы",        count: 7,  isDefault: true },
  { id: "unread",   icon: "🔵", name: "Непрочитанные", count: 4,  isDefault: true },
];

// ─── Drag handle icon ─────────────────────────────────────────────────────────

function DragHandle() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round"
      className="w-4 h-4 flex-shrink-0 cursor-grab active:cursor-grabbing"
      style={{ color: "var(--text-secondary)" }}
      aria-hidden="true">
      <circle cx="9" cy="6"  r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="9" cy="18" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="6"  r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FoldersPage() {
  const [folders, setFolders]         = useState<Folder[]>(DEFAULT_FOLDERS);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName]         = useState("");
  const [newIcon, setNewIcon]         = useState("📁");
  const [editingId, setEditingId]     = useState<string | null>(null);
  const [editName, setEditName]       = useState("");

  const ICON_OPTIONS = ["📁", "⭐", "🚀", "💼", "🎮", "📚", "🎵", "🔔", "❤️", "🌙"];

  function createFolder() {
    if (!newName.trim()) return;
    const folder: Folder = {
      id: `custom_${Date.now()}`,
      icon: newIcon,
      name: newName.trim(),
      count: 0,
    };
    setFolders((prev) => [...prev, folder]);
    setNewName("");
    setNewIcon("📁");
    setShowNewForm(false);
  }

  function deleteFolder(id: string) {
    setFolders((prev) => prev.filter((f) => f.id !== id));
  }

  function startEdit(folder: Folder) {
    setEditingId(folder.id);
    setEditName(folder.name);
  }

  function saveEdit(id: string) {
    if (!editName.trim()) return;
    setFolders((prev) =>
      prev.map((f) => (f.id === id ? { ...f, name: editName.trim() } : f))
    );
    setEditingId(null);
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
          <h1 className="text-lg font-semibold flex-1" style={{ color: "var(--text-primary)" }}>
            Папки чатов
          </h1>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150"
            style={{
              background: showNewForm ? "rgba(0,212,255,0.15)" : "rgba(0,212,255,0.08)",
              border: "1px solid rgba(0,212,255,0.4)",
              color: "var(--color-cyan)",
            }}
            aria-expanded={showNewForm}
          >
            <span aria-hidden="true">{showNewForm ? "✕" : "+"}</span>
            Создать папку
          </button>
        </div>

        {/* ── New folder form ──────────────────────────────────────────────── */}
        {showNewForm && (
          <div
            className="glass rounded-2xl p-5 mb-4 space-y-4"
            style={{
              background: "var(--glass-card)",
              border: "1px solid rgba(0,212,255,0.25)",
              boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
            }}
          >
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Новая папка
            </h2>

            {/* Icon picker */}
            <div>
              <p className="text-xs mb-2" style={{ color: "var(--text-secondary)" }}>Иконка</p>
              <div className="flex flex-wrap gap-2">
                {ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setNewIcon(icon)}
                    aria-pressed={newIcon === icon}
                    aria-label={`Иконка ${icon}`}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-lg transition-all"
                    style={{
                      background: newIcon === icon ? "rgba(0,212,255,0.15)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${newIcon === icon ? "rgba(0,212,255,0.5)" : "var(--border-subtle)"}`,
                    }}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            {/* Name input */}
            <div>
              <label htmlFor="new-folder-name" className="block text-xs mb-1.5"
                style={{ color: "var(--text-secondary)" }}>
                Название
              </label>
              <input
                id="new-folder-name"
                type="text"
                value={newName}
                maxLength={32}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Название папки..."
                className="w-full rounded-xl px-3 py-2.5 text-sm transition-colors"
                style={inputStyle}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                onKeyDown={(e) => { if (e.key === "Enter") createFolder(); }}
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { setShowNewForm(false); setNewName(""); }}
                className="flex-1 py-2 rounded-xl text-sm font-medium transition-colors"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={createFolder}
                disabled={!newName.trim()}
                className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: newName.trim() ? "var(--color-cyan)" : "rgba(255,255,255,0.08)",
                  color: newName.trim() ? "#0a0a1a" : "var(--text-secondary)",
                  boxShadow: newName.trim() ? "0 0 12px rgba(0,212,255,0.4)" : "none",
                  cursor: newName.trim() ? "pointer" : "not-allowed",
                }}
              >
                Создать
              </button>
            </div>
          </div>
        )}

        {/* ── Folder list ──────────────────────────────────────────────────── */}
        <div
          className="glass rounded-2xl overflow-hidden"
          style={{
            background: "var(--glass-card)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
          }}
        >
          {folders.length === 0 ? (
            <p className="text-center text-sm py-10" style={{ color: "var(--text-secondary)" }}>
              Нет папок. Создайте первую!
            </p>
          ) : (
            <ul role="list">
              {folders.map((folder, idx) => (
                <li
                  key={folder.id}
                  style={{
                    borderBottom: idx < folders.length - 1
                      ? "1px solid var(--border-subtle)"
                      : "none",
                  }}
                >
                  {editingId === folder.id ? (
                    /* ── Edit mode ── */
                    <div className="flex items-center gap-3 px-4 py-3">
                      <span className="text-xl flex-shrink-0" aria-hidden="true">{folder.icon}</span>
                      <input
                        type="text"
                        value={editName}
                        maxLength={32}
                        onChange={(e) => setEditName(e.target.value)}
                        className="flex-1 rounded-lg px-2 py-1 text-sm transition-colors"
                        style={inputStyle}
                        onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveEdit(folder.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        autoFocus
                        aria-label="Редактировать название папки"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(folder.id)}
                        className="px-3 py-1 rounded-lg text-xs font-semibold transition-all"
                        style={{
                          background: "var(--color-cyan)",
                          color: "#0a0a1a",
                          boxShadow: "0 0 8px rgba(0,212,255,0.4)",
                        }}
                      >
                        ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 rounded-lg text-xs transition-colors"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          color: "var(--text-secondary)",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    /* ── View mode ── */
                    <div className="flex items-center gap-3 px-4 py-3 group">
                      {/* Drag handle */}
                      <DragHandle />

                      {/* Icon */}
                      <span className="text-xl flex-shrink-0" aria-hidden="true">{folder.icon}</span>

                      {/* Name + count */}
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                          {folder.name}
                        </span>
                      </div>

                      {/* Chat count badge */}
                      <span
                        className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                        style={{
                          background: "rgba(0,212,255,0.1)",
                          border: "1px solid rgba(0,212,255,0.2)",
                          color: "var(--color-cyan)",
                        }}
                        aria-label={`${folder.count} чатов`}
                      >
                        {folder.count}
                      </span>

                      {/* Edit / Delete — visible on hover */}
                      {!folder.isDefault && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => startEdit(folder)}
                            aria-label={`Редактировать папку ${folder.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{
                              background: "rgba(0,212,255,0.08)",
                              color: "var(--color-cyan)",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.18)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.08)"; }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                              strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFolder(folder.id)}
                            aria-label={`Удалить папку ${folder.name}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{
                              background: "rgba(255,80,80,0.08)",
                              color: "rgba(255,100,100,0.8)",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,80,80,0.18)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,80,80,0.08)"; }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                              strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6M14 11v6" />
                              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                            </svg>
                          </button>
                        </div>
                      )}

                      {/* Default folders: show lock icon */}
                      {folder.isDefault && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                          strokeLinecap="round" strokeLinejoin="round"
                          className="w-3.5 h-3.5 flex-shrink-0 opacity-30" aria-hidden="true">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-center text-xs mt-4" style={{ color: "rgba(255,255,255,0.2)" }}>
          Стандартные папки нельзя удалить или переименовать
        </p>
      </div>
    </div>
  );
}
