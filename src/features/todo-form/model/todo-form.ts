import z from 'zod';

import {
  formatTodoReminderTime,
  type TodoBody,
  type TodoDetail,
  toTodoReminderAt,
} from '@/entities/todo';
import { countCharacters } from '@/shared/lib';

const TITLE_MAX_LENGTH = 200;

export const todoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, '제목을 입력해 주세요.')
    .refine((title) => countCharacters(title) <= TITLE_MAX_LENGTH, {
      message: `${TITLE_MAX_LENGTH}자 이내로 입력해 주세요.`,
    }),
  categoryName: z.string().min(1, '카테고리를 선택해 주세요.'),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  dueDate: z.string().min(1, '마감일을 선택해 주세요.'),
  estimatedMinutes: z
    .string()
    .min(1, '예상 소요 시간을 입력해 주세요.')
    .regex(/^[1-9]\d*$/, '분 단위 숫자로 입력해 주세요.'),
  alarmTime: z.string(), // 'HH:mm' 또는 ''(알림 없음)
});

export type TodoFormValues = z.infer<typeof todoFormSchema>;

export const EMPTY_TODO_FORM: TodoFormValues = {
  title: '',
  categoryName: '',
  priority: 'MEDIUM',
  dueDate: '',
  estimatedMinutes: '',
  alarmTime: '',
};

export function toTodoFormValues(todo: TodoDetail): TodoFormValues {
  return {
    title: todo.title,
    categoryName: todo.name,
    priority: todo.priority,
    dueDate: todo.dueDate,
    estimatedMinutes: String(todo.estimatedMinutes),
    alarmTime: todo.reminderAt ? formatTodoReminderTime(todo.reminderAt) : '',
  };
}

export function toTodoBody(values: TodoFormValues): TodoBody {
  return {
    title: values.title,
    name: values.categoryName,
    priority: values.priority,
    dueDate: values.dueDate,
    estimatedMinutes: Number(values.estimatedMinutes),
    reminderAt: values.alarmTime ? toTodoReminderAt(values.dueDate, values.alarmTime) : null,
  };
}
