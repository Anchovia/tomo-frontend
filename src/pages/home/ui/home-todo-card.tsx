import { useNavigate } from 'react-router';

import { getTodoErrorMessage, type Todo, TodoRow, useToggleTodoCompletion } from '@/entities/todo';
import { Button, Card, CardHeader, EmptyState, toast } from '@/shared/ui';

const MAX_ROWS = 5;

export type HomeTodoCardProps = {
  todos: Todo[] | undefined;
  isError: boolean;
  onRetry: () => void;
};

export function HomeTodoCard({ todos, isError, onRetry }: HomeTodoCardProps) {
  const navigate = useNavigate();
  const toggleCompletion = useToggleTodoCompletion();

  const renderBody = () => {
    if (isError && !todos) {
      return (
        <EmptyState
          icon="info"
          title="To-do를 불러오지 못했어요"
          action={<Button onClick={onRetry}>다시 시도</Button>}
        />
      );
    }
    if (!todos) return <RowsSkeleton />;
    if (todos.length === 0) {
      return (
        <EmptyState
          icon="check"
          title="오늘 마감인 To-do가 없어요"
          action={<Button onClick={() => navigate('/todo')}>To-do 추가</Button>}
        />
      );
    }
    // 완료하지 않은 것을 먼저 보여 준다
    const sorted = [...todos].sort((a, b) => Number(a.completed) - Number(b.completed));
    return (
      <ul>
        {sorted.slice(0, MAX_ROWS).map((todo) => (
          <li key={todo.todoId}>
            <TodoRow
              todo={todo}
              onToggle={(completed) =>
                toggleCompletion.mutate(
                  { todoId: todo.todoId, completed },
                  { onError: (error) => toast(getTodoErrorMessage(error), { icon: 'info' }) },
                )
              }
              onOpen={() => navigate(`/todo/${todo.todoId}`)}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Card className="gap-8">
      <CardHeader
        title="오늘의 To-do"
        action={
          <Button variant="ghost" onClick={() => navigate('/todo')}>
            전체 보기
          </Button>
        }
      />
      {renderBody()}
    </Card>
  );
}

export function RowsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-12">
      <span className="sr-only">불러오는 중</span>
      {[0, 1, 2].map((key) => (
        <div
          key={key}
          aria-hidden
          className="h-[44px] rounded-md bg-bg-well motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
