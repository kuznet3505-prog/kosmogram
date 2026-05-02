"use client";

import { useEffect, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export type ToastSeverity = "error" | "warning" | "success";

interface Toast {
  id: number;
  message: string;
  severity: ToastSeverity;
}

// ─── Singleton store (simple, no external deps) ───────────────────────────────

type Listener = (toasts: Toast[]) => void;
let _toasts: Toast[] = [];
let _id = 0;
const _listeners = new Set<Listener>();

function notify() {
  _listeners.forEach((l) => l([..._toasts]));
}

/** Call this from anywhere to show a moderation toast */
export function showModerationToast(
  message: string,
  severity: ToastSeverity = "error"
) {
  const id = ++_id;
  _toasts = [..._toasts, { id, message, severity }];
  notify();
  // Auto-dismiss after 4 s
  setTimeout(() => {
    _toasts = _toasts.filter((t) => t.id !== id);
    notify();
  }, 4000);
}

// ─── Colors ───────────────────────────────────────────────────────────────────

const SEVERITY_STYLES: Record<ToastSeverity, { bg: string; border: string; icon: string }> = {
  error: {
    bg:     "rgba(80,10,10,0.90)",
    border: "rgba(255,80,80,0.35)",
    icon:   "❌",
  },
  warning: {
    bg:     "rgba(60,40,0,0.90)",
    border: "rgba(255,180,0,0.35)",
    icon:   "⚠️",
  },
  success: {
    bg:     "rgba(0,40,30,0.90)",
    border: "rgba(0,212,255,0.35)",
    icon:   "✅",
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Mount this once in layout.tsx (or a root component).
 * It listens to the singleton store and renders toasts in the top-right corner.
 */
export function ModerationToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    _listeners.add(setToasts);
    return () => { _listeners.delete(setToasts); };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none"
      aria-live="assertive"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const s = SEVERITY_STYLES[toast.severity];
        return (
          <div
            key={toast.id}
            role="alert"
            className="flex items-start gap-2 px-4 py-3 rounded-xl text-sm max-w-xs pointer-events-auto"
            style={{
              background: s.bg,
              border: `1px solid ${s.border}`,
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              color: "rgba(255,255,255,0.9)",
              boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
              animation: "bubble-in 150ms ease-out both",
            }}
          >
            <span aria-hidden="true">{s.icon}</span>
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
