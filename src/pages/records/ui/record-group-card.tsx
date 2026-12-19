import type { ReactNode } from 'react';

import { formatFocusMinutes } from '@/entities/record';
import { Card, CardHeader } from '@/shared/ui';

type RecordGroupCardProps = {
  title: string;
  focusMinutes: number;
  children: ReactNode;
};

export function RecordGroupCard({ title, focusMinutes, children }: RecordGroupCardProps) {
  return (
    <Card className="gap-8 px-12 py-24">
      <CardHeader
        title={title}
        action={
          <span className="shrink-0 text-label text-text-secondary">
            {formatFocusMinutes(focusMinutes)}
          </span>
        }
        className="px-20"
      />
      <ul className="flex flex-col gap-8">{children}</ul>
    </Card>
  );
}
