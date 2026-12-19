import { useId, useState } from 'react';

import { type Todo, TodoItem } from '@/entities/todo';
import { Card } from '@/shared/ui';

type TodoListSectionProps = {
  title: string;
  todos: Todo[];
  collapsible?: boolean;
  onToggle: (todo: Todo, completed: boolean) => void;
  onOpen: (todo: Todo) => void;
  onFocusStart: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

export function TodoListSection({
  title,
  todos,
  collapsible = false,
  onToggle,
  onOpen,
  onFocusStart,
  onEdit,
  onDelete,
}: TodoListSectionProps) {
  const [open, setOpen] = useState(true);
  const listId = useId();

  return (
    <Card className="gap-4 px-8 py-24">
      <div className="flex items-center justify-between px-24">
        <h2 className="text-heading-3 text-text-primary">
          {title} · {todos.length}
        </h2>
        {collapsible && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen((prev) => !prev)}
            className="text-label text-text-secondary"
          >
            {open ? '접기' : '펼치기'}
          </button>
        )}
      </div>
      {open && (
        <ul id={listId}>
          {todos.map((todo) => (
            <li key={todo.todoId}>
              <TodoItem
                todo={todo}
                onToggle={(completed) => onToggle(todo, completed)}
                onOpen={() => onOpen(todo)}
                onFocusStart={() => onFocusStart(todo)}
                onEdit={() => onEdit(todo)}
                onDelete={() => onDelete(todo)}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
