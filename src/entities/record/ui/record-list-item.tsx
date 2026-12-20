import { cn } from '@/shared/lib';
import { Badge, Icon } from '@/shared/ui';

import {
  FOCUS_RECORD_RESULT_LABEL,
  FocusRecord,
  FocusRecordSummary,
  formatFocusMinutes,
  formatTimeRange,
  NO_TODO_TITLE,
} from '../model/record';

export type RecordListItemProps = {
  record: FocusRecordSummary & Pick<FocusRecord, 'endedAt' | 'reflection'>;
  onOpen: () => void;
  className?: string;
};

// 기록 목록 행(REQ-053). 누르면 기록 상세(IA-040)로 간다.
export function RecordListItem({ record, onOpen, className }: RecordListItemProps) {
  const completed = record.result === 'COMPLETED';
  const title = record.todo?.title ?? NO_TODO_TITLE;

  return (
    <div
      data-result={record.result.toLowerCase()}
      className={cn(
        'relative flex items-center gap-20 border-b border-border-subtle px-20 py-16 hover:bg-bg-soft',
        className,
      )}
    >
      <span className="w-[100px] shrink-0 text-label text-text-secondary">
        {formatTimeRange(record.startedAt, record.endedAt)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <button
          type="button"
          onClick={onOpen}
          className={cn(
            'cursor-pointer truncate text-left text-label-bold text-text-primary outline-none',
            'after:absolute after:inset-0 after:content-[""]',
            'focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-border-focus',
          )}
        >
          {title}
        </button>
        <p
          className={cn(
            'truncate text-caption',
            record.reflection === null ? 'text-text-muted' : 'text-text-secondary',
          )}
        >
          {record.reflection ?? '회고 없음'}
        </p>
      </div>
      <Badge tone={completed ? 'success' : 'neutral'}>
        {FOCUS_RECORD_RESULT_LABEL[record.result]}
      </Badge>
      <span className="min-w-[72px] shrink-0 text-right text-body-bold whitespace-nowrap text-text-primary">
        {formatFocusMinutes(record.focusMinutes)}
      </span>
      <Icon name="chevron-right" className="size-[18px] shrink-0 text-text-secondary" />
    </div>
  );
}
