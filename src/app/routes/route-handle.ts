/** 라우트 `handle`에 넣는 값. 레이아웃이 useMatches로 읽는다. */
export type RouteHandle = {
  // 로그인·가입 과정 화면. 비로그인 헤더의 로그인·시작하기 버튼을 숨긴다.
  authFlow?: boolean;
  maintenance?: boolean;
};

export function isAuthFlowHandle(handle: unknown) {
  return typeof handle === 'object' && handle !== null && (handle as RouteHandle).authFlow === true;
}

export function isMaintenanceHandle(handle: unknown) {
  return (
    typeof handle === 'object' && handle !== null && (handle as RouteHandle).maintenance === true
  );
}
