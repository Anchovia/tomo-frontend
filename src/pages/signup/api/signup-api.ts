import { useMutation } from '@tanstack/react-query';

import { apiClient, clearSignupToken, getSignupToken, isApiError, setSession } from '@/shared/api';

import type {
  NicknameAvailabilityResponse,
  RegisterProfileRequest,
  RegisterProfileResponse,
} from '../model/signup';

// 사진을 올리는 요청은 기본 15초로는 모자랄 수 있다.
const REGISTER_TIMEOUT_MS = 60_000;

// 가입 토큰이 만료돼 sessionStorage에서 사라졌으면 헤더 없이 보낸다.
// 서버가 401 INVALID_SIGNUP_TOKEN으로 답하므로 화면은 한 가지 오류만 처리하면 된다.
function signupAuthorizationHeader() {
  const signupToken = getSignupToken();
  return signupToken ? { Authorization: `Bearer ${signupToken}` } : undefined;
}

// 가입 토큰이 무효면 다시 쓸 수 없으므로 지운다. 화면은 로그인부터 다시 하도록 안내한다.
function clearSignupTokenIfInvalid(error: unknown) {
  if (isApiError(error) && error.code === 'INVALID_SIGNUP_TOKEN') clearSignupToken();
}

async function checkNickname(nickname: string) {
  const response = await apiClient.get<NicknameAvailabilityResponse>('/auth/nickname', {
    params: { nickname },
    headers: signupAuthorizationHeader(),
  });
  return response.data.isAvailable;
}

async function registerProfile({ nickname, agreements, file }: RegisterProfileRequest) {
  const formData = new FormData();
  // 서버가 request 파트를 JSON으로 읽으므로 Content-Type이 application/json인 Blob으로 넣는다.
  formData.append(
    'request',
    new Blob([JSON.stringify({ nickname, agreements })], { type: 'application/json' }),
  );
  if (file) formData.append('file', file);

  const response = await apiClient.post<RegisterProfileResponse>('/users/me/profile', formData, {
    headers: signupAuthorizationHeader(),
    timeout: REGISTER_TIMEOUT_MS,
  });
  const { accessToken, refreshToken } = response.data;
  // 같은 가입 토큰으로 다시 보내지 않도록 지우고, 받은 토큰으로 바로 로그인 상태가 된다.
  clearSignupToken();
  await setSession({ accessToken, refreshToken });
  return response.data.user;
}

/**
 * 닉네임 중복 확인. 결과가 true면 지금 쓸 수 있다.
 * 형식·금칙어 위반은 400 INVALID_NICKNAME 오류로 온다.
 * 확인 결과가 가입 성공을 보장하지 않으므로 최종 판단은 가입 응답으로 한다.
 */
export function useCheckNickname() {
  return useMutation({
    mutationFn: checkNickname,
    onError: clearSignupTokenIfInvalid,
  });
}

/**
 * 최초 프로필 등록으로 가입을 마친다. 성공하면 로그인 상태로 바뀌어 가드가 홈으로 보낸다.
 * 이미지 오류(400·413·415·500)와 INVALID_NICKNAME은 `error.code`로 구분한다.
 */
export function useRegisterProfile() {
  return useMutation({
    mutationFn: registerProfile,
    onError: clearSignupTokenIfInvalid,
  });
}
