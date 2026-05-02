/**
 * Developer / special role badges for Kosmogram.
 * Architect badge is reserved for the creator — Vesta.
 */

export interface Badge {
  id: string;
  label: string;
  emoji: string;
  color: string;
  glow: string;
  description: string;
}

export const BADGES: Record<string, Badge> = {
  architect: {
    id: "architect",
    label: "Architect",
    emoji: "🌌",
    color: "linear-gradient(135deg, #c084fc, #7b5ea7)",
    glow: "rgba(192,132,252,0.6)",
    description: "Создатель и архитектор Kosmogram",
  },
  developer: {
    id: "developer",
    label: "Developer",
    emoji: "🔧",
    color: "linear-gradient(135deg, #00d4ff, #0ea5e9)",
    glow: "rgba(0,212,255,0.6)",
    description: "Разработчик Kosmogram",
  },
  moderator: {
    id: "moderator",
    label: "Moderator",
    emoji: "🛡️",
    color: "linear-gradient(135deg, #22c55e, #16a34a)",
    glow: "rgba(34,197,94,0.5)",
    description: "Модератор сообщества",
  },
};

/** Users with special badges — keyed by username */
export const SPECIAL_USERS: Record<string, keyof typeof BADGES> = {
  "vesta":        "architect",
  "cosmonaut_42": "architect", // default profile username
};

export function getBadgeForUser(username: string): Badge | null {
  const key = username.toLowerCase();
  const badgeId = SPECIAL_USERS[key];
  return badgeId ? BADGES[badgeId] : null;
}
