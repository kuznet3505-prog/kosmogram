"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { MusicWidget } from "@/components/MusicWidget";
import { validateImageFile, validateText } from "@/lib/moderation";
import { showModerationToast } from "@/components/ModerationToast";
import { useSubscription } from "@/hooks/useSubscription";
import { useLunes } from "@/hooks/useLunes";
import { UserBadge } from "@/components/UserBadge";
import { getBadgeForUser } from "@/lib/developerBadge";

// ─── Types ────────────────────────────────────────────────────────────────────

type OnlineStatus = "online" | "dnd" | "invisible" | "away";

const STATUS_OPTIONS: { value: OnlineStatus; label: string; emoji: string }[] = [
  { value: "online",    label: "В сети",        emoji: "🟢" },
  { value: "dnd",       label: "Не беспокоить", emoji: "🌙" },
  { value: "invisible", label: "Невидимка",     emoji: "👻" },
  { value: "away",      label: "Скоро вернусь", emoji: "⏰" },
];

interface UserProfile {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  bannerUrl: string | null;
}

// ─── QR Code Modal ───────────────────────────────────────────────────────────

function QrCodeModal({ username, onClose }: { username: string; onClose: () => void }) {
  const profileUrl = `https://kosmogram.app/${username}`;

  // Simple SVG QR-like pattern (decorative placeholder with real URL text)
  const cells = Array.from({ length: 21 }, (_, row) =>
    Array.from({ length: 21 }, (_, col) => {
      // Finder patterns (corners)
      const inFinder =
        (row < 7 && col < 7) ||
        (row < 7 && col > 13) ||
        (row > 13 && col < 7);
      if (inFinder) {
        const borderRow = row === 0 || row === 6 || (row > 13 && (row === 14 || row === 20));
        const borderCol = col === 0 || col === 6 || col === 14 || col === 20;
        const innerRow = (row >= 2 && row <= 4) || (row >= 16 && row <= 18);
        const innerCol = (col >= 2 && col <= 4) || (col >= 16 && col <= 18);
        if (borderRow || borderCol) return true;
        if (innerRow && innerCol) return true;
        return false;
      }
      // Timing patterns
      if (row === 6 || col === 6) return (row + col) % 2 === 0;
      // Data modules — deterministic pseudo-random from username
      const seed = (row * 31 + col * 17 + username.charCodeAt((row + col) % username.length)) % 3;
      return seed === 0;
    })
  );

  const handleDownload = useCallback(() => {
    const svg = document.getElementById("qr-svg");
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kosmogram_${username}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [username]);

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      await navigator.share({ title: `Kosmogram — @${username}`, url: profileUrl });
    } else {
      await navigator.clipboard.writeText(profileUrl);
      showModerationToast("Ссылка скопирована", "success");
    }
  }, [username, profileUrl]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="QR-код профиля"
    >
      <div
        className="glass rounded-2xl p-6 w-full max-w-sm flex flex-col items-center gap-5"
        style={{
          background: "var(--glass-card)",
          border: "1px solid rgba(212,175,55,0.45)",
          boxShadow: "0 0 40px rgba(212,175,55,0.2), 0 8px 40px rgba(0,0,0,0.7)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between w-full">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            QR-код профиля
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
            style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.06)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.12)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
          >
            ✕
          </button>
        </div>

        {/* QR SVG */}
        <div
          className="rounded-xl p-3"
          style={{
            background: "#ffffff",
            boxShadow: "0 0 20px rgba(212,175,55,0.3)",
          }}
        >
          <svg
            id="qr-svg"
            width="168"
            height="168"
            viewBox="0 0 21 21"
            xmlns="http://www.w3.org/2000/svg"
            aria-label={`QR-код для ${profileUrl}`}
          >
            {cells.map((row, r) =>
              row.map((filled, c) =>
                filled ? (
                  <rect
                    key={`${r}-${c}`}
                    x={c}
                    y={r}
                    width={1}
                    height={1}
                    fill="#0a0a1a"
                  />
                ) : null
              )
            )}
          </svg>
        </div>

        {/* URL label */}
        <p className="text-xs text-center" style={{ color: "var(--text-secondary)" }}>
          {profileUrl}
        </p>

        {/* Action buttons */}
        <div className="flex gap-3 w-full">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(212,175,55,0.15)",
              border: "1px solid rgba(212,175,55,0.4)",
              color: "#d4af37",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(212,175,55,0.25)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(212,175,55,0.15)"; }}
          >
            ⬇ Скачать
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-150"
            style={{
              background: "rgba(0,212,255,0.12)",
              border: "1px solid rgba(0,212,255,0.4)",
              color: "var(--color-cyan)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.22)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.12)"; }}
          >
            ↗ Поделиться
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Upload overlay ───────────────────────────────────────────────────────────

function UploadOverlay({
  label,
  onFileChange,
}: {
  label: string;
  onFileChange: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label={label}
        className="
          absolute inset-0 flex flex-col items-center justify-center gap-1
          bg-black/50 opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          focus-visible:opacity-100 focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-[#00d4ff]
        "
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#00d4ff"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-7 h-7 drop-shadow-[0_0_6px_rgba(0,212,255,0.8)]"
          aria-hidden="true"
        >
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        <span className="text-[11px] font-medium text-[#00d4ff] drop-shadow-[0_0_6px_rgba(0,212,255,0.8)]">
          {label}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const result = validateImageFile(file);
            if (!result.ok) {
              showModerationToast(result.reason, "error");
            } else {
              onFileChange(file);
            }
          }
          e.target.value = "";
        }}
      />
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile>({
    username: "vesta",
    displayName: "Vesta",
    bio: "🌌 Architect of Kosmogram · Building the future of messaging",
    avatarUrl: null,
    bannerUrl: null,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<UserProfile>(profile);
  const { isActive, planName } = useSubscription();
  const lunesBalance = useLunes();
  const developerBadge = getBadgeForUser(profile.username);
  const [showQr, setShowQr] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState<OnlineStatus>("online");

  function handleAvatarChange(file: File) {
    const url = URL.createObjectURL(file);
    setProfile((p) => ({ ...p, avatarUrl: url }));
    setDraft((d) => ({ ...d, avatarUrl: url }));
  }

  function handleBannerChange(file: File) {
    const url = URL.createObjectURL(file);
    setProfile((p) => ({ ...p, bannerUrl: url }));
    setDraft((d) => ({ ...d, bannerUrl: url }));
  }

  function startEditing() {
    setDraft(profile);
    setIsEditing(true);
  }

  function saveEditing() {
    // Validate text fields before saving
    const nameCheck = validateText(draft.displayName, { maxLength: 64, fieldName: "Имя" });
    if (!nameCheck.ok) { showModerationToast(nameCheck.reason, "error"); return; }

    const bioCheck = validateText(draft.bio, { maxLength: 255, fieldName: "О себе" });
    if (!bioCheck.ok) { showModerationToast(bioCheck.reason, "error"); return; }

    setProfile(draft);
    setIsEditing(false);
    showModerationToast("Профиль сохранён", "success");
  }

  function cancelEditing() {
    setDraft(profile);
    setIsEditing(false);
  }

  return (
    /* Центрируем карточку в зоне main, фон уже есть в layout */
    <>
      {showQr && (
        <QrCodeModal username={profile.username} onClose={() => setShowQr(false)} />
      )}
      <div className="flex justify-center px-4 py-10 min-h-full">
        <div className="w-full max-w-2xl">
        {/* ── Profile card ──────────────────────────────────────────────── */}
        <div
          className="glass rounded-2xl overflow-hidden"
          style={{
            background: "var(--glass-card)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
          }}
        >

          {/* ── Banner ──────────────────────────────────────────────────── */}
          <div className="relative h-44 group overflow-hidden">
            {profile.bannerUrl ? (
              <Image
                src={profile.bannerUrl}
                alt="Баннер профиля"
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              /* Default nebula banner */
              <div
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(ellipse at 30% 60%, rgba(74,26,138,0.55) 0%, transparent 65%),
                    radial-gradient(ellipse at 75% 30%, rgba(45,27,105,0.45) 0%, transparent 55%),
                    linear-gradient(135deg, #0d0d2b 0%, #1a0a3d 50%, #0a0a1a 100%)
                  `,
                }}
              >
                <div
                  className="absolute top-6 left-1/4 w-32 h-32 rounded-full blur-3xl"
                  style={{ background: "rgba(100,60,200,0.25)" }}
                />
                <div
                  className="absolute bottom-4 right-1/3 w-24 h-24 rounded-full blur-2xl"
                  style={{ background: "rgba(0,212,255,0.12)" }}
                />
              </div>
            )}
            <UploadOverlay label="Сменить баннер" onFileChange={handleBannerChange} />
          </div>

          {/* ── Avatar + action buttons ──────────────────────────────────── */}
          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-12 mb-4">

              {/* Avatar */}
              <div className="relative group w-24 h-24 rounded-full flex-shrink-0">
                {/* Neon ring */}
                <div
                  className="absolute -inset-[3px] rounded-full"
                  style={{
                    background: "linear-gradient(135deg, #00d4ff, #7b5ea7)",
                    boxShadow: "0 0 12px rgba(0,212,255,0.5)",
                  }}
                />
                <div className="relative w-full h-full rounded-full overflow-hidden bg-[#0d0d2b]">
                  {profile.avatarUrl ? (
                    <Image
                      src={profile.avatarUrl}
                      alt={`Аватар ${profile.displayName}`}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div
                      className="flex items-center justify-center w-full h-full text-3xl font-semibold select-none"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {profile.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <UploadOverlay label="Сменить фото" onFileChange={handleAvatarChange} />
                </div>
              </div>

              {/* Edit / Save / Cancel */}
              <div className="flex gap-2 mb-1">
                {isEditing ? (
                  <>
                    <button
                      type="button"
                      onClick={cancelEditing}
                      className="px-4 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150"
                      style={{
                        color: "var(--text-secondary)",
                        border: "1px solid rgba(255,255,255,0.15)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "var(--text-primary)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "var(--text-secondary)";
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
                      }}
                    >
                      Отмена
                    </button>
                    <button
                      type="button"
                      onClick={saveEditing}
                      className="px-4 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150"
                      style={{
                        background: "var(--color-cyan)",
                        color: "#0a0a1a",
                        boxShadow: "0 0 12px rgba(0,212,255,0.45)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "var(--color-cyan-bright)";
                        e.currentTarget.style.boxShadow = "0 0 18px rgba(0,212,255,0.65)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "var(--color-cyan)";
                        e.currentTarget.style.boxShadow = "0 0 12px rgba(0,212,255,0.45)";
                      }}
                    >
                      Сохранить
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-150"
                    style={{
                      color: "var(--color-cyan)",
                      border: "1px solid rgba(0,212,255,0.4)",
                      boxShadow: "0 0 8px rgba(0,212,255,0.2)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "rgba(0,212,255,0.8)";
                      e.currentTarget.style.background = "rgba(0,212,255,0.1)";
                      e.currentTarget.style.boxShadow = "0 0 14px rgba(0,212,255,0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)";
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.boxShadow = "0 0 8px rgba(0,212,255,0.2)";
                    }}
                  >
                    Редактировать
                  </button>
                )}
              </div>
            </div>

            {/* ── Info / Edit form ────────────────────────────────────────── */}
            {isEditing ? (
              <div className="space-y-3">
                {/* Display name */}
                <div>
                  <label htmlFor="displayName" className="block text-xs mb-1"
                    style={{ color: "var(--text-secondary)" }}>
                    Имя
                  </label>
                  <input
                    id="displayName"
                    type="text"
                    value={draft.displayName}
                    maxLength={64}
                    onChange={(e) => setDraft((d) => ({ ...d, displayName: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-sm transition-colors duration-150"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-primary)",
                      outline: "none",
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                    placeholder="Ваше имя"
                  />
                </div>

                {/* Username */}
                <div>
                  <label htmlFor="username" className="block text-xs mb-1"
                    style={{ color: "var(--text-secondary)" }}>
                    Имя пользователя
                  </label>
                  <div className="relative">
                    <span
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-sm select-none"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      @
                    </span>
                    <input
                      id="username"
                      type="text"
                      value={draft.username}
                      maxLength={32}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          username: e.target.value.replace(/[^a-zA-Z0-9_]/g, ""),
                        }))
                      }
                      className="w-full rounded-lg pl-7 pr-3 py-2 text-sm transition-colors duration-150"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid var(--border-subtle)",
                        color: "var(--text-primary)",
                        outline: "none",
                      }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                      placeholder="username"
                    />
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label htmlFor="bio" className="block text-xs mb-1"
                    style={{ color: "var(--text-secondary)" }}>
                    О себе
                  </label>
                  <textarea
                    id="bio"
                    value={draft.bio}
                    maxLength={255}
                    rows={3}
                    onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 text-sm resize-none transition-colors duration-150"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid var(--border-subtle)",
                      color: "var(--text-primary)",
                      outline: "none",
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                    placeholder="Расскажите о себе..."
                  />
                  <p className="text-right text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {draft.bio.length}/255
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-1">
                <h1 className="text-xl font-semibold flex items-center gap-2 flex-wrap" style={{ color: "var(--text-primary)" }}>
                  {profile.displayName}
                  {/* Developer / Architect badge */}
                  {developerBadge && (
                    <UserBadge badge={developerBadge} size="sm" />
                  )}
                  {onlineStatus === "dnd" && (
                    <span title="Не беспокоить" aria-label="Не беспокоить">🌙</span>
                  )}
                  {isActive && (
                    <span
                      title={planName}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold"
                      style={{
                        background: "linear-gradient(135deg, rgba(245,197,24,0.2), rgba(255,140,0,0.15))",
                        border: "1px solid rgba(245,197,24,0.4)",
                        color: "#f5c518",
                        boxShadow: "0 0 8px rgba(245,197,24,0.3)",
                      }}
                    >
                      ⭐ {planName}
                    </span>
                  )}
                </h1>
                <p className="text-sm font-medium glow-cyan" style={{ color: "var(--color-cyan)" }}>
                  @{profile.username}
                </p>
                {profile.bio && (
                  <p className="text-sm mt-2 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {profile.bio}
                  </p>
                )}

                {/* ── Online status selector ──────────────────────────────── */}
                <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label="Статус онлайн">
                  {STATUS_OPTIONS.map((opt) => {
                    const isSelected = onlineStatus === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setOnlineStatus(opt.value)}
                        aria-pressed={isSelected}
                        className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-150"
                        style={{
                          background: isSelected
                            ? "rgba(0,212,255,0.18)"
                            : "rgba(255,255,255,0.05)",
                          border: isSelected
                            ? "1px solid rgba(0,212,255,0.6)"
                            : "1px solid rgba(255,255,255,0.1)",
                          color: isSelected ? "var(--color-cyan)" : "var(--text-secondary)",
                          boxShadow: isSelected ? "0 0 8px rgba(0,212,255,0.3)" : "none",
                        }}
                      >
                        <span aria-hidden="true">{opt.emoji}</span>
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Stats ───────────────────────────────────────────────────── */}
            <div
              className="flex gap-6 mt-5 pt-5"
              style={{ borderTop: "1px solid var(--border-subtle)" }}
            >
              {[
                { label: "Подписчики", value: "1 024" },
                { label: "Подписки",   value: "256"   },
                { label: "Сообщения",  value: "8 192" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {stat.value}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {stat.label}
                  </p>
                </div>
              ))}

              {/* Lunes balance */}
              <Link href="/lunes" className="text-center ml-auto flex-shrink-0 group">
                <p className="text-base font-semibold flex items-center gap-1 justify-center"
                  style={{ color: "#c084fc" }}>
                  <span aria-hidden="true">🌙</span>
                  {lunesBalance.toLocaleString("ru-RU")}
                </p>
                <p className="text-xs mt-0.5 group-hover:underline"
                  style={{ color: "var(--text-secondary)" }}>
                  Луны
                </p>
              </Link>
            </div>

            {/* ── QR Code button ──────────────────────────────────────────── */}
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowQr(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  background: "rgba(212,175,55,0.1)",
                  border: "1px solid rgba(212,175,55,0.35)",
                  color: "#d4af37",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(212,175,55,0.2)";
                  e.currentTarget.style.boxShadow = "0 0 12px rgba(212,175,55,0.25)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(212,175,55,0.1)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
                  strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="5" y="5" width="3" height="3" fill="currentColor" stroke="none" />
                  <rect x="16" y="5" width="3" height="3" fill="currentColor" stroke="none" />
                  <rect x="5" y="16" width="3" height="3" fill="currentColor" stroke="none" />
                  <path d="M14 14h3v3h-3zM17 17h3v3h-3zM14 20h3" />
                </svg>
                QR-код
              </button>
            </div>

            {/* ── Music widget ────────────────────────────────────────────── */}
            <div
              className="mt-5 pt-5"
              style={{ borderTop: "1px solid var(--border-subtle)" }}
            >
              <p className="text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
                🎵 Сейчас слушает
              </p>
              <MusicWidget editable={isEditing} />
            </div>
          </div>
        </div>

        <p className="text-center text-xs mt-4" style={{ color: "rgba(255,255,255,0.2)" }}>
          Наведите на аватар или баннер, чтобы сменить изображение
        </p>
      </div>
    </div>
    </>
  );
}
