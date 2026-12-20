// 다른 페이지에서 상세로 들어갈 때 돌아올 주소를 history state로 넘긴다.
export type BackToState = { backTo: string };

export function readBackTo(state: unknown) {
  if (typeof state !== 'object' || state === null || !('backTo' in state)) return undefined;
  const { backTo } = state;
  if (typeof backTo !== 'string') return undefined;
  return backTo.startsWith('/') && !backTo.startsWith('//') ? backTo : undefined;
}
