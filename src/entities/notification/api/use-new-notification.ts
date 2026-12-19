import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import type { Notification } from '../model/notification';
import { notificationQueryKeys, useLatestUnreadNotification } from './notification-query';

type NewNotificationContext = {
  /** 진행 중인 집중 세션이 있어 To-do 알림을 바로 띄우면 안 되는지. 서버가 알려 준다. */
  focusing: boolean;
};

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
    onArriveRef.current(latest, { focusing: data.suppressTodoNotification });
  }, [data, queryClient]);
}
