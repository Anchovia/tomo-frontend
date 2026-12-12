import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { FocusRecord } from '../model/record';
import { RecordListItem } from './record-list-item';

const baseRecord: FocusRecord = {
  id: 1,
  result: 'COMPLETED',
  // 화면에는 로컬 시각으로 보인다(KST 기준 10:00–10:25).
  startedAt: '2026-11-24T01:00:00Z',
  endedAt: '2026-11-24T01:25:00Z',
  focusMinutes: 25,
  pomodoroCount: 1,
  todo: { id: 1, title: '독서 노트 작성' },
  reflection: '작은 목표부터 하나씩 마무리했어요.',
};

const meta = {
  title: 'entities/record/RecordListItem',
  component: RecordListItem,
  args: { record: baseRecord, onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="w-[888px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RecordListItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Completed: Story = {};

export const Stopped: Story = {
  args: { record: { ...baseRecord, result: 'STOPPED', pomodoroCount: 0 } },
};

export const WithoutReflection: Story = {
  args: { record: { ...baseRecord, reflection: null } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('회고 없음')).toBeInTheDocument();
  },
};

export const WithoutTodo: Story = {
  args: { record: { ...baseRecord, todo: null } },
};

export const LongText: Story = {
  args: {
    record: {
      ...baseRecord,
      focusMinutes: 135,
      todo: {
        id: 2,
        title: '아주 긴 할 일 제목이 들어가면 말줄임 처리가 되어야 해요 정말 길게 길게 길게',
      },
      reflection:
        '회고가 길게 들어가도 한 줄로 보이고 넘치는 부분은 말줄임표로 잘려야 해요. 다음에는 더 일찍 시작하기',
    },
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '독서 노트 작성' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};
