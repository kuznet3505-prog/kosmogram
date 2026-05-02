"use client";

import { useState } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

type VisibilityOption = "everyone" | "contacts" | "nobody";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function SectionCard({ title, icon, children }: {
  title: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="glass rounded-2xl overflow-hidden mb-4"
      style={{
        background: "var(--glass-card)",
        border: "1px solid var(--border-subtle)",
      }}
    >
      <div
        className="flex items-center gap-2 px-5 py-3"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}
      >
        <span className="text-base" aria-hidden="true">{icon}</span>
        <h2 className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "var(--color-cyan)" }}>
          {title}
        </h2>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Row({ label, description, children }: {
  label: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 px-5 py-3.5"
      style={{ borderBottom: "1px solid rgba(100,120,255,0.05)" }}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{label}</p>
        {description && (
          <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {description}
          </p>
        )}
      </div>
      {children && <div className="flex-shrink-0">{children}</div>}
    </div>
  );
}

function Toggle({ checked, onChange, label }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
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

function VisibilitySelect({ value, onChange, label }: {
  value: VisibilityOption;
  onChange: (v: VisibilityOption) => void;
  label: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as VisibilityOption)}
      aria-label={label}
      className="rounded-lg px-3 py-1.5 text-sm"
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid var(--border-subtle)",
        color: "var(--text-primary)",
        outline: "none",
      }}
    >
      <option value="everyone" style={{ background: "#0d0d2b" }}>Все</option>
      <option value="contacts" style={{ background: "#0d0d2b" }}>Контакты</option>
      <option value="nobody"   style={{ background: "#0d0d2b" }}>Никто</option>
    </select>
  );
}

// ─── 2FA Modal ────────────────────────────────────────────────────────────────

function TwoFAModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<"setup" | "code" | "done">("setup");
  const [password, setPassword] = useState("");
  const [hint, setHint] = useState("");
  const [code, setCode] = useState("");

  function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return;
    setStep("code");
  }

  function handleCode(e: React.FormEvent) {
    e.preventDefault();
    setStep("done");
    setTimeout(onClose, 1500);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Двухфакторная аутентификация"
    >
      <div
        className="glass w-full max-w-sm rounded-2xl p-6"
        style={{
          background: "rgba(8,10,30,0.97)",
          border: "1px solid rgba(0,212,255,0.2)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
        }}
      >
        {step === "setup" && (
          <form onSubmit={handleSetup} className="flex flex-col gap-4">
            <div className="text-center mb-2">
              <div
                className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3"
                style={{ background: "rgba(0,212,255,0.12)", border: "1px solid rgba(0,212,255,0.3)" }}
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth={1.8}
                  strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
              <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                Включить 2FA
              </h3>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                Придумайте пароль для двухфакторной аутентификации
              </p>
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Пароль (минимум 8 символов)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                className="w-full rounded-xl px-4 py-2.5 text-sm"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Подсказка (необязательно)
              </label>
              <input
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                className="w-full rounded-xl px-4 py-2.5 text-sm"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
                onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
                onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                placeholder="Подсказка к паролю"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button type="button" onClick={onClose}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium"
                style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}>
                Отмена
              </button>
              <button type="submit"
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold"
                style={{
                  background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                  color: "#0a0a1a",
                  boxShadow: "0 0 12px rgba(0,212,255,0.4)",
                }}>
                Далее
              </button>
            </div>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={handleCode} className="flex flex-col gap-4">
            <div className="text-center mb-2">
              <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                Подтвердите email
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
                Введите код из письма для активации 2FA
              </p>
            </div>
            <input
              type="text"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full rounded-xl px-4 py-3 text-center text-xl font-bold tracking-widest"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid var(--border-subtle)",
                color: "var(--text-primary)",
                outline: "none",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(0,212,255,0.5)"; }}
              onBlur={(e)  => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
              placeholder="000000"
              maxLength={6}
              aria-label="Код подтверждения"
            />
            <button type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-semibold"
              style={{
                background: "linear-gradient(135deg, var(--color-cyan), #7b5ea7)",
                color: "#0a0a1a",
                boxShadow: "0 0 12px rgba(0,212,255,0.4)",
              }}>
              Подтвердить
            </button>
          </form>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center gap-3 py-4">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{ background: "rgba(0,212,255,0.15)", border: "1px solid rgba(0,212,255,0.4)" }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth={2.5}
                strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              2FA включена!
            </p>
            <p className="text-xs text-center" style={{ color: "var(--text-secondary)" }}>
              Ваш аккаунт теперь защищён двухфакторной аутентификацией
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PrivacyPage() {
  // Visibility settings
  const [lastSeen,    setLastSeen]    = useState<VisibilityOption>("contacts");
  const [profilePhoto, setProfilePhoto] = useState<VisibilityOption>("everyone");
  const [phoneNumber, setPhoneNumber] = useState<VisibilityOption>("nobody");
  const [bio,         setBio]         = useState<VisibilityOption>("everyone");
  const [forwardLink, setForwardLink] = useState<VisibilityOption>("contacts");

  // Security settings
  const [twoFA,           setTwoFA]           = useState(false);
  const [show2FAModal,    setShow2FAModal]     = useState(false);
  const [loginAlerts,     setLoginAlerts]      = useState(true);
  const [activeSessionsAlert, setActiveSessionsAlert] = useState(true);
  const [passcode,        setPasscode]         = useState(false);
  const [autoLock,        setAutoLock]         = useState<"never"|"1min"|"5min"|"1hour">("5min");

  // Messages
  const [readReceipts,    setReadReceipts]     = useState(true);
  const [typingIndicator, setTypingIndicator]  = useState(true);
  const [linkPreviews,    setLinkPreviews]     = useState(true);
  const [sensitiveContent, setSensitiveContent] = useState(false);

  // Calls
  const [p2pCalls,        setP2pCalls]         = useState<VisibilityOption>("contacts");
  const [callsVoip,       setCallsVoip]        = useState(true);

  // Data
  const [syncContacts,    setSyncContacts]     = useState(true);
  const [dataCollection,  setDataCollection]   = useState(false);

  function handleToggle2FA(v: boolean) {
    if (v) {
      setShow2FAModal(true);
    } else {
      setTwoFA(false);
    }
  }

  function handle2FADone() {
    setShow2FAModal(false);
    setTwoFA(true);
  }

  return (
    <div className="flex justify-center px-4 py-8 min-h-full">
      <div className="w-full max-w-2xl">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/settings"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-subtle)" }}
            aria-label="Назад в настройки"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"
              style={{ color: "var(--text-secondary)" }} aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </Link>
          <div>
            <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
              Конфиденциальность
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Управление приватностью и защитой аккаунта
            </p>
          </div>
        </div>

        {/* ── Visibility ──────────────────────────────────────────────────── */}
        <SectionCard title="Видимость профиля" icon="👁️">
          <Row label="Время последнего визита"
            description="Кто видит, когда вы были онлайн">
            <VisibilitySelect value={lastSeen} onChange={setLastSeen}
              label="Видимость времени последнего визита" />
          </Row>
          <Row label="Фото профиля"
            description="Кто может видеть вашу фотографию">
            <VisibilitySelect value={profilePhoto} onChange={setProfilePhoto}
              label="Видимость фото профиля" />
          </Row>
          <Row label="Номер телефона"
            description="Кто может видеть ваш номер">
            <VisibilitySelect value={phoneNumber} onChange={setPhoneNumber}
              label="Видимость номера телефона" />
          </Row>
          <Row label="О себе (bio)"
            description="Кто видит описание вашего профиля">
            <VisibilitySelect value={bio} onChange={setBio}
              label="Видимость bio" />
          </Row>
          <Row label="Ссылка при пересылке"
            description="Кто видит ссылку на ваш профиль при пересылке сообщений">
            <VisibilitySelect value={forwardLink} onChange={setForwardLink}
              label="Видимость ссылки при пересылке" />
          </Row>
        </SectionCard>

        {/* ── Account security ────────────────────────────────────────────── */}
        <SectionCard title="Защита аккаунта" icon="🔐">
          <Row label="Двухфакторная аутентификация"
            description="Дополнительный пароль при входе с нового устройства">
            <div className="flex items-center gap-2">
              {twoFA && (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: "rgba(0,212,255,0.15)", color: "var(--color-cyan)" }}
                >
                  Включена
                </span>
              )}
              <Toggle checked={twoFA} onChange={handleToggle2FA} label="Двухфакторная аутентификация" />
            </div>
          </Row>
          <Row label="Уведомления о входе"
            description="Получать оповещение при входе с нового устройства или IP">
            <Toggle checked={loginAlerts} onChange={setLoginAlerts} label="Уведомления о входе" />
          </Row>
          <Row label="Оповещение об активных сессиях"
            description="Уведомлять, если обнаружена подозрительная активность">
            <Toggle checked={activeSessionsAlert} onChange={setActiveSessionsAlert}
              label="Оповещение об активных сессиях" />
          </Row>
          <Row label="Код-пароль приложения"
            description="Блокировать приложение PIN-кодом или биометрией">
            <Toggle checked={passcode} onChange={setPasscode} label="Код-пароль приложения" />
          </Row>
          {passcode && (
            <Row label="Автоблокировка"
              description="Через какое время блокировать приложение">
              <select
                value={autoLock}
                onChange={(e) => setAutoLock(e.target.value as typeof autoLock)}
                aria-label="Время автоблокировки"
                className="rounded-lg px-3 py-1.5 text-sm"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-primary)",
                  outline: "none",
                }}
              >
                <option value="never"  style={{ background: "#0d0d2b" }}>Никогда</option>
                <option value="1min"   style={{ background: "#0d0d2b" }}>1 минута</option>
                <option value="5min"   style={{ background: "#0d0d2b" }}>5 минут</option>
                <option value="1hour"  style={{ background: "#0d0d2b" }}>1 час</option>
              </select>
            </Row>
          )}
          <Row label="Активные сессии" description="Управление устройствами, где открыт Kosmogram">
            <Link
              href="/settings"
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: "var(--color-cyan)", border: "1px solid rgba(0,212,255,0.3)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(0,212,255,0.08)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}
            >
              Открыть
            </Link>
          </Row>
        </SectionCard>

        {/* ── Messages ────────────────────────────────────────────────────── */}
        <SectionCard title="Сообщения" icon="💬">
          <Row label="Подтверждение прочтения"
            description="Показывать синие галочки, когда вы прочитали сообщение">
            <Toggle checked={readReceipts} onChange={setReadReceipts} label="Подтверждение прочтения" />
          </Row>
          <Row label="Индикатор набора текста"
            description="Показывать «печатает...» собеседнику">
            <Toggle checked={typingIndicator} onChange={setTypingIndicator} label="Индикатор набора текста" />
          </Row>
          <Row label="Предпросмотр ссылок"
            description="Автоматически загружать превью для ссылок в сообщениях">
            <Toggle checked={linkPreviews} onChange={setLinkPreviews} label="Предпросмотр ссылок" />
          </Row>
          <Row label="Чувствительный контент"
            description="Показывать контент 18+ без предупреждения (только для совершеннолетних)">
            <Toggle checked={sensitiveContent} onChange={setSensitiveContent} label="Чувствительный контент" />
          </Row>
        </SectionCard>

        {/* ── Calls ───────────────────────────────────────────────────────── */}
        <SectionCard title="Звонки" icon="📞">
          <Row label="Peer-to-peer соединение"
            description="Использовать прямое P2P-соединение (быстрее, но раскрывает IP)">
            <VisibilitySelect value={p2pCalls} onChange={setP2pCalls}
              label="P2P соединение для звонков" />
          </Row>
          <Row label="Звонки через VoIP"
            description="Использовать интернет-звонки вместо обычных">
            <Toggle checked={callsVoip} onChange={setCallsVoip} label="VoIP звонки" />
          </Row>
        </SectionCard>

        {/* ── Data & privacy ──────────────────────────────────────────────── */}
        <SectionCard title="Данные и приватность" icon="🗄️">
          <Row label="Синхронизация контактов"
            description="Загружать контакты телефона для поиска друзей в Kosmogram">
            <Toggle checked={syncContacts} onChange={setSyncContacts} label="Синхронизация контактов" />
          </Row>
          <Row label="Аналитика и улучшение"
            description="Отправлять анонимные данные об использовании для улучшения приложения">
            <Toggle checked={dataCollection} onChange={setDataCollection} label="Аналитика" />
          </Row>
          <Row label="Экспорт данных"
            description="Скачать все ваши данные в формате JSON (GDPR)">
            <button
              type="button"
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: "var(--color-cyan)", border: "1px solid rgba(0,212,255,0.3)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(0,212,255,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              aria-label="Запросить экспорт данных"
            >
              Запросить
            </button>
          </Row>
          <Row label="Удалить все данные"
            description="Безвозвратно удалить историю сообщений и медиафайлы">
            <button
              type="button"
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: "#ff6b6b", border: "1px solid rgba(255,107,107,0.3)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,107,107,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              aria-label="Удалить все данные"
            >
              Удалить
            </button>
          </Row>
        </SectionCard>

        {/* ── Blocked users ───────────────────────────────────────────────── */}
        <SectionCard title="Заблокированные" icon="🚫">
          <Row label="Список заблокированных"
            description="0 пользователей заблокировано">
            <button
              type="button"
              className="text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "var(--text-primary)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "var(--text-secondary)";
                e.currentTarget.style.borderColor = "var(--border-subtle)";
              }}
              aria-label="Открыть список заблокированных"
            >
              Открыть
            </button>
          </Row>
        </SectionCard>

        {/* Security info banner */}
        <div
          className="flex items-start gap-3 px-4 py-3.5 rounded-2xl mb-8"
          style={{
            background: "rgba(0,212,255,0.05)",
            border: "1px solid rgba(0,212,255,0.12)",
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--color-cyan)" strokeWidth={1.8}
            strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 flex-shrink-0 mt-0.5"
            aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <div>
            <p className="text-xs font-semibold mb-0.5" style={{ color: "var(--color-cyan)" }}>
              Шифрование TLS 1.3 + E2EE
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Все сообщения в Kosmogram передаются по зашифрованному каналу.
              Секретные чаты используют сквозное шифрование (Signal Protocol) —
              даже серверы Kosmogram не могут прочитать их содержимое.
            </p>
          </div>
        </div>
      </div>

      {/* 2FA Modal */}
      {show2FAModal && <TwoFAModal onClose={handle2FADone} />}
    </div>
  );
}
