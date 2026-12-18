import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { NotificationItem, useNotificationStore } from '@/entities/notification';
import { type SocialProvider, useMyProfile } from '@/entities/user';
import { LogoutDialog } from '@/pages/settings';
import { toast } from '@/shared/ui';

import { Header, type HeaderMenu } from './header';

const MENUS = [
  { label: '홈', href: '/', paths: ['/'] },
  { label: 'To-do', href: '/todo', paths: ['/todo', '/calendar'] },
  { label: '집중', href: '/focus', paths: ['/focus'] },
  { label: '기록', href: '/records', paths: ['/records'] },
  { label: '통계', href: '/stats', paths: ['/stats'] },
];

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
  const { notifications, markRead, markAllRead } = useNotificationStore();
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    if (isError) toast('프로필 정보를 불러오지 못했어요', { icon: 'info' });
  }, [isError]);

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
        hasUnread={notifications.some((item) => !item.read)}
        notifications={notifications.map((item) => (
          <NotificationItem
            key={item.id}
            type={item.type}
            state={item.read ? 'read' : 'unread'}
            message={item.message}
            time={item.time}
            onClick={() => markRead(item.id)}
          />
        ))}
        onReadAll={markAllRead}
        onViewAll={() => navigate('/notifications')}
        onProfile={() => navigate('/settings/profile')}
        onNotificationSettings={() => navigate('/settings/notifications')}
        onLogout={() => setLogoutOpen(true)}
      />
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </>
  );
}
