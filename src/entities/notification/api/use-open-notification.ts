import { useNavigate } from 'react-router';

import { toast } from '@/shared/ui';

import type { Notification } from '../model/notification';
import { getNotificationPath } from '../model/notification-path';
import { useReadNotification } from './notification-mutation';

/**
 * 알림을 눌렀을 때: 안 읽은 알림이면 읽음 처리하고, To-do 알림이면 그 To-do 상세로 옮겨 간다.
 * 읽음 처리는 목록에 먼저 반영되므로 끝날 때까지 기다리지 않고 바로 옮겨 간다.
 * 지워진 To-do면 상세 화면이 'To-do를 찾을 수 없어요'를 보여 준다.
 */
export function useOpenNotification() {
  const navigate = useNavigate();
  const readNotification = useReadNotification();

  return (notification: Notification) => {
    if (!notification.read) {
      readNotification.mutate(notification.notificationId, {
        onError: () => toast('알림을 읽음 처리하지 못했어요. 다시 시도해 주세요', { icon: 'info' }),
      });
    }
    const path = getNotificationPath(notification);
    if (path) void navigate(path);
  };
}
