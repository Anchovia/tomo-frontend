import {
  formatTodoReminderTime,
  getTodoCategoryLabel,
  TODO_PRIORITY_LABEL,
  TODO_PRIORITY_TONE,
  type TodoDetail,
} from '@/entities/todo';
import { cn } from '@/shared/lib';
import { Badge, Button, Card, Checkbox, Icon } from '@/shared/ui';

import { formatDateHeading } from '../model/todo-section';

type TodoDetailCardProps = {
  todo: TodoDetail;
  onToggle: (completed: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
  onFocusStart: () => void;
};

export function TodoDetailCard({
  todo,
  onToggle,
  onEdit,
  onDelete,
  onFocusStart,
}: TodoDetailCardProps) {
  const rows = [
    { label: '마감일', value: formatDateHeading(todo.dueDate) },
    { label: '예상 소요 시간', value: `${todo.estimatedMinutes}분` },
    {
      label: '알림 시간',
      value: todo.reminderAt
        ? `${formatTodoReminderTime(todo.reminderAt)} · 서비스 안 알림`
        : '없음',
    },
  ];

  return (
    <Card className="gap-24">
      <div className="flex items-center gap-8">
        <div className="flex min-w-0 flex-1 items-center gap-12">
          <Badge>{getTodoCategoryLabel(todo.name)}</Badge>
          <h1
            className={cn(
              'truncate text-heading-1 text-text-primary',
              todo.completed && 'text-text-muted',
            )}
          >
            {todo.title}
          </h1>
          <Badge tone={TODO_PRIORITY_TONE[todo.priority]}>
            우선순위 {TODO_PRIORITY_LABEL[todo.priority]}
          </Badge>
          {todo.reminderAt && <Icon name="bell" className="size-24 shrink-0 text-text-secondary" />}
          <Checkbox
            shape="circle"
            checked={todo.completed}
            onCheckedChange={(checked) => onToggle(checked === true)}
            aria-label={`${todo.title} 완료`}
          />
        </div>

        <div className="flex shrink-0 items-center gap-8">
          <Button icon="trash" onClick={onDelete}>
            삭제
          </Button>
          <Button icon="edit" onClick={onEdit}>
            수정
          </Button>
          {!todo.completed && (
            <Button variant="primary" icon="play" onClick={onFocusStart}>
              집중 시작
            </Button>
          )}
        </div>
      </div>

      <dl>
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[200px_1fr] items-center border-t border-border-subtle py-16"
          >
            <dt className="text-label text-text-secondary">{row.label}</dt>
            <dd className="text-body text-text-primary">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
