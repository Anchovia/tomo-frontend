import type { TodoDetail } from '@/entities/todo';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  IconButton,
} from '@/shared/ui';

import { EMPTY_TODO_FORM, type TodoFormValues, toTodoFormValues } from '../model/todo-form';
import { TodoForm } from './todo-form';

export type TodoFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  todo?: TodoDetail | null;
  defaultDueDate?: string;
  categories: { categoryId: number; name: string }[];
  categoriesLoaded: boolean;
  onSubmit: (values: TodoFormValues) => Promise<void> | void;
};

export function TodoFormDialog({
  open,
  onOpenChange,
  todo,
  defaultDueDate,
  categories,
  categoriesLoaded,
  onSubmit,
}: TodoFormDialogProps) {
  const mode = todo ? 'edit' : 'create';

  const createValues = defaultDueDate ? { ...EMPTY_TODO_FORM, dueDate: defaultDueDate } : undefined;
  const defaultValues = todo ? toTodoFormValues(todo) : createValues;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[560px]" aria-describedby={undefined}>
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle className="text-heading-3">
            {mode === 'create' ? 'To-do 등록' : 'To-do 수정'}
          </DialogTitle>
          <DialogClose asChild>
            <IconButton icon="close" aria-label="닫기" />
          </DialogClose>
        </DialogHeader>

        <TodoForm
          key={todo?.todoId ?? 'new'}
          mode={mode}
          categories={categories}
          categoriesLoaded={categoriesLoaded}
          defaultValues={defaultValues}
          onCancel={() => onOpenChange(false)}
          onSubmit={async (values) => {
            try {
              await onSubmit(values);
              onOpenChange(false);
            } catch {
              // 실패하면 다시 시도할 수 있도록 열어 둔다
            }
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
