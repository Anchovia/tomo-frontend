import type { Notification } from '../model/notification';
import { alertToast } from './alert-toast';

type NotifyOptions = {
  focusing: boolean;
  onStart: () => void;
};

// 새 알림을 알림창으로 띄운다. 목록은 서버가 기준이라 여기서 따로 쌓지 않는다.
// 집중 세션 중에는 필수 시스템 알림만 띄우고, To-do 알림은 목록에만 남긴다.
export function notify(notification: Notification, { focusing, onStart }: NotifyOptions) {
  if (notification.type === 'SYSTEM') {
    alertToast(notification.body, { important: true });
    return;
  }
  if (focusing) return;
  alertToast(notification.body, { onStart });
}
