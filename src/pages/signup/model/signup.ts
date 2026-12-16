/** 가입 필수 동의 3개. 셋 다 true여야 가입할 수 있어서 타입으로도 true만 받는다. */
export type SignupAgreements = {
  age14OrOlder: true;
  termsAgreed: true;
  privacyAgreed: true;
};

export type RegisterProfileRequest = {
  nickname: string;
  agreements: SignupAgreements;
  // 고르지 않으면 서버가 기본 프로필 사진을 쓴다.
  file?: File;
};

/** POST /users/me/profile 응답. 가입과 동시에 로그인된다. 만료기간은 초 단위다. */
export type RegisterProfileResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresIn: number;
  user: { role: 'USER'; nickname: string; profileImageUrl: string };
};

/** GET /auth/nickname 응답. 이미 쓰는 닉네임이면 오류가 아니라 false로 온다. */
export type NicknameAvailabilityResponse = {
  isAvailable: boolean;
};
