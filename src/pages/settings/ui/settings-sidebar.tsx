import { SideNav, SideNavGroup, SideNavItem, SideNavSeparator } from '@/shared/ui';

export type SettingsSection = 'PROFILE' | 'NOTIFICATION' | 'TERMS' | 'PRIVACY';

export type SettingsSidebarProps = {
  section: SettingsSection;
  onSectionChange: (section: SettingsSection) => void;
  onLogout: () => void;
  className?: string;
};

const ACCOUNT_ITEMS = [
  { section: 'PROFILE', label: '프로필', icon: 'edit' },
  { section: 'NOTIFICATION', label: '알림', icon: 'bell' },
] as const;

const POLICY_ITEMS = [
  { section: 'TERMS', label: '이용약관', icon: 'list' },
  { section: 'PRIVACY', label: '개인정보 처리방침', icon: 'info' },
] as const;

export function SettingsSidebar({
  section,
  onSectionChange,
  onLogout,
  className,
}: SettingsSidebarProps) {
  return (
    <SideNav aria-label="설정" className={className}>
      <SideNavGroup>
        {ACCOUNT_ITEMS.map((item) => (
          <SideNavItem
            key={item.section}
            icon={item.icon}
            label={item.label}
            active={section === item.section}
            onClick={() => onSectionChange(item.section)}
          />
        ))}
      </SideNavGroup>

      <SideNavSeparator />

      <SideNavGroup>
        {POLICY_ITEMS.map((item) => (
          <SideNavItem
            key={item.section}
            icon={item.icon}
            label={item.label}
            active={section === item.section}
            onClick={() => onSectionChange(item.section)}
          />
        ))}
      </SideNavGroup>

      <SideNavSeparator />

      <SideNavGroup>
        <SideNavItem icon="log-out" label="로그아웃" onClick={onLogout} />
      </SideNavGroup>
    </SideNav>
  );
}
