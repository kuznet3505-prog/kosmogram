"use client";

import { useState } from "react";
import { LUNES_PACKAGES, addLunes, type LunesPackage } from "@/lib/lunesStore";
import { useLunes } from "@/hooks/useLunes";
import { showModerationToast } from "@/components/ModerationToast";

// ─── Moon animation overlay ───────────────────────────────────────────────────

function MoonBurst({ onDone }: { onDone: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
      style={{ animation: "fade-out 1.8s ease-out forwards" }}
      onAnimationEnd={onDone}
    >
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 18) * 360;
        const dist = 80 + Math.random() * 80;
        const size = 16 + Math.random() * 20;
        const delay = Math.random() * 0.3;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              fontSize: size,
              animation: `moon-burst 1.4s ease-out ${delay}s forwards`,
              "--angle": `${angle}deg`,
              "--dist": `${dist}px`,
            } as React.CSSProperties}
          >
            🌙
          </div>
        );
      })}
      <style>{`
        @keyframes moon-burst {
          0%   { transform: translate(0,0) scale(0.3); opacity: 1; }
          60%  { opacity: 1; }
          100% {
            transform:
              translate(
                calc(cos(var(--angle)) * var(--dist)),
                calc(sin(var(--angle)) * var(--dist))
              )
              scale(1.2);
            opacity: 0;
          }
        }
        @keyframes fade-out {
          0%   { opacity: 1; }
          70%  { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── Package card ─────────────────────────────────────────────────────────────

function PackageCard({
  pkg,
  onBuy,
}: {
  pkg: LunesPackage;
  onBuy: (pkg: LunesPackage) => void;
}) {
  const total = pkg.amount + pkg.bonus;

  return (
    <div
      className="glass relative flex flex-col rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 cursor-pointer"
      style={{
        background: pkg.popular
          ? "linear-gradient(160deg, rgba(20,15,50,0.95), rgba(10,10,30,0.95))"
          : "var(--glass-card)",
        border: pkg.popular
          ? "1px solid rgba(180,160,255,0.4)"
          : pkg.bestValue
          ? "1px solid rgba(0,212,255,0.3)"
          : "1px solid var(--border-subtle)",
        boxShadow: pkg.popular
          ? "0 8px 32px rgba(160,120,255,0.15)"
          : pkg.bestValue
          ? "0 8px 32px rgba(0,212,255,0.12)"
          : "none",
      }}
      onClick={() => onBuy(pkg)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onBuy(pkg); }}
      aria-label={`Купить ${total} лун за ${pkg.priceRub} ₽`}
    >
      {/* Badge */}
      {(pkg.popular || pkg.bestValue) && (
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap"
          style={{
            background: pkg.popular
              ? "linear-gradient(90deg, #c084fc, #7b5ea7)"
              : "linear-gradient(90deg, var(--color-cyan), #7b5ea7)",
            color: "white",
            boxShadow: pkg.popular
              ? "0 0 12px rgba(192,132,252,0.5)"
              : "0 0 12px rgba(0,212,255,0.4)",
          }}
        >
          {pkg.popular ? "Популярный" : "Выгоднее всего"}
        </div>
      )}

      {/* Moon icon */}
      <div className="text-4xl mb-3 text-center" aria-hidden="true">🌙</div>

      {/* Amount */}
      <div className="text-center mb-1">
        <span
          className="text-2xl font-extrabold"
          style={{ color: "var(--text-primary)" }}
        >
          {pkg.amount.toLocaleString("ru-RU")}
        </span>
        {pkg.bonus > 0 && (
          <span
            className="ml-1.5 text-sm font-semibold"
            style={{ color: "#c084fc" }}
          >
            +{pkg.bonus}
          </span>
        )}
        <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
          {pkg.bonus > 0 ? `${total} лун итого` : "лун"}
        </p>
      </div>

      {/* Price per moon */}
      <p className="text-[10px] text-center mb-4" style={{ color: "var(--text-secondary)" }}>
        ~{(pkg.priceRub / total).toFixed(1)} ₽ за луну
      </p>

      {/* Buy button */}
      <button
        type="button"
        className="w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-150"
        style={
          pkg.popular
            ? {
                background: "linear-gradient(135deg, #c084fc, #7b5ea7)",
                color: "white",
                boxShadow: "0 0 14px rgba(192,132,252,0.4)",
              }
            : pkg.bestValue
            ? {
                background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                color: "#0a0a1a",
                boxShadow: "0 0 14px rgba(0,212,255,0.4)",
              }
            : {
                background: "rgba(255,255,255,0.06)",
                color: "var(--text-primary)",
                border: "1px solid var(--border-subtle)",
              }
        }
        onClick={(e) => { e.stopPropagation(); onBuy(pkg); }}
      >
        {pkg.priceRub.toLocaleString("ru-RU")} ₽
      </button>
    </div>
  );
}

// ─── What are lunes section ───────────────────────────────────────────────────

const LUNES_USES = [
  { icon: "🎁", title: "Подарки авторам", desc: "Отправляй луны создателям контента в каналах" },
  { icon: "💬", title: "Чаевые в чатах", desc: "Благодари собеседников за полезные сообщения" },
  { icon: "🤖", title: "Оплата ботам", desc: "Покупай услуги и контент у ботов" },
  { icon: "🔓", title: "Эксклюзивный контент", desc: "Разблокируй закрытые посты и медиа" },
  { icon: "⭐", title: "Продление Kosmo Star", desc: "Обменивай луны на дни подписки" },
  { icon: "🏆", title: "Рейтинг", desc: "Попади в топ отправителей канала" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LunesPage() {
  const balance = useLunes();
  const [showBurst, setShowBurst] = useState(false);
  const [lastPurchase, setLastPurchase] = useState<number>(0);

  function handleBuy(pkg: LunesPackage) {
    const total = pkg.amount + pkg.bonus;
    addLunes(total);
    setLastPurchase(total);
    setShowBurst(true);
    showModerationToast(`+${total} 🌙 лун зачислено!`, "success");
  }

  return (
    <div className="flex justify-center px-4 py-10 min-h-full">
      <div className="w-full max-w-3xl">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-4 text-5xl"
            style={{
              background: "linear-gradient(135deg, rgba(160,120,255,0.2), rgba(0,212,255,0.15))",
              border: "1px solid rgba(160,120,255,0.3)",
              boxShadow: "0 0 40px rgba(160,120,255,0.2)",
            }}
            aria-hidden="true"
          >
            🌙
          </div>
          <h1
            className="text-3xl font-extrabold mb-2"
            style={{ color: "var(--text-primary)" }}
          >
            Луны{" "}
            <span style={{ color: "#c084fc", textShadow: "0 0 16px rgba(192,132,252,0.5)" }}>
              Kosmogram
            </span>
          </h1>
          <p className="text-base" style={{ color: "var(--text-secondary)" }}>
            Внутренняя валюта для поддержки авторов и покупок
          </p>
        </div>

        {/* ── Balance card ─────────────────────────────────────────────────── */}
        <div
          className="glass rounded-2xl p-6 mb-8 flex items-center justify-between"
          style={{
            background: "linear-gradient(135deg, rgba(160,120,255,0.12), rgba(0,212,255,0.08))",
            border: "1px solid rgba(160,120,255,0.25)",
            boxShadow: "0 4px 24px rgba(160,120,255,0.1)",
          }}
        >
          <div>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Ваш баланс
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-4xl" aria-hidden="true">🌙</span>
              <span
                className="text-4xl font-extrabold"
                style={{ color: "var(--text-primary)" }}
                aria-label={`${balance} лун`}
              >
                {balance.toLocaleString("ru-RU")}
              </span>
            </div>
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              лун
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150"
              style={{
                background: "linear-gradient(135deg, #c084fc, #7b5ea7)",
                color: "white",
                boxShadow: "0 0 12px rgba(192,132,252,0.4)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(192,132,252,0.6)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 12px rgba(192,132,252,0.4)"; }}
              aria-label="История транзакций"
            >
              История
            </button>
            <button
              type="button"
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
              style={{
                color: "var(--color-cyan)",
                border: "1px solid rgba(0,212,255,0.3)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              aria-label="Отправить луны"
            >
              Отправить
            </button>
          </div>
        </div>

        {/* ── Packages ─────────────────────────────────────────────────────── */}
        <h2
          className="text-lg font-bold mb-4"
          style={{ color: "var(--text-primary)" }}
        >
          Купить луны
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 mb-10">
          {LUNES_PACKAGES.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} onBuy={handleBuy} />
          ))}
        </div>

        {/* ── What are lunes ───────────────────────────────────────────────── */}
        <h2
          className="text-lg font-bold mb-4"
          style={{ color: "var(--text-primary)" }}
        >
          Зачем нужны луны?
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-8">
          {LUNES_USES.map((use) => (
            <div
              key={use.title}
              className="glass flex items-start gap-3 rounded-xl p-4"
              style={{
                background: "var(--glass-card)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <span className="text-2xl flex-shrink-0" aria-hidden="true">{use.icon}</span>
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {use.title}
                </p>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {use.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Info banner ──────────────────────────────────────────────────── */}
        <div
          className="flex items-start gap-3 px-4 py-3.5 rounded-2xl"
          style={{
            background: "rgba(192,132,252,0.06)",
            border: "1px solid rgba(192,132,252,0.15)",
          }}
        >
          <span className="text-xl flex-shrink-0 mt-0.5" aria-hidden="true">🌙</span>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Луны — невозвратная внутренняя валюта Kosmogram. Они не являются
            электронными деньгами и не могут быть обменяны обратно на рубли.
            Покупая луны, вы соглашаетесь с{" "}
            <a href="/privacy" className="underline" style={{ color: "#c084fc" }}>
              условиями использования
            </a>
            .
          </p>
        </div>
      </div>

      {/* Moon burst animation on purchase */}
      {showBurst && (
        <MoonBurst onDone={() => setShowBurst(false)} />
      )}
    </div>
  );
}
