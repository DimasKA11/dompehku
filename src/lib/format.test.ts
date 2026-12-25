import {
  dayInMonth,
  formatCompact,
  formatDay,
  formatRupiah,
  parseDate,
  shiftMonth,
  toDateString,
} from './format';

test('rupiah has no decimals', () => {
  expect(formatRupiah(15000).replace(/\s/g, ' ')).toBe('Rp 15.000');
});

test('dates stay on the local calendar day', () => {
  expect(toDateString(new Date(2026, 0, 5, 0, 30))).toBe('2026-01-05');
  expect(toDateString(parseDate('2026-12-31'))).toBe('2026-12-31');
});

test('months shift across a year', () => {
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2026-01', -1)).toBe('2025-12');
});

test('a day past the end of a month becomes its last day', () => {
  expect(dayInMonth('2027-02', 31)).toBe('2027-02-28');
  expect(dayInMonth('2028-02', 31)).toBe('2028-02-29');
  expect(dayInMonth('2026-12', 31)).toBe('2026-12-31');
});

test('recent days have names', () => {
  const today = new Date(2026, 0, 1, 9);
  expect(formatDay('2026-01-01', today)).toBe('Hari ini');
  expect(formatDay('2025-12-31', today)).toBe('Kemarin');
  expect(formatDay('2026-02-03', today)).toBe('Selasa, 3 Feb');
  expect(formatDay('2025-12-30', today)).toBe('Selasa, 30 Des 2025');
});

test('axis labels are short', () => {
  expect([0, 500, 40_000, 1_500_000, 2_000_000_000].map(formatCompact)).toEqual([
    '0',
    '500',
    '40 rb',
    '1,5 jt',
    '2 M',
  ]);
});
