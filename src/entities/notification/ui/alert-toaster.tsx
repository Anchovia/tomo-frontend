import type { CSSProperties } from 'react';
import { Toaster as SonnerToaster } from 'sonner';

import { ALERT_TOASTER_ID } from './alert-toaster-id';

// 피그마 알림창 자리: 헤더(64) 바로 아래 24만큼 띄우고, 오른쪽은 본문 끝선에 맞춘다.
// 화면이 본문보다 좁으면 가장자리에서 본문 여백과 같은 32만큼 띄운다.
const ALERT_OFFSET = {
  top: 'calc(var(--tomo-space-64) + var(--tomo-space-24))',
  right: 'max(var(--tomo-space-32), calc((100vw - var(--tomo-size-content)) / 2))',
};
// 600px 이하에서는 sonner가 좌우를 꽉 채우므로 위쪽만 헤더 아래로 맞춘다.
const ALERT_MOBILE_OFFSET = {
  top: ALERT_OFFSET.top,
  right: 'var(--tomo-space-16)',
  left: 'var(--tomo-space-16)',
};

// alertToast가 뜨는 자리. 화면 어딘가에 한 번 있어야 보인다.
// 직접 그리는(custom) 토스트는 sonner가 내용 폭으로 붙이므로 칸을 자리 폭으로 넓힌다.
// 알림이 여러 개 와도 최신 1개만 보여 준다. 나머지는 알림 목록에 남는다.
export function AlertToaster() {
  return (
    <SonnerToaster
      id={ALERT_TOASTER_ID}
      position="top-right"
      visibleToasts={1}
      offset={ALERT_OFFSET}
      mobileOffset={ALERT_MOBILE_OFFSET}
      style={{ '--width': 'min(380px, calc(100vw - 32px))' } as CSSProperties}
      toastOptions={{ className: 'w-full' }}
    />
  );
}
