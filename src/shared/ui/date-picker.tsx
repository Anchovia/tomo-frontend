import { Popover } from 'radix-ui';
import { type ReactNode, type Ref, useId, useState } from 'react';

import { cn, formatPeriodLabel, parseDateKey, toDateKey } from '../lib';
import { DatePickerCalendar } from './date-picker-calendar';
import { FieldFrame } from './field';
import {
  describedBy,
  errorFocusRing,
  fieldControlVariants,
  type FieldStatus,
  focusRing,
} from './field-control';
import { Icon } from './icon';

export type DatePickerProps = {
  id?: string;
  label?: ReactNode;
  helper?: ReactNode;
  status?: FieldStatus;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  minDate?: Date;
  disabled?: boolean;
  className?: string;
  // React Hook Form Controller 연결용 (오류 시 포커스 이동, touched 처리)
  ref?: Ref<HTMLButtonElement>;
  onBlur?: () => void;
  'aria-describedby'?: string;
};

export function DatePicker({
  id,
  label,
  helper,
  status = 'default',
  placeholder = '날짜 선택',
  value,
  onValueChange,
  minDate,
  disabled,
  className,
  ref,
  onBlur,
  'aria-describedby': ariaDescribedBy,
}: DatePickerProps) {
  const fallbackId = useId();
  const triggerId = id ?? fallbackId;
  const [open, setOpen] = useState(false);
  const selected = parseDateKey(value);

  const popoverId = `${triggerId}-popover`;

  const isInsidePopover = (node: EventTarget | null) =>
    node instanceof Node && Boolean(document.getElementById(popoverId)?.contains(node));

  if (disabled && open) setOpen(false);

  return (
    <FieldFrame
      id={triggerId}
      label={label}
      helper={helper}
      status={status}
      disabled={disabled}
      className={className}
    >
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            ref={ref}
            id={triggerId}
            type="button"
            disabled={disabled}
            onBlur={(event) => {
              if (open || isInsidePopover(event.relatedTarget)) return;
              onBlur?.();
            }}
            aria-invalid={status === 'error' || undefined}
            aria-describedby={describedBy(triggerId, Boolean(helper), ariaDescribedBy)}
            className={cn(
              fieldControlVariants({ status }),
              'cursor-pointer text-left outline-none',
              status === 'error' ? errorFocusRing.visible : focusRing.visible,
              'disabled:cursor-not-allowed disabled:border-transparent disabled:bg-bg-disabled disabled:text-text-disabled',
            )}
          >
            <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-text-muted')}>
              {selected ? formatPeriodLabel(selected, 'day') : placeholder}
            </span>
            <Icon
              name="calendar"
              className={cn('size-20', disabled ? 'text-text-disabled' : 'text-text-secondary')}
            />
          </button>
        </Popover.Trigger>

        <Popover.Portal>
          <Popover.Content
            id={popoverId}
            align="start"
            sideOffset={8}
            aria-label="날짜 선택"
            onOpenAutoFocus={(event) => event.preventDefault()}
            className="z-50 rounded-lg border border-border-subtle bg-bg-card p-16 shadow-popover outline-none"
            onBlur={(event) => {
              const next = event.relatedTarget;
              // 팝업 안에서 이동하거나 트리거로 돌아가는 건 아직 DatePicker 안으로 취급
              if (next instanceof Node && event.currentTarget.contains(next)) return;
              if (next instanceof HTMLElement && next.id === triggerId) return;
              onBlur?.();
            }}
          >
            <DatePickerCalendar
              selected={selected}
              minDate={minDate}
              onSelect={(date) => {
                if (disabled) return;
                onValueChange(toDateKey(date));
                setOpen(false);
              }}
            />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </FieldFrame>
  );
}
