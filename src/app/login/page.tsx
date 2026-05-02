"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

// ─── Star particle ────────────────────────────────────────────────────────────

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

function StarField() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    const generated: Star[] = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.6 + 0.1,
      duration: Math.random() * 4 + 2,
      delay: Math.random() * 4,
    }));
    setStars(generated);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            background: "#ffffff",
            opacity: star.opacity,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes twinkle {
          from { opacity: 0.1; transform: scale(1); }
          to   { opacity: 0.8; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}

// ─── OTP Input ────────────────────────────────────────────────────────────────

function OTPInput({ onComplete }: { onComplete: (code: string) => void }) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  function handleChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < 5) {
      refs.current[index + 1]?.focus();
    }
    if (next.every((d) => d !== "")) {
      onComplete(next.join(""));
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = [...digits];
    pasted.split("").forEach((ch, i) => { next[i] = ch; });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, 5);
    refs.current[focusIdx]?.focus();
    if (next.every((d) => d !== "")) {
      onComplete(next.join(""));
    }
  }

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-12 h-14 text-center text-xl font-bold rounded-xl transition-all duration-150"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: digit ? "1px solid var(--color-cyan)" : "1px solid var(--border-subtle)",
            color: "var(--text-primary)",
            outline: "none",
            boxShadow: digit ? "0 0 10px rgba(0,212,255,0.3)" : "none",
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--color-cyan)"; }}
          onBlur={(e) => {
            if (!digit) e.currentTarget.style.borderColor = "var(--border-subtle)";
          }}
          aria-label={`Цифра ${i + 1}`}
        />
      ))}
    </div>
  );
}

// ─── Glass input ──────────────────────────────────────────────────────────────

function GlassInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs mb-1.5 font-medium"
        style={{ color: "var(--text-secondary)" }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full rounded-xl px-4 py-3 text-sm transition-all duration-150"
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid var(--border-subtle)",
          color: "var(--text-primary)",
          outline: "none",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "rgba(0,212,255,0.6)";
          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.08)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "var(--border-subtle)";
          e.currentTarget.style.boxShadow = "none";
        }}
      />
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type Tab = "login" | "register";
type Step = "form" | "otp";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("login");
  const [step, setStep] = useState<Step>("form");

  // Login fields
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regId, setRegId] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!loginId.trim() || !loginPassword.trim()) {
      setError("Заполните все поля");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
    }, 800);
  }

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!regName.trim() || !regId.trim() || !regPassword.trim()) {
      setError("Заполните все поля");
      return;
    }
    if (regPassword !== regConfirm) {
      setError("Пароли не совпадают");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
    }, 800);
  }

  function handleOTPComplete(_code: string) {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/");
    }, 600);
  }

  function switchTab(t: Tab) {
    setTab(t);
    setStep("form");
    setError("");
  }

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-10"
      style={{
        background: "linear-gradient(160deg, var(--color-space-base) 0%, var(--color-space-deep) 50%, var(--color-space-base) 100%)",
      }}
    >
      {/* Nebula blobs */}
      <div
        className="absolute top-0 left-0 w-1/2 h-1/2 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 30% 40%, rgba(74,26,138,0.22) 0%, transparent 65%)",
          filter: "blur(60px)",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 right-0 w-1/2 h-1/2 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at 70% 70%, rgba(45,27,105,0.25) 0%, transparent 60%)",
          filter: "blur(60px)",
        }}
        aria-hidden="true"
      />

      <StarField />

      {/* Card */}
      <div
        className="glass relative z-10 w-full max-w-md rounded-2xl p-8"
        style={{
          background: "var(--glass-card)",
          border: "1px solid var(--border-subtle)",
          boxShadow: "0 24px 80px rgba(0,0,0,0.7)",
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
            style={{
              background: "linear-gradient(135deg, #00d4ff, #7b5ea7)",
              boxShadow: "0 0 32px rgba(0,212,255,0.45)",
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
            </svg>
          </div>
          <h1
            className="text-2xl font-bold tracking-wide"
            style={{ color: "var(--color-cyan)", textShadow: "0 0 16px rgba(0,212,255,0.5)" }}
          >
            Kosmogram
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Мессенджер нового поколения
          </p>
        </div>

        {step === "otp" ? (
          /* ── OTP step ─────────────────────────────────────────────────── */
          <div>
            <div className="text-center mb-6">
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
                style={{ background: "rgba(0,212,255,0.12)", border: "1px solid rgba(0,212,255,0.3)" }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth={1.8}
                  strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.72 16z" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                Введите код
              </h2>
              <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                Мы отправили 6-значный код на{" "}
                <span style={{ color: "var(--color-cyan)" }}>
                  {tab === "login" ? loginId : regId}
                </span>
              </p>
            </div>

            <OTPInput onComplete={handleOTPComplete} />

            {loading && (
              <p className="text-center text-sm mt-4" style={{ color: "var(--color-cyan)" }}>
                Проверяем код...
              </p>
            )}

            <button
              type="button"
              onClick={() => setStep("form")}
              className="w-full mt-6 text-sm text-center transition-colors"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              ← Назад
            </button>
          </div>
        ) : (
          /* ── Form step ────────────────────────────────────────────────── */
          <>
            {/* Tab switcher */}
            <div
              className="flex rounded-xl p-1 mb-6"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-subtle)" }}
              role="tablist"
            >
              {(["login", "register"] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  onClick={() => switchTab(t)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                  style={{
                    background: tab === t ? "rgba(0,212,255,0.12)" : "transparent",
                    color: tab === t ? "var(--color-cyan)" : "var(--text-secondary)",
                    border: tab === t ? "1px solid rgba(0,212,255,0.3)" : "1px solid transparent",
                    boxShadow: tab === t ? "0 0 10px rgba(0,212,255,0.15)" : "none",
                  }}
                >
                  {t === "login" ? "Войти" : "Регистрация"}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div
                className="mb-4 px-4 py-2.5 rounded-xl text-sm"
                style={{
                  background: "rgba(255,60,60,0.1)",
                  border: "1px solid rgba(255,60,60,0.3)",
                  color: "#ff6b6b",
                }}
                role="alert"
              >
                {error}
              </div>
            )}

            {tab === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                <GlassInput
                  id="login-id"
                  label="Телефон или Email"
                  value={loginId}
                  onChange={setLoginId}
                  placeholder="+7 999 000 00 00 или email@example.com"
                  autoComplete="username"
                />
                <GlassInput
                  id="login-password"
                  label="Пароль"
                  type="password"
                  value={loginPassword}
                  onChange={setLoginPassword}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    className="text-xs transition-colors"
                    style={{ color: "var(--color-cyan)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-cyan-bright)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-cyan)"; }}
                  >
                    Забыли пароль?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150 mt-2"
                  style={{
                    background: loading
                      ? "rgba(0,212,255,0.4)"
                      : "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                    color: "#0a0a1a",
                    boxShadow: loading ? "none" : "0 0 20px rgba(0,212,255,0.4)",
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                >
                  {loading ? "Входим..." : "Войти"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4" noValidate>
                <GlassInput
                  id="reg-name"
                  label="Имя"
                  value={regName}
                  onChange={setRegName}
                  placeholder="Ваше имя"
                  autoComplete="name"
                />
                <GlassInput
                  id="reg-id"
                  label="Телефон или Email"
                  value={regId}
                  onChange={setRegId}
                  placeholder="+7 999 000 00 00 или email@example.com"
                  autoComplete="username"
                />
                <GlassInput
                  id="reg-password"
                  label="Пароль"
                  type="password"
                  value={regPassword}
                  onChange={setRegPassword}
                  placeholder="Минимум 8 символов"
                  autoComplete="new-password"
                />
                <GlassInput
                  id="reg-confirm"
                  label="Подтвердите пароль"
                  type="password"
                  value={regConfirm}
                  onChange={setRegConfirm}
                  placeholder="Повторите пароль"
                  autoComplete="new-password"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-150"
                  style={{
                    background: loading
                      ? "rgba(0,212,255,0.4)"
                      : "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                    color: "#0a0a1a",
                    boxShadow: loading ? "none" : "0 0 20px rgba(0,212,255,0.4)",
                    cursor: loading ? "not-allowed" : "pointer",
                  }}
                >
                  {loading ? "Создаём аккаунт..." : "Создать аккаунт"}
                </button>
              </form>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>или</span>
              <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
            </div>

            {/* OAuth buttons */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                className="glass flex items-center justify-center gap-3 w-full py-3 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.borderColor = "var(--border-subtle)";
                }}
                aria-label="Войти через Google"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Продолжить с Google
              </button>

              <button
                type="button"
                className="glass flex items-center justify-center gap-3 w-full py-3 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.borderColor = "var(--border-subtle)";
                }}
                aria-label="Войти через Apple"
              >
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                Продолжить с Apple
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
