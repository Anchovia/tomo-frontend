import { DayPicker } from '@daypicker/react';
import { ko } from '@daypicker/react/locale';
import { useState } from 'react';

import { cn, formatPeriodLabel, isSameMonth, startOfDay, WEEKDAY_LABELS } from '../lib';
import { Button } from './button';
import { Icon } from './icon';

const NAV_BUTTON = cn(
  'flex size-40 cursor-pointer items-center justify-center rounded-full text-text-secondary',
  'hover:bg-bg-soft',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
  'disabled:cursor-default disabled:text-text-disabled disabled:hover:bg-transparent',
  '[&_svg]:size-20',
);

export type DatePickerCalendarProps = {
  selected?: Date;
  onSelect: (date: Date) => void;
  minDate?: Date;
  className?: string;
};

export function DatePickerCalendar({
  selected,
  onSelect,
  minDate,
  className,
}: DatePickerCalendarProps) {
  const today = startOfDay(new Date());
  const [month, setMonth] = useState(selected ?? today);

  const selectedTime = selected?.getTime();
  const [prevSelectedTime, setPrevSelectedTime] = useState(selectedTime);
  if (selectedTime !== prevSelectedTime) {
    setPrevSelectedTime(selectedTime);
    if (selected) setMonth(selected);
  }

  const canPickToday = !minDate || today >= startOfDay(minDate);

  return (
    <div className={cn('flex flex-col gap-12', className)}>
      <DayPicker
        mode="single"
        autoFocus
        required
        locale={ko}
        selected={selected}
        onSelect={onSelect}
        month={month}
        onMonthChange={setMonth}
        weekStartsOn={0}
        showOutsideDays
        fixedWeeks
        disabled={[
          ...(minDate ? [{ before: startOfDay(minDate) }] : []),
          (date: Date) => !isSameMonth(date, month),
        ]}
        formatters={{
          formatCaption: (date: Date) => formatPeriodLabel(date, 'month'),
          formatWeekdayName: (date: Date) => WEEKDAY_LABELS[date.getDay()],
        }}
        labels={{
          labelPrevious: () => '이전 달',
          labelNext: () => '다음 달',
        }}
        components={{
          Chevron: ({ orientation }) => (
            <Icon name={orientation === 'left' ? 'chevron-left' : 'chevron-right'} />
          ),
        }}
        className="[&_[data-disabled]:not([data-outside])>button]:text-text-disabled"
        classNames={{
          root: 'relative w-fit',
          month: 'flex flex-col gap-12',
          month_caption: 'flex h-40 items-center justify-center',
          caption_label: 'text-body-bold text-text-primary',
          nav: 'absolute inset-x-0 top-0 flex h-40 items-center justify-between',
          button_previous: NAV_BUTTON,
          button_next: NAV_BUTTON,
          month_grid: 'border-collapse',
          weekday: 'text-caption h-24 w-32 text-text-secondary first:text-accent-tomato',
          day: 'p-2',
          day_button: cn(
            'flex size-32 cursor-pointer items-center justify-center rounded-full text-label text-text-primary transition-colors',
            'hover:bg-bg-soft',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
          ),
          today: '[&>button]:bg-accent-tomato-soft [&>button]:text-accent-tomato',
          selected:
            // 오늘을 선택하면 선택 클래스가 나타남
            '[&>button]:bg-accent-tomato! [&>button]:text-text-on-accent! [&>button]:hover:bg-accent-tomato-pressed!',
          outside: '[&>button]:text-text-muted',
          disabled: '[&>button]:cursor-default [&>button]:hover:bg-transparent',
        }}
      />

      <div className="flex justify-end">
        <Button
          variant="ghost"
          className="text-text-primary"
          disabled={!canPickToday}
          onClick={() => {
            const now = startOfDay(new Date());
            if (minDate && now < startOfDay(minDate)) return;
            setMonth(now);
            onSelect(now);
          }}
        >
          오늘
        </Button>
      </div>
    </div>
  );
}
