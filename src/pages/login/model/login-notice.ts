// 다른 화면은 navigate('/login', { state: { notice } })로 안내 문구를 넘긴다.
export function readLoginNotice(state: unknown) {
  if (typeof state !== 'object' || state === null || !('notice' in state)) return null;
  return typeof state.notice === 'string' ? state.notice : null;
}
