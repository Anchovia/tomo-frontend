import { formatFocusMinutes, getHeatmapLevel } from '@/entities/record';
import { cn } from '@/shared/lib';
import { CalendarCellRenderProps, HeatmapCell } from '@/shared/ui';

export interface StudyCellProps extends Pick<CalendarCellRenderProps, 'date' | 'state'> {
  focusMinutes?: number;
  className?: string;
}

export function StudyCell({ date, state, focusMinutes = 0, className }: StudyCellProps) {
  const isOutside = state === 'outside';
  const minutes = isOutside ? 0 : focusMinutes;

  return (
    <div
      className={cn(
        'flex h-[96px] flex-col justify-between p-8',
        isOutside ? 'bg-bg-soft' : 'cursor-pointer bg-bg-card',
        className,
      )}
    >
      <span
        className={cn(
          'flex size-[22px] shrink-0 items-center justify-center text-caption-bold',
          state === 'default' && 'text-text-primary',
          state === 'today' && 'rounded-full bg-accent-tomato text-text-on-accent',
          state === 'outside' && 'text-text-muted',
        )}
      >
        {date.getDate()}
      </span>

      {minutes > 0 && (
        <div className="flex items-center gap-8">
          <HeatmapCell level={getHeatmapLevel(minutes)} aria-hidden />
          <span className="text-caption-bold text-text-secondary">
            {formatFocusMinutes(minutes)}
          </span>
        </div>
      )}
    </div>
  );
}
