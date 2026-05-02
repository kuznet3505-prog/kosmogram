"use client";

import { useState } from "react";
import type { ContentFlags } from "@/lib/moderation";

// ─── Types ────────────────────────────────────────────────────────────────────

interface ContentGuardProps {
  /** Flags describing what kind of content is behind the guard */
  flags: ContentFlags;
  /** User's current content settings */
  userSettings: { allowAdult: boolean; allowViolence: boolean };
  /** The actual content to show when unblocked */
  children: React.ReactNode;
  /** Optional label shown in the blocked state */
  label?: string;
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-10 h-10"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

// ─── Blocked overlay ──────────────────────────────────────────────────────────

function BlockedOverlay({
  reason,
  onReveal,
  canReveal,
}: {
  reason: string;
  onReveal: () => void;
  canReveal: boolean;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 p-6 rounded-xl text-center"
      style={{
        background: "rgba(10,12,40,0.92)",
        border: "1px solid rgba(255,80,80,0.25)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      role="alert"
      aria-live="polite"
    >
      {/* Icon */}
      <div style={{ color: "rgba(255,100,100,0.8)" }}>
        {canReveal ? <EyeOffIcon /> : <ShieldIcon />}
      </div>

      {/* Reason */}
      <p className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.85)" }}>
        {reason}
      </p>

      {/* Reveal button — only shown for age-gated content, not hate/spam */}
      {canReveal && (
        <button
          type="button"
          onClick={onReveal}
          className="mt-1 px-4 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
          style={{
            color: "var(--color-cyan)",
            border: "1px solid rgba(0,212,255,0.35)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(0,212,255,0.08)";
            e.currentTarget.style.borderColor = "rgba(0,212,255,0.7)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.borderColor = "rgba(0,212,255,0.35)";
          }}
        >
          Показать всё равно
        </button>
      )}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * Wraps content that may be restricted.
 * Shows a blocked overlay when the content violates the user's settings.
 * Hate speech and spam are ALWAYS blocked (no reveal button).
 */
export function ContentGuard({
  flags,
  userSettings,
  children,
  label,
}: ContentGuardProps) {
  const [revealed, setRevealed] = useState(false);

  // Determine block reason
  let blockReason: string | null = null;
  let canReveal = false;

  if (flags.isHateSpeech) {
    blockReason = label ?? "Контент нарушает правила сообщества и заблокирован.";
    canReveal = false;
  } else if (flags.isSpam) {
    blockReason = label ?? "Контент помечен как спам.";
    canReveal = false;
  } else if (flags.isViolent && !userSettings.allowViolence) {
    blockReason = label ?? "Контент содержит сцены насилия.";
    canReveal = true;
  } else if (flags.isAdult && !userSettings.allowAdult) {
    blockReason = label ?? "Контент предназначен для лиц старше 18 лет.";
    canReveal = true;
  }

  const isBlocked = blockReason !== null && !revealed;

  if (isBlocked) {
    return (
      <BlockedOverlay
        reason={blockReason!}
        onReveal={() => setRevealed(true)}
        canReveal={canReveal}
      />
    );
  }

  return <>{children}</>;
}
