import { Navigate } from 'react-router';

import { type SocialLoginFailure, useSocialLoginCallback } from '@/features/social-login';

export type OAuthCallbackPageProps = {
  provider: 'kakao' | 'google';
};

const PROVIDER_LABEL = { kakao: '카카오', google: 'Google' } as const;

// 로그인 화면에서 토스트로 보여 줄 문구. 사용자가 직접 취소했으면 안내하지 않는다.
function getFailureNotice(
  provider: OAuthCallbackPageProps['provider'],
  failure: SocialLoginFailure,
) {
  if (failure === 'CANCELLED') return null;
  if (failure === 'SOCIAL_LOGIN_FORBIDDEN') return '이용이 제한된 계정이라 로그인할 수 없어요';
  return `${PROVIDER_LABEL[provider]} 로그인을 마치지 못했어요. 다시 시도해 주세요`;
}

export function OAuthCallbackPage({ provider }: OAuthCallbackPageProps) {
  const { outcome, failure } = useSocialLoginCallback(provider);

  // LOGGED_IN이면 세션이 저장되면서 GuestOnly 가드가 홈으로 보낸다.
  if (outcome === 'SIGNUP_REQUIRED') return <Navigate to="/signup" replace />;
  if (failure) {
    const notice = getFailureNotice(provider, failure);
    return <Navigate to="/login" replace state={notice ? { notice } : null} />;
  }

  return (
    <div className="flex flex-1 items-center justify-center px-20 pt-64 pb-[96px]">
      <div role="status" className="flex flex-col items-center gap-16">
        <span
          aria-hidden
          className="size-40 rounded-full border-4 border-bg-well border-t-accent-tomato motion-safe:animate-spin"
        />
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-body-bold text-text-primary">로그인하는 중이에요</p>
          <p className="text-label text-text-secondary">잠시만 기다려 주세요</p>
        </div>
      </div>
    </div>
  );
}
