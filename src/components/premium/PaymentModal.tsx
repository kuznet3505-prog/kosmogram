"use client";

import { useState } from "react";
import type { Plan, BillingPeriod } from "@/app/premium/page";
import { BILLING_OPTIONS } from "@/app/premium/page";
import { showModerationToast } from "@/components/ModerationToast";
import { activateSubscription, type Subscription } from "@/lib/subscriptionStore";
import { PurchaseSuccessModal } from "@/components/premium/PurchaseSuccessModal";

// ─── Payment methods ──────────────────────────────────────────────────────────

type PaymentMethodId =
  | "mir"
  | "visa_mc"
  | "sbp"
  | "yoomoney"
  | "sber"
  | "tinkoff";

interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  icon: string;
  description: string;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "mir",
    label: "Карта Мир",
    icon: "💳",
    description: "Национальная платёжная система",
  },
  {
    id: "visa_mc",
    label: "Visa / Mastercard",
    icon: "💳",
    description: "Международные карты",
  },
  {
    id: "sbp",
    label: "СБП",
    icon: "📱",
    description: "Система быстрых платежей",
  },
  {
    id: "yoomoney",
    label: "ЮMoney",
    icon: "💛",
    description: "Электронный кошелёк",
  },
  {
    id: "sber",
    label: "Сбербанк Онлайн",
    icon: "🟢",
    description: "Оплата через Сбербанк",
  },
  {
    id: "tinkoff",
    label: "Т-Банк",
    icon: "🟡",
    description: "Оплата через Т-Банк",
  },
];

// ─── Card form ────────────────────────────────────────────────────────────────

function formatCardNumber(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(v: string) {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

interface CardFormData {
  number: string;
  expiry: string;
  cvv: string;
  holder: string;
}

function CardForm({
  data,
  onChange,
}: {
  data: CardFormData;
  onChange: (d: CardFormData) => void;
}) {
  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid var(--border-subtle)",
    color: "var(--text-primary)",
    outline: "none",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "14px",
    width: "100%",
    transition: "border-color 0.15s",
  } as React.CSSProperties;

  const labelStyle = {
    display: "block",
    fontSize: "11px",
    color: "var(--text-secondary)",
    marginBottom: "4px",
  } as React.CSSProperties;

  function focusBorder(e: React.FocusEvent<HTMLInputElement>) {
    e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)";
  }
  function blurBorder(e: React.FocusEvent<HTMLInputElement>) {
    e.currentTarget.style.borderColor = "var(--border-subtle)";
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Card number */}
      <div>
        <label style={labelStyle}>Номер карты</label>
        <input
          type="text"
          inputMode="numeric"
          placeholder="0000 0000 0000 0000"
          value={data.number}
          maxLength={19}
          onChange={(e) => onChange({ ...data, number: formatCardNumber(e.target.value) })}
          style={inputStyle}
          onFocus={focusBorder}
          onBlur={blurBorder}
          autoComplete="cc-number"
          aria-label="Номер карты"
        />
      </div>

      {/* Expiry + CVV */}
      <div className="flex gap-3">
        <div className="flex-1">
          <label style={labelStyle}>Срок действия</label>
          <input
            type="text"
            inputMode="numeric"
            placeholder="ММ/ГГ"
            value={data.expiry}
            maxLength={5}
            onChange={(e) => onChange({ ...data, expiry: formatExpiry(e.target.value) })}
            style={inputStyle}
            onFocus={focusBorder}
            onBlur={blurBorder}
            autoComplete="cc-exp"
            aria-label="Срок действия карты"
          />
        </div>
        <div className="w-24">
          <label style={labelStyle}>CVV</label>
          <input
            type="password"
            inputMode="numeric"
            placeholder="•••"
            value={data.cvv}
            maxLength={4}
            onChange={(e) => onChange({ ...data, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            style={inputStyle}
            onFocus={focusBorder}
            onBlur={blurBorder}
            autoComplete="cc-csc"
            aria-label="CVV код"
          />
        </div>
      </div>

      {/* Cardholder */}
      <div>
        <label style={labelStyle}>Имя держателя карты</label>
        <input
          type="text"
          placeholder="IVAN IVANOV"
          value={data.holder}
          maxLength={64}
          onChange={(e) => onChange({ ...data, holder: e.target.value.toUpperCase() })}
          style={inputStyle}
          onFocus={focusBorder}
          onBlur={blurBorder}
          autoComplete="cc-name"
          aria-label="Имя держателя карты"
        />
      </div>
    </div>
  );
}

// ─── SBP form ─────────────────────────────────────────────────────────────────

function SbpForm() {
  return (
    <div
      className="flex flex-col items-center gap-4 py-4 rounded-xl"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      {/* QR placeholder */}
      <div
        className="w-36 h-36 rounded-xl flex items-center justify-center"
        style={{ background: "white" }}
        aria-label="QR-код для оплаты через СБП"
      >
        <svg viewBox="0 0 100 100" className="w-28 h-28" aria-hidden="true">
          {/* Simplified QR pattern */}
          {[0,1,2,3,4,5,6].map(r =>
            [0,1,2,3,4,5,6].map(c => {
              const inCorner =
                (r < 3 && c < 3) || (r < 3 && c > 3) || (r > 3 && c < 3);
              const fill = inCorner || Math.random() > 0.5 ? "#000" : "#fff";
              return (
                <rect
                  key={`${r}-${c}`}
                  x={c * 14 + 1}
                  y={r * 14 + 1}
                  width={12}
                  height={12}
                  fill={fill}
                />
              );
            })
          )}
        </svg>
      </div>
      <p className="text-xs text-center" style={{ color: "var(--text-secondary)" }}>
        Отсканируйте QR-код в приложении банка
        <br />или нажмите «Оплатить» для перехода
      </p>
    </div>
  );
}

// ─── YooMoney / Sber / Tinkoff redirect ───────────────────────────────────────

function RedirectForm({ method }: { method: PaymentMethod }) {
  return (
    <div
      className="flex flex-col items-center gap-3 py-6 rounded-xl text-center"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <span className="text-4xl" aria-hidden="true">{method.icon}</span>
      <p className="text-sm" style={{ color: "var(--text-primary)" }}>
        Вы будете перенаправлены на страницу {method.label}
      </p>
      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
        Оплата происходит на защищённой странице платёжного сервиса
      </p>
    </div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

interface PaymentModalProps {
  plan: Plan;
  billing: BillingPeriod;
  onClose: () => void;
}

export function PaymentModal({ plan, billing, onClose }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethodId>("mir");
  const [card, setCard] = useState<CardFormData>({ number: "", expiry: "", cvv: "", holder: "" });
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [successSub, setSuccessSub] = useState<Subscription | null>(null);

  const total = plan.prices[billing];
  const billingLabel = BILLING_OPTIONS.find((o) => o.id === billing)?.label ?? "";

  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === method)!;
  const isCardMethod = method === "mir" || method === "visa_mc";

  function validateCard(): boolean {
    if (!isCardMethod) return true;
    const digits = card.number.replace(/\s/g, "");
    if (digits.length < 16) {
      showModerationToast("Введите корректный номер карты (16 цифр)", "error");
      return false;
    }
    if (card.expiry.length < 5) {
      showModerationToast("Введите срок действия карты", "error");
      return false;
    }
    if (card.cvv.length < 3) {
      showModerationToast("Введите CVV-код", "error");
      return false;
    }
    if (card.holder.trim().length < 3) {
      showModerationToast("Введите имя держателя карты", "error");
      return false;
    }
    return true;
  }

  async function handlePay() {
    if (!agreed) {
      showModerationToast("Примите условия пользовательского соглашения", "warning");
      return;
    }
    if (!validateCard()) return;

    setLoading(true);
    // Simulate payment processing (replace with real API call)
    await new Promise((r) => setTimeout(r, 2000));
    setLoading(false);

    // Activate subscription in store
    const opt = BILLING_OPTIONS.find((o) => o.id === billing)!;
    activateSubscription(
      plan.id as import("@/lib/subscriptionStore").PlanId,
      plan.name,
      opt.label,
      opt.months,
      total
    );

    // Show success screen
    const { getSubscription } = await import("@/lib/subscriptionStore");
    setSuccessSub(getSubscription());
  }

  return (
    <>
    {/* Backdrop */}
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
      aria-label="Оформление подписки"
    >
      <div
        className="glass w-full max-w-md rounded-2xl overflow-hidden flex flex-col"
        style={{
          background: "rgba(8,10,30,0.97)",
          border: "1px solid rgba(245,197,24,0.2)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
          maxHeight: "90vh",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              Оформить {plan.name}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {billingLabel} · {total.toLocaleString("ru-RU")} ₽
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: "var(--text-secondary)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 flex flex-col gap-5">

          {/* Payment method selector */}
          <div>
            <p className="text-xs font-medium mb-3" style={{ color: "var(--text-secondary)" }}>
              Способ оплаты
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-left transition-all duration-150"
                  style={{
                    background: method === m.id
                      ? "rgba(245,197,24,0.1)"
                      : "rgba(255,255,255,0.03)",
                    border: method === m.id
                      ? "1px solid rgba(245,197,24,0.45)"
                      : "1px solid var(--border-subtle)",
                  }}
                  aria-pressed={method === m.id}
                >
                  <span className="text-lg flex-shrink-0" aria-hidden="true">{m.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>
                      {m.label}
                    </p>
                    <p className="text-[10px] truncate" style={{ color: "var(--text-secondary)" }}>
                      {m.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment form */}
          <div>
            <p className="text-xs font-medium mb-3" style={{ color: "var(--text-secondary)" }}>
              Данные для оплаты
            </p>
            {isCardMethod && <CardForm data={card} onChange={setCard} />}
            {method === "sbp" && <SbpForm />}
            {(method === "yoomoney" || method === "sber" || method === "tinkoff") && (
              <RedirectForm method={selectedMethod} />
            )}
          </div>

          {/* Security note */}
          <div
            className="flex items-start gap-2 px-3 py-2.5 rounded-xl"
            style={{ background: "rgba(0,212,255,0.05)", border: "1px solid rgba(0,212,255,0.1)" }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth={1.8}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 flex-shrink-0 mt-0.5"
              aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Платёж защищён шифрованием TLS 1.3. Данные карты не хранятся на наших серверах.
            </p>
          </div>

          {/* Agreement */}
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 accent-[#f5c518]"
              aria-label="Согласие с условиями"
            />
            <span className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Я принимаю{" "}
              <a href="#" className="underline" style={{ color: "var(--color-cyan)" }}>
                условия использования
              </a>{" "}
              и{" "}
              <a href="#" className="underline" style={{ color: "var(--color-cyan)" }}>
                политику конфиденциальности
              </a>
            </span>
          </label>
        </div>

        {/* Footer */}
        <div
          className="px-6 py-4 flex-shrink-0"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={handlePay}
            disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-150 flex items-center justify-center gap-2"
            style={{
              background: loading
                ? "rgba(245,197,24,0.4)"
                : "linear-gradient(135deg, #f5c518, #ff8c00)",
              color: "#0a0a1a",
              boxShadow: loading ? "none" : "0 0 20px rgba(245,197,24,0.4)",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Обработка...
              </>
            ) : (
              <>
                ⭐ Оплатить {total.toLocaleString("ru-RU")} ₽
              </>
            )}
          </button>
        </div>
      </div>
    </div>

    {/* Success screen — shown after payment */}
    {successSub && (
      <PurchaseSuccessModal
        subscription={successSub}
        onClose={() => {
          setSuccessSub(null);
          onClose();
        }}
      />
    )}
    </>
  );
}
