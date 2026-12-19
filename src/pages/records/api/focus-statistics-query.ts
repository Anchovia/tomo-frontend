import { useQuery } from '@tanstack/react-query';

import type { FocusSessionPeriod } from '@/entities/record';
import { apiClient, isApiError, useAuthSession } from '@/shared/api';

const focusStatisticsQueryKey = ['statistics', 'focus'] as const;

type FocusStatisticsParams = {
  period: FocusSessionPeriod;
  date: string;
};

type FocusStatistics = {
  summary: { focusSeconds: number };
  chart: { points: { key: string; focusSeconds: number }[] };
};

async function getFocusStatistics(params: FocusStatisticsParams) {
  const response = await apiClient.get<FocusStatistics>('/statistics/focus', { params });
  return response.data;
}

export function useFocusStatistics(params: FocusStatisticsParams) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: [...focusStatisticsQueryKey, params],
    queryFn: () => getFocusStatistics(params),
    enabled: authenticated,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
