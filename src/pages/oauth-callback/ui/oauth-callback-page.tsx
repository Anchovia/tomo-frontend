import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';

import {
  type OAuthProvider,
  peekOAuthRequest,
  type SocialLoginFailure,
  useSocialLoginCallback,
  useWithdrawalCallback,
  type WithdrawalFailure,
} from '@/features/social-login';
import { useAuthSession } from '@/shared/api';
import { toast } from '@/shared/ui';

export type OAuthCallbackPageProps = {
  provider: OAuthProvider;
};

const PROVIDER_LABEL = { kakao: '카카오', google: 'Google' } as const;

// 로그인 화면에서 토스트로 보여 줄 문구. 사용자가 직접 취소했으면 안내하지 않는다.
function getFailureNotice(provider: OAuthProvider, failure: SocialLoginFailure) {
  if (failure === 'CANCELLED') return null;
  if (failure === 'SOCIAL_LOGIN_FORBIDDEN') return '이용이 제한된 계정이라 로그인할 수 없어요';
  return `${PROVIDER_LABEL[provider]} 로그인을 마치지 못했어요. 다시 시도해 주세요`;
}

// 탈퇴되지 않았을 때 설정 화면에서 보여 줄 문구. 취소해도 탈퇴되지 않았다는 걸 알려 준다.
function getWithdrawalFailureNotice(failure: Exclude<WithdrawalFailure, 'NOT_AUTHENTICATED'>) {
  if (failure === 'CANCELLED') return '본인 확인을 취소해서 탈퇴하지 않았어요';
  if (failure === 'ACCOUNT_DELETION_FORBIDDEN') {
    return '본인 확인에 실패해 탈퇴하지 못했어요. 지금 로그인한 계정을 골라 주세요';
  }
  return '탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요';
}

function CallbackStatus({ message }: { message: string }) {
  return (
    <div className="flex flex-1 items-center justify-center px-20 pt-64 pb-[96px]">
      <div role="status" className="flex flex-col items-center gap-16">
        <span
          aria-hidden
          className="size-40 rounded-full border-4 border-bg-well border-t-accent-tomato motion-safe:animate-spin"
        />
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-body-bold text-text-primary">{message}</p>
          <p className="text-label text-text-secondary">잠시만 기다려 주세요</p>
        </div>
      </div>
    </div>
  );
}

type LoginCallbackProps = OAuthCallbackPageProps & { backTo: string | undefined };

function LoginCallback({ provider, backTo }: LoginCallbackProps) {
  const { outcome, failure } = useSocialLoginCallback(provider);

  if (outcome === 'SIGNUP_REQUIRED') return <Navigate to="/signup" replace />;
  if (failure) {
    const notice = getFailureNotice(provider, failure);
    return <Navigate to="/login" replace state={{ notice, backTo }} />;
  }
  return <CallbackStatus message="로그인하는 중이에요" />;
}

// 로그인 콜백은 로그인 전에만 처리한다. 이미 로그인했으면(로그인 성공 포함) 보던 주소나 홈으로 보낸다.
function GuestLoginCallback({ provider, backTo }: LoginCallbackProps) {
  const status = useAuthSession((state) => state.status);
  if (status === 'restoring') return <CallbackStatus message="로그인하는 중이에요" />;
  if (status === 'authenticated') return <Navigate to={backTo ?? '/'} replace />;
  return <LoginCallback provider={provider} backTo={backTo} />;
}

function WithdrawalCallback({ provider }: OAuthCallbackPageProps) {
  const { isWithdrawn, failure } = useWithdrawalCallback(provider);
  const stayedSignedIn = failure !== null && failure !== 'NOT_AUTHENTICATED';

  useEffect(() => {
    if (!stayedSignedIn) return;
    toast(getWithdrawalFailureNotice(failure), { icon: 'info', id: 'withdrawal-failure' });
  }, [stayedSignedIn, failure]);

  if (isWithdrawn) {
    return <Navigate to="/login" replace state={{ notice: '탈퇴가 완료됐어요' }} />;
  }
  if (failure === 'NOT_AUTHENTICATED') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ notice: '로그인이 풀려서 탈퇴하지 못했어요. 다시 로그인해 주세요' }}
      />
    );
  }
  if (stayedSignedIn) return <Navigate to="/settings/profile" replace />;
  return <CallbackStatus message="탈퇴하는 중이에요" />;
}

export function OAuthCallbackPage({ provider }: OAuthCallbackPageProps) {
  const [searchParams] = useSearchParams();
  // 처리하면 저장된 요청이 지워지므로, 무엇으로 시작한 콜백인지는 처음 열 때 한 번만 본다.
  const [request] = useState(() => peekOAuthRequest(provider, searchParams));

  if (request?.purpose === 'withdrawal') return <WithdrawalCallback provider={provider} />;
  return <GuestLoginCallback provider={provider} backTo={request?.backTo} />;
}
