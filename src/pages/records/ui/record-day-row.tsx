import { formatFocusMinutes } from '@/entities/record';
import { cn } from '@/shared/lib';
import { Icon } from '@/shared/ui';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const VISIBLE_TODO_COUNT = 2;

export type RecordDaySummary = {
  // 로컬 날짜 YYYY-MM-DD
  date: string;
  sessionCount: number;
  completedCount: number;
  focusMinutes: number;
  todoTitles: string[];
};

export type RecordDayRowProps = {
  day: RecordDaySummary;
  onOpen: () => void;
  className?: string;
};

function formatDayLabel(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${day}일 (${weekday})`;
}

function formatTodoTitles(titles: string[]) {
  const visible = titles.slice(0, VISIBLE_TODO_COUNT).join(', ');
  const rest = titles.length - VISIBLE_TODO_COUNT;
  return rest > 0 ? `${visible} 외 ${rest}개` : visible;
}

// 월 기준 기록에서 하루치를 요약한다. 누르면 그날(일 기준) 기록으로 간다.
export function RecordDayRow({ day, onOpen, className }: RecordDayRowProps) {
  return (
    <div
      className={cn(
        'relative flex items-center gap-20 border-b border-border-subtle px-20 py-16 hover:bg-bg-soft',
        className,
      )}
    >
      <span className="w-[100px] shrink-0 text-label text-text-secondary">
        {formatDayLabel(day.date)}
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
          {day.sessionCount}회 집중 · 완료 {day.completedCount}회
        </button>
        {day.todoTitles.length > 0 && (
          <p className="truncate text-caption text-text-secondary">
            {formatTodoTitles(day.todoTitles)}
          </p>
        )}
      </div>
      <span className="min-w-[104px] shrink-0 text-right text-body-bold whitespace-nowrap text-text-primary">
        {formatFocusMinutes(day.focusMinutes)}
      </span>
      <Icon name="chevron-right" className="size-[18px] shrink-0 text-text-secondary" />
    </div>
  );
}
