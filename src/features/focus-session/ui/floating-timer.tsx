import { Icon } from '@/shared/ui';

import { Dial, type DialProps } from './dial';

export type FloatingTimerProps = {
  state: Exclude<DialProps['state'], 'setting'>;
  remainingSeconds: number;
  currentCycle: number;
  totalCycles: number;
  todoTitle?: string;
  onClick: () => void;
};

export function FloatingTimer({
  state,
  remainingSeconds,
  currentCycle,
  totalCycles,
  todoTitle,
  onClick,
}: FloatingTimerProps) {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');
  const cycle = `${currentCycle} / ${totalCycles}회차`;

  return (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-12 rounded-full bg-bg-soft py-[10px] pr-16 pl-[10px] text-left shadow-raised-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
      onClick={onClick}
    >
      <span aria-hidden className="size-48 shrink-0">
        <span className="block origin-top-left scale-[0.15]">
          <Dial state={state} minutes={remainingSeconds / 60} />
        </span>
      </span>
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-heading-3 text-text-primary">{`${minutes}:${seconds}`}</span>
        <span className="max-w-[440px] truncate text-caption text-text-secondary">
          {todoTitle ? `${cycle} · ${todoTitle}` : cycle}
        </span>
      </span>
      <Icon name="maximize" className="size-[18px] text-text-secondary" />
    </button>
  );
}
