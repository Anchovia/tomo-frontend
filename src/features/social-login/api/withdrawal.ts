import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

import { apiClient, clearSession, isApiError, useAuthSession } from '@/shared/api';

import {
  clearOAuthRequest,
  OAuthCallbackError,
  type OAuthProvider,
  readOAuthCallback,
} from '../model/oauth-request';
import type { WithdrawalFailure } from '../model/withdrawal';

async function withdraw(provider: OAuthProvider, callbackParams: URLSearchParams) {
  const { authorizationCode, codeVerifier, redirectUri } = readOAuthCallback(
    provider,
    'withdrawal',
    callbackParams,
  );
  const body =
    provider === 'google'
      ? { authorizationCode, codeVerifier, redirectUri }
      : { authorizationCode, redirectUri };
  const { sessionId } = useAuthSession.getState();
  try {
    await apiClient.post('/users/me/withdrawal', body);
  } catch (error) {
    // 이미 탈퇴한 계정이면 남은 토큰도 쓸 수 없으므로 성공과 같이 정리한다.
    if (!isApiError(error) || error.code !== 'ACCOUNT_ALREADY_WITHDRAWN') throw error;
  }
  // 서버가 모든 로그인 세션을 지웠으므로 이 기기의 토큰을 지운다. 세션 번호가 바뀌어 쿼리 캐시·알림도 함께 비워진다.
  clearSession(sessionId);
  clearOAuthRequest();
}

function toFailure(error: unknown): WithdrawalFailure {
  if (error instanceof OAuthCallbackError) return error.reason;
  if (isApiError(error) && error.code === 'ACCOUNT_DELETION_FORBIDDEN') {
    return 'ACCOUNT_DELETION_FORBIDDEN';
  }
  return 'UNKNOWN';
}

// 콜백 주소별로 요청 결과(실패 이유, 성공이면 null)를 기억한다.
// 인가 코드는 한 번만 쓸 수 있으므로 같은 콜백은 다시 보내지 않는다.
const callbackRequests = new Map<string, Promise<WithdrawalFailure | null>>();

type CallbackResult = {
  key: string | null;
  failure: WithdrawalFailure | null;
};

/**
 * 탈퇴 본인 확인에서 돌아온 OAuth 콜백 화면에서 쓴다.
 * 로그인 복원이 끝나 AT가 생긴 뒤에 한 번만 탈퇴 요청을 보낸다.
 * - `isWithdrawn`: 탈퇴가 끝나 비로그인 상태가 됐다.
 * - `failure`: 실패 이유. 탈퇴되지 않았고, 다시 하려면 본인 확인부터 새로 한다.
 */
export function useWithdrawalCallback(provider: OAuthProvider) {
  const [searchParams] = useSearchParams();
  const status = useAuthSession((state) => state.status);
  const callbackKey = `${provider}?${searchParams.toString()}`;
  const [result, setResult] = useState<CallbackResult>({ key: null, failure: null });

  useEffect(() => {
    // 소셜 화면에서 돌아오면 페이지가 새로 열려 RT로 로그인을 되살리는 중이다. 이때 보내면 AT 없이 나간다.
    if (status === 'restoring') return;

    let request = callbackRequests.get(callbackKey);
    if (!request) {
      request =
        status === 'authenticated'
          ? withdraw(provider, new URLSearchParams(searchParams)).then(
              () => null,
              // 요청 중에 RT까지 폐기돼 세션이 끝났으면(이미 탈퇴한 토큰 등) 설정 화면으로 돌아갈 수 없다.
              (error: unknown) =>
                useAuthSession.getState().status === 'authenticated'
                  ? toFailure(error)
                  : 'NOT_AUTHENTICATED',
            )
          : Promise.resolve('NOT_AUTHENTICATED');
      callbackRequests.set(callbackKey, request);
      // 인가 코드가 주소창·방문 기록에 남지 않게 쿼리를 지운다.
      window.history.replaceState(window.history.state, '', window.location.pathname);
    }

    let active = true;
    void request.then((failure) => active && setResult({ key: callbackKey, failure }));
    return () => {
      active = false;
    };
    // 탈퇴가 끝나 status가 guest로 바뀌어도 같은 콜백의 요청은 다시 보내지 않는다.
  }, [callbackKey, provider, searchParams, status]);

  const settled = result.key === callbackKey;
  return {
    isWithdrawn: settled && result.failure === null,
    failure: settled ? result.failure : null,
  };
}
