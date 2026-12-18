import { useQuery } from '@tanstack/react-query';

import { type TodoListPage, type TodoListParams, todoQueryKeys } from '@/entities/todo';
import { apiClient, isApiError, useAuthSession } from '@/shared/api';

async function getAllTodos(params: TodoListParams): Promise<TodoListPage> {
  const todo: TodoListPage['todo'] = [];
  for (let page = 0; ; page += 1) {
    const response = await apiClient.get<TodoListPage>('/todos', { params: { ...params, page } });
    todo.push(...response.data.todo);
    const { size, totalElements } = response.data;
    if ((page + 1) * size >= totalElements) return { ...response.data, todo };
  }
}

export function useAllTodos(params: TodoListParams) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: [...todoQueryKeys.list(params), 'all'],
    queryFn: () => getAllTodos(params),
    enabled: authenticated,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
