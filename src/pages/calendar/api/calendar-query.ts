import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { calendarQueryKeys } from '@/entities/todo';
import { apiClient, isApiError, useAuthSession } from '@/shared/api';
import { getPeriodRange, type PeriodUnit, toDateKey } from '@/shared/lib';

import type { CalendarParams, CalendarResponse } from '../model/calendar-todo';

async function getCalendarTodos(params: CalendarParams) {
  const response = await apiClient.get<CalendarResponse>('/calendar', { params });
  return response.data.todo;
}

// 일·주·월 보기 모두 이 훅 하나로 부르고, 기간만 바꾼다
export function useCalendarTodos(date: Date, unit: PeriodUnit, enabled = true) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  const { start, end } = getPeriodRange(date, unit);
  const params: CalendarParams = { startDate: toDateKey(start), endDate: toDateKey(end) };

  return useQuery({
    queryKey: calendarQueryKeys.range(params.startDate, params.endDate),
    queryFn: () => getCalendarTodos(params),
    enabled: authenticated && enabled,
    placeholderData: keepPreviousData,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
  });
}
