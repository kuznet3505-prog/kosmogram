"use client";

import { useState, useEffect } from "react";
import { useSubscription } from "@/hooks/useSubscription";

// ─── Theme definitions ────────────────────────────────────────────────────────

export type ThemeId = "deep-space" | "nebula-purple" | "cosmic-blue";

interface Theme {
  id: ThemeId;
  name: string;
  description: string;
  premium: boolean;
  preview: {
    bg: string;
    accent: string;
    card: string;
    text: string;
  };
  cssVars: Record<string, string>;
}

const THEMES: Theme[] = [
  {
    id: "deep-space",
    name: "Deep Space",
    description: "Тёмный космос с синим акцентом",
    premium: false,
    preview: {
      bg: "linear-gradient(135deg, #0a0a1a, #0d0d2b)",
      accent: "#00d4ff",
      card: "rgba(8,10,30,0.85)",
      text: "#ffffff",
    },
    cssVars: {
      "--color-space-base": "#0a0a1a",
      "--color-space-deep": "#0d0d2b",
      "--color-cyan": "#00d4ff",
      "--color-cyan-bright": "#00e5ff",
      "--color-cyan-glow": "rgba(0, 212, 255, 0.6)",
      "--color-nebula-purple": "#2d1b69",
      "--color-nebula-violet": "#1a0a3d",
      "--glass-sidebar": "rgba(8, 10, 30, 0.90)",
      "--glass-card": "rgba(8, 10, 30, 0.85)",
      "--border-subtle": "rgba(100, 120, 255, 0.10)",
      "--text-primary": "#ffffff",
      "--text-secondary": "rgba(255, 255, 255, 0.55)",
    },
  },
  {
    id: "nebula-purple",
    name: "Nebula Purple",
    description: "Фиолетовая туманность с золотым акцентом",
    premium: true,
    preview: {
      bg: "linear-gradient(135deg, #1a0a3d, #2d1b69)",
      accent: "#c084fc",
      card: "rgba(26,10,61,0.85)",
      text: "#f0e6ff",
    },
    cssVars: {
      "--color-space-base": "#1a0a3d",
      "--color-space-deep": "#2d1b69",
      "--color-cyan": "#c084fc",
      "--color-cyan-bright": "#d8b4fe",
      "--color-cyan-glow": "rgba(192, 132, 252, 0.6)",
      "--color-nebula-purple": "#4a1a8a",
      "--color-nebula-violet": "#2d1b69",
      "--glass-sidebar": "rgba(26, 10, 61, 0.92)",
      "--glass-card": "rgba(26, 10, 61, 0.85)",
      "--border-subtle": "rgba(192, 132, 252, 0.12)",
      "--text-primary": "#f0e6ff",
      "--text-secondary": "rgba(240, 230, 255, 0.55)",
    },
  },
  {
    id: "cosmic-blue",
    name: "Cosmic Blue",
    description: "Глубокий синий с бирюзовым свечением",
    premium: true,
    preview: {
      bg: "linear-gradient(135deg, #020b18, #051a2e)",
      accent: "#38bdf8",
      card: "rgba(2,11,24,0.85)",
      text: "#e0f2fe",
    },
    cssVars: {
      "--color-space-base": "#020b18",
      "--color-space-deep": "#051a2e",
      "--color-cyan": "#38bdf8",
      "--color-cyan-bright": "#7dd3fc",
      "--color-cyan-glow": "rgba(56, 189, 248, 0.6)",
      "--color-nebula-purple": "#0c4a6e",
      "--color-nebula-violet": "#082f49",
      "--glass-sidebar": "rgba(2, 11, 24, 0.92)",
      "--glass-card": "rgba(2, 11, 24, 0.85)",
      "--border-subtle": "rgba(56, 189, 248, 0.10)",
      "--text-primary": "#e0f2fe",
      "--text-secondary": "rgba(224, 242, 254, 0.55)",
    },
  },
];

const STORAGE_KEY = "kosmogram-theme";

// ─── Apply theme ──────────────────────────────────────────────────────────────

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  Object.entries(theme.cssVars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

// ─── Theme preview card ───────────────────────────────────────────────────────

function ThemePreviewCard({
  theme,
  active,
  locked,
  onClick,
}: {
  theme: Theme;
  active: boolean;
  locked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      className="relative rounded-2xl overflow-hidden transition-all duration-200 text-left w-full"
      style={{
        border: active
          ? `2px solid ${theme.preview.accent}`
          : "2px solid var(--border-subtle)",
        boxShadow: active
          ? `0 0 20px ${theme.preview.accent}40`
          : "none",
        cursor: locked ? "not-allowed" : "pointer",
        opacity: locked ? 0.7 : 1,
        transform: active ? "scale(1.02)" : "scale(1)",
      }}
      onMouseEnter={(e) => {
        if (!locked && !active) {
          (e.currentTarget as HTMLElement).style.borderColor = `${theme.preview.accent}80`;
          (e.currentTarget as HTMLElement).style.transform = "scale(1.01)";
        }
      }}
      onMouseLeave={(e) => {
        if (!locked && !active) {
          (e.currentTarget as HTMLElement).style.borderColor = "var(--border-subtle)";
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
        }
      }}
      aria-label={`Тема ${theme.name}${locked ? " (только для Kosmo Star)" : ""}`}
      aria-pressed={active}
    >
      {/* Preview area */}
      <div
        className="h-24 relative overflow-hidden"
        style={{ background: theme.preview.bg }}
        aria-hidden="true"
      >
        {/* Mock sidebar */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1/3"
          style={{ background: theme.preview.card, borderRight: `1px solid ${theme.preview.accent}20` }}
        >
          <div className="p-2 space-y-1.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div
                  className="w-5 h-5 rounded-full flex-shrink-0"
                  style={{ background: `${theme.preview.accent}30` }}
                />
                <div className="flex-1 space-y-0.5">
                  <div
                    className="h-1.5 rounded-full"
                    style={{ background: `${theme.preview.text}40`, width: `${60 + i * 10}%` }}
                  />
                  <div
                    className="h-1 rounded-full"
                    style={{ background: `${theme.preview.text}20`, width: `${40 + i * 5}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mock chat */}
        <div className="absolute left-1/3 right-0 top-0 bottom-0 p-2 space-y-1.5">
          <div className="flex justify-start">
            <div
              className="h-4 rounded-xl rounded-bl-sm"
              style={{ background: `${theme.preview.card}`, border: `1px solid ${theme.preview.accent}20`, width: "55%" }}
            />
          </div>
          <div className="flex justify-end">
            <div
              className="h-4 rounded-xl rounded-br-sm"
              style={{ background: `${theme.preview.accent}30`, width: "45%" }}
            />
          </div>
          <div className="flex justify-start">
            <div
              className="h-4 rounded-xl rounded-bl-sm"
              style={{ background: `${theme.preview.card}`, border: `1px solid ${theme.preview.accent}20`, width: "65%" }}
            />
          </div>
        </div>

        {/* Accent dot */}
        <div
          className="absolute top-2 right-2 w-3 h-3 rounded-full"
          style={{
            background: theme.preview.accent,
            boxShadow: `0 0 8px ${theme.preview.accent}`,
          }}
        />

        {/* Lock overlay */}
        {locked && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(2px)" }}
          >
            <div className="flex flex-col items-center gap-1">
              <svg viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <span className="text-[10px] font-semibold" style={{ color: "#f5c518" }}>
                Kosmo Star
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div
        className="px-3 py-2.5"
        style={{ background: "var(--glass-card)" }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
              {theme.name}
            </p>
            <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
              {theme.description}
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {theme.premium && (
              <span
                className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                style={{
                  background: "rgba(245,197,24,0.15)",
                  color: "#f5c518",
                  border: "1px solid rgba(245,197,24,0.3)",
                }}
              >
                ⭐
              </span>
            )}
            {active && (
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ background: theme.preview.accent, boxShadow: `0 0 8px ${theme.preview.accent}` }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3}
                  strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface ThemeSwitcherProps {
  /** Render as a standalone page section or inline */
  inline?: boolean;
}

export function ThemeSwitcher({ inline = false }: ThemeSwitcherProps) {
  const { isActive } = useSubscription();
  const [activeTheme, setActiveTheme] = useState<ThemeId>("deep-space");
  const [transitioning, setTransitioning] = useState(false);

  // Load saved theme on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (saved) {
        const theme = THEMES.find((t) => t.id === saved);
        if (theme && (!theme.premium || isActive)) {
          setActiveTheme(saved);
          applyTheme(theme);
        }
      }
    } catch {
      // localStorage not available
    }
  }, [isActive]);

  function handleSelect(theme: Theme) {
    if (theme.premium && !isActive) return;
    if (theme.id === activeTheme) return;

    setTransitioning(true);
    setTimeout(() => {
      setActiveTheme(theme.id);
      applyTheme(theme);
      try {
        localStorage.setItem(STORAGE_KEY, theme.id);
      } catch {
        // ignore
      }
      setTransitioning(false);
    }, 150);
  }

  const content = (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {THEMES.map((theme) => (
          <ThemePreviewCard
            key={theme.id}
            theme={theme}
            active={activeTheme === theme.id}
            locked={theme.premium && !isActive}
            onClick={() => handleSelect(theme)}
          />
        ))}
      </div>

      {!isActive && (
        <div
          className="mt-4 px-4 py-3 rounded-xl text-sm text-center"
          style={{
            background: "rgba(245,197,24,0.06)",
            border: "1px solid rgba(245,197,24,0.2)",
            color: "var(--text-secondary)",
          }}
        >
          Темы{" "}
          <span className="font-semibold" style={{ color: "#f5c518" }}>
            Nebula Purple
          </span>{" "}
          и{" "}
          <span className="font-semibold" style={{ color: "#f5c518" }}>
            Cosmic Blue
          </span>{" "}
          доступны в{" "}
          <a
            href="/premium"
            className="font-semibold underline"
            style={{ color: "#f5c518" }}
          >
            Kosmo Star ⭐
          </a>
        </div>
      )}

      {/* Transition overlay */}
      {transitioning && (
        <div
          className="fixed inset-0 z-50 pointer-events-none"
          style={{
            background: "rgba(0,0,0,0.3)",
            animation: "theme-fade 0.3s ease-out",
          }}
          aria-hidden="true"
        />
      )}

      <style>{`
        @keyframes theme-fade {
          0%   { opacity: 0.6; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );

  if (inline) return content;

  return (
    <div className="flex justify-center px-4 py-8 min-h-full">
      <div className="w-full max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Тема оформления
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Выберите визуальный стиль Kosmogram
          </p>
        </div>

        <div
          className="glass rounded-2xl p-5"
          style={{
            background: "var(--glass-card)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
