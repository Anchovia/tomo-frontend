import { skipToken, useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { FocusReflection } from '../model/focus-reflection';

export const focusReflectionQueryKey = ['focus-records'] as const;

async function getFocusReflection(recordId: number) {
  const response = await apiClient.get<FocusReflection>(`/focus-records/${recordId}`);
  return response.data;
}

export function useFocusReflection(recordId: number | null) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: [...focusReflectionQueryKey, recordId],
    queryFn: authenticated && recordId !== null ? () => getFocusReflection(recordId) : skipToken,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
