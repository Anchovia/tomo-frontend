import { useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import { FocusSessionListParams, FocusSessionListResponse } from '../model/record';
import { focusSessionQueryKeys } from './focus-session-list-query';

async function getAllFocusSessions(
  params: FocusSessionListParams,
): Promise<FocusSessionListResponse> {
  const sessionById = new Map<string, FocusSessionListResponse['session'][number]>();
  for (let page = 0; ; page += 1) {
    const response = await apiClient.get<FocusSessionListResponse>('/focus-sessions/sessionList', {
      params: { ...params, page },
    });
    response.data.session.forEach((item) => sessionById.set(item.sessionId, item));
    const { size, totalElements } = response.data;
    if (response.data.session.length === 0 || (page + 1) * size >= totalElements) {
      return { ...response.data, session: [...sessionById.values()] };
    }
  }
}

export function useAllFocusSessions(params: FocusSessionListParams, { enabled = true } = {}) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: [...focusSessionQueryKeys.list(params), 'all'],
    queryFn: () => getAllFocusSessions(params),
    enabled: authenticated && enabled,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
