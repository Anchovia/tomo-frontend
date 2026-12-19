import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';

import type { Todo } from '@/entities/todo';

import { TodoListSection } from './todo-list-section';

const makeTodo = (todo: Pick<Todo, 'todoId' | 'title'> & Partial<Todo>): Todo => ({
  name: '디자인',
  priority: 'MEDIUM',
  dueDate: '2026-11-24',
  completed: false,
  reminderAt: null,
  estimatedMinutes: 25,
  ...todo,
});

const ACTIVE_TODOS: Todo[] = [
  makeTodo({
    todoId: 1,
    title: '디자인 컨셉 정리',
    priority: 'HIGH',
    reminderAt: '2026-11-24T10:30:00+09:00',
  }),
  makeTodo({ todoId: 2, title: '홈 화면 구성 다듬기', estimatedMinutes: 50 }),
  makeTodo({
    todoId: 3,
    title: '독서 노트 작성',
    name: '학습',
    reminderAt: '2026-11-24T21:00:00+09:00',
  }),
  makeTodo({ todoId: 4, title: '영어 단어 50개 외우기', name: '학습', estimatedMinutes: 30 }),
];

const COMPLETED_TODOS: Todo[] = [
  makeTodo({ todoId: 5, title: '컴포넌트 상태 정리', completed: true }),
  makeTodo({ todoId: 6, title: '운동 30분', name: '개인', estimatedMinutes: 30, completed: true }),
];

const meta = {
  title: 'pages/todo/TodoListSection',
  component: TodoListSection,
  args: {
    title: '오늘 마감',
    todos: ACTIVE_TODOS,
    onToggle: fn(),
    onOpen: fn(),
    onFocusStart: fn(),
    onEdit: fn(),
    onDelete: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TodoListSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('heading', { name: '오늘 마감 · 4' })).toBeVisible();

    // 체크하면 어떤 To-do를 완료로 바꾸는지 페이지에 알린다
    await userEvent.click(canvas.getByRole('checkbox', { name: '디자인 컨셉 정리 완료' }));
    await expect(args.onToggle).toHaveBeenCalledWith(ACTIVE_TODOS[0], true);
  },
};

export const Completed: Story = {
  args: { title: '완료', todos: COMPLETED_TODOS, collapsible: true },
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole('button', { name: '접기' });

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toHaveTextContent('펼치기');
    await expect(canvas.queryByText('운동 30분')).not.toBeInTheDocument();

    await userEvent.click(toggle);
    await expect(canvas.getByText('운동 30분')).toBeVisible();
  },
};

// 카테고리가 지워진 To-do는 '없음' 배지로 보인다
export const DeletedCategory: Story = {
  args: { todos: [makeTodo({ todoId: 7, title: '카테고리가 지워진 할 일', name: '' })] },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('없음')).toBeVisible();
  },
};
