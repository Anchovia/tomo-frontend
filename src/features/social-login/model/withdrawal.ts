import type { OAuthCallbackFailure } from './oauth-request';

export type WithdrawalFailure =
  | OAuthCallbackFailure
  // 돌아왔을 때 로그인 상태가 아니다. 탈퇴 API는 AT가 있어야 부를 수 있다.
  | 'NOT_AUTHENTICATED'
  // 403: 본인 확인 실패, 지금 계정과 다른 소셜 계정을 골랐거나 탈퇴할 수 없는 계정
  | 'ACCOUNT_DELETION_FORBIDDEN'
  // 400·409 동시 요청·500(외부 연결 해제 실패 포함), 네트워크 오류 등.
  // 인가 코드는 한 번만 쓸 수 있어서, 다시 하려면 본인 확인부터 새로 해야 한다.
  | 'UNKNOWN';
