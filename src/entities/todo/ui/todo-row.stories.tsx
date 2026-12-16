import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, within } from 'storybook/test';

import type { Todo } from '../model/todo';
import { TodoRow } from './todo-row';

const baseTodo: Todo = {
  todoId: 1,
  title: '디자인 컨셉 정리',
  priority: 'MEDIUM',
  name: '디자인',
  dueDate: '2026-11-24',
  completed: false,
  estimatedMinutes: 25,
  reminderAt: null,
};

const meta = {
  title: 'entities/todo/TodoRow',
  component: TodoRow,
  args: {
    todo: baseTodo,
    onToggle: fn(),
    onOpen: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[480px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodoRow>;

export default meta;

type Story = StoryObj<typeof meta>;

type StatusArgs = ComponentProps<typeof TodoRow> & { completed: boolean };

const withStatus: StoryObj<StatusArgs> = {
  args: { completed: false },
  argTypes: {
    completed: { control: 'boolean' },
  },
  render: function Render({ completed, todo, onToggle, ...args }) {
    const [, updateArgs] = useArgs<StatusArgs>();

    return (
      <TodoRow
        {...args}
        todo={{ ...todo, completed }}
        onToggle={(done) => {
          updateArgs({ completed: done });
          onToggle?.(done);
        }}
      />
    );
  },
};

export const Playground: StoryObj<StatusArgs> = {
  ...withStatus,
};

export const Done: Story = {
  args: { todo: { ...baseTodo, completed: true } },
};

export const LongTitle: Story = {
  args: {
    todo: {
      ...baseTodo,
      title: '아주 긴 할 일 제목이 들어가면 말줄임 처리가 되어야 해요 정말 길게',
    },
  },
};

export const WithoutCategory: Story = {
  args: { todo: { ...baseTodo, name: '' } },
};

export const WithoutOpen: Story = {
  args: { onOpen: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
  },
};

const withLocalStatus: Story = {
  render: function Render({ todo, onToggle, ...args }) {
    const [completed, setCompleted] = useState(todo.completed);

    return (
      <TodoRow
        {...args}
        todo={{ ...todo, completed }}
        onToggle={(done) => {
          setCompleted(done);
          onToggle(done);
        }}
      />
    );
  },
};

export const Keyboard: Story = {
  ...withLocalStatus,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).not.toBeChecked();

    await userEvent.tab();
    await expect(checkbox).toHaveFocus();

    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    await expect(args.onToggle).toHaveBeenLastCalledWith(true);

    await userEvent.keyboard(' ');
    await expect(checkbox).not.toBeChecked();
    await expect(args.onToggle).toHaveBeenLastCalledWith(false);

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '디자인 컨셉 정리' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};
