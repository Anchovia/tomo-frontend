import { useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { NotificationListPage, NotificationListParams } from '../model/notification';

// 서버가 FCM의 보조 수단으로 안 읽은 알림을 30초마다 확인하라고 안내한다.
const UNREAD_POLLING_INTERVAL_MS = 30_000;

export const notificationQueryKeys = {
  all: ['notifications'] as const,
  list: (params: NotificationListParams) => ['notifications', 'list', params] as const,
};

async function getNotifications(params: NotificationListParams) {
  const response = await apiClient.get<NotificationListPage>('/notifications', { params });
  return response.data;
}

function useNotificationQuery(
  params: NotificationListParams,
  refetchInterval: number | false = false,
) {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: notificationQueryKeys.list(params),
    queryFn: () => getNotifications(params),
    enabled: authenticated,
    refetchInterval,
    // 4xx는 다시 보내도 결과가 같다.
    retry: (failureCount, error) => !(isApiError(error) && error.status < 500) && failureCount < 3,
  });
}

/** 알림 목록. 생성 시각이 최신인 순서로 온다. */
export function useNotifications(params: NotificationListParams = {}) {
  return useNotificationQuery(params);
}

/**
 * 가장 최근의 안 읽은 알림 1건과 안 읽은 개수(totalElements). 30초마다 다시 받는다.
 * 헤더의 안 읽음 점과 새 알림 감지에 같이 쓴다.
 */
export function useLatestUnreadNotification() {
  return useNotificationQuery({ read: false, page: 0, size: 1 }, UNREAD_POLLING_INTERVAL_MS);
}
