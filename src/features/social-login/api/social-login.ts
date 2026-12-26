import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

import {
  apiClient,
  clearSignupToken,
  isApiError,
  type SessionTokens,
  setSession,
  setSignupToken,
} from '@/shared/api';

import { OAuthCallbackError, type OAuthProvider, readOAuthCallback } from '../model/oauth-request';
import type {
  SocialLoginFailure,
  SocialLoginOutcome,
  SocialLoginResponse,
} from '../model/social-login';

async function postSocialLogin(provider: OAuthProvider, callbackParams: URLSearchParams) {
  const { authorizationCode, codeVerifier, redirectUri } = readOAuthCallback(
    provider,
    'login',
    callbackParams,
  );
  const body =
    provider === 'google'
      ? { authorizationCode, codeVerifier, redirectUri }
      : { authorizationCode, redirectUri };
  const response = await apiClient.post<SocialLoginResponse>(`/auth/${provider}`, body);
  return response.data;
}

/**
 * 콜백을 검사하고 인가 코드를 서버로 보낸 뒤 결과에 맞게 토큰을 저장한다.
 * 가입 대기면 가입 토큰만, 로그인 완료면 AT·RT를 저장한다.
 */
async function completeSocialLogin(
  provider: OAuthProvider,
  callbackParams: URLSearchParams,
): Promise<SocialLoginOutcome> {
  const data = await postSocialLogin(provider, callbackParams);
  if ('signupToken' in data) {
    setSignupToken(data.signupToken, data.signupTokenExpiresIn);
    return 'SIGNUP_REQUIRED';
  }
  // 이전에 가입을 시작했다가 그만둔 가입 토큰이 남아 있으면 지운다.
  clearSignupToken();
  const tokens: SessionTokens = { accessToken: data.accessToken, refreshToken: data.refreshToken };
  await setSession(tokens);
  return 'LOGGED_IN';
}

function toFailure(error: unknown): SocialLoginFailure {
  if (error instanceof OAuthCallbackError) return error.reason;
  if (isApiError(error)) {
    if (error.code === 'OAUTH_AUTHENTICATION_FAILED') return 'OAUTH_AUTHENTICATION_FAILED';
    if (error.code === 'SOCIAL_LOGIN_FORBIDDEN') return 'SOCIAL_LOGIN_FORBIDDEN';
  }
  return 'UNKNOWN';
}

// 콜백 주소별로 보낸 요청을 기억한다. 인가 코드는 한 번만 쓸 수 있으므로 같은 콜백은 다시 보내지 않는다.
const callbackRequests = new Map<string, Promise<SocialLoginOutcome>>();

// key: 이 결과가 어느 콜백의 것인지. 지금 주소와 다르면 아직 처리 중이다.
type CallbackResult = {
  key: string | null;
  outcome: SocialLoginOutcome | null;
  failure: SocialLoginFailure | null;
};

/**
 * OAuth 콜백 화면에서 쓴다. 화면이 열리면 한 번만 로그인 요청을 보낸다.
 * - `outcome`: `LOGGED_IN`이면 화면이 홈으로 보내고, `SIGNUP_REQUIRED`면 화면이 가입으로 보낸다.
 * - `failure`: 실패 이유. 인가 코드는 한 번만 쓸 수 있어 자동으로 다시 보내지 않는다.
 */
export function useSocialLoginCallback(provider: OAuthProvider) {
  const [searchParams] = useSearchParams();
  const callbackKey = `${provider}?${searchParams.toString()}`;
  const [result, setResult] = useState<CallbackResult>({
    key: null,
    outcome: null,
    failure: null,
  });

  useEffect(() => {
    // useMutation은 StrictMode가 effect를 다시 붙일 때 진행 중인 요청의 결과를 놓친다.
    // 그래서 요청을 밖에 두고, 다시 붙은 effect도 같은 요청의 결과를 받게 한다.
    let request = callbackRequests.get(callbackKey);
    if (!request) {
      request = completeSocialLogin(provider, new URLSearchParams(searchParams));
      callbackRequests.set(callbackKey, request);
      // 인가 코드가 주소창·방문 기록에 남지 않게 쿼리를 지운다.
      // 라우터를 거치면 searchParams가 바뀌어 effect가 다시 돌므로 history를 직접 바꾼다.
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }

    let active = true;
    request.then(
      (outcome) => active && setResult({ key: callbackKey, outcome, failure: null }),
      (error: unknown) =>
        active && setResult({ key: callbackKey, outcome: null, failure: toFailure(error) }),
    );
    return () => {
      active = false;
    };
  }, [callbackKey, provider, searchParams]);

  const settled = result.key === callbackKey;
  return {
    outcome: settled ? result.outcome : null,
    failure: settled ? result.failure : null,
    isPending: !settled,
  };
}
