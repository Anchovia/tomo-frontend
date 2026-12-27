import { useEffect, useState } from 'react';
import { Outlet, useLocation, useMatch, useNavigate, useSearchParams } from 'react-router';

import { Category, Todo, useAllTodos, useCategories, useTodos } from '@/entities/todo';

import {
  getCategoryErrorMessage,
  useCreateCategory,
  useDeleteCategory,
  useRenameCategory,
} from '../api/category-query';
import {
  isFromCalendar,
  parseTodoSort,
  parseTodoView,
  type TodoListView as TodoListViewType,
  type TodoView,
  toTodoListParams,
  toTodoSearch,
} from '../model/todo-view';
import { CategoryManagerDialog } from './category-manager-dialog';
import { TodoSidebar } from './todo-sidebar';

const countRemaining = (todos?: Todo[]) => todos?.filter((todo) => !todo.completed).length;

export function TodoPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = parseTodoView(searchParams);
  const sort = parseTodoSort(searchParams);
  const isCalendar = useMatch('/calendar') !== null;
  const sidebarView: TodoView =
    isCalendar || isFromCalendar(location.state) ? { type: 'CALENDAR' } : view;

  const todayCount = countRemaining(
    useAllTodos(toTodoListParams({ type: 'TODAY' }, 'LATEST')).data?.todo,
  );
  const expectedCount = countRemaining(
    useAllTodos(toTodoListParams({ type: 'EXPECTED' }, 'LATEST')).data?.todo,
  );
  const allCount = useTodos({ size: 1 }).data?.totalElements;
  const categoriesQuery = useCategories();
  const categories = categoriesQuery.data ?? [];
  const categoriesStatus = categoriesQuery.isError
    ? 'error'
    : categoriesQuery.data
      ? 'ready'
      : 'loading';
  const createCategory = useCreateCategory();
  const renameCategory = useRenameCategory();
  const deleteCategory = useDeleteCategory();
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);

  const categoryMissing =
    !isCalendar &&
    view.type === 'CATEGORY' &&
    categoriesQuery.isSuccess &&
    !categories.some((category) => category.categoryId === view.categoryId);

  useEffect(() => {
    if (categoryMissing) {
      setSearchParams(toTodoSearch({ type: 'ALL' }, sort), { replace: true });
    }
  }, [categoryMissing, setSearchParams, sort]);

  // 상세에 있어도 목록(/todo)으로 돌아가며 보기를 바꾼다
  const goToView = (next: TodoListViewType) => {
    navigate({ pathname: '/todo', search: toTodoSearch(next, sort).toString() });
  };

  const handleViewChange = (next: TodoView) => {
    if (next.type === 'CALENDAR') {
      navigate('/calendar');
      return;
    }
    goToView(next);
  };

  const withCategoryMessage = async (request: Promise<void>) => {
    try {
      await request;
    } catch (error) {
      throw new Error(getCategoryErrorMessage(error));
    }
  };

  const handleAddCategory = (name: string) => withCategoryMessage(createCategory.mutateAsync(name));

  const handleRenameCategory = (category: Category, name: string) =>
    withCategoryMessage(renameCategory.mutateAsync({ categoryId: category.categoryId, name }));

  const handleDeleteCategory = async (category: Category) => {
    await withCategoryMessage(deleteCategory.mutateAsync(category.categoryId));
    if (view.type === 'CATEGORY' && view.categoryId === category.categoryId) {
      goToView({ type: 'ALL' });
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-content grid-cols-[232px_1fr] items-start gap-32 py-48">
      <TodoSidebar
        view={sidebarView}
        counts={{ today: todayCount, expected: expectedCount, all: allCount }}
        categories={categories}
        categoriesStatus={categoriesStatus}
        onRetryCategories={() => void categoriesQuery.refetch()}
        onViewChange={handleViewChange}
        onManageCategories={() => setCategoryManagerOpen(true)}
      />

      <Outlet />

      <CategoryManagerDialog
        open={categoryManagerOpen}
        onOpenChange={setCategoryManagerOpen}
        categories={categories}
        status={categoriesStatus}
        onRetry={() => void categoriesQuery.refetch()}
        onAdd={handleAddCategory}
        onRename={handleRenameCategory}
        onDelete={handleDeleteCategory}
      />
    </div>
  );
}
