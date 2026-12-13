import { MouseEvent } from 'react';

import { cn } from '@/shared/lib';

import { CalendarEventStatus } from '../model/calendar-event';

export interface CalendarEventProps {
  title: string;
  status?: CalendarEventStatus;
  onClick?: () => void;
  className?: string;
}

const STATUS_CLASSNAME: Record<CalendarEventStatus, string> = {
  open: 'bg-accent-tomato-soft text-accent-tomato',
  done: 'bg-bg-disabled text-text-muted',
};

export function CalendarEvent({ title, status = 'open', onClick, className }: CalendarEventProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClick?.();
  };

  return (
    <button
      type="button"
      title={title}
      className={cn(
        'flex w-full min-w-0 cursor-pointer items-center rounded-xs px-8 py-2 text-left text-caption',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        STATUS_CLASSNAME[status],
        className,
      )}
      onClick={handleClick}
    >
      <span className="truncate">{title}</span>
      {status === 'done' && <span className="sr-only">(완료)</span>}
    </button>
  );
}
