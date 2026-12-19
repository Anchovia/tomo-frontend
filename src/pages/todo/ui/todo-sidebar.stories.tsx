import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';

import { TodoView } from '../model/todo-view';
import { TodoSidebar } from './todo-sidebar';

const meta = {
  title: 'pages/todo/TodoSidebar',
  component: TodoSidebar,
  args: {
    view: { type: 'TODAY' },
    counts: { today: 4, expected: 4, all: 12 },
    categories: [
      { categoryId: 1, name: '디자인', todoCount: 4 },
      { categoryId: 2, name: '학습', todoCount: 4 },
      { categoryId: 3, name: '개인', todoCount: 4 },
    ],
    onViewChange: fn(),
    onManageCategories: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[232px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodoSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [view, setView] = useState<TodoView>(args.view);
    return (
      <TodoSidebar
        {...args}
        view={view}
        onViewChange={(next) => {
          setView(next);
          args.onViewChange(next);
        }}
      />
    );
  },
};

export const CategorySelected: Story = {
  args: { view: { type: 'CATEGORY', categoryId: 2 } },
};

export const CalendarSelected: Story = {
  args: { view: { type: 'CALENDAR' } },
};

export const NoCategories: Story = {
  args: { categories: [] },
};
