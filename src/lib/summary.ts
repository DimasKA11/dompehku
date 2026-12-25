/** Small calculations for the screens. Nothing here touches the database, so all of it is easy to test. */

/** 'near' starts at 80% of the budget, 'over' only once it is exceeded. */
export function budgetStatus(spent: number, budget: number) {
  if (spent > budget) return 'over';
  return spent >= budget * 0.8 ? 'near' : 'ok';
}

type Item = { date: string; amount: number; type: 'income' | 'expense' };

/** Groups a list already sorted by date. A day's total is income minus expenses. */
export function groupByDay<T extends Item>(items: T[]) {
  const days: { date: string; total: number; data: T[] }[] = [];
  for (const item of items) {
    if (days.at(-1)?.date !== item.date) days.push({ date: item.date, total: 0, data: [] });
    const day = days.at(-1)!;
    day.data.push(item);
    day.total += item.type === 'income' ? item.amount : -item.amount;
  }
  return days;
}

/** Rounds up to a clean number for the top of a chart axis. */
export function niceMax(value: number) {
  if (value <= 0) return 1;
  const size = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 3, 4, 5, 6, 8, 10].find((step) => step * size >= value)! * size;
}

export type SkyTime = 'day' | 'evening' | 'night';

/** Which sky the home screen shows at this hour, 0 to 23. */
export function skyTime(hour: number): SkyTime {
  if (hour >= 5 && hour < 16) return 'day';
  return hour >= 16 && hour < 19 ? 'evening' : 'night';
}

/** A budget running out matters more than the time of day. */
export function mascotMood(categories: { total: number; budget: number | null }[], sky: SkyTime) {
  if (categories.some((c) => c.budget && budgetStatus(c.total, c.budget) !== 'ok')) return 'worried';
  return sky === 'night' ? 'sleepy' : 'happy';
}
