import { toast as sonnerToast } from 'sonner';

import { cn } from '@/shared/lib';
import { Button, Icon, IconButton } from '@/shared/ui';

import { ALERT_TOASTER_ID } from './alert-toaster-id';

// 필수 시스템 알림은 집중을 시작할 To-do가 없어서 "바로 집중 시작" 버튼을 두지 않는다.
export type AlertToastOptions = { important: true } | { important?: false; onStart: () => void };

// To-do 알림 시각에 오른쪽 위에 띄우는 알림창. 버튼을 누를 때까지 남아 있다.
// 정책상 집중 세션 중에는 띄우지 않는다(호출부에서 막는다).
// 필수 알림은 바로 읽히도록 alert, 나머지는 status로 알린다.
// 떠 있는 알림창 id. 로그아웃·계정 전환 때 이전 계정 알림창을 닫는 데 쓴다.
// 닫을 때까지 남아 있어서(duration: Infinity) 그대로 두면 다른 계정에서 이전 계정 To-do로 집중을 시작할 수 있다.
const openAlertToastIds = new Set<string | number>();

/** 떠 있는 알림창을 모두 닫는다. 기본 Toaster의 안내 토스트는 건드리지 않는다. */
export function dismissAlertToasts() {
  openAlertToastIds.forEach((id) => sonnerToast.dismiss(id));
  openAlertToastIds.clear();
}

export function alertToast(message: string, options: AlertToastOptions) {
  // 최신 1개만 보여도 가려진 알림창은 남아 Tab으로 버튼에 갈 수 있으니 이전 것은 닫는다.
  dismissAlertToasts();
  const important = options.important === true;
  const id = sonnerToast.custom(
    (id) => (
      <div
        role={important ? 'alert' : 'status'}
        className="flex w-full flex-col gap-16 rounded-lg border border-border-subtle bg-bg-card p-20 font-sans shadow-popover"
      >
        <div className="flex items-start gap-12">
          <span
            className={cn(
              'flex size-40 shrink-0 items-center justify-center rounded-full',
              important
                ? 'bg-bg-well text-text-secondary'
                : 'bg-accent-tomato-soft text-accent-tomato',
            )}
          >
            <Icon name={important ? 'info' : 'bell'} className="size-20" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p
              className={cn(
                'text-caption-bold',
                important ? 'text-text-secondary' : 'text-accent-tomato',
              )}
            >
              {important ? '서비스 알림 · 지금' : '일정 알림 · 지금'}
            </p>
            <p className="text-body-bold text-text-primary">{message}</p>
          </div>
          <IconButton icon="close" aria-label="닫기" onClick={() => sonnerToast.dismiss(id)} />
        </div>
        <div className="flex justify-end gap-8">
          <Button variant="ghost" onClick={() => sonnerToast.dismiss(id)}>
            나중에
          </Button>
          {!options.important && (
            <Button
              variant="primary"
              icon="play"
              onClick={() => {
                options.onStart();
                sonnerToast.dismiss(id);
              }}
            >
              바로 집중 시작
            </Button>
          )}
        </div>
      </div>
    ),
    {
      toasterId: ALERT_TOASTER_ID,
      duration: Infinity,
      onDismiss: (toast) => openAlertToastIds.delete(toast.id),
    },
  );
  openAlertToastIds.add(id);
  return id;
}
