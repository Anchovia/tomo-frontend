import { createBrowserRouter, Navigate } from 'react-router';

import { CalendarPage } from '@/pages/calendar';
import { FocusPage } from '@/pages/focus';
import { FocusResultPage } from '@/pages/focus-result';
import { LoginPage } from '@/pages/login';
import { NotificationsPage } from '@/pages/notifications';
import { OAuthCallbackPage } from '@/pages/oauth-callback';
import { PrivacyPage } from '@/pages/privacy';
import { RecordDetailPage, RecordsPage } from '@/pages/records';
import { SettingsPage } from '@/pages/settings';
import { SignupPage } from '@/pages/signup';
import { StatsPage } from '@/pages/stats';
import { ErrorPage, ForbiddenPage, MaintenancePage, NotFoundPage } from '@/pages/status';
import { TermsPage } from '@/pages/terms';
import { TodoDetailView, TodoListView, TodoPage } from '@/pages/todo';

import { RootLayout } from './layout/root-layout';
import { GuestOnly, HomeOrLanding, RequireAuth, SignupOnly } from './routes/route-guards';
import type { RouteHandle } from './routes/route-handle';

// 로그인·가입 과정 화면은 비로그인 헤더에서 로그인 버튼을 숨긴다.
const authFlow: RouteHandle = { authFlow: true };

const maintenance: RouteHandle = { maintenance: true };

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <HomeOrLanding /> },
          {
            element: <GuestOnly />,
            handle: authFlow,
            children: [{ path: 'login', element: <LoginPage /> }],
          },
          // 로그인뿐 아니라 로그인 상태에서 하는 탈퇴 본인 확인도 돌아오므로, 가드는 화면이 직접 판단한다.
          {
            handle: authFlow,
            children: [
              { path: 'auth/kakao/callback', element: <OAuthCallbackPage provider="kakao" /> },
              { path: 'auth/google/callback', element: <OAuthCallbackPage provider="google" /> },
            ],
          },
          {
            element: <SignupOnly />,
            handle: authFlow,
            children: [{ path: 'signup', element: <SignupPage /> }],
          },
          {
            element: <RequireAuth />,
            children: [
              {
                path: 'todo',
                element: <TodoPage />,
                children: [
                  { index: true, element: <TodoListView /> },
                  { path: ':todoId', element: <TodoDetailView /> },
                ],
              },
              {
                path: 'calendar',
                element: <TodoPage />,
                children: [{ index: true, element: <CalendarPage /> }],
              },
              { path: 'focus', element: <FocusPage /> },
              { path: 'focus/:sessionId/result', element: <FocusResultPage /> },
              { path: 'records', element: <RecordsPage /> },
              { path: 'records/:sessionId', element: <RecordDetailPage /> },
              { path: 'stats', element: <StatsPage /> },
              { path: 'notifications', element: <NotificationsPage /> },
              { path: 'settings', element: <Navigate to="/settings/profile" replace /> },
              { path: 'settings/profile', element: <SettingsPage section="PROFILE" /> },
              {
                path: 'settings/notifications',
                element: <SettingsPage section="NOTIFICATION" />,
              },
              { path: 'settings/withdrawal', element: <SettingsPage section="WITHDRAWAL" /> },
              { path: 'settings/terms', element: <SettingsPage section="TERMS" /> },
              { path: 'settings/privacy', element: <SettingsPage section="PRIVACY" /> },
            ],
          },
          { path: 'terms', element: <TermsPage /> },
          { path: 'privacy', element: <PrivacyPage /> },
          { path: 'maintenance', element: <MaintenancePage />, handle: maintenance },
          { path: 'forbidden', element: <ForbiddenPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
