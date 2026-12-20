import type { Notification } from './notification';

/** 알림을 눌렀을 때 옮겨 갈 화면. To-do 알림은 그 To-do 상세로 가고, 시스템 알림은 옮겨 갈 곳이 없다. */
export function getNotificationPath(notification: Notification) {
  if (notification.type !== 'TODO' || notification.todoId === null) return null;
  return `/todo/${notification.todoId}`;
}
