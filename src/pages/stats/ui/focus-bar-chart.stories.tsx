import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { FocusBarChart, type FocusBarDatum } from './focus-bar-chart';

const WEEK: FocusBarDatum[] = [
  { key: 'sun', label: '일요일', axisLabel: '일', minutes: 25 },
  { key: 'mon', label: '월요일', axisLabel: '월', minutes: 75 },
  { key: 'tue', label: '화요일', axisLabel: '화 · 오늘', minutes: 75, current: true },
  { key: 'wed', label: '수요일', axisLabel: '수', minutes: 0 },
  { key: 'thu', label: '목요일', axisLabel: '목', minutes: 0 },
  { key: 'fri', label: '금요일', axisLabel: '금', minutes: 0 },
  { key: 'sat', label: '토요일', axisLabel: '토', minutes: 0 },
];

const DAY_MINUTES: Record<number, number> = { 8: 30, 9: 18, 10: 25 };
const DAY: FocusBarDatum[] = Array.from({ length: 24 }, (_, hour) => ({
  key: String(hour),
  label: `${hour}시`,
  axisLabel: [0, 6, 12, 18, 23].includes(hour)
    ? `${hour}시`
    : hour === 16
      ? '16시 · 지금'
      : undefined,
  minutes: DAY_MINUTES[hour] ?? 0,
  current: hour === 16,
}));

const MONTH: FocusBarDatum[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  return {
    key: String(day),
    label: `11월 ${day}일`,
    axisLabel:
      day === 24 ? '24 · 오늘' : [1, 5, 10, 15, 20, 30].includes(day) ? String(day) : undefined,
    minutes: day > 24 ? 0 : (day * 47) % 135,
    current: day === 24,
  };
});

const meta = {
  title: 'pages/stats/FocusBarChart',
  component: FocusBarChart,
  args: { data: WEEK, 'aria-label': '요일별 집중 시간', barWidth: 40 },
  argTypes: { data: { control: false } },
  decorators: [
    (Story) => (
      <div className="w-[1086px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FocusBarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Week: Story = {};

export const Day: Story = {
  args: { data: DAY, 'aria-label': '시간대별 집중 시간', barWidth: 16 },
};

export const Month: Story = {
  args: { data: MONTH, 'aria-label': '날짜별 집중 시간', barWidth: 14 },
};

export const EmptyPeriod: Story = {
  args: { data: WEEK.map((datum) => ({ ...datum, minutes: 0 })) },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('이 기간에는 집중한 기록이 없어요'),
    ).toBeInTheDocument();
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('img', { name: '화요일 1시간 15분' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('img', { name: '수요일 0분' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('img', { name: '일요일 25분' })).toHaveFocus();
  },
};
