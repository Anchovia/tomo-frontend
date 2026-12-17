import { useInfiniteQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { FocusSessionListParams, FocusSessionListResponse } from '../model/record';

export const focusSessionQueryKeys = {
  all: ['focus-sessions', 'records'] as const,
  lists: () => [...focusSessionQueryKeys.all, 'list'] as const,
  list: (params: FocusSessionListParams) => [...focusSessionQueryKeys.lists(), params] as const,
  detail: (sessionId: string) => [...focusSessionQueryKeys.all, 'detail', sessionId] as const,
};

async function getFocusSessionList(params: FocusSessionListParams & { page: number }) {
  const response = await apiClient.get<FocusSessionListResponse>('/focus-sessions/sessionList', {
    params,
  });
  return response.data;
}

export function useFocusSessionList(params: FocusSessionListParams) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useInfiniteQuery({
    queryKey: focusSessionQueryKeys.list(params),
    queryFn: ({ pageParam }) => getFocusSessionList({ ...params, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: ({ page, size, totalElements }) =>
      (page + 1) * size < totalElements ? page + 1 : undefined,
    enabled: authenticated,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
