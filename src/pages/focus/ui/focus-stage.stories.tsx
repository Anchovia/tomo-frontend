import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent } from 'storybook/test';

import type { ActiveFocusSession } from '@/features/focus-session';

import { FocusStage } from './focus-stage';

const session: ActiveFocusSession = {
  sessionId: 'session_1',
  status: 'FOCUSING',
  focusMinutes: 25,
  breakMinutes: 5,
  repeatCount: 4,
  currentCycle: 1,
  totalCycles: 4,
  remainingCycles: 4,
  phaseRemainingSeconds: 18 * 60 + 42,
  phaseEndsAt: '2026-12-16T10:18:42Z',
  startedAt: '2026-12-16T09:54:00Z',
  todoId: 1,
  todoTitle: '디자인 컨셉 정리',
  categoryName: '디자인',
};

const meta = {
  title: 'pages/focus/FocusStage',
  component: FocusStage,
  args: {
    session,
    remainingSeconds: 18 * 60 + 42,
    disconnected: false,
    onPause: fn(),
    onResume: fn(),
    onStop: fn(),
    onExtend: fn(),
    onComplete: fn(),
  },
} satisfies Meta<typeof FocusStage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Focusing: Story = {
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText('1 / 4회차')).toBeInTheDocument();
    await expect(canvas.getByText('18:42')).toBeInTheDocument();
    await expect(canvas.getByText('다음: 5분 휴식')).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: '일시정지' }));
    await expect(args.onPause).toHaveBeenCalledTimes(1);
  },
};

export const WithoutTodo: Story = {
  args: { session: { ...session, todoId: null, todoTitle: null, categoryName: null } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('디자인 컨셉 정리')).not.toBeInTheDocument();
  },
};

export const WithoutCategory: Story = {
  args: { session: { ...session, categoryName: null } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('없음')).toBeInTheDocument();
  },
};

export const LastCycle: Story = {
  args: { session: { ...session, currentCycle: 4, remainingCycles: 1 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/다음:/)).not.toBeInTheDocument();
  },
};

export const Paused: Story = {
  args: { session: { ...session, status: 'PAUSED', phaseEndsAt: null } },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '재개' }));
    await expect(args.onResume).toHaveBeenCalledTimes(1);
  },
};

export const Pending: Story = {
  args: { pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '일시정지' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: '집중 종료' })).toBeDisabled();
  },
};

export const PausedPending: Story = {
  args: { ...Paused.args, pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '재개' })).toBeDisabled();
  },
};

export const Resting: Story = {
  args: { session: { ...session, status: 'RESTING' }, remainingSeconds: 4 * 60 + 12 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('휴식 · 다음은 2 / 4회차')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '일시정지' })).toBeDisabled();
  },
};

export const Disconnected: Story = {
  args: { disconnected: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('다시 연결되면 이어서 집중할 수 있어요')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '일시정지' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: '집중 종료' })).toBeDisabled();
  },
};

export const RecoveryExpired: Story = {
  args: { disconnected: true, recoveryExpired: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('다시 연결되면 결과를 확인할 수 있어요')).toBeInTheDocument();
  },
};

export const AwaitingExtension: Story = {
  args: {
    session: {
      ...session,
      status: 'AWAITING_EXTENSION',
      currentCycle: 4,
      remainingCycles: 0,
      phaseRemainingSeconds: 0,
      phaseEndsAt: null,
    },
    remainingSeconds: 0,
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText('4회차를 모두 마쳤어요')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '10분' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(canvas.getByRole('button', { name: '25분' }));
    await userEvent.click(canvas.getByRole('button', { name: '25분 더 집중' }));
    await expect(args.onExtend).toHaveBeenCalledWith(25);
    await userEvent.click(canvas.getByRole('button', { name: '마치고 결과 보기' }));
    await expect(args.onComplete).toHaveBeenCalledTimes(1);
  },
};

export const AwaitingExtensionPending: Story = {
  args: { ...AwaitingExtension.args, pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: '마치고 결과 보기' })).toBeDisabled();
    await expect(canvas.getByRole('button', { name: '10분 더 집중' })).toBeDisabled();
  },
};

export const StopConfirm: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '집중 종료' }));
    await expect(await screen.findByText('집중을 종료할까요?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '계속 집중하기' }));
    await expect(args.onStop).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: '집중 종료' }));
    await userEvent.click(await screen.findByRole('button', { name: '종료하기' }));
    await expect(args.onStop).toHaveBeenCalledTimes(1);
  },
};
