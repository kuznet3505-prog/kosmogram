"use client";

import { useState } from "react";
import Link from "next/link";
import { useSubscription } from "@/hooks/useSubscription";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";

// ─── Primitives ───────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: 44,
        height: 24,
        borderRadius: 12,
        flexShrink: 0,
        cursor: "pointer",
        border: "none",
        padding: 0,
        transition: "background 0.2s, box-shadow 0.2s",
        background: checked
          ? "linear-gradient(135deg, var(--color-cyan), #7b5ea7)"
          : "rgba(255,255,255,0.12)",
        boxShadow: checked ? "0 0 10px rgba(0,212,255,0.4)" : "inset 0 0 0 1px var(--border-subtle)",
        outline: "none",
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 3,
          left: checked ? 23 : 3,
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "white",
          boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
          transition: "left 0.2s cubic-bezier(0.4,0,0.2,1)",
        }}
      />
    </button>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl overflow-hidden mb-4"
      style={{ background:"var(--glass-card)", border:"1px solid var(--border-subtle)" }}>
      <div className="px-5 py-3" style={{ borderBottom:"1px solid var(--border-subtle)" }}>
        <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color:"var(--color-cyan)" }}>{title}</h2>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, description, href, onClick, children, danger }: {
  label: string; description?: string; href?: string; onClick?: () => void;
  children?: React.ReactNode; danger?: boolean;
}) {
  const textColor = danger ? "#ff6b6b" : "var(--text-primary)";
  const inner = (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5 w-full"
      style={{ borderBottom:"1px solid rgba(100,120,255,0.05)" }}>
      <div className="min-w-0">
        <p className="text-sm font-medium" style={{ color: textColor }}>{label}</p>
        {description && <p className="text-xs mt-0.5" style={{ color:"var(--text-secondary)" }}>{description}</p>}
      </div>
      {children ? <div className="flex-shrink-0">{children}</div> : (href || onClick) ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
          strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 flex-shrink-0"
          style={{ color:"var(--text-secondary)" }} aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      ) : null}
    </div>
  );
  if (href) return (
    <Link href={href}
      onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.03)"; }}
      onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
      {inner}
    </Link>
  );
  if (onClick) return (
    <button type="button" className="w-full text-left transition-colors"
      onClick={onClick}
      onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
      onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "transparent"; }}>
      {inner}
    </button>
  );
  return <div>{inner}</div>;
}

// ─── Mock sessions ────────────────────────────────────────────────────────────

interface Session {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
  icon: string;
}

const MOCK_SESSIONS: Session[] = [
  { id: "1", device: "Chrome на Windows",  location: "Москва, Россия",  lastActive: "Сейчас",    current: true,  icon: "🖥️" },
  { id: "2", device: "Kosmogram iOS",       location: "Сочи, Россия",    lastActive: "2 ч назад", current: false, icon: "📱" },
  { id: "3", device: "Firefox на macOS",    location: "Новосибирск",      lastActive: "вчера",     current: false, icon: "💻" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { isActive, planName, daysLeft } = useSubscription();

  // Notifications
  const [notifMessages,  setNotifMessages]  = useState(true);
  const [notifMentions,  setNotifMentions]  = useState(true);
  const [notifCalls,     setNotifCalls]     = useState(true);
  const [notifSounds,    setNotifSounds]    = useState(true);
  const [notifVibration, setNotifVibration] = useState(true);
  const [notifPreview,   setNotifPreview]   = useState(true);
  const [notifBadge,     setNotifBadge]     = useState(true);

  // Appearance
  const [fontSize,    setFontSize]    = useState(14);
  const [sendByEnter, setSendByEnter] = useState(true);
  const [animations,  setAnimations]  = useState(true);
  const [showThemes,  setShowThemes]  = useState(false);

  // Chat settings
  const [autoDownloadPhoto, setAutoDownloadPhoto] = useState(true);
  const [autoDownloadVideo, setAutoDownloadVideo] = useState(false);
  const [autoDownloadDoc,   setAutoDownloadDoc]   = useState(false);
  const [saveToGallery,     setSaveToGallery]     = useState(false);

  // Language
  const [language, setLanguage] = useState("ru");

  // Sessions
  const [sessions, setSessions] = useState<Session[]>(MOCK_SESSIONS);

  // Danger
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  return (
    <div className="flex justify-center px-4 py-8 min-h-full">
      <div className="w-full max-w-2xl">
        <h1 className="text-2xl font-bold mb-6" style={{ color: "var(--text-primary)" }}>Настройки</h1>

        {/* ── Profile card ─────────────────────────────────────────────────── */}
        <div className="glass rounded-2xl p-5 mb-4 flex items-center gap-4"
          style={{ background: "var(--glass-card)", border: "1px solid var(--border-subtle)" }}>
          <div className="relative flex-shrink-0">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
              style={{ background: "linear-gradient(135deg,#4a1a8a,#00d4ff)", border: "2px solid rgba(0,212,255,0.3)", color: "white" }}
              aria-hidden="true">C</div>
            {isActive && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-xs"
                style={{ background: "linear-gradient(135deg,#f5c518,#ff8c00)", boxShadow: "0 0 8px rgba(245,197,24,0.5)" }}
                aria-label="Kosmo Star">⭐</div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>Vesta</p>
            <p className="text-sm" style={{ color: "var(--color-cyan)" }}>@vesta</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>+7 999 000 00 00</p>
          </div>
          <Link href="/profile"
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
            style={{ color: "var(--color-cyan)", border: "1px solid rgba(0,212,255,0.4)" }}
            onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => { (e.currentTarget as HTMLElement).style.background = "rgba(0,212,255,0.1)"; }}
            onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
            Изменить
          </Link>
        </div>

        {/* ── Подписка ─────────────────────────────────────────────────────── */}
        <SectionCard title="Подписка">
          {isActive ? (
            <Row label={`⭐ ${planName}`} description={`Активна · осталось ${daysLeft} дней`} href="/subscription" />
          ) : (
            <Row label="Получить Kosmo Star ⭐" description="Разблокируй все возможности Kosmogram" href="/premium" />
          )}
        </SectionCard>

        {/* ── Уведомления ──────────────────────────────────────────────────── */}
        <SectionCard title="Уведомления">
          <Row label="Сообщения" description="Уведомления о новых сообщениях">
            <Toggle checked={notifMessages} onChange={setNotifMessages} label="Уведомления о сообщениях" />
          </Row>
          <Row label="Упоминания" description="Когда вас упоминают в группах">
            <Toggle checked={notifMentions} onChange={setNotifMentions} label="Упоминания" />
          </Row>
          <Row label="Звонки">
            <Toggle checked={notifCalls} onChange={setNotifCalls} label="Уведомления о звонках" />
          </Row>
          <Row label="Звуки">
            <Toggle checked={notifSounds} onChange={setNotifSounds} label="Звуки" />
          </Row>
          <Row label="Вибрация">
            <Toggle checked={notifVibration} onChange={setNotifVibration} label="Вибрация" />
          </Row>
          <Row label="Предпросмотр сообщений" description="Показывать текст в уведомлении">
            <Toggle checked={notifPreview} onChange={setNotifPreview} label="Предпросмотр" />
          </Row>
          <Row label="Счётчик на иконке">
            <Toggle checked={notifBadge} onChange={setNotifBadge} label="Счётчик на иконке" />
          </Row>
        </SectionCard>

        {/* ── Конфиденциальность и безопасность ────────────────────────────── */}
        <SectionCard title="Конфиденциальность и безопасность">
          <Row label="Конфиденциальность" description="Видимость профиля, блокировка, данные" href="/privacy" />
          <Row label="Двухфакторная аутентификация" description="Защита аккаунта паролем" href="/privacy" />
          <Row label="Активные сессии" description={`${sessions.length} устройств`} onClick={() => {}} />
          <Row label="Заблокированные пользователи" description="0 заблокировано" onClick={() => {}} />
          <Row label="Пароль приложения" description="Блокировать приложение PIN-кодом" onClick={() => {}} />
        </SectionCard>

        {/* ── Внешний вид ───────────────────────────────────────────────────── */}
        <SectionCard title="Внешний вид">
          <Row label="Тема оформления" description="Deep Space, Nebula Purple, Cosmic Blue"
            onClick={() => setShowThemes((v: boolean) => !v)} />
          {showThemes && (
            <div className="px-4 py-4" style={{ borderBottom: "1px solid rgba(100,120,255,0.05)" }}>
              <ThemeSwitcher inline />
            </div>
          )}
          <Row label="Размер шрифта" description={`${fontSize}px`}>
            <div className="flex items-center gap-3">
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>A</span>
              <input type="range" min={12} max={20} value={fontSize}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFontSize(Number(e.target.value))}
                className="w-28" style={{ accentColor: "var(--color-cyan)" }}
                aria-label="Размер шрифта" />
              <span className="text-base font-semibold" style={{ color: "var(--text-secondary)" }}>A</span>
            </div>
          </Row>
          <Row label="Отправка по Enter" description="Enter отправляет, Shift+Enter — новая строка">
            <Toggle checked={sendByEnter} onChange={setSendByEnter} label="Отправка по Enter" />
          </Row>
          <Row label="Анимации интерфейса">
            <Toggle checked={animations} onChange={setAnimations} label="Анимации" />
          </Row>
        </SectionCard>

        {/* ── Чаты ─────────────────────────────────────────────────────────── */}
        <SectionCard title="Чаты">
          <Row label="Автозагрузка фото" description="В Wi-Fi и мобильной сети">
            <Toggle checked={autoDownloadPhoto} onChange={setAutoDownloadPhoto} label="Автозагрузка фото" />
          </Row>
          <Row label="Автозагрузка видео" description="Только в Wi-Fi">
            <Toggle checked={autoDownloadVideo} onChange={setAutoDownloadVideo} label="Автозагрузка видео" />
          </Row>
          <Row label="Автозагрузка документов">
            <Toggle checked={autoDownloadDoc} onChange={setAutoDownloadDoc} label="Автозагрузка документов" />
          </Row>
          <Row label="Сохранять медиа в галерею">
            <Toggle checked={saveToGallery} onChange={setSaveToGallery} label="Сохранять в галерею" />
          </Row>
          <Row label="Папки чатов" description="Организуйте чаты по папкам" href="/" />
          <Row label="Архив" description="Архивированные чаты" onClick={() => {}} />
        </SectionCard>

        {/* ── Язык ─────────────────────────────────────────────────────────── */}
        <SectionCard title="Язык">
          <div className="px-5 py-4">
            <p className="text-xs mb-3" style={{ color: "var(--text-secondary)" }}>
              Язык интерфейса
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { code: "ru", label: "Русский",    flag: "🇷🇺" },
                { code: "en", label: "English",    flag: "🇬🇧" },
                { code: "ja", label: "日本語",      flag: "🇯🇵" },
                { code: "zh", label: "中文",        flag: "🇨🇳" },
                { code: "ko", label: "한국어",      flag: "🇰🇷" },
                { code: "de", label: "Deutsch",    flag: "🇩🇪" },
                { code: "fr", label: "Français",   flag: "🇫🇷" },
                { code: "es", label: "Español",    flag: "🇪🇸" },
                { code: "it", label: "Italiano",   flag: "🇮🇹" },
                { code: "pt", label: "Português",  flag: "🇧🇷" },
                { code: "tr", label: "Türkçe",     flag: "🇹🇷" },
                { code: "pl", label: "Polski",     flag: "🇵🇱" },
                { code: "uk", label: "Українська", flag: "🇺🇦" },
                { code: "ar", label: "العربية",    flag: "🇸🇦" },
                { code: "hi", label: "हिन्दी",     flag: "🇮🇳" },
                { code: "id", label: "Indonesia",  flag: "🇮🇩" },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setLanguage(lang.code);
                    // Apply to document
                    document.documentElement.setAttribute("lang", lang.code);
                    document.documentElement.setAttribute("dir",
                      lang.code === "ar" ? "rtl" : "ltr"
                    );
                    try { localStorage.setItem("kosmogram-language", lang.code); } catch {}
                  }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 text-left"
                  style={{
                    background: language === lang.code
                      ? "rgba(0,212,255,0.12)"
                      : "rgba(255,255,255,0.04)",
                    border: language === lang.code
                      ? "1px solid rgba(0,212,255,0.4)"
                      : "1px solid var(--border-subtle)",
                    color: language === lang.code
                      ? "var(--color-cyan)"
                      : "var(--text-primary)",
                    boxShadow: language === lang.code
                      ? "0 0 8px rgba(0,212,255,0.2)"
                      : "none",
                  }}
                  aria-pressed={language === lang.code}
                  aria-label={`Выбрать язык: ${lang.label}`}
                >
                  <span className="text-base flex-shrink-0" aria-hidden="true">{lang.flag}</span>
                  <span className="truncate font-medium">{lang.label}</span>
                  {language === lang.code && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                      strokeLinecap="round" strokeLinejoin="round"
                      className="w-3.5 h-3.5 ml-auto flex-shrink-0" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* ── Активные сессии ───────────────────────────────────────────────── */}
        <SectionCard title="Активные сессии">
          {sessions.map((s: Session) => (
            <div key={s.id} className="flex items-center gap-3 px-5 py-3.5"
              style={{ borderBottom: "1px solid rgba(100,120,255,0.05)" }}>
              <span className="text-2xl flex-shrink-0" aria-hidden="true">{s.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{s.device}</p>
                  {s.current && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold flex-shrink-0"
                      style={{ background: "rgba(0,212,255,0.15)", color: "var(--color-cyan)", border: "1px solid rgba(0,212,255,0.3)" }}>
                      Текущая
                    </span>
                  )}
                </div>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {s.location} · {s.lastActive}
                </p>
              </div>
              {!s.current && (
                <button type="button"
                  onClick={() => setSessions((prev: Session[]) => prev.filter((x: Session) => x.id !== s.id))}
                  className="text-xs px-2.5 py-1 rounded-lg transition-colors flex-shrink-0"
                  style={{ color: "#ff6b6b", border: "1px solid rgba(255,107,107,0.3)" }}
                  onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "rgba(255,107,107,0.1)"; }}
                  onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "transparent"; }}
                  aria-label={`Завершить сессию ${s.device}`}>
                  Завершить
                </button>
              )}
            </div>
          ))}
          {sessions.length > 1 && (
            <div className="px-5 py-3">
              <button type="button"
                onClick={() => setSessions((prev: Session[]) => prev.filter((s: Session) => s.current))}
                className="w-full py-2.5 rounded-xl text-sm font-medium transition-all duration-150"
                style={{ color: "#ff6b6b", border: "1px solid rgba(255,107,107,0.3)" }}
                onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "rgba(255,107,107,0.08)"; }}
                onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => { e.currentTarget.style.background = "transparent"; }}>
                Завершить все другие сессии
              </button>
            </div>
          )}
        </SectionCard>

        {/* ── Помощь и информация ───────────────────────────────────────────── */}
        <SectionCard title="Помощь и информация">
          <Row label="Вопросы и ответы" onClick={() => {}} />
          <Row label="Политика конфиденциальности" href="/privacy" />
          <Row label="Условия использования" onClick={() => {}} />
          <Row label="Лицензии" onClick={() => {}} />
          <Row label="Версия приложения">
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>1.0.0 (beta)</span>
          </Row>
        </SectionCard>

        {/* ── Аккаунт ───────────────────────────────────────────────────────── */}
        <SectionCard title="Аккаунт">
          <Row label="Сменить номер телефона" onClick={() => {}} />
          <Row label="Очистить кэш" description="Освободить место на устройстве" onClick={() => {}} />
          {showDeleteConfirm ? (
            <div className="px-5 py-4">
              <div className="rounded-xl p-4"
                style={{ background: "rgba(255,60,60,0.08)", border: "1px solid rgba(255,60,60,0.3)" }}>
                <p className="text-sm font-medium mb-1" style={{ color: "#ff6b6b" }}>Вы уверены?</p>
                <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
                  Это действие необратимо. Все данные, сообщения и подписки будут удалены навсегда.
                </p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-2 rounded-lg text-sm font-medium"
                    style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}>
                    Отмена
                  </button>
                  <button type="button"
                    className="flex-1 py-2 rounded-lg text-sm font-semibold"
                    style={{ background: "rgba(255,60,60,0.2)", color: "#ff6b6b", border: "1px solid rgba(255,60,60,0.4)" }}>
                    Удалить аккаунт
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Row label="Удалить аккаунт" description="Безвозвратное удаление аккаунта и всех данных"
              onClick={() => setShowDeleteConfirm(true)} danger />
          )}
        </SectionCard>

      </div>
    </div>
  );
}
