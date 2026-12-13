export type CalendarEventStatus = 'open' | 'done';

export interface CalendarEventItem {
  id: string;
  title: string;
  status: CalendarEventStatus;
}
