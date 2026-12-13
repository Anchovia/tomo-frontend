import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { cn } from '../lib';
import { CalendarGrid } from './calendar-grid';

const meta = {
  title: 'Components/CalendarGrid',
  component: CalendarGrid,
  args: {
    month: new Date(2026, 11, 1),
    today: new Date(2026, 11, 12),
    renderCell: ({ date, state }) => (
      <div
        className={cn(
          'h-[118px] p-8 text-label',
          state === 'outside' && 'bg-bg-soft text-text-muted',
          state === 'today' && 'text-accent-tomato',
        )}
      >
        {date.getDate()}
      </div>
    ),
  },
} satisfies Meta<typeof CalendarGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByRole('row')).toHaveLength(6);
  },
};

export const SixWeekMonth: Story = {
  args: { month: new Date(2026, 4, 1) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('row')).toHaveLength(7);
    await expect(canvas.getByRole('gridcell', { name: '2026년 5월 31일' })).toBeInTheDocument();
  },
};

export const KeyboardNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const cell = (name: string) => canvas.getByRole('gridcell', { name });

    await userEvent.click(cell('2026년 12월 12일'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(cell('2026년 12월 13일')).toHaveFocus();

    // 다음 달 회색 칸으로도 이동한다 (달은 바뀌지 않음)
    await userEvent.click(cell('2026년 12월 31일'));
    await userEvent.keyboard('{ArrowRight}');
    await expect(cell('2027년 1월 1일')).toHaveFocus();
    await expect(canvas.getByRole('grid', { name: '2026년 12월' })).toBeInTheDocument();

    // 마지막 행에서 아래로 가면 멈춘다
    await userEvent.keyboard('{ArrowDown}');
    await expect(cell('2027년 1월 1일')).toHaveFocus();

    // 첫 칸에서 왼쪽·위로 가도 멈춘다
    await userEvent.click(cell('2026년 11월 29일'));
    await userEvent.keyboard('{ArrowLeft}{ArrowUp}');
    await expect(cell('2026년 11월 29일')).toHaveFocus();
  },
};
