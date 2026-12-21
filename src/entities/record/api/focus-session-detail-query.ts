import { skipToken, useQueries, useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { FocusSessionDetail } from '../model/record';
import { focusSessionQueryKeys } from './focus-session-list-query';

async function getFocusSessionDetail(sessionId: string) {
  const response = await apiClient.get<FocusSessionDetail>(
    `/focus-sessions/sessionList/${sessionId}`,
  );
  return response.data;
}

export function useFocusSessionDetail(sessionId: string | null) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: focusSessionQueryKeys.detail(sessionId ?? ''),
    queryFn:
      authenticated && sessionId !== null ? () => getFocusSessionDetail(sessionId) : skipToken,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}

export function isFocusSessionNotFound(error: unknown) {
  return isApiError(error) && [400, 403, 404].includes(error.status);
}

// 여러 세션 상세를 한 번에 받는다(목록 항목엔 일시정지·휴식 합계가 없어서).
// 상세 화면과 같은 키라 이미 연 세션은 캐시를 그대로 쓴다.
export function useFocusSessionDetails(sessionIds: string[]) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQueries({
    queries: sessionIds.map((sessionId) => ({
      queryKey: focusSessionQueryKeys.detail(sessionId),
      queryFn: authenticated ? () => getFocusSessionDetail(sessionId) : skipToken,
      retry: (count: number, error: Error) =>
        !(isApiError(error) && error.status < 500) && count < 3,
    })),
    combine: (results) => ({
      data: results.every((result) => result.data)
        ? results.map((result) => result.data as FocusSessionDetail)
        : undefined,
      isPending: results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
      refetch: () =>
        results.filter((result) => result.isError).forEach((result) => void result.refetch()),
    }),
  });
}
