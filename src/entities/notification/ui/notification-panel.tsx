import { Popover as PopoverPrimitive } from 'radix-ui';
import { Children, type ComponentProps, useId } from 'react';

import { cn } from '@/shared/lib';
import { Button, Icon } from '@/shared/ui';

export const NotificationPanel = PopoverPrimitive.Root;
export const NotificationPanelTrigger = PopoverPrimitive.Trigger;
// 알림을 눌러 다른 화면으로 옮겨 갈 때 패널을 닫는다.
export const NotificationPanelClose = PopoverPrimitive.Close;

export type NotificationPanelContentProps = ComponentProps<typeof PopoverPrimitive.Content> & {
  /** 알림 목록을 처음 받는 중이면 loading, 받지 못했으면 error. 받은 뒤에는 ready다. */
  status?: 'loading' | 'error' | 'ready';
  /** error 상태의 다시 시도 버튼. 다시 받는 동안은 loading으로 바뀐다. */
  onRetry?: () => void;
  onReadAll: () => void;
  readAllDisabled?: boolean;
  onViewAll: () => void;
};

// 닫힐 때 포커스는 Radix Popover가 트리거(알림 버튼)로 되돌린다.
export function NotificationPanelContent({
  status = 'ready',
  onRetry,
  onReadAll,
  readAllDisabled = false,
  onViewAll,
  align = 'end',
  sideOffset = 8,
  className,
  children,
  ...props
}: NotificationPanelContentProps) {
  const empty = status === 'ready' && Children.toArray(children).length === 0;
  const showReadAll = status === 'ready' && !empty;
  const titleId = useId();

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        aria-labelledby={titleId}
        className={cn(
          'z-50 flex max-h-(--radix-popover-content-available-height) flex-col gap-4 overflow-y-auto rounded-lg border border-border-subtle bg-bg-card p-8 shadow-popover outline-none',
          className,
        )}
        {...props}
      >
        <div className="flex items-center p-8">
          <h2 id={titleId} className="flex-1 text-heading-3 text-text-primary">
            알림
          </h2>
          {showReadAll && (
            <button
              type="button"
              onClick={readAllDisabled ? undefined : onReadAll}
              aria-disabled={readAllDisabled}
              className="cursor-pointer text-label-bold text-accent-tomato focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus aria-disabled:cursor-default aria-disabled:text-text-disabled"
            >
              모두 읽음
            </button>
          )}
        </div>
        {status === 'loading' ? (
          <div role="status" aria-label="알림을 불러오는 중" className="flex flex-col">
            <div aria-hidden className="flex flex-col motion-safe:animate-pulse">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-12 p-12">
                  <div className="size-[36px] shrink-0 rounded-full bg-bg-well" />
                  <div className="flex flex-1 flex-col gap-8">
                    <div className="h-12 w-[220px] rounded-full bg-bg-well" />
                    <div className="h-[10px] w-[56px] rounded-full bg-bg-well" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : status === 'error' ? (
          <div className="flex flex-col items-center gap-8 px-16 py-32 text-center">
            <span className="flex size-48 items-center justify-center rounded-full bg-bg-well text-text-secondary">
              <Icon name="info" className="size-[22px]" />
            </span>
            <p className="text-body-bold text-text-primary">알림을 불러오지 못했어요</p>
            <p className="text-caption text-text-secondary">잠시 후 다시 시도해 주세요.</p>
            <Button icon="refresh" onClick={onRetry}>
              다시 시도
            </Button>
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center gap-8 px-16 py-32 text-center">
            <span className="flex size-48 items-center justify-center rounded-full bg-bg-well text-text-secondary">
              <Icon name="bell" className="size-[22px]" />
            </span>
            <p className="text-body-bold text-text-primary">새 알림이 없어요</p>
            <p className="text-caption text-text-secondary">
              To-do에 알림 시간을 정하면 여기로 알려드려요.
            </p>
          </div>
        ) : (
          children
        )}
        <div className="h-px bg-border-subtle" />
        <button
          type="button"
          onClick={onViewAll}
          className="cursor-pointer p-8 text-label-bold text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
        >
          모두 보기
        </button>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
