import { keepPreviousData, skipToken, useQuery } from '@tanstack/react-query';

import { apiClient, useAuthSession } from '@/shared/api';

import type { TodoDetail, TodoListPage, TodoListParams } from '../model/todo';

export const todoQueryKeys = {
  all: ['todos'] as const,
  lists: () => [...todoQueryKeys.all, 'list'] as const,
  list: (params: TodoListParams = {}) => [...todoQueryKeys.lists(), params] as const,
  details: () => [...todoQueryKeys.all, 'detail'] as const,
  detail: (todoId: number) => [...todoQueryKeys.details(), todoId] as const,
};

// GET /calendar도 To-do를 돌려주므로 To-do가 바뀌면 같이 무효화한다.
export const calendarQueryKeys = {
  all: ['calendar'] as const,
  range: (startDate: string, endDate: string) =>
    [...calendarQueryKeys.all, { startDate, endDate }] as const,
};

// 카테고리 API는 pages/todo에 있지만, entities가 pages를 import할 수 없어 키만 여기 둔다
export const categoryQueryKeys = {
  all: ['categories'] as const,
};

async function getTodos(params: TodoListParams) {
  const response = await apiClient.get<TodoListPage>('/todos', { params });
  return response.data;
}

async function getTodo(todoId: number): Promise<TodoDetail> {
  const response = await apiClient.get<Omit<TodoDetail, 'todoId'>>(`/todos/${todoId}`);
  return { ...response.data, todoId };
}

export function useTodos(params: TodoListParams = {}) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: todoQueryKeys.list(params),
    queryFn: () => getTodos(params),
    enabled: authenticated,
    placeholderData: keepPreviousData,
  });
}

// 상세. 수정 폼을 열 때 최신 값으로 채우려고 쓴다.
export function useTodo(todoId: number | null) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: todoQueryKeys.detail(todoId ?? 0),
    queryFn: authenticated && todoId !== null ? () => getTodo(todoId) : skipToken,
  });
}
