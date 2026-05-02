"use client";

import { useState } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Contact {
  id: string;
  name: string;
  username: string;
  letter: string;
  avatarColor: string;
  online: boolean;
  lastSeen?: string;
}

// ─── Mock contacts ────────────────────────────────────────────────────────────

const MOCK_CONTACTS: Contact[] = [
  { id: "1",  name: "Андромеда Светлова",  username: "@andromeda",   letter: "А", avatarColor: "linear-gradient(135deg,#4a1a8a,#00d4ff)", online: true },
  { id: "2",  name: "Борис Космонавт",     username: "@boris_space", letter: "Б", avatarColor: "linear-gradient(135deg,#2d1b69,#7b5ea7)", online: false, lastSeen: "1 час назад" },
  { id: "3",  name: "Вега Орбитальная",    username: "@vega_orbit",  letter: "В", avatarColor: "linear-gradient(135deg,#1a0a3d,#00d4ff)", online: true },
  { id: "4",  name: "Галактика Иванова",   username: "@galaxy_iv",   letter: "Г", avatarColor: "linear-gradient(135deg,#0d0d2b,#4a1a8a)", online: false, lastSeen: "вчера" },
  { id: "5",  name: "Денеб Звёздный",      username: "@deneb_star",  letter: "Д", avatarColor: "linear-gradient(135deg,#7b5ea7,#00d4ff)", online: true },
  { id: "6",  name: "Елена Небесная",      username: "@elena_sky",   letter: "Е", avatarColor: "linear-gradient(135deg,#4a1a8a,#2d1b69)", online: false, lastSeen: "3 часа назад" },
  { id: "7",  name: "Зенит Космический",   username: "@zenith_k",    letter: "З", avatarColor: "linear-gradient(135deg,#00d4ff,#7b5ea7)", online: true },
  { id: "8",  name: "Ирина Плеяды",        username: "@irina_plei",  letter: "И", avatarColor: "linear-gradient(135deg,#2d1b69,#00d4ff)", online: false, lastSeen: "2 дня назад" },
  { id: "9",  name: "Кассиопея Лунная",    username: "@cassiopeia",  letter: "К", avatarColor: "linear-gradient(135deg,#1a0a3d,#7b5ea7)", online: true },
  { id: "10", name: "Лира Звёздная",       username: "@lyra_star",   letter: "Л", avatarColor: "linear-gradient(135deg,#4a1a8a,#00d4ff)", online: false, lastSeen: "5 минут назад" },
  { id: "11", name: "Марс Красный",        username: "@mars_red",    letter: "М", avatarColor: "linear-gradient(135deg,#7b5ea7,#4a1a8a)", online: true },
  { id: "12", name: "Нептун Глубокий",     username: "@neptune_d",   letter: "Н", avatarColor: "linear-gradient(135deg,#0d0d2b,#00d4ff)", online: false, lastSeen: "неделю назад" },
  { id: "13", name: "Орион Охотник",       username: "@orion_hunt",  letter: "О", avatarColor: "linear-gradient(135deg,#2d1b69,#4a1a8a)", online: true },
  { id: "14", name: "Плутон Далёкий",      username: "@pluto_far",   letter: "П", avatarColor: "linear-gradient(135deg,#1a0a3d,#2d1b69)", online: false, lastSeen: "вчера" },
  { id: "15", name: "Сириус Яркий",        username: "@sirius_b",    letter: "С", avatarColor: "linear-gradient(135deg,#00d4ff,#4a1a8a)", online: true },
];

// ─── Group contacts alphabetically ───────────────────────────────────────────

function groupByLetter(contacts: Contact[]): Map<string, Contact[]> {
  const map = new Map<string, Contact[]>();
  for (const c of contacts) {
    const letter = c.name.charAt(0).toUpperCase();
    if (!map.has(letter)) map.set(letter, []);
    map.get(letter)!.push(c);
  }
  return new Map([...map.entries()].sort(([a], [b]) => a.localeCompare(b, "ru")));
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ContactsPage() {
  const [search, setSearch] = useState("");
  const [findQuery, setFindQuery] = useState("");
  const [findResult, setFindResult] = useState<Contact | null | "not_found">(null);
  const [copied, setCopied] = useState(false);

  const filtered = MOCK_CONTACTS.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.username.toLowerCase().includes(search.toLowerCase())
  );

  const grouped = groupByLetter(filtered);

  function handleFind() {
    const q = findQuery.trim().toLowerCase().replace(/^@/, "");
    if (!q) return;
    const found = MOCK_CONTACTS.find(
      (c) =>
        c.username.toLowerCase().replace(/^@/, "") === q ||
        c.name.toLowerCase().includes(q)
    );
    setFindResult(found ?? "not_found");
  }

  function handleInvite() {
    const link = "https://kosmogram.app/invite/my-link";
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header
        className="glass flex-shrink-0 px-4 pt-4 pb-3"
        style={{
          background: "var(--glass-card)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
            Контакты
          </h1>
          <span
            className="text-xs px-2 py-1 rounded-full"
            style={{
              background: "rgba(0,212,255,0.1)",
              border: "1px solid rgba(0,212,255,0.2)",
              color: "var(--color-cyan)",
            }}
          >
            {MOCK_CONTACTS.length} контактов
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          <svg
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
            strokeLinecap="round" strokeLinejoin="round"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: "var(--text-secondary)" }}
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск контактов..."
            aria-label="Поиск контактов"
            className="w-full rounded-xl pl-9 pr-3 py-2.5 text-sm"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
          />
        </div>
      </header>

      {/* ── Scrollable content ──────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
      >

        {/* ── Contact list ──────────────────────────────────────────────────── */}
        <div className="px-3 py-3">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mb-3"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-subtle)" }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                  strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7"
                  style={{ color: "var(--text-secondary)" }}>
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Контакты не найдены</p>
            </div>
          ) : (
            Array.from(grouped.entries()).map(([letter, contacts]) => (
              <div key={letter}>
                {/* Letter divider */}
                <div
                  className="px-2 py-1.5 mb-1"
                  style={{ color: "var(--color-cyan)", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em" }}
                >
                  {letter}
                </div>

                {/* Contacts in this group */}
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="glass flex items-center gap-3 px-3 py-3 rounded-xl mb-1.5"
                    style={{
                      background: "var(--glass-card)",
                      border: "1px solid var(--border-subtle)",
                      backdropFilter: "blur(12px)",
                    }}
                  >
                    {/* Avatar */}
                    <div className="relative flex-shrink-0">
                      <div
                        className="w-11 h-11 rounded-full flex items-center justify-center text-base font-semibold"
                        style={{
                          background: contact.avatarColor,
                          border: "1px solid rgba(100,120,255,0.2)",
                          color: "white",
                        }}
                        aria-hidden="true"
                      >
                        {contact.letter}
                      </div>
                      {contact.online && (
                        <div
                          className="absolute bottom-0 right-0 w-3 h-3 rounded-full"
                          style={{
                            background: "#22c55e",
                            border: "2px solid var(--color-space-base)",
                            boxShadow: "0 0 6px rgba(34,197,94,0.6)",
                          }}
                          aria-label="В сети"
                        />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                        {contact.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs truncate" style={{ color: "var(--color-cyan)", opacity: 0.8 }}>
                          {contact.username}
                        </span>
                        <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                          {contact.online ? "В сети" : contact.lastSeen ?? ""}
                        </span>
                      </div>
                    </div>

                    {/* Write button */}
                    <Link
                      href={`/chat/${contact.id}`}
                      className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                      style={{
                        background: "rgba(0,212,255,0.1)",
                        border: "1px solid rgba(0,212,255,0.25)",
                        color: "var(--color-cyan)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "rgba(0,212,255,0.18)";
                        e.currentTarget.style.boxShadow = "0 0 12px rgba(0,212,255,0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "rgba(0,212,255,0.1)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                      aria-label={`Написать ${contact.name}`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                      </svg>
                      Написать
                    </Link>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        {/* ── Find people ───────────────────────────────────────────────────── */}
        <div className="px-3 pb-3">
          <div
            className="glass rounded-xl p-4"
            style={{
              background: "var(--glass-card)",
              border: "1px solid var(--border-subtle)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.2)" }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"
                  style={{ color: "var(--color-cyan)" }}>
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
              </div>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Найти людей
              </h2>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={findQuery}
                onChange={(e) => { setFindQuery(e.target.value); setFindResult(null); }}
                onKeyDown={(e) => { if (e.key === "Enter") handleFind(); }}
                placeholder="@username или имя"
                aria-label="Поиск по имени пользователя"
                className="flex-1 rounded-xl px-3 py-2 text-sm"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              />
              <button
                type="button"
                onClick={handleFind}
                className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                  color: "white",
                  boxShadow: "0 0 12px rgba(0,212,255,0.3)",
                }}
                aria-label="Найти пользователя"
              >
                Найти
              </button>
            </div>

            {/* Find result */}
            {findResult === "not_found" && (
              <p className="mt-3 text-xs text-center" style={{ color: "var(--text-secondary)" }}>
                Пользователь не найден
              </p>
            )}
            {findResult && findResult !== "not_found" && (
              <div
                className="mt-3 flex items-center gap-3 p-3 rounded-xl"
                style={{ background: "rgba(0,212,255,0.06)", border: "1px solid rgba(0,212,255,0.15)" }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  style={{ background: findResult.avatarColor, color: "white" }}
                  aria-hidden="true"
                >
                  {findResult.letter}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {findResult.name}
                  </p>
                  <p className="text-xs" style={{ color: "var(--color-cyan)", opacity: 0.8 }}>
                    {findResult.username}
                  </p>
                </div>
                <Link
                  href={`/chat/${findResult.id}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium"
                  style={{
                    background: "rgba(0,212,255,0.12)",
                    border: "1px solid rgba(0,212,255,0.3)",
                    color: "var(--color-cyan)",
                  }}
                >
                  Написать
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* ── Invite friends ────────────────────────────────────────────────── */}
        <div className="px-3 pb-6">
          <div
            className="glass rounded-xl p-4"
            style={{
              background: "var(--glass-card)",
              border: "1px solid var(--border-subtle)",
              backdropFilter: "blur(12px)",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(123,94,167,0.2))",
                  border: "1px solid rgba(0,212,255,0.2)",
                }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"
                  style={{ color: "var(--color-cyan)" }}>
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  Пригласить друзей
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  Поделитесь ссылкой на Kosmogram
                </p>
              </div>
              <button
                type="button"
                onClick={handleInvite}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                style={{
                  background: copied
                    ? "rgba(34,197,94,0.15)"
                    : "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(123,94,167,0.15))",
                  border: copied
                    ? "1px solid rgba(34,197,94,0.4)"
                    : "1px solid rgba(0,212,255,0.3)",
                  color: copied ? "#22c55e" : "var(--color-cyan)",
                  boxShadow: copied ? "0 0 12px rgba(34,197,94,0.2)" : "0 0 12px rgba(0,212,255,0.15)",
                }}
                aria-label="Скопировать ссылку-приглашение"
              >
                {copied ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                      strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Скопировано
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                      strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    Поделиться
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
