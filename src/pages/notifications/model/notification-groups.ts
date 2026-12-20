import type { Notification } from '@/entities/notification';
import { isSameDay } from '@/shared/lib';

export type NotificationGroup = {
  label: '오늘' | '이전';
  notifications: Notification[];
};

/**
 * 최신순 알림을 기기 날짜 기준 '오늘'과 '이전'으로 나눈다(피그마 IA-046 페이지). 같은 알림은 한 번만 넣고, 빈 묶음은 뺀다.
 */
export function groupNotifications(notifications: Notification[], now = new Date()) {
  const today: Notification[] = [];
  const earlier: Notification[] = [];
  const seen = new Set<number>();
  for (const notification of notifications) {
    // 같은 알림이 응답에 두 번 와도 목록에는 한 번만 보여 준다(#51 완료 조건).
    if (seen.has(notification.notificationId)) continue;
    seen.add(notification.notificationId);
    (isSameDay(new Date(notification.createdAt), now) ? today : earlier).push(notification);
  }
  const groups: NotificationGroup[] = [
    { label: '오늘', notifications: today },
    { label: '이전', notifications: earlier },
  ];
  return groups.filter((group) => group.notifications.length > 0);
}
