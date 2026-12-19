import { Card } from '@/shared/ui';

const STATS = [0, 1, 2, 3];
const COLUMNS = [0, 1];
const ROWS = [0, 1, 2, 3];

export function RecordDetailSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">불러오는 중</span>
      <div aria-hidden className="flex flex-col gap-24 motion-safe:animate-pulse">
        <div className="flex flex-col gap-8">
          <div className="h-[22px] w-40 rounded-sm bg-bg-well" />
          <div className="h-[47px] w-[240px] rounded-md bg-bg-well" />
          <div className="h-[26px] w-[200px] rounded-md bg-bg-well" />
        </div>
        <Card className="flex-row gap-32 px-32 py-24">
          {STATS.map((stat) => (
            <div key={stat} className="flex flex-1 flex-col gap-8">
              <div className="h-[21px] w-64 rounded-md bg-bg-well" />
              <div className="h-[47px] w-[88px] rounded-md bg-bg-well" />
            </div>
          ))}
        </Card>
        <div className="flex items-stretch gap-24">
          {COLUMNS.map((column) => (
            <Card key={column} className="min-w-0 flex-1 gap-8 px-32 py-24">
              <div className="h-[28px] w-[96px] rounded-md bg-bg-well" />
              {ROWS.map((row) => (
                <div key={row} className="flex items-center border-t border-border-subtle py-12">
                  <div className="h-[21px] w-[72px] rounded-md bg-bg-well" />
                  <div className="ml-48 h-[26px] w-[160px] rounded-md bg-bg-well" />
                </div>
              ))}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
