import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '../lib/cn';

export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root> & {
  delayDuration?: number;
};

// 차트 막대·잔디 칸처럼 값을 짧게 보여 주는 말풍선. hover와 키보드 focus 모두에서 열린다.
export function Tooltip({ delayDuration = 150, ...props }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root {...props} />
    </TooltipPrimitive.Provider>
  );
}

export const TooltipTrigger = TooltipPrimitive.Trigger;

export type TooltipContentProps = ComponentProps<typeof TooltipPrimitive.Content>;

export function TooltipContent({ sideOffset = 6, className, ...props }: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'z-50 rounded-sm bg-text-primary px-8 py-4 text-caption whitespace-nowrap text-text-on-accent shadow-popover',
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}
