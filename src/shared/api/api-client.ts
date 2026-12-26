import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

import { API_BASE_URL } from '@/shared/config';

import { toApiError } from './api-error';
import { isApiSuccessResponse } from './api-response';
import { useAuthSession } from './auth-session';
import { refreshAccessToken } from './token-refresh';

const API_ORIGIN = new URL(API_BASE_URL).origin;
const REQUEST_TIMEOUT_MS = 15_000;

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  // 이 요청에 실어 보낸 AT와 그때의 세션. 401이 왔을 때 그사이 무엇이 바뀌었는지 비교한다.
  sentAccessToken?: string;
  sentSessionId?: number;
  retried?: boolean;
};

/**
 * 모든 화면이 쓰는 axios 인스턴스.
 * 응답의 공통 형식 `{ success, data, meta }`에서 `data`만 꺼내 `response.data`로 돌려준다.
 * 실패는 서버 오류 형식이면 `ApiError`로 바꿔 던진다.
 * 업로드처럼 오래 걸리는 요청은 호출하는 쪽에서 `timeout`을 따로 넘긴다.
 */
export const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: REQUEST_TIMEOUT_MS,
});

apiClient.interceptors.request.use((config: RetriableRequestConfig) => {
  const { accessToken, sessionId } = useAuthSession.getState();
  // 절대 주소는 baseURL을 무시하므로, 우리 API 서버로 가는 요청에만 토큰을 붙인다.
  const isApiRequest = new URL(apiClient.getUri(config)).origin === API_ORIGIN;
  // 가입 토큰처럼 호출하는 쪽이 직접 넣은 Authorization은 건드리지 않는다.
  if (accessToken && isApiRequest && !config.headers.has('Authorization')) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
    config.sentAccessToken = accessToken;
    config.sentSessionId = sessionId;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    if (isApiSuccessResponse(response.data)) response.data = response.data.data;
    return response;
  },
  async (error: AxiosError) => {
    const apiError = toApiError(error);
    const config = error.config as RetriableRequestConfig | undefined;

    const canRetryWithNewToken =
      apiError?.code === 'INVALID_ACCESS_TOKEN' &&
      config?.sentAccessToken !== undefined &&
      !config.retried;
    if (!canRetryWithNewToken) throw apiError ?? error;

    const { accessToken, sessionId } = useAuthSession.getState();
    // 그사이 로그아웃·다른 계정 로그인이 있었다면, 다른 계정 토큰으로 다시 보내지 않는다.
    if (sessionId !== config.sentSessionId) throw apiError;

    config.retried = true;
    // 늦게 도착한 401: 다른 요청이 이미 재발급했으면 새 AT로 다시 보내기만 한다.
    const nextAccessToken =
      accessToken && accessToken !== config.sentAccessToken
        ? accessToken
        : await refreshAccessToken();
    // 재발급을 기다리는 동안 세션이 바뀌었을 수도 있다.
    if (useAuthSession.getState().sessionId !== config.sentSessionId) throw apiError;

    config.headers.set('Authorization', `Bearer ${nextAccessToken}`);
    return apiClient(config);
  },
);
