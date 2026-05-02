"use client";

import { useState, useRef } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { BannerUpload } from "@/components/BannerUpload";
import { validateImageFile } from "@/lib/moderation";
import { showModerationToast } from "@/components/ModerationToast";

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_CHANNELS: Record<string, {
  name: string;
  description: string;
  subscribers: number;
  isAdmin: boolean;
  gradient: string;
  emoji: string;
  verified: boolean;
}> = {
  "1": {
    name: "Туманность Ориона",
    description: "Официальный канал о космических открытиях. Новые снимки, исследования и новости астрономии каждый день.",
    subscribers: 48_320,
    isAdmin: true,
    gradient: "linear-gradient(135deg, #0a0a1a 0%, #2d1b69 40%, #4a1a8a 100%)",
    emoji: "🌌",
    verified: true,
  },
  "2": {
    name: "Космические новости",
    description: "Последние новости о запусках ракет, миссиях и открытиях.",
    subscribers: 12_750,
    isAdmin: false,
    gradient: "linear-gradient(135deg, #0d0d2b 0%, #1a0a3d 60%, #7b5ea7 100%)",
    emoji: "📡",
    verified: false,
  },
};

const MOCK_POSTS = [
  {
    id: "1",
    text: "🔭 Телескоп Джеймс Уэбб сделал новые снимки туманности Орла. Детализация просто невероятная — видны отдельные звёздные системы на расстоянии 6500 световых лет!",
    time: "14:30",
    views: 12_450,
    reactions: [{ emoji: "🔥", count: 234 }, { emoji: "😮", count: 89 }, { emoji: "❤️", count: 156 }],
  },
  {
    id: "2",
    text: "🚀 SpaceX успешно запустила очередную партию спутников Starlink. Всего на орбите теперь более 5000 аппаратов.",
    time: "11:15",
    views: 8_920,
    reactions: [{ emoji: "👍", count: 445 }, { emoji: "🚀", count: 312 }],
  },
  {
    id: "3",
    text: "🌙 NASA объявила о новых планах по возвращению на Луну в рамках программы Artemis. Первый пилотируемый полёт запланирован на 2026 год.",
    time: "вчера",
    views: 24_100,
    reactions: [{ emoji: "⭐", count: 891 }, { emoji: "🌙", count: 567 }, { emoji: "🔥", count: 234 }],
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ChannelPage() {
  const params = useParams();
  const id = (params?.id as string) ?? "1";
  const channel = MOCK_CHANNELS[id] ?? MOCK_CHANNELS["1"];

  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(true);
  const [posts, setPosts] = useState(MOCK_POSTS);
  const [newPost, setNewPost] = useState("");
  const [userReactions, setUserReactions] = useState<Record<string, string>>({});
  const avatarInputRef = useRef<HTMLInputElement>(null);

  function handleAvatarChange(file: File) {
    const result = validateImageFile(file);
    if (!result.ok) { showModerationToast(result.reason, "error"); return; }
    setAvatarUrl(URL.createObjectURL(file));
  }

  function handleReact(postId: string, emoji: string) {
    setUserReactions((prev) => ({
      ...prev,
      [postId]: prev[postId] === emoji ? "" : emoji,
    }));
  }

  function publishPost() {
    if (!newPost.trim()) return;
    setPosts((prev) => [{
      id: Date.now().toString(),
      text: newPost.trim(),
      time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      views: 0,
      reactions: [],
    }, ...prev]);
    setNewPost("");
    showModerationToast("Пост опубликован", "success");
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto"
      style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}>

      {/* ── Banner ──────────────────────────────────────────────────────────── */}
      <BannerUpload
        bannerUrl={bannerUrl}
        onBannerChange={setBannerUrl}
        editable={channel.isAdmin}
        height={180}
        defaultGradient={channel.gradient}
      />

      {/* ── Channel header ──────────────────────────────────────────────────── */}
      <div
        className="glass flex-shrink-0 px-4 pb-5 -mt-12 relative z-10"
        style={{
          background: "rgba(8,10,30,0.92)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-end gap-4">
          {/* Channel avatar */}
          <div
            className="relative group/av flex-shrink-0 cursor-pointer"
            onClick={() => channel.isAdmin && avatarInputRef.current?.click()}
          >
            <div
              className="w-24 h-24 rounded-2xl flex items-center justify-center text-4xl overflow-hidden"
              style={{
                background: channel.gradient,
                border: "3px solid rgba(8,10,30,0.92)",
                boxShadow: "0 0 20px rgba(0,212,255,0.25)",
              }}
              aria-label={`Аватар канала ${channel.name}`}
            >
              {avatarUrl ? (
                <Image src={avatarUrl} alt="Аватар" fill className="object-cover" unoptimized />
              ) : (
                <span aria-hidden="true">{channel.emoji}</span>
              )}
            </div>
            {channel.isAdmin && (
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
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold truncate" style={{ color: "var(--text-primary)" }}>
                {channel.name}
              </h1>
              {channel.verified && (
                <svg viewBox="0 0 24 24" fill="var(--color-cyan)" className="w-5 h-5 flex-shrink-0"
                  aria-label="Верифицированный канал">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                </svg>
              )}
            </div>
            <p className="text-sm mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {channel.subscribers.toLocaleString("ru-RU")} подписчиков
            </p>
          </div>

          {/* Subscribe button */}
          <button
            type="button"
            onClick={() => setSubscribed((v) => !v)}
            className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 flex-shrink-0 mb-1"
            style={
              subscribed
                ? {
                    color: "var(--text-secondary)",
                    border: "1px solid var(--border-subtle)",
                  }
                : {
                    background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                    color: "#0a0a1a",
                    boxShadow: "0 0 12px rgba(0,212,255,0.4)",
                  }
            }
            onMouseEnter={(e) => {
              if (subscribed) e.currentTarget.style.borderColor = "rgba(255,100,100,0.4)";
            }}
            onMouseLeave={(e) => {
              if (subscribed) e.currentTarget.style.borderColor = "var(--border-subtle)";
            }}
            aria-pressed={subscribed}
          >
            {subscribed ? "Отписаться" : "Подписаться"}
          </button>
        </div>

        {/* Description */}
        {channel.description && (
          <p className="text-sm mt-3 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {channel.description}
          </p>
        )}
      </div>

      {/* ── Admin: new post ──────────────────────────────────────────────────── */}
      {channel.isAdmin && (
        <div
          className="px-4 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Написать пост..."
            rows={3}
            className="w-full rounded-xl px-4 py-3 text-sm resize-none"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)"; }}
            onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
            aria-label="Новый пост"
          />
          <div className="flex justify-end mt-2">
            <button
              type="button"
              onClick={publishPost}
              disabled={!newPost.trim()}
              className="px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{
                background: newPost.trim()
                  ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
                  : "rgba(255,255,255,0.06)",
                color: newPost.trim() ? "#0a0a1a" : "var(--text-secondary)",
                boxShadow: newPost.trim() ? "0 0 12px rgba(0,212,255,0.4)" : "none",
              }}
            >
              Опубликовать
            </button>
          </div>
        </div>
      )}

      {/* ── Posts ───────────────────────────────────────────────────────────── */}
      <div className="flex-1 px-4 py-4 space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className="glass rounded-2xl overflow-hidden"
            style={{
              background: "var(--glass-card)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {/* Post header */}
            <div className="flex items-center gap-3 px-4 pt-4 pb-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                style={{ background: channel.gradient }}
                aria-hidden="true"
              >
                {channel.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {channel.name}
                </p>
              </div>
              <span className="text-xs flex-shrink-0" style={{ color: "var(--text-secondary)" }}>
                {post.time}
              </span>
            </div>

            {/* Post text */}
            <p className="px-4 pb-3 text-sm leading-relaxed" style={{ color: "var(--text-primary)" }}>
              {post.text}
            </p>

            {/* Footer: views + reactions */}
            <div
              className="flex items-center justify-between px-4 py-2.5"
              style={{ borderTop: "1px solid var(--border-subtle)" }}
            >
              {/* Views */}
              <div className="flex items-center gap-1" style={{ color: "var(--text-secondary)" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                  strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span className="text-xs">{post.views.toLocaleString("ru-RU")}</span>
              </div>

              {/* Reactions */}
              <div className="flex items-center gap-1.5">
                {post.reactions.map((r) => (
                  <button
                    key={r.emoji}
                    type="button"
                    onClick={() => handleReact(post.id, r.emoji)}
                    className="flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all duration-150"
                    style={{
                      background: userReactions[post.id] === r.emoji
                        ? "rgba(0,212,255,0.15)"
                        : "rgba(255,255,255,0.06)",
                      border: userReactions[post.id] === r.emoji
                        ? "1px solid rgba(0,212,255,0.35)"
                        : "1px solid var(--border-subtle)",
                      color: "var(--text-primary)",
                    }}
                    aria-label={`Реакция ${r.emoji}: ${r.count}`}
                    aria-pressed={userReactions[post.id] === r.emoji}
                  >
                    <span aria-hidden="true">{r.emoji}</span>
                    <span style={{ color: "var(--text-secondary)" }}>
                      {userReactions[post.id] === r.emoji ? r.count + 1 : r.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
