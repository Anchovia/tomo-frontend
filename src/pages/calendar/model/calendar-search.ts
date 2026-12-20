import { parseDateKey, type PeriodUnit, startOfDay, toDateKey } from '@/shared/lib';

export const DEFAULT_CALENDAR_UNIT: PeriodUnit = 'month';

function isPeriodUnit(value: string | null): value is PeriodUnit {
  return value === 'day' || value === 'week' || value === 'month';
}

// 주소에 기간 단위와 기준 날짜를 두어 새로고침해도 같은 날짜를 본다
export function parseCalendarSearch(params: URLSearchParams, today = new Date()) {
  const unit = params.get('unit');
  const date = parseDateKey(params.get('date') ?? '');
  return {
    unit: isPeriodUnit(unit) ? unit : DEFAULT_CALENDAR_UNIT,
    date: date ?? startOfDay(today),
  };
}

export function toCalendarSearch(unit: PeriodUnit, date: Date) {
  const search = new URLSearchParams();
  if (unit !== DEFAULT_CALENDAR_UNIT) search.set('unit', unit);
  search.set('date', toDateKey(date));
  return search;
}
