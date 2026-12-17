// 서버 규칙과 같다: NFC로 정규화한 뒤 완성형 한글·영문·숫자 2~12자.
const NICKNAME_PATTERN = /^[가-힣A-Za-z0-9]{2,12}$/;

export function normalizeNickname(value: string) {
  return value.normalize('NFC');
}

export function isValidNickname(nickname: string) {
  return NICKNAME_PATTERN.test(nickname);
}

/** 중복 확인 또는 가입 응답으로 알게 된 닉네임 상태. */
export type NicknameStatus = 'checking' | 'available' | 'taken' | 'forbidden' | 'unknown';
