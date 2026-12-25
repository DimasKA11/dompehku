import { budgetStatus, groupByDay, mascotMood, niceMax, skyTime } from './summary';

test('budget warns from 80% and is over only past the limit', () => {
  expect([0, 79, 80, 100, 101].map((spent) => budgetStatus(spent, 100))).toEqual([
    'ok',
    'ok',
    'near',
    'near',
    'over',
  ]);
});

test('groups by day in order, with income minus expenses', () => {
  const items = [
    { date: '2026-12-24', amount: 100, type: 'income' as const },
    { date: '2026-12-24', amount: 30, type: 'expense' as const },
    { date: '2026-12-20', amount: 5, type: 'expense' as const },
  ];
  expect(groupByDay(items).map((d) => [d.date, d.total, d.data.length])).toEqual([
    ['2026-12-24', 70, 2],
    ['2026-12-20', -5, 1],
  ]);
  expect(groupByDay([])).toEqual([]);
});

test('chart axis ends on a clean number that fits', () => {
  expect([0, 40_000, 5_000_000, 5_000_001, 7_200_000, 95].map(niceMax)).toEqual([
    1, 40_000, 5_000_000, 6_000_000, 8_000_000, 100,
  ]);
});

test('the sky follows the clock', () => {
  expect([0, 4, 5, 15, 16, 18, 19, 23].map(skyTime)).toEqual([
    'night',
    'night',
    'day',
    'day',
    'evening',
    'evening',
    'night',
    'night',
  ]);
});

test('the mascot worries about budgets first, then gets sleepy at night', () => {
  const spent = (total: number, budget: number | null) => [{ total, budget }];
  expect(mascotMood(spent(90, 100), 'night')).toBe('worried');
  expect(mascotMood(spent(10, 100), 'night')).toBe('sleepy');
  expect(mascotMood(spent(90, null), 'day')).toBe('happy');
});
