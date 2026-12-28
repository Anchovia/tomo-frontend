import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import {
  formatNotificationTime,
  getNotificationPath,
  type Notification,
  NotificationItem,
  NotificationPanelClose,
  notify,
  useLatestUnreadNotification,
  useNewNotification,
  useNotifications,
  useOpenNotification,
  useReadAllNotifications,
} from '@/entities/notification';
import { type SocialProvider, useMyProfile } from '@/entities/user';
import {
  DEFAULT_FOCUS_SETTING,
  useActiveFocusSession,
  useStartFocusSession,
} from '@/features/focus-session';
import { LogoutDialog } from '@/pages/settings';
import { isApiError } from '@/shared/api';
import { toast } from '@/shared/ui';

import { Header, type HeaderMenu } from './header';

const MENUS = [
  { label: '홈', href: '/', paths: ['/'] },
  { label: 'To-do', href: '/todo', paths: ['/todo', '/calendar'] },
  { label: '집중', href: '/focus', paths: ['/focus'] },
  { label: '기록', href: '/records', paths: ['/records'] },
  { label: '통계', href: '/stats', paths: ['/stats'] },
];

// 헤더 알림 패널에는 최신 알림 3개만 보여 준다(피그마 IA-046 패널).
const RECENT_NOTIFICATION_COUNT = 3;

const PROVIDER_LABEL: Record<SocialProvider, string> = { GOOGLE: 'Google', KAKAO: '카카오' };

function isMenuActive(pathname: string, paths: string[]) {
  return paths.some((path) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`),
  );
}

/** 로그인 후 헤더. 내 프로필과 알림 저장소를 Header에 연결한다. */
export function MemberHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: profile, isPending, isError } = useMyProfile();
  const recent = useNotifications({ page: 0, size: RECENT_NOTIFICATION_COUNT });
  const unread = useLatestUnreadNotification();
  const openNotification = useOpenNotification();
  const { readAll, isPending: readingAll } = useReadAllNotifications();
  const startFocusSession = useStartFocusSession();
  const activeFocusSession = useActiveFocusSession();
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (isError) toast('프로필 정보를 불러오지 못했어요', { icon: 'info' });
  }, [isError]);

  // 새 알림 확인(안 읽은 알림 조회)만 실패해도 새 알림을 못 받으니 같이 알린다.
  const notificationsFailed = recent.isError || unread.isError;
  useEffect(() => {
    if (notificationsFailed) toast('알림을 불러오지 못했어요', { icon: 'info' });
  }, [notificationsFailed]);

  // 알림창 버튼은 띄울 때의 함수를 들고 있어 isPending이 갱신되지 않는다. 더블클릭으로 두 번 보내지 않게 ref로 막는다.
  const startingFocus = useRef(false);
  // 알림의 "바로 집중 시작"은 설정 화면을 거치지 않고 집중 시작 화면의 기본값으로 바로 시작한다.
  const startFocus = (notification: Notification) => {
    if (startingFocus.current) return;
    startingFocus.current = true;
    startFocusSession.mutate(
      { ...DEFAULT_FOCUS_SETTING, todoId: notification.todoId },
      {
        onSettled: () => {
          startingFocus.current = false;
        },
        onSuccess: () => void navigate('/focus'),
        onError: (error) =>
          toast(
            isApiError(error) && error.code === 'FOCUS_SESSION_ALREADY_ACTIVE'
              ? '이미 진행 중인 집중이 있어요'
              : isApiError(error) &&
                  ['TODO_NOT_FOUND', 'TODO_ACCESS_FORBIDDEN'].includes(error.code)
                ? 'To-do를 찾을 수 없어요'
                : '집중을 시작하지 못했어요. 다시 시도해 주세요',
            { icon: 'info' },
          ),
      },
    );
  };

  // 서버 값만 믿으면 세션을 막 시작했을 때나 서버가 false로 줄 때 집중 중에도 To-do 알림이 뜬다.
  // 화면이 이미 알고 있는 진행 중 세션도 같이 본다.
  useNewNotification((notification, { focusing }) =>
    notify(notification, {
      focusing: focusing || !!activeFocusSession.data?.session,
      onStart: () => startFocus(notification),
    }),
  );

  const readFailed = () =>
    toast('알림을 읽음 처리하지 못했어요. 다시 시도해 주세요', { icon: 'info' });

  const menus: HeaderMenu[] = MENUS.map(({ label, href, paths }) => ({
    label,
    href,
    active: isMenuActive(pathname, paths),
  }));

  const account = profile
    ? [PROVIDER_LABEL[profile.provider], profile.email].filter(Boolean).join(' · ')
    : '';

  return (
    <>
      <Header
        homeHref="/"
        menus={menus}
        nickname={profile?.nickname ?? ''}
        profileLoading={isPending}
        account={account}
        avatarSrc={profile?.profileImageUrl}
        hasUnread={!!unread.data && unread.data.totalElements > 0}
        // 이미 받은 목록이 있으면 다시 받다 실패해도 그 목록을 보여 준다.
        notificationsStatus={recent.data ? 'ready' : recent.isError ? 'error' : 'loading'}
        onRetryNotifications={() => void recent.refetch()}
        notifications={recent.data?.notification.map((item) => {
          const notificationItem = (
            <NotificationItem
              key={item.notificationId}
              type={item.type === 'TODO' ? 'todo' : 'system'}
              state={item.read ? 'read' : 'unread'}
              message={item.body}
              time={formatNotificationTime(item.createdAt)}
              onClick={() => openNotification(item)}
            />
          );
          // 다른 화면으로 옮겨 가는 알림은 패널을 닫는다.
          return getNotificationPath(item) ? (
            <NotificationPanelClose key={item.notificationId} asChild>
              {notificationItem}
            </NotificationPanelClose>
          ) : (
            notificationItem
          );
        })}
        onReadAll={() => readAll({ onError: readFailed })}
        readAllDisabled={readingAll || (unread.isSuccess && unread.data.totalElements === 0)}
        onViewAll={() => navigate('/notifications')}
        onProfile={() => navigate('/settings/profile')}
        onNotificationSettings={() => navigate('/settings/notifications')}
        onLogout={() => setLogoutOpen(true)}
      />
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </>
  );
}
