import { useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { Category } from '../model/category';
import { categoryQueryKeys } from './todo-query';

async function getCategories() {
  const response = await apiClient.get<{ category: Category[] }>('/category');
  return response.data.category;
}

const retry = (failureCount: number, error: unknown) =>
  !(isApiError(error) && error.status >= 400 && error.status < 500) && failureCount < 3;

// To-do 화면 사이드바와 To-do 등록·수정 폼(To-do·캘린더 화면)이 같이 쓴다
export function useCategories() {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: categoryQueryKeys.all,
    queryFn: getCategories,
    enabled: authenticated,
    retry,
  });
}
