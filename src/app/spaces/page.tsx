"use client";

import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Space {
  id: string;
  name: string;
  description: string;
  members: number;
  channels: number;
  isPublic: boolean;
  joined: boolean;
  gradient: string;
  emoji: string;
  recentPosts: Post[];
  channelList: string[];
}

interface Post {
  id: string;
  author: string;
  content: string;
  time: string;
  likes: number;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_SPACES: Space[] = [
  {
    id: "1",
    name: "Космические исследования",
    description: "Обсуждаем последние открытия в астрономии и космонавтике",
    members: 12_450,
    channels: 8,
    isPublic: true,
    joined: true,
    gradient: "linear-gradient(135deg, #0d0d2b, #4a1a8a, #00d4ff)",
    emoji: "🔭",
    recentPosts: [
      { id: "p1", author: "Астроном_42", content: "Новые снимки с телескопа Джеймс Уэбб просто невероятны! 🌌", time: "5 мин", likes: 234 },
      { id: "p2", author: "Космонавт_7", content: "Запуск миссии к Марсу перенесён на следующий квартал", time: "1 час", likes: 89 },
    ],
    channelList: ["#общее", "#новости", "#фото", "#обсуждения", "#вопросы"],
  },
  {
    id: "2",
    name: "Нейронные сети",
    description: "Всё об искусственном интеллекте и машинном обучении",
    members: 8_920,
    channels: 12,
    isPublic: true,
    joined: false,
    gradient: "linear-gradient(135deg, #1a0a3d, #2d1b69, #7b5ea7)",
    emoji: "🤖",
    recentPosts: [
      { id: "p3", author: "ML_Engineer", content: "Новая архитектура трансформеров показала SOTA на всех бенчмарках", time: "30 мин", likes: 456 },
    ],
    channelList: ["#общее", "#статьи", "#проекты", "#вакансии"],
  },
  {
    id: "3",
    name: "Квантовая физика",
    description: "Погружаемся в мир квантовой механики вместе",
    members: 5_670,
    channels: 6,
    isPublic: false,
    joined: true,
    gradient: "linear-gradient(135deg, #2d1b69, #4a1a8a, #00d4ff)",
    emoji: "⚛️",
    recentPosts: [
      { id: "p4", author: "Physicist_Pro", content: "Квантовая запутанность на расстоянии 1000 км — новый рекорд!", time: "2 часа", likes: 312 },
    ],
    channelList: ["#теория", "#эксперименты", "#статьи"],
  },
  {
    id: "4",
    name: "Марсианские поселенцы",
    description: "Готовимся к жизни на Красной планете",
    members: 3_210,
    channels: 5,
    isPublic: true,
    joined: false,
    gradient: "linear-gradient(135deg, #4a1a8a, #7b5ea7, #00d4ff)",
    emoji: "🔴",
    recentPosts: [
      { id: "p5", author: "Mars_Fan", content: "Новые данные о подземных водах на Марсе — это меняет всё!", time: "4 часа", likes: 178 },
    ],
    channelList: ["#новости", "#технологии", "#жизнь-на-марсе"],
  },
  {
    id: "5",
    name: "Тёмная материя",
    description: "Исследуем невидимую составляющую Вселенной",
    members: 2_890,
    channels: 4,
    isPublic: false,
    joined: false,
    gradient: "linear-gradient(135deg, #0a0a1a, #1a0a3d, #2d1b69)",
    emoji: "🌑",
    recentPosts: [],
    channelList: ["#теория", "#наблюдения"],
  },
  {
    id: "6",
    name: "Звёздные карты",
    description: "Навигация по ночному небу для любителей и профессионалов",
    members: 7_340,
    channels: 9,
    isPublic: true,
    joined: true,
    gradient: "linear-gradient(135deg, #0d0d2b, #2d1b69, #4a1a8a)",
    emoji: "🗺️",
    recentPosts: [
      { id: "p6", author: "StarMapper", content: "Обновил карту для северного полушария — добавил 200 новых объектов", time: "6 часов", likes: 521 },
    ],
    channelList: ["#карты", "#наблюдения", "#оборудование", "#новичкам"],
  },
];

// ─── Space card ───────────────────────────────────────────────────────────────

function SpaceCard({
  space,
  onJoin,
  onClick,
}: {
  space: Space;
  onJoin: (id: string) => void;
  onClick: (space: Space) => void;
}) {
  return (
    <div
      className="glass rounded-2xl overflow-hidden cursor-pointer transition-all duration-200"
      style={{
        background: "var(--glass-card)",
        border: "1px solid var(--border-subtle)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(0,212,255,0.25)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 32px rgba(0,0,0,0.4)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "var(--border-subtle)";
        (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        (e.currentTarget as HTMLElement).style.boxShadow = "none";
      }}
      onClick={() => onClick(space)}
      role="button"
      tabIndex={0}
      aria-label={`Space: ${space.name}`}
      onKeyDown={(e) => { if (e.key === "Enter") onClick(space); }}
    >
      {/* Cover */}
      <div
        className="h-24 flex items-center justify-center text-5xl relative"
        style={{ background: space.gradient }}
        aria-hidden="true"
      >
        {space.emoji}
        {/* Badge */}
        <span
          className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-semibold"
          style={{
            background: space.isPublic ? "rgba(0,212,255,0.2)" : "rgba(245,197,24,0.2)",
            color: space.isPublic ? "var(--color-cyan)" : "#f5c518",
            border: `1px solid ${space.isPublic ? "rgba(0,212,255,0.4)" : "rgba(245,197,24,0.4)"}`,
          }}
        >
          {space.isPublic ? "Публичный" : "Приватный"}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-sm font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
          {space.name}
        </h3>
        <p className="text-xs mb-3 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
          {space.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              {space.members.toLocaleString("ru-RU")}
            </span>
            <span className="text-xs flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3" aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {space.channels}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onJoin(space.id); }}
            className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-150"
            style={{
              background: space.joined ? "rgba(255,255,255,0.06)" : "rgba(0,212,255,0.12)",
              color: space.joined ? "var(--text-secondary)" : "var(--color-cyan)",
              border: space.joined ? "1px solid var(--border-subtle)" : "1px solid rgba(0,212,255,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = space.joined
                ? "rgba(255,60,60,0.08)"
                : "rgba(0,212,255,0.2)";
              e.currentTarget.style.color = space.joined ? "#ff6b6b" : "var(--color-cyan-bright)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = space.joined ? "rgba(255,255,255,0.06)" : "rgba(0,212,255,0.12)";
              e.currentTarget.style.color = space.joined ? "var(--text-secondary)" : "var(--color-cyan)";
            }}
            aria-label={space.joined ? `Покинуть ${space.name}` : `Вступить в ${space.name}`}
          >
            {space.joined ? "Покинуть" : "Вступить"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Space detail ─────────────────────────────────────────────────────────────

function SpaceDetail({ space, onClose, onJoin }: { space: Space; onClose: () => void; onJoin: (id: string) => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="glass flex-shrink-0 flex items-center gap-3 px-4 py-3"
        style={{
          background: "rgba(8,10,30,0.90)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
          style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
          aria-label="Назад"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
            {space.emoji} {space.name}
          </p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {space.members.toLocaleString("ru-RU")} участников
          </p>
        </div>
        <button
          type="button"
          onClick={() => onJoin(space.id)}
          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-150"
          style={{
            background: space.joined ? "rgba(255,255,255,0.06)" : "rgba(0,212,255,0.12)",
            color: space.joined ? "var(--text-secondary)" : "var(--color-cyan)",
            border: space.joined ? "1px solid var(--border-subtle)" : "1px solid rgba(0,212,255,0.3)",
          }}
        >
          {space.joined ? "Покинуть" : "Вступить"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}>

        {/* Cover */}
        <div
          className="h-32 rounded-2xl flex items-center justify-center text-6xl"
          style={{ background: space.gradient }}
          aria-hidden="true"
        >
          {space.emoji}
        </div>

        {/* Description */}
        <div
          className="glass rounded-xl p-4"
          style={{ background: "var(--glass-card)", border: "1px solid var(--border-subtle)" }}
        >
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {space.description}
          </p>
          <div className="flex gap-4 mt-3 pt-3" style={{ borderTop: "1px solid var(--border-subtle)" }}>
            <div className="text-center">
              <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {space.members.toLocaleString("ru-RU")}
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Участников</p>
            </div>
            <div className="text-center">
              <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {space.channels}
              </p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>Каналов</p>
            </div>
          </div>
        </div>

        {/* Channels */}
        <div
          className="glass rounded-xl overflow-hidden"
          style={{ background: "var(--glass-card)", border: "1px solid var(--border-subtle)" }}
        >
          <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--border-subtle)" }}>
            <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-cyan)" }}>
              Каналы
            </h3>
          </div>
          {space.channelList.map((ch) => (
            <button
              key={ch}
              type="button"
              className="w-full flex items-center gap-2 px-4 py-2.5 text-left transition-colors"
              style={{ borderBottom: "1px solid rgba(100,120,255,0.04)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 flex-shrink-0"
                style={{ color: "var(--text-secondary)" }} aria-hidden="true">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span className="text-sm" style={{ color: "var(--text-primary)" }}>{ch}</span>
            </button>
          ))}
        </div>

        {/* Activity feed */}
        {space.recentPosts.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider mb-3"
              style={{ color: "var(--color-cyan)" }}>
              Последние публикации
            </h3>
            <div className="space-y-3">
              {space.recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="glass rounded-xl p-4"
                  style={{ background: "var(--glass-card)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold" style={{ color: "var(--color-cyan)" }}>
                      {post.author}
                    </span>
                    <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{post.time}</span>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-primary)" }}>
                    {post.content}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <button
                      type="button"
                      className="flex items-center gap-1 text-xs transition-colors"
                      style={{ color: "var(--text-secondary)" }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = "#ff6b6b"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
                      aria-label={`${post.likes} лайков`}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                        strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                      {post.likes}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>(MOCK_SPACES);
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(null);
  const [search, setSearch] = useState("");

  function handleJoin(id: string) {
    setSpaces((prev) =>
      prev.map((s) => (s.id === id ? { ...s, joined: !s.joined } : s))
    );
    if (selectedSpace?.id === id) {
      setSelectedSpace((prev) => prev ? { ...prev, joined: !prev.joined } : null);
    }
  }

  const filteredSpaces = spaces.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedSpace) {
    const liveSpace = spaces.find((s) => s.id === selectedSpace.id) ?? selectedSpace;
    return (
      <SpaceDetail
        space={liveSpace}
        onClose={() => setSelectedSpace(null)}
        onJoin={handleJoin}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div
        className="glass flex-shrink-0 px-4 py-4"
        style={{
          background: "rgba(8,10,30,0.90)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
            Spaces
          </h1>
          <button
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(0,212,255,0.12)",
              color: "var(--color-cyan)",
              border: "1px solid rgba(0,212,255,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(0,212,255,0.2)";
              e.currentTarget.style.boxShadow = "0 0 12px rgba(0,212,255,0.3)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(0,212,255,0.12)";
              e.currentTarget.style.boxShadow = "none";
            }}
            aria-label="Создать Space"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Создать Space
          </button>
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
            placeholder="Поиск spaces..."
            aria-label="Поиск spaces"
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
      </div>

      {/* Grid */}
      <div
        className="flex-1 overflow-y-auto p-4"
        style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
      >
        {filteredSpaces.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-4xl mb-4" aria-hidden="true">🌌</p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Ничего не найдено</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredSpaces.map((space) => (
              <SpaceCard
                key={space.id}
                space={space}
                onJoin={handleJoin}
                onClick={setSelectedSpace}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
