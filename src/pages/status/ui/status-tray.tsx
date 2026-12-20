import type { ReactNode } from 'react';

import { StatusBlock, type StatusBlockProps } from '@/shared/ui';

export type StatusTrayProps = Pick<StatusBlockProps, 'code' | 'title' | 'description'> & {
  actions?: ReactNode;
};

export function StatusTray({ actions, ...status }: StatusTrayProps) {
  return (
    <div className="mx-auto flex w-full max-w-content flex-1 flex-col justify-center py-48">
      <div className="flex flex-col items-center gap-24 rounded-3xl bg-bg-soft px-48 py-64">
        <StatusBlock className="w-[560px]" {...status} />
        {actions && <div className="flex gap-12">{actions}</div>}
      </div>
    </div>
  );
}
