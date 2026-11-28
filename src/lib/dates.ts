const DAY = 864e5;
export const toTime = (d: string) => Date.parse(d + 'T00:00:00Z');
export const daysBetween = (a: string, b: string) => Math.round((toTime(b) - toTime(a)) / DAY);
export const addDays = (d: string, n: number) => new Date(toTime(d) + n * DAY).toISOString().slice(0, 10);
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const shortDate = (d: string | null) => (d ? `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1]}` : '');

// Expected progress if work ran evenly from start to finish, as a percentage.
export function expectedPercent(start: string, end: string, today: string) {
  const span = Math.max(1, daysBetween(start, end));
  return Math.max(0, Math.min(100, Math.round((daysBetween(start, today) / span) * 100)));
}

export type ItemStatus = 'done' | 'behind' | 'on_track' | 'upcoming';
export function itemStatus(start: string, end: string, pct: number, today: string): ItemStatus {
  if (pct >= 100) return 'done';
  if (today < start) return 'upcoming';
  if (today > end || expectedPercent(start, end, today) - pct > 10) return 'behind';
  return 'on_track';
}
