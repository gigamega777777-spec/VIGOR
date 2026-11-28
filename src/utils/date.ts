export interface DayPoint {
  key: string;
  ts: number;
}

/** Local-time day key in YYYY-MM-DD form. */
export function dayKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Map of dayKey -> number of tasks completed that day. */
export function activityByDay(
  completed: Record<string, number>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const ts of Object.values(completed)) {
    if (typeof ts !== 'number' || !isFinite(ts)) continue;
    const k = dayKey(ts);
    out[k] = (out[k] ?? 0) + 1;
  }
  return out;
}

/** Last `n` days (oldest first), ending today. */
export function lastNDays(n: number): DayPoint[] {
  const points: DayPoint[] = [];
  const today = startOfDay(Date.now());
  for (let i = n - 1; i >= 0; i -= 1) {
    const ts = today - i * 86_400_000;
    points.push({ key: dayKey(ts), ts });
  }
  return points;
}

/** Consecutive-day streak ending today (or yesterday if today is empty). */
export function computeStreak(counts: Record<string, number>): number {
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  if (!counts[dayKey(cursor.getTime())]) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (counts[dayKey(cursor.getTime())]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 100_000) break;
  }
  return streak;
}

/** Best (longest) streak ever recorded. */
export function bestStreak(counts: Record<string, number>): number {
  const keys = Object.keys(counts).sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const key of keys) {
    const ts = startOfDay(new Date(`${key}T00:00:00`).getTime());
    if (prev !== null && ts - prev === 86_400_000) {
      run += 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prev = ts;
  }
  return best;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}