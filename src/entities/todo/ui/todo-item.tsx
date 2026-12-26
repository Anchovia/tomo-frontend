import { cn } from '@/shared/lib';
import {
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Icon,
  IconButton,
  MenuItem,
  MenuSeparator,
} from '@/shared/ui';

import {
  formatTodoDueDate,
  formatTodoReminderTime,
  getTodayKey,
  getTodoCategoryLabel,
  getTodoOverdueDays,
  type Todo,
  TODO_PRIORITY_LABEL,
  TODO_PRIORITY_TONE,
} from '../model/todo';

export type TodoItemProps = {
  todo: Todo;
  // 호출 즉시 status 바꿈
  today?: string;
  onToggle: (done: boolean) => void;
  onOpen?: () => void;
  onFocusStart?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  className?: string;
};

const ABOVE_ROW = 'relative z-10';

export function TodoItem({
  todo,
  today = getTodayKey(),
  onToggle,
  onOpen,
  onFocusStart,
  onEdit,
  onDelete,
  className,
}: TodoItemProps) {
  const done = todo.completed;
  const overdueDays = done ? 0 : getTodoOverdueDays(todo.dueDate, today);
  const canFocus = !done && Boolean(onFocusStart);
  const hasMenu = Boolean(onEdit) || Boolean(onDelete);

  const titleClass = cn(
    'truncate text-left text-body text-text-primary',
    done && 'text-text-muted',
  );

  return (
    <div
      data-state={done ? 'done' : 'open'}
      className={cn(
        'relative flex h-[86px] items-center gap-16 border-b border-border-subtle px-20 py-16',
        onOpen && 'hover:bg-bg-soft',
        className,
      )}
    >
      <Checkbox
        shape="circle"
        checked={done}
        onCheckedChange={(checked) => onToggle(checked === true)}
        aria-label={`${todo.title} 완료`}
        className={ABOVE_ROW}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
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

        <div className="flex min-w-0 items-center gap-8 text-caption whitespace-nowrap text-text-secondary">
          <Badge tone={TODO_PRIORITY_TONE[todo.priority]}>
            우선순위 {TODO_PRIORITY_LABEL[todo.priority]}
          </Badge>
          <Badge className="min-w-0 shrink">
            <span className="truncate">{getTodoCategoryLabel(todo.name)}</span>
          </Badge>
          <span>
            <span className={cn(overdueDays > 0 && 'text-text-danger')}>
              {formatTodoDueDate(todo.dueDate)} 마감
              {overdueDays > 0 && ` · ${overdueDays}일 지남`}
            </span>
            {` · 예상 ${todo.estimatedMinutes}분`}
          </span>
          {todo.reminderAt && (
            <span className="flex items-center gap-2">
              <Icon name="bell" className="size-3.5" />
              {formatTodoReminderTime(todo.reminderAt)}
            </span>
          )}
        </div>
      </div>

      {canFocus && (
        <Button icon="play" onClick={onFocusStart} className={ABOVE_ROW}>
          집중
        </Button>
      )}

      {hasMenu && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton icon="more" aria-label={`${todo.title} 더보기`} className={ABOVE_ROW} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {onEdit && (
              <MenuItem icon="edit" onSelect={onEdit}>
                수정하기
              </MenuItem>
            )}
            {onDelete && (
              <>
                {onEdit && <MenuSeparator />}
                <MenuItem tone="danger" icon="trash" onSelect={onDelete}>
                  삭제하기
                </MenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
