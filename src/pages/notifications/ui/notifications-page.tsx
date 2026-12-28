import { useNavigate, useSearchParams } from 'react-router';

import {
  formatNotificationTime,
  NotificationItem,
  useLatestUnreadNotification,
  useNotifications,
  useOpenNotification,
  useReadAllNotifications,
} from '@/entities/notification';
import { Banner, Button, Card, EmptyState, Segmented, SegmentedItem, toast } from '@/shared/ui';

import { groupNotifications } from '../model/notification-groups';

type NotificationFilter = 'all' | 'unread';

// 서버가 30일 지난 알림은 빼고 주고 한 번에 최대 100개까지 준다. 더 보기 없이 한 번에 받는다.
const PAGE_SIZE = 100;

function NotificationListSkeleton() {
  return (
    <Card role="status" className="gap-4 px-16 py-32">
      <span className="sr-only">불러오는 중</span>
      <div aria-hidden className="flex flex-col gap-4 motion-safe:animate-pulse">
        <div className="mx-12 mt-8 mb-4 h-[18px] w-32 rounded-sm bg-bg-well" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-start gap-12 p-12">
            <div className="size-[36px] shrink-0 rounded-full bg-bg-well" />
            <div className="flex flex-1 flex-col gap-8 py-2">
              <div className="h-16 w-1/2 rounded-sm bg-bg-well" />
              <div className="h-12 w-64 rounded-sm bg-bg-well" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function NotificationsPage() {
  const navigate = useNavigate();
  // 탭을 주소에 둬서 상세로 갔다가 뒤로 와도 보던 탭이 남는다(기록 화면과 같은 방식).
  const [searchParams, setSearchParams] = useSearchParams();
  const filter: NotificationFilter = searchParams.get('filter') === 'unread' ? 'unread' : 'all';
  const list = useNotifications(
    filter === 'unread' ? { read: false, page: 0, size: PAGE_SIZE } : { page: 0, size: PAGE_SIZE },
  );
  const unread = useLatestUnreadNotification();
  const { readAll, isPending: readingAll } = useReadAllNotifications();
  const openNotification = useOpenNotification();

  const unreadCount = unread.data?.totalElements ?? 0;
  const groups = list.data ? groupNotifications(list.data.notification) : [];
  // 안 읽은 개수를 아직 못 받았거나 실패했으면 받아 둔 목록에 안 읽은 알림이 있는지로 정한다.
  const canReadAll = unread.isSuccess
    ? unreadCount > 0
    : (list.data?.notification.some((item) => !item.read) ?? false);
  const loadError = list.isError && (
    <Banner
      tone="danger"
      action={
        <button
          type="button"
          onClick={() => void list.refetch()}
          disabled={list.isFetching}
          className="shrink-0 cursor-pointer rounded-sm text-label-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:cursor-default disabled:text-text-disabled"
        >
          {list.isFetching ? '불러오는 중' : '다시 시도'}
        </button>
      }
    >
      알림을 불러오지 못했어요.
    </Banner>
  );

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-24 pt-48 pb-[96px]">
      <div className="flex items-center gap-8">
        <h1 className="min-w-0 flex-1 text-heading-1 text-text-primary">알림</h1>
        <Button
          variant="ghost"
          icon="check"
          disabled={!canReadAll || readingAll}
          onClick={() =>
            readAll({
              onError: () =>
                toast('알림을 읽음 처리하지 못했어요. 다시 시도해 주세요', { icon: 'info' }),
            })
          }
        >
          모두 읽음
        </Button>
        <Button icon="settings" onClick={() => void navigate('/settings/notifications')}>
          알림 설정
        </Button>
      </div>

      <Segmented
        aria-label="알림 보기"
        value={filter}
        onValueChange={(value) => setSearchParams(value === 'unread' ? { filter: 'unread' } : {})}
        className="self-start"
      >
        <SegmentedItem value="all">전체</SegmentedItem>
        <SegmentedItem value="unread">안 읽음{unreadCount > 0 && ` ${unreadCount}`}</SegmentedItem>
      </Segmented>

      {list.isPending ? (
        <NotificationListSkeleton />
      ) : !list.data ? (
        loadError
      ) : groups.length === 0 ? (
        <>
          {loadError}
          <Card className="p-0">
            <EmptyState
              icon="bell"
              title={filter === 'unread' ? '안 읽은 알림이 없어요' : '알림이 없어요'}
              description="To-do에 알림 시간을 정하면 여기로 알려드려요."
            />
          </Card>
        </>
      ) : (
        <>
          {loadError}
          <Card className="gap-4 px-16 py-32">
            {groups.map((group) => (
              <section
                key={group.label}
                aria-labelledby={`notification-group-${group.label}`}
                className="flex flex-col gap-4"
              >
                <h2
                  id={`notification-group-${group.label}`}
                  className="px-12 pt-8 pb-4 text-caption-bold text-text-muted"
                >
                  {group.label}
                </h2>
                <ul className="flex flex-col gap-4">
                  {group.notifications.map((item) => (
                    <li key={item.notificationId}>
                      <NotificationItem
                        type={item.type === 'TODO' ? 'todo' : 'system'}
                        state={item.read ? 'read' : 'unread'}
                        message={item.body}
                        time={formatNotificationTime(item.createdAt)}
                        onClick={() => openNotification(item)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}
