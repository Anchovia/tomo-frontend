import type { ReactNode } from 'react';
import { Link, useLinkClickHandler } from 'react-router';

import {
  NotificationPanel,
  NotificationPanelContent,
  type NotificationPanelContentProps,
  NotificationPanelTrigger,
} from '@/entities/notification';
import defaultProfileUrl from '@/shared/assets/default-profile.svg';
import { Avatar, Icon, IconButton, Logo, NavItem } from '@/shared/ui';

import { ProfileMenu, type ProfileMenuProps } from './profile-menu';

export type HeaderMenu = { label: string; href: string; active: boolean };

export type HeaderProps = Omit<ProfileMenuProps, 'trigger'> & {
  homeHref: string;
  menus: HeaderMenu[];
  avatarSrc?: string | null;
  // 내 프로필을 받아 오는 중이면 이름 자리에 스켈레톤을 보여 헤더가 흔들리지 않게 한다.
  profileLoading?: boolean;
  hasUnread: boolean;
  notifications: ReactNode;
  notificationsStatus?: NotificationPanelContentProps['status'];
  onRetryNotifications?: () => void;
  onReadAll: () => void;
  readAllDisabled?: boolean;
  onViewAll: () => void;
};

export function Header({
  homeHref,
  menus,
  avatarSrc,
  profileLoading = false,
  hasUnread,
  notifications,
  notificationsStatus,
  onRetryNotifications,
  onReadAll,
  readAllDisabled,
  onViewAll,
  ...profile
}: HeaderProps) {
  return (
    <header className="h-64 border-b border-border-subtle bg-bg-page px-32 select-none">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-8 focus:left-8 focus:z-50 focus:rounded-md focus:bg-bg-card focus:px-16 focus:py-8 focus:text-label-bold"
      >
        본문 바로가기
      </a>
      <div className="mx-auto flex h-full max-w-content items-center gap-48">
        <Link to={homeHref} aria-label="홈" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="주 메뉴" className="flex flex-1 gap-4">
          {menus.map((menu) => (
            <HeaderNavItem key={menu.href} menu={menu} />
          ))}
        </nav>
        <div className="flex items-center gap-12">
          <NotificationPanel>
            <NotificationPanelTrigger asChild>
              <IconButton icon="bell" dot={hasUnread} aria-label="알림" />
            </NotificationPanelTrigger>
            <NotificationPanelContent
              className="w-[400px]"
              status={notificationsStatus}
              onRetry={onRetryNotifications}
              onReadAll={onReadAll}
              readAllDisabled={readAllDisabled}
              onViewAll={onViewAll}
            >
              {notifications}
            </NotificationPanelContent>
          </NotificationPanel>
          <span aria-hidden className="h-20 w-px bg-border-subtle" />
          <ProfileMenu
            {...profile}
            trigger={
              <button
                type="button"
                className="flex cursor-pointer items-center gap-8 rounded-full py-4 pr-8 pl-4 hover:bg-bg-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
              >
                {profileLoading ? (
                  <>
                    <span aria-hidden className="size-32 rounded-full bg-bg-well" />
                    <span aria-hidden className="h-12 w-40 rounded-full bg-bg-well" />
                    <span className="sr-only">프로필 불러오는 중</span>
                  </>
                ) : (
                  <>
                    <Avatar
                      size="sm"
                      name={profile.nickname}
                      src={avatarSrc ?? defaultProfileUrl}
                    />
                    <span className="text-label-bold text-text-primary">{profile.nickname}</span>
                  </>
                )}
                <Icon name="chevron-down" className="size-16 text-text-secondary" />
              </button>
            }
          />
        </div>
      </div>
    </header>
  );
}

// 메뉴 이동은 새로고침 없이 라우터로 처리한다. 새 탭 열기 같은 기본 동작은 그대로 둔다.
function HeaderNavItem({ menu }: { menu: HeaderMenu }) {
  const handleClick = useLinkClickHandler(menu.href);
  return (
    <NavItem href={menu.href} active={menu.active} onClick={handleClick}>
      {menu.label}
    </NavItem>
  );
}
