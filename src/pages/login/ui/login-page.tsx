import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { type OAuthProvider, startSocialLogin } from '@/features/social-login';
import { readBackTo } from '@/shared/lib';
import { Logo, toast } from '@/shared/ui';

import { readLoginNotice } from '../model/login-notice';
import { SocialButton } from './social-button';

export function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pendingProvider, setPendingProvider] = useState<OAuthProvider | null>(null);
  const notice = readLoginNotice(location.state);
  const backTo = readBackTo(location.state);

  // 다른 화면이 넘긴 안내(로그인 실패·가입 시간 만료)는 한 번만 보여 주고 지운다.
  // 지우지 않으면 새로고침할 때마다 같은 안내가 다시 뜬다.
  useEffect(() => {
    if (!notice) return;
    toast(notice, { icon: 'info', id: 'login-notice' });
    void navigate(location.pathname, { replace: true, state: backTo ? { backTo } : null });
  }, [notice, backTo, location.pathname, navigate]);

  // 제공자 화면에서 뒤로 가기로 돌아오면 브라우저가 이전 화면을 그대로 복원한다.
  // 그때 버튼이 눌린 채로 남지 않게 되돌린다.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPendingProvider(null);
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  const handleLogin = async (provider: OAuthProvider) => {
    setPendingProvider(provider);
    try {
      await startSocialLogin(provider, backTo);
    } catch {
      setPendingProvider(null);
      toast('로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요', { icon: 'info' });
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-20 pt-64 pb-[96px]">
      <div className="flex w-[520px] max-w-full flex-col items-center gap-40">
        <h1 className="sr-only">로그인</h1>
        <div className="flex flex-col items-center gap-8">
          <Logo className="h-[98px]" />
          <p className="text-heading-3 font-normal text-accent-tomato">
            더 나은 내일을 위한 오늘의 집중
          </p>
        </div>
        <div className="flex w-full flex-col gap-24">
          <SocialButton
            provider="kakao"
            loading={pendingProvider !== null}
            onClick={() => void handleLogin('kakao')}
          />
          <SocialButton
            provider="google"
            loading={pendingProvider !== null}
            onClick={() => void handleLogin('google')}
          />
        </div>
      </div>
    </div>
  );
}
