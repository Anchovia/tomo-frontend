import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import {
  getTodayKey,
  getTodoErrorMessage,
  type Todo,
  useAllTodos,
  useCreateTodo,
  useDeleteTodo,
  useToggleTodoCompletion,
  useUpdateTodo,
} from '@/entities/todo';
import { Button, EmptyState, toast } from '@/shared/ui';

import { getCategoryErrorMessage, useCategories } from '../api/category-query';
import { type TodoFormValues, toTodoBody } from '../model/todo-form';
import { buildTodoSections, buildTodoSubtitle } from '../model/todo-section';
import {
  getTodoViewTitle,
  parseTodoSort,
  parseTodoView,
  type TodoSort,
  toTodoListParams,
  toTodoSearch,
} from '../model/todo-view';
import { TodoDeleteDialog } from './todo-delete-dialog';
import { TodoFormDialog } from './todo-form-dialog';
import { TodoListSection } from './todo-list-section';
import { TodoListSkeleton } from './todo-list-skeleton';
import { TodoSortMenu } from './todo-sort-menu';

export function TodoListView() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = parseTodoView(searchParams);
  const sort = parseTodoSort(searchParams);

  const todosQuery = useAllTodos(toTodoListParams(view, sort));
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];
  const toggleCompletion = useToggleTodoCompletion();
  const createTodo = useCreateTodo();
  const [createOpen, setCreateOpen] = useState(false);
  const updateTodo = useUpdateTodo();
  const [editOpen, setEditOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const deleteTodo = useDeleteTodo();
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);

  const selectedCategory =
    view.type === 'CATEGORY'
      ? categories.find((category) => category.categoryId === view.categoryId)
      : undefined;
  const title = getTodoViewTitle(view, categories);

  const todos = (todosQuery.data?.todo ?? []).filter((todo) =>
    view.type === 'CATEGORY' ? todo.name === selectedCategory?.name : true,
  );
  const today = getTodayKey();
  const sections = buildTodoSections(view, todos, today);
  const subtitle = buildTodoSubtitle(view, todos, today);

  const handleSortChange = (next: TodoSort) => {
    setSearchParams(toTodoSearch(view, next));
  };

  const handleOpen = (todo: Todo) => {
    // 상세에서도 사이드바 선택과 뒤로 가기가 유지되도록 쿼리를 그대로 넘긴다
    navigate({ pathname: String(todo.todoId), search: searchParams.toString() });
  };

  const handleToggle = (todo: Todo, completed: boolean) => {
    toggleCompletion.mutate(
      { todoId: todo.todoId, completed },
      { onError: (error) => toast(getTodoErrorMessage(error), { icon: 'info' }) },
    );
  };

  const handleCreate = async (values: TodoFormValues) => {
    try {
      await createTodo.mutateAsync(toTodoBody(values));
    } catch (error) {
      toast(getTodoErrorMessage(error), { icon: 'info' });
      throw error;
    }
  };

  const handleUpdate = async (values: TodoFormValues) => {
    if (!editingTodo) return;
    try {
      await updateTodo.mutateAsync({ todoId: editingTodo.todoId, body: toTodoBody(values) });
    } catch (error) {
      toast(getTodoErrorMessage(error), { icon: 'info' });
      throw error;
    }
  };

  const handleDelete = async () => {
    if (!deletingTodo) return;
    try {
      await deleteTodo.mutateAsync(deletingTodo.todoId);
    } catch (error) {
      toast(getTodoErrorMessage(error), { icon: 'info' });
      throw error;
    }
  };

  const renderList = () => {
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
    if (view.type === 'CATEGORY' && categoriesQuery.isError) {
      return (
        <EmptyState
          icon="list"
          title="카테고리를 불러오지 못했어요"
          description={getCategoryErrorMessage(categoriesQuery.error)}
          action={<Button onClick={() => categoriesQuery.refetch()}>다시 시도</Button>}
        />
      );
    }
    if (!todosQuery.data || (view.type === 'CATEGORY' && !categoriesQuery.data)) {
      return <TodoListSkeleton />;
    }
    if (todos.length === 0) {
      return (
        <EmptyState
          icon="calendar"
          title={selectedCategory ? '이 카테고리에 To-do가 없어요' : `${title} To-do가 없어요`}
          description="할 일을 등록하면 홈에서 바로 볼 수 있어요."
        />
      );
    }

    return (
      <div aria-busy={todosQuery.isPlaceholderData} className="flex flex-col gap-24">
        {sections.map((section) => (
          <TodoListSection
            key={section.key}
            title={section.title}
            todos={section.todos}
            collapsible={section.collapsible}
            onToggle={handleToggle}
            onOpen={handleOpen}
            onFocusStart={(todo) =>
              navigate({ pathname: '/focus', search: `?todoId=${todo.todoId}` })
            }
            onEdit={(todo) => {
              setEditingTodo(todo);
              setEditOpen(true);
            }}
            onDelete={setDeletingTodo}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex min-w-0 flex-col gap-24">
      <div className="flex items-end justify-between gap-16">
        <div>
          <h1 className="text-heading-1 text-text-primary">{title}</h1>
          {todosQuery.data && <p className="text-label text-text-secondary">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-8">
          <TodoSortMenu value={sort} onChange={handleSortChange} />
          <Button variant="primary" icon="plus" onClick={() => setCreateOpen(true)}>
            To-do 등록
          </Button>
        </div>
      </div>

      {renderList()}

      <TodoFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        categories={categories}
        categoriesLoaded={categoriesQuery.isSuccess}
        onSubmit={handleCreate}
      />

      <TodoFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        todo={editingTodo}
        categories={categories}
        categoriesLoaded={categoriesQuery.isSuccess}
        onSubmit={handleUpdate}
      />

      <TodoDeleteDialog
        open={deletingTodo !== null}
        onOpenChange={(open) => !open && setDeletingTodo(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
