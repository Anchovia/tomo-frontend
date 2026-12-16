import { getTodoCategoryLabel, type Todo } from '@/entities/todo';
import {
  Badge,
  DropdownMenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
} from '@/shared/ui';

import { formatShortDate } from '../model/format-short-date';

export type TodoMenuProps = {
  today: Todo[];
  upcoming: Todo[];
  onSelect: (todo: Todo | null) => void;
  onAddTodo: () => void;
};

export function TodoMenu({ today, upcoming, onSelect, onAddTodo }: TodoMenuProps) {
  const groups = [
    { label: '오늘 마감', todos: today, meta: (todo: Todo) => `${todo.estimatedMinutes}분` },
    { label: '예정', todos: upcoming, meta: (todo: Todo) => formatShortDate(todo.dueDate) },
  ];

  return (
    <DropdownMenuContent align="start" sideOffset={10} className="w-[440px]">
      {groups.map(
        ({ label, todos, meta }) =>
          todos.length > 0 && (
            <MenuGroup key={label} className="flex flex-col gap-2">
              <MenuLabel>{label}</MenuLabel>
              {todos.map((todo) => (
                <MenuItem
                  key={todo.todoId}
                  meta={
                    <>
                      <Badge>{getTodoCategoryLabel(todo.name)}</Badge>
                      {meta(todo)}
                    </>
                  }
                  onSelect={() => onSelect(todo)}
                >
                  {todo.title}
                </MenuItem>
              ))}
            </MenuGroup>
          ),
      )}
      {(today.length > 0 || upcoming.length > 0) && <MenuSeparator />}
      <div className="flex gap-2">
        <MenuItem
          icon="plus"
          className="flex-1 text-label-bold text-accent-tomato [&_svg]:size-16 [&_svg]:text-accent-tomato"
          onSelect={onAddTodo}
        >
          새 To-do 추가
        </MenuItem>
        <MenuItem className="text-text-secondary" onSelect={() => onSelect(null)}>
          할 일 없이 시작
        </MenuItem>
      </div>
    </DropdownMenuContent>
  );
}
