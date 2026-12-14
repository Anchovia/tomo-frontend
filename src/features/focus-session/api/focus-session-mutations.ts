import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiClient, type ApiErrorCode, isApiError } from '@/shared/api';

import type {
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

// 상태를 바꿨거나, 화면이 아는 상태가 서버와 달라 거절됐으면 활성 세션을 다시 받아 맞춘다.
function useSyncActiveSession(staleCode: ApiErrorCode) {
  const queryClient = useQueryClient();
  const sync = () => queryClient.invalidateQueries({ queryKey: activeFocusSessionQueryKey });
  return {
    onSuccess: sync,
    onError: (error: Error) => {
      if (isApiError(error) && error.code === staleCode) void sync();
    },
  };
}

/** 집중 세션 시작. 이미 진행 중인 세션이 있어 거절되면 활성 세션을 다시 받는다. */
export function useStartFocusSession() {
  return useMutation({
    mutationFn: startFocusSession,
    ...useSyncActiveSession('FOCUS_SESSION_ALREADY_ACTIVE'),
  });
}

/** 일시정지, 재개, 중단, 완료. 지금 상태에서 할 수 없는 동작이라 거절되면 활성 세션을 다시 받는다. */
export function useUpdateFocusSessionStatus() {
  return useMutation({
    mutationFn: updateFocusSessionStatus,
    ...useSyncActiveSession('INVALID_FOCUS_SESSION_STATE'),
  });
}

/** 마지막 회차 연장. 연장 대기 상태가 아니거나 복구 기한이 지나 거절되면 활성 세션을 다시 받는다. */
export function useExtendFocusSession() {
  return useMutation({
    mutationFn: extendFocusSession,
    ...useSyncActiveSession('FOCUS_SESSION_EXTENSION_CONFLICT'),
  });
}

export function useLinkFocusSessionTodo() {
  return useMutation({ mutationFn: linkFocusSessionTodo });
}
