"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect, useCallback } from "react";

// ─── Nav items ────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    href: "/",
    label: "Чаты",
    gold: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
        width={20} height={20} aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    href: "/profile",
    label: "Профиль",
    gold: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
        width={20} height={20} aria-hidden="true">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    href: "/lunes",
    label: "Луны",
    gold: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
        width={20} height={20} aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    ),
  },
  {
    href: "/premium",
    label: "Kosmo Star",
    gold: true,
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor"
        width={20} height={20} aria-hidden="true">
        <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
      </svg>
    ),
  },
  {
    href: "/settings",
    label: "Настройки",
    gold: false,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round"
        width={20} height={20} aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    ),
  },
] as const;

// ─── New chat dropdown items ──────────────────────────────────────────────────

const NEW_ITEMS = [
  { href: "/",             label: "Новый чат",    icon: "💬" },
  { href: "/groups/new",   label: "Новая группа", icon: "👥" },
  { href: "/channels/new", label: "Новый канал",  icon: "📢" },
] as const;

const MOCK_CHATS = [
  { id: "1", name: "Андромеда", lastMsg: "Увидимся на орбите 🚀", time: "14:32", unread: 3 },
  { id: "2", name: "Космическая станция", lastMsg: "Стыковка через 10 минут", time: "13:15", unread: 0 },
  { id: "3", name: "Нейтронная звезда", lastMsg: "Пульсация в норме ✓", time: "11:48", unread: 1 },
  { id: "4", name: "Туманность Ориона", lastMsg: "Новые снимки от Хаббла", time: "вчера", unread: 0 },
  { id: "5", name: "Марсианская база", lastMsg: "Кислород в норме", time: "вчера", unread: 7 },
];

// ─── Draft hook ───────────────────────────────────────────────────────────────

function useDrafts(chatIds: string[]) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const idsKey = chatIds.join(",");

  const refresh = useCallback(() => {
    const result: Record<string, string> = {};
    for (const id of chatIds) {
      const d = localStorage.getItem(`draft_${id}`);
      if (d) result[id] = d;
    }
    setDrafts(result);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey]);

  useEffect(() => {
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [refresh]);

  return drafts;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Sidebar() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [showNewMenu, setShowNewMenu] = useState(false);
  const newMenuRef = useRef<HTMLDivElement>(null);
  const drafts = useDrafts(MOCK_CHATS.map((c) => c.id));

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target as Node)) {
        setShowNewMenu(false);
      }
    }
    if (showNewMenu) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showNewMenu]);

  const filteredChats = MOCK_CHATS.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside
      className="glass flex flex-col h-full flex-shrink-0"
      style={{
        width: "var(--sidebar-width)",
        background: "var(--glass-sidebar)",
        borderRight: "1px solid var(--border-subtle)",
      }}
      aria-label="Боковая панель"
    >
      {/* ── Logo / brand ──────────────────────────────────────────────────── */}
      <div
        className="flex items-center gap-3 px-4 py-4"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        {/* Planet icon */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
          style={{
            background: "linear-gradient(135deg, #00d4ff, #7b5ea7)",
            boxShadow: "0 0 12px rgba(0, 212, 255, 0.4)",
          }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
            <circle cx="12" cy="12" r="5" />
            <path d="M2 12c0 0 4-6 10-6s10 6 10 6-4 6-10 6S2 12 2 12z" opacity="0.4" />
          </svg>
        </div>
        <span
          className="text-base font-semibold tracking-wide"
          style={{ color: "var(--color-cyan)", textShadow: "0 0 8px var(--color-cyan-glow)" }}
        >
          Kosmogram
        </span>
      </div>

      {/* ── Search ────────────────────────────────────────────────────────── */}
      <div className="px-3 py-3">
        <div className="relative">
          <svg
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
            strokeLinecap="round" strokeLinejoin="round"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
            style={{ color: "var(--text-secondary)" }}
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск"
            aria-label="Поиск чатов"
            className="w-full rounded-xl pl-9 pr-3 py-2 text-sm"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--border-subtle)";
            }}
          />
        </div>
      </div>

      {/* ── Messages header + "+" button ──────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-2 pb-1">
        <span className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--text-secondary)" }}>
          Сообщения
        </span>
        <div className="relative" ref={newMenuRef}>
          <button
            type="button"
            onClick={() => setShowNewMenu((v) => !v)}
            aria-label="Создать новый чат, группу или канал"
            aria-expanded={showNewMenu}
            aria-haspopup="menu"
            className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-150"
            style={{
              background: showNewMenu ? "rgba(0,212,255,0.2)" : "rgba(0,212,255,0.08)",
              border: "1px solid rgba(0,212,255,0.35)",
              color: "var(--color-cyan)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.2)"; }}
            onMouseLeave={(e) => {
              if (!showNewMenu) e.currentTarget.style.background = "rgba(0,212,255,0.08)";
            }}
          >
            +
          </button>

          {/* Dropdown */}
          {showNewMenu && (
            <div
              className="absolute right-0 top-8 z-50 rounded-xl overflow-hidden glass"
              style={{
                background: "rgba(8,10,30,0.97)",
                border: "1px solid var(--border-subtle)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.7)",
                minWidth: "160px",
              }}
              role="menu"
              aria-label="Создать"
            >
              {NEW_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setShowNewMenu(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors"
                  style={{ color: "var(--text-primary)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.08)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Chat list ─────────────────────────────────────────────────────── */}
      <nav
        className="flex-1 overflow-y-auto px-2 pb-2"
        aria-label="Список чатов"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
      >
        {filteredChats.length === 0 ? (
          <p className="text-center text-sm py-8" style={{ color: "var(--text-secondary)" }}>
            Ничего не найдено
          </p>
        ) : (
          filteredChats.map((chat) => (
            <Link
              key={chat.id}
              href={`/chat/${chat.id}`}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 transition-colors duration-150 group"
              style={{
                background: pathname === `/chat/${chat.id}`
                  ? "rgba(0,212,255,0.08)"
                  : "transparent",
              }}
              onMouseEnter={(e) => {
                if (pathname !== `/chat/${chat.id}`) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                }
              }}
              onMouseLeave={(e) => {
                if (pathname !== `/chat/${chat.id}`) {
                  e.currentTarget.style.background = "transparent";
                }
              }}
            >
              {/* Avatar placeholder */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-semibold"
                style={{
                  background: "linear-gradient(135deg, rgba(74,26,138,0.6), rgba(0,212,255,0.3))",
                  border: "1px solid rgba(100,120,255,0.2)",
                  color: "var(--text-primary)",
                }}
                aria-hidden="true"
              >
                {chat.name.charAt(0)}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-sm font-medium truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {chat.name}
                  </span>
                  <span
                    className="text-[11px] flex-shrink-0"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {chat.time}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 mt-0.5">
                  {drafts[chat.id] ? (
                    <span className="text-xs truncate flex items-center gap-1">
                      <span style={{ color: "#f87171", fontWeight: 600 }}>Черновик:</span>
                      <span style={{ color: "var(--text-secondary)" }}>{drafts[chat.id]}</span>
                    </span>
                  ) : (
                    <span
                      className="text-xs truncate"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {chat.lastMsg}
                    </span>
                  )}
                  {chat.unread > 0 && (
                    <span
                      className="flex-shrink-0 min-w-[18px] h-[18px] rounded-full flex items-center justify-center text-[10px] font-bold px-1"
                      style={{
                        background: "var(--color-cyan)",
                        color: "#0a0a1a",
                        boxShadow: "0 0 6px rgba(0,212,255,0.5)",
                      }}
                      aria-label={`${chat.unread} непрочитанных`}
                    >
                      {chat.unread}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))
        )}
      </nav>

      {/* ── Bottom nav ────────────────────────────────────────────────────── */}
      <nav
        className="flex items-center justify-around px-1 py-2"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
        aria-label="Основная навигация"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const isGold = item.gold;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className="flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-lg transition-all duration-150 min-w-0"
              style={{
                flex: "1 1 0",
                color: isActive
                  ? (isGold ? "#f5c518" : "var(--color-cyan)")
                  : "var(--text-secondary)",
                textShadow: isActive
                  ? isGold
                    ? "0 0 8px rgba(245,197,24,0.6)"
                    : "0 0 8px var(--color-cyan-glow)"
                  : "none",
                background: isActive
                  ? isGold
                    ? "rgba(245,197,24,0.08)"
                    : "rgba(0,212,255,0.08)"
                  : "transparent",
              }}
            >
              {/* Force fixed size on icon wrapper */}
              <span className="flex items-center justify-center w-5 h-5 flex-shrink-0">
                {item.icon}
              </span>
              <span
                className="font-medium truncate w-full text-center"
                style={{ fontSize: 10 }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
