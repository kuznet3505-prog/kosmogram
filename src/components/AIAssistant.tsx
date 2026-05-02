"use client";

import { useState, useRef, useEffect } from "react";
import { useSubscription } from "@/hooks/useSubscription";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  typing?: boolean;
}

interface AIAssistantProps {
  open: boolean;
  onClose: () => void;
  /** Optional chat context for summarization */
  chatContext?: string;
}

// ─── Mock AI responses ────────────────────────────────────────────────────────

const MOCK_RESPONSES: Record<string, string> = {
  summarize:
    "📋 Краткое содержание чата:\n\nОбсуждалась предстоящая стыковка с космической станцией. Участники договорились о времени встречи и подготовке скафандров. Также упоминались новые снимки с телескопа.",
  translate:
    "🌐 Перевод выполнен. Выберите язык перевода: английский, китайский, испанский или другой — просто напишите мне.",
  grammar:
    "✅ Текст проверен. Найдено 2 опечатки и 1 пунктуационная ошибка. Исправленная версия готова.",
  default:
    "🤖 Я Kosmo AI — ваш умный помощник в Kosmogram. Я могу суммировать переписку, переводить тексты, исправлять грамматику и отвечать на вопросы. Чем могу помочь?",
};

function getMockResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("суммир") || lower.includes("краткое")) return MOCK_RESPONSES.summarize;
  if (lower.includes("перевод") || lower.includes("перевести")) return MOCK_RESPONSES.translate;
  if (lower.includes("грамматик") || lower.includes("исправ")) return MOCK_RESPONSES.grammar;
  return `💬 Понял ваш запрос: «${input}». Обрабатываю информацию из чата и готовлю ответ... Это демо-режим, в реальном приложении здесь будет полноценный AI.`;
}

// ─── Quick action button ──────────────────────────────────────────────────────

function QuickAction({
  icon,
  label,
  onClick,
  locked,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  locked?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={locked}
      className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150 text-left"
      style={{
        background: locked ? "rgba(255,255,255,0.03)" : "rgba(0,212,255,0.08)",
        border: locked ? "1px solid var(--border-subtle)" : "1px solid rgba(0,212,255,0.2)",
        color: locked ? "var(--text-secondary)" : "var(--text-primary)",
        cursor: locked ? "not-allowed" : "pointer",
        opacity: locked ? 0.6 : 1,
      }}
      onMouseEnter={(e) => {
        if (!locked) {
          e.currentTarget.style.background = "rgba(0,212,255,0.15)";
          e.currentTarget.style.borderColor = "rgba(0,212,255,0.4)";
        }
      }}
      onMouseLeave={(e) => {
        if (!locked) {
          e.currentTarget.style.background = "rgba(0,212,255,0.08)";
          e.currentTarget.style.borderColor = "rgba(0,212,255,0.2)";
        }
      }}
      aria-label={label}
    >
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
      {locked && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
          strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 ml-auto flex-shrink-0"
          style={{ color: "#f5c518" }} aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      )}
    </button>
  );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3" aria-label="Kosmo AI печатает">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{
            background: "var(--color-cyan)",
            animation: `bounce-dot 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function AIAssistant({ open, onClose, chatContext }: AIAssistantProps) {
  const { isActive } = useSubscription();
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: MOCK_RESPONSES.default,
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function sendMessage(text: string) {
    if (!text.trim()) return;

    const userMsg: AIMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const aiMsg: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: getMockResponse(text),
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 1200 + Math.random() * 800);
  }

  function handleQuickAction(action: "summarize" | "translate" | "grammar") {
    const labels = {
      summarize: "Суммировать чат",
      translate: "Перевести последнее сообщение",
      grammar: "Исправить грамматику",
    };
    sendMessage(labels[action]);
  }

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(2px)" }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="glass fixed right-0 top-0 bottom-0 z-50 flex flex-col"
        style={{
          width: "min(380px, 100vw)",
          background: "rgba(8,10,30,0.97)",
          borderLeft: "1px solid var(--border-subtle)",
          backdropFilter: "blur(20px)",
          animation: "slide-in-right 0.25s ease-out",
        }}
        role="dialog"
        aria-label="Kosmo AI Ассистент"
        aria-modal="true"
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 px-4 py-4 flex-shrink-0"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #f5c518, #ff8c00)",
              boxShadow: "0 0 16px rgba(245,197,24,0.4)",
            }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
              <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Kosmo AI
            </p>
            <p className="text-xs" style={{ color: "var(--color-cyan)" }}>
              Онлайн · Готов помочь
            </p>
          </div>
          {!isActive && (
            <span
              className="text-[10px] px-2 py-1 rounded-full font-semibold flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, rgba(245,197,24,0.2), rgba(255,140,0,0.15))",
                color: "#f5c518",
                border: "1px solid rgba(245,197,24,0.4)",
              }}
            >
              Kosmo Star
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors flex-shrink-0"
            style={{ color: "var(--text-secondary)", background: "rgba(255,255,255,0.05)" }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-primary)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            aria-label="Закрыть"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Quick actions */}
        <div
          className="flex-shrink-0 px-4 py-3 grid grid-cols-1 gap-2"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-1"
            style={{ color: "var(--text-secondary)" }}>
            Быстрые действия
          </p>
          <QuickAction
            icon="📋"
            label="Суммировать чат"
            onClick={() => handleQuickAction("summarize")}
          />
          <QuickAction
            icon="🌐"
            label="Перевести"
            onClick={() => handleQuickAction("translate")}
            locked={!isActive}
          />
          <QuickAction
            icon="✏️"
            label="Исправить грамматику"
            onClick={() => handleQuickAction("grammar")}
            locked={!isActive}
          />
        </div>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(100,120,255,0.2) transparent" }}
          aria-live="polite"
          aria-label="Диалог с AI"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mr-2 mt-0.5"
                  style={{
                    background: "linear-gradient(135deg, #f5c518, #ff8c00)",
                    boxShadow: "0 0 8px rgba(245,197,24,0.3)",
                  }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                    <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                  </svg>
                </div>
              )}
              <div
                className="max-w-[80%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed whitespace-pre-line"
                style={
                  msg.role === "user"
                    ? {
                        background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(123,94,167,0.2))",
                        border: "1px solid rgba(0,212,255,0.25)",
                        color: "var(--text-primary)",
                        borderBottomRightRadius: 4,
                      }
                    : {
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid var(--border-subtle)",
                        color: "var(--text-primary)",
                        borderBottomLeftRadius: 4,
                      }
                }
              >
                {msg.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mr-2 mt-0.5"
                style={{ background: "linear-gradient(135deg, #f5c518, #ff8c00)" }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="white" className="w-3.5 h-3.5">
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
                </svg>
              </div>
              <div
                className="rounded-2xl"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  borderBottomLeftRadius: 4,
                }}
              >
                <TypingDots />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div
          className="flex-shrink-0 px-4 py-3"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          {!isActive && (
            <div
              className="mb-3 px-3 py-2 rounded-xl text-xs text-center"
              style={{
                background: "rgba(245,197,24,0.08)",
                border: "1px solid rgba(245,197,24,0.2)",
                color: "#f5c518",
              }}
            >
              Некоторые функции доступны только в{" "}
              <span className="font-semibold">Kosmo Star ⭐</span>
            </div>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спросите Kosmo AI..."
              className="flex-1 rounded-xl px-3 py-2.5 text-sm"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              aria-label="Сообщение для Kosmo AI"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-150"
              style={{
                background: input.trim() && !isTyping
                  ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
                  : "rgba(255,255,255,0.06)",
                boxShadow: input.trim() && !isTyping ? "0 0 10px rgba(0,212,255,0.4)" : "none",
                cursor: input.trim() && !isTyping ? "pointer" : "not-allowed",
              }}
              aria-label="Отправить"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
        @keyframes bounce-dot {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
      `}</style>
    </>
  );
}
