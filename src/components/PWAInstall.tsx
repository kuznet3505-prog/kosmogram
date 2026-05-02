"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PWAInstall() {
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    // Capture install prompt
    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    // Check if already installed
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setInstalled(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function handleInstall() {
    if (!prompt) return;
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === "accepted") setInstalled(true);
    setPrompt(null);
  }

  if (installed || dismissed || !prompt) return null;

  return (
    <div
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: "rgba(8,10,30,0.97)",
        border: "1px solid rgba(0,212,255,0.3)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 0 20px rgba(0,212,255,0.15)",
        backdropFilter: "blur(12px)",
        maxWidth: "calc(100vw - 32px)",
        animation: "bubble-in 0.3s ease-out",
      }}
      role="banner"
      aria-label="Установить Kosmogram"
    >
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xl"
        style={{
          background: "linear-gradient(135deg, #00d4ff, #7b5ea7)",
          boxShadow: "0 0 12px rgba(0,212,255,0.4)",
        }}
        aria-hidden="true"
      >
        🌌
      </div>

      {/* Text */}
      <div className="min-w-0">
        <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Установить Kosmogram
        </p>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Добавить на рабочий стол
        </p>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="px-3 py-1.5 rounded-lg text-xs transition-colors"
          style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
          aria-label="Закрыть"
        >
          Позже
        </button>
        <button
          type="button"
          onClick={handleInstall}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150"
          style={{
            background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
            color: "#0a0a1a",
            boxShadow: "0 0 10px rgba(0,212,255,0.4)",
          }}
          aria-label="Установить приложение"
        >
          Установить
        </button>
      </div>
    </div>
  );
}
