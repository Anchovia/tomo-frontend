import { Fragment } from 'react';

import { Card, Stat } from '@/shared/ui';

type RecordStatsProps = {
  stats: { label: string; value: string | null }[];
};

export function RecordStats({ stats }: RecordStatsProps) {
  return (
    <Card className="flex-row gap-32 px-32 py-24">
      {stats.map((stat, index) => (
        <Fragment key={stat.label}>
          {index > 0 && <div className="w-px self-stretch bg-border-subtle" />}
          <Stat label={stat.label} value={stat.value} className="min-w-0 flex-1" />
        </Fragment>
      ))}
    </Card>
  );
}
