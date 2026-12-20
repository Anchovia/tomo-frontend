import { useState } from 'react';
import { useNavigate } from 'react-router';

import { PolicyDocumentBody, PRIVACY_POLICY_DOCUMENT, TERMS_DOCUMENT } from '@/entities/policy';

import { LogoutDialog } from './logout-dialog';
import { NotificationSettingsSection } from './notification-settings-section';
import { ProfileSection } from './profile-section';
import { type SettingsSection, SettingsSidebar } from './settings-sidebar';
import { WithdrawalSection } from './withdrawal-section';

export type SettingsPageProps = {
  section: SettingsSection | 'WITHDRAWAL';
};

const SECTION_TITLE = {
  PROFILE: '프로필',
  NOTIFICATION: '알림',
  WITHDRAWAL: '회원 탈퇴',
} as const;

const SECTION_PATH: Record<SettingsSection, string> = {
  PROFILE: '/settings/profile',
  NOTIFICATION: '/settings/notifications',
  TERMS: '/settings/terms',
  PRIVACY: '/settings/privacy',
};

function SectionContent({ section }: SettingsPageProps) {
  // 약관 문서는 제목·시행일을 문서 본문이 함께 보여 준다.
  if (section === 'TERMS') return <PolicyDocumentBody document={TERMS_DOCUMENT} />;
  if (section === 'PRIVACY') return <PolicyDocumentBody document={PRIVACY_POLICY_DOCUMENT} />;

  return (
    <div className="flex flex-col gap-24">
      <h1 className="text-heading-1 text-text-primary">{SECTION_TITLE[section]}</h1>
      {section === 'PROFILE' && <ProfileSection />}
      {section === 'NOTIFICATION' && <NotificationSettingsSection />}
      {section === 'WITHDRAWAL' && <WithdrawalSection />}
    </div>
  );
}

export function SettingsPage({ section }: SettingsPageProps) {
  const navigate = useNavigate();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-content items-start gap-32 pt-48 pb-[96px]">
      <SettingsSidebar
        // 회원 탈퇴는 프로필 카드에서 들어가는 화면이라 사이드바에서는 프로필이 선택된다.
        section={section === 'WITHDRAWAL' ? 'PROFILE' : section}
        onSectionChange={(next) => void navigate(SECTION_PATH[next])}
        onLogout={() => setLogoutOpen(true)}
        // 약관처럼 긴 화면을 스크롤해도 다른 설정으로 바로 옮겨 갈 수 있게 붙여 둔다.
        className="sticky top-24 w-[232px] shrink-0"
      />
      <div className="min-w-0 flex-1">
        <SectionContent section={section} />
      </div>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </div>
  );
}
