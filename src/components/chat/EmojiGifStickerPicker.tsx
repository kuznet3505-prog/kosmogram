"use client";

import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "emoji" | "gif" | "sticker";

// ─── Emoji data ───────────────────────────────────────────────────────────────

const EMOJI_CATEGORIES: { label: string; icon: string; emojis: string[] }[] = [
  {
    label: "Часто используемые",
    icon: "🕐",
    emojis: ["😂", "❤️", "😍", "🔥", "👍", "😭", "🙏", "😊", "💀", "🥹", "😅", "🤣"],
  },
  {
    label: "Смайлы",
    icon: "😀",
    emojis: ["😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊",
             "😇","🥰","😍","🤩","😘","😗","😚","😙","🥲","😋","😛","😜",
             "🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨","😐","😑","😶",
             "😏","😒","🙄","😬","🤥","😌","😔","😪","🤤","😴","😷","🤒"],
  },
  {
    label: "Жесты",
    icon: "👋",
    emojis: ["👋","🤚","🖐","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘",
             "🤙","👈","👉","👆","🖕","👇","☝️","👍","👎","✊","👊","🤛",
             "🤜","👏","🙌","👐","🤲","🤝","🙏","✍️","💅","🤳","💪","🦾"],
  },
  {
    label: "Сердца",
    icon: "❤️",
    emojis: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕",
             "💞","💓","💗","💖","💘","💝","💟","☮️","✝️","☪️","🕉","☯️"],
  },
  {
    label: "Космос",
    icon: "🚀",
    emojis: ["🚀","🛸","🌌","⭐","🌟","💫","✨","🌠","🌙","🌛","🌜","🌝",
             "🌞","🪐","🌍","🌎","🌏","☄️","🔭","🛰","👨‍🚀","👩‍🚀","🌌","🌃"],
  },
  {
    label: "Животные",
    icon: "🐶",
    emojis: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮",
             "🐷","🐸","🐵","🙈","🙉","🙊","🐔","🐧","🐦","🐤","🦆","🦅"],
  },
];

// ─── Mock GIFs ────────────────────────────────────────────────────────────────

const GIF_CATEGORIES = ["Trending", "Реакции", "Космос", "Смешные", "Привет"];

const MOCK_GIFS = Array.from({ length: 12 }, (_, i) => ({
  id: `gif-${i}`,
  // Placeholder gradient tiles
  gradient: [
    "linear-gradient(135deg, #667eea, #764ba2)",
    "linear-gradient(135deg, #f093fb, #f5576c)",
    "linear-gradient(135deg, #4facfe, #00f2fe)",
    "linear-gradient(135deg, #43e97b, #38f9d7)",
    "linear-gradient(135deg, #fa709a, #fee140)",
    "linear-gradient(135deg, #a18cd1, #fbc2eb)",
  ][i % 6],
  label: `GIF ${i + 1}`,
}));

// ─── Mock sticker packs ───────────────────────────────────────────────────────

const STICKER_PACKS = [
  { id: "space", name: "Space Vibes", icon: "🚀", premium: false },
  { id: "cats",  name: "Cosmic Cats", icon: "🐱", premium: false },
  { id: "star",  name: "Kosmo Star",  icon: "⭐", premium: true  },
  { id: "neon",  name: "Neon Dreams", icon: "💜", premium: true  },
];

const MOCK_STICKERS = Array.from({ length: 16 }, (_, i) => ({
  id: `sticker-${i}`,
  emoji: ["🚀","🌌","⭐","🪐","🌙","☄️","🛸","👨‍🚀","🌟","💫","🔭","🌠","🌃","🌌","✨","🌛"][i],
}));

// ─── Component ────────────────────────────────────────────────────────────────

interface EmojiGifStickerPickerProps {
  onSelect: (value: string, type: "emoji" | "gif" | "sticker") => void;
  onClose: () => void;
}

export function EmojiGifStickerPicker({ onSelect, onClose }: EmojiGifStickerPickerProps) {
  const [tab, setTab]               = useState<Tab>("emoji");
  const [emojiCat, setEmojiCat]     = useState(0);
  const [gifCat, setGifCat]         = useState(0);
  const [stickerPack, setStickerPack] = useState(0);
  const [gifSearch, setGifSearch]   = useState("");

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: "emoji",   label: "Эмодзи",   icon: "😀" },
    { id: "gif",     label: "GIF",      icon: "GIF" },
    { id: "sticker", label: "Стикеры",  icon: "🎭" },
  ];

  return (
    <div
      className="glass flex flex-col rounded-2xl overflow-hidden"
      style={{
        width: 340,
        height: 380,
        background: "rgba(8,10,30,0.97)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 -8px 40px rgba(0,0,0,0.6)",
      }}
      role="dialog"
      aria-label="Выбор эмодзи, GIF или стикера"
    >
      {/* ── Tab bar ─────────────────────────────────────────────────────── */}
      <div
        className="flex items-center px-2 pt-2 gap-1 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
            style={{
              background: tab === t.id ? "rgba(0,212,255,0.1)" : "transparent",
              color: tab === t.id ? "var(--color-cyan)" : "var(--text-secondary)",
              borderBottom: tab === t.id ? "2px solid var(--color-cyan)" : "2px solid transparent",
              borderRadius: "8px 8px 0 0",
            }}
            aria-selected={tab === t.id}
          >
            <span className="text-base" aria-hidden="true">{t.icon}</span>
            <span className="text-xs">{t.label}</span>
          </button>
        ))}

        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
          style={{ color: "var(--text-secondary)" }}
          aria-label="Закрыть"
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* ── Emoji tab ───────────────────────────────────────────────────── */}
      {tab === "emoji" && (
        <div className="flex flex-1 overflow-hidden">
          {/* Category sidebar */}
          <div
            className="flex flex-col gap-0.5 py-2 px-1 overflow-y-auto flex-shrink-0"
            style={{
              width: 40,
              borderRight: "1px solid var(--border-subtle)",
              scrollbarWidth: "none",
            }}
          >
            {EMOJI_CATEGORIES.map((cat, i) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => setEmojiCat(i)}
                title={cat.label}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-base transition-colors"
                style={{
                  background: emojiCat === i ? "rgba(0,212,255,0.12)" : "transparent",
                }}
                aria-label={cat.label}
                aria-pressed={emojiCat === i}
              >
                {cat.icon}
              </button>
            ))}
          </div>

          {/* Emoji grid */}
          <div className="flex-1 overflow-y-auto p-2" style={{ scrollbarWidth: "thin" }}>
            <p className="text-[10px] font-medium px-1 mb-2" style={{ color: "var(--text-secondary)" }}>
              {EMOJI_CATEGORIES[emojiCat].label}
            </p>
            <div className="grid grid-cols-8 gap-0.5">
              {EMOJI_CATEGORIES[emojiCat].emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onSelect(emoji, "emoji")}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xl
                    transition-all duration-100 hover:scale-125"
                  style={{ lineHeight: 1 }}
                  aria-label={emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── GIF tab ─────────────────────────────────────────────────────── */}
      {tab === "gif" && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Search */}
          <div className="px-3 pt-2 pb-1 flex-shrink-0">
            <div className="relative">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                strokeLinecap="round" strokeLinejoin="round"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
                style={{ color: "var(--text-secondary)" }} aria-hidden="true">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="search"
                value={gifSearch}
                onChange={(e) => setGifSearch(e.target.value)}
                placeholder="Поиск GIF..."
                className="w-full rounded-lg pl-8 pr-3 py-1.5 text-xs"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)"; }}
                onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                aria-label="Поиск GIF"
              />
            </div>
          </div>

          {/* Category pills */}
          <div className="flex gap-1.5 px-3 pb-2 overflow-x-auto flex-shrink-0"
            style={{ scrollbarWidth: "none" }}>
            {GIF_CATEGORIES.map((cat, i) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGifCat(i)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all"
                style={{
                  background: gifCat === i ? "rgba(0,212,255,0.15)" : "rgba(255,255,255,0.05)",
                  color: gifCat === i ? "var(--color-cyan)" : "var(--text-secondary)",
                  border: gifCat === i ? "1px solid rgba(0,212,255,0.3)" : "1px solid var(--border-subtle)",
                }}
                aria-pressed={gifCat === i}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* GIF grid */}
          <div className="flex-1 overflow-y-auto px-2 pb-2" style={{ scrollbarWidth: "thin" }}>
            <div className="grid grid-cols-3 gap-1.5">
              {MOCK_GIFS.map((gif) => (
                <button
                  key={gif.id}
                  type="button"
                  onClick={() => onSelect(gif.label, "gif")}
                  className="rounded-xl overflow-hidden transition-transform duration-100 hover:scale-105"
                  style={{ aspectRatio: "16/9" }}
                  aria-label={gif.label}
                >
                  <div
                    className="w-full h-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: gif.gradient, minHeight: 56 }}
                  >
                    GIF
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Sticker tab ─────────────────────────────────────────────────── */}
      {tab === "sticker" && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Pack selector */}
          <div className="flex gap-1.5 px-3 py-2 overflow-x-auto flex-shrink-0"
            style={{ scrollbarWidth: "none", borderBottom: "1px solid var(--border-subtle)" }}>
            {STICKER_PACKS.map((pack, i) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => setStickerPack(i)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium
                  whitespace-nowrap transition-all flex-shrink-0"
                style={{
                  background: stickerPack === i ? "rgba(0,212,255,0.12)" : "rgba(255,255,255,0.04)",
                  color: stickerPack === i ? "var(--color-cyan)" : "var(--text-secondary)",
                  border: stickerPack === i
                    ? "1px solid rgba(0,212,255,0.3)"
                    : "1px solid var(--border-subtle)",
                }}
                aria-pressed={stickerPack === i}
              >
                <span aria-hidden="true">{pack.icon}</span>
                {pack.name}
                {pack.premium && (
                  <span
                    className="text-[9px] font-bold px-1 rounded"
                    style={{ background: "rgba(245,197,24,0.2)", color: "#f5c518" }}
                  >
                    ⭐
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Sticker grid */}
          <div className="flex-1 overflow-y-auto p-2" style={{ scrollbarWidth: "thin" }}>
            <div className="grid grid-cols-5 gap-1">
              {MOCK_STICKERS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelect(s.emoji, "sticker")}
                  className="rounded-xl flex items-center justify-center text-3xl
                    transition-all duration-100 hover:scale-110 hover:bg-white/5"
                  style={{ aspectRatio: "1", padding: 4 }}
                  aria-label={`Стикер ${s.emoji}`}
                >
                  {s.emoji}
                </button>
              ))}
            </div>

            {/* Premium upsell */}
            {STICKER_PACKS[stickerPack].premium && (
              <div
                className="mt-3 mx-1 px-3 py-2.5 rounded-xl flex items-center gap-2"
                style={{
                  background: "rgba(245,197,24,0.07)",
                  border: "1px solid rgba(245,197,24,0.15)",
                }}
              >
                <span className="text-lg" aria-hidden="true">⭐</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold" style={{ color: "#f5c518" }}>
                    Только для Kosmo Star
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                    Оформи подписку для доступа
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
