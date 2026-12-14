import { create } from 'zustand';

const REFRESH_TOKEN_KEY = 'tomo.refreshToken';

// AT는 메모리(Zustand)에만, RT는 새로고침·재방문 뒤에도 남도록 localStorage에 둔다.
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

// restoring: 앱을 열 때 RT로 로그인 상태를 되살리는 중. 가드는 이 동안 판단을 미룬다.
export type AuthStatus = 'restoring' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  status: AuthStatus;
  // 로그인·로그아웃 때마다 바뀌는 번호. 재발급은 바꾸지 않는다.
  // 진행 중이던 요청·재발급이 시작할 때와 같은 세션인지 비교하는 데 쓴다.
  sessionId: number;
};

export const useAuthSession = create<AuthSessionState>()(() => ({
  accessToken: null,
  status: getRefreshToken() ? 'restoring' : 'guest',
  sessionId: 0,
}));

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
};

// 저장소 쓰기가 실패해도 메모리 상태는 먼저 바뀌도록 Zustand를 먼저 갱신한다.

/** 로그인으로 새 세션을 시작한다. */
export function setSession({ accessToken, refreshToken }: SessionTokens) {
  useAuthSession.setState((state) => ({
    accessToken,
    status: 'authenticated',
    sessionId: state.sessionId + 1,
  }));
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

/**
 * 재발급 결과로 같은 세션의 토큰만 바꾼다.
 * 그사이 로그아웃·재로그인으로 세션이 바뀌었으면 아무것도 바꾸지 않고 false를 돌려준다.
 */
export function replaceSessionTokens(
  sessionId: number,
  { accessToken, refreshToken }: SessionTokens,
) {
  if (useAuthSession.getState().sessionId !== sessionId) return false;
  useAuthSession.setState({ accessToken, status: 'authenticated' });
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  return true;
}

function endSessionInMemory() {
  useAuthSession.setState((state) => ({
    accessToken: null,
    status: 'guest',
    sessionId: state.sessionId + 1,
  }));
}

export function clearSession() {
  endSessionInMemory();
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

// 다른 탭에서 로그아웃하거나 RT가 폐기되면 이 탭도 같이 비로그인 상태로 맞춘다.
export function syncSessionAcrossTabs() {
  const handleStorage = (event: StorageEvent) => {
    // key가 null이면 localStorage.clear()로 전부 지워진 경우다.
    const removed =
      event.key === null || (event.key === REFRESH_TOKEN_KEY && event.newValue === null);
    // 지금 저장소 값이 아니라 이벤트의 newValue로 판단해야, 삭제 직후 다른 계정이 저장돼도 놓치지 않는다.
    if (removed) endSessionInMemory();
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}
