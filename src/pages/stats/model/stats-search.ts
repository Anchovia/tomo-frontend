import { parseDateKey, type PeriodUnit, startOfDay, toDateKey } from '@/shared/lib';

export type StatsTab = 'overview' | 'calendar';

export type StatsSearch = {
  tab: StatsTab;
  unit: PeriodUnit;
  date: Date;
  day: Date | null;
};

function parseValidDate(value: string | null) {
  const date = parseDateKey(value ?? '');
  return date && date.getFullYear() > 1000 && date.getFullYear() < 9999 ? date : null;
}

export function parseStatsSearch(params: URLSearchParams): StatsSearch {
  const unit = params.get('unit');
  return {
    tab: params.get('tab') === 'calendar' ? 'calendar' : 'overview',
    unit: unit === 'day' || unit === 'month' ? unit : 'week',
    date: parseValidDate(params.get('date')) ?? startOfDay(new Date()),
    day: parseValidDate(params.get('day')),
  };
}

export function toStatsSearch({ tab, unit, date, day }: StatsSearch) {
  const search: Record<string, string> = { tab, unit, date: toDateKey(date) };
  if (tab === 'calendar' && day) search.day = toDateKey(day);
  return search;
}
