"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// ─── Mock stories ─────────────────────────────────────────────────────────────

interface Story {
  id: string;
  author: string;
  avatar: string;
  time: string;
  background: string;
  content: string;
  emoji: string;
}

const MOCK_STORIES: Story[] = [
  {
    id: "1",
    author: "Андромеда",
    avatar: "А",
    time: "2 мин назад",
    background: "linear-gradient(135deg, #0d0d2b 0%, #4a1a8a 50%, #00d4ff 100%)",
    content: "Смотрите, какой закат на орбите! 🌅",
    emoji: "🌌",
  },
  {
    id: "2",
    author: "Нейтронная звезда",
    avatar: "Н",
    time: "15 мин назад",
    background: "linear-gradient(135deg, #1a0a3d 0%, #2d1b69 60%, #7b5ea7 100%)",
    content: "Пульсация сегодня особенно красивая ✨",
    emoji: "⭐",
  },
  {
    id: "3",
    author: "Марсианская база",
    avatar: "М",
    time: "1 час назад",
    background: "linear-gradient(135deg, #2d1b69 0%, #4a1a8a 40%, #00d4ff 100%)",
    content: "Закат на Марсе — это нечто особенное 🔴",
    emoji: "🚀",
  },
  {
    id: "4",
    author: "Плутон",
    avatar: "П",
    time: "3 часа назад",
    background: "linear-gradient(135deg, #0a0a1a 0%, #1a0a3d 50%, #2d1b69 100%)",
    content: "Привет с края Солнечной системы! 🌑",
    emoji: "🌙",
  },
  {
    id: "5",
    author: "Галактика M87",
    avatar: "Г",
    time: "5 часов назад",
    background: "linear-gradient(135deg, #0d0d2b 0%, #2d1b69 30%, #4a1a8a 70%, #00d4ff 100%)",
    content: "Чёрная дыра сегодня особенно активна 🌀",
    emoji: "🌀",
  },
];

// ─── Story circles row ────────────────────────────────────────────────────────

function StoryCircle({
  story,
  active,
  seen,
  onClick,
}: {
  story: Story;
  active: boolean;
  seen: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 flex-shrink-0 transition-transform duration-150"
      style={{ transform: active ? "scale(1.1)" : "scale(1)" }}
      aria-label={`История ${story.author}`}
      aria-pressed={active}
    >
      <div
        className="w-14 h-14 rounded-full p-0.5"
        style={{
          background: seen
            ? "rgba(255,255,255,0.1)"
            : active
            ? "linear-gradient(135deg, var(--color-cyan), #f5c518)"
            : "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
          boxShadow: active ? "0 0 16px rgba(0,212,255,0.6)" : seen ? "none" : "0 0 10px rgba(0,212,255,0.3)",
        }}
      >
        <div
          className="w-full h-full rounded-full flex items-center justify-center text-base font-bold"
          style={{
            background: story.background,
            border: "2px solid var(--color-space-base)",
            color: "white",
          }}
        >
          {story.avatar}
        </div>
      </div>
      <span
        className="text-[10px] truncate max-w-[56px] text-center"
        style={{ color: active ? "var(--color-cyan)" : "var(--text-secondary)" }}
      >
        {story.author}
      </span>
    </button>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function StoriesPage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState("");
  const [seenSet, setSeenSet] = useState<Set<string>>(new Set());

  const currentStory = MOCK_STORIES[currentIndex];
  const DURATION = 5000; // ms per story

  const goNext = useCallback(() => {
    if (currentIndex < MOCK_STORIES.length - 1) {
      setSeenSet((prev) => new Set([...prev, currentStory.id]));
      setCurrentIndex((i) => i + 1);
      setProgress(0);
    } else {
      router.push("/");
    }
  }, [currentIndex, currentStory.id, router]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setProgress(0);
    }
  }, [currentIndex]);

  // Auto-advance timer
  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          goNext();
          return 0;
        }
        return p + (100 / (DURATION / 100));
      });
    }, 100);
    return () => clearInterval(interval);
  }, [paused, goNext]);

  // Reset progress when story changes
  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  function handleAreaClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 2) {
      goPrev();
    } else {
      goNext();
    }
  }

  function handleReplySubmit(e: React.FormEvent) {
    e.preventDefault();
    setReply("");
  }

  return (
    <div className="flex flex-col h-full">
      {/* ── Stories row ─────────────────────────────────────────────────────── */}
      <div
        className="glass flex-shrink-0 px-4 py-3"
        style={{
          background: "rgba(8,10,30,0.90)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex gap-3 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {MOCK_STORIES.map((story, i) => (
            <StoryCircle
              key={story.id}
              story={story}
              active={i === currentIndex}
              seen={seenSet.has(story.id)}
              onClick={() => { setCurrentIndex(i); setProgress(0); }}
            />
          ))}
        </div>
      </div>

      {/* ── Story viewer ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Background */}
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{ background: currentStory.background }}
          aria-hidden="true"
        />

        {/* Overlay gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.6) 100%)",
          }}
          aria-hidden="true"
        />

        {/* Progress bars */}
        <div className="relative z-10 flex gap-1 px-4 pt-3" aria-hidden="true">
          {MOCK_STORIES.map((story, i) => (
            <div
              key={story.id}
              className="flex-1 h-0.5 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.25)" }}
            >
              <div
                className="h-full rounded-full transition-none"
                style={{
                  background: "white",
                  width: i < currentIndex ? "100%" : i === currentIndex ? `${progress}%` : "0%",
                  transition: i === currentIndex ? "width 0.1s linear" : "none",
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between px-4 pt-3 pb-2">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
              style={{
                background: currentStory.background,
                border: "2px solid rgba(255,255,255,0.4)",
                color: "white",
              }}
              aria-hidden="true"
            >
              {currentStory.avatar}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{currentStory.author}</p>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>{currentStory.time}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
            style={{ background: "rgba(0,0,0,0.3)", color: "white" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.5)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.3)"; }}
            aria-label="Закрыть"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Tap areas */}
        <div
          className="flex-1 flex cursor-pointer select-none"
          onClick={handleAreaClick}
          onMouseDown={() => setPaused(true)}
          onMouseUp={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          role="button"
          tabIndex={0}
          aria-label="Нажмите слева для предыдущей, справа для следующей истории"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") goPrev();
            if (e.key === "ArrowRight") goNext();
          }}
        >
          {/* Left tap zone */}
          <div className="w-1/3 h-full" />
          {/* Center content */}
          <div className="flex-1 flex flex-col items-center justify-center gap-4 pointer-events-none">
            <div
              className="text-8xl"
              style={{
                filter: "drop-shadow(0 0 20px rgba(255,255,255,0.3))",
                animation: "float 3s ease-in-out infinite",
              }}
              aria-hidden="true"
            >
              {currentStory.emoji}
            </div>
            <p
              className="text-center text-lg font-medium px-8 leading-relaxed"
              style={{
                color: "white",
                textShadow: "0 2px 8px rgba(0,0,0,0.5)",
              }}
            >
              {currentStory.content}
            </p>
          </div>
          {/* Right tap zone */}
          <div className="w-1/3 h-full" />
        </div>

        {/* Reply input */}
        <div className="relative z-10 px-4 pb-6">
          <form onSubmit={handleReplySubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={`Ответить ${currentStory.author}...`}
              className="flex-1 rounded-full px-4 py-2.5 text-sm"
              style={{
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "white",
                outline: "none",
                backdropFilter: "blur(8px)",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.6)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; }}
              aria-label="Ответить на историю"
            />
            {reply.trim() && (
              <button
                type="submit"
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{
                  background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                  boxShadow: "0 0 12px rgba(0,212,255,0.4)",
                }}
                aria-label="Отправить ответ"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            )}
          </form>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
}
