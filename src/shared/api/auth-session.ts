import { create } from 'zustand';

import { withSessionLock } from './session-lock';

const REFRESH_TOKEN_KEY = 'tomo.refreshToken';
// 로그인할 때만 바뀌는 값. RT는 재발급 때도 바뀌어서, RT만 보고는 다른 탭의 재발급과 새 로그인을 구분할 수 없다.
const LOGIN_ID_KEY = 'tomo.loginId';

// AT는 메모리(Zustand)에만, RT는 새로고침·재방문 뒤에도 남도록 localStorage에 둔다.
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function getStoredLoginId() {
  return localStorage.getItem(LOGIN_ID_KEY);
}

// restoring: 앱을 열 때 RT로 로그인 상태를 되살리는 중. 가드는 이 동안 판단을 미룬다.
export type AuthStatus = 'restoring' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  status: AuthStatus;
  // 로그인·로그아웃 때마다 바뀌는 번호. 재발급은 바꾸지 않는다.
  // 진행 중이던 요청·재발급이 시작할 때와 같은 세션인지 비교하는 데 쓴다.
  sessionId: number;
  // 이 탭이 쓰는 로그인. 저장소의 값과 다르면 그사이 다른 탭에서 새로 로그인한 것이다.
  loginId: string | null;
  // false면 RT를 저장하지 못해, 새로고침하거나 AT가 만료되면 로그인이 풀린다.
  isPersisted: boolean;
};

export const useAuthSession = create<AuthSessionState>()(() => ({
  accessToken: null,
  status: getRefreshToken() ? 'restoring' : 'guest',
  sessionId: 0,
  loginId: null,
  isPersisted: true,
}));

export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
};

// 저장에 실패하면 지운다. 남은 RT는 다른 계정 것이거나 이미 쓴 것이라 다음 재발급에 쓰면 안 된다.
function persistSession(refreshToken: string, loginId: string | null) {
  try {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    // 다른 탭은 loginId가 바뀐 것을 보고 새 RT를 읽으므로 RT를 먼저 쓴다.
    if (loginId) localStorage.setItem(LOGIN_ID_KEY, loginId);
    return true;
  } catch {
    removeStoredSession();
    return false;
  }
}

function removeStoredSession() {
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(LOGIN_ID_KEY);
}

/**
 * 로그인으로 새 세션을 시작한다.
 * 진행 중인 재발급이 끝난 뒤에 저장해야, 늦게 끝난 재발급이 새 RT를 덮어쓰지 않는다.
 */
export function setSession({ accessToken, refreshToken }: SessionTokens): Promise<void> {
  return withSessionLock(async () => {
    const loginId = crypto.randomUUID();
    const isPersisted = persistSession(refreshToken, loginId);
    useAuthSession.setState((state) => ({
      accessToken,
      status: 'authenticated',
      sessionId: state.sessionId + 1,
      loginId,
      isPersisted,
    }));
  });
}

/**
 * 재발급 결과로 같은 세션의 토큰만 바꾼다.
 * 그사이 로그아웃·재로그인으로 세션이 바뀌었으면 아무것도 바꾸지 않고 false를 돌려준다.
 */
export function replaceSessionTokens(
  sessionId: number,
  { accessToken, refreshToken }: SessionTokens,
) {
  const { sessionId: currentSessionId, loginId } = useAuthSession.getState();
  if (currentSessionId !== sessionId) return false;
  const isPersisted = persistSession(refreshToken, loginId);
  useAuthSession.setState({ accessToken, status: 'authenticated', isPersisted });
  return true;
}

function endSessionInMemory() {
  useAuthSession.setState((state) => ({
    accessToken: null,
    status: 'guest',
    sessionId: state.sessionId + 1,
    loginId: null,
    isPersisted: true,
  }));
}

/**
 * 세션을 끝내고 저장된 토큰을 지운다.
 * 로그아웃처럼 응답을 기다린 뒤 부를 때는 시작할 때의 `sessionId`를 넘긴다.
 * 그사이 다른 탭의 새 로그인으로 세션이 바뀌었으면 새 세션을 지우지 않는다.
 */
export function clearSession(sessionId = useAuthSession.getState().sessionId) {
  const { sessionId: currentSessionId, loginId } = useAuthSession.getState();
  if (currentSessionId !== sessionId) return;
  // 다른 탭의 새 로그인이 저장됐지만 storage 이벤트가 아직 오지 않은 때는 이 탭만 끝낸다.
  const ownsStoredSession = getStoredLoginId() === loginId;
  endSessionInMemory();
  if (ownsStoredSession) removeStoredSession();
}

/**
 * 다른 탭의 로그아웃·로그인에 이 탭의 세션을 맞춘다.
 * - 로그아웃하거나 RT가 폐기되면 이 탭도 비로그인 상태가 된다.
 * - 새로 로그인하면 이 탭의 세션을 버리고 `onLoginChanged`를 부른다. 부르는 쪽이 새 RT로 세션을 되살린다.
 */
export function syncSessionAcrossTabs(onLoginChanged: () => void) {
  const handleStorage = (event: StorageEvent) => {
    // key가 null이면 localStorage.clear()로 전부 지워진 경우다.
    const removed =
      event.key === null || (event.key === REFRESH_TOKEN_KEY && event.newValue === null);
    // 지금 저장소 값이 아니라 이벤트의 newValue로 판단해야, 삭제 직후 다른 계정이 저장돼도 놓치지 않는다.
    if (removed) {
      endSessionInMemory();
      return;
    }

    if (event.key !== LOGIN_ID_KEY || event.newValue === null) return;
    const { status, loginId } = useAuthSession.getState();
    // 비로그인 탭은 섞일 토큰이 없으므로 그대로 둔다. 작성 중인 가입 화면이 홈으로 넘어가지 않게 하기 위해서다.
    if (status === 'guest' || event.newValue === loginId) return;
    useAuthSession.setState((state) => ({
      accessToken: null,
      status: 'restoring',
      sessionId: state.sessionId + 1,
      loginId: event.newValue,
      isPersisted: true,
    }));
    onLoginChanged();
  };
  window.addEventListener('storage', handleStorage);
  return () => window.removeEventListener('storage', handleStorage);
}
