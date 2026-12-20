import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import {
  type FocusStatisticsParams,
  focusStatisticsQueryKeys,
  useFocusStatistics,
} from '@/entities/stats';
import { type TodoListParams, todoQueryKeys, useTodos } from '@/entities/todo';
import { useActiveFocusSession } from '@/features/focus-session';
import { addDays, startOfDay } from '@/shared/lib';

const TODAY_TODOS: TodoListParams = { status: 'TODAY' };
const TODAY_STATISTICS: FocusStatisticsParams = { period: 'DAY' };
// 기기 시계가 서버보다 조금 빨라도 자정이 지난 뒤에 다시 받도록 여유를 둔다
const MIDNIGHT_BUFFER_MS = 5_000;

// 홈 전용 API가 없어 오늘 To-do, 오늘 집중 통계, 활성 세션을 따로 받아 묶는다.
export function useHomeDashboard() {
  const todos = useTodos(TODAY_TODOS);
  const statistics = useFocusStatistics(TODAY_STATISTICS);
  const activeSession = useActiveFocusSession();

  const sessionId = activeSession.data?.session?.sessionId ?? null;
  useRefreshStatisticsWhenSessionEnds(sessionId);
  useRefreshAtMidnight();

  return {
    todos: todos.data?.todo,
    todoTotal: todos.data?.totalElements,
    todayFocusSeconds: statistics.data?.summary.focusSeconds,
    activeSession: activeSession.data?.session,
    // 섹션마다 따로 로딩·오류를 보여 줄 수 있게 쿼리도 그대로 넘긴다
    queries: { todos, statistics, activeSession },
  };
}

// 홈에 머무는 동안 세션이 끝나면 오늘 통계를 다시 받는다.
function useRefreshStatisticsWhenSessionEnds(sessionId: string | null) {
  const queryClient = useQueryClient();
  const previousSessionId = useRef(sessionId);

  useEffect(() => {
    const ended = previousSessionId.current !== null && previousSessionId.current !== sessionId;
    previousSessionId.current = sessionId;
    if (ended) void queryClient.invalidateQueries({ queryKey: focusStatisticsQueryKeys.all });
  }, [sessionId, queryClient]);
}

// '오늘'은 서버가 정하므로 쿼리 키에는 날짜가 없다. 홈을 띄워 둔 채 자정이 지나면 다시 받는다.
function useRefreshAtMidnight() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = new Date();
      const nextMidnight = addDays(startOfDay(now), 1);
      timer = setTimeout(
        () => {
          void queryClient.invalidateQueries({
            queryKey: todoQueryKeys.list(TODAY_TODOS),
            exact: true,
          });
          void queryClient.invalidateQueries({
            queryKey: focusStatisticsQueryKeys.detail(TODAY_STATISTICS),
            exact: true,
          });
          schedule();
        },
        nextMidnight.getTime() - now.getTime() + MIDNIGHT_BUFFER_MS,
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [queryClient]);
}
