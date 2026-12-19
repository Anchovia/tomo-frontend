import {
  type FocusSessionListItem,
  type FocusSessionListResponse,
  type FocusSessionPeriod,
  formatFocusMinutes,
  NO_TODO_TITLE,
} from '@/entities/record';
import {
  addDays,
  DAYS_IN_WEEK,
  formatPeriodLabel,
  getDaysInMonth,
  isSameDay,
  parseDateKey,
  type PeriodUnit,
  startOfDay,
  startOfMonth,
  startOfWeek,
  toDateKey,
} from '@/shared/lib';

export const RECORD_WEEK_STARTS_ON = 1;

export type RecordDaySummary = {
  // 로컬 날짜 YYYY-MM-DD
  date: string;
  sessionCount: number;
  completedCount: number;
  focusMinutes: number;
  todoTitles: string[];
};

const FOCUS_SESSION_PERIOD: Record<PeriodUnit, FocusSessionPeriod> = {
  day: 'DAY',
  week: 'WEEK',
  month: 'MONTH',
};

export function parseRecordPeriod(params: URLSearchParams): { unit: PeriodUnit; date: Date } {
  const unit = params.get('unit');
  const date = parseDateKey(params.get('date') ?? '');
  return {
    unit: unit === 'day' || unit === 'month' ? unit : 'week',
    date:
      date && date.getFullYear() > 1000 && date.getFullYear() < 9999
        ? date
        : startOfDay(new Date()),
  };
}

export function toPeriodParams(unit: PeriodUnit, date: Date) {
  return { period: FOCUS_SESSION_PERIOD[unit], date: toDateKey(date) };
}

export function toRecordStats(
  focusSeconds: number | undefined,
  counts: Pick<FocusSessionListResponse, 'totalElements' | 'completedCount'> | undefined,
) {
  return [
    {
      label: '집중 시간',
      value: focusSeconds === undefined ? null : formatFocusMinutes(Math.floor(focusSeconds / 60)),
    },
    { label: '집중 세션', value: counts ? `${counts.totalElements}회` : null },
    { label: '완료', value: counts ? `${counts.completedCount}회` : null },
  ];
}

export function uniqueBySessionId(sessions: FocusSessionListItem[]) {
  return [...new Map(sessions.map((session) => [session.sessionId, session])).values()];
}

type RecordDayGroup = {
  date: Date;
  sessions: FocusSessionListItem[];
};

export function groupByDay(sessions: FocusSessionListItem[]) {
  const groups: RecordDayGroup[] = [];
  for (const session of sessions) {
    const date = startOfDay(new Date(session.startedAt));
    const last = groups.at(-1);
    if (last && isSameDay(last.date, date)) last.sessions.push(session);
    else groups.push({ date, sessions: [session] });
  }
  return groups;
}

export function toDailyFocusSeconds(points: { key: string; focusSeconds: number }[]) {
  return Object.fromEntries(points.map((point) => [point.key, point.focusSeconds]));
}

export function formatDayTitle(date: Date, today: Date) {
  const label = formatPeriodLabel(date, 'day');
  if (isSameDay(date, today)) return `오늘 · ${label}`;
  if (isSameDay(date, addDays(today, -1))) return `어제 · ${label}`;
  return label;
}

type RecordWeekGroup = {
  start: Date;
  days: RecordDaySummary[];
  focusSeconds: number;
};

export function groupByWeek(
  sessions: FocusSessionListItem[],
  dailySeconds: Record<string, number>,
) {
  const weeks: RecordWeekGroup[] = [];
  for (const { date, sessions: daySessions } of groupByDay(sessions)) {
    const start = startOfWeek(date, RECORD_WEEK_STARTS_ON);
    const focusSeconds = dailySeconds[toDateKey(date)];
    const day: RecordDaySummary = {
      date: toDateKey(date),
      sessionCount: daySessions.length,
      completedCount: daySessions.filter((session) => session.status === 'COMPLETED').length,
      focusMinutes: Math.floor(focusSeconds / 60),
      todoTitles: [...new Set(daySessions.map((session) => session.todoTitle ?? NO_TODO_TITLE))],
    };
    const last = weeks.at(-1);
    if (last && isSameDay(last.start, start)) {
      last.days.push(day);
      last.focusSeconds += focusSeconds;
    } else {
      weeks.push({ start, days: [day], focusSeconds });
    }
  }
  return weeks;
}

export function formatWeekTitle(start: Date, month: Date, today: Date) {
  const monthStart = startOfMonth(month);
  const monthEnd = addDays(monthStart, getDaysInMonth(month) - 1);
  const weekEnd = addDays(start, DAYS_IN_WEEK - 1);
  const from = start < monthStart ? monthStart : start;
  const to = weekEnd > monthEnd ? monthEnd : weekEnd;
  const range = isSameDay(from, to)
    ? `${from.getMonth() + 1}월 ${from.getDate()}일`
    : `${from.getMonth() + 1}월 ${from.getDate()}일 – ${to.getDate()}일`;
  return isSameDay(start, startOfWeek(today, RECORD_WEEK_STARTS_ON)) ? `이번 주 · ${range}` : range;
}
