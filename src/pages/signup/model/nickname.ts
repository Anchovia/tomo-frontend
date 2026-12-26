/** 중복 확인으로 알게 된 닉네임 상태. */
export type NicknameCheckStatus = 'checking' | 'available' | 'taken' | 'forbidden' | 'unknown';

/** 중복 확인 또는 가입 응답으로 알게 된 닉네임 상태. */
export type NicknameStatus =
  | NicknameCheckStatus
  // 중복 확인은 통과했지만 가입하는 사이에 다른 사용자가 먼저 등록했다.
  | 'takenOnSubmit';
