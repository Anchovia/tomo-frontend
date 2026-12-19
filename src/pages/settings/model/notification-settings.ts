/** PATCH /users/me/notification-settings 요청. 보낸 항목만 바뀌고, 둘 중 하나는 꼭 있어야 한다. */
export type NotificationSettingsRequest =
  | { notificationEnabled: boolean; pushEnabled?: boolean }
  | { notificationEnabled?: boolean; pushEnabled: boolean };

/**
 * PATCH /users/me/push-registration 요청. 현재 로그인 세션의 브라우저 푸시 등록을 만들거나 바꾸거나 푼다.
 * fid는 Firebase 설치 ID이고 등록을 풀 때는 null이다.
 * expectedVersion은 GET /users/me의 pushRegistrationVersion이나 이 API가 돌려준 version이고, 처음엔 null이다.
 */
export type PushRegistrationRequest = {
  fid: string | null;
  expectedVersion: string | null;
};

/** PATCH /users/me/push-registration 응답. 다음 요청의 expectedVersion으로 쓴다. */
export type PushRegistrationResponse = {
  version: string | null;
};
