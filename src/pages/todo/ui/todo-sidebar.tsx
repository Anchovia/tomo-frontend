import {
  Button,
  EmptyState,
  IconButton,
  SideNav,
  SideNavGroup,
  SideNavItem,
  SideNavSeparator,
} from '@/shared/ui';

import { TODO_VIEW_LABEL, TodoView } from '../model/todo-view';

export type TodoSidebarCategory = {
  categoryId: number;
  name: string;
  todoCount: number;
};

export type TodoSidebarProps = {
  view: TodoView;
  counts: { today?: number; expected?: number; all?: number };
  categories: TodoSidebarCategory[];
  categoriesStatus?: 'loading' | 'error' | 'ready';
  onRetryCategories?: () => void;
  onViewChange: (view: TodoView) => void;
  onManageCategories: () => void;
  className?: string;
};

const FILTERS = [
  { type: 'TODAY', icon: 'today', countKey: 'today' },
  { type: 'EXPECTED', icon: 'upcoming', countKey: 'expected' },
  { type: 'ALL', icon: 'list', countKey: 'all' },
] as const;

export function TodoSidebar({
  view,
  counts,
  categories,
  categoriesStatus = 'ready',
  onRetryCategories,
  onViewChange,
  onManageCategories,
  className,
}: TodoSidebarProps) {
  return (
    <SideNav className={className} aria-label="To-do 보기">
      <SideNavGroup>
        {FILTERS.map((filter) => (
          <SideNavItem
            key={filter.type}
            icon={filter.icon}
            label={TODO_VIEW_LABEL[filter.type]}
            count={counts[filter.countKey]}
            active={view.type === filter.type}
            onClick={() => onViewChange({ type: filter.type })}
          />
        ))}
      </SideNavGroup>

      <SideNavSeparator />

      <SideNavItem
        icon="calendar"
        label="캘린더"
        active={view.type === 'CALENDAR'}
        onClick={() => onViewChange({ type: 'CALENDAR' })}
      />

      <SideNavSeparator />

      <SideNavGroup
        title="카테고리"
        action={
          <IconButton
            icon="plus"
            aria-label="카테고리 관리"
            className="size-32"
            onClick={onManageCategories}
          />
        }
      >
        {categories.map((category) => (
          <SideNavItem
            key={category.categoryId}
            label={category.name}
            count={category.todoCount}
            active={view.type === 'CATEGORY' && view.categoryId === category.categoryId}
            onClick={() => onViewChange({ type: 'CATEGORY', categoryId: category.categoryId })}
          />
        ))}
        {categoriesStatus === 'ready' && categories.length === 0 && (
          <p className="text-label break-keep text-text-secondary">
            아직 카테고리가 없어요. + 를 눌러 만들어 보세요.
          </p>
        )}
        {categoriesStatus === 'error' && (
          <EmptyState
            role="alert"
            icon="info"
            title={<span className="break-keep">카테고리를 불러오지 못했어요</span>}
            action={onRetryCategories && <Button onClick={onRetryCategories}>다시 시도</Button>}
          />
        )}
      </SideNavGroup>
    </SideNav>
  );
}
