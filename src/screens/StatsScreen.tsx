import { useMemo, useState } from 'react';
import {
  blockDoneCount,
  blockTasks,
  courseDoneCount,
  courseTotalTasks,
  type Course,
} from '../data/curriculum';
import { activityByDay, bestStreak, computeStreak } from '../utils/date';
import { ProgressRing } from '../components/ProgressRing';
import { Heatmap } from '../components/Heatmap';
import { ActivityChart } from '../components/ActivityChart';
import { BottomNav } from '../components/BottomNav';

interface StatsScreenProps {
  course: Course;
  completed: Record<string, number>;
  onHome: () => void;
  onReset: () => void;
  onSettings: () => void;
}

type Range = 90 | 365 | 1826;

const RANGES: { value: Range; label: string }[] = [
  { value: 90, label: '3 мес' },
  { value: 365, label: 'Год' },
  { value: 1826, label: '5 лет' },
];

export function StatsScreen({
  course,
  completed,
  onHome,
  onReset,
  onSettings,
}: StatsScreenProps) {
  const [range, setRange] = useState<Range>(365);
  const [confirmReset, setConfirmReset] = useState(false);

  const total = useMemo(() => courseTotalTasks(course), [course]);
  const done = useMemo(
    () => courseDoneCount(course, completed),
    [course, completed],
  );
  const ratio = total === 0 ? 0 : done / total;
  const counts = useMemo(() => activityByDay(completed), [completed]);
  const streak = useMemo(() => computeStreak(counts), [counts]);
  const best = useMemo(() => bestStreak(counts), [counts]);
  const activeDays = useMemo(
    () => Object.keys(counts).length,
    [counts],
  );

  return (
    <div className="screen">
      <header className="stats-header">
        <div>
          <span className="sub-header__eyebrow">Статистика</span>
          <h1>Твой прогресс</h1>
        </div>
      </header>

      <section className="stats-overview">
        <ProgressRing value={ratio} size={140} stroke={13}>
          <span className="stats-overview__pct">
            {Math.round(ratio * 100)}%
          </span>
          <span className="stats-overview__sub">
            {done}/{total}
          </span>
        </ProgressRing>
        <div className="stats-grid">
          <div className="stat-tile">
            <span className="stat-tile__value">{done}</span>
            <span className="stat-tile__label">задач</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__value is-hot">{streak}</span>
            <span className="stat-tile__label">серия дней</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__value">{best}</span>
            <span className="stat-tile__label">рекорд</span>
          </div>
          <div className="stat-tile">
            <span className="stat-tile__value">{activeDays}</span>
            <span className="stat-tile__label">активных дней</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>История активности</h3>
          <div className="segmented">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                className={`segmented__item ${
                  range === r.value ? 'is-active' : ''
                }`}
                onClick={() => setRange(r.value)}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <Heatmap days={range} counts={counts} />
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>Последние 14 дней</h3>
        </div>
        <ActivityChart counts={counts} days={14} />
      </section>

      <section className="panel">
        <div className="panel__head">
          <h3>По блокам</h3>
        </div>
        <div className="block-stats">
          {course.blocks.map((block) => {
            const total = blockTasks(block).length;
            const bDone = blockDoneCount(block, completed);
            const r = total === 0 ? 0 : bDone / total;
            return (
              <div className="block-stat" key={block.id}>
                <div className="block-stat__top">
                  <span className="block-stat__name">
                    <span className="block-stat__numeral">{block.numeral}</span>
                    {block.title}
                  </span>
                  <span className="block-stat__count">
                    {bDone}/{total}
                  </span>
                </div>
                <div className="block-stat__bar">
                  <span
                    className="block-stat__fill"
                    style={{ width: `${Math.round(r * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel panel--danger">
        {confirmReset ? (
          <div className="reset-confirm">
            <p>Точно сбросить весь прогресс? Это действие необратимо.</p>
            <div className="reset-confirm__actions">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setConfirmReset(false)}
              >
                Отмена
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
              >
                Да, сбросить
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn--danger-ghost"
            onClick={() => setConfirmReset(true)}
          >
            Сбросить прогресс
          </button>
        )}
      </section>

      <BottomNav
        active="stats"
        onHome={onHome}
        onStats={() => {}}
        onSettings={onSettings}
      />
    </div>
  );
}