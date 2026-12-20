import { useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';

import {
  getTodoErrorMessage,
  useCategories,
  useDeleteTodo,
  useTodo,
  useToggleTodoCompletion,
  useUpdateTodo,
} from '@/entities/todo';
import { TodoDeleteDialog, TodoFormDialog, TodoFormValues, toTodoBody } from '@/features/todo-form';
import { isApiError } from '@/shared/api';
import { readBackTo } from '@/shared/lib';
import { Button, EmptyState, toast } from '@/shared/ui';

import { getTodoViewTitle, isFromCalendar, parseTodoView } from '../model/todo-view';
import { TodoDetailCard } from './todo-detail-card';
import { TodoDetailSkeleton } from './todo-detail-skeleton';
import { TodoFocusRecords } from './todo-focus-records';

function parseTodoId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function TodoDetailView() {
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = readBackTo(location.state);
  const params = useParams();
  const [searchParams] = useSearchParams();
  const view = parseTodoView(searchParams);
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];
  const toggleCompletion = useToggleTodoCompletion();
  const updateTodo = useUpdateTodo();
  const [editOpen, setEditOpen] = useState(false);
  const deleteTodo = useDeleteTodo();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const todoId = parseTodoId(params.todoId);
  const todoQuery = useTodo(todoId);

  const goBack = () => {
    if (backTo) navigate(-1);
    else navigate({ pathname: '/todo', search: searchParams.toString() });
  };

  const handleToggle = (completed: boolean) => {
    if (todoId === null) return;
    toggleCompletion.mutate(
      { todoId, completed },
      { onError: (error) => toast(getTodoErrorMessage(error), { icon: 'info' }) },
    );
  };

  const handleUpdate = async (values: TodoFormValues) => {
    if (todoId === null) return;
    try {
      await updateTodo.mutateAsync({ todoId, body: toTodoBody(values) });
    } catch (error) {
      toast(getTodoErrorMessage(error), { icon: 'info' });
      // 다이얼로그가 실패를 알고 열린 채로 있도록 다시 던진다
      throw error;
    }
  };

  const handleDelete = async () => {
    if (todoId === null) return;
    try {
      await deleteTodo.mutateAsync(todoId);
    } catch (error) {
      toast(getTodoErrorMessage(error), { icon: 'info' });
      throw error;
    }
    goBack();
  };

  const renderDetail = () => {
    if (todoId === null || todoQuery.isError) {
      const notFound =
        todoId === null || (isApiError(todoQuery.error) && todoQuery.error.status === 404);
      return (
        <EmptyState
          icon="list"
          title={notFound ? 'To-do를 찾을 수 없어요' : 'To-do를 불러오지 못했어요'}
          description={todoQuery.isError ? getTodoErrorMessage(todoQuery.error) : undefined}
          action={<Button onClick={goBack}>목록으로</Button>}
        />
      );
    }
    if (!todoQuery.data) {
      return <TodoDetailSkeleton />;
    }
    return (
      <>
        <TodoDetailCard
          todo={todoQuery.data}
          onToggle={handleToggle}
          onEdit={() => setEditOpen(true)}
          onDelete={() => setDeleteOpen(true)}
          onFocusStart={() =>
            navigate({ pathname: '/focus', search: `?todoId=${todoQuery.data.todoId}` })
          }
        />
        <TodoFocusRecords todoId={todoQuery.data.todoId} />
      </>
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-24">
      <Button variant="ghost" icon="chevron-left" onClick={goBack} className="self-start">
        {isFromCalendar(location.state) ? '캘린더' : getTodoViewTitle(view, categories)}
      </Button>

      {renderDetail()}

      {todoQuery.data && (
        <TodoFormDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          todo={todoQuery.data}
          categories={categories}
          categoriesLoaded={categoriesQuery.isSuccess}
          onSubmit={handleUpdate}
        />
      )}

      <TodoDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={handleDelete} />
    </div>
  );
}
