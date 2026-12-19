import { cn } from '@/shared/lib';
import { Badge } from '@/shared/ui';

import {
  FOCUS_RECORD_RESULT_LABEL,
  FocusRecordSummary,
  formatClock,
  formatFocusMinutes,
  formatRecordDay,
  NO_TODO_TITLE,
} from '../model/record';

export type RecordRowProps = {
  record: FocusRecordSummary;
  onOpen?: () => void;
  className?: string;
};

export function RecordRow({ record, onOpen, className }: RecordRowProps) {
  const completed = record.result === 'COMPLETED';
  const title = record.todo?.title ?? NO_TODO_TITLE;
  const startedAt = `${formatRecordDay(record.startedAt)} ${formatClock(record.startedAt)}`;
  // 중단 세션은 순공시간만 기록하고 뽀모도로 횟수에는 넣지 않는다(서비스 정책).
  const meta = completed ? `${startedAt} · 뽀모도로 ${record.pomodoroCount}회` : startedAt;
  const titleClass = 'truncate text-left text-label-bold text-text-primary';

  return (
    <div
      data-result={record.result.toLowerCase()}
      className={cn(
        'relative flex items-center gap-12 border-b border-border-subtle py-[14px]',
        onOpen && 'hover:bg-bg-soft',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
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
            {title}
          </button>
        ) : (
          <p className={titleClass}>{title}</p>
        )}
        <p className="truncate text-caption text-text-secondary">{meta}</p>
      </div>
      <span className="shrink-0 text-body-bold text-text-primary">
        {formatFocusMinutes(record.focusMinutes)}
      </span>
      <Badge tone={completed ? 'success' : 'neutral'}>
        {FOCUS_RECORD_RESULT_LABEL[record.result]}
      </Badge>
    </div>
  );
}
