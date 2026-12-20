import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import type { TodoDetail } from '@/entities/todo';

import { TodoFormDialog } from './todo-form-dialog';

const categories = [
  { categoryId: 1, name: '디자인' },
  { categoryId: 2, name: '학습' },
  { categoryId: 3, name: '개인' },
];

const editingTodo: TodoDetail = {
  todoId: 1,
  title: '홈 화면 구성 다듬기',
  name: '디자인',
  priority: 'HIGH',
  dueDate: '2026-11-24',
  completed: false,
  reminderAt: '2026-11-24T10:30:00+09:00',
  estimatedMinutes: 25,
};

const meta = {
  title: 'Features/TodoForm/TodoFormDialog',
  component: TodoFormDialog,
  args: {
    open: true,
    onOpenChange: fn(),
    categories,
    categoriesLoaded: true,
    onSubmit: fn(),
  },
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="h-[608px]">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          열기
        </button>
        <TodoFormDialog
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            args.onOpenChange(next);
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof TodoFormDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {
  play: async () => {
    const dialog = await screen.findByRole('dialog', { name: 'To-do 등록' });
    await expect(within(dialog).getByRole('button', { name: '등록' })).toBeInTheDocument();
  },
};

export const Edit: Story = {
  args: { todo: editingTodo },
  play: async () => {
    const dialog = await screen.findByRole('dialog', { name: 'To-do 수정' });
    const body = within(dialog);
    await expect(body.getByRole('textbox', { name: /제목/ })).toHaveValue('홈 화면 구성 다듬기');
    await expect(body.getByRole('button', { name: '저장' })).toBeInTheDocument();
  },
};

// ✕ 버튼 → 닫힘
export const CloseButton: Story = {
  play: async ({ args }) => {
    const dialog = await screen.findByRole('dialog', { name: 'To-do 등록' });
    await userEvent.click(within(dialog).getByRole('button', { name: '닫기' }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

// 제출 실패 → 다이얼로그가 열린 채로 남는다
export const SubmitFailed: Story = {
  args: {
    todo: editingTodo,
    onSubmit: fn(() => Promise.reject(new Error('network'))),
  },
  play: async ({ args }) => {
    const dialog = await screen.findByRole('dialog', { name: 'To-do 수정' });
    await userEvent.click(within(dialog).getByRole('button', { name: '저장' }));

    await expect(args.onSubmit).toHaveBeenCalledOnce();
    await expect(args.onOpenChange).not.toHaveBeenCalledWith(false);
    await expect(screen.getByRole('dialog', { name: 'To-do 수정' })).toBeInTheDocument();
  },
};

// 카테고리를 불러오는 중에는 기존 카테고리를 지우지 않는다
export const CategoriesLoading: Story = {
  args: { todo: editingTodo, categories: [], categoriesLoaded: false },
  play: async ({ args }) => {
    const dialog = await screen.findByRole('dialog', { name: 'To-do 수정' });
    await userEvent.click(within(dialog).getByRole('button', { name: '저장' }));

    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ categoryName: '디자인' }),
    );
  },
};
