"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Message {
  id: string;
  text: string;
  type: "text" | "emoji" | "sticker" | "gif";
  sender: "me" | "them";
  timestamp: Date;
  status?: "sent" | "delivered" | "read";
  replyTo?: { id: string; text: string; sender: string };
  edited?: boolean;
  deleted?: boolean;
}

// ─── Status checkmarks ────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: Message["status"] }) {
  if (!status) return null;
  if (status === "sent") {
    return (
      <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5 flex-shrink-0"
        style={{ color: "rgba(255,255,255,0.4)" }} aria-label="Отправлено">
        <path d="M3 8l4 4 6-7" stroke="currentColor" strokeWidth={1.8}
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (status === "delivered") {
    return (
      <svg viewBox="0 0 20 16" fill="none" className="w-4 h-3.5 flex-shrink-0"
        style={{ color: "rgba(255,255,255,0.4)" }} aria-label="Доставлено">
        <path d="M1 8l4 4 6-7" stroke="currentColor" strokeWidth={1.8}
          strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 8l4 4 6-7" stroke="currentColor" strokeWidth={1.8}
          strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 16" fill="none" className="w-4 h-3.5 flex-shrink-0"
      style={{ color: "var(--color-cyan)", filter: "drop-shadow(0 0 4px rgba(0,212,255,0.6))" }}
      aria-label="Прочитано">
      <path d="M1 8l4 4 6-7" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 8l4 4 6-7" stroke="currentColor" strokeWidth={1.8}
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Reaction bar ─────────────────────────────────────────────────────────────

const QUICK_REACTIONS = ["❤️", "😂", "👍", "🔥", "😮", "😢"];

function ReactionBar({ onReact }: { onReact: (emoji: string) => void }) {
  return (
    <div
      className="absolute -top-9 flex items-center gap-0.5 px-2 py-1.5 rounded-full z-10"
      style={{
        background: "rgba(8,10,30,0.95)",
        border: "1px solid var(--border-subtle)",
        backdropFilter: "blur(12px)",
        boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
      }}
      role="toolbar"
      aria-label="Быстрые реакции"
    >
      {QUICK_REACTIONS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          onClick={() => onReact(emoji)}
          className="w-7 h-7 rounded-full flex items-center justify-center text-lg
            transition-transform duration-100 hover:scale-125"
          aria-label={`Реакция ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

// ─── Context Menu ─────────────────────────────────────────────────────────────

interface ContextMenuProps {
  x: number;
  y: number;
  isMe: boolean;
  canEdit: boolean;
  onReply: () => void;
  onForward: () => void;
  onEdit: () => void;
  onPin: () => void;
  onDeleteForMe: () => void;
  onDeleteForAll: () => void;
  onCopy: () => void;
  onClose: () => void;
}

function ContextMenu({
  x, y, isMe, canEdit,
  onReply, onForward, onEdit, onPin,
  onDeleteForMe, onDeleteForAll, onCopy, onClose,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [showDeleteSub, setShowDeleteSub] = useState(false);

  // Adjust position so menu stays in viewport
  const [pos, setPos] = useState({ x, y });
  useEffect(() => {
    if (!menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let nx = x;
    let ny = y;
    if (x + rect.width > vw) nx = vw - rect.width - 8;
    if (y + rect.height > vh) ny = vh - rect.height - 8;
    setPos({ x: nx, y: ny });
  }, [x, y]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const menuItemStyle = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "8px 14px",
    cursor: "pointer",
    borderRadius: "8px",
    fontSize: "13px",
    color: "var(--text-primary)",
    transition: "background 0.12s",
    userSelect: "none" as const,
  };

  function MenuItem({
    icon, label, onClick, danger = false,
  }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
    return (
      <div
        role="menuitem"
        tabIndex={0}
        style={{ ...menuItemStyle, color: danger ? "#ff5c5c" : "var(--text-primary)" }}
        onClick={onClick}
        onKeyDown={(e) => e.key === "Enter" && onClick()}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.background = danger
            ? "rgba(255,92,92,0.12)"
            : "rgba(0,212,255,0.10)";
          (e.currentTarget as HTMLDivElement).style.color = danger ? "#ff5c5c" : "var(--color-cyan)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.background = "transparent";
          (e.currentTarget as HTMLDivElement).style.color = danger ? "#ff5c5c" : "var(--text-primary)";
        }}
      >
        <span style={{ width: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {icon}
        </span>
        {label}
      </div>
    );
  }

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Действия с сообщением"
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        zIndex: 9999,
        background: "rgba(8,10,30,0.97)",
        border: "1px solid rgba(100,120,255,0.12)",
        borderRadius: "12px",
        padding: "6px",
        minWidth: "180px",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(100,120,255,0.06)",
      }}
    >
      <MenuItem
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 0 0-4-4H4"/></svg>}
        label="Ответить"
        onClick={() => { onReply(); onClose(); }}
      />
      <MenuItem
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/></svg>}
        label="Переслать"
        onClick={() => { onForward(); onClose(); }}
      />
      {isMe && canEdit && (
        <MenuItem
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>}
          label="Редактировать"
          onClick={() => { onEdit(); onClose(); }}
        />
      )}
      <MenuItem
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>}
        label="Закрепить"
        onClick={() => { onPin(); onClose(); }}
      />
      <MenuItem
        icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
        label="Копировать текст"
        onClick={() => { onCopy(); onClose(); }}
      />
      {/* Divider */}
      <div style={{ height: 1, background: "rgba(100,120,255,0.10)", margin: "4px 8px" }} />
      {/* Delete with submenu */}
      <div style={{ position: "relative" }}>
        <div
          role="menuitem"
          tabIndex={0}
          style={{ ...menuItemStyle, color: "#ff5c5c", justifyContent: "space-between" }}
          onClick={() => setShowDeleteSub((v) => !v)}
          onKeyDown={(e) => e.key === "Enter" && setShowDeleteSub((v) => !v)}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.background = "rgba(255,92,92,0.12)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.background = "transparent";
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </span>
            Удалить
          </span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><polyline points="9 18 15 12 9 6"/></svg>
        </div>
        {showDeleteSub && (
          <div
            style={{
              position: "absolute",
              left: "100%",
              top: 0,
              marginLeft: 4,
              background: "rgba(8,10,30,0.97)",
              border: "1px solid rgba(100,120,255,0.12)",
              borderRadius: "10px",
              padding: "6px",
              minWidth: "150px",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
              zIndex: 10000,
            }}
          >
            <MenuItem
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>}
              label="У меня"
              onClick={() => { onDeleteForMe(); onClose(); }}
              danger
            />
            <MenuItem
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
              label="У всех"
              onClick={() => { onDeleteForAll(); onClose(); }}
              danger
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface MessageBubbleProps {
  message: Message;
  prevMessage?: Message;
  onReply: (msg: Message) => void;
  onEdit: (msg: Message) => void;
  onDelete: (msgId: string, forAll: boolean) => void;
  onPin: (msg: Message) => void;
  onForward: (msg: Message) => void;
  isHighlighted?: boolean;
  highlightRef?: React.RefObject<HTMLDivElement | null>;
}

export function MessageBubble({
  message,
  prevMessage,
  onReply,
  onEdit,
  onDelete,
  onPin,
  onForward,
  isHighlighted,
  highlightRef,
}: MessageBubbleProps) {
  const [showReactions, setShowReactions] = useState(false);
  const [reactions, setReactions] = useState<string[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const isMe = message.sender === "me";
  const isLargeEmoji = message.type === "emoji" || message.type === "sticker";

  // Group: same sender as previous message (within 2 min)
  const isGrouped =
    prevMessage &&
    prevMessage.sender === message.sender &&
    message.timestamp.getTime() - prevMessage.timestamp.getTime() < 2 * 60 * 1000;

  // Can edit: own message within 48h
  const canEdit =
    isMe &&
    Date.now() - message.timestamp.getTime() < 48 * 60 * 60 * 1000;

  const time = message.timestamp.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const exactTime = message.timestamp.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  function handleReact(emoji: string) {
    setReactions((prev) =>
      prev.includes(emoji) ? prev.filter((e) => e !== emoji) : [...prev, emoji]
    );
    setShowReactions(false);
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }

  function handleLongPressStart(e: React.TouchEvent) {
    const touch = e.touches[0];
    longPressTimer.current = setTimeout(() => {
      setContextMenu({ x: touch.clientX, y: touch.clientY });
    }, 500);
  }

  function handleLongPressEnd() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(message.text).catch(() => {});
  }

  function handleDeleteForMe() {
    setIsDeleting(true);
    setTimeout(() => onDelete(message.id, false), 300);
  }

  function handleDeleteForAll() {
    setIsDeleting(true);
    setTimeout(() => onDelete(message.id, true), 300);
  }

  if (message.deleted) return null;

  return (
    <div
      ref={highlightRef as React.RefObject<HTMLDivElement>}
      className={`flex ${isMe ? "justify-end" : "justify-start"} group`}
      style={{
        marginBottom: isGrouped ? "2px" : "8px",
        transition: "opacity 0.3s, transform 0.3s",
        opacity: isDeleting ? 0 : 1,
        transform: isDeleting ? "scale(0.95)" : "scale(1)",
      }}
    >
      {/* Avatar for "them" — only show if not grouped */}
      {!isMe && (
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mr-2 self-end"
          style={{
            background: "linear-gradient(135deg, rgba(74,26,138,0.6), rgba(0,212,255,0.3))",
            border: "1px solid rgba(100,120,255,0.2)",
            fontSize: 11,
            color: "var(--text-primary)",
            visibility: isGrouped ? "hidden" : "visible",
          }}
          aria-hidden="true"
        >
          А
        </div>
      )}

      <div
        className={`relative max-w-[75%] ${isMe ? "items-end" : "items-start"} flex flex-col`}
      >
        {/* Reaction bar on hover */}
        {showReactions && (
          <div
            className={`${isMe ? "right-0" : "left-0"} absolute`}
            style={{ bottom: "100%", marginBottom: 4 }}
          >
            <ReactionBar onReact={handleReact} />
          </div>
        )}

        {/* Reply quote */}
        {message.replyTo && (
          <div
            className={`px-3 py-1.5 rounded-t-xl mb-0.5 text-xs max-w-full ${
              isMe ? "rounded-bl-xl" : "rounded-br-xl"
            }`}
            style={{
              background: isMe ? "rgba(20,30,80,0.6)" : "rgba(15,20,60,0.6)",
              borderLeft: "2px solid var(--color-cyan)",
            }}
          >
            <p className="font-semibold truncate" style={{ color: "var(--color-cyan)" }}>
              {message.replyTo.sender}
            </p>
            <p className="truncate" style={{ color: "var(--text-secondary)" }}>
              {message.replyTo.text}
            </p>
          </div>
        )}

        {/* Bubble */}
        <div
          ref={bubbleRef}
          className={`
            relative px-3 py-2 bubble-animate cursor-pointer select-text
            ${isLargeEmoji ? "bg-transparent px-1 py-1" : ""}
            ${message.replyTo
              ? isMe ? "rounded-b-2xl rounded-tl-2xl" : "rounded-b-2xl rounded-tr-2xl"
              : "rounded-2xl"}
            ${isMe ? "rounded-br-sm" : "rounded-bl-sm"}
          `}
          style={isLargeEmoji ? {} : {
            background: isHighlighted
              ? "rgba(0,212,255,0.18)"
              : isMe
                ? "var(--glass-bubble-out)"
                : "var(--glass-bubble-in)",
            backdropFilter: "blur(12px) saturate(180%)",
            WebkitBackdropFilter: "blur(12px) saturate(180%)",
            border: isHighlighted
              ? "1px solid rgba(0,212,255,0.5)"
              : isMe
                ? "1px solid var(--border-bubble-out)"
                : "1px solid var(--border-bubble-in)",
            transition: "background 0.2s, border-color 0.2s",
          }}
          onContextMenu={handleContextMenu}
          onTouchStart={handleLongPressStart}
          onTouchEnd={handleLongPressEnd}
          onTouchMove={handleLongPressEnd}
          onDoubleClick={() => setShowReactions((v) => !v)}
          onMouseLeave={() => setShowReactions(false)}
        >
          {/* Message content */}
          {isLargeEmoji ? (
            <span className="text-5xl leading-none select-none" role="img">
              {message.text}
            </span>
          ) : (
            <p
              className="text-sm leading-relaxed break-words"
              style={{ color: "var(--text-primary)" }}
            >
              {message.text}
            </p>
          )}

          {/* Time + status */}
          {!isLargeEmoji && (
            <div className={`flex items-center gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
              {message.edited && (
                <span className="text-[10px]" style={{ color: "var(--text-secondary)" }}>
                  изменено
                </span>
              )}
              <span
                className="text-[10px] cursor-default"
                style={{ color: "var(--text-secondary)" }}
                title={exactTime}
              >
                {time}
              </span>
              {isMe && <StatusIcon status={message.status} />}
            </div>
          )}
        </div>

        {/* Time for large emoji */}
        {isLargeEmoji && (
          <div className={`flex items-center gap-1 mt-0.5 ${isMe ? "justify-end" : "justify-start"}`}>
            <span
              className="text-[10px]"
              style={{ color: "var(--text-secondary)" }}
              title={exactTime}
            >
              {time}
            </span>
            {isMe && <StatusIcon status={message.status} />}
          </div>
        )}

        {/* Reactions */}
        {reactions.length > 0 && (
          <div
            className="flex gap-0.5 mt-0.5 flex-wrap"
            style={{ justifyContent: isMe ? "flex-end" : "flex-start" }}
          >
            {reactions.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleReact(emoji)}
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs transition-all"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
                aria-label={`Убрать реакцию ${emoji}`}
              >
                {emoji}
                <span style={{ color: "var(--text-secondary)", fontSize: 10 }}>1</span>
              </button>
            ))}
          </div>
        )}

        {/* Hover actions */}
        <div
          className={`
            absolute top-1/2 -translate-y-1/2 flex gap-1
            opacity-0 group-hover:opacity-100 transition-opacity duration-150
            ${isMe ? "-left-16" : "-right-16"}
          `}
        >
          <button
            type="button"
            onClick={() => onReply(message)}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: "rgba(8,10,30,0.9)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            aria-label="Ответить"
            title="Ответить"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
              <polyline points="9 17 4 12 9 7" />
              <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setShowReactions((v) => !v)}
            className="w-7 h-7 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: "rgba(8,10,30,0.9)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
            aria-label="Реакция"
            title="Реакция"
          >
            <span className="text-sm" aria-hidden="true">😊</span>
          </button>
        </div>
      </div>

      {/* Context menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          isMe={isMe}
          canEdit={canEdit}
          onReply={() => onReply(message)}
          onForward={() => onForward(message)}
          onEdit={() => onEdit(message)}
          onPin={() => onPin(message)}
          onDeleteForMe={handleDeleteForMe}
          onDeleteForAll={handleDeleteForAll}
          onCopy={handleCopy}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}
