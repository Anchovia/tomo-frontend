import {
  type QueryClient,
  type QueryKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { TodoBody, TodoDetail, TodoListPage } from '../model/todo';
import { calendarQueryKeys, categoryQueryKeys, todoQueryKeys } from './todo-query';

async function invalidateTodoViews(queryClient: QueryClient, { withCategories = false } = {}) {
  const keys: QueryKey[] = [todoQueryKeys.all, calendarQueryKeys.all];
  if (withCategories) keys.push(categoryQueryKeys.all);
  // 아직 데이터가 없는 쿼리는 무효화해도 진행 중인 요청을 그대로 이어 받아 변경 전 응답이 남는다
  // 먼저 취소해서 무효화가 새 요청을 보내게 한다
  await Promise.all(keys.map((queryKey) => queryClient.cancelQueries({ queryKey })));
  await Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

function removeTodoDetailIfNotFound(queryClient: QueryClient, todoId: number, error: unknown) {
  if (isApiError(error) && error.code === 'TODO_NOT_FOUND') {
    queryClient.removeQueries({ queryKey: todoQueryKeys.detail(todoId) });
  }
}

export function useCreateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: TodoBody) => {
      await apiClient.post('/todos', body);
    },
    onSettled: () => {
      void invalidateTodoViews(queryClient, { withCategories: true });
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ todoId, body }: { todoId: number; body: Partial<TodoBody> }) => {
      await apiClient.patch(`/todos/${todoId}`, body);
    },
    onSuccess: (_, { todoId, body }) => {
      queryClient.setQueriesData<TodoListPage>({ queryKey: todoQueryKeys.lists() }, (page) =>
        page
          ? {
              ...page,
              todo: page.todo.map((todo) => (todo.todoId === todoId ? { ...todo, ...body } : todo)),
            }
          : page,
      );
      queryClient.setQueryData<TodoDetail>(todoQueryKeys.detail(todoId), (detail) =>
        detail ? { ...detail, ...body } : detail,
      );
    },
    onError: (error, { todoId }) => removeTodoDetailIfNotFound(queryClient, todoId, error),
    onSettled: () => {
      void invalidateTodoViews(queryClient, { withCategories: true });
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (todoId: number) => {
      await apiClient.delete(`/todos/${todoId}`);
    },
    onSuccess: (_, todoId) => {
      queryClient.removeQueries({ queryKey: todoQueryKeys.detail(todoId) });
    },
    onError: (error, todoId) => removeTodoDetailIfNotFound(queryClient, todoId, error),
    onSettled: () => {
      void invalidateTodoViews(queryClient, { withCategories: true });
    },
  });
}

const completionMutationKey = [...todoQueryKeys.all, 'completion'] as const;

function isCurrentSession(sessionId: number) {
  return useAuthSession.getState().sessionId === sessionId;
}

// 목록과 상세 캐시에서 한 To-do의 완료 상태만 바꾼다.
function setTodoCompletion(queryClient: QueryClient, todoId: number, completed: boolean) {
  queryClient.setQueriesData<TodoListPage>({ queryKey: todoQueryKeys.lists() }, (page) =>
    page
      ? {
          ...page,
          todo: page.todo.map((todo) => (todo.todoId === todoId ? { ...todo, completed } : todo)),
        }
      : page,
  );
  queryClient.setQueryData<TodoDetail>(todoQueryKeys.detail(todoId), (detail) =>
    detail ? { ...detail, completed } : detail,
  );
}

export function useToggleTodoCompletion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: completionMutationKey,
    // 완료 요청은 한 번에 하나씩 보낸다
    scope: { id: 'todo-completion' },
    mutationFn: async ({ todoId, completed }: { todoId: number; completed: boolean }) => {
      await apiClient.patch(`/todos/${todoId}/completion`, { isCompleted: completed });
    },
    onMutate: async ({ todoId, completed }) => {
      const sessionId = useAuthSession.getState().sessionId;
      // 진행 중인 재조회가 낙관적 값을 덮어쓰지 않게 먼저 멈춘다.
      await queryClient.cancelQueries({ queryKey: todoQueryKeys.all });

      // 기다리는 사이에 계정이 바뀌면 새 계정 캐시에 낙관적 값 넣지 않는다
      if (isCurrentSession(sessionId)) setTodoCompletion(queryClient, todoId, completed);
      return { sessionId };
    },
    onError: (error, { todoId, completed }, snapshot) => {
      if (!snapshot || !isCurrentSession(snapshot.sessionId)) return;
      removeTodoDetailIfNotFound(queryClient, todoId, error);
      if (isApiError(error) && error.code === 'TODO_STATE_CONFLICT') return;
      setTodoCompletion(queryClient, todoId, !completed);
    },
    onSettled: (_data, _error, _variables, snapshot) => {
      // 계정이 바뀌면 app-providers가 새로 받으므로 아무것도 하지 않는다
      if (snapshot && !isCurrentSession(snapshot.sessionId)) return;
      // 연달아 체크할 때는 마지막 요청이 끝난 뒤 한 번만 재조회해야 중간 응답이 체크를 되돌리지 않는다
      if (queryClient.isMutating({ mutationKey: completionMutationKey }) === 1) {
        void invalidateTodoViews(queryClient);
      }
    },
  });
}
