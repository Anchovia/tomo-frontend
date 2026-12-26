// 서버 규칙과 같다: NFC로 정규화한 뒤 완성형 한글·영문·숫자 2~12자.
const NICKNAME_PATTERN = /^[가-힣A-Za-z0-9]{2,12}$/;
const ALLOWED_CHARACTERS_PATTERN = /^[가-힣A-Za-z0-9]*$/;
const COMPOSING_PATTERN = /^(?!.*[ㄱ-ㅣ].*[ㄱ-ㅣ])[\p{Script=Hangul}A-Za-z0-9]{0,12}$/u;

export function normalizeNickname(value: string) {
  return value.normalize('NFC');
}

export function isValidNickname(nickname: string) {
  return NICKNAME_PATTERN.test(nickname);
}

/** 형식이 틀린 이유. 여러 개면 서비스 정책 순서(미입력, 길이, 문자)대로 첫 번째만 알려 준다. */
export function getNicknameFormatError(nickname: string) {
  if (nickname === '') return '닉네임을 입력해 주세요.';
  const { length } = Array.from(nickname);
  if (length < 2 || length > 12) return '닉네임은 2~12자로 입력해 주세요.';
  if (!ALLOWED_CHARACTERS_PATTERN.test(nickname)) {
    return '닉네임은 완성형 한글, 영문, 숫자만 사용할 수 있어요.';
  }
  return null;
}

export function canBecomeValidNickname(nickname: string) {
  return COMPOSING_PATTERN.test(nickname);
}
