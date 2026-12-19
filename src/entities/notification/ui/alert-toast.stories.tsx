import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';

import { Button } from '@/shared/ui';

import type { Notification } from '../model/notification';
import { alertToast, dismissAlertToasts } from './alert-toast';
import { AlertToaster } from './alert-toaster';
import { notify } from './notify';

const onStart = fn();

const meta = {
  title: 'Entities/Notification/AlertToast',
  component: AlertToaster,
  decorators: [
    (Story) => (
      <div className="h-[320px]">
        <Story />
      </div>
    ),
  ],
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof AlertToaster>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: () => (
    <div className="p-24">
      <AlertToaster />
      <Button onClick={() => alertToast('디자인 컨셉 정리 예정 시간이에요.', { onStart })}>
        일정 알림
      </Button>
    </div>
  ),
};

export const StartsFocus: Story = {
  render: Playground.render,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '일정 알림' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeVisible());
    await userEvent.click(screen.getByRole('button', { name: '바로 집중 시작' }));
    await expect(onStart).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  },
};

const TODO_NOTIFICATION: Notification = {
  notificationId: 1,
  type: 'TODO',
  title: 'To-do 알림',
  body: '디자인 컨셉 정리 예정 시간이에요.',
  todoId: 15,
  read: false,
  createdAt: '2026-12-18T10:30:00Z',
};

const SYSTEM_NOTIFICATION: Notification = {
  notificationId: 2,
  type: 'SYSTEM',
  title: '서비스 점검',
  body: '11월 27일 02:00~04:00 서비스 점검이 있어요.',
  todoId: null,
  read: false,
  createdAt: '2026-12-18T10:30:00Z',
};

export const FocusSession: Story = {
  render: () => (
    <div className="p-24">
      <AlertToaster />
    </div>
  ),
  play: async () => {
    notify(TODO_NOTIFICATION, { focusing: true, onStart });
    notify(SYSTEM_NOTIFICATION, { focusing: true, onStart });

    await expect(await screen.findByRole('alert')).toHaveTextContent('서비스 점검');
    await expect(screen.queryByRole('status')).not.toBeInTheDocument();
  },
};

export const Stacked: Story = {
  render: () => (
    <div className="p-24">
      <AlertToaster />
      <Button
        onClick={() => {
          alertToast('디자인 컨셉 정리 예정 시간이에요.', { onStart });
          alertToast('홈 화면 구성 다듬기 예정 시간이에요.', { onStart });
        }}
      >
        일정 알림 2개
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '일정 알림 2개' }));
    await waitFor(() => expect(screen.getAllByRole('status')).toHaveLength(2));
  },
};

export const DismissOnSessionChange: Story = {
  render: () => (
    <div className="p-24">
      <AlertToaster />
    </div>
  ),
  play: async () => {
    alertToast('디자인 컨셉 정리 예정 시간이에요.', { onStart });
    alertToast('11월 27일 02:00~04:00 서비스 점검이 있어요.', { important: true, onStart });
    await screen.findByRole('alert');

    // 로그아웃·계정 전환 때 AppProviders가 부르는 것과 같다.
    dismissAlertToasts();

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  },
};
