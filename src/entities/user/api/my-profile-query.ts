import { useQuery } from '@tanstack/react-query';

import { apiClient, useAuthSession } from '@/shared/api';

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
  });
}
