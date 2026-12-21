import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { focusSessionQueryKeys, useAllFocusSessions, useFocusSessionList } from '@/entities/record';
import {
  type FocusStatisticsParams,
  focusStatisticsQueryKeys,
  useFocusStatistics,
} from '@/entities/stats';
import { todoQueryKeys, useAllTodos } from '@/entities/todo';
import { useActiveFocusSession } from '@/features/focus-session';
import { addDays, startOfDay } from '@/shared/lib';

const TODAY_STATISTICS: FocusStatisticsParams = { period: 'DAY' };
// 기기 시계가 서버보다 조금 빨라도 자정이 지난 뒤에 다시 받도록 여유를 둔다
const MIDNIGHT_BUFFER_MS = 5_000;

// 홈 전용 API가 없어 오늘 To-do, 오늘 집중 통계, 오늘·이번 주 기록, 활성 세션을 따로 받아 묶는다.
export function useHomeDashboard() {
  const todayTodos = useAllTodos({ status: 'TODAY' });

  const upcomingTodos = useAllTodos({ status: 'EXPECTED' });
  const statistics = useFocusStatistics(TODAY_STATISTICS);
  const todaySessions = useAllFocusSessions({ period: 'DAY' });
  const recentSessions = useFocusSessionList({ period: 'WEEK' });
  const activeSession = useActiveFocusSession();

  const sessionId = activeSession.data?.session?.sessionId ?? null;
  useRefreshWhenSessionEnds(sessionId);
  useRefreshAtMidnight();

  return { todayTodos, upcomingTodos, statistics, todaySessions, recentSessions, activeSession };
}

// 홈에 머무는 동안 세션이 끝나면 오늘 통계와 기록을 다시 받는다.
function useRefreshWhenSessionEnds(sessionId: string | null) {
  const queryClient = useQueryClient();
  const previousSessionId = useRef(sessionId);

  useEffect(() => {
    const ended = previousSessionId.current !== null && previousSessionId.current !== sessionId;
    previousSessionId.current = sessionId;
    if (!ended) return;
    void queryClient.invalidateQueries({ queryKey: focusStatisticsQueryKeys.all });
    void queryClient.invalidateQueries({ queryKey: focusSessionQueryKeys.lists() });
  }, [sessionId, queryClient]);
}

// '오늘'은 서버가 정하므로 쿼리 키에는 날짜가 없다.
function useRefreshAtMidnight() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = new Date();
      const nextMidnight = addDays(startOfDay(now), 1);
      timer = setTimeout(
        () => {
          void queryClient.invalidateQueries({ queryKey: todoQueryKeys.lists() });
          void queryClient.invalidateQueries({ queryKey: focusStatisticsQueryKeys.all });
          void queryClient.invalidateQueries({ queryKey: focusSessionQueryKeys.lists() });
          schedule();
        },
        nextMidnight.getTime() - now.getTime() + MIDNIGHT_BUFFER_MS,
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [queryClient]);
}
