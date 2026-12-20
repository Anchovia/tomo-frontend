import { cn, toDateKey } from '@/shared/lib';
import { CalendarGrid } from '@/shared/ui';

import type { CalendarEventItem } from '../model/calendar-event';
import { DayCell } from './day-cell';

export interface MonthCalendarProps {
  month: Date;
  eventsByDate: Map<string, CalendarEventItem[]>;
  onEventClick?: (eventId: string) => void;
  onDateClick?: (date: Date) => void;
}

export function MonthCalendar({
  month,
  eventsByDate,
  onEventClick,
  onDateClick,
}: MonthCalendarProps) {
  return (
    <CalendarGrid
      month={month}
      onDateActivate={onDateClick}
      className={cn(onDateClick && 'cursor-pointer')}
      renderCell={({ date, state }) => (
        <DayCell
          date={date}
          state={state}
          events={eventsByDate.get(toDateKey(date))}
          onEventClick={onEventClick}
          onMoreClick={onDateClick}
        />
      )}
    />
  );
}
