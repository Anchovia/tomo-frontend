import { KeyboardEvent, ReactNode, useEffect, useMemo, useRef, useState } from 'react';

import {
  addDays,
  cn,
  DAYS_IN_WEEK,
  getCalendarDays,
  isSameDay,
  isSameMonth,
  startOfMonth,
  toDateKey,
  WEEKDAY_LABELS,
} from '../lib';

export type CalendarCellState = 'default' | 'today' | 'outside';

export interface CalendarCellRenderProps {
  date: Date;
  state: CalendarCellState;
}

export interface CalendarGridProps {
  month: Date;
  renderCell: (props: CalendarCellRenderProps) => ReactNode;
  today?: Date;
  onDateActivate?: (date: Date) => void;
  'aria-label'?: string;
  getCellLabel?: (date: Date) => string;
  className?: string;
}

const KEY_OFFSET: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -DAYS_IN_WEEK,
  ArrowDown: DAYS_IN_WEEK,
};

function getCellState(date: Date, month: Date, today: Date): CalendarCellState {
  if (!isSameMonth(date, month)) return 'outside';
  if (isSameDay(date, today)) return 'today';
  return 'default';
}

function formatCellDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
}

export function CalendarGrid({
  month,
  renderCell,
  today = new Date(),
  onDateActivate,
  'aria-label': ariaLabel,
  getCellLabel,
  className,
}: CalendarGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldMoveFocus = useRef(false);
  const [focusedDate, setFocusedDate] = useState<Date | null>(null);

  const days = useMemo(() => getCalendarDays(month), [month]);
  const weeks = useMemo(
    () =>
      Array.from({ length: days.length / DAYS_IN_WEEK }, (_, i) =>
        days.slice(i * DAYS_IN_WEEK, (i + 1) * DAYS_IN_WEEK),
      ),
    [days],
  );

  const isInGrid = (date: Date) => days.some((day) => isSameDay(day, date));

  const activeDate =
    focusedDate && isInGrid(focusedDate)
      ? focusedDate
      : isSameMonth(today, month)
        ? today
        : startOfMonth(month);

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${toDateKey(activeDate)}"]`)?.focus();
  }, [activeDate]);

  const moveFocus = (next: Date) => {
    if (!isInGrid(next)) return;
    shouldMoveFocus.current = true;
    setFocusedDate(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const cell = target.closest<HTMLElement>('[role="gridcell"]');
    const baseDate = days.find((day) => toDateKey(day) === cell?.dataset.date);
    if (!baseDate) return;

    const offset = KEY_OFFSET[event.key];
    if (offset !== undefined) {
      event.preventDefault();
      moveFocus(addDays(baseDate, offset));
      return;
    }

    if ((event.key === 'Enter' || event.key === ' ') && target === cell) {
      event.preventDefault();
      onDateActivate?.(baseDate);
    }
  };

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label={ariaLabel ?? `${month.getFullYear()}년 ${month.getMonth() + 1}월`}
      onKeyDown={handleKeyDown}
      className={cn(
        'flex flex-col divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-bg-card',
        className,
      )}
    >
      <div role="row" className="grid grid-cols-7">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            role="columnheader"
            className="py-8 pl-12 text-start text-caption-bold text-text-secondary"
          >
            {label}
          </div>
        ))}
      </div>

      {weeks.map((week, weekIndex) => {
        const isLastWeek = weekIndex === weeks.length - 1;

        return (
          <div
            key={toDateKey(week[0])}
            role="row"
            className="grid grid-cols-7 divide-x divide-border-subtle"
          >
            {week.map((date, dayIndex) => {
              const state = getCellState(date, month, today);
              const isFocused = isSameDay(date, activeDate);
              return (
                <div
                  key={toDateKey(date)}
                  role="gridcell"
                  data-date={toDateKey(date)}
                  tabIndex={isFocused ? 0 : -1}
                  aria-current={state === 'today' ? 'date' : undefined}
                  aria-label={getCellLabel?.(date) ?? formatCellDate(date)}
                  onClick={() => {
                    setFocusedDate(date);
                    onDateActivate?.(date);
                  }}
                  className={cn(
                    'relative min-w-0 outline-none',
                    'after:pointer-events-none after:absolute after:inset-0',
                    'focus:after:outline-2 focus:after:-outline-offset-2 focus:after:outline-border-focus',
                    isLastWeek && dayIndex === 0 && 'after:rounded-bl-2xl',
                    isLastWeek && dayIndex === DAYS_IN_WEEK - 1 && 'after:rounded-br-2xl',
                  )}
                >
                  {renderCell({ date, state })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
