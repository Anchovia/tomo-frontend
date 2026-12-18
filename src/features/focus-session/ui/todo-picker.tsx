import { getTodoCategoryLabel, type Todo } from '@/entities/todo';
import { cn } from '@/shared/lib';
import { Badge, DropdownMenu, DropdownMenuTrigger, Icon } from '@/shared/ui';

import { formatShortDate } from '../model/format-short-date';
import { TodoMenu, type TodoMenuProps } from './todo-menu';

export type TodoPickerProps = TodoMenuProps & {
  selected: Todo | null;
};

export function TodoPicker({
  selected,
  today,
  upcoming,
  onSelect,
  onAddTodo,
  loading,
}: TodoPickerProps) {
  const due =
    selected &&
    (today.some((todo) => todo.todoId === selected.todoId)
      ? '오늘'
      : formatShortDate(selected.dueDate));

  return (
    <DropdownMenu>
      <div className="flex flex-col gap-4">
        <DropdownMenuTrigger
          className={cn(
            'flex cursor-pointer items-center gap-8 self-start rounded-md px-[10px] py-4 text-heading-2 text-text-primary',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
            'data-[state=open]:bg-bg-soft data-[state=open]:shadow-inset',
          )}
        >
          {selected ? selected.title : '무엇에 몰입할까요?'}
          {selected && <Badge>{getTodoCategoryLabel(selected.name)}</Badge>}
          <Icon name="chevron-down" className="size-[22px] text-text-secondary" />
        </DropdownMenuTrigger>
        <p
          className={cn(
            'pl-[10px] text-label',
            selected ? 'text-accent-tomato' : 'text-text-muted',
          )}
        >
          {selected ? `To-do 연결됨 · ${due} 마감` : '눌러서 오늘의 To-do를 골라요'}
        </p>
      </div>
      <TodoMenu
        today={today}
        upcoming={upcoming}
        onSelect={onSelect}
        onAddTodo={onAddTodo}
        loading={loading}
      />
    </DropdownMenu>
  );
}
