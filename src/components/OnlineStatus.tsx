"use client";

import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OnlineStatusType = "online" | "offline" | "away" | "dnd";

interface StatusConfig {
  color: string;
  label: string;
  glow: string;
}

const STATUS_CONFIG: Record<OnlineStatusType, StatusConfig> = {
  online:  { color: "#22c55e", label: "в сети",          glow: "rgba(34,197,94,0.5)"  },
  away:    { color: "#eab308", label: "отошёл",           glow: "rgba(234,179,8,0.5)"  },
  dnd:     { color: "#ef4444", label: "не беспокоить",    glow: "rgba(239,68,68,0.5)"  },
  offline: { color: "rgba(255,255,255,0.35)", label: "был(а) недавно", glow: "transparent" },
};

const STATUS_OPTIONS: OnlineStatusType[] = ["online", "away", "dnd", "offline"];

// ─── Component ────────────────────────────────────────────────────────────────

interface OnlineStatusProps {
  /** Current status to display */
  status: OnlineStatusType;
  /** If true, clicking opens a dropdown to change status */
  editable?: boolean;
  /** Called when user picks a new status */
  onChange?: (status: OnlineStatusType) => void;
}

export function OnlineStatus({ status, editable = false, onChange }: OnlineStatusProps) {
  const [open, setOpen] = useState(false);
  const cfg = STATUS_CONFIG[status];

  function pick(s: OnlineStatusType) {
    onChange?.(s);
    setOpen(false);
  }

  return (
    <div className="relative inline-flex">
      <button
        type="button"
        onClick={() => editable && setOpen((v) => !v)}
        className="flex items-center gap-1.5"
        style={{ cursor: editable ? "pointer" : "default" }}
        aria-label={`Статус: ${cfg.label}`}
        aria-haspopup={editable ? "listbox" : undefined}
        aria-expanded={editable ? open : undefined}
      >
        {/* Dot */}
        <span
          className="w-2 h-2 rounded-full flex-shrink-0"
          style={{
            background: cfg.color,
            boxShadow: `0 0 6px ${cfg.glow}`,
          }}
          aria-hidden="true"
        />
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          {cfg.label}
        </span>
        {editable && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-3 h-3 transition-transform"
            style={{
              color: "var(--text-secondary)",
              transform: open ? "rotate(180deg)" : "rotate(0deg)",
            }}
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </button>

      {/* Dropdown */}
      {editable && open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute top-full left-0 mt-1 z-50 rounded-xl overflow-hidden"
            style={{
              background: "rgba(8,10,30,0.97)",
              border: "1px solid var(--border-subtle)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
              minWidth: 160,
            }}
            role="listbox"
            aria-label="Выбор статуса"
          >
            {STATUS_OPTIONS.map((s) => {
              const c = STATUS_CONFIG[s];
              return (
                <button
                  key={s}
                  type="button"
                  role="option"
                  aria-selected={s === status}
                  onClick={() => pick(s)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm transition-colors text-left"
                  style={{
                    color: s === status ? "var(--color-cyan)" : "var(--text-primary)",
                    background: s === status ? "rgba(0,212,255,0.08)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (s !== status) e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  }}
                  onMouseLeave={(e) => {
                    if (s !== status) e.currentTarget.style.background = "transparent";
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: c.color, boxShadow: `0 0 6px ${c.glow}` }}
                    aria-hidden="true"
                  />
                  {c.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
