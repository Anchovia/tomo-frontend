import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import { TodoSortMenu } from './todo-sort-menu';

const meta = {
  title: 'pages/todo/TodoSortMenu',
  component: TodoSortMenu,
  args: { value: 'PRIORITY', onChange: fn() },
} satisfies Meta<typeof TodoSortMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

// 메뉴에서 다른 정렬을 고르면 그 값으로 onChange를 부른다
export const ChangeSort: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '정렬: 우선순위순' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: '예상 시간순' }));
    await expect(args.onChange).toHaveBeenCalledWith('ESTIMATED_MINUTES');
  },
};

// 지금 고른 정렬은 배경색으로 표시한다
export const Selected: Story = {
  args: { value: 'PRIORITY' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '정렬: 우선순위순' }));
    const selected = await screen.findByRole('menuitem', { name: '우선순위순' });
    await expect(selected).toHaveClass('bg-accent-tomato-soft');
  },
};
