export type SocialProvider = 'GOOGLE' | 'KAKAO';

/** GET /users/me 응답. email·profileImageUrl은 값이 없으면 null로 온다. */
export type MyProfile = {
  nickname: string;
  profileImageUrl: string | null;
  email: string | null;
  provider: SocialProvider;
  notificationEnabled: boolean;
  pushEnabled: boolean;
  pushRegistrationVersion: string | null;
};
