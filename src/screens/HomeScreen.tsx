import { useMemo, useState } from 'react';
import { BLOCKS, TOTAL_TASKS, totalDoneCount } from '../data/curriculum';
import { randomMotto, randomQuote } from '../data/quotes';
import { computeStreak, activityByDay } from '../utils/date';
import { BlockCard } from '../components/BlockCard';
import { QuoteCard } from '../components/QuoteCard';
import { ProgressRing } from '../components/ProgressRing';
import { BottomNav } from '../components/BottomNav';

interface HomeScreenProps {
  completed: Record<string, number>;
  lastLessonId: string | null;
  continueTarget: { blockId: string; lessonId: string } | null;
  onOpenBlock: (blockId: string) => void;
  onContinue: () => void;
  onStats: () => void;
  onSettings: () => void;
}

export function HomeScreen({
  completed,
  lastLessonId,
  continueTarget,
  onOpenBlock,
  onContinue,
  onStats,
  onSettings,
}: HomeScreenProps) {
  const [quoteState, setQuoteState] = useState(() => randomQuote());
  const [motto, setMotto] = useState(() => randomMotto());

  const done = useMemo(() => totalDoneCount(completed), [completed]);
  const ratio = TOTAL_TASKS === 0 ? 0 : done / TOTAL_TASKS;
  const streak = useMemo(
    () => computeStreak(activityByDay(completed)),
    [completed],
  );

  const refreshQuote = () => {
    setQuoteState((prev) => randomQuote(prev.index));
    setMotto(randomMotto());
  };

  const lastLessonTitle = useMemo(() => {
    if (!lastLessonId) return null;
    for (const b of BLOCKS) {
      const l = b.lessons.find((x) => x.id === lastLessonId);
      if (l) return l.title;
    }
    return null;
  }, [lastLessonId]);

  return (
    <div className="screen">
      <header className="home-header">
        <div className="brand">
          <span className="brand__mark">V</span>
          <span className="brand__name">VIGOR</span>
          <span className="brand__tag">REACT</span>
        </div>
        <div className={`streak-chip ${streak > 0 ? 'is-hot' : ''}`}>
          <span className="streak-chip__flame">▲</span>
          <span>{streak}</span>
          <span className="streak-chip__label">дней</span>
        </div>
      </header>

      <QuoteCard
        quote={quoteState.quote}
        motto={motto}
        onRefresh={refreshQuote}
      />

      <section className="hero-card">
        <ProgressRing value={ratio} size={132} stroke={12}>
          <span className="hero-card__pct">{Math.round(ratio * 100)}%</span>
          <span className="hero-card__sub">пройдено</span>
        </ProgressRing>
        <div className="hero-card__info">
          <h2 className="hero-card__title">
            {done === TOTAL_TASKS ? 'Ты прошёл всё.' : 'Держи темп.'}
          </h2>
          <p className="hero-card__text">
            {done} из {TOTAL_TASKS} задач выполнено
            {lastLessonTitle ? ` · последний урок: ${lastLessonTitle}` : ''}
          </p>
          <button
            type="button"
            className="btn btn--primary hero-card__cta"
            onClick={onContinue}
          >
            {continueTarget
              ? 'Продолжить обучение'
              : done === TOTAL_TASKS
                ? 'Посмотреть прогресс'
                : 'Начать обучение'}
            <span className="btn__arrow">→</span>
          </button>
        </div>
      </section>

      <div className="section-head">
        <h3>Блоки</h3>
        <span className="section-head__count">{BLOCKS.length}</span>
      </div>

      <div className="block-list">
        {BLOCKS.map((block) => (
          <BlockCard
            key={block.id}
            block={block}
            completed={completed}
            onOpen={onOpenBlock}
          />
        ))}
      </div>

      <BottomNav
        active="home"
        onHome={() => {}}
        onStats={onStats}
        onSettings={onSettings}
      />
    </div>
  );
}