import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib';

const chartBarVariants = cva('shrink-0 rounded-t-xs', {
  variants: {
    state: {
      default: 'bg-chart-bar',
      current: 'bg-chart-bar-current',
      // 기록이 없는 날도 자리가 보이도록 4px 막대로 둔다.
      empty: 'h-4 rounded-b-[2px] bg-bg-well',
    },
  },
  defaultVariants: {
    state: 'default',
  },
});

export type ChartBarProps = Omit<ComponentProps<'div'>, 'children'> &
  VariantProps<typeof chartBarVariants> & {
    // 값/최댓값 × 차트 높이(px). empty에서는 쓰지 않는다.
    height?: number;
  };

export function ChartBar({ state, height, className, style, ...props }: ChartBarProps) {
  return (
    <div
      data-state={state ?? 'default'}
      className={cn(chartBarVariants({ state }), className)}
      style={state === 'empty' ? style : { ...style, height }}
      {...props}
    />
  );
}
