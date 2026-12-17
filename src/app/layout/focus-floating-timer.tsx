import { useLocation, useNavigate } from 'react-router';

import {
  type ActiveFocusSession,
  FloatingTimer,
  type FloatingTimerProps,
  useActiveFocusSession,
  useRemainingSeconds,
} from '@/features/focus-session';

const TIMER_STATE: Record<ActiveFocusSession['status'], FloatingTimerProps['state']> = {
  FOCUSING: 'focus',
  RESTING: 'break',
  PAUSED: 'paused',
  AWAITING_EXTENSION: 'focus',
};

export function FocusFloatingTimer() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data } = useActiveFocusSession();
  const remainingSeconds = useRemainingSeconds();
  const session = data?.session;

  if (!session || remainingSeconds === null || pathname === '/focus') return null;

  return (
    <div className="fixed right-48 bottom-48 z-40">
      <FloatingTimer
        state={TIMER_STATE[session.status]}
        remainingSeconds={remainingSeconds}
        currentCycle={session.currentCycle}
        totalCycles={session.totalCycles}
        todoTitle={session.todoTitle ?? undefined}
        onClick={() => navigate('/focus')}
      />
    </div>
  );
}
