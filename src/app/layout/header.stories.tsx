import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { MemoryRouter } from 'react-router';
import { expect, fn, screen, userEvent } from 'storybook/test';

import { NotificationItem } from '@/entities/notification';

import { Header, type HeaderProps } from './header';

const meta = {
  title: 'App/Layout/Header',
  component: Header,
  args: {
    homeHref: '#',
    menus: [
      { label: '홈', href: '#home', active: true },
      { label: 'To-do', href: '#todo', active: false },
    ],
    nickname: '토모',
    account: 'Google · tomo@example.com',
    hasUnread: true,
    notifications: (
      <NotificationItem
        type="todo"
        state="unread"
        message="디자인 컨셉 정리 예정 시간이에요."
        time="25분 전"
      />
    ),
    onReadAll: fn(),
    onViewAll: fn(),
    onProfile: fn(),
    onNotificationSettings: fn(),
    onLogout: fn(),
  },
  argTypes: { notifications: { control: false } },
  parameters: { layout: 'fullscreen' },
  // 로고·메뉴가 라우터 링크라서 라우터 안에서 그린다.
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ProfileLoading: Story = { args: { profileLoading: true } };

export const KeyboardMenus: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: '본문 바로가기' })).toHaveFocus();

    canvas.getByRole('button', { name: '알림' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(await screen.findByRole('dialog')).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: '알림' })).toHaveFocus();

    canvas.getByRole('button', { name: /토모/ }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByRole('menuitem', { name: '로그아웃' }));
    await expect(args.onLogout).toHaveBeenCalledOnce();
  },
};

const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    type: 'todo' as const,
    message: '디자인 컨셉 정리 예정 시간이에요.',
    time: '25분 전',
    read: false,
  },
  {
    id: 2,
    type: 'system' as const,
    message: '11월 27일 02:00~04:00 서비스 점검이 있어요.',
    time: '4시간 전',
    read: false,
  },
];

// 실제 화면은 MemberHeader가 알림 API를 연결한다. 스토리에서는 읽음 상태만 화면 안에서 바꾼다.
function HeaderWithNotifications(args: HeaderProps) {
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
  const markRead = (id: number) =>
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );

  return (
    <Header
      {...args}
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
      onReadAll={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))}
    />
  );
}

export const ReadNotifications: Story = {
  render: (args) => <HeaderWithNotifications {...args} />,
  play: async ({ canvas }) => {
    const bell = canvas.getByRole('button', { name: '알림' });
    await expect(bell.querySelector('span[aria-hidden]')).toBeInTheDocument();

    await userEvent.click(bell);
    const panel = await screen.findByRole('dialog');
    await expect(screen.getAllByText('안 읽음')).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: /디자인 컨셉 정리/ }));
    await expect(screen.getAllByText('안 읽음')).toHaveLength(1);
    await expect(bell.querySelector('span[aria-hidden]')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '모두 읽음' }));
    await expect(screen.queryByText('안 읽음')).not.toBeInTheDocument();
    await expect(bell.querySelector('span[aria-hidden]')).not.toBeInTheDocument();
    await expect(panel.getBoundingClientRect().width).toBe(400);
  },
};
