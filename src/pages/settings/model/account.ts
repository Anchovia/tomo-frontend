/**
 * PATCH /users/me/profile 요청. 바꿀 항목만 넣는다.
 * 서버는 바꿀 항목이 하나도 없거나 file과 resetProfileImage를 함께 보내면 400으로 거절한다.
 */
export type UpdateProfileRequest =
  | { nickname: string; file?: File; resetProfileImage?: never }
  | { nickname?: string; file: File; resetProfileImage?: never }
  | { nickname?: string; file?: never; resetProfileImage: true };
