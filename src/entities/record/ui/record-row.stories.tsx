import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { FocusRecord } from '../model/record';
import { RecordRow } from './record-row';

const todayAt = (hours: number, minutes: number) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
};

const baseRecord: FocusRecord = {
  id: 1,
  result: 'COMPLETED',
  startedAt: todayAt(10, 30),
  endedAt: todayAt(11, 20),
  focusMinutes: 50,
  pomodoroCount: 2,
  todo: { id: 1, title: '디자인 컨셉 정리' },
  reflection: null,
};

const meta = {
  title: 'entities/record/RecordRow',
  component: RecordRow,
  args: { record: baseRecord, onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-[480px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecordRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Completed: Story = {};

export const Stopped: Story = {
  args: { record: { ...baseRecord, result: 'STOPPED', focusMinutes: 18, pomodoroCount: 0 } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('중단')).toBeInTheDocument();
    await expect(canvas.queryByText(/뽀모도로/)).not.toBeInTheDocument();
  },
};

export const PastDay: Story = {
  args: {
    record: {
      ...baseRecord,
      startedAt: '2026-11-24T01:30:00Z',
      endedAt: '2026-11-24T02:45:00Z',
      focusMinutes: 75,
      pomodoroCount: 3,
    },
  },
};

export const WithoutTodo: Story = {
  args: { record: { ...baseRecord, todo: null } },
};

export const LongTitle: Story = {
  args: {
    record: {
      ...baseRecord,
      todo: {
        id: 2,
        title: '아주 긴 할 일 제목이 들어가면 말줄임 처리가 되어야 해요 정말 길게 길게',
      },
    },
  },
};

export const ReadOnly: Story = {
  args: { onOpen: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '디자인 컨셉 정리' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};
