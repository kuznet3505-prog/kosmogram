"use client";

import { useRef } from "react";
import Image from "next/image";
import { validateImageFile } from "@/lib/moderation";
import { showModerationToast } from "@/components/ModerationToast";

interface BannerUploadProps {
  bannerUrl: string | null;
  onBannerChange: (url: string) => void;
  editable?: boolean;
  height?: number;
  defaultGradient?: string;
}

export function BannerUpload({
  bannerUrl,
  onBannerChange,
  editable = false,
  height = 160,
  defaultGradient = "linear-gradient(135deg, #0d0d2b 0%, #1a0a3d 50%, #0a0a1a 100%)",
}: BannerUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    const result = validateImageFile(file);
    if (!result.ok) {
      showModerationToast(result.reason, "error");
      return;
    }
    onBannerChange(URL.createObjectURL(file));
  }

  return (
    <div
      className="relative group overflow-hidden w-full flex-shrink-0"
      style={{ height }}
    >
      {bannerUrl ? (
        <Image
          src={bannerUrl}
          alt="Баннер"
          fill
          className="object-cover"
          unoptimized
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: defaultGradient }}
        >
          {/* Decorative nebula blobs */}
          <div
            className="absolute top-4 left-1/4 w-28 h-28 rounded-full blur-3xl"
            style={{ background: "rgba(100,60,200,0.25)" }}
            aria-hidden="true"
          />
          <div
            className="absolute bottom-3 right-1/3 w-20 h-20 rounded-full blur-2xl"
            style={{ background: "rgba(0,212,255,0.12)" }}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Upload overlay — only when editable */}
      {editable && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            aria-label="Сменить баннер"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2
              bg-black/50 opacity-0 group-hover:opacity-100
              transition-opacity duration-200
              focus-visible:opacity-100 focus-visible:outline-none
              focus-visible:ring-2 focus-visible:ring-[#00d4ff]"
          >
            <svg
              viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth={1.8}
              strokeLinecap="round" strokeLinejoin="round"
              className="w-8 h-8 drop-shadow-[0_0_6px_rgba(0,212,255,0.8)]"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span className="text-xs font-semibold text-[#00d4ff]
              drop-shadow-[0_0_6px_rgba(0,212,255,0.8)]">
              Сменить баннер
            </span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            aria-hidden="true"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
              e.target.value = "";
            }}
          />
        </>
      )}
    </div>
  );
}
