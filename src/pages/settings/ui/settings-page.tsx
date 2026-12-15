import type { SettingsSection } from './settings-sidebar';

export type SettingsPageProps = {
  section: Extract<SettingsSection, 'PROFILE' | 'NOTIFICATION'>;
};

const SECTION_TITLE = { PROFILE: '프로필 설정', NOTIFICATION: '알림 설정' } as const;

export function SettingsPage({ section }: SettingsPageProps) {
  return (
    <div className="mx-auto w-full max-w-content py-48">
      <h1 className="text-heading-2 text-text-primary">{SECTION_TITLE[section]}</h1>
    </div>
  );
}
