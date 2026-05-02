"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getSubscription,
  cancelSubscription,
  subscribeToStore,
  isPremium,
  daysLeft,
  type Subscription,
} from "@/lib/subscriptionStore";
import { showModerationToast } from "@/components/ModerationToast";

// ─── Plan colors ──────────────────────────────────────────────────────────────

const PLAN_GRADIENT: Record<string, string> = {
  star:      "linear-gradient(135deg, #f5c518, #ff8c00)",
  star_plus: "linear-gradient(135deg, #f5c518, #c084fc)",
  orbit:     "linear-gradient(135deg, #00d4ff, #7b5ea7)",
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SubscriptionPage() {
  const router = useRouter();
  const [sub, setSub] = useState<Subscription>(getSubscription());
  const [showCancel, setShowCancel] = useState(false);

  useEffect(() => {
    return subscribeToStore(setSub);
  }, []);

  const active = isPremium();
  const days   = daysLeft();

  const gradient = sub.planId ? PLAN_GRADIENT[sub.planId] : PLAN_GRADIENT.star;

  function handleCancel() {
    cancelSubscription();
    setShowCancel(false);
    showModerationToast("Подписка отменена. Доступ сохраняется до конца периода.", "warning");
  }

  return (
    <div className="flex flex-col items-center px-4 py-10 min-h-full">
      <div className="w-full max-w-lg">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 mb-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-subtle)" }}
            aria-label="Назад"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"
              style={{ color: "var(--text-secondary)" }} aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            Управление подпиской
          </h1>
        </div>

        {active ? (
          <>
            {/* ── Active subscription card ─────────────────────────────── */}
            <div
              className="glass rounded-2xl overflow-hidden mb-4"
              style={{
                background: "var(--glass-card)",
                border: "1px solid rgba(245,197,24,0.2)",
                boxShadow: "0 8px 40px rgba(245,197,24,0.08)",
              }}
            >
              {/* Gold top band */}
              <div
                className="px-6 py-5 flex items-center gap-4"
                style={{
                  background: "linear-gradient(135deg, rgba(245,197,24,0.12), rgba(255,140,0,0.06))",
                  borderBottom: "1px solid rgba(245,197,24,0.12)",
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: gradient, boxShadow: "0 0 16px rgba(245,197,24,0.4)" }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                </div>
                <div>
                  <p className="text-base font-bold" style={{ color: "#f5c518" }}>
                    {sub.planName}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    Активна · {sub.billingPeriod}
                  </p>
                </div>
                {/* Active badge */}
                <div
                  className="ml-auto px-2.5 py-1 rounded-full text-[11px] font-bold"
                  style={{ background: "rgba(0,212,255,0.15)", color: "var(--color-cyan)" }}
                >
                  Активна
                </div>
              </div>

              {/* Details */}
              <div className="px-6 py-4 flex flex-col gap-3">
                {/* Expiry */}
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    Действует до
                  </span>
                  <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {sub.expiresAt?.toLocaleDateString("ru-RU", {
                      day: "numeric", month: "long", year: "numeric",
                    })}
                  </span>
                </div>

                {/* Days left */}
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    Осталось дней
                  </span>
                  <span
                    className="text-sm font-bold"
                    style={{ color: days < 7 ? "#ff6b6b" : "#f5c518" }}
                  >
                    {days} дн.
                  </span>
                </div>

                {/* Progress bar */}
                <div>
                  <div
                    className="w-full h-1.5 rounded-full overflow-hidden"
                    style={{ background: "rgba(255,255,255,0.08)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (days / 365) * 100)}%`,
                        background: gradient,
                      }}
                    />
                  </div>
                </div>

                {/* Total paid */}
                <div className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
                    Оплачено
                  </span>
                  <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                    {sub.totalPaid.toLocaleString("ru-RU")} ₽
                  </span>
                </div>
              </div>
            </div>

            {/* ── Actions ──────────────────────────────────────────────── */}
            <div className="flex flex-col gap-2">
              {/* Renew */}
              <button
                type="button"
                onClick={() => router.push("/premium")}
                className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-150"
                style={{
                  background: "linear-gradient(135deg, #f5c518, #ff8c00)",
                  color: "#0a0a1a",
                  boxShadow: "0 0 16px rgba(245,197,24,0.35)",
                }}
              >
                ⭐ Продлить или сменить план
              </button>

              {/* Cancel */}
              <button
                type="button"
                onClick={() => setShowCancel(true)}
                className="w-full py-3 rounded-xl text-sm font-medium transition-all duration-150"
                style={{
                  color: "rgba(255,100,100,0.8)",
                  border: "1px solid rgba(255,100,100,0.2)",
                  background: "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,100,100,0.06)";
                  e.currentTarget.style.borderColor = "rgba(255,100,100,0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.borderColor = "rgba(255,100,100,0.2)";
                }}
              >
                Отменить подписку
              </button>
            </div>

            {/* ── Perks reminder ───────────────────────────────────────── */}
            <div
              className="glass rounded-2xl p-5 mt-6"
              style={{
                background: "var(--glass-card)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
                Твои привилегии
              </p>
              <ul className="flex flex-col gap-2">
                {["Значок ⭐ рядом с именем", "Файлы без ограничений", "Без рекламы",
                  "Эксклюзивные стикеры", "Приоритетная поддержка"].map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm">
                    <span style={{ color: "#f5c518" }} aria-hidden="true">✓</span>
                    <span style={{ color: "var(--text-secondary)" }}>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : (
          /* ── No subscription ─────────────────────────────────────────── */
          <div
            className="glass rounded-2xl p-8 flex flex-col items-center text-center"
            style={{
              background: "var(--glass-card)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: "rgba(245,197,24,0.1)",
                border: "1px solid rgba(245,197,24,0.2)",
              }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth={1.5}
                strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
              </svg>
            </div>
            <h2 className="text-lg font-bold mb-2" style={{ color: "var(--text-primary)" }}>
              Нет активной подписки
            </h2>
            <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
              Оформи Kosmo Star и получи доступ ко всем возможностям мессенджера
            </p>
            <button
              type="button"
              onClick={() => router.push("/premium")}
              className="px-8 py-3 rounded-xl text-sm font-bold transition-all duration-150"
              style={{
                background: "linear-gradient(135deg, #f5c518, #ff8c00)",
                color: "#0a0a1a",
                boxShadow: "0 0 16px rgba(245,197,24,0.35)",
              }}
            >
              ⭐ Оформить Kosmo Star
            </button>
          </div>
        )}
      </div>

      {/* ── Cancel confirmation dialog ───────────────────────────────────── */}
      {showCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
        >
          <div
            className="glass w-full max-w-sm rounded-2xl p-6 flex flex-col gap-4"
            style={{
              background: "rgba(8,10,30,0.97)",
              border: "1px solid rgba(255,100,100,0.25)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
            }}
            role="alertdialog"
            aria-modal="true"
            aria-label="Подтверждение отмены"
          >
            <div className="text-center">
              <p className="text-base font-bold mb-2" style={{ color: "var(--text-primary)" }}>
                Отменить подписку?
              </p>
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                Доступ к Kosmo Star сохранится до{" "}
                <span style={{ color: "var(--text-primary)" }}>
                  {sub.expiresAt?.toLocaleDateString("ru-RU", {
                    day: "numeric", month: "long",
                  })}
                </span>
                . После этого подписка не продлится автоматически.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowCancel(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors"
                style={{
                  color: "var(--text-primary)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                Оставить
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: "rgba(255,80,80,0.15)",
                  color: "rgba(255,100,100,0.9)",
                  border: "1px solid rgba(255,80,80,0.3)",
                }}
              >
                Отменить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
