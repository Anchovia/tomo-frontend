import {
  addDays,
  addMonths,
  DAYS_IN_WEEK,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  WEEKDAY_LABELS,
  type WeekStartsOn,
} from './calendar-date';

export type PeriodUnit = 'day' | 'week' | 'month';

export function shiftPeriod(date: Date, unit: PeriodUnit, amount: number) {
  switch (unit) {
    case 'day':
      return addDays(date, amount);
    case 'week':
      return addDays(date, amount * DAYS_IN_WEEK);
    case 'month':
      // 1일 기준으로 이동해 31일 → 2월 28일 → 3월 28일처럼 날짜가 줄어드는 걸 막는다
      return addMonths(startOfMonth(date), amount);
  }
}

export function isSamePeriod(a: Date, b: Date, unit: PeriodUnit, weekStartsOn: WeekStartsOn = 0) {
  switch (unit) {
    case 'day':
      return isSameDay(a, b);
    case 'week':
      return isSameDay(startOfWeek(a, weekStartsOn), startOfWeek(b, weekStartsOn));
    case 'month':
      return isSameMonth(a, b);
  }
}

export function formatPeriodLabel(date: Date, unit: PeriodUnit, weekStartsOn: WeekStartsOn = 0) {
  switch (unit) {
    case 'day':
      return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAY_LABELS[date.getDay()]})`;
    case 'week': {
      const start = startOfWeek(date, weekStartsOn);
      const end = addDays(start, DAYS_IN_WEEK - 1);
      return `${start.getMonth() + 1}월 ${start.getDate()}일 – ${end.getMonth() + 1}월 ${end.getDate()}일`;
    }
    case 'month':
      return `${date.getFullYear()}년 ${date.getMonth() + 1}월`;
  }
}
