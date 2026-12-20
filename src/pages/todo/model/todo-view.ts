import type { Category, TodoListParams } from '@/entities/todo';
import { readBackTo } from '@/shared/lib';

export type TodoView =
  | { type: 'TODAY' | 'EXPECTED' | 'ALL' }
  | { type: 'CATEGORY'; categoryId: number }
  | { type: 'CALENDAR' };

export type TodoListView = Exclude<TodoView, { type: 'CALENDAR' }>;

export const TODO_VIEW_LABEL = { TODAY: '오늘', EXPECTED: '예정', ALL: '전체' } as const;

export const TODO_PAGE_SIZE = 50;

export type TodoSort = 'LATEST' | NonNullable<TodoListParams['sort']>;
export const TODO_SORT_LABEL: Record<TodoSort, string> = {
  LATEST: '최신순',
  PRIORITY: '우선순위순',
  ESTIMATED_MINUTES: '예상 시간순',
};
export const DEFAULT_TODO_SORT: TodoSort = 'LATEST';

export function parseTodoSort(params: URLSearchParams): TodoSort {
  const sort = params.get('sort');
  return sort === 'PRIORITY' || sort === 'ESTIMATED_MINUTES' ? sort : DEFAULT_TODO_SORT;
}

export function toTodoSearch(view: TodoListView, sort: TodoSort) {
  const search = new URLSearchParams();
  if (view.type === 'CATEGORY') search.set('category', String(view.categoryId));
  else if (view.type !== 'TODAY') search.set('view', view.type);
  if (sort !== DEFAULT_TODO_SORT) search.set('sort', sort);
  return search;
}

export function parseTodoView(params: URLSearchParams): TodoListView {
  const categoryId = Number(params.get('category'));
  if (Number.isInteger(categoryId) && categoryId > 0) {
    return { type: 'CATEGORY', categoryId };
  }

  const view = params.get('view');
  if (view === 'EXPECTED' || view === 'ALL') return { type: view };
  return { type: 'TODAY' };
}

export function toTodoListParams(view: TodoListView, sort: TodoSort): TodoListParams {
  const status = view.type === 'TODAY' || view.type === 'EXPECTED' ? view.type : undefined;
  return { status, sort: sort === 'LATEST' ? undefined : sort, size: TODO_PAGE_SIZE };
}

export function getTodoViewTitle(
  view: TodoListView,
  categories: Pick<Category, 'categoryId' | 'name'>[],
) {
  if (view.type === 'CATEGORY') {
    return categories.find((category) => category.categoryId === view.categoryId)?.name ?? '';
  }
  return TODO_VIEW_LABEL[view.type];
}

// 캘린더에서 일정을 눌러 상세로 왔는지 확인한다.
// 사이드바 선택과 뒤로 가기 대상을 캘린더로 맞춘다.
export function isFromCalendar(state: unknown) {
  const backTo = readBackTo(state);
  return backTo !== undefined && backTo.startsWith('/calendar');
}
