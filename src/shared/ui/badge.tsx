import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';

import { cn } from '../lib/cn';

const badgeVariants = cva(
  'inline-flex shrink-0 items-center rounded-sm px-8 py-2 text-caption-bold',
  {
    variants: {
      tone: {
        neutral: 'bg-bg-well text-text-secondary',
        tomato: 'bg-accent-tomato-soft text-accent-tomato',
        success: 'bg-bg-success text-text-success',
        warning: 'bg-bg-warning text-text-warning',
      },
      wrap: {
        false: 'whitespace-nowrap',
        true: 'max-w-full wrap-anywhere whitespace-normal',
      },
    },
    defaultVariants: {
      tone: 'neutral',
      wrap: false,
    },
  },
);

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>;

export function Badge({ tone, wrap, className, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, wrap }), className)} {...props} />;
}
