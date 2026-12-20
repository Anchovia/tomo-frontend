import { skipToken, useQuery } from '@tanstack/react-query';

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
