import { useNavigate, useSearchParams } from 'react-router';

import { type BackToState, type PeriodUnit } from '@/shared/lib';
import { Banner, PeriodToolbar } from '@/shared/ui';

import { useCalendarTodos } from '../api/calendar-query';
import { groupEventsByDate } from '../model/calendar-event';
import { parseCalendarSearch, toCalendarSearch } from '../model/calendar-search';
import { DayTodoList } from './day-todo-list';
import { MonthCalendar } from './month-calendar';
import { WeekCalendar } from './week-calendar';

export function CalendarPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { unit, date } = parseCalendarSearch(searchParams);
  const {
    data: todos = [],
    isError,
    isPending,
    isPlaceholderData,
    refetch,
  } = useCalendarTodos(date, unit, unit !== 'day');
  const loading = isPending || isPlaceholderData;
  const eventsByDate = groupEventsByDate(loading ? [] : todos);

  // 단위만 바꿀 땐 날짜를 그대로 넘겨서 일·주·월이 같은 날짜를 기준으로 보이게 한다
  const handleUnitChange = (next: PeriodUnit) => setSearchParams(toCalendarSearch(next, date));
  const handleDateChange = (next: Date) => setSearchParams(toCalendarSearch(unit, next));

  const openTodo = (todoId: number | string) => {
    const state: BackToState = { backTo: `/calendar?${toCalendarSearch(unit, date).toString()}` };
    navigate(`/todo/${todoId}`, { state });
  };
  const openDay = (day: Date) => setSearchParams(toCalendarSearch('day', day));

  return (
    <section className="flex min-w-0 flex-col gap-24">
      <PeriodToolbar
        unit={unit}
        date={date}
        onUnitChange={handleUnitChange}
        onDateChange={handleDateChange}
      />

      {isError && unit !== 'day' && (
        <Banner
          tone="danger"
          action={
            <button
              type="button"
              className="shrink-0 cursor-pointer text-label-bold underline underline-offset-2"
              onClick={() => void refetch()}
            >
              다시 시도
            </button>
          }
        >
          일정을 불러오지 못했어요.
        </Banner>
      )}

      {unit !== 'day' && (
        <div aria-busy={loading} className="relative">
          {unit === 'month' && (
            <MonthCalendar
              month={date}
              eventsByDate={eventsByDate}
              onEventClick={openTodo}
              onDateClick={openDay}
            />
          )}

          {unit === 'week' && (
            <WeekCalendar date={date} eventsByDate={eventsByDate} onEventClick={openTodo} />
          )}

          {loading && (
            <div role="status" className="absolute inset-0 flex items-center justify-center">
              <span className="sr-only">일정을 불러오는 중</span>
              <span
                aria-hidden
                className="size-40 rounded-full border-4 border-bg-well border-t-accent-tomato motion-safe:animate-spin"
              />
            </div>
          )}
        </div>
      )}
      {unit === 'day' && <DayTodoList date={date} onOpen={openTodo} />}
    </section>
  );
}
