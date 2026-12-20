import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { onForegroundPush } from '@/shared/lib';

import type { Notification } from '../model/notification';
import { notificationQueryKeys, useLatestUnreadNotification } from './notification-query';

type NewNotificationContext = {
  /** 진행 중인 집중 세션이 있어 To-do 알림을 바로 띄우면 안 되는지. 서버가 알려 준다. */
  focusing: boolean;
};

// 여러 탭이 같은 알림을 각자 받아도 알림창은 한 탭에서만 띄우도록, 마지막으로 띄운 알림 ID를 탭끼리 나눠 본다.
const LAST_ALERTED_KEY = 'tomo.lastAlertedNotificationId';
// 두 탭이 같은 순간에 확인하면 localStorage만으로는 둘 다 '처음'으로 볼 수 있다.
// 알림마다 Web Lock을 먼저 잡은 탭만 띄우고, 다른 탭에 저장값이 전해질 만큼 잠시 쥐고 있는다.
const CLAIM_HOLD_MS = 5_000;

function readLastAlerted() {
  try {
    return Number(localStorage.getItem(LAST_ALERTED_KEY));
  } catch {
    // 저장소를 못 쓰는 브라우저에서는 탭마다 띄운다. 알림을 놓치는 것보다 낫다.
    return 0;
  }
}

function writeLastAlerted(notificationId: number) {
  try {
    localStorage.setItem(LAST_ALERTED_KEY, String(notificationId));
  } catch {
    // readLastAlerted와 같은 이유로 무시한다.
  }
}

/** 다른 탭이 이미 띄웠거나 지금 띄우는 알림이면 false. 처음 띄우는 탭이면 ID를 남기고 true. */
function claimAlert(notificationId: number) {
  if (readLastAlerted() >= notificationId) return Promise.resolve(false);
  if (!('locks' in navigator)) {
    writeLastAlerted(notificationId);
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    navigator.locks
      .request(`tomo.alert.${notificationId}`, { ifAvailable: true }, (lock) => {
        if (!lock || readLastAlerted() >= notificationId) {
          resolve(false);
          return;
        }
        writeLastAlerted(notificationId);
        resolve(true);
        return new Promise((release) => setTimeout(release, CLAIM_HOLD_MS));
      })
      .catch(() => resolve(true));
  });
}

/**
 * 30초마다 받는 최신 안 읽은 알림이 바뀌면 새 알림으로 보고 onArrive를 부른다.
 * 처음 받은 응답은 기준으로만 삼는다. 로그인 전부터 있던 알림을 새로 온 것처럼 띄우지 않기 위해서다.
 * 알림 ID는 생성 순서로 커지므로, 기준보다 큰 ID만 새 알림이다. 같은 알림을 두 번 띄우지 않는다.
 */
export function useNewNotification(
  onArrive: (notification: Notification, context: NewNotificationContext) => void,
) {
  const queryClient = useQueryClient();
  const { data } = useLatestUnreadNotification();
  const lastSeenId = useRef<number | null>(null);
  const onArriveRef = useRef(onArrive);

  useEffect(() => {
    onArriveRef.current = onArrive;
  });

  // 앱을 보고 있을 때 온 푸시는 30초를 기다리지 않고 바로 다시 확인한다. 알림창은 아래에서 한 번만 띄운다.
  useEffect(
    () =>
      onForegroundPush(() => {
        void queryClient.invalidateQueries({ queryKey: notificationQueryKeys.all });
      }),
    [queryClient],
  );

  useEffect(() => {
    // 로그아웃·계정 전환으로 캐시가 비면 기준도 처음부터 다시 잡는다.
    if (!data) {
      lastSeenId.current = null;
      return;
    }
    const latest = data.notification[0];
    const latestId = latest?.notificationId ?? 0;
    if (lastSeenId.current === null) {
      lastSeenId.current = latestId;
      return;
    }
    if (!latest || latestId <= lastSeenId.current) return;

    lastSeenId.current = latestId;
    // 다른 목록(헤더 최근 알림 등)에도 새 알림이 보이게 다시 받는다.
    void queryClient.invalidateQueries({ queryKey: notificationQueryKeys.all });
    const focusing = data.suppressTodoNotification;
    void claimAlert(latestId).then((claimed) => {
      if (claimed) onArriveRef.current(latest, { focusing });
    });
  }, [data, queryClient]);
}
