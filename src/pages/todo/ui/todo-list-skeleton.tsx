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
            <li
              key={row}
              className="flex h-[86px] items-center gap-16 border-b border-border-subtle px-20 py-16"
            >
              <div className="size-24 shrink-0 rounded-full bg-bg-well" />
              <div className="flex flex-1 flex-col gap-8">
                <div className="h-[20px] w-1/2 rounded-md bg-bg-well" />
                <div className="h-[16px] w-1/3 rounded-md bg-bg-well" />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
