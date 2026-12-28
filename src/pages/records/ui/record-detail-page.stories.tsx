import type { Meta, StoryObj } from '@storybook/react-vite';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, screen, userEvent } from 'storybook/test';

import { type FocusSessionDetail, focusSessionQueryKeys } from '@/entities/record';
import type { FocusReflection } from '@/features/reflection';
import { apiClient, ApiError, type ApiErrorCode, useAuthSession } from '@/shared/api';

import { RecordDetailPage } from './record-detail-page';

const session: FocusSessionDetail = {
  sessionId: 's1',
  status: 'COMPLETED',
  focusMinutes: 25,
  breakMinutes: 5,
  repeatCount: 4,
  currentCount: 4,
  totalFocusMinutes: 100,
  totalPausedMinutes: 10,
  totalBreakMinutes: 15,
  todoTitle: '자료구조 2장 학습',
  recordId: null,
  startedAt: '2026-12-28T01:00:00Z',
  endedAt: '2026-12-28T03:05:00Z',
  todoId: 1,
};

const reflection: FocusReflection = {
  sessionId: 's1',
  focusScore: 2,
  distractions: [],
  otherDistraction: null,
  note: '예전 회고',
};

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, retryDelay: 0 } },
});

const router = createMemoryRouter(
  [{ path: '/records/:sessionId', element: <RecordDetailPage /> }],
  {
    initialEntries: ['/records/s1'],
  },
);

const failWith = (status: number, code: ApiErrorCode) => {
  apiClient.defaults.adapter = () =>
    Promise.reject(new ApiError({ status, code, message: '', requestId: '' }));
};

const respondOnlyTo = (method: string, data: unknown) => {
  apiClient.defaults.adapter = (config) =>
    config.method === method
      ? Promise.resolve({ data, status: 200, statusText: '', headers: {}, config })
      : Promise.reject(new Error());
};

const meta = {
  title: 'pages/records/RecordDetailPage',
  component: RecordDetailPage,
  render: () => (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  ),
  beforeEach: () => {
    const { adapter } = apiClient.defaults;
    const auth = useAuthSession.getState();
    useAuthSession.setState({ status: 'authenticated' });
    queryClient.setQueryData(focusSessionQueryKeys.detail(session.sessionId), session);
    return () => {
      apiClient.defaults.adapter = adapter;
      useAuthSession.setState(auth);
      queryClient.clear();
    };
  },
} satisfies Meta<typeof RecordDetailPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const RefetchFailed: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '회고 작성' }));
    await userEvent.type(screen.getByRole('textbox', { name: '한 줄 회고' }), '적던 회고');
    failWith(500, 'INTERNAL_SERVER_ERROR');
    await queryClient.refetchQueries();
    await userEvent.type(screen.getByRole('textbox', { name: '한 줄 회고' }), ' 이어 쓰기');
    await expect(screen.getByRole('textbox', { name: '한 줄 회고' })).toHaveValue(
      '적던 회고 이어 쓰기',
    );
  },
};

export const RefetchNotFound: Story = {
  play: async ({ canvas }) => {
    failWith(404, 'FOCUS_SESSION_NOT_FOUND');
    await queryClient.refetchQueries();
    await expect(await canvas.findByText('집중 기록을 찾을 수 없어요')).toBeInTheDocument();
  },
};

export const RefetchFailedAfterCreate: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '회고 작성' }));
    await userEvent.click(screen.getByRole('radio', { name: '4' }));
    respondOnlyTo('post', { recordId: 1 });
    await userEvent.click(screen.getByRole('button', { name: '저장' }));
    await expect(await canvas.findByText('회고를 불러오지 못했어요.')).toBeInTheDocument();
  },
};

export const RefetchFailedAfterUpdate: Story = {
  beforeEach: () => {
    queryClient.setQueryData(focusSessionQueryKeys.detail(session.sessionId), {
      ...session,
      recordId: 1,
    });
    respondOnlyTo('get', reflection);
  },
  play: async ({ canvas }) => {
    await userEvent.click(await canvas.findByRole('button', { name: '수정' }));
    await userEvent.clear(screen.getByRole('textbox', { name: '한 줄 회고' }));
    await userEvent.type(screen.getByRole('textbox', { name: '한 줄 회고' }), '고친 회고');
    respondOnlyTo('patch', null);
    await userEvent.click(screen.getByRole('button', { name: '저장' }));
    await expect(await canvas.findByText('고친 회고')).toBeInTheDocument();
  },
};

export const LoadFailed: Story = {
  beforeEach: () => {
    queryClient.clear();
    failWith(500, 'INTERNAL_SERVER_ERROR');
  },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('집중 기록을 불러오지 못했어요')).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: '다시 시도' })).toBeInTheDocument();
  },
};
