import { IconButton, SideNav, SideNavGroup, SideNavItem, SideNavSeparator } from '@/shared/ui';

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
      </SideNavGroup>
    </SideNav>
  );
}
