import { useMutation, useQueryClient } from '@tanstack/react-query';

import { type FocusSessionDetail, focusSessionQueryKeys } from '@/entities/record';
import { apiClient } from '@/shared/api';

import type {
  CreateFocusReflectionRequest,
  CreateFocusReflectionResponse,
  FocusReflection,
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
        queryClient.invalidateQueries({ queryKey: focusSessionQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: focusReflectionQueryKey }),
      ]),
  };
}

export function useCreateFocusReflection() {
  const queryClient = useQueryClient();
  const { onSettled: invalidateRecords } = useInvalidateRecords();
  return useMutation({
    mutationFn: createFocusReflection,
    onSettled: async (data, _error, { sessionId }) => {
      await invalidateRecords();
      if (!data) return;
      queryClient.setQueryData<FocusSessionDetail>(
        focusSessionQueryKeys.detail(sessionId),
        (session) => session && { ...session, recordId: data.recordId },
      );
    },
  });
}

export function useUpdateFocusReflection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFocusReflection,
    onSuccess: (_data, { recordId, focusScore, distractions, otherDistraction, note }) => {
      queryClient.setQueryData<FocusReflection>(
        [...focusReflectionQueryKey, recordId],
        (reflection) =>
          reflection && {
            ...reflection,
            focusScore: focusScore ?? reflection.focusScore,
            distractions: distractions ?? [],
            otherDistraction: otherDistraction?.trim() || null,
            note: note?.trim() || null,
          },
      );
    },
    ...useInvalidateRecords(),
  });
}
