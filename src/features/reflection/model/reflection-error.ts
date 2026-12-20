import { type ApiErrorCode, isApiError } from '@/shared/api';

const REFLECTION_ERROR_MESSAGE: Partial<Record<ApiErrorCode, string>> = {
  FOCUS_RECORD_ALREADY_EXISTS: '이미 회고를 작성한 집중이에요.',
  FOCUS_RECORD_UPDATE_CONFLICT: '요청이 겹쳤어요. 잠시 후 다시 시도해 주세요.',
  INVALID_REQUEST: '입력한 내용을 다시 확인해 주세요.',
};

export function getReflectionErrorMessage(error: unknown) {
  if (!isApiError(error)) return '네트워크 연결을 확인해 주세요.';
  return REFLECTION_ERROR_MESSAGE[error.code] ?? '잠시 후 다시 시도해 주세요.';
}
