import type { ReactNode } from 'react';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  MenuItem,
  MenuSeparator,
} from '@/shared/ui';

const ITEM_CLASS = 'gap-12 rounded-md';

export type ProfileMenuProps = {
  trigger: ReactNode;
  nickname: string;
  account: string;
  onProfile: () => void;
  onNotificationSettings: () => void;
  onLogout: () => void;
};

export function ProfileMenu({
  trigger,
  nickname,
  account,
  onProfile,
  onNotificationSettings,
  onLogout,
}: ProfileMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[248px]">
        <div className="flex flex-col gap-2 px-12 py-8">
          <span className="text-label-bold text-text-primary">{nickname}</span>
          <span className="text-caption text-text-muted">{account}</span>
        </div>
        <MenuSeparator />
        <MenuItem icon="edit" className={ITEM_CLASS} onSelect={onProfile}>
          프로필 설정
        </MenuItem>
        <MenuItem icon="bell" className={ITEM_CLASS} onSelect={onNotificationSettings}>
          알림 설정
        </MenuItem>
        <MenuItem icon="log-out" className={ITEM_CLASS} onSelect={onLogout}>
          로그아웃
        </MenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
