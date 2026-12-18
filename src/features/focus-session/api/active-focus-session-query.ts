import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { apiClient, isApiError, useAuthSession } from '@/shared/api';

import type { ActiveFocusSessionResponse } from '../model/focus-session';
import {
  clearLostFocusSession,
  setLostFocusSession,
  useLostFocusSession,
} from '../model/lost-focus-session';

export const activeFocusSessionQueryKey = ['focus-sessions', 'active'] as const;

const POLLING_INTERVAL_MS = 30_000;
// 1초마다 세면 표시가 최대 1초 늦어 서버와 1초 넘게 벌어질 수 있어 더 자주 센다.
const TICK_MS = 250;

async function getActiveFocusSession() {
  const response = await apiClient.get<ActiveFocusSessionResponse>('/focus-sessions/active');
  return response.data;
}

/**
 * 진행 중인 집중 세션. 로그인 상태일 때만 요청한다.
 * 30초마다 다시 조회하고, 집중이나 휴식 단계가 끝나면 그때 바로 다시 조회해 서버 상태에 맞춘다.
 */
export function useActiveFocusSession() {
  const authenticated = useAuthSession((state) => state.status === 'authenticated');
  return useQuery({
    queryKey: activeFocusSessionQueryKey,
    queryFn: getActiveFocusSession,
    enabled: authenticated,
    retry: (count, error) => !(isApiError(error) && error.status < 500) && count < 3,
    refetchInterval: ({ state }) => {
      const phaseEndsAt = state.data?.session?.phaseEndsAt;
      const serverTime = state.data?.serverTime;
      if (!phaseEndsAt || !serverTime) return POLLING_INTERVAL_MS;
      const leftMs =
        Date.parse(phaseEndsAt) - Date.parse(serverTime) - (Date.now() - state.dataUpdatedAt);
      // 서버 반영이 조금 늦어 같은 단계가 다시 와도 1초보다 자주 조회하지 않는다.
      return Math.min(POLLING_INTERVAL_MS, Math.max(leftMs, 1000));
    },
    refetchIntervalInBackground: true,
  });
}

/**
 * 현재 단계의 남은 시간을 초 단위로 돌려준다. 세션이 없거나 아직 받지 못했으면 null이다.
 * 서버가 준 phaseEndsAt과 serverTime의 차이에서 응답을 받은 뒤 흐른 시간만 빼므로
 * 기기 시계가 서버와 달라도 남은 시간이 어긋나지 않는다.
 */
export function useRemainingSeconds() {
  const { data, dataUpdatedAt } = useActiveFocusSession();
  const session = data?.session ?? null;
  const phaseEndsAt = session?.phaseEndsAt ?? null;
  const serverTime = data?.serverTime ?? null;
  const ticking = phaseEndsAt !== null && serverTime !== null;
  const now = useNow(ticking);

  if (!session) return null;
  // 일시정지나 연장 대기 중에는 서버가 남은 초를 고정해서 준다.
  if (!ticking) return session.phaseRemainingSeconds;

  const phaseMs = Date.parse(phaseEndsAt) - Date.parse(serverTime);
  const elapsedMs = Math.max(0, now - dataUpdatedAt);
  return Math.max(0, Math.round((phaseMs - elapsedMs) / 1000));
}

export function useFocusSessionConnection() {
  const { data, isError, fetchStatus, dataUpdatedAt } = useActiveFocusSession();
  const lost = useLostFocusSession((state) => state.lost);
  const session = data?.session ?? null;
  const reconnected = lost !== null && dataUpdatedAt > lost.seenAt;
  const disconnected =
    session !== null &&
    (isError ||
      fetchStatus === 'paused' ||
      (lost?.session.sessionId === session.sessionId && !reconnected));

  useEffect(() => {
    if (session && disconnected && lost?.session.sessionId !== session.sessionId) {
      setLostFocusSession({ session, seenAt: dataUpdatedAt });
    }
  }, [session, disconnected, lost, dataUpdatedAt]);

  useEffect(() => {
    if (reconnected && session) clearLostFocusSession();
  }, [reconnected, session]);

  return {
    session,
    disconnected,
    lastSeenAt: dataUpdatedAt,
    expired: reconnected && !session ? lost : null,
  };
}

function useNow(enabled: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, [enabled]);
  return now;
}
