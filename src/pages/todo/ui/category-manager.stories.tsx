import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import type { Category } from '../model/category';
import { CategoryManagerDialog } from './category-manager-dialog';

const categories: Category[] = [
  { categoryId: 1, name: '디자인', todoCount: 4 },
  { categoryId: 2, name: '학습', todoCount: 4 },
  { categoryId: 3, name: '개인', todoCount: 4 },
];

const meta = {
  title: 'pages/todo/CategoryManagerDialog',
  component: CategoryManagerDialog,
  args: {
    open: true,
    onOpenChange: fn(),
    categories,
    onAdd: fn(),
    onRename: fn(),
    onDelete: fn(),
  },
  // 다이얼로그가 화면 전체를 덮으니 높이를 확보한다.
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="h-[440px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CategoryManagerDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(args.open);
    const [items, setItems] = useState(args.categories);

    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          카테고리 관리 열기
        </button>
        <CategoryManagerDialog
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            args.onOpenChange(next);
          }}
          categories={items}
          onAdd={(name) => {
            setItems((prev) => [...prev, { categoryId: Date.now(), name, todoCount: 0 }]);
            args.onAdd(name);
          }}
          onRename={(category, name) => {
            setItems((prev) =>
              prev.map((item) =>
                item.categoryId === category.categoryId ? { ...item, name } : item,
              ),
            );
            args.onRename(category, name);
          }}
          onDelete={(category) => {
            setItems((prev) => prev.filter((item) => item.categoryId !== category.categoryId));
            args.onDelete(category);
          }}
        />
      </>
    );
  },
};

// 수정 중 Esc → 수정만 취소, 창은 그대로. 한 번 더 Esc → 창 닫힘
export const EscapeWhileEditing: Story = {
  ...Playground,
  play: async ({ args }) => {
    const dialog = await screen.findByRole('dialog', { name: '카테고리 관리' });
    const body = within(dialog);

    await userEvent.click(body.getByRole('button', { name: '디자인 수정' }));
    await expect(body.getByRole('textbox', { name: '디자인 새 이름' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await expect(body.queryByRole('textbox', { name: /새 이름/ })).not.toBeInTheDocument();
    await expect(screen.getByRole('dialog', { name: '카테고리 관리' })).toBeInTheDocument();
    await expect(args.onOpenChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

export const DoneButton: Story = {
  ...Playground,
  play: async ({ args }) => {
    const dialog = await screen.findByRole('dialog', { name: '카테고리 관리' });
    await userEvent.click(within(dialog).getByRole('button', { name: '완료' }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};

export const DeleteFailed: Story = {
  args: { onDelete: fn(() => Promise.reject(new Error('network'))) },
  play: async () => {
    const manager = within(await screen.findByRole('dialog', { name: '카테고리 관리' }));

    await userEvent.click(manager.getByRole('button', { name: '디자인 삭제' }));
    const confirm = await screen.findByRole('alertdialog');
    await userEvent.click(within(confirm).getByRole('button', { name: '삭제하기' }));

    // 창은 열린 채로 실패 문구가 보이고, 다시 시도할 수 있다
    // ApiError가 아닌 실패(네트워크)는 getCategoryErrorMessage가 이 문구를 준다
    await expect(await within(confirm).findByRole('alert')).toHaveTextContent(
      '네트워크 연결을 확인해 주세요.',
    );
    await expect(within(confirm).getByRole('button', { name: '삭제하기' })).toBeEnabled();
  },
};

export const RenameFailed: Story = {
  args: { onRename: fn(() => Promise.reject(new Error('network'))) },
  play: async () => {
    const manager = within(await screen.findByRole('dialog', { name: '카테고리 관리' }));

    await userEvent.click(manager.getByRole('button', { name: '디자인 수정' }));
    await userEvent.keyboard('UI 디자인{Enter}');

    // ApiError가 아닌 실패(네트워크)는 getCategoryErrorMessage가 이 문구를 준다
    await expect(await manager.findByText('네트워크 연결을 확인해 주세요.')).toBeVisible();
    await expect(manager.getByRole('textbox', { name: '디자인 새 이름' })).toHaveValue('UI 디자인');
  },
};
