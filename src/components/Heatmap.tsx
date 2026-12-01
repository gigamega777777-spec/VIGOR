import { useEffect, useMemo, useRef } from 'react';
import { dayKey, lastNDays } from '../utils/date';

interface HeatmapProps {
  /** number of days to show: 90 (3 мес), 365 (год), 1826 (5 лет) */
  days: 90 | 365 | 1826;
  counts: Record<string, number>;
}

const LEVEL_COLORS = [
  'var(--heat-0)',
  'var(--heat-1)',
  'var(--heat-2)',
  'var(--heat-3)',
  'var(--heat-4)',
];

function levelFor(count: number): number {
  if (!count) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

export function Heatmap({ days, counts }: HeatmapProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const columns = useMemo(() => {
    // oldest -> newest, so the grid fills left to right over time
    const points = lastNDays(days);
    const cols: typeof points[] = [];
    for (let i = 0; i < points.length; i += 7) {
      cols.push(points.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  // always start at the beginning (left edge), never at the end
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = 0;
  }, [days]);

  const today = dayKey(Date.now());

  const scrollToStart = () => {
    scrollRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const scrollToToday = () => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
  };

  return (
    <div className="heatmap">
      <div className="heatmap__scroll" ref={scrollRef}>
        <div className="heatmap__grid">
          {columns.map((week, wi) => (
            <div className="heatmap__col" key={wi}>
              {week.map((day) => {
                const count = counts[day.key] ?? 0;
                const level = levelFor(count);
                const isToday = day.key === today;
                const label = `${day.key}: ${count} задач`;
                return (
                  <div
                    key={day.key}
                    className={`heatmap__cell level-${level} ${
                      isToday ? 'is-today' : ''
                    }`}
                    style={{ background: LEVEL_COLORS[level] }}
                    title={label}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap__legend">
        <span>меньше</span>
        {LEVEL_COLORS.map((c, i) => (
          <span
            key={i}
            className="heatmap__legend-swatch"
            style={{ background: c }}
          />
        ))}
        <span>больше</span>
      </div>

      <div className="heatmap__nav">
        <button type="button" onClick={scrollToStart}>
          ← К началу
        </button>
        <button type="button" onClick={scrollToToday}>
          Сегодня →
        </button>
      </div>
    </div>
  );
}