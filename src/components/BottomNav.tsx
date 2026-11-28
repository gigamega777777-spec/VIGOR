interface BottomNavProps {
  active: 'home' | 'stats';
  onHome: () => void;
  onStats: () => void;
}

export function BottomNav({ active, onHome, onStats }: BottomNavProps) {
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
    </nav>
  );
}