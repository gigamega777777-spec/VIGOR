import { useMemo } from 'react';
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
  const columns = useMemo(() => {
    const points = lastNDays(days);
    // chunk into weeks of 7 (oldest first)
    const cols: typeof points[] = [];
    for (let i = 0; i < points.length; i += 7) {
      cols.push(points.slice(i, i + 7));
    }
    return cols;
  }, [days]);

  const today = dayKey(Date.now());

  return (
    <div className="heatmap">
      <div className="heatmap__scroll">
        <div
          className="heatmap__grid"
          style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}
        >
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
    </div>
  );
}