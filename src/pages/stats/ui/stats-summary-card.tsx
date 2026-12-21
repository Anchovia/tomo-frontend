import { Fragment, type ReactNode } from 'react';

import { Card, Stat } from '@/shared/ui';

export type StatsSummaryItem = {
  label: string;
  value: string | null;
  caption?: ReactNode;
};

export function StatsSummaryCard({ stats }: { stats: StatsSummaryItem[] }) {
  return (
    <Card className="flex-row gap-32 px-32 py-24">
      {stats.map((stat, index) => (
        <Fragment key={stat.label}>
          {index > 0 && <div aria-hidden className="w-px self-stretch bg-border-subtle" />}
          <Stat
            label={stat.label}
            value={stat.value}
            caption={stat.caption}
            className="min-w-0 flex-1"
          />
        </Fragment>
      ))}
    </Card>
  );
}
