import { Card } from '@/shared/ui';

const ROWS = [0, 1, 2];

export function RecordListSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">불러오는 중</span>
      <Card aria-hidden className="gap-8 px-12 py-24 motion-safe:animate-pulse">
        <div className="px-20">
          <div className="h-[28px] w-[160px] rounded-md bg-bg-well" />
        </div>
        <ul className="flex flex-col gap-8">
          {ROWS.map((row) => (
            <li
              key={row}
              className="flex h-[74px] items-center gap-20 border-b border-border-subtle px-20 py-16"
            >
              <div className="h-20 w-[100px] rounded-md bg-bg-well" />
              <div className="flex flex-1 flex-col gap-8">
                <div className="h-[18px] w-1/3 rounded-md bg-bg-well" />
                <div className="h-16 w-1/2 rounded-md bg-bg-well" />
              </div>
              <div className="h-24 w-[72px] rounded-md bg-bg-well" />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
