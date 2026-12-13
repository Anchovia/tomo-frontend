import { MouseEvent } from 'react';

import { cn } from '@/shared/lib';
import type { CalendarCellRenderProps } from '@/shared/ui';

import type { CalendarEventItem } from '../model/calendar-event';
import { CalendarEvent } from './calendar-event';

const MAX_VISIBLE_EVENTS = 2;

export interface DayCellProps extends Pick<CalendarCellRenderProps, 'date' | 'state'> {
  events?: CalendarEventItem[];
  onEventClick?: (eventId: string) => void;
  onMoreClick?: (date: Date) => void;
  className?: string;
}

export function DayCell({
  date,
  state,
  events = [],
  onEventClick,
  onMoreClick,
  className,
}: DayCellProps) {
  const isOutside = state === 'outside';
  const visibleEvents = isOutside ? [] : events.slice(0, MAX_VISIBLE_EVENTS);
  const hiddenCount = isOutside ? 0 : events.length - visibleEvents.length;

  const handleMoreClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onMoreClick?.(date);
  };

  return (
    <div
      className={cn(
        'flex h-[118px] flex-col gap-4 p-8',
        isOutside ? 'bg-bg-soft' : 'bg-bg-card',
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

      {visibleEvents.length > 0 && (
        <ul className="flex flex-col gap-4">
          {visibleEvents.map((event) => (
            <li key={event.id}>
              <CalendarEvent
                title={event.title}
                status={event.status}
                onClick={() => onEventClick?.(event.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={handleMoreClick}
          aria-label={`${date.getMonth() + 1}월 ${date.getDate()}일 일정 ${hiddenCount}개 더보기`}
          className="cursor-pointer self-start rounded-xs text-caption text-text-muted hover:text-text-secondary focus-visible:outline-2 focus-visible:outline-border-focus"
        >
          +{hiddenCount}개 더보기
        </button>
      )}
    </div>
  );
}
