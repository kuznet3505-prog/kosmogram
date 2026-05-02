"use client";

import { useState } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

type FilterTab = "all" | "unread" | "groups" | "channels";

interface Chat {
  id: string;
  name: string;
  lastMsg: string;
  time: string;
  unread: number;
  online: boolean;
  pinned?: boolean;
  type: "dm" | "group" | "channel";
  avatar: string;
  avatarColor: string;
}

interface Story {
  id: string;
  name: string;
  avatar: string;
  color: string;
  seen: boolean;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_CHATS: Chat[] = [
  {
    id: "1",
    name: "Андромеда",
    lastMsg: "Увидимся на орбите 🚀",
    time: "14:32",
    unread: 3,
    online: true,
    pinned: true,
    type: "dm",
    avatar: "А",
    avatarColor: "linear-gradient(135deg, #4a1a8a, #00d4ff)",
  },
  {
    id: "2",
    name: "Космическая станция",
    lastMsg: "Стыковка через 10 минут",
    time: "13:15",
    unread: 0,
    online: false,
    type: "group",
    avatar: "К",
    avatarColor: "linear-gradient(135deg, #2d1b69, #7b5ea7)",
  },
  {
    id: "3",
    name: "Нейтронная звезда",
    lastMsg: "Пульсация в норме ✓",
    time: "11:48",
    unread: 1,
    online: true,
    type: "dm",
    avatar: "Н",
    avatarColor: "linear-gradient(135deg, #1a0a3d, #00d4ff)",
  },
  {
    id: "4",
    name: "Туманность Ориона",
    lastMsg: "Новые снимки от Хаббла",
    time: "вчера",
    unread: 0,
    online: false,
    type: "channel",
    avatar: "Т",
    avatarColor: "linear-gradient(135deg, #0d0d2b, #4a1a8a)",
  },
  {
    id: "5",
    name: "Марсианская база",
    lastMsg: "Кислород в норме",
    time: "вчера",
    unread: 7,
    online: true,
    type: "group",
    avatar: "М",
    avatarColor: "linear-gradient(135deg, #7b5ea7, #00d4ff)",
  },
  {
    id: "6",
    name: "Галактика M87",
    lastMsg: "Чёрная дыра активна 🌀",
    time: "вчера",
    unread: 0,
    online: false,
    type: "channel",
    avatar: "Г",
    avatarColor: "linear-gradient(135deg, #2d1b69, #1a0a3d)",
  },
  {
    id: "7",
    name: "Плутон",
    lastMsg: "Привет с края системы!",
    time: "пн",
    unread: 2,
    online: false,
    type: "dm",
    avatar: "П",
    avatarColor: "linear-gradient(135deg, #4a1a8a, #2d1b69)",
  },
  {
    id: "8",
    name: "Астероидный пояс",
    lastMsg: "Осторожно, метеориты!",
    time: "пн",
    unread: 0,
    online: true,
    type: "group",
    avatar: "А",
    avatarColor: "linear-gradient(135deg, #00d4ff, #7b5ea7)",
  },
  {
    id: "9",
    name: "Вояджер-1",
    lastMsg: "Сигнал принят",
    time: "вс",
    unread: 0,
    online: false,
    type: "dm",
    avatar: "В",
    avatarColor: "linear-gradient(135deg, #1a0a3d, #7b5ea7)",
  },
  {
    id: "10",
    name: "Космические новости",
    lastMsg: "Запуск ракеты перенесён",
    time: "сб",
    unread: 12,
    online: false,
    type: "channel",
    avatar: "К",
    avatarColor: "linear-gradient(135deg, #2d1b69, #00d4ff)",
  },
];

const MOCK_STORIES: Story[] = [
  { id: "my", name: "Моя история", avatar: "Я", color: "linear-gradient(135deg, #00d4ff, #7b5ea7)", seen: false },
  { id: "s1", name: "Андромеда", avatar: "А", color: "linear-gradient(135deg, #4a1a8a, #00d4ff)", seen: false },
  { id: "s2", name: "Нейтрон", avatar: "Н", color: "linear-gradient(135deg, #1a0a3d, #00d4ff)", seen: true },
  { id: "s3", name: "Марс", avatar: "М", color: "linear-gradient(135deg, #7b5ea7, #00d4ff)", seen: false },
  { id: "s4", name: "Плутон", avatar: "П", color: "linear-gradient(135deg, #4a1a8a, #2d1b69)", seen: true },
];

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "all", label: "Все" },
  { id: "unread", label: "Непрочитанные" },
  { id: "groups", label: "Группы" },
  { id: "channels", label: "Каналы" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [seenStories, setSeenStories] = useState<Set<string>>(new Set());

  const filteredChats = MOCK_CHATS.filter((chat) => {
    const matchesSearch = chat.name.toLowerCase().includes(search.toLowerCase()) ||
      chat.lastMsg.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "unread") return chat.unread > 0;
    if (filter === "groups") return chat.type === "group";
    if (filter === "channels") return chat.type === "channel";
    return true;
  });

  const pinnedChats = filteredChats.filter((c) => c.pinned);
  const regularChats = filteredChats.filter((c) => !c.pinned);

  return (
    <div className="flex flex-col h-full">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div
        className="glass flex-shrink-0 px-4 pt-4 pb-2"
        style={{
          background: "rgba(8,10,30,0.90)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
            Сообщения
          </h1>
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)" }}
            aria-label="Новый чат"
            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-cyan)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-3">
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
            placeholder="Поиск чатов..."
            aria-label="Поиск чатов"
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

        {/* Filter tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
              style={{
                background: filter === tab.id ? "rgba(0,212,255,0.12)" : "rgba(255,255,255,0.04)",
                color: filter === tab.id ? "var(--color-cyan)" : "var(--text-secondary)",
                border: filter === tab.id ? "1px solid rgba(0,212,255,0.3)" : "1px solid transparent",
              }}
              aria-pressed={filter === tab.id}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Stories row ─────────────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-4 py-3 overflow-x-auto"
        style={{
          borderBottom: "1px solid var(--border-subtle)",
          scrollbarWidth: "none",
        }}
      >
        <div className="flex gap-3">
          {MOCK_STORIES.map((story) => {
            const isSeen = seenStories.has(story.id) || story.seen;
            return (
              <Link
                key={story.id}
                href="/stories"
                onClick={() => setSeenStories((prev) => new Set([...prev, story.id]))}
                className="flex flex-col items-center gap-1.5 flex-shrink-0"
                aria-label={`История: ${story.name}`}
              >
                <div
                  className="relative w-14 h-14 rounded-full p-0.5"
                  style={{
                    background: isSeen
                      ? "rgba(255,255,255,0.1)"
                      : "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                    boxShadow: isSeen ? "none" : "0 0 12px rgba(0,212,255,0.35)",
                  }}
                >
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center text-base font-semibold"
                    style={{
                      background: story.color,
                      border: "2px solid var(--color-space-base)",
                      color: "white",
                    }}
                  >
                    {story.id === "my" ? (
                      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
                        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    ) : story.avatar}
                  </div>
                </div>
                <span className="text-[10px] truncate max-w-[56px] text-center"
                  style={{ color: isSeen ? "var(--text-secondary)" : "var(--text-primary)" }}>
                  {story.id === "my" ? "Добавить" : story.name}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* ── Chat list ───────────────────────────────────────────────────────── */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
        aria-label="Список чатов"
      >
        {filteredChats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-20">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-subtle)" }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8"
                style={{ color: "var(--text-secondary)" }}>
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
              {filter === "unread" ? "Нет непрочитанных сообщений" : "Ничего не найдено"}
            </p>
          </div>
        ) : (
          <div className="py-2">
            {/* Pinned chats */}
            {pinnedChats.length > 0 && (
              <>
                <p className="px-4 py-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-secondary)" }}>
                  Закреплённые
                </p>
                {pinnedChats.map((chat) => (
                  <ChatRow key={chat.id} chat={chat} />
                ))}
                {regularChats.length > 0 && (
                  <div className="mx-4 my-1 h-px" style={{ background: "var(--border-subtle)" }} />
                )}
              </>
            )}

            {/* Regular chats */}
            {regularChats.map((chat) => (
              <ChatRow key={chat.id} chat={chat} />
            ))}
          </div>
        )}
      </div>

      {/* ── Floating new chat button ─────────────────────────────────────────── */}
      <div className="absolute bottom-6 right-6 z-10">
        <button
          type="button"
          className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200"
          style={{
            background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
            boxShadow: "0 0 24px rgba(0,212,255,0.5)",
          }}
          aria-label="Новый чат"
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.08)";
            e.currentTarget.style.boxShadow = "0 0 32px rgba(0,212,255,0.7)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 0 24px rgba(0,212,255,0.5)";
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5}
            strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6" aria-hidden="true">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── Chat row ─────────────────────────────────────────────────────────────────

function ChatRow({ chat }: { chat: Chat }) {
  return (
    <Link
      href={`/chat/${chat.id}`}
      className="flex items-center gap-3 px-4 py-3 transition-colors duration-150"
      style={{ borderBottom: "1px solid rgba(100,120,255,0.04)" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold"
          style={{
            background: chat.avatarColor,
            border: "1px solid rgba(100,120,255,0.2)",
            color: "white",
          }}
          aria-hidden="true"
        >
          {chat.avatar}
        </div>
        {chat.online && (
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

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {chat.pinned && (
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 flex-shrink-0"
                style={{ color: "var(--color-cyan)" }} aria-label="Закреплён">
                <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z"/>
              </svg>
            )}
            {chat.type === "channel" && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 flex-shrink-0"
                style={{ color: "var(--text-secondary)" }} aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.72 16z" />
              </svg>
            )}
            {chat.type === "group" && (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 flex-shrink-0"
                style={{ color: "var(--text-secondary)" }} aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            )}
            <span className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
              {chat.name}
            </span>
          </div>
          <span className="text-[11px] flex-shrink-0" style={{ color: "var(--text-secondary)" }}>
            {chat.time}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          <span className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
            {chat.lastMsg}
          </span>
          {chat.unread > 0 && (
            <span
              className="flex-shrink-0 min-w-[20px] h-5 rounded-full flex items-center justify-center text-[10px] font-bold px-1.5"
              style={{
                background: "var(--color-cyan)",
                color: "#0a0a1a",
                boxShadow: "0 0 8px rgba(0,212,255,0.5)",
              }}
              aria-label={`${chat.unread} непрочитанных`}
            >
              {chat.unread > 99 ? "99+" : chat.unread}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
