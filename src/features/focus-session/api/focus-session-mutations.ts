import { useMutation, useQueryClient } from '@tanstack/react-query';

import { focusSessionQueryKeys } from '@/entities/record';
import { focusStatisticsQueryKeys } from '@/entities/stats';
import { todoQueryKeys } from '@/entities/todo';
import { apiClient, isApiError } from '@/shared/api';

import type {
  ActiveFocusSessionResponse,
  FocusSessionAction,
  FocusSessionStatusResponse,
  FocusSessionTodoResponse,
  StartFocusSessionRequest,
  StartFocusSessionResponse,
} from '../model/focus-session';
import { activeFocusSessionQueryKey } from './active-focus-session-query';

async function startFocusSession(request: StartFocusSessionRequest) {
  const response = await apiClient.post<StartFocusSessionResponse>('/focus-sessions', request);
  return response.data;
}

async function updateFocusSessionStatus({
  sessionId,
  action,
}: {
  sessionId: string;
  action: FocusSessionAction;
}) {
  const response = await apiClient.patch<FocusSessionStatusResponse>(
    `/focus-sessions/${sessionId}/status`,
    { action },
  );
  return response.data;
}

async function extendFocusSession({
  sessionId,
  extensionMinute,
}: {
  sessionId: string;
  extensionMinute: number;
}) {
  await apiClient.post(`/focus-sessions/${sessionId}/extension`, {
    extensionMinute,
  });
}

async function linkFocusSessionTodo({ sessionId, todoId }: { sessionId: string; todoId: number }) {
  const response = await apiClient.patch<FocusSessionTodoResponse>(
    `/focus-sessions/${sessionId}/todo`,
    { todoId },
  );
  return response.data;
}

// 실패해도 서버에는 반영됐을 수 있어서, 결과와 상관없이 요청이 끝나면 활성 세션을 다시 받아 맞춘다.
// 화면이 아는 상태가 서버와 달라 거절된 경우도 여기서 함께 맞춰진다.
function useSyncActiveSession() {
  const queryClient = useQueryClient();
  return {
    onSettled: () => queryClient.invalidateQueries({ queryKey: activeFocusSessionQueryKey }),
  };
}

export function useStartFocusSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: startFocusSession,
    onError: (error, { todoId }) => {
      if (
        todoId &&
        isApiError(error) &&
        ['TODO_NOT_FOUND', 'TODO_ACCESS_FORBIDDEN'].includes(error.code)
      ) {
        void queryClient.resetQueries({ queryKey: todoQueryKeys.detail(todoId) });
        void queryClient.invalidateQueries({ queryKey: todoQueryKeys.lists() });
      }
    },
    ...useSyncActiveSession(),
  });
}

/** 일시정지, 재개, 중단, 완료에 쓴다. */
export function useUpdateFocusSessionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFocusSessionStatus,
    onSuccess: (res) => {
      if (res.status === 'STOPPED' || res.status === 'COMPLETED') {
        // 끝난 세션이 통계·기록에 더해지므로 예전 값을 지운다.
        // invalidate만 하면 홈·통계에 들어갈 때 새 값이 올 때까지 이전 값이 먼저 보인다.
        // reset은 캐시를 비워 로딩부터 다시 그리고, 지금 열린 화면은 바로 다시 받는다.
        void queryClient.resetQueries({ queryKey: focusStatisticsQueryKeys.all });
        void queryClient.resetQueries({ queryKey: focusSessionQueryKeys.lists() });
      }
      queryClient.setQueryData<ActiveFocusSessionResponse>(activeFocusSessionQueryKey, (prev) => {
        if (!prev?.session || prev.session.sessionId !== res.sessionId) return prev;
        if (res.status === 'STOPPED' || res.status === 'COMPLETED') return { session: null };
        return {
          serverTime: res.serverTime,
          session: {
            ...prev.session,
            status: res.status,
            currentCycle: res.currentCycle,
            remainingCycles: res.remainingCycles,
            phaseRemainingSeconds: res.phaseRemainingSeconds ?? prev.session.phaseRemainingSeconds,
            phaseEndsAt: res.phaseEndsAt,
          },
        };
      });
    },
    ...useSyncActiveSession(),
  });
}

/** 마지막 회차가 끝나 연장 대기 중일 때만 쓸 수 있다. */
export function useExtendFocusSession() {
  return useMutation({
    mutationFn: extendFocusSession,
    ...useSyncActiveSession(),
  });
}

export function useLinkFocusSessionTodo() {
  return useMutation({ mutationFn: linkFocusSessionTodo });
}
