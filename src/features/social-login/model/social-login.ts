import type { OAuthCallbackFailure } from './oauth-request';

/** 신규·가입 대기 회원. 이 토큰으로 최초 프로필을 등록해야 가입이 끝난다. */
type SignupPendingResponse = {
  signupToken: string;
  signupTokenExpiresIn: number;
};

/** 가입을 마친 회원. 만료기간은 초 단위다. */
type LoggedInResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
  user: { role: 'USER'; nickname: string; profileImageUrl: string };
};

/** POST /auth/google, /auth/kakao 응답. 둘 다 200이며 signupToken이 있는지로 구분한다. */
export type SocialLoginResponse = SignupPendingResponse | LoggedInResponse;

export type SocialLoginOutcome = 'SIGNUP_REQUIRED' | 'LOGGED_IN';

export type SocialLoginFailure =
  | OAuthCallbackFailure
  // 401: 제공자 인증 실패 또는 인가 코드 만료
  | 'OAUTH_AUTHENTICATION_FAILED'
  // 403: 이용 제한 계정
  | 'SOCIAL_LOGIN_FORBIDDEN'
  // 400·409·500, 네트워크 오류 등. 다시 로그인하도록 안내한다.
  | 'UNKNOWN';
