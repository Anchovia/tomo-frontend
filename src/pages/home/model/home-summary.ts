import { formatFocusMinutes } from '@/entities/record';
import type { Todo } from '@/entities/todo';
import { WEEKDAY_LABELS } from '@/shared/lib';

export function formatHomeDate(date: Date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAY_LABELS[date.getDay()]})`;
}

export function formatFocusSeconds(seconds: number) {
  return formatFocusMinutes(Math.floor(seconds / 60));
}

export function getTodoProgress(todos: Todo[]) {
  const total = todos.length;
  const done = todos.filter((todo) => todo.completed).length;

  return { total, done, percent: total === 0 ? null : Math.round((done / total) * 100) };
}
