import axios from 'axios';

import { isApiErrorResponse } from './api-response';

// 백엔드 OpenAPI(https://tomo.p-e.kr/v3/api-docs)에 나온 오류 코드 전체.
export type ApiErrorCode =
  | 'ACCOUNT_ALREADY_WITHDRAWN'
  | 'ACCOUNT_DELETION_FORBIDDEN'
  | 'CATEGORY_ALREADY_EXISTS'
  | 'CATEGORY_CREATE_FORBIDDEN'
  | 'CATEGORY_DELETE_CONFLICT'
  | 'CATEGORY_DELETE_FORBIDDEN'
  | 'CATEGORY_NOT_FOUND'
  | 'CATEGORY_UPDATE_CONFLICT'
  | 'CATEGORY_UPDATE_FORBIDDEN'
  | 'CATEGORY_VIEW_FORBIDDEN'
  | 'CONCURRENT_REQUEST_CONFLICT'
  | 'DUPLICATE_NICKNAME'
  | 'FOCUS_RECORD_ALREADY_EXISTS'
  | 'FOCUS_RECORD_CREATE_FORBIDDEN'
  | 'FOCUS_RECORD_NOT_FOUND'
  | 'FOCUS_RECORD_UPDATE_CONFLICT'
  | 'FOCUS_RECORD_UPDATE_FORBIDDEN'
  | 'FOCUS_RECORD_VIEW_FORBIDDEN'
  | 'FOCUS_SESSION_ALREADY_ACTIVE'
  | 'FOCUS_SESSION_CREATE_FORBIDDEN'
  | 'FOCUS_SESSION_EXTEND_FORBIDDEN'
  | 'FOCUS_SESSION_EXTENSION_CONFLICT'
  | 'FOCUS_SESSION_NOT_COMPLETED'
  | 'FOCUS_SESSION_NOT_FOUND'
  | 'FOCUS_SESSION_RECORD_NOT_READY'
  | 'FOCUS_SESSION_RECORD_VIEW_FORBIDDEN'
  | 'FOCUS_SESSION_STATUS_UPDATE_FORBIDDEN'
  | 'FOCUS_SESSION_TODO_LINK_CONFLICT'
  | 'FOCUS_SESSION_TODO_LINK_FORBIDDEN'
  | 'FOCUS_SESSION_VIEW_FORBIDDEN'
  | 'IMAGE_FILE_TOO_LARGE'
  | 'IMAGE_UPLOAD_FAILED'
  | 'INTERNAL_SERVER_ERROR'
  | 'INVALID_ACCESS_TOKEN'
  | 'INVALID_CATEGORY_ID'
  | 'INVALID_CATEGORY_NAME'
  | 'INVALID_FOCUS_SESSION_STATE'
  | 'INVALID_IMAGE_FILE'
  | 'INVALID_NICKNAME'
  | 'INVALID_NOTIFICATION_ID'
  | 'INVALID_RECORD_ID'
  | 'INVALID_REFRESH_TOKEN'
  | 'INVALID_REQUEST'
  | 'INVALID_SESSION_ID'
  | 'INVALID_SIGNUP_TOKEN'
  | 'INVALID_TODO_ID'
  | 'NOTIFICATION_NOT_FOUND'
  | 'NOTIFICATION_READ_FORBIDDEN'
  | 'OAUTH_AUTHENTICATION_FAILED'
  | 'PROFILE_CREATE_FORBIDDEN'
  | 'PROFILE_UPDATE_FORBIDDEN'
  | 'PROFILE_VIEW_FORBIDDEN'
  | 'RESOURCE_CONFLICT'
  | 'RESOURCE_NOT_FOUND'
  | 'SESSION_STATE_CONFLICT'
  | 'SOCIAL_LOGIN_FORBIDDEN'
  | 'TODO_ACCESS_FORBIDDEN'
  | 'TODO_COMPLETION_FORBIDDEN'
  | 'TODO_CREATE_FORBIDDEN'
  | 'TODO_DELETE_CONFLICT'
  | 'TODO_DELETE_FORBIDDEN'
  | 'TODO_NOT_FOUND'
  | 'TODO_STATE_CONFLICT'
  | 'TODO_UPDATE_CONFLICT'
  | 'TODO_UPDATE_FORBIDDEN'
  | 'TODO_VIEW_FORBIDDEN'
  | 'TOKEN_REFRESH_FORBIDDEN'
  | 'UNSUPPORTED_IMAGE_FORMAT';

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly requestId: string;

  constructor(params: { status: number; code: ApiErrorCode; message: string; requestId: string }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.requestId = params.requestId;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

// 서버가 공통 오류 형식으로 응답한 경우만 ApiError로 바꾼다. 네트워크 오류 등은 null.
export function toApiError(error: unknown): ApiError | null {
  if (!axios.isAxiosError(error) || !error.response) return null;
  const { status, data } = error.response;
  if (!isApiErrorResponse(data)) return null;
  return new ApiError({
    status,
    code: data.error.code,
    message: data.error.message,
    requestId: data.meta.requestId,
  });
}
