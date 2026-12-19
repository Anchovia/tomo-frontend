import { useMutation, useQueryClient } from '@tanstack/react-query';

import { myProfileQueryKey } from '@/entities/user';
import { apiClient } from '@/shared/api';

import type {
  NotificationSettingsRequest,
  PushRegistrationRequest,
  PushRegistrationResponse,
} from '../model/notification-settings';

async function updateNotificationSettings(request: NotificationSettingsRequest) {
  // 응답에 data가 없다. 바뀐 설정은 GET /users/me로 다시 받는다.
  await apiClient.patch('/users/me/notification-settings', request);
}

async function updatePushRegistration(request: PushRegistrationRequest) {
  const response = await apiClient.patch<PushRegistrationResponse>(
    '/users/me/push-registration',
    request,
  );
  return response.data;
}

/**
 * To-do 알림·브라우저 푸시 수신 설정 변경. 끝나면 GET /users/me를 다시 받아 화면을 서버 값에 맞춘다.
 * - 409 CONCURRENT_REQUEST_CONFLICT: 동시 요청 충돌. 다시 받은 최신 값을 보고 다시 요청할 수 있다.
 */
export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateNotificationSettings,
    onSettled: () => queryClient.invalidateQueries({ queryKey: myProfileQueryKey }),
  });
}

/**
 * 현재 로그인 세션의 브라우저 푸시 등록·해제. 끝나면 GET /users/me를 다시 받아 등록 버전을 맞춘다.
 * - 409 CONCURRENT_REQUEST_CONFLICT: 버전이 다르다. 같은 요청을 다시 보내지 말고 프로필을 다시 받아 확인한다.
 * - 409 RESOURCE_CONFLICT: 다른 로그인 세션의 등록과 충돌했다.
 * 로그아웃·탈퇴·세션 만료 때는 서버가 발송 대상에서 빼므로 따로 해제하지 않아도 된다.
 */
export function useUpdatePushRegistration() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updatePushRegistration,
    onSettled: () => queryClient.invalidateQueries({ queryKey: myProfileQueryKey }),
  });
}
