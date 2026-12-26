// 배포 전 코드를 띄워 둔 탭과도 같은 줄에 서야 하므로 이름을 바꾸지 않는다.
const SESSION_LOCK_NAME = 'tomo-token-refresh';

/**
 * RT를 바꾸는 작업(로그인·재발급)을 탭 사이에서 한 줄로 세운다.
 * 미지원 브라우저는 줄을 세우지 않고 바로 실행한다.
 */
export function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
  if (!('locks' in navigator)) return task();
  // 콜백이 Promise를 돌려주면 request도 그 결과로 풀리지만, DOM 타입은 이를 반영하지 못한다.
  return navigator.locks.request(SESSION_LOCK_NAME, task) as Promise<T>;
}
