const SIGNUP_TOKEN_KEY = 'tomo.signupToken';
const SIGNUP_UNCONFIRMED_KEY = 'tomo.signupUnconfirmed';

type StoredSignupToken = {
  token: string;
  expiresAt: number;
};

// 가입 토큰은 프로필 등록 한 번에만 쓰고 10분이면 만료된다.
// 가입 화면에서 새로고침해도 이어 쓸 수 있게 탭 단위 sessionStorage에 둔다.

/** 소셜 로그인 응답의 signupToken과 남은 시간(초)을 저장한다. */
export function setSignupToken(token: string, expiresInSeconds: number) {
  const stored: StoredSignupToken = { token, expiresAt: Date.now() + expiresInSeconds * 1000 };
  sessionStorage.setItem(SIGNUP_TOKEN_KEY, JSON.stringify(stored));
  setSignupUnconfirmed(false);
}

/** 만료되지 않은 가입 토큰을 돌려준다. 없거나 만료됐으면 null. */
export function getSignupToken(): string | null {
  const raw = sessionStorage.getItem(SIGNUP_TOKEN_KEY);
  if (!raw) return null;

  const stored = parseStoredSignupToken(raw);
  if (!stored || stored.expiresAt <= Date.now()) {
    clearSignupToken();
    return null;
  }
  return stored.token;
}

export function clearSignupToken() {
  sessionStorage.removeItem(SIGNUP_TOKEN_KEY);
}

/** 가입을 보냈지만 됐는지 모르는 상태를 저장한다. 새로 로그인하면 지워진다. */
export function setSignupUnconfirmed(unconfirmed: boolean) {
  if (unconfirmed) sessionStorage.setItem(SIGNUP_UNCONFIRMED_KEY, 'true');
  else sessionStorage.removeItem(SIGNUP_UNCONFIRMED_KEY);
}

export function isSignupUnconfirmed() {
  return sessionStorage.getItem(SIGNUP_UNCONFIRMED_KEY) !== null;
}

function parseStoredSignupToken(raw: string): StoredSignupToken | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === 'object' &&
      value !== null &&
      'token' in value &&
      typeof value.token === 'string' &&
      'expiresAt' in value &&
      typeof value.expiresAt === 'number'
    ) {
      return { token: value.token, expiresAt: value.expiresAt };
    }
    return null;
  } catch {
    // 직접 고치는 등 형식이 깨진 값은 없는 것으로 본다. 호출하는 쪽이 지운다.
    return null;
  }
}
