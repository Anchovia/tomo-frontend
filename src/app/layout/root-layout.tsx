import { useEffect } from 'react';
import { Outlet, useLinkClickHandler, useMatch, useMatches, useNavigate } from 'react-router';

import { clearSignupToken, useAuthSession } from '@/shared/api';
import { Footer } from '@/shared/ui';

import { isAuthFlowHandle, isMaintenanceHandle } from '../routes/route-handle';
import { FocusExpiredDialog } from './focus-expired-dialog';
import { FocusFloatingTimer } from './focus-floating-timer';
import { HeaderGuest } from './header-guest';
import { MemberHeader } from './member-header';

export function RootLayout() {
  const status = useAuthSession((state) => state.status);
  const matches = useMatches();
  const navigate = useNavigate();
  const inAuthFlow = matches.some((match) => isAuthFlowHandle(match.handle));
  const inMaintenance = matches.some((match) => isMaintenanceHandle(match.handle));
  const inSignup = useMatch('/signup') !== null;
  const policyTarget = inSignup ? '_blank' : undefined;
  // 헤더 메뉴처럼 새로고침 없이 이동해야 메모리의 AT가 유지된다.
  const handleTermsClick = useLinkClickHandler('/terms', { target: policyTarget });
  const handlePrivacyClick = useLinkClickHandler('/privacy', { target: policyTarget });

  useEffect(() => {
    if (!inSignup) clearSignupToken();
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      clearSignupToken();
      if (inSignup) void navigate('/login', { replace: true });
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [inSignup, navigate]);

  return (
    <>
      {/* 로그인 상태로 지나는 인증 화면은 탈퇴 본인 확인 콜백뿐이다. 탈퇴 중에는 회원 메뉴를 보이지 않는다. */}
      {status === 'authenticated' && !inAuthFlow && !inMaintenance ? (
        <MemberHeader />
      ) : (
        <HeaderGuest
          homeHref={inSignup ? '/login' : '/'}
          // 로그인 복구 중에는 버튼을 숨겨 로그인 사용자에게 로그인 버튼이 깜빡이지 않게 한다.
          showActions={status === 'guest' && !inAuthFlow && !inMaintenance}
          onLogin={() => navigate('/login')}
          onStart={() => navigate('/login')}
        />
      )}
      <main id="main" className="flex flex-1 flex-col px-32">
        <Outlet />
      </main>
      <Footer
        termsHref="/terms"
        privacyHref="/privacy"
        linkTarget={policyTarget}
        onTermsClick={handleTermsClick}
        onPrivacyClick={handlePrivacyClick}
      />
      {status === 'authenticated' && (
        <>
          <FocusFloatingTimer />
          <FocusExpiredDialog />
        </>
      )}
    </>
  );
}
