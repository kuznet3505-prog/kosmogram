"use client";

import { useState } from "react";
import { PremiumFeatures } from "@/components/premium/PremiumFeatures";
import { PremiumPlans } from "@/components/premium/PremiumPlans";
import { PaymentModal } from "@/components/premium/PaymentModal";

// ─── Types ────────────────────────────────────────────────────────────────────

export type BillingPeriod = "3months" | "1year" | "3years";

export interface PlanPrices {
  "3months": number;   // total RUB
  "1year":   number;   // total RUB
  "3years":  number;   // total RUB
}

export interface Plan {
  id: string;
  name: string;
  prices: PlanPrices;
  badge?: string;
  features: string[];
}

// ─── Billing period config ────────────────────────────────────────────────────

export const BILLING_OPTIONS: {
  id: BillingPeriod;
  label: string;
  months: number;
  savingLabel?: string;
}[] = [
  { id: "3months", label: "3 месяца", months: 3 },
  { id: "1year",   label: "1 год",    months: 12, savingLabel: "−44%" },
  { id: "3years",  label: "3 года",   months: 36, savingLabel: "−61%" },
];

// ─── Plans ────────────────────────────────────────────────────────────────────

export const PLANS: Plan[] = [
  {
    id: "star",
    name: "Kosmo Star",
    prices: {
      "3months": 299,
      "1year":   1_990,
      "3years":  4_990,
    },
    features: [
      "Загрузка файлов до 4 ГБ",
      "Уникальные стикеры и реакции",
      "Анимированный аватар",
      "Значок Kosmo Star ⭐",
      "Отключение рекламы",
    ],
  },
  {
    id: "star_plus",
    name: "Kosmo Star+",
    prices: {
      "3months": 599,
      "1year":   3_990,
      "3years":  9_990,
    },
    badge: "Популярный",
    features: [
      "Всё из Kosmo Star",
      "Загрузка файлов до 8 ГБ",
      "Голосовые сообщения в текст",
      "Папки чатов без ограничений",
      "Ускоренное скачивание",
      "Эксклюзивные темы оформления",
      "Приоритетная поддержка",
    ],
  },
  {
    id: "orbit",
    name: "Orbit",
    prices: {
      "3months": 1_299,
      "1year":   8_990,
      "3years":  21_990,
    },
    badge: "Для бизнеса",
    features: [
      "Всё из Kosmo Star+",
      "Загрузка файлов до 16 ГБ",
      "Бизнес-профиль с часами работы",
      "Автоответы и шаблоны",
      "Аналитика канала",
      "Несколько аккаунтов",
      "Выделенный менеджер",
    ],
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PremiumPage() {
  const [billing, setBilling] = useState<BillingPeriod>("3months");
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  return (
    <div className="flex flex-col items-center px-4 py-10 min-h-full">
      <div className="w-full max-w-4xl">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="text-center mb-10">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{
              background: "linear-gradient(135deg, #f5c518, #ff8c00)",
              boxShadow: "0 0 32px rgba(245,197,24,0.4)",
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="white" className="w-8 h-8">
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
            </svg>
          </div>

          <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>
            Kosmogram{" "}
            <span style={{ color: "#f5c518", textShadow: "0 0 16px rgba(245,197,24,0.5)" }}>
              Kosmo Star
            </span>
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            Разблокируй все возможности мессенджера
          </p>
        </div>

        {/* ── Billing period selector ──────────────────────────────────────── */}
        <div className="flex justify-center mb-8">
          <div
            className="flex rounded-xl p-1 gap-1"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
            }}
            role="group"
            aria-label="Период подписки"
          >
            {BILLING_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setBilling(opt.id)}
                className="relative flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={{
                  background: billing === opt.id
                    ? "linear-gradient(135deg, rgba(245,197,24,0.2), rgba(255,140,0,0.15))"
                    : "transparent",
                  color: billing === opt.id ? "#f5c518" : "var(--text-secondary)",
                  border: billing === opt.id
                    ? "1px solid rgba(245,197,24,0.4)"
                    : "1px solid transparent",
                  boxShadow: billing === opt.id ? "0 0 12px rgba(245,197,24,0.2)" : "none",
                }}
                aria-pressed={billing === opt.id}
              >
                {opt.label}
                {opt.savingLabel && (
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: billing === opt.id
                        ? "rgba(0,212,255,0.25)"
                        : "rgba(0,212,255,0.12)",
                      color: "var(--color-cyan)",
                    }}
                  >
                    {opt.savingLabel}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Price per month hint ─────────────────────────────────────────── */}
        <p className="text-center text-xs mb-6" style={{ color: "var(--text-secondary)" }}>
          {billing === "3months" && "Оплата за 3 месяца единым платежом"}
          {billing === "1year"   && "Оплата за 1 год единым платежом"}
          {billing === "3years"  && "Оплата за 3 года единым платежом — максимальная выгода"}
        </p>

        {/* ── Plans ────────────────────────────────────────────────────────── */}
        <PremiumPlans
          plans={PLANS}
          billing={billing}
          onSelect={(plan) => setSelectedPlan(plan)}
        />

        {/* ── Features list ────────────────────────────────────────────────── */}
        <div className="mt-12">
          <h2
            className="text-xl font-semibold text-center mb-6"
            style={{ color: "var(--text-primary)" }}
          >
            Что входит в Kosmo Star
          </h2>
          <PremiumFeatures />
        </div>

        {/* ── FAQ ──────────────────────────────────────────────────────────── */}
        <div className="mt-12 mb-4">
          <PremiumFAQ />
        </div>
      </div>

      {/* ── Payment modal ────────────────────────────────────────────────── */}
      {selectedPlan && (
        <PaymentModal
          plan={selectedPlan}
          billing={billing}
          onClose={() => setSelectedPlan(null)}
        />
      )}
    </div>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    q: "Как отменить подписку?",
    a: "Вы можете отменить подписку в любой момент в разделе Настройки → Подписка. Доступ сохраняется до конца оплаченного периода.",
  },
  {
    q: "Какие способы оплаты доступны?",
    a: "Принимаем карты Мир, Visa, Mastercard, оплату через СБП, ЮMoney и Сбербанк Онлайн.",
  },
  {
    q: "Есть ли возврат средств?",
    a: "Да, в течение 14 дней с момента первой оплаты при условии, что Kosmo Star-функции не использовались.",
  },
  {
    q: "Распространяется ли Kosmo Star на все устройства?",
    a: "Да, подписка привязана к аккаунту и работает на всех платформах: Web, Android, iOS, Desktop.",
  },
];

function PremiumFAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div>
      <h2
        className="text-xl font-semibold text-center mb-6"
        style={{ color: "var(--text-primary)" }}
      >
        Частые вопросы
      </h2>
      <div className="flex flex-col gap-2">
        {FAQ_ITEMS.map((item, i) => (
          <div
            key={i}
            className="glass rounded-xl overflow-hidden"
            style={{
              background: "var(--glass-card)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <button
              type="button"
              className="w-full flex items-center justify-between px-5 py-4 text-left"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
            >
              <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                {item.q}
              </span>
              <svg
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round"
                className="w-4 h-4 flex-shrink-0 transition-transform duration-200"
                style={{
                  color: "var(--text-secondary)",
                  transform: open === i ? "rotate(180deg)" : "rotate(0deg)",
                }}
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {open === i && (
              <div className="px-5 pb-4">
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {item.a}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
