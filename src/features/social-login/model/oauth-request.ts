import { OAUTH_CLIENT_ID } from '@/shared/config';
import { readBackTo } from '@/shared/lib';

import { createCodeChallenge, createCodeVerifier, createOAuthState } from './pkce';

export type OAuthProvider = 'google' | 'kakao';

// 탈퇴 본인 확인도 같은 콜백 주소로 돌아온다. 콜백이 로그인 API와 탈퇴 API 중 어디로 보낼지 정하는 값이다.
export type OAuthPurpose = 'login' | 'withdrawal';

const PENDING_REQUEST_KEY = 'tomo.oauthRequest';
// 제공자 화면에서 오래 머문 뒤 돌아온 콜백은 받지 않는다. 인가 코드 자체도 몇 분이면 만료된다.
const PENDING_REQUEST_TTL_MS = 10 * 60 * 1000;

// Google만 PKCE를 쓴다. 백엔드가 Kakao 토큰 교환에는 verifier를 보내지 않기 때문이다.
type PendingOAuthRequest = {
  state: string;
  expiresAt: number;
  purpose: OAuthPurpose;
  // 로그인한 뒤 돌아갈 주소. 없으면 홈으로 간다.
  backTo?: string;
} & ({ provider: 'google'; codeVerifier: string } | { provider: 'kakao'; codeVerifier: null });

/** 콜백을 처리할 수 없는 이유. 이때는 인가 코드를 서버로 보내지 않는다. */
export type OAuthCallbackFailure =
  // 사용자가 제공자 화면에서 취소했다.
  | 'CANCELLED'
  // 이 탭에서 시작한 로그인이 아니거나, 이미 처리했거나, 시간이 지났다.
  | 'STATE_MISMATCH'
  // 제공자가 코드 없이 오류로 돌려보냈다.
  | 'PROVIDER_ERROR';

export class OAuthCallbackError extends Error {
  readonly reason: OAuthCallbackFailure;

  constructor(reason: OAuthCallbackFailure) {
    super(`OAuth 콜백을 처리할 수 없습니다: ${reason}`);
    this.name = 'OAuthCallbackError';
    this.reason = reason;
  }
}

export function getOAuthRedirectUri(provider: OAuthProvider) {
  // 백엔드가 토큰을 교환할 때 쓰는 redirect URI와 글자 하나까지 같아야 한다.
  return `${window.location.origin}/auth/${provider}/callback`;
}

function getClientId(provider: OAuthProvider) {
  const clientId = OAUTH_CLIENT_ID[provider];
  if (!clientId) {
    const name = provider === 'google' ? 'VITE_GOOGLE_CLIENT_ID' : 'VITE_KAKAO_REST_API_KEY';
    throw new Error(`${name} 환경 변수가 없습니다. .env.local에 넣어 주세요.`);
  }
  return clientId;
}

async function buildAuthorizeUrl(request: PendingOAuthRequest) {
  const params = new URLSearchParams({
    client_id: getClientId(request.provider),
    redirect_uri: getOAuthRedirectUri(request.provider),
    response_type: 'code',
    state: request.state,
  });

  if (request.provider === 'kakao') {
    // 탈퇴 전 본인 확인이라 이미 로그인돼 있어도 다시 로그인하게 한다.
    if (request.purpose === 'withdrawal') params.set('prompt', 'login');
    return `https://kauth.kakao.com/oauth/authorize?${params}`;
  }

  // 백엔드는 sub만 쓰므로 openid만 요청한다.
  params.set('scope', 'openid');
  params.set('code_challenge', await createCodeChallenge(request.codeVerifier));
  params.set('code_challenge_method', 'S256');
  // 탈퇴할 계정을 사용자가 직접 고르게 한다. 다른 계정을 고르면 서버가 403으로 거절한다.
  if (request.purpose === 'withdrawal') params.set('prompt', 'select_account');
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

// state·codeVerifier는 이 탭의 sessionStorage에 두고 콜백에서 한 번만 꺼내 쓴다.
async function startOAuth(provider: OAuthProvider, purpose: OAuthPurpose, backTo?: string) {
  const common = {
    state: createOAuthState(),
    expiresAt: Date.now() + PENDING_REQUEST_TTL_MS,
    purpose,
    backTo,
  };
  const request: PendingOAuthRequest =
    provider === 'google'
      ? { ...common, provider, codeVerifier: createCodeVerifier() }
      : { ...common, provider, codeVerifier: null };
  const url = await buildAuthorizeUrl(request);
  sessionStorage.setItem(PENDING_REQUEST_KEY, JSON.stringify(request));
  window.location.assign(url);
}

/** 소셜 로그인 화면으로 이동한다. backTo는 로그인한 뒤 돌아갈 주소다. */
export function startSocialLogin(provider: OAuthProvider, backTo?: string) {
  return startOAuth(provider, 'login', backTo);
}

/**
 * 탈퇴 전 본인 확인을 위해 소셜 로그인 화면으로 이동한다.
 * provider는 지금 로그인한 계정의 제공자여야 한다. 돌아오면 콜백 화면이 탈퇴를 요청한다.
 */
export function startWithdrawalReauth(provider: OAuthProvider) {
  return startOAuth(provider, 'withdrawal');
}

// 저장된 요청을 읽는다. 형식이 깨졌거나 시간이 지난 값은 쓸 수 없으니 지운다.
// 단, 시간이 지난 탈퇴 요청은 뒤로 가서 다시 돌아와도 탈퇴 실패로 안내할 수 있게 남겨 둔다.
function readPendingRequest(): PendingOAuthRequest | null {
  const raw = sessionStorage.getItem(PENDING_REQUEST_KEY);
  if (!raw) return null;
  const request = parsePendingRequest(raw);
  if (!request || request.expiresAt <= Date.now()) {
    if (request?.purpose !== 'withdrawal') clearOAuthRequest();
    return null;
  }
  return request;
}

/** 저장된 요청을 지운다. 탈퇴 요청은 처리한 뒤에도 남아 있으므로 탈퇴가 끝나면 부른다. */
export function clearOAuthRequest() {
  sessionStorage.removeItem(PENDING_REQUEST_KEY);
}

function parsePendingRequest(raw: string): PendingOAuthRequest | null {
  try {
    const value = JSON.parse(raw) as Partial<PendingOAuthRequest>;
    if (
      typeof value.state === 'string' &&
      typeof value.expiresAt === 'number' &&
      (value.purpose === 'login' || value.purpose === 'withdrawal') &&
      ((value.provider === 'google' && typeof value.codeVerifier === 'string') ||
        (value.provider === 'kakao' && value.codeVerifier === null))
    ) {
      return value as PendingOAuthRequest;
    }
    return null;
  } catch {
    // 직접 고치는 등 형식이 깨진 값은 없는 것으로 본다. 호출하는 쪽이 지운다.
    return null;
  }
}

/**
 * 콜백이 어떤 목적으로 시작한 요청이고 끝나면 어디로 돌아갈지 본다. 저장된 요청을 지우지 않는다.
 * 이 탭에서 시작한 요청과 제공자나 state가 맞지 않으면 null.
 * 단, 제공자가 같으면 탈퇴로 시작한 요청은 시간이 지났거나 state가 맞지 않아도 목적을 알려 준다.
 * 로그인 콜백으로 넘어가 아무 안내 없이 홈으로 가지 않고 탈퇴 실패로 안내하기 위해서다.
 * 인가 코드를 보내도 되는지는 readOAuthCallback이 state를 다시 검사해 정한다.
 */
export function peekOAuthRequest(
  provider: OAuthProvider,
  searchParams: URLSearchParams,
): { purpose: OAuthPurpose; backTo: string | undefined } | null {
  const raw = sessionStorage.getItem(PENDING_REQUEST_KEY);
  const pending = raw ? parsePendingRequest(raw) : null;
  const state = searchParams.get('state');
  if (!pending || pending.provider !== provider) return null;
  if (pending.purpose !== 'withdrawal' && (!state || state !== pending.state)) return null;
  return { purpose: pending.purpose, backTo: readBackTo(pending) };
}

/**
 * 콜백 주소의 쿼리를 검사해 서버로 보낼 값을 돌려준다.
 * 취소·state 불일치·제공자 오류면 `OAuthCallbackError`를 던진다.
 * 다른 목적으로 시작한 요청(로그인으로 시작했는데 탈퇴로 처리하는 등)도 state 불일치로 본다.
 */
export function readOAuthCallback(
  provider: OAuthProvider,
  purpose: OAuthPurpose,
  searchParams: URLSearchParams,
) {
  const pending = readPendingRequest();
  const state = searchParams.get('state');
  // state가 다른 콜백은 이 탭의 로그인과 상관없으므로, 저장된 요청을 지우지 않는다.
  // 위조된 콜백 하나 때문에 진행 중인 로그인이 깨지지 않게 하기 위해서다.
  if (
    !pending ||
    pending.provider !== provider ||
    pending.purpose !== purpose ||
    !state ||
    state !== pending.state
  ) {
    throw new OAuthCallbackError('STATE_MISMATCH');
  }
  // 맞는 콜백이면 결과와 상관없이 다시 쓸 수 없게 한다. 같은 state·코드로 두 번 교환하지 않게 하기 위해서다.
  if (purpose === 'withdrawal') {
    // 지우면 뒤로 가서 다시 돌아왔을 때 탈퇴로 시작했는지 알 수 없으므로, 만료된 요청으로 남긴다.
    sessionStorage.setItem(PENDING_REQUEST_KEY, JSON.stringify({ ...pending, expiresAt: 0 }));
  } else {
    clearOAuthRequest();
  }

  // Google·Kakao 모두 사용자가 동의를 취소하면 state와 함께 error=access_denied로 돌려보낸다.
  const providerError = searchParams.get('error');
  if (providerError) {
    throw new OAuthCallbackError(
      providerError === 'access_denied' ? 'CANCELLED' : 'PROVIDER_ERROR',
    );
  }

  const authorizationCode = searchParams.get('code');
  if (!authorizationCode) throw new OAuthCallbackError('PROVIDER_ERROR');

  return {
    authorizationCode,
    codeVerifier: pending.codeVerifier,
    redirectUri: getOAuthRedirectUri(provider),
  };
}
