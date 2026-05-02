"use client";

import { useEffect, useState } from "react";
import type { Subscription } from "@/lib/subscriptionStore";

interface PurchaseSuccessModalProps {
  subscription: Subscription;
  onClose: () => void;
}

const PLAN_PERKS: Record<string, string[]> = {
  star: [
    "Значок ⭐ рядом с именем",
    "Файлы до 4 ГБ",
    "Анимированный аватар",
    "Уникальные стикеры",
    "Без рекламы",
  ],
  star_plus: [
    "Значок ⭐ рядом с именем",
    "Файлы до 8 ГБ",
    "Голос в текст",
    "Папки без лимита",
    "Ускоренная загрузка",
    "Эксклюзивные темы",
  ],
  orbit: [
    "Значок ⭐ рядом с именем",
    "Файлы до 16 ГБ",
    "Бизнес-профиль",
    "Автоответы и шаблоны",
    "Аналитика канала",
    "Выделенный менеджер",
  ],
};

export function PurchaseSuccessModal({ subscription, onClose }: PurchaseSuccessModalProps) {
  const [visible, setVisible] = useState(false);
  const [starCount, setStarCount] = useState(0);

  // Animate in
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Animate star counter
  useEffect(() => {
    let i = 0;
    const target = 12;
    const interval = setInterval(() => {
      i++;
      setStarCount(i);
      if (i >= target) clearInterval(interval);
    }, 60);
    return () => clearInterval(interval);
  }, []);

  const perks = PLAN_PERKS[subscription.planId ?? "star"] ?? [];

  const expiresFormatted = subscription.expiresAt
    ? subscription.expiresAt.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(8px)",
        opacity: visible ? 1 : 0,
        transition: "opacity 0.3s ease",
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Подписка оформлена"
    >
      <div
        className="w-full max-w-sm rounded-3xl overflow-hidden flex flex-col items-center text-center"
        style={{
          background: "linear-gradient(160deg, rgba(15,10,40,0.98), rgba(8,8,25,0.98))",
          border: "1px solid rgba(245,197,24,0.3)",
          boxShadow: "0 0 60px rgba(245,197,24,0.15), 0 20px 60px rgba(0,0,0,0.8)",
          transform: visible ? "scale(1) translateY(0)" : "scale(0.9) translateY(20px)",
          transition: "transform 0.35s cubic-bezier(0.34,1.56,0.64,1)",
        }}
      >
        {/* Gold header band */}
        <div
          className="w-full py-8 px-6 flex flex-col items-center"
          style={{
            background: "linear-gradient(160deg, rgba(245,197,24,0.15), rgba(255,140,0,0.08))",
            borderBottom: "1px solid rgba(245,197,24,0.15)",
          }}
        >
          {/* Animated stars burst */}
          <div className="relative w-20 h-20 mb-3" aria-hidden="true">
            {/* Outer glow */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(245,197,24,0.3) 0%, transparent 70%)",
                animation: "pulse 2s ease-in-out infinite",
              }}
            />
            {/* Main star icon */}
            <div
              className="absolute inset-2 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #f5c518, #ff8c00)",
                boxShadow: "0 0 24px rgba(245,197,24,0.6)",
              }}
            >
              <svg viewBox="0 0 24 24" fill="white" className="w-9 h-9">
                <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
              </svg>
            </div>
            {/* Orbiting mini stars */}
            {[0,60,120,180,240,300].map((deg, i) => (
              <div
                key={i}
                className="absolute w-2 h-2"
                style={{
                  top: "50%",
                  left: "50%",
                  transform: `rotate(${deg}deg) translateX(36px) translateY(-50%)`,
                  animation: `spin ${3 + i * 0.3}s linear infinite`,
                }}
              >
                <svg viewBox="0 0 24 24" fill="#f5c518" className="w-2 h-2" opacity={0.7}>
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                </svg>
              </div>
            ))}
          </div>

          <h2
            className="text-2xl font-extrabold mb-1"
            style={{ color: "#f5c518", textShadow: "0 0 20px rgba(245,197,24,0.5)" }}
          >
            Добро пожаловать!
          </h2>
          <p className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            {subscription.planName} активирован
          </p>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
            Действует до {expiresFormatted}
          </p>
        </div>

        {/* Perks list */}
        <div className="w-full px-6 py-5">
          <p className="text-xs font-medium mb-3 text-left" style={{ color: "var(--text-secondary)" }}>
            Теперь тебе доступно:
          </p>
          <ul className="flex flex-col gap-2 text-left">
            {perks.map((perk) => (
              <li key={perk} className="flex items-center gap-2 text-sm">
                <span style={{ color: "#f5c518" }} aria-hidden="true">⭐</span>
                <span style={{ color: "var(--text-primary)" }}>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Star counter fun fact */}
        <div
          className="mx-6 mb-5 px-4 py-3 rounded-xl w-[calc(100%-3rem)]"
          style={{
            background: "rgba(245,197,24,0.07)",
            border: "1px solid rgba(245,197,24,0.15)",
          }}
        >
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Ты уже{" "}
            <span className="font-bold" style={{ color: "#f5c518" }}>
              {starCount.toLocaleString("ru-RU")}
            </span>{" "}
            из тысяч пользователей Kosmo Star 🚀
          </p>
        </div>

        {/* CTA */}
        <div className="px-6 pb-6 w-full">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-150"
            style={{
              background: "linear-gradient(135deg, #f5c518, #ff8c00)",
              color: "#0a0a1a",
              boxShadow: "0 0 20px rgba(245,197,24,0.4)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = "0 0 30px rgba(245,197,24,0.6)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "0 0 20px rgba(245,197,24,0.4)";
            }}
          >
            Начать пользоваться ✨
          </button>
        </div>
      </div>
    </div>
  );
}
