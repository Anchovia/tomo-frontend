import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode, useEffect, useState } from 'react';

import { AlertToaster, dismissAlertToasts } from '@/entities/notification';
import { clearLostFocusSession } from '@/features/focus-session';
import { useAuthSession } from '@/shared/api';
import { toast, Toaster } from '@/shared/ui';

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  // 로그인·로그아웃·계정 전환으로 세션이 바뀌면 이전 사용자의 데이터를 모두 비운다.
  // 재발급은 세션 번호를 바꾸지 않으므로 캐시가 유지된다.
  useEffect(
    () =>
      useAuthSession.subscribe((state, previous) => {
        if (state.sessionId === previous.sessionId) return;
        queryClient.getMutationCache().clear();
        clearLostFocusSession();
        dismissAlertToasts();
        // 로그아웃이면 지우기만 한다. 이 시점엔 화면이 아직 로그인 상태로 그려져 있어서
        // 다시 받으면 토큰 없는 요청이 나간다.
        if (state.status !== 'authenticated') {
          queryClient.removeQueries();
          return;
        }
        // 계정 전환이면 clear()만으로는 떠 있는 쿼리를 다시 부르지 않아 빈 화면으로 남으므로,
        // resetQueries로 비우고 새 세션으로 다시 받는다.
        void queryClient.resetQueries();
      }),
    [queryClient],
  );

  useEffect(
    () =>
      useAuthSession.subscribe((state, previous) => {
        if (state.isPersisted || !previous.isPersisted) return;
        toast('로그인 정보를 저장하지 못했어요. 새로고침하거나 시간이 지나면 로그인이 풀려요', {
          icon: 'info',
          id: 'session-not-persisted',
          duration: 5000,
        });
      }),
    [],
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
      <AlertToaster />
    </QueryClientProvider>
  );
}
