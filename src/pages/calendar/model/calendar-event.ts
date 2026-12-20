import { CalendarTodo } from './calendar-todo';

export type CalendarEventStatus = 'open' | 'done';

export interface CalendarEventItem {
  id: string;
  title: string;
  status: CalendarEventStatus;
}

export function groupEventsByDate(todos: CalendarTodo[]) {
  const map = new Map<string, CalendarEventItem[]>();

  for (const todo of todos) {
    const event: CalendarEventItem = {
      id: String(todo.todoId),
      title: todo.title,
      status: todo.isCompleted ? 'done' : 'open',
    };
    const events = map.get(todo.date);
    if (events) events.push(event);
    else map.set(todo.date, [event]);
  }
  return map;
}
