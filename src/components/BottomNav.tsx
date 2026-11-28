interface BottomNavProps {
  active: 'home' | 'stats' | 'settings';
  onHome: () => void;
  onStats: () => void;
  onSettings: () => void;
}

export function BottomNav({
  active,
  onHome,
  onStats,
  onSettings,
}: BottomNavProps) {
  return (
    <nav className="bottom-nav">
      <button
        type="button"
        className={`bottom-nav__item ${active === 'home' ? 'is-active' : ''}`}
        onClick={onHome}
      >
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M4 11.5 12 4l8 7.5M6.5 10v9h11v-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Главная</span>
      </button>
      <button
        type="button"
        className={`bottom-nav__item ${active === 'stats' ? 'is-active' : ''}`}
        onClick={onStats}
      >
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path
            d="M5 19V9M12 19V5M19 19v-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        <span>Прогресс</span>
      </button>
      <button
        type="button"
        className={`bottom-nav__item ${active === 'settings' ? 'is-active' : ''}`}
        onClick={onSettings}
      >
        <svg viewBox="0 0 24 24" width="22" height="22">
          <circle
            cx="12"
            cy="12"
            r="3.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M12 3v2.2M12 18.8V21M4.2 7.5l1.9 1.1M17.9 15.4l1.9 1.1M4.2 16.5l1.9-1.1M17.9 8.6l1.9-1.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span>Настройки</span>
      </button>
    </nav>
  );
}