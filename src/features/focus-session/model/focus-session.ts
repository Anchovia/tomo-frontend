export type FocusSessionStatus =
  'FOCUSING' | 'PAUSED' | 'RESTING' | 'AWAITING_EXTENSION' | 'COMPLETED' | 'STOPPED';

export type FocusSessionAction = 'PAUSE' | 'RESUME' | 'STOP' | 'COMPLETE';

/** GET /focus-sessions/active 응답의 session. PAUSED와 AWAITING_EXTENSION에서는 phaseEndsAt이 null로 온다. */
export type ActiveFocusSession = {
  sessionId: string;
  status: Exclude<FocusSessionStatus, 'COMPLETED' | 'STOPPED'>;
  focusMinutes: number;
  breakMinutes: number;
  repeatCount: number;
  currentCycle: number;
  totalCycles: number;
  remainingCycles: number;
  phaseRemainingSeconds: number;
  phaseEndsAt: string | null;
  startedAt: string;
  todoId: number | null;
  todoTitle: string | null;
  categoryName: string | null;
};

/** GET /focus-sessions/active 응답. 활성 세션이 없으면 session이 null이고 serverTime도 오지 않는다. */
export type ActiveFocusSessionResponse = {
  session: ActiveFocusSession | null;
  serverTime?: string;
};

export type StartFocusSessionRequest = {
  focusMinutes: number;
  breakMinutes: number;
  repeatCount: number;
  todoId?: number | null;
};

export type StartFocusSessionResponse = {
  sessionId: string;
};

/** PATCH /focus-sessions/{sessionId}/status 응답. PAUSE면 phaseEndsAt이 null이고, STOP과 COMPLETE면 phaseRemainingSeconds와 phaseEndsAt이 모두 null이다. */
export type FocusSessionStatusResponse = {
  sessionId: string;
  previousStatus: FocusSessionStatus;
  status: FocusSessionStatus;
  action: FocusSessionAction;
  changedAt: string;
  serverTime: string;
  currentCycle: number;
  totalCycles: number;
  remainingCycles: number;
  phaseRemainingSeconds: number | null;
  phaseEndsAt: string | null;
};

export type FocusSessionTodoResponse = {
  sessionId: string;
  status: FocusSessionStatus;
  focusMinutes: number;
  breakMinutes: number;
  repeatCount: number;
  startedAt: string;
};

/** 집중 시작 화면(SetupCard)의 처음 값. 알림의 "바로 집중 시작"도 이 값으로 바로 시작한다. */
export const DEFAULT_FOCUS_SETTING = { focusMinutes: 25, breakMinutes: 5, repeatCount: 4 } as const;
