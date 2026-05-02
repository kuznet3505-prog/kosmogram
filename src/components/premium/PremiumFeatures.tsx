const FEATURES = [
  {
    icon: "📁",
    title: "Файлы до 16 ГБ",
    desc: "Отправляй большие видео, архивы и документы без ограничений.",
  },
  {
    icon: "🎭",
    title: "Эксклюзивные стикеры",
    desc: "Доступ к премиум-паку стикеров и анимированным реакциям.",
  },
  {
    icon: "🎙️",
    title: "Голос в текст",
    desc: "Автоматическая расшифровка голосовых сообщений в любом чате.",
  },
  {
    icon: "⭐",
    title: "Значок Premium",
    desc: "Золотая звезда рядом с именем — видна всем пользователям.",
  },
  {
    icon: "🚫",
    title: "Без рекламы",
    desc: "Полностью чистый интерфейс без рекламных вставок.",
  },
  {
    icon: "🎨",
    title: "Эксклюзивные темы",
    desc: "Уникальные цветовые схемы и анимированные фоны.",
  },
  {
    icon: "📂",
    title: "Папки без лимита",
    desc: "Создавай неограниченное количество папок для чатов.",
  },
  {
    icon: "⚡",
    title: "Ускоренная загрузка",
    desc: "Приоритетный доступ к CDN — скачивание в 4× быстрее.",
  },
  {
    icon: "🤖",
    title: "AI-ассистент Pro",
    desc: "Расширенные лимиты запросов к встроенному ИИ-ассистенту.",
  },
];

export function PremiumFeatures() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {FEATURES.map((f) => (
        <div
          key={f.title}
          className="glass flex items-start gap-3 rounded-xl p-4"
          style={{
            background: "var(--glass-card)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <span className="text-2xl flex-shrink-0" aria-hidden="true">{f.icon}</span>
          <div>
            <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--text-primary)" }}>
              {f.title}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {f.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
