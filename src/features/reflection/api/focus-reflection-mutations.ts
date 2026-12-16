import { useMutation, useQueryClient } from '@tanstack/react-query';

import { focusSessionQueryKeys } from '@/entities/record';
import { apiClient } from '@/shared/api';

import type {
  CreateFocusReflectionRequest,
  CreateFocusReflectionResponse,
  UpdateFocusReflectionRequest,
} from '../model/focus-reflection';
import { focusReflectionQueryKey } from './focus-reflection-query';

async function createFocusReflection({
  sessionId,
  ...request
}: CreateFocusReflectionRequest & { sessionId: string }) {
  const response = await apiClient.post<CreateFocusReflectionResponse>(
    `/focus-records/${sessionId}/reflection`,
    request,
  );
  return response.data;
}

async function updateFocusReflection({
  recordId,
  ...request
}: UpdateFocusReflectionRequest & { recordId: number }) {
  await apiClient.patch(`/focus-records/${recordId}/reflection`, request);
}

function useInvalidateRecords() {
  const queryClient = useQueryClient();
  return {
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: focusSessionQueryKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: focusReflectionQueryKey }),
      ]),
  };
}

export function useCreateFocusReflection() {
  return useMutation({
    mutationFn: createFocusReflection,
    ...useInvalidateRecords(),
  });
}

export function useUpdateFocusReflection() {
  return useMutation({
    mutationFn: updateFocusReflection,
    ...useInvalidateRecords(),
  });
}
