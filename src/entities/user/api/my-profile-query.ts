import { useQuery } from '@tanstack/react-query';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { MyProfile } from '../model/my-profile';

export const myProfileQueryKey = ['users', 'me'] as const;

async function getMyProfile() {
  const response = await apiClient.get<MyProfile>('/users/me');
  return response.data;
}

/** 로그인한 사용자의 닉네임·프로필 사진 등. 로그인 상태일 때만 요청한다. */
export function useMyProfile() {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: myProfileQueryKey,
    queryFn: getMyProfile,
    enabled: authenticated,
    // 4xx는 다시 보내도 결과가 같다. 재시도하면 헤더 스켈레톤만 길게 남는다.
    retry: (failureCount, error) => !(isApiError(error) && error.status < 500) && failureCount < 3,
  });
}
