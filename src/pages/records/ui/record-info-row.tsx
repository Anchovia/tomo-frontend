import type { ReactNode } from 'react';

import { cn } from '@/shared/lib';

type RecordInfoRowProps = {
  label: string;
  className?: string;
  children: ReactNode;
};

export function RecordInfoRow({ label, className, children }: RecordInfoRowProps) {
  return (
    <div className="flex items-center border-t border-border-subtle py-12">
      <dt className="w-[120px] shrink-0 text-label text-text-secondary">{label}</dt>
      <dd className={cn('min-w-0 flex-1 text-body wrap-break-word text-text-primary', className)}>
        {children}
      </dd>
    </div>
  );
}
