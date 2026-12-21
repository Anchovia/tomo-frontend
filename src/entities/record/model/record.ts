import type { HeatmapLevel } from '@/shared/ui';

export type FocusRecordResult = 'COMPLETED' | 'STOPPED';

// 시각은 서버가 UTC ISO 8601로 준다. 화면에는 로컬 시각으로 보여준다.
export type FocusRecord = {
  id: number;
  result: FocusRecordResult;
  startedAt: string;
  endedAt: string;
  focusMinutes: number;
  pomodoroCount: number;
  todo: { id: number; title: string } | null;
  reflection: string | null;
};

export const FOCUS_RECORD_RESULT_LABEL: Record<FocusRecordResult, string> = {
  COMPLETED: '완료',
  STOPPED: '중단',
};

export const NO_TODO_TITLE = 'To-do 없이 집중';

export function formatFocusMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (hours === 0) return `${rest}분`;
  if (rest === 0) return `${hours}시간`;
  return `${hours}시간 ${rest}분`;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatClock(iso: string) {
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatTimeRange(startIso: string, endIso: string) {
  return `${formatClock(startIso)}–${formatClock(endIso)}`;
}

const isSameLocalDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export function formatRecordDay(iso: string) {
  const date = new Date(iso);
  if (isSameLocalDay(date, new Date())) return '오늘';
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

// 서비스 정책의 집중 잔디 기준(분): 10 · 30 · 60 · 120
export function getHeatmapLevel(focusMinutes: number): HeatmapLevel {
  if (focusMinutes >= 120) return 4;
  if (focusMinutes >= 60) return 3;
  if (focusMinutes >= 30) return 2;
  if (focusMinutes >= 10) return 1;
  return 0;
}

export type FocusSessionPeriod = 'DAY' | 'WEEK' | 'MONTH';

// todoId로 조회할 때만 period를 생략 가능하다
export type FocusSessionListParams =
  | { period: FocusSessionPeriod; date?: string; todoId?: number }
  | { period?: undefined; date?: undefined; todoId: number };

export type FocusSessionListItem = {
  sessionId: string;
  status: FocusRecordResult;
  focusMinutes: number;
  breakMinutes: number;
  repeatCount: number;
  totalFocusMinutes: number;
  todoTitle: string | null;
  recordId: number | null;
  reflection: string | null;
  startedAt: string;
  endedAt: string;
  currentCount: number;
};

export type FocusSessionListResponse = {
  session: FocusSessionListItem[];
  page: number;
  size: number;
  totalElements: number;
  completedCount: number;
};

export type FocusSessionDetail = {
  sessionId: string;
  status: FocusRecordResult;
  focusMinutes: number;
  breakMinutes: number;
  repeatCount: number;
  currentCount: number;
  totalFocusMinutes: number;
  totalPausedMinutes: number;
  totalBreakMinutes: number;
  todoTitle: string | null;
  recordId: number | null;
  startedAt: string;
  endedAt: string;
  todoId: number | null;
};

// RecordRow에 필요한 값
export type FocusRecordSummary = Pick<
  FocusRecord,
  'result' | 'startedAt' | 'focusMinutes' | 'pomodoroCount'
> & { todo: { title: string } | null };

export function toFocusRecordSummary(item: FocusSessionListItem): FocusRecordSummary {
  return {
    result: item.status,
    startedAt: item.startedAt,
    focusMinutes: item.totalFocusMinutes,
    pomodoroCount: item.currentCount,
    todo: item.todoTitle === null ? null : { title: item.todoTitle },
  };
}

// 중단한 세션은 뽀모도로 횟수에 넣지 않는다.
export function countPomodoros(sessions: FocusSessionListItem[]) {
  return sessions
    .filter((session) => session.status === 'COMPLETED')
    .reduce((sum, session) => sum + session.currentCount, 0);
}

export function toFocusSessionStats(session: FocusSessionDetail) {
  return [
    { label: '순공시간', value: formatFocusMinutes(session.totalFocusMinutes) },
    { label: '뽀모도로', value: `${session.currentCount}회` },
    { label: '일시정지', value: formatFocusMinutes(session.totalPausedMinutes) },
    { label: '휴식', value: formatFocusMinutes(session.totalBreakMinutes) },
  ];
}
