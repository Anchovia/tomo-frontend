import type { Todo } from '@/entities/todo';

import type { TodoListView } from './todo-view';

export type TodoSection = {
  key: string;
  title: string;
  todos: Todo[];
  collapsible?: boolean;
};

const DATE_HEADING = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  timeZone: 'UTC',
});

export function formatDateHeading(date: string) {
  return DATE_HEADING.format(new Date(`${date}T00:00:00Z`));
}

function groupByDueDate(todos: Todo[]): TodoSection[] {
  const groups = new Map<string, Todo[]>();
  for (const todo of todos) {
    groups.set(todo.dueDate, [...(groups.get(todo.dueDate) ?? []), todo]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, items]) => ({ key: date, title: formatDateHeading(date), todos: items }));
}

const withoutEmpty = (sections: TodoSection[]) =>
  sections.filter((section) => section.todos.length > 0);

export function buildTodoSections(view: TodoListView, todos: Todo[], today: string) {
  const active = todos.filter((todo) => !todo.completed);
  const completedSection: TodoSection = {
    key: 'completed',
    title: '완료',
    todos: todos.filter((todo) => todo.completed),
    collapsible: true,
  };

  switch (view.type) {
    case 'TODAY':
      return withoutEmpty([{ key: 'today', title: '오늘 마감', todos: active }, completedSection]);
    case 'EXPECTED':
      return groupByDueDate(active);
    case 'ALL':
      return withoutEmpty([
        { key: 'overdue', title: '지난 마감', todos: active.filter((t) => t.dueDate < today) },
        { key: 'today', title: '오늘 마감', todos: active.filter((t) => t.dueDate === today) },
        { key: 'upcoming', title: '예정', todos: active.filter((t) => t.dueDate > today) },
        completedSection,
      ]);
    case 'CATEGORY':
      return withoutEmpty([...groupByDueDate(active), completedSection]);
  }
}

export function buildTodoSubtitle(view: TodoListView, todos: Todo[], today: string) {
  const remaining = todos.filter((todo) => !todo.completed).length;

  switch (view.type) {
    case 'TODAY':
      return `${formatDateHeading(today)} · ${remaining}개 남았어요`;
    case 'EXPECTED':
      return `내일부터 마감 · ${remaining}개 남았어요`;
    case 'ALL':
    case 'CATEGORY':
      return `전체 ${todos.length}개 · ${remaining}개 남았어요`;
  }
}
