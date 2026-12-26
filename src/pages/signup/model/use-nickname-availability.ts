import { useEffect, useState } from 'react';

import { isApiError } from '@/shared/api';

import { useCheckNickname } from '../api/signup-api';
import type { NicknameCheckStatus } from './nickname';

// 입력을 멈춘 뒤 이만큼 지나면 확인한다. 글자마다 요청하지 않기 위해서다.
const CHECK_DELAY_MS = 500;

type CheckResult = { nickname: string; status: Exclude<NicknameCheckStatus, 'checking'> };

/**
 * 형식이 맞는 닉네임을 입력이 멈추면 서버에 확인한다.
 * 닉네임이 바뀌면 이전 요청의 응답은 버리고, 최신 요청의 결과만 쓴다.
 * 가입 토큰이 무효면 onSignupExpired를 부른다.
 */
export function useNicknameAvailability(
  nickname: string,
  enabled: boolean,
  onSignupExpired: () => void,
): NicknameCheckStatus | null {
  const { mutateAsync: checkNickname } = useCheckNickname();
  const [result, setResult] = useState<CheckResult | null>(null);

  useEffect(() => {
    if (!enabled) return;
    // 닉네임이 바뀌거나 화면을 떠나면 이미 보낸 요청의 응답도 버린다.
    let ignore = false;
    const timer = window.setTimeout(() => {
      checkNickname(nickname).then(
        (isAvailable) => {
          if (ignore) return;
          setResult({ nickname, status: isAvailable ? 'available' : 'taken' });
        },
        (error: unknown) => {
          if (ignore) return;
          if (isApiError(error) && error.code === 'INVALID_SIGNUP_TOKEN') {
            onSignupExpired();
            return;
          }
          // 확인을 못 해도 가입은 막지 않는다. 최종 판단은 가입 응답으로 한다.
          const forbidden = isApiError(error) && error.code === 'INVALID_NICKNAME';
          setResult({ nickname, status: forbidden ? 'forbidden' : 'unknown' });
        },
      );
    }, CHECK_DELAY_MS);
    return () => {
      ignore = true;
      window.clearTimeout(timer);
    };
  }, [nickname, enabled, checkNickname, onSignupExpired]);

  if (!enabled) return null;
  return result?.nickname === nickname ? result.status : 'checking';
}
