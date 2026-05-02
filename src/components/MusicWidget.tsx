"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Track {
  title: string;
  artist: string;
  coverUrl: string | null;
  audioUrl: string | null;
}

// ─── Animated sound bars ──────────────────────────────────────────────────────

function SoundBars({ playing }: { playing: boolean }) {
  const bars = [3, 5, 4, 6, 3, 5, 4];
  return (
    <div className="flex items-end gap-[2px] h-4" aria-hidden="true">
      {bars.map((h, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full"
          style={{
            height: playing ? `${h * 2}px` : "4px",
            background: "var(--color-cyan)",
            boxShadow: playing ? "0 0 4px var(--color-cyan-glow)" : "none",
            transition: "height 0.15s ease",
            animation: playing
              ? `soundbar ${0.5 + i * 0.07}s ease-in-out infinite alternate`
              : "none",
          }}
        />
      ))}
      <style>{`
        @keyframes soundbar {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({
  current,
  total,
  onChange,
}: {
  current: number;
  total: number;
  onChange: (v: number) => void;
}) {
  const pct = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="relative w-full h-1 rounded-full cursor-pointer group/bar"
      style={{ background: "rgba(255,255,255,0.12)" }}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        onChange(ratio * total);
      }}
      role="slider"
      aria-label="Прогресс трека"
      aria-valuenow={Math.round(current)}
      aria-valuemin={0}
      aria-valuemax={Math.round(total)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onChange(Math.min(current + 5, total));
        if (e.key === "ArrowLeft")  onChange(Math.max(current - 5, 0));
      }}
    >
      <div
        className="h-full rounded-full transition-all duration-100"
        style={{
          width: `${pct}%`,
          background: "linear-gradient(90deg, var(--color-cyan), #7b5ea7)",
          boxShadow: "0 0 6px rgba(0,212,255,0.4)",
        }}
      />
      {/* Thumb */}
      <div
        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover/bar:opacity-100 transition-opacity"
        style={{
          left: `calc(${pct}% - 6px)`,
          background: "var(--color-cyan)",
          boxShadow: "0 0 8px rgba(0,212,255,0.7)",
        }}
      />
    </div>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

// ─── Main widget ──────────────────────────────────────────────────────────────

export function MusicWidget({ editable = false }: { editable?: boolean }) {
  const [track, setTrack] = useState<Track>({
    title: "Interstellar Theme",
    artist: "Hans Zimmer",
    coverUrl: null,
    audioUrl: null,
  });

  const [playing, setPlaying]   = useState(false);
  const [current, setCurrent]   = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPicker, setShowPicker] = useState(false);

  const audioRef    = useRef<HTMLAudioElement | null>(null);
  const coverInput  = useRef<HTMLInputElement>(null);
  const audioInput  = useRef<HTMLInputElement>(null);

  // ── Audio sync ────────────────────────────────────────────────────────────

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime  = () => setCurrent(audio.currentTime);
    const onMeta  = () => setDuration(audio.duration || 0);
    const onEnded = () => { setPlaying(false); setCurrent(0); };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnded);
    };
  }, [track.audioUrl]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || !track.audioUrl) return;
    if (playing) { audio.pause(); setPlaying(false); }
    else         { audio.play();  setPlaying(true);  }
  }

  function seek(v: number) {
    const audio = audioRef.current;
    if (audio) audio.currentTime = v;
    setCurrent(v);
  }

  // ── File handlers ─────────────────────────────────────────────────────────

  function handleCoverChange(file: File) {
    setTrack((t) => ({ ...t, coverUrl: URL.createObjectURL(file) }));
  }

  function handleAudioChange(file: File) {
    if (audioRef.current) { audioRef.current.pause(); setPlaying(false); }
    const url = URL.createObjectURL(file);
    setTrack((t) => ({ ...t, audioUrl: url, title: file.name.replace(/\.[^.]+$/, "") }));
    setCurrent(0);
    // load new src
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        setDuration(0);
      }
    }, 0);
  }

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div
      className="glass rounded-xl p-3 flex flex-col gap-3"
      style={{
        background: "rgba(10,12,40,0.75)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      {/* Hidden audio element */}
      {track.audioUrl && (
        <audio ref={audioRef} src={track.audioUrl} preload="metadata" />
      )}

      {/* ── Top row: cover + info + play ──────────────────────────────────── */}
      <div className="flex items-center gap-3">

        {/* Cover */}
        <div
          className="relative w-12 h-12 rounded-lg flex-shrink-0 overflow-hidden group/cover cursor-pointer"
          style={{
            background: "linear-gradient(135deg, rgba(74,26,138,0.7), rgba(0,212,255,0.2))",
            border: "1px solid rgba(100,120,255,0.2)",
          }}
          onClick={() => editable && coverInput.current?.click()}
          title={editable ? "Сменить обложку" : undefined}
        >
          {track.coverUrl ? (
            <Image src={track.coverUrl} alt="Обложка" fill className="object-cover" unoptimized />
          ) : (
            /* Music note placeholder */
            <div className="flex items-center justify-center w-full h-full">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}
                strokeLinecap="round" strokeLinejoin="round"
                className="w-6 h-6" style={{ color: "var(--color-cyan)" }} aria-hidden="true">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
          )}

          {/* Cover upload hint */}
          {editable && (
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/cover:opacity-100
              transition-opacity flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="#00d4ff" strokeWidth={2}
                strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
          )}

          {/* Spinning ring when playing */}
          {playing && (
            <div
              className="absolute -inset-[2px] rounded-lg pointer-events-none"
              style={{
                background: "conic-gradient(from 0deg, #00d4ff, transparent, #7b5ea7, transparent, #00d4ff)",
                animation: "spin 3s linear infinite",
                opacity: 0.6,
              }}
            />
          )}
        </div>

        {/* Track info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {playing && <SoundBars playing={playing} />}
            <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>
              {track.title}
            </p>
          </div>
          <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-secondary)" }}>
            {track.artist}
          </p>
        </div>

        {/* Play / Pause button */}
        <button
          type="button"
          onClick={togglePlay}
          disabled={!track.audioUrl}
          aria-label={playing ? "Пауза" : "Воспроизвести"}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
            transition-all duration-150 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: track.audioUrl
              ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
              : "rgba(255,255,255,0.1)",
            boxShadow: track.audioUrl && playing
              ? "0 0 14px rgba(0,212,255,0.6)"
              : track.audioUrl
              ? "0 0 8px rgba(0,212,255,0.3)"
              : "none",
          }}
        >
          {playing ? (
            /* Pause icon */
            <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            /* Play icon */
            <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4 ml-0.5" aria-hidden="true">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>
      </div>

      {/* ── Progress bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] w-8 text-right flex-shrink-0"
          style={{ color: "var(--text-secondary)" }}>
          {formatTime(current)}
        </span>
        <ProgressBar current={current} total={duration} onChange={seek} />
        <span className="text-[10px] w-8 flex-shrink-0"
          style={{ color: "var(--text-secondary)" }}>
          {formatTime(duration)}
        </span>
      </div>

      {/* ── Editable controls ─────────────────────────────────────────────── */}
      {editable && (
        <div
          className="flex items-center gap-2 pt-2"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          {/* Upload audio */}
          <button
            type="button"
            onClick={() => audioInput.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              transition-all duration-150"
            style={{
              color: "var(--color-cyan)",
              border: "1px solid rgba(0,212,255,0.35)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(0,212,255,0.08)";
              e.currentTarget.style.borderColor = "rgba(0,212,255,0.7)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "rgba(0,212,255,0.35)";
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Загрузить трек
          </button>

          {/* Edit title / artist */}
          <button
            type="button"
            onClick={() => setShowPicker((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
              transition-all duration-150"
            style={{
              color: "var(--text-secondary)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "var(--text-primary)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "var(--text-secondary)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Изменить
          </button>
        </div>
      )}

      {/* ── Inline edit form ──────────────────────────────────────────────── */}
      {editable && showPicker && (
        <div className="flex flex-col gap-2 pt-1">
          <input
            type="text"
            value={track.title}
            maxLength={80}
            onChange={(e) => setTrack((t) => ({ ...t, title: e.target.value }))}
            placeholder="Название трека"
            className="w-full rounded-lg px-3 py-1.5 text-xs"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
            onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
          />
          <input
            type="text"
            value={track.artist}
            maxLength={80}
            onChange={(e) => setTrack((t) => ({ ...t, artist: e.target.value }))}
            placeholder="Исполнитель"
            className="w-full rounded-lg px-3 py-1.5 text-xs"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-primary)",
              outline: "none",
            }}
            onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
            onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
          />
        </div>
      )}

      {/* Hidden file inputs */}
      <input ref={coverInput} type="file" accept="image/jpeg,image/png,image/webp"
        className="sr-only" aria-hidden="true"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCoverChange(f); e.target.value = ""; }} />
      <input ref={audioInput} type="file" accept="audio/mpeg,audio/ogg,audio/wav,audio/flac,audio/aac"
        className="sr-only" aria-hidden="true"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAudioChange(f); e.target.value = ""; }} />
    </div>
  );
}
