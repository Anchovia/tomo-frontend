import { type ApiErrorCode, isApiError } from '@/shared/api';

const TODO_ERROR_MESSAGE: Partial<Record<ApiErrorCode, string>> = {
  TODO_NOT_FOUND: '이미 삭제된 할 일이에요.',
  TODO_UPDATE_CONFLICT: '다른 곳에서 먼저 수정됐어요. 최신 내용으로 다시 불러왔어요.',
  TODO_DELETE_CONFLICT: '이미 삭제 처리 중인 할 일이에요.',
  TODO_STATE_CONFLICT: '완료 상태가 이미 바뀌어 있어요.',
  CONCURRENT_REQUEST_CONFLICT: '요청이 겹쳤어요. 잠시 후 다시 시도해 주세요.',
  INVALID_REQUEST: '입력한 내용을 다시 확인해 주세요.',
};

export function getTodoErrorMessage(error: unknown) {
  if (!isApiError(error)) return '네트워크 연결을 확인해 주세요.';
  return TODO_ERROR_MESSAGE[error.code] ?? '잠시 후 다시 시도해 주세요.';
}
