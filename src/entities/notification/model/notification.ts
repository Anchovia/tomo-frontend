export type NotificationType = 'TODO' | 'SYSTEM';

/** GET /notifications 응답의 알림 한 건. 시스템 알림은 todoId가 null이다. createdAt은 UTC ISO 8601이다. */
export type Notification = {
  notificationId: number;
  type: NotificationType;
  title: string;
  body: string;
  todoId: number | null;
  read: boolean;
  createdAt: string;
};

/**
 * GET /notifications 응답. 만료(30일)된 알림은 서버가 빼고 준다.
 * suppressTodoNotification은 진행 중인 집중 세션이 있어 To-do 알림을 바로 띄우면 안 될 때 true다.
 */
export type NotificationListPage = {
  notification: Notification[];
  page: number;
  size: number;
  totalElements: number;
  suppressTodoNotification: boolean;
};

export type NotificationListParams = {
  type?: NotificationType;
  read?: boolean;
  page?: number;
  size?: number;
};
