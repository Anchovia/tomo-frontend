import {
  keepPreviousData,
  QueryClient,
  skipToken,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { Todo, TodoDetail, TodoListPage, TodoListParams } from '../model/todo';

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

const retry = (failureCount: number, error: unknown) =>
  !(isApiError(error) && error.status >= 400 && error.status < 500) && failureCount < 3;

async function getAllTodos(params: TodoListParams): Promise<TodoListPage> {
  const todoById = new Map<number, Todo>();
  for (let page = 0; ; page += 1) {
    const response = await apiClient.get<TodoListPage>('/todos', { params: { ...params, page } });

    for (const todo of response.data.todo) todoById.set(todo.todoId, todo);
    const { size, totalElements } = response.data;
    if (response.data.todo.length === 0 || (page + 1) * size >= totalElements) {
      return { ...response.data, todo: [...todoById.values()] };
    }
  }
}

export function useAllTodos(params: Omit<TodoListParams, 'page'> = {}) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: [...todoQueryKeys.list(params), 'all'],
    queryFn: () => getAllTodos(params),
    enabled: authenticated,
    // 정렬만 바뀌면 이전 목록을 유지하고, 오늘·예정·전체를 오갈 때는 다른 목록이 남지 않게 비운다
    placeholderData: (previousData, previousQuery) => {
      const previousParams = previousQuery?.queryKey[2] as TodoListParams | undefined;
      return previousParams?.status === params.status ? previousData : undefined;
    },
    retry,
  });
}

export function useTodos(params: TodoListParams = {}) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: todoQueryKeys.list(params),
    queryFn: () => getTodos(params),
    enabled: authenticated,
    placeholderData: keepPreviousData,
    retry,
  });
}

// 목록에서 이미 받은 To-do가 있으면 상세 응답이 오기 전까지 그 값으로 먼저 그린다
function findTodoInLists(queryClient: QueryClient, todoId: number | null) {
  if (todoId === null) return undefined;
  for (const [, page] of queryClient.getQueriesData<TodoListPage>({
    queryKey: todoQueryKeys.lists(),
  })) {
    const todo = page?.todo.find((item) => item.todoId === todoId);
    if (todo) return todo;
  }
  return undefined;
}

// 상세. 수정 폼을 열 때 최신 값으로 채우려고 쓴다.
export function useTodo(todoId: number | null) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: todoQueryKeys.detail(todoId ?? 0),
    queryFn: authenticated && todoId !== null ? () => getTodo(todoId) : skipToken,
    placeholderData: () => findTodoInLists(queryClient, todoId),
    retry,
  });
}
