import { useNavigate } from 'react-router';

import type { Todo } from '@/entities/todo';
import {
  type ActiveFocusSession,
  Dial,
  type DialProps,
  type FocusSetting,
  SetupCard,
  useRemainingSeconds,
  useStartFocusSession,
  useUpdateFocusSessionStatus,
} from '@/features/focus-session';
import { isApiError } from '@/shared/api';
import { Badge, Button, ConfirmDialog, EmptyState, toast } from '@/shared/ui';

const DIAL_STATE: Record<ActiveFocusSession['status'], DialProps['state']> = {
  FOCUSING: 'focus',
  RESTING: 'break',
  PAUSED: 'paused',
  AWAITING_EXTENSION: 'done',
};

const STATUS_LABEL: Record<ActiveFocusSession['status'], string> = {
  FOCUSING: '집중 중',
  RESTING: '휴식 중',
  PAUSED: '일시정지',
  AWAITING_EXTENSION: '연장 대기',
};

function formatRemaining(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export type HomeFocusCardProps = {
  activeSession: ActiveFocusSession | null | undefined;
  today: Todo[];
  upcoming: Todo[];
  todosLoading: boolean;
  activeSessionError: boolean;
  onRetryActiveSession: () => void;
};

export function HomeFocusCard({
  activeSession,
  today,
  upcoming,
  todosLoading,
  activeSessionError,
  onRetryActiveSession,
}: HomeFocusCardProps) {
  const navigate = useNavigate();
  const startSession = useStartFocusSession();

  if (activeSession) return <ActiveSessionCard session={activeSession} />;

  if (activeSessionError) {
    return (
      <div className="rounded-3xl bg-bg-soft px-48 py-40">
        <EmptyState
          icon="info"
          title="집중 상태를 불러오지 못했어요"
          action={<Button onClick={onRetryActiveSession}>다시 시도</Button>}
        />
      </div>
    );
  }

  if (activeSession === undefined) return <FocusCardSkeleton />;

  const handleStart = ({ focusMinutes, breakMinutes, cycles, todoId }: FocusSetting) =>
    startSession.mutate(
      { focusMinutes, breakMinutes, repeatCount: cycles, todoId },
      {
        onSuccess: () => navigate('/focus'),
        onError: (error) =>
          toast(
            isApiError(error) && error.code === 'FOCUS_SESSION_ALREADY_ACTIVE'
              ? '이미 진행 중인 집중이 있어요'
              : isApiError(error) &&
                  ['TODO_NOT_FOUND', 'TODO_ACCESS_FORBIDDEN'].includes(error.code)
                ? 'To-do를 찾을 수 없어요. 다시 골라 주세요'
                : '집중을 시작하지 못했어요. 다시 시도해 주세요',
            { icon: 'info' },
          ),
      },
    );

  return (
    <SetupCard
      today={today.filter((todo) => !todo.completed)}
      upcoming={upcoming.filter((todo) => !todo.completed)}
      onAddTodo={() => navigate('/todo')}
      onStart={handleStart}
      pending={startSession.isPending}
      todosLoading={todosLoading}
    />
  );
}

function ActiveSessionCard({ session }: { session: ActiveFocusSession }) {
  const navigate = useNavigate();
  const remainingSeconds = useRemainingSeconds() ?? session.phaseRemainingSeconds;
  const updateStatus = useUpdateFocusSessionStatus();

  const handleStop = async () => {
    try {
      await updateStatus.mutateAsync({ sessionId: session.sessionId, action: 'STOP' });
    } catch (error) {
      toast('집중을 종료하지 못했어요. 다시 시도해 주세요', { icon: 'info' });
      throw error;
    }
    navigate(`/focus/${session.sessionId}/result`);
  };

  const handleComplete = async () => {
    try {
      await updateStatus.mutateAsync({ sessionId: session.sessionId, action: 'COMPLETE' });
    } catch {
      toast('집중을 마치지 못했어요. 다시 시도해 주세요', { icon: 'info' });
      return;
    }
    navigate(`/focus/${session.sessionId}/result`);
  };

  return (
    <section
      aria-labelledby="home-active-session"
      className="flex items-center gap-48 rounded-3xl bg-bg-soft px-48 py-40"
    >
      <div className="size-[200px] shrink-0">
        <div className="origin-top-left scale-[0.625]">
          <Dial state={DIAL_STATE[session.status]} minutes={remainingSeconds / 60} />
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-12">
        <Badge tone="tomato">
          {STATUS_LABEL[session.status]} · {formatRemaining(remainingSeconds)} 남음
        </Badge>
        <h2 id="home-active-session" className="text-heading-3 text-text-primary">
          이미 진행 중인 집중이 있어요
        </h2>
        <p className="text-body text-text-secondary">
          집중은 한 번에 하나씩만 진행할 수 있어요. 진행 중인 집중을 이어가거나, 종료한 뒤 새로
          시작해 주세요.
        </p>
        <p className="max-w-full truncate text-label-bold text-text-primary">
          {session.currentCycle} / {session.totalCycles}회차
          {session.todoTitle && ` · ${session.todoTitle}`}
        </p>
        <div className="flex gap-12">
          <Button variant="primary" size="lg" icon="play" onClick={() => navigate('/focus')}>
            집중 화면으로 돌아가기
          </Button>

          {session.status === 'AWAITING_EXTENSION' ? (
            <Button
              variant="soft"
              size="lg"
              disabled={updateStatus.isPending}
              onClick={() => void handleComplete()}
            >
              마치고 결과 보기
            </Button>
          ) : (
            <ConfirmDialog
              trigger={
                <Button variant="soft" size="lg" icon="stop" disabled={updateStatus.isPending}>
                  집중 종료
                </Button>
              }
              title="집중을 종료할까요?"
              description={
                <>
                  지금까지 집중한 시간은 기록돼요.
                  <br />
                  단, 마치지 못한 회차는 뽀모도로 완료 횟수에 포함되지 않아요.
                </>
              }
              cancelLabel="계속 집중하기"
              confirmLabel="종료하기"
              onConfirm={handleStop}
            />
          )}
        </div>
      </div>
    </section>
  );
}

function FocusCardSkeleton() {
  return (
    <div role="status" className="h-[416px] rounded-3xl bg-bg-soft motion-safe:animate-pulse">
      <span className="sr-only">불러오는 중</span>
    </div>
  );
}
