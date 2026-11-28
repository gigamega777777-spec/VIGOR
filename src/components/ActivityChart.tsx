import { useMemo } from 'react';
import { dayKey, lastNDays } from '../utils/date';

interface ActivityChartProps {
  counts: Record<string, number>;
  days?: number;
}

const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function ActivityChart({ counts, days = 14 }: ActivityChartProps) {
  const data = useMemo(() => {
    const points = lastNDays(days);
    const max = Math.max(1, ...points.map((p) => counts[p.key] ?? 0));
    return points.map((p) => {
      const value = counts[p.key] ?? 0;
      const d = new Date(p.ts);
      return {
        key: p.key,
        value,
        height: Math.round((value / max) * 100),
        weekday: WEEKDAYS[d.getDay()],
        isToday: p.key === dayKey(Date.now()),
      };
    });
  }, [counts, days]);

  return (
    <div className="activity-chart">
      {data.map((d) => (
        <div className="activity-chart__col" key={d.key}>
          <div className="activity-chart__bar-wrap">
            <div
              className={`activity-chart__bar ${d.value > 0 ? 'has-value' : ''}`}
              style={{ height: `${Math.max(d.height, 3)}%` }}
              title={`${d.key}: ${d.value}`}
            />
          </div>
          <span className={`activity-chart__label ${d.isToday ? 'is-today' : ''}`}>
            {d.weekday}
          </span>
        </div>
      ))}
    </div>
  );
}