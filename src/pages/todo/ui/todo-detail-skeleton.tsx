import { Card } from '@/shared/ui';

const ROWS = [0, 1, 2];

export function TodoDetailSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">불러오는 중</span>
      <Card aria-hidden className="gap-24 motion-safe:animate-pulse">
        <div className="flex items-center gap-12">
          <div className="h-[24px] w-[56px] rounded-full bg-bg-well" />
          <div className="h-[32px] w-1/3 rounded-md bg-bg-well" />
          <div className="ml-auto h-control w-[240px] rounded-md bg-bg-well" />
        </div>
        <div>
          {ROWS.map((row) => (
            <div
              key={row}
              className="grid grid-cols-[200px_1fr] items-center border-t border-border-subtle py-16"
            >
              <div className="h-[18px] w-[96px] rounded-md bg-bg-well" />
              <div className="h-[20px] w-[160px] rounded-md bg-bg-well" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
