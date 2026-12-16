// OAuth 요청에 쓰는 일회용 값들. 모두 URL에 그대로 넣을 수 있는 base64url 문자열이다.

function toBase64Url(bytes: Uint8Array) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function randomBase64Url(byteLength: number) {
  return toBase64Url(crypto.getRandomValues(new Uint8Array(byteLength)));
}

/** 32바이트 난수로 43자 codeVerifier를 만든다. 서버는 43~128자, `A-Z a-z 0-9 - . _ ~`만 받는다. */
export function createCodeVerifier() {
  return randomBase64Url(32);
}

/** S256 방식 codeChallenge: codeVerifier의 SHA-256 해시를 base64url로 바꾼 값. */
export async function createCodeChallenge(codeVerifier: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier));
  return toBase64Url(new Uint8Array(digest));
}

/** 로그인 요청과 콜백이 같은 브라우저 탭에서 시작한 것인지 확인하는 값. */
export function createOAuthState() {
  return randomBase64Url(16);
}
