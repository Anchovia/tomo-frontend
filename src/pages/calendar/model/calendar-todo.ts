export type CalendarTodo = {
  todoId: number;
  date: string;
  title: string;
  isCompleted: boolean;
};

export type CalendarParams = {
  startDate: string;
  endDate: string;
};

export type CalendarResponse = { todo: CalendarTodo[] };
