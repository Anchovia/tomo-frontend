import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { useAllTodos, useTodo } from '@/entities/todo';
import {
  type FocusSetting,
  SetupCard,
  useActiveFocusSession,
  useExtendFocusSession,
  useFocusSessionConnection,
  useRemainingSeconds,
  useStartFocusSession,
  useUpdateFocusSessionStatus,
} from '@/features/focus-session';
import { isApiError } from '@/shared/api';
import { Banner, toast } from '@/shared/ui';

import { FocusStage } from './focus-stage';
import { SetupCardSkeleton } from './setup-card-skeleton';

const RECOVERY_MS = 5 * 60_000;

function parseTodoId(value: string | null) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function FocusPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTodoId = parseTodoId(searchParams.get('todoId'));
  const { data, isPending, isError, refetch } = useActiveFocusSession();
  const { session, disconnected, lastSeenAt, expired } = useFocusSessionConnection();
  const remainingSeconds = useRemainingSeconds();
  const startSession = useStartFocusSession();
  const updateStatus = useUpdateFocusSessionStatus();
  const extendSession = useExtendFocusSession();
  const {
    data: todayTodos,
    isPending: isTodayTodosPending,
    isError: isTodayTodosError,
  } = useAllTodos({ status: 'TODAY' });
  const {
    data: upcomingTodos,
    isPending: isUpcomingTodosPending,
    isError: isUpcomingTodosError,
  } = useAllTodos({ status: 'EXPECTED' });

  const linkedTodo = useTodo(initialTodoId).data;
  const todayList = todayTodos?.todo.filter((todo) => !todo.completed) ?? [];
  const upcomingList = upcomingTodos?.todo.filter((todo) => !todo.completed) ?? [];

  useEffect(() => {
    if (isTodayTodosError || isUpcomingTodosError) {
      toast('To-do를 불러오지 못했어요', { icon: 'info' });
    }
  }, [isTodayTodosError, isUpcomingTodosError]);

  const handleStart = ({ focusMinutes, breakMinutes, cycles, todoId }: FocusSetting) =>
    startSession.mutate(
      { focusMinutes, breakMinutes, repeatCount: cycles, todoId },
      {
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

  const shown =
    session && remainingSeconds !== null
      ? { session, remainingSeconds, disconnected, lastSeenAt }
      : expired && {
          session: expired.session,
          remainingSeconds: expired.session.phaseEndsAt
            ? Math.max(
                0,
                expired.session.phaseRemainingSeconds -
                  Math.round((lastSeenAt - expired.seenAt) / 1000),
              )
            : expired.session.phaseRemainingSeconds,
          disconnected: true,
          lastSeenAt: expired.seenAt,
        };
  const recoveryExpired = useRecoveryExpired(
    shown ? shown.disconnected : false,
    shown ? shown.lastSeenAt : 0,
  );

  if (shown) {
    const { session } = shown;
    const endedOnServer = async () =>
      (await refetch()).data?.session?.sessionId !== session.sessionId;
    const handleStop = async () => {
      try {
        await updateStatus.mutateAsync({ sessionId: session.sessionId, action: 'STOP' });
      } catch (error) {
        if (!(await endedOnServer())) {
          toast('집중을 종료하지 못했어요. 다시 시도해 주세요', { icon: 'info' });
          throw error;
        }
      }
      navigate(`/focus/${session.sessionId}/result`);
    };

    return (
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-24 py-48">
        {shown.disconnected && (
          <DisconnectedBanner lastSeenAt={shown.lastSeenAt} recoveryExpired={recoveryExpired} />
        )}
        <FocusStage
          session={session}
          remainingSeconds={shown.remainingSeconds}
          disconnected={shown.disconnected}
          recoveryExpired={recoveryExpired}
          onPause={() =>
            updateStatus.mutate(
              { sessionId: session.sessionId, action: 'PAUSE' },
              {
                onError: () => toast('일시정지하지 못했어요. 다시 시도해 주세요', { icon: 'info' }),
              },
            )
          }
          onResume={() =>
            updateStatus.mutate(
              { sessionId: session.sessionId, action: 'RESUME' },
              { onError: () => toast('재개하지 못했어요. 다시 시도해 주세요', { icon: 'info' }) },
            )
          }
          onStop={handleStop}
          onExtend={(extensionMinute) =>
            extendSession.mutate(
              { sessionId: session.sessionId, extensionMinute },
              { onError: () => toast('연장하지 못했어요. 다시 시도해 주세요', { icon: 'info' }) },
            )
          }
          onComplete={() =>
            updateStatus.mutate(
              { sessionId: session.sessionId, action: 'COMPLETE' },
              {
                onSuccess: () => navigate(`/focus/${session.sessionId}/result`),
                onError: async () => {
                  if (await endedOnServer()) navigate(`/focus/${session.sessionId}/result`);
                  else toast('집중을 마치지 못했어요. 다시 시도해 주세요', { icon: 'info' });
                },
              },
            )
          }
          pending={extendSession.isPending || updateStatus.isPending}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-24 pt-64 pb-48">
      {isError && !session && (
        <Banner
          tone="danger"
          action={
            <button
              type="button"
              className="shrink-0 cursor-pointer text-label-bold underline underline-offset-2"
              onClick={() => void refetch()}
            >
              다시 시도
            </button>
          }
        >
          집중 정보를 불러오지 못했어요.
        </Banner>
      )}
      {isPending && (
        <>
          <h1 className="text-heading-1 text-text-primary">집중 시작</h1>
          <SetupCardSkeleton />
        </>
      )}
      {data && !updateStatus.isPending && (
        <>
          <h1 className="text-heading-1 text-text-primary">집중 시작</h1>
          <SetupCard
            key={initialTodoId ?? 'none'}
            today={todayList}
            upcoming={upcomingList}
            onAddTodo={() => navigate('/todo')}
            onStart={handleStart}
            pending={startSession.isPending}
            todosLoading={isTodayTodosPending || isUpcomingTodosPending}
            initialTodoId={initialTodoId}
            linkedTodo={linkedTodo?.completed ? null : linkedTodo}
          />
        </>
      )}
    </div>
  );
}

function useRecoveryExpired(disconnected: boolean, lastSeenAt: number) {
  const [expiredAt, setExpiredAt] = useState<number | null>(null);
  useEffect(() => {
    if (!disconnected) return;
    const timer = setTimeout(() => setExpiredAt(lastSeenAt), lastSeenAt + RECOVERY_MS - Date.now());
    return () => clearTimeout(timer);
  }, [disconnected, lastSeenAt]);
  return disconnected && expiredAt === lastSeenAt;
}

function DisconnectedBanner({
  lastSeenAt,
  recoveryExpired,
}: {
  lastSeenAt: number;
  recoveryExpired: boolean;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const leftSeconds = Math.max(0, Math.ceil((lastSeenAt + RECOVERY_MS - now) / 1000));
  const left = `${Math.floor(leftSeconds / 60)}:${String(leftSeconds % 60).padStart(2, '0')}`;

  return (
    <Banner tone="warning" icon="wifi-off" className="w-[720px]">
      {!recoveryExpired && leftSeconds > 0
        ? `연결이 끊어졌어요. ${left} 안에 다시 연결되면 집중을 이어갈 수 있어요.`
        : '연결이 끊어졌어요. 다시 연결되면 결과를 확인할 수 있어요.'}
    </Banner>
  );
}
