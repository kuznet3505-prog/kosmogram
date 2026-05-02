/**
 * Kosmogram i18n — lightweight translation system.
 * Stores selected language in localStorage and applies it app-wide.
 */

export interface Language {
  code: string;
  label: string;
  flag: string;
  rtl?: boolean;
}

export const LANGUAGES: Language[] = [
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
  { code: "ar", label: "العربية",    flag: "🇸🇦", rtl: true },
  { code: "hi", label: "हिन्दी",     flag: "🇮🇳" },
  { code: "id", label: "Indonesia",  flag: "🇮🇩" },
];

// ─── Translations ─────────────────────────────────────────────────────────────

type TranslationKey =
  | "settings"
  | "notifications"
  | "privacy"
  | "appearance"
  | "language"
  | "chats"
  | "profile"
  | "sessions"
  | "help"
  | "account"
  | "messages"
  | "search"
  | "edit"
  | "save"
  | "cancel"
  | "delete"
  | "logout"
  | "subscription"
  | "lunes"
  | "premium";

type Translations = Record<TranslationKey, string>;

const TRANSLATIONS: Record<string, Translations> = {
  ru: {
    settings: "Настройки", notifications: "Уведомления", privacy: "Конфиденциальность",
    appearance: "Внешний вид", language: "Язык", chats: "Чаты", profile: "Профиль",
    sessions: "Активные сессии", help: "Помощь", account: "Аккаунт",
    messages: "Сообщения", search: "Поиск", edit: "Изменить", save: "Сохранить",
    cancel: "Отмена", delete: "Удалить", logout: "Выйти",
    subscription: "Подписка", lunes: "Луны", premium: "Kosmo Star",
  },
  en: {
    settings: "Settings", notifications: "Notifications", privacy: "Privacy",
    appearance: "Appearance", language: "Language", chats: "Chats", profile: "Profile",
    sessions: "Active Sessions", help: "Help", account: "Account",
    messages: "Messages", search: "Search", edit: "Edit", save: "Save",
    cancel: "Cancel", delete: "Delete", logout: "Log out",
    subscription: "Subscription", lunes: "Lunes", premium: "Kosmo Star",
  },
  ja: {
    settings: "設定", notifications: "通知", privacy: "プライバシー",
    appearance: "外観", language: "言語", chats: "チャット", profile: "プロフィール",
    sessions: "アクティブセッション", help: "ヘルプ", account: "アカウント",
    messages: "メッセージ", search: "検索", edit: "編集", save: "保存",
    cancel: "キャンセル", delete: "削除", logout: "ログアウト",
    subscription: "サブスクリプション", lunes: "ルーン", premium: "Kosmo Star",
  },
  zh: {
    settings: "设置", notifications: "通知", privacy: "隐私",
    appearance: "外观", language: "语言", chats: "聊天", profile: "个人资料",
    sessions: "活跃会话", help: "帮助", account: "账户",
    messages: "消息", search: "搜索", edit: "编辑", save: "保存",
    cancel: "取消", delete: "删除", logout: "退出",
    subscription: "订阅", lunes: "月亮币", premium: "Kosmo Star",
  },
  ko: {
    settings: "설정", notifications: "알림", privacy: "개인정보",
    appearance: "외관", language: "언어", chats: "채팅", profile: "프로필",
    sessions: "활성 세션", help: "도움말", account: "계정",
    messages: "메시지", search: "검색", edit: "편집", save: "저장",
    cancel: "취소", delete: "삭제", logout: "로그아웃",
    subscription: "구독", lunes: "루네스", premium: "Kosmo Star",
  },
  de: {
    settings: "Einstellungen", notifications: "Benachrichtigungen", privacy: "Datenschutz",
    appearance: "Erscheinungsbild", language: "Sprache", chats: "Chats", profile: "Profil",
    sessions: "Aktive Sitzungen", help: "Hilfe", account: "Konto",
    messages: "Nachrichten", search: "Suchen", edit: "Bearbeiten", save: "Speichern",
    cancel: "Abbrechen", delete: "Löschen", logout: "Abmelden",
    subscription: "Abonnement", lunes: "Lunes", premium: "Kosmo Star",
  },
  fr: {
    settings: "Paramètres", notifications: "Notifications", privacy: "Confidentialité",
    appearance: "Apparence", language: "Langue", chats: "Discussions", profile: "Profil",
    sessions: "Sessions actives", help: "Aide", account: "Compte",
    messages: "Messages", search: "Rechercher", edit: "Modifier", save: "Enregistrer",
    cancel: "Annuler", delete: "Supprimer", logout: "Déconnexion",
    subscription: "Abonnement", lunes: "Lunes", premium: "Kosmo Star",
  },
  es: {
    settings: "Configuración", notifications: "Notificaciones", privacy: "Privacidad",
    appearance: "Apariencia", language: "Idioma", chats: "Chats", profile: "Perfil",
    sessions: "Sesiones activas", help: "Ayuda", account: "Cuenta",
    messages: "Mensajes", search: "Buscar", edit: "Editar", save: "Guardar",
    cancel: "Cancelar", delete: "Eliminar", logout: "Cerrar sesión",
    subscription: "Suscripción", lunes: "Lunas", premium: "Kosmo Star",
  },
  tr: {
    settings: "Ayarlar", notifications: "Bildirimler", privacy: "Gizlilik",
    appearance: "Görünüm", language: "Dil", chats: "Sohbetler", profile: "Profil",
    sessions: "Aktif Oturumlar", help: "Yardım", account: "Hesap",
    messages: "Mesajlar", search: "Ara", edit: "Düzenle", save: "Kaydet",
    cancel: "İptal", delete: "Sil", logout: "Çıkış yap",
    subscription: "Abonelik", lunes: "Lunes", premium: "Kosmo Star",
  },
  uk: {
    settings: "Налаштування", notifications: "Сповіщення", privacy: "Конфіденційність",
    appearance: "Зовнішній вигляд", language: "Мова", chats: "Чати", profile: "Профіль",
    sessions: "Активні сесії", help: "Допомога", account: "Акаунт",
    messages: "Повідомлення", search: "Пошук", edit: "Змінити", save: "Зберегти",
    cancel: "Скасувати", delete: "Видалити", logout: "Вийти",
    subscription: "Підписка", lunes: "Луни", premium: "Kosmo Star",
  },
  ar: {
    settings: "الإعدادات", notifications: "الإشعارات", privacy: "الخصوصية",
    appearance: "المظهر", language: "اللغة", chats: "المحادثات", profile: "الملف الشخصي",
    sessions: "الجلسات النشطة", help: "المساعدة", account: "الحساب",
    messages: "الرسائل", search: "بحث", edit: "تعديل", save: "حفظ",
    cancel: "إلغاء", delete: "حذف", logout: "تسجيل الخروج",
    subscription: "الاشتراك", lunes: "لونيس", premium: "Kosmo Star",
  },
};

// Fallback to English for missing translations
function getTranslations(code: string): Translations {
  return TRANSLATIONS[code] ?? TRANSLATIONS["en"];
}

// ─── Store ────────────────────────────────────────────────────────────────────

const STORAGE_KEY = "kosmogram-language";
type LangListener = (code: string) => void;

let _currentLang = "ru";
const _listeners = new Set<LangListener>();

function notify() {
  _listeners.forEach((l) => l(_currentLang));
}

export function getCurrentLanguage(): string {
  return _currentLang;
}

export function setLanguage(code: string) {
  _currentLang = code;
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch { /* ignore */ }

  // Apply RTL if needed
  const lang = LANGUAGES.find((l) => l.code === code);
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("lang", code);
    document.documentElement.setAttribute("dir", lang?.rtl ? "rtl" : "ltr");
  }

  notify();
}

export function initLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.find((l) => l.code === saved)) {
      setLanguage(saved);
    }
  } catch { /* ignore */ }
}

export function subscribeToLanguage(listener: LangListener): () => void {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
}

export function t(key: TranslationKey): string {
  return getTranslations(_currentLang)[key] ?? getTranslations("en")[key];
}
