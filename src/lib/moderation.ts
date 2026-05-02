/**
 * Content moderation utilities.
 *
 * This module provides client-side pre-checks (type, size, filename heuristics)
 * and a hook for integrating with a server-side moderation API.
 *
 * NOTE: Client-side checks are a UX convenience only.
 * Real enforcement MUST happen on the server.
 */

// ─── Constants ────────────────────────────────────────────────────────────────

/** Allowed image MIME types for avatars and banners */
export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);

/** Allowed audio MIME types for profile music */
export const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/flac",
  "audio/aac",
  "audio/x-m4a",
]);

/** Max file sizes */
export const MAX_AVATAR_SIZE_BYTES  = 10 * 1024 * 1024;  // 10 MB
export const MAX_BANNER_SIZE_BYTES  = 10 * 1024 * 1024;  // 10 MB
export const MAX_AUDIO_SIZE_BYTES   = 50 * 1024 * 1024;  // 50 MB

// ─── Types ────────────────────────────────────────────────────────────────────

export type ModerationResult =
  | { ok: true }
  | { ok: false; reason: string };

export type ContentCategory =
  | "safe"
  | "adult"          // 18+ sexual content
  | "violence"       // graphic violence
  | "hate"           // hate speech / symbols
  | "spam"           // spam / scam
  | "copyright"      // copyright violation
  | "unknown";

// ─── Client-side file validation ─────────────────────────────────────────────

/**
 * Validates an image file before upload.
 * Checks MIME type, file size, and filename for obvious red flags.
 */
export function validateImageFile(file: File): ModerationResult {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return {
      ok: false,
      reason: `Недопустимый формат файла. Разрешены: JPEG, PNG, WebP, HEIC.`,
    };
  }

  if (file.size > MAX_AVATAR_SIZE_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return {
      ok: false,
      reason: `Файл слишком большой (${mb} МБ). Максимум — 10 МБ.`,
    };
  }

  if (containsSuspiciousFilename(file.name)) {
    return {
      ok: false,
      reason: "Файл не прошёл проверку безопасности.",
    };
  }

  return { ok: true };
}

/**
 * Validates an audio file before upload.
 */
export function validateAudioFile(file: File): ModerationResult {
  if (!ALLOWED_AUDIO_TYPES.has(file.type)) {
    return {
      ok: false,
      reason: "Недопустимый формат аудио. Разрешены: MP3, OGG, WAV, FLAC, AAC.",
    };
  }

  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return {
      ok: false,
      reason: `Файл слишком большой (${mb} МБ). Максимум — 50 МБ.`,
    };
  }

  return { ok: true };
}

// ─── Text moderation ──────────────────────────────────────────────────────────

/**
 * Validates user-generated text (bio, channel description, etc.).
 * Returns a moderation result with a reason if the text is flagged.
 *
 * This is a lightweight heuristic check. Server-side NLP moderation
 * should be the primary enforcement mechanism.
 */
export function validateText(
  text: string,
  options: { maxLength?: number; fieldName?: string } = {}
): ModerationResult {
  const { maxLength = 255, fieldName = "Текст" } = options;

  if (text.length > maxLength) {
    return {
      ok: false,
      reason: `${fieldName} не должен превышать ${maxLength} символов.`,
    };
  }

  // Check for obvious spam patterns
  if (containsSpamPattern(text)) {
    return {
      ok: false,
      reason: "Текст содержит недопустимый контент.",
    };
  }

  return { ok: true };
}

// ─── Channel / content blocking ───────────────────────────────────────────────

/**
 * Content flags that can be applied to a channel or message.
 */
export interface ContentFlags {
  isAdult: boolean;       // 18+ content
  isViolent: boolean;     // graphic violence
  isHateSpeech: boolean;  // hate speech
  isSpam: boolean;        // spam / scam
}

/**
 * Determines whether content should be blocked for a given user age setting.
 */
export function shouldBlockContent(
  flags: ContentFlags,
  userSettings: { allowAdult: boolean; allowViolence: boolean }
): { blocked: boolean; reason?: string } {
  if (flags.isAdult && !userSettings.allowAdult) {
    return { blocked: true, reason: "Контент предназначен для лиц старше 18 лет." };
  }
  if (flags.isViolent && !userSettings.allowViolence) {
    return { blocked: true, reason: "Контент содержит сцены насилия." };
  }
  if (flags.isHateSpeech) {
    return { blocked: true, reason: "Контент нарушает правила сообщества." };
  }
  if (flags.isSpam) {
    return { blocked: true, reason: "Контент помечен как спам." };
  }
  return { blocked: false };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Heuristic: flag filenames that look like they contain executable code */
function containsSuspiciousFilename(name: string): boolean {
  const lower = name.toLowerCase();
  const dangerousExtensions = [".exe", ".sh", ".bat", ".cmd", ".js", ".php", ".py"];
  return dangerousExtensions.some((ext) => lower.endsWith(ext));
}

/** Very lightweight spam heuristic — real check must be server-side */
function containsSpamPattern(text: string): boolean {
  const lower = text.toLowerCase();
  // Repeated characters (e.g. "aaaaaaa")
  if (/(.)\1{9,}/.test(lower)) return true;
  // Obvious spam keywords (extend as needed)
  const spamKeywords = ["casino", "free money", "click here", "buy now", "earn $"];
  return spamKeywords.some((kw) => lower.includes(kw));
}
