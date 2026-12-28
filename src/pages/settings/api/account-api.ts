import { useMutation, useQueryClient } from '@tanstack/react-query';

import { myProfileQueryKey } from '@/entities/user';
import { apiClient, clearSession, isApiError, useAuthSession } from '@/shared/api';

import type { UpdateProfileRequest } from '../model/account';

// 사진을 올리는 요청은 기본 15초로는 모자랄 수 있다.
const UPDATE_PROFILE_TIMEOUT_MS = 60_000;

async function updateProfile({ nickname, resetProfileImage, file }: UpdateProfileRequest) {
  const formData = new FormData();
  // 서버가 request 파트를 JSON으로 읽으므로 Content-Type이 application/json인 Blob으로 넣는다.
  // 사진만 바꿀 때는 request 파트를 빼야 한다. 빈 {}는 400 INVALID_REQUEST로 거절된다.
  if (nickname !== undefined || resetProfileImage) {
    formData.append(
      'request',
      new Blob([JSON.stringify({ nickname, resetProfileImage })], { type: 'application/json' }),
    );
  }
  if (file) formData.append('file', file);

  // 응답에 data가 없다. 바뀐 프로필은 GET /users/me로 다시 받는다.
  await apiClient.patch('/users/me/profile', formData, { timeout: UPDATE_PROFILE_TIMEOUT_MS });
}

async function logout() {
  const { sessionId } = useAuthSession.getState();
  try {
    await apiClient.post('/auth/logout');
  } finally {
    // 서버 응답과 상관없이 이 기기의 토큰은 지운다. 세션 번호가 바뀌어 쿼리 캐시·알림도 함께 비워진다.
    clearSession(sessionId);
  }
}

/**
 * 닉네임·프로필 사진 변경, 기본 이미지로 되돌리기.
 * 성공하면 GET /users/me를 다시 받아 헤더 등에 바로 반영한다.
 * - 400 INVALID_REQUEST: 닉네임 형식·금칙어 위반(가입 때의 INVALID_NICKNAME과 다르다)
 * - 409 DUPLICATE_NICKNAME: 닉네임 중복
 * - 409 CONCURRENT_REQUEST_CONFLICT: 동시 변경 충돌
 * - 400·413·415·500: 이미지 오류. `error.code`로 구분한다.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    // 저장 요청이 겹치면 서버가 409로 거절할 수 있다.
    // 저장하는 중에 다른 화면에 다녀오면 버튼 비활성만으로는 막지 못해, 같은 scope로 차례대로 보낸다.
    scope: { id: 'update-profile' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: myProfileQueryKey }),
    // 409면 서버의 프로필이 화면과 다를 수 있어 다시 받는다.
    // 오류 안내가 늦어지지 않게 기다리지는 않는다.
    onError: (error) => {
      if (isApiError(error) && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: myProfileQueryKey });
      }
    },
  });
}

/**
 * 로그아웃. 실패해도 이 기기의 토큰·쿼리 캐시는 지워져 비로그인 상태가 된다.
 * 실패는 서버의 세션이 남았을 수 있다는 뜻이라, 화면은 오류로 받을 수 있다.
 */
export function useLogout() {
  return useMutation({ mutationFn: logout });
}
