// 전체적인 모양 확인용입니다

import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';

import { toDateKey } from '@/shared/lib';
import { CalendarGrid } from '@/shared/ui';

import type { CalendarEventItem } from '../model/calendar-event';
import { DayCell } from './day-cell';

const EVENTS_BY_DATE: Record<string, CalendarEventItem[]> = {
  '2026-12-03': [{ id: 'a', title: '컴포넌트 상태 정리', status: 'done' }],
  '2026-12-06': [{ id: 'b', title: '디자인 컨셉 정리', status: 'done' }],
  '2026-12-09': [
    { id: 'c', title: '홈 화면 구성 다듬기', status: 'done' },
    { id: 'd', title: '독서 노트 작성', status: 'done' },
  ],
  '2026-12-13': [
    { id: 'e', title: '디자인 컨셉 정리', status: 'done' },
    { id: 'f', title: '홈 화면 구성 다듬기', status: 'done' },
    { id: 'g', title: '독서 노트 작성', status: 'done' },
    { id: 'h', title: '영어 단어 50개 외우기', status: 'done' },
  ],
  '2026-12-24': [
    { id: 'i', title: '디자인 컨셉 정리', status: 'open' },
    { id: 'j', title: '홈 화면 구성 다듬기', status: 'open' },
    { id: 'k', title: '독서 노트 작성', status: 'open' },
    { id: 'l', title: '영어 단어 50개 외우기', status: 'open' },
    { id: 'm', title: '컴포넌트 상태 정리', status: 'done' },
  ],
  '2026-12-26': [{ id: 'n', title: '토익 RC 파트 5 풀기', status: 'open' }],
  '2026-12-30': [{ id: 'o', title: '컴포넌트 문서 정리', status: 'open' }],
};

interface MonthCalendarStoryArgs {
  initialMonth: Date;
  today: Date;
  onEventClick: (eventId: string) => void;
  onMoreClick: (date: Date) => void;
}

function MonthCalendarPreview({
  initialMonth,
  today,
  onEventClick,
  onMoreClick,
}: MonthCalendarStoryArgs) {
  return (
    <CalendarGrid
      month={initialMonth}
      today={today}
      className="w-[882px]" // 스토리 전용: 126 × 7
      renderCell={({ date, state }) => (
        <DayCell
          date={date}
          state={state}
          events={EVENTS_BY_DATE[toDateKey(date)]}
          onEventClick={onEventClick}
          onMoreClick={onMoreClick}
        />
      )}
    />
  );
}

const meta = {
  title: 'Calendar/MonthCalendar',
  component: MonthCalendarPreview,
  args: {
    initialMonth: new Date(2026, 11, 1),
    today: new Date(2026, 11, 12),
    onEventClick: fn(),
    onMoreClick: fn(),
  },
} satisfies Meta<typeof MonthCalendarPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 2026년 11월: 5주 */
export const Playground: Story = {};

/** 2026년 5월: 6주 — 레이아웃이 깨지지 않는지 확인 */
export const SixWeekMonth: Story = {
  args: { initialMonth: new Date(2026, 4, 1) },
};

/** 일정 칩에 포커스가 있어도 방향키로 날짜를 옮긴다 */
export const KeyboardFromEvent: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '컴포넌트 문서 정리' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('gridcell', { name: '2026년 12월 31일' })).toHaveFocus();
  },
};
