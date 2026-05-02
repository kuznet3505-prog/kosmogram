"use client";

import { useState } from "react";
import type { Badge } from "@/lib/developerBadge";

interface UserBadgeProps {
  badge: Badge;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

export function UserBadge({ badge, size = "md", showLabel = true }: UserBadgeProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const sizeStyles = {
    sm: { fontSize: 12, px: "6px", py: "2px", emojiSize: 11, gap: "3px", borderRadius: "6px" },
    md: { fontSize: 11, px: "8px", py: "3px", emojiSize: 12, gap: "4px", borderRadius: "8px" },
    lg: { fontSize: 13, px: "10px", py: "4px", emojiSize: 14, gap: "5px", borderRadius: "10px" },
  }[size];

  return (
    <div className="relative inline-flex" style={{ verticalAlign: "middle" }}>
      <span
        className="inline-flex items-center font-bold cursor-default select-none"
        style={{
          background: badge.color,
          color: "white",
          fontSize: sizeStyles.fontSize,
          padding: `${sizeStyles.py} ${sizeStyles.px}`,
          borderRadius: sizeStyles.borderRadius,
          gap: sizeStyles.gap,
          boxShadow: `0 0 10px ${badge.glow}`,
          whiteSpace: "nowrap",
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        aria-label={`${badge.label} — ${badge.description}`}
      >
        <span style={{ fontSize: sizeStyles.emojiSize }} aria-hidden="true">
          {badge.emoji}
        </span>
        {showLabel && badge.label}
      </span>

      {/* Tooltip */}
      {showTooltip && (
        <div
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-xl text-xs whitespace-nowrap z-50 pointer-events-none"
          style={{
            background: "rgba(8,10,30,0.97)",
            border: `1px solid ${badge.glow.replace("0.6", "0.4")}`,
            color: "var(--text-primary)",
            boxShadow: `0 4px 20px rgba(0,0,0,0.6), 0 0 12px ${badge.glow}`,
          }}
          role="tooltip"
        >
          <span className="font-semibold" style={{ color: "white" }}>
            {badge.emoji} {badge.label}
          </span>
          <br />
          <span style={{ color: "var(--text-secondary)" }}>{badge.description}</span>
          {/* Arrow */}
          <div
            className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0"
            style={{
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: `5px solid rgba(8,10,30,0.97)`,
            }}
            aria-hidden="true"
          />
        </div>
      )}
    </div>
  );
}
