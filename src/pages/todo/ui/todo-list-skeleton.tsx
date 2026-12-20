import { TodoItemSkeleton } from '@/entities/todo';
import { Card } from '@/shared/ui';

const ROWS = [0, 1, 2];

export function TodoListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">불러오는 중</span>
      <Card aria-hidden className="gap-4 px-8 py-24 motion-safe:animate-pulse">
        <div className="px-24">
          <div className="h-[24px] w-[120px] rounded-md bg-bg-well" />
        </div>
        <ul>
          {ROWS.map((row) => (
            <li key={row}>
              <TodoItemSkeleton />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
