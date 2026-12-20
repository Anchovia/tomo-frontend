import { useState } from 'react';
import { useNavigate } from 'react-router';

import {
  getTodayKey,
  getTodoErrorMessage,
  type Todo,
  TodoItem,
  TodoItemSkeleton,
  useAllTodos,
  useCategories,
  useCreateTodo,
  useDeleteTodo,
  useToggleTodoCompletion,
  useUpdateTodo,
} from '@/entities/todo';
import {
  TodoDeleteDialog,
  TodoFormDialog,
  type TodoFormValues,
  toTodoBody,
} from '@/features/todo-form';
import { cn, toDateKey } from '@/shared/lib';
import { Button, Card, EmptyState, toast } from '@/shared/ui';

const EMPTY_HEIGHT = 'min-h-[310px]';
const SKELETON_ROWS = [0, 1, 2];

export interface DayTodoListProps {
  date: Date;
  onOpen: (todoId: number) => void;
}

export function DayTodoList({ date, onOpen }: DayTodoListProps) {
  const navigate = useNavigate();
  const dateKey = toDateKey(date);
  const isPast = dateKey < getTodayKey();
  const todosQuery = useAllTodos({ date: dateKey });
  const categoriesQuery = useCategories();
  const toggleCompletion = useToggleTodoCompletion();
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);

  const showError = (error: unknown) => toast(getTodoErrorMessage(error), { icon: 'info' });

  const handleToggle = (todo: Todo, completed: boolean) => {
    toggleCompletion.mutate({ todoId: todo.todoId, completed }, { onError: showError });
  };

  // 다이얼로그가 실패를 알고 열린 채로 있도록 다시 던진다
  const handleCreate = async (values: TodoFormValues) => {
    try {
      await createTodo.mutateAsync(toTodoBody(values));
    } catch (error) {
      showError(error);
      throw error;
    }
  };

  const handleUpdate = async (values: TodoFormValues) => {
    if (!editingTodo) return;
    try {
      await updateTodo.mutateAsync({ todoId: editingTodo.todoId, body: toTodoBody(values) });
    } catch (error) {
      showError(error);
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deletingTodo) return;
    try {
      await deleteTodo.mutateAsync(deletingTodo.todoId);
    } catch (error) {
      showError(error);
      throw error;
    }
  };

  const renderContent = () => {
    if (todosQuery.isError) {
      return (
        <EmptyState
          icon="list"
          title="To-do를 불러오지 못했어요"
          description={getTodoErrorMessage(todosQuery.error)}
          action={<Button onClick={() => todosQuery.refetch()}>다시 시도</Button>}
        />
      );
    }
    if (!todosQuery.data || todosQuery.isPlaceholderData) {
      return (
        <div role="status" className={EMPTY_HEIGHT}>
          <span className="sr-only">불러오는 중</span>
          <ul aria-hidden className="motion-safe:animate-pulse">
            {SKELETON_ROWS.map((row) => (
              <li key={row}>
                <TodoItemSkeleton />
              </li>
            ))}
          </ul>
        </div>
      );
    }

    const todos = todosQuery.data.todo.toSorted(
      (a, b) => Number(a.completed) - Number(b.completed),
    );

    if (todos.length === 0) {
      return (
        <EmptyState
          className={cn(EMPTY_HEIGHT, 'justify-center')}
          icon="calendar"
          title="이 날 마감인 To-do가 없어요"
          action={
            !isPast && (
              <Button variant="primary" icon="plus" onClick={() => setCreateOpen(true)}>
                To-do 등록
              </Button>
            )
          }
        />
      );
    }
    return (
      <ul aria-busy={todosQuery.isPlaceholderData}>
        {todos.map((todo) => (
          <li key={todo.todoId}>
            <TodoItem
              todo={todo}
              onToggle={(completed) => handleToggle(todo, completed)}
              onOpen={() => onOpen(todo.todoId)}
              onFocusStart={() =>
                navigate({ pathname: '/focus', search: `?todoId=${todo.todoId}` })
              }
              onEdit={() => {
                setEditingTodo(todo);
                setEditOpen(true);
              }}
              onDelete={() => setDeletingTodo(todo)}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Card className="px-8 py-16">
      {renderContent()}

      <TodoFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        defaultDueDate={dateKey}
        categories={categoriesQuery.data ?? []}
        categoriesLoaded={categoriesQuery.isSuccess}
        onSubmit={handleCreate}
      />

      <TodoFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        todo={editingTodo}
        categories={categoriesQuery.data ?? []}
        categoriesLoaded={categoriesQuery.isSuccess}
        onSubmit={handleUpdate}
      />

      <TodoDeleteDialog
        open={deletingTodo !== null}
        onOpenChange={(open) => !open && setDeletingTodo(null)}
        onConfirm={handleDelete}
      />
    </Card>
  );
}
