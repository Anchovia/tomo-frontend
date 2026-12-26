import axios from 'axios';

import { API_BASE_URL } from '@/shared/config';
import { toast } from '@/shared/ui';

import { isApiError, toApiError } from './api-error';
import type { ApiSuccessResponse } from './api-response';
import {
  clearSession,
  getRefreshToken,
  getStoredLoginId,
  replaceSessionTokens,
  useAuthSession,
} from './auth-session';
import { withSessionLock } from './session-lock';

type AuthRefreshResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
  user: { role: 'USER' };
};

// 응답이 멈추면 진행 중인 재발급이 계속 남아 이후 요청이 전부 기다리게 되므로 끊는다.
const REFRESH_TIMEOUT_MS = 10_000;

// 이 코드가 오면 RT를 다시 써도 소용없으므로 세션을 끝낸다.
const SESSION_ENDING_CODES = new Set(['INVALID_REFRESH_TOKEN', 'TOKEN_REFRESH_FORBIDDEN']);

let refreshInFlight: Promise<string> | null = null;

function endExpiredSession(sessionId: number) {
  clearSession(sessionId);
  toast('로그인이 풀렸어요. 다시 로그인해 주세요', {
    icon: 'info',
    id: 'login-notice',
    duration: 4000,
  });
}

/**
 * 새 AT를 받아 온다. 이미 재발급 중이면 새로 보내지 않고 진행 중인 요청을 같이 기다린다.
 * 서버는 교체된 RT를 10초 넘어 다시 쓰면 세션을 폐기하므로 재발급은 한 번에 하나만 보내야 한다.
 */
export function refreshAccessToken(): Promise<string> {
  refreshInFlight ??= withSessionLock(requestNewTokens).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function requestNewTokens(): Promise<string> {
  // 락을 얻은 뒤에 읽어야 다른 탭이 방금 교체한 RT를 쓴다.
  const { sessionId, status, loginId } = useAuthSession.getState();
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    if (status !== 'guest') endExpiredSession(sessionId);
    throw new Error('저장된 Refresh Token이 없습니다.');
  }

  const storedLoginId = getStoredLoginId();
  if (status === 'restoring') {
    // 되살리는 중에는 아직 쓰던 계정이 없으므로 저장된 로그인을 그대로 따른다.
    useAuthSession.setState({ loginId: storedLoginId });
  } else if (storedLoginId !== loginId) {
    // 다른 탭에서 새로 로그인했다. 저장된 RT는 다른 계정 것일 수 있어 쓰지 않는다.
    // 이 탭의 세션은 곧 도착할 storage 이벤트가 맞춘다.
    throw new Error('다른 탭에서 새로 로그인해 재발급하지 않았습니다.');
  }

  try {
    const response = await axios.post<ApiSuccessResponse<AuthRefreshResponse>>(
      `${API_BASE_URL}/api/v1/auth/refresh`,
      undefined,
      { headers: { Authorization: `Bearer ${refreshToken}` }, timeout: REFRESH_TIMEOUT_MS },
    );
    const tokens = response.data.data;
    if (!tokens) throw new Error('재발급 응답에 토큰이 없습니다.');
    // 재발급 중에 로그아웃·재로그인했다면 옛 세션 결과로 덮어쓰지 않는다.
    // 다른 탭에서 바뀐 것은 storage 이벤트가 늦게 올 수 있어 저장된 RT도 직접 비교한다.
    if (getRefreshToken() !== refreshToken || !replaceSessionTokens(sessionId, tokens)) {
      throw new Error('재발급 중에 세션이 바뀌어 결과를 버렸습니다.');
    }
    return tokens.accessToken;
  } catch (error) {
    const apiError = toApiError(error);
    // 거절된 RT가 이미 새 RT로 바뀌었으면 새 로그인을 지우지 않는다.
    const sameToken = getRefreshToken() === refreshToken;
    if (apiError && SESSION_ENDING_CODES.has(apiError.code) && sameToken) {
      endExpiredSession(sessionId);
    }
    throw apiError ?? error;
  }
}

/**
 * 앱을 열 때 RT가 있으면 재발급해서 로그인 상태를 되살린다.
 * RT가 만료·폐기된 경우는 비로그인으로 끝낸다. 네트워크·서버 오류는 RT를 남겨 두고
 * 비로그인으로 시작한 뒤 오류를 그대로 던진다. 다음 진입 때 다시 시도한다.
 */
export async function restoreSession() {
  if (!getRefreshToken()) {
    useAuthSession.setState({ status: 'guest' });
    return;
  }
  try {
    await refreshAccessToken();
  } catch (error) {
    if (useAuthSession.getState().status === 'restoring') {
      useAuthSession.setState({ status: 'guest' });
    }
    if (isApiError(error) && SESSION_ENDING_CODES.has(error.code)) return;
    throw error;
  }
}
