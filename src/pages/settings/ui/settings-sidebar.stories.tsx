import { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { SettingsSection, SettingsSidebar } from './settings-sidebar';

const meta = {
  title: 'pages/settings/SettingsSidebar',
  component: SettingsSidebar,
  args: {
    section: 'PROFILE',
    onSectionChange: fn(),
    onLogout: fn(),
  },
  argTypes: {
    section: {
      control: 'select',
      options: ['PROFILE', 'NOTIFICATION', 'TERMS', 'PRIVACY'],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[232px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SettingsSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [section, setSection] = useState<SettingsSection>(args.section);

    return (
      <SettingsSidebar
        {...args}
        section={section}
        onSectionChange={(next) => {
          setSection(next);
          args.onSectionChange(next);
        }}
      />
    );
  },
};

export const NotificationSelected: Story = {
  args: { section: 'NOTIFICATION' },
};

export const TermsSelected: Story = {
  args: { section: 'TERMS' },
};

export const PrivacySelected: Story = {
  args: { section: 'PRIVACY' },
};

// 로그아웃은 섹션 이동이 아니라 별도 동작이고, 선택 상태가 되지 않는다.
// 회원 탈퇴는 프로필 카드에서만 들어가므로 사이드바에 없다.
export const AccountActions: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const logout = canvas.getByRole('button', { name: /로그아웃/ });

    await userEvent.click(logout);
    await expect(args.onLogout).toHaveBeenCalledOnce();

    await expect(args.onSectionChange).not.toHaveBeenCalled();
    await expect(logout).not.toHaveAttribute('aria-current');
    await expect(canvas.queryByRole('button', { name: /탈퇴/ })).not.toBeInTheDocument();
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const order = [
      canvas.getByRole('button', { name: /프로필/ }),
      canvas.getByRole('button', { name: /알림/ }),
      canvas.getByRole('button', { name: /이용약관/ }),
      canvas.getByRole('button', { name: /개인정보 처리방침/ }),
      canvas.getByRole('button', { name: /로그아웃/ }),
    ];

    for (const item of order) {
      await userEvent.tab();
      await expect(item).toHaveFocus();
    }

    // 로그아웃에서 Enter
    await userEvent.keyboard('{Enter}');
    await expect(args.onLogout).toHaveBeenCalledOnce();
    await expect(args.onSectionChange).not.toHaveBeenCalled();
  },
};
