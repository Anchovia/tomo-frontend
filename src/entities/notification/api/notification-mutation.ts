import {
  type QueryClient,
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { apiClient } from '@/shared/api';

import type { Notification, NotificationListPage } from '../model/notification';
import { notificationQueryKeys } from './notification-query';

type Snapshot = [readonly unknown[], NotificationListPage | undefined][];

type ReadScope = { notificationId: number } | 'all';

/**
 * 읽음 처리를 누르자마자 받아 둔 목록에 반영하고, 되돌릴 수 있게 이전 목록을 돌려준다.
 * 안 읽음 필터(read=false)로 받은 목록에서는 읽은 알림을 빼고 안 읽은 개수도 줄인다.
 * 개수(totalElements)는 받아 둔 행이 아니라 전체 알림 기준이라 범위로 계산한다.
 * 모두 읽음이면 0, 하나면 그 알림이 안 읽은 상태였을 때만 1을 뺀다.
 */
async function markReadInCache(queryClient: QueryClient, scope: ReadScope): Promise<Snapshot> {
  await queryClient.cancelQueries({ queryKey: notificationQueryKeys.all });
  const snapshot = queryClient.getQueriesData<NotificationListPage>({
    queryKey: notificationQueryKeys.all,
  });
  const isTarget = (item: Notification) =>
    scope === 'all' ? !item.read : item.notificationId === scope.notificationId;
  const wasUnread =
    scope !== 'all' &&
    snapshot.some(([, page]) => page?.notification.some((item) => isTarget(item) && !item.read));

  for (const [queryKey, page] of snapshot) {
    if (!page) continue;
    const params = queryKey[2] as { read?: boolean } | undefined;
    if (params?.read === false) {
      queryClient.setQueryData<NotificationListPage>(queryKey, {
        ...page,
        notification: page.notification.filter((item) => !isTarget(item)),
        totalElements: scope === 'all' ? 0 : Math.max(0, page.totalElements - (wasUnread ? 1 : 0)),
      });
    } else {
      queryClient.setQueryData<NotificationListPage>(queryKey, {
        ...page,
        notification: page.notification.map((item) =>
          isTarget(item) ? { ...item, read: true } : item,
        ),
      });
    }
  }
  return snapshot;
}

function restore(queryClient: QueryClient, snapshot: Snapshot | undefined) {
  snapshot?.forEach(([queryKey, page]) => queryClient.setQueryData(queryKey, page));
}

// 성공·실패와 상관없이 끝나면 서버 목록을 다시 받아 맞춘다.
// 409 CONCURRENT_REQUEST_CONFLICT도 서버 안내대로 최신 상태를 다시 받는 것으로 처리된다.
function refetchNotifications(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: notificationQueryKeys.all });
}

export function useReadNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (notificationId: number) => {
      await apiClient.patch(`/notifications/${notificationId}/read`);
    },
    onMutate: (notificationId) => markReadInCache(queryClient, { notificationId }),
    onError: (_error, _notificationId, snapshot) => restore(queryClient, snapshot),
    onSettled: () => refetchNotifications(queryClient),
  });
}

const readAllMutationKey = [...notificationQueryKeys.all, 'read-all'] as const;

export function useReadAllNotifications() {
  const queryClient = useQueryClient();
  const isPending = useIsMutating({ mutationKey: readAllMutationKey }) > 0;
  const { mutate } = useMutation({
    mutationKey: readAllMutationKey,
    mutationFn: async () => {
      await apiClient.patch('/notifications/read-all');
    },
    onMutate: () => markReadInCache(queryClient, 'all'),
    onError: (_error, _variables, snapshot) => restore(queryClient, snapshot),
    onSettled: () => refetchNotifications(queryClient),
  });

  // 버튼이 비활성화되기 전에 연달아 눌러도 한 번만 보내게 처리 중인 요청이 있는지 바로 확인한다
  const readAll = (options?: { onError?: () => void }) => {
    if (queryClient.isMutating({ mutationKey: readAllMutationKey }) > 0) return;
    mutate(undefined, options);
  };

  return { readAll, isPending };
}
