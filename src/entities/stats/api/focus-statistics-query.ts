import { useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { FocusStatistics, FocusStatisticsParams } from '../model/focus-statistics';

export const focusStatisticsQueryKeys = {
  all: ['statistics', 'focus'] as const,
  detail: (params: FocusStatisticsParams) => [...focusStatisticsQueryKeys.all, params] as const,
};

async function getFocusStatistics(params: FocusStatisticsParams) {
  const response = await apiClient.get<FocusStatistics>('/statistics/focus', { params });
  return response.data;
}

// 기록 화면은 통계의 날짜별 초를 세션 목록과 날짜로 맞춰 쓰므로 이전 기간 데이터를 placeholder로 보여 주지 않는다.
export function useFocusStatistics(params: FocusStatisticsParams) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: focusStatisticsQueryKeys.detail(params),
    queryFn: () => getFocusStatistics(params),
    enabled: authenticated,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
