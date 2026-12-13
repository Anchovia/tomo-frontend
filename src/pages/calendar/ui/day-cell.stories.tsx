import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { CalendarEventItem } from '../model/calendar-event';
import { DayCell } from './day-cell';

const EVENTS: CalendarEventItem[] = [
  { id: '1', title: '디자인 컨셉 정리', status: 'open' },
  { id: '2', title: '홈 화면 구성 다듬기', status: 'open' },
  { id: '3', title: '독서 노트 작성', status: 'open' },
  { id: '4', title: '영어 단어 50개 외우기', status: 'open' },
  { id: '5', title: '컴포넌트 상태 정리', status: 'done' },
];

const meta = {
  title: 'pages/calendar/DayCell',
  component: DayCell,
  args: {
    date: new Date(2026, 11, 12),
    state: 'default',
    events: EVENTS.slice(0, 1),
    onEventClick: fn(),
    onMoreClick: fn(),
  },
  argTypes: { state: { control: 'inline-radio', options: ['default', 'today', 'outside'] } },
  decorators: [
    (Story) => (
      <div className="w-[126px] border-r border-b border-border-subtle">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DayCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Today: Story = {
  args: { state: 'today' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('12')).toHaveClass('bg-accent-tomato');
  },
};

export const Outside: Story = {
  args: { state: 'outside', events: EVENTS },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryAllByRole('button')).toHaveLength(0);
  },
};

export const TwoEvents: Story = {
  args: { events: EVENTS.slice(0, 2) },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).queryByText(/더보기/)).not.toBeInTheDocument();
  },
};

export const WithMore: Story = {
  args: { events: EVENTS },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2);

    await userEvent.click(canvas.getByRole('button', { name: '12월 12일 일정 3개 더보기' }));
    await expect(args.onMoreClick).toHaveBeenCalledWith(args.date);

    await userEvent.click(canvas.getByRole('button', { name: '디자인 컨셉 정리' }));
    await expect(args.onEventClick).toHaveBeenCalledWith('1');
  },
};
