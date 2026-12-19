import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { RecordDaySummary } from '../model/record-period';
import { RecordDayRow } from './record-day-row';

const baseDay: RecordDaySummary = {
  date: '2026-11-24',
  sessionCount: 3,
  completedCount: 2,
  focusMinutes: 75,
  todoTitles: ['독서 노트 작성', '홈 화면 구성 다듬기', '디자인 컨셉 정리'],
};

const meta = {
  title: 'pages/records/RecordDayRow',
  component: RecordDayRow,
  args: { day: baseDay, onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-[888px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecordDayRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('24일 (화)')).toBeInTheDocument();
    await expect(
      canvas.getByText('독서 노트 작성, 홈 화면 구성 다듬기 외 1개'),
    ).toBeInTheDocument();
  },
};

export const TwoTodos: Story = {
  args: { day: { ...baseDay, todoTitles: ['독서 노트 작성', '홈 화면 구성 다듬기'] } },
};

export const WithoutTodo: Story = {
  args: {
    day: { ...baseDay, sessionCount: 1, completedCount: 0, focusMinutes: 12, todoTitles: [] },
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '3회 집중 · 완료 2회' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};
