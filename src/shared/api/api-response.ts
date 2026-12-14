import type { ApiErrorCode } from './api-error';

export type ResponseMeta = {
  requestId: string;
  timestamp: string;
};

export type ApiSuccessResponse<T> = {
  success: true;
  data?: T;
  meta: ResponseMeta;
};

export type ApiErrorResponse = {
  success: false;
  error: {
    code: ApiErrorCode;
    message: string;
  };
  meta: ResponseMeta;
};

export function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  if (typeof body !== 'object' || body === null) return false;
  const candidate = body as Partial<ApiErrorResponse>;
  return (
    candidate.success === false &&
    typeof candidate.error?.code === 'string' &&
    typeof candidate.error.message === 'string'
  );
}

export function isApiSuccessResponse(body: unknown): body is ApiSuccessResponse<unknown> {
  return (
    typeof body === 'object' && body !== null && (body as { success?: unknown }).success === true
  );
}
