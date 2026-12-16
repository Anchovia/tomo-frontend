export type TodoPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type Todo = {
  todoId: number;
  title: string;
  // 카테고리 이름, 삭제되면 ''
  name: string;
  priority: TodoPriority;
  dueDate: string;
  completed: boolean;
  reminderAt: string | null;
  estimatedMinutes: number;
};

export type TodoDetail = Todo;

export type TodoListParams = {
  status?: 'TODAY' | 'EXPECTED';
  date?: string;
  sort?: 'ESTIMATED_MINUTES' | 'PRIORITY';
  filter?: 'REMINDER' | 'NO_REMINDER';
  page?: number;
  size?: number;
};

export type TodoListPage = { todo: Todo[]; page: number; size: number; totalElements: number };

export type TodoBody = {
  title: string;
  name: string;
  priority: TodoPriority;
  dueDate: string;
  estimatedMinutes: number;
  reminderAt: string | null;
};

export const TODO_PRIORITY_LABEL: Record<TodoPriority, string> = {
  HIGH: '높음',
  MEDIUM: '보통',
  LOW: '낮음',
};

export function getTodoCategoryLabel(name: string) {
  return name || '없음';
}

export function formatTodoDueDate(dueDate: string) {
  const [, month, day] = dueDate.split('-').map(Number);
  return `${month}월 ${day}일`;
}

const REMINDER_TIME = new Intl.DateTimeFormat('ko-KR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Seoul',
});

export function formatTodoReminderTime(reminderAt: string) {
  return REMINDER_TIME.format(new Date(reminderAt));
}

export function toTodoReminderAt(dueDate: string, time: string) {
  return `${dueDate}T${time}:00+09:00`;
}
