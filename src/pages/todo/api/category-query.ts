import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { categoryQueryKeys, todoQueryKeys } from '@/entities/todo';
import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import { type Category, CATEGORY_NAME_MAX_LENGTH } from '../model/category';

async function getCategories() {
  const response = await apiClient.get<{ category: Category[] }>('/category');
  return response.data.category;
}

const retry = (failureCount: number, error: unknown) =>
  !(isApiError(error) && error.status >= 400 && error.status < 500) && failureCount < 3;

export function useCategories() {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: categoryQueryKeys.all,
    queryFn: getCategories,
    enabled: authenticated,
    retry,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      await apiClient.post('/category', { name });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all });
    },
  });
}

// 이름 변경·삭제는 To-do 응답의 name도 바꾸므로 To-do 목록까지 무효화한다.
function useInvalidateCategoryAndTodos() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: categoryQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: todoQueryKeys.all }),
    ]);
}

export function useRenameCategory() {
  const invalidate = useInvalidateCategoryAndTodos();
  return useMutation({
    mutationFn: async ({ categoryId, name }: { categoryId: number; name: string }) => {
      await apiClient.patch(`/category/${categoryId}`, { name });
    },
    onSettled: () => {
      void invalidate();
    },
  });
}

export function useDeleteCategory() {
  const invalidate = useInvalidateCategoryAndTodos();
  return useMutation({
    mutationFn: async (categoryId: number) => {
      await apiClient.delete(`/category/${categoryId}`);
    },
    onSettled: () => {
      void invalidate();
    },
  });
}

export function getCategoryErrorMessage(error: unknown) {
  if (!isApiError(error)) return '네트워크 연결을 확인해 주세요.';
  switch (error.code) {
    case 'CATEGORY_ALREADY_EXISTS':
      return '이미 있는 카테고리예요.';
    case 'CATEGORY_NOT_FOUND':
      return '이미 삭제된 카테고리예요.';
    case 'INVALID_CATEGORY_NAME':
    case 'INVALID_REQUEST':
      return `1~${CATEGORY_NAME_MAX_LENGTH}자, 앞뒤 공백 없이 입력해 주세요.`;
    case 'CATEGORY_UPDATE_CONFLICT':
    case 'CATEGORY_DELETE_CONFLICT':
    case 'CONCURRENT_REQUEST_CONFLICT':
      return '요청이 겹쳤어요. 잠시 후 다시 시도해 주세요.';
    default:
      return '잠시 후 다시 시도해 주세요.';
  }
}
