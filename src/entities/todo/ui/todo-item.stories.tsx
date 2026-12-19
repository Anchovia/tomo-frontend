import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import type { Todo } from '../model/todo';
import { TodoItem } from './todo-item';

const baseTodo: Todo = {
  todoId: 1,
  title: '디자인 컨셉 정리',
  name: '디자인',
  priority: 'HIGH',
  dueDate: '2026-11-24',
  completed: false,
  reminderAt: '2026-11-24T10:30:00+09:00',
  estimatedMinutes: 25,
};

const meta = {
  title: 'entities/todo/TodoItem',
  component: TodoItem,
  args: {
    todo: baseTodo,
    today: '2026-11-24',
    onToggle: fn(),
    onOpen: fn(),
    onFocusStart: fn(),
    onEdit: fn(),
    onDelete: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[888px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodoItem>;

export default meta;

type Story = StoryObj<typeof meta>;

type StatusArgs = ComponentProps<typeof TodoItem> & { completed: boolean };

const withStatus: StoryObj<StatusArgs> = {
  args: { completed: false },
  argTypes: {
    completed: { control: 'boolean' },
  },
  render: function Render({ completed, todo, onToggle, ...args }) {
    const [, updateArgs] = useArgs<StatusArgs>();

    return (
      <TodoItem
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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button', { name: /집중/ })).not.toBeInTheDocument();
  },
};

export const Minimal: Story = {
  args: {
    todo: { ...baseTodo, name: '' },
  },
};

export const Priorities: Story = {
  render: (args) => (
    <div>
      <TodoItem {...args} todo={{ ...baseTodo, todoId: 1, priority: 'HIGH' }} />
      <TodoItem {...args} todo={{ ...baseTodo, todoId: 2, priority: 'MEDIUM' }} />
      <TodoItem {...args} todo={{ ...baseTodo, todoId: 3, priority: 'LOW' }} />
    </div>
  ),
};

async function clickAt(element: Element) {
  const rect = element.getBoundingClientRect();
  const top = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
  if (!top) throw new Error('클릭할 요소를 찾지 못했어요');
  await userEvent.click(top);
}
export const RowClick: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await clickAt(canvas.getByText(/마감/));
    await expect(args.onOpen).toHaveBeenCalledTimes(1);

    await clickAt(canvas.getByRole('checkbox'));
    await expect(args.onToggle).toHaveBeenCalledWith(true);

    await clickAt(canvas.getByRole('button', { name: /집중/ }));
    await expect(args.onFocusStart).toHaveBeenCalledOnce();

    await clickAt(canvas.getByRole('button', { name: /더보기/ }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '수정하기' }));
    await expect(args.onEdit).toHaveBeenCalledOnce();

    await expect(args.onOpen).toHaveBeenCalledTimes(1);
  },
};

// 테스트용: Storybook args를 건드리지 않고 컴포넌트 안에서 토글한다.
// (updateArgs는 스토리를 다시 마운트해서 play가 잡은 요소와 포커스를 잃는다)
const withLocalStatus: Story = {
  render: function Render({ todo, onToggle, ...args }) {
    const [completed, setCompleted] = useState(todo.completed);

    return (
      <TodoItem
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
    await expect(canvas.queryByRole('button', { name: /집중/ })).not.toBeInTheDocument();

    await userEvent.keyboard(' ');
    await expect(checkbox).not.toBeChecked();
    await expect(args.onToggle).toHaveBeenLastCalledWith(false);
    await expect(canvas.getByRole('button', { name: /집중/ })).toBeInTheDocument();

    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: '디자인 컨셉 정리' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onOpen).toHaveBeenCalledOnce();
  },
};

// 마감이 지난 To-do는 날짜 옆에 지난 일수를 빨간색으로 보여 준다
export const Overdue: Story = {
  args: { todo: { ...baseTodo, dueDate: '2026-11-22' } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const due = canvas.getByText('11월 22일 마감 · 2일 지남');
    await expect(due).toHaveClass('text-text-danger');
  },
};

// 완료한 To-do는 마감이 지나도 표시하지 않는다
export const OverdueCompleted: Story = {
  args: { todo: { ...baseTodo, dueDate: '2026-11-22', completed: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText(/지남/)).not.toBeInTheDocument();
  },
};
