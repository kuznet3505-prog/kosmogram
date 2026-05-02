"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface VoiceMessageProps {
  /** If provided, renders playback mode for a received voice message */
  audioUrl?: string;
  /** Duration in seconds for received messages */
  duration?: number;
  /** Called with the recorded blob when user sends */
  onSend?: (blob: Blob) => void;
  /** Called when user cancels recording */
  onCancel?: () => void;
}

// ─── Waveform bars ────────────────────────────────────────────────────────────

function WaveformBars({
  count = 32,
  progress = 0,
  animated = false,
}: {
  count?: number;
  progress?: number;
  animated?: boolean;
}) {
  const heights = useRef<number[]>(
    Array.from({ length: count }, () => Math.random() * 60 + 20)
  );

  return (
    <div className="flex items-center gap-0.5 h-8" aria-hidden="true">
      {heights.current.map((h, i) => {
        const filled = (i / count) * 100 <= progress;
        return (
          <div
            key={i}
            className="rounded-full flex-shrink-0"
            style={{
              width: 2,
              height: `${h}%`,
              background: filled
                ? "var(--color-cyan)"
                : "rgba(255,255,255,0.2)",
              boxShadow: filled ? "0 0 4px rgba(0,212,255,0.5)" : "none",
              animation: animated
                ? `wave-bar ${0.4 + Math.random() * 0.6}s ease-in-out ${i * 0.03}s infinite alternate`
                : "none",
            }}
          />
        );
      })}
    </div>
  );
}

// ─── Format time ─────────────────────────────────────────────────────────────

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ─── Recorder ────────────────────────────────────────────────────────────────

function VoiceRecorder({
  onSend,
  onCancel,
}: {
  onSend: (blob: Blob) => void;
  onCancel: () => void;
}) {
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [hasRecording, setHasRecording] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const blobRef = useRef<Blob | null>(null);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        blobRef.current = blob;
        stream.getTracks().forEach((t) => t.stop());
      };

      mr.start();
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
    } catch {
      // Microphone not available in demo
      setRecording(true);
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
    setHasRecording(true);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  function handleSend() {
    const blob = blobRef.current ?? new Blob([], { type: "audio/webm" });
    onSend(blob);
  }

  return (
    <div
      className="glass flex items-center gap-3 px-4 py-3 rounded-2xl"
      style={{
        background: "var(--glass-card)",
        border: "1px solid var(--border-subtle)",
        boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
      }}
    >
      {/* Cancel */}
      <button
        type="button"
        onClick={onCancel}
        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150"
        style={{
          background: "rgba(255,60,60,0.12)",
          border: "1px solid rgba(255,60,60,0.3)",
          color: "#ff6b6b",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,60,60,0.2)"; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,60,60,0.12)"; }}
        aria-label="Отменить запись"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
          strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Waveform */}
      <div className="flex-1 min-w-0">
        <WaveformBars animated={recording} progress={hasRecording ? 100 : 0} />
      </div>

      {/* Timer */}
      <span
        className="text-sm font-mono flex-shrink-0 tabular-nums"
        style={{ color: recording ? "#ff6b6b" : "var(--text-secondary)" }}
        aria-live="polite"
        aria-label={`Длительность записи: ${formatTime(elapsed)}`}
      >
        {recording && (
          <span
            className="inline-block w-2 h-2 rounded-full mr-1.5"
            style={{
              background: "#ff6b6b",
              animation: "pulse-dot 1s ease-in-out infinite",
              verticalAlign: "middle",
            }}
            aria-hidden="true"
          />
        )}
        {formatTime(elapsed)}
      </span>

      {/* Record / Stop / Send */}
      {!hasRecording ? (
        <button
          type="button"
          onClick={recording ? stopRecording : startRecording}
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150"
          style={{
            background: recording
              ? "rgba(255,60,60,0.2)"
              : "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
            border: recording ? "1px solid rgba(255,60,60,0.5)" : "none",
            boxShadow: recording ? "0 0 12px rgba(255,60,60,0.4)" : "0 0 12px rgba(0,212,255,0.4)",
          }}
          aria-label={recording ? "Остановить запись" : "Начать запись"}
        >
          {recording ? (
            <svg viewBox="0 0 24 24" fill="#ff6b6b" className="w-4 h-4" aria-hidden="true">
              <rect x="6" y="6" width="12" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8}
              strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5" aria-hidden="true">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="23" />
              <line x1="8" y1="23" x2="16" y2="23" />
            </svg>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleSend}
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150"
          style={{
            background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
            boxShadow: "0 0 12px rgba(0,212,255,0.4)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(0,212,255,0.6)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 12px rgba(0,212,255,0.4)"; }}
          aria-label="Отправить голосовое сообщение"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2}
            strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" aria-hidden="true">
            <line x1="22" y1="2" x2="11" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      )}

      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes wave-bar {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}

// ─── Playback ─────────────────────────────────────────────────────────────────

function VoicePlayback({
  audioUrl,
  duration = 0,
}: {
  audioUrl?: string;
  duration?: number;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function togglePlay() {
    if (!audioRef.current) {
      // Demo mode: simulate playback
      if (playing) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setPlaying(false);
      } else {
        setPlaying(true);
        setCurrentTime(0);
        setProgress(0);
        intervalRef.current = setInterval(() => {
          setCurrentTime((t) => {
            const next = t + 0.1;
            if (next >= duration) {
              clearInterval(intervalRef.current!);
              setPlaying(false);
              setProgress(0);
              return 0;
            }
            setProgress((next / duration) * 100);
            return next;
          });
        }, 100);
      }
      return;
    }

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="flex items-center gap-3">
      {/* Play/Pause */}
      <button
        type="button"
        onClick={togglePlay}
        className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150"
        style={{
          background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
          boxShadow: playing ? "0 0 12px rgba(0,212,255,0.5)" : "none",
        }}
        aria-label={playing ? "Пауза" : "Воспроизвести"}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4" aria-hidden="true">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4" aria-hidden="true">
            <polygon points="5 3 19 12 5 21 5 3" />
          </svg>
        )}
      </button>

      {/* Waveform + progress */}
      <div className="flex-1 min-w-0">
        <WaveformBars progress={progress} animated={playing} />
      </div>

      {/* Time */}
      <span
        className="text-xs font-mono flex-shrink-0 tabular-nums"
        style={{ color: "var(--text-secondary)" }}
        aria-label={`${formatTime(currentTime)} из ${formatTime(duration)}`}
      >
        {formatTime(playing ? currentTime : duration)}
      </span>

      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            setCurrentTime(el.currentTime);
            setProgress((el.currentTime / el.duration) * 100);
          }}
          onEnded={() => { setPlaying(false); setProgress(0); setCurrentTime(0); }}
        />
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function VoiceMessage({ audioUrl, duration, onSend, onCancel }: VoiceMessageProps) {
  if (audioUrl !== undefined || duration !== undefined) {
    return <VoicePlayback audioUrl={audioUrl} duration={duration} />;
  }

  return (
    <VoiceRecorder
      onSend={onSend ?? (() => {})}
      onCancel={onCancel ?? (() => {})}
    />
  );
}
