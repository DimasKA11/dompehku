/** Turns numbers and dates into text and back. Nothing here touches the database or the screen. */

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** 15000 becomes "Rp 15.000". */
export const formatRupiah = (amount: number) => rupiah.format(amount);

/** Local calendar date as YYYY-MM-DD. toISOString would shift it to UTC. */
export function toDateString(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Today as YYYY-MM-DD. */
export const today = () => toDateString(new Date());

/** This month as YYYY-MM. */
export const currentMonth = () => today().slice(0, 7);

/** Turns YYYY-MM-DD, or YYYY-MM for the first of the month, into a local Date. */
export function parseDate(value: string) {
  const [year, month, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** Moves a YYYY-MM month by a number of months. */
export function shiftMonth(month: string, by: number) {
  const date = parseDate(month);
  date.setMonth(date.getMonth() + by);
  return toDateString(date).slice(0, 7);
}

/** The given day in a YYYY-MM month, or its last day when the month is shorter. */
export function dayInMonth(month: string, day: number) {
  const [year, monthNumber] = month.split('-').map(Number);
  const lastDay = new Date(year, monthNumber, 0).getDate();
  return `${month}-${String(Math.min(day, lastDay)).padStart(2, '0')}`;
}

/** 2026-12 becomes "Desember 2026". */
export const formatMonth = (month: string) =>
  parseDate(month).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

/** 2026-12 becomes "Des". */
export const formatMonthShort = (month: string) =>
  parseDate(month).toLocaleDateString('id-ID', { month: 'short' });

/** Short form for chart axes: 1.500.000 becomes "1,5 jt". */
export function formatCompact(amount: number) {
  for (const [size, unit] of [
    [1e9, 'M'],
    [1e6, 'jt'],
    [1e3, 'rb'],
  ] as const)
    if (amount >= size) return `${String(Math.round((amount / size) * 100) / 100).replace('.', ',')} ${unit}`;
  return String(amount);
}

/** Heading for a day in the list. */
export function formatDay(date: string, now = new Date()) {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (date === toDateString(now)) return 'Hari ini';
  if (date === toDateString(yesterday)) return 'Kemarin';
  const day = parseDate(date);
  return day.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: day.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  });
}

/** 2026-12-24 becomes "24 Des 2026". */
export const formatDate = (date: string) =>
  parseDate(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
