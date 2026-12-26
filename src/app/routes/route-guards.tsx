import { Navigate, Outlet, useLocation } from 'react-router';

import { HomePage } from '@/pages/home';
import { LandingPage } from '@/pages/landing';
import { getSignupToken, useAuthSession } from '@/shared/api';
import { type BackToState, readBackTo } from '@/shared/lib';

// 앱을 열 때 저장된 RT로 로그인을 되살리는 동안에는 판단하지 않는다.
// 이때 이동시키면 로그인 사용자가 잠깐 로그인 화면으로 튕긴다.
function RouteLoading() {
  return (
    <div role="status" className="flex-1">
      <span className="sr-only">불러오는 중</span>
    </div>
  );
}

/** 로그인해야 들어갈 수 있는 화면. 비로그인이면 로그인 화면으로 보내고, 로그인하면 보던 주소로 돌아온다. */
export function RequireAuth() {
  const status = useAuthSession((state) => state.status);
  const { pathname, search } = useLocation();
  if (status === 'restoring') return <RouteLoading />;
  if (status === 'guest') {
    const state: BackToState = { backTo: `${pathname}${search}` };
    return <Navigate to="/login" replace state={state} />;
  }
  return <Outlet />;
}

/** 로그인 전에만 쓰는 화면. 이미 로그인했으면 보던 주소나 홈으로 보낸다. */
export function GuestOnly() {
  const status = useAuthSession((state) => state.status);
  const { state } = useLocation();
  if (status === 'restoring') return <RouteLoading />;
  if (status === 'authenticated') return <Navigate to={readBackTo(state) ?? '/'} replace />;
  return <Outlet />;
}

/** 가입 중인 화면(최초 프로필 등록). 유효한 가입 토큰이 있어야 들어갈 수 있다. */
export function SignupOnly() {
  const status = useAuthSession((state) => state.status);
  if (status === 'restoring') return <RouteLoading />;
  if (status === 'authenticated') return <Navigate to="/" replace />;
  if (!getSignupToken()) return <Navigate to="/login" replace />;
  return <Outlet />;
}

/** "/"는 로그인 여부에 따라 홈 또는 랜딩을 보여 준다. */
export function HomeOrLanding() {
  const status = useAuthSession((state) => state.status);
  if (status === 'restoring') return <RouteLoading />;
  return status === 'authenticated' ? <HomePage /> : <LandingPage />;
}
