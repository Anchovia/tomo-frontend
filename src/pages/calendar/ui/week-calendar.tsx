import {
  addDays,
  cn,
  DAYS_IN_WEEK,
  isSameDay,
  startOfWeek,
  toDateKey,
  WEEKDAY_LABELS,
} from '@/shared/lib';

import type { CalendarEventItem } from '../model/calendar-event';
import { CalendarEvent } from './calendar-event';

export interface WeekCalendarProps {
  date: Date;
  eventsByDate: Map<string, CalendarEventItem[]>;
  today?: Date;
  onEventClick?: (eventId: string) => void;
}

export function WeekCalendar({
  date,
  eventsByDate,
  today = new Date(),
  onEventClick,
}: WeekCalendarProps) {
  const start = startOfWeek(date);
  const days = Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDays(start, i));

  return (
    <div className="grid min-h-[562px] grid-cols-7 divide-x divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-bg-card">
      {days.map((day) => {
        const isToday = isSameDay(day, today);
        const events = eventsByDate.get(toDateKey(day)) ?? [];

        return (
          <div
            role="group"
            key={toDateKey(day)}
            aria-label={`${day.getMonth() + 1}월 ${day.getDate()}일 (${WEEKDAY_LABELS[day.getDay()]})`}
            aria-current={isToday ? 'date' : undefined}
            className={cn('flex min-w-0 flex-col gap-8 p-8', isToday && 'bg-bg-soft')}
          >
            <div className="flex flex-col items-center gap-4 py-8" aria-hidden>
              <span className="text-caption text-text-secondary">
                {WEEKDAY_LABELS[day.getDay()]}
              </span>
              <span
                className={cn(
                  'flex size-32 items-center justify-center text-heading-3 text-text-primary',
                  isToday && 'rounded-full bg-accent-tomato text-text-on-accent',
                )}
              >
                {day.getDate()}
              </span>
            </div>

            {events.length > 0 && (
              <ul className="flex flex-col gap-4">
                {events.map((event) => (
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
          </div>
        );
      })}
    </div>
  );
}
