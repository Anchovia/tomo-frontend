import { cn } from '@/shared/lib';
import { Badge, Checkbox } from '@/shared/ui';

import { getTodoCategoryLabel, type Todo } from '../model/todo';

export type TodoRowProps = {
  todo: Todo;
  // 호출 즉시 completed 바꿈
  onToggle: (done: boolean) => void;
  onOpen?: () => void;
  className?: string;
};

export function TodoRow({ todo, onToggle, onOpen, className }: TodoRowProps) {
  const done = todo.completed;
  const titleClass = cn(
    'min-w-0 flex-1 truncate text-left text-body text-text-primary',
    done && 'text-text-muted',
  );

  return (
    <div
      data-state={done ? 'done' : 'open'}
      className={cn(
        'relative flex items-center gap-12 border-b border-border-subtle py-[14px]',
        onOpen && 'hover:bg-bg-soft',
        className,
      )}
    >
      <Checkbox
        shape="circle"
        checked={done}
        onCheckedChange={(checked) => onToggle(checked === true)}
        aria-label={`${todo.title} 완료`}
        className="relative z-10"
      />

      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            titleClass,
            'cursor-pointer outline-none',
            'after:absolute after:inset-0 after:content-[""]',
            'focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-border-focus',
          )}
        >
          {todo.title}
        </button>
      ) : (
        <p className={titleClass}>{todo.title}</p>
      )}
      <Badge>{getTodoCategoryLabel(todo.name)}</Badge>
      <span className="shrink-0 text-label text-text-secondary">
        {done ? '완료' : `${todo.estimatedMinutes}분`}
      </span>
    </div>
  );
}
