import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent } from 'storybook/test';

import type { Todo } from '@/entities/todo';

import { SetupCard } from './setup-card';

const todo: Todo = {
  todoId: 1,
  title: '홈 화면 와이어프레임 다듬기',
  name: '디자인',
  priority: 'HIGH',
  dueDate: '2026-11-24',
  completed: false,
  reminderAt: '2026-11-24T10:30:00+09:00',
  estimatedMinutes: 25,
};

const meta = {
  title: 'Features/FocusSession/SetupCard',
  component: SetupCard,
  args: { today: [], upcoming: [], onAddTodo: fn(), onStart: fn() },
  decorators: [
    (Story) => (
      <div className="w-[1152px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SetupCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PresetSync: Story = {
  play: async ({ canvas, args }) => {
    const slider = canvas.getByRole('slider', { name: '집중 시간' });
    await userEvent.click(canvas.getByRole('button', { name: '50분' }));
    await expect(slider).toHaveAttribute('aria-valuenow', '50');
    await expect(canvas.getByRole('button', { name: '50분' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: '50분' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await userEvent.click(canvas.getByRole('button', { name: '반복 늘리기' }));
    await userEvent.click(canvas.getByRole('button', { name: '집중 시작' }));
    await expect(args.onStart).toHaveBeenCalledWith({
      focusMinutes: 51,
      breakMinutes: 5,
      cycles: 5,
      todoId: null,
    });
  },
};

export const RemovedTodo: Story = {
  args: { today: [todo] },
  render: function Render(args) {
    const [today, setToday] = useState(args.today);
    return (
      <>
        <SetupCard {...args} today={today} />
        <button type="button" onClick={() => setToday([])}>
          목록에서 빼기
        </button>
      </>
    );
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: /무엇에 몰입할까요/ }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /홈 화면 와이어프레임/ }));
    await userEvent.click(canvas.getByRole('button', { name: '목록에서 빼기' }));
    await expect(canvas.getByRole('button', { name: /무엇에 몰입할까요/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: '집중 시작' }));
    await expect(args.onStart).toHaveBeenCalledWith(expect.objectContaining({ todoId: null }));
  },
};

export const Pending: Story = {
  args: { pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '집중 시작' })).toBeDisabled();
  },
};
