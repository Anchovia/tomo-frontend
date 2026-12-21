import type { FocusRecordResult, FocusSessionListItem } from '@/entities/record';
import { startOfDay } from '@/shared/lib';

const DAY_MS = 86_400_000;

export type TimelineSegment = {
  sessionId: string;
  result: FocusRecordResult;
  left: number;
  width: number;
};

// 세션 시작~끝을 하루 막대 위 위치로 바꾼다.
// 자정을 넘긴 세션은 그날 안쪽만 그린다.
export function toTimelineSegments(day: Date, sessions: FocusSessionListItem[]) {
  const dayStart = startOfDay(day).getTime();
  return sessions.flatMap((session): TimelineSegment[] => {
    const start = Math.max(Date.parse(session.startedAt), dayStart);
    const end = Math.min(Date.parse(session.endedAt), dayStart + DAY_MS);
    if (!(end > start)) return [];
    return [
      {
        sessionId: session.sessionId,
        result: session.status,
        left: ((start - dayStart) / DAY_MS) * 100,
        width: Math.max(((end - start) / DAY_MS) * 100, 0.4),
      },
    ];
  });
}
