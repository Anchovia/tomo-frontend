import { create } from 'zustand';

import type { ActiveFocusSession } from './focus-session';

const LOST_SESSION_KEY = 'tomo.lostFocusSession';

export type LostFocusSession = {
  session: ActiveFocusSession;
  seenAt: number;
};

export const useLostFocusSession = create<{ lost: LostFocusSession | null }>()(() => ({
  lost: readLostFocusSession(),
}));

export function setLostFocusSession(lost: LostFocusSession) {
  useLostFocusSession.setState({ lost });
  sessionStorage.setItem(LOST_SESSION_KEY, JSON.stringify(lost));
}

export function clearLostFocusSession() {
  useLostFocusSession.setState({ lost: null });
  sessionStorage.removeItem(LOST_SESSION_KEY);
}

function readLostFocusSession(): LostFocusSession | null {
  const raw = sessionStorage.getItem(LOST_SESSION_KEY);
  if (!raw) return null;
  const lost = parseLostFocusSession(raw);
  if (!lost) sessionStorage.removeItem(LOST_SESSION_KEY);
  return lost;
}

function parseLostFocusSession(raw: string): LostFocusSession | null {
  try {
    const value = JSON.parse(raw) as Partial<LostFocusSession>;
    const session = value.session as Partial<ActiveFocusSession> | undefined;
    if (
      typeof value.seenAt === 'number' &&
      typeof session === 'object' &&
      session !== null &&
      typeof session.sessionId === 'string' &&
      typeof session.status === 'string' &&
      ['FOCUSING', 'PAUSED', 'RESTING', 'AWAITING_EXTENSION'].includes(session.status) &&
      typeof session.focusMinutes === 'number' &&
      typeof session.breakMinutes === 'number' &&
      typeof session.repeatCount === 'number' &&
      typeof session.currentCycle === 'number' &&
      typeof session.totalCycles === 'number' &&
      typeof session.remainingCycles === 'number' &&
      typeof session.phaseRemainingSeconds === 'number' &&
      (typeof session.phaseEndsAt === 'string' || session.phaseEndsAt === null) &&
      typeof session.startedAt === 'string' &&
      (typeof session.todoId === 'number' || session.todoId === null) &&
      (typeof session.todoTitle === 'string' || session.todoTitle === null) &&
      (typeof session.categoryName === 'string' || session.categoryName === null)
    ) {
      return value as LostFocusSession;
    }
    return null;
  } catch {
    return null;
  }
}
