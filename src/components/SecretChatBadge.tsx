"use client";

// ─── Component ────────────────────────────────────────────────────────────────

interface SecretChatBadgeProps {
  /** Show the full notice banner (used inside chat) */
  showNotice?: boolean;
}

export function SecretChatBadge({ showNotice = false }: SecretChatBadgeProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {/* Badge pill */}
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full self-start"
        style={{
          background: "rgba(34,197,94,0.1)",
          border: "1px solid rgba(34,197,94,0.3)",
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#22c55e"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3 h-3 flex-shrink-0"
          aria-hidden="true"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        <span
          className="text-[11px] font-semibold"
          style={{ color: "#22c55e" }}
        >
          Секретный чат
        </span>
      </div>

      {/* Notice banner */}
      {showNotice && (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{
            background: "rgba(34,197,94,0.07)",
            border: "1px solid rgba(34,197,94,0.2)",
          }}
          role="status"
          aria-live="polite"
        >
          <span className="text-base flex-shrink-0" aria-hidden="true">🔒</span>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.7)" }}>
            Сообщения зашифрованы E2EE 🔒
          </p>
        </div>
      )}
    </div>
  );
}
