export const MIN_CALENDAR_WEEKS = 5;
export const DAYS_IN_WEEK = 7;

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function getDaysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export type WeekStartsOn = 0 | 1;

export function startOfWeek(date: Date, weekStartsOn: WeekStartsOn = 0) {
  return addDays(date, -((date.getDay() - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK));
}

export function addMonths(date: Date, amount: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  target.setDate(Math.min(date.getDate(), getDaysInMonth(target)));
  return target;
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function toDateKey(date: Date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function parseDateKey(key: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return undefined;

  const [, year, month, day] = match.map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);

  // '2026-02-31'처럼 없는 날짜는 다음 달로 넘어가므로, 연·월·일이 그대로인지 확인한다.
  const isValid =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;

  return isValid ? date : undefined;
}

export function getCalendarDays(month: Date) {
  const first = startOfMonth(month);
  const offset = first.getDay();
  const neededWeeks = Math.ceil((offset + getDaysInMonth(first)) / DAYS_IN_WEEK);
  const weeks = Math.max(MIN_CALENDAR_WEEKS, neededWeeks);
  const start = addDays(first, -offset);

  return Array.from({ length: weeks * DAYS_IN_WEEK }, (_, i) => addDays(start, i));
}
