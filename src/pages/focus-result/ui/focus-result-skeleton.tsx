import { Card } from '@/shared/ui';

const STATS = [0, 1, 2, 3];

export function FocusResultSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">불러오는 중</span>
      <div aria-hidden className="flex flex-col gap-24 motion-safe:animate-pulse">
        <div className="flex flex-col gap-8">
          <div className="h-[22px] w-[88px] rounded-sm bg-bg-well" />
          <div className="h-[47px] w-[240px] rounded-md bg-bg-well" />
          <div className="h-[26px] w-[248px] rounded-md bg-bg-well" />
        </div>
        <Card className="flex-row gap-24">
          {STATS.map((stat) => (
            <div key={stat} className="flex flex-1 flex-col gap-8">
              <div className="h-[21px] w-64 rounded-md bg-bg-well" />
              <div className="h-[47px] w-[88px] rounded-md bg-bg-well" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
