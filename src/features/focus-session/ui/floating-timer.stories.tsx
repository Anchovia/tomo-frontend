import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';

import { FloatingTimer } from './floating-timer';

const meta = {
  title: 'Features/FocusSession/FloatingTimer',
  component: FloatingTimer,
  args: {
    state: 'focus',
    remainingSeconds: 18 * 60 + 42,
    currentCycle: 1,
    totalCycles: 4,
    todoTitle: '디자인 컨셉 정리',
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div className="flex justify-center p-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FloatingTimer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Focus: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /18:42/ }));
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const Break: Story = { args: { state: 'break', remainingSeconds: 4 * 60 + 12 } };

export const Paused: Story = { args: { state: 'paused' } };

export const WithoutTodo: Story = { args: { todoTitle: undefined } };

export const LongTitle: Story = {
  args: {
    todoTitle:
      '아주 긴 할 일 제목이 들어가면 말줄임 처리가 되어야 해요 정말 길게 길게 길게 길게 길게',
  },
  play: async ({ canvas }) => {
    const caption = canvas.getByText(/1 \/ 4회차 · 아주 긴/);
    await expect(caption.getBoundingClientRect().width).toBeLessThanOrEqual(440);
  },
};
