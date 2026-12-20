import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import { EMPTY_TODO_FORM, toTodoFormValues } from '../model/todo-form';
import { TodoForm } from './todo-form';

const categories = [
  { categoryId: 1, name: '디자인' },
  { categoryId: 2, name: '학습' },
  { categoryId: 3, name: '개인' },
];

const meta = {
  title: 'Features/TodoForm/TodoForm',
  component: TodoForm,
  args: {
    mode: 'create',
    categories,
    categoriesLoaded: true,
    onSubmit: fn(),
    onCancel: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[560px] rounded-xl bg-bg-card p-24 shadow-dialog">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodoForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Edit: Story = {
  args: {
    mode: 'edit',
    defaultValues: toTodoFormValues({
      todoId: 1,
      title: '홈 화면 구성 다듬기',
      name: '디자인',
      priority: 'HIGH',
      dueDate: '2026-11-24',
      completed: false,
      estimatedMinutes: 25,
      reminderAt: '2026-11-24T10:30:00+09:00',
    }),
  },
};

export const NoCategories: Story = {
  args: { categories: [], categoriesLoaded: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('사이드바의 + 로 카테고리를 먼저 만들어 주세요.')).toBeVisible();
  },
};

// IA-005: 제목 없이 제출 → 에러 표시 + 제목으로 포커스
export const TitleError: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: '등록' }));

    const title = canvas.getByRole('textbox', { name: /제목/ });
    await expect(await canvas.findByText('제목을 입력해 주세요.')).toBeVisible();
    await expect(title).toHaveAttribute('aria-invalid', 'true');
    await expect(title).toHaveFocus();
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

// 제출 중: 응답이 올 때까지 등록 버튼 비활성화
export const Submitting: Story = {
  args: {
    defaultValues: {
      ...EMPTY_TODO_FORM,
      categoryName: '디자인',
      dueDate: '2026-11-24',
      estimatedMinutes: '25',
    },
    onSubmit: fn(() => new Promise<void>(() => {})),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.type(canvas.getByRole('textbox', { name: /제목/ }), '디자인 컨셉 정리');
    await userEvent.click(canvas.getByRole('button', { name: '등록' }));

    await expect(args.onSubmit).toHaveBeenCalledOnce();
    await expect(canvas.getByRole('button', { name: '등록' })).toBeDisabled();
  },
};

export const RequiredFieldsError: Story = {
  args: {
    defaultValues: { ...EMPTY_TODO_FORM, title: '디자인 컨셉 정리' },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: '등록' }));

    await expect(await canvas.findByText('카테고리를 선택해 주세요.')).toBeVisible();
    await expect(canvas.getByText('마감일을 선택해 주세요.')).toBeVisible();
    await expect(canvas.getByText('예상 소요 시간을 입력해 주세요.')).toBeVisible();
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

// DatePicker로 마감일 선택 → 폼 값에 반영
export const PickDueDate: Story = {
  args: {
    defaultValues: {
      ...EMPTY_TODO_FORM,
      title: '디자인 컨셉 정리',
      categoryName: '디자인',
      estimatedMinutes: '25',
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /마감일/ }));
    const dialog = await screen.findByRole('dialog', { name: '날짜 선택' });
    await userEvent.click(within(dialog).getByRole('button', { name: '오늘' }));

    await userEvent.click(canvas.getByRole('button', { name: '등록' }));

    const today = new Date();
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: key }),
      expect.anything(),
    );
  },
};

// 카테고리 선택 → 이름이 폼 값으로 들어감 (서버가 id가 아니라 이름을 받음)
export const PickCategory: Story = {
  args: {
    defaultValues: {
      ...EMPTY_TODO_FORM,
      title: '디자인 컨셉 정리',
      dueDate: '2026-11-24',
      estimatedMinutes: '25',
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('combobox', { name: /카테고리/ }));
    await userEvent.click(await screen.findByRole('option', { name: '학습' }));
    await userEvent.click(canvas.getByRole('button', { name: '등록' }));

    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ categoryName: '학습' }),
      expect.anything(),
    );
  },
};

// 등록 버튼을 빠르게 두 번 눌러도 제출은 한 번만 된다
export const DoubleClickSubmit: Story = {
  args: {
    defaultValues: {
      ...EMPTY_TODO_FORM,
      title: '디자인 컨셉 정리',
      categoryName: '디자인',
      dueDate: '2026-11-24',
      estimatedMinutes: '25',
    },
    onSubmit: fn(() => new Promise<void>(() => {})),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.dblClick(canvas.getByRole('button', { name: '등록' }));
    await expect(args.onSubmit).toHaveBeenCalledOnce();
  },
};
