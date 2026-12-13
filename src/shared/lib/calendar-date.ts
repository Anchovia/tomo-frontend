export const MIN_CALENDAR_WEEKS = 5;
export const DAYS_IN_WEEK = 7;

export const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getDaysInMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function addDays(date: Date, amount: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function startOfWeek(date: Date) {
  return addDays(date, -date.getDay());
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

export function getCalendarDays(month: Date) {
  const first = startOfMonth(month);
  const offset = first.getDay();
  const neededWeeks = Math.ceil((offset + getDaysInMonth(first)) / DAYS_IN_WEEK);
  const weeks = Math.max(MIN_CALENDAR_WEEKS, neededWeeks);
  const start = addDays(first, -offset);

  return Array.from({ length: weeks * DAYS_IN_WEEK }, (_, i) => addDays(start, i));
}
