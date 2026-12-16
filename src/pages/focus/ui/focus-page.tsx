import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  type FocusSetting,
  SetupCard,
  useActiveFocusSession,
  useRemainingSeconds,
  useStartFocusSession,
  useUpdateFocusSessionStatus,
} from '@/features/focus-session';
import { isApiError } from '@/shared/api';
import { Banner, ConfirmDialog, toast } from '@/shared/ui';

import { FocusStage } from './focus-stage';

const RECOVERY_MS = 5 * 60_000;

export function FocusPage() {
  const navigate = useNavigate();
  const { data, isError, fetchStatus, dataUpdatedAt, refetch } = useActiveFocusSession();
  const remainingSeconds = useRemainingSeconds();
  const startSession = useStartFocusSession();
  const updateStatus = useUpdateFocusSessionStatus();
  const session = data?.session ?? null;
  const disconnected = session !== null && (isError || fetchStatus === 'paused');

  const [lost, setLost] = useState<{ sessionId: string; seenAt: number } | null>(null);
  const [expiredSessionId, setExpiredSessionId] = useState<string | null>(null);
  if (session && disconnected && lost?.sessionId !== session.sessionId) {
    setLost({ sessionId: session.sessionId, seenAt: dataUpdatedAt });
  }
  if (lost && dataUpdatedAt > lost.seenAt) {
    if (!session) setExpiredSessionId(lost.sessionId);
    setLost(null);
  }

  const handleStart = ({ focusMinutes, breakMinutes, cycles, todoId }: FocusSetting) =>
    startSession.mutate(
      { focusMinutes, breakMinutes, repeatCount: cycles, todoId },
      {
        onError: (error) =>
          toast(
            isApiError(error) && error.code === 'FOCUS_SESSION_ALREADY_ACTIVE'
              ? '이미 진행 중인 집중이 있어요'
              : '집중을 시작하지 못했어요. 다시 시도해 주세요',
            { icon: 'info' },
          ),
      },
    );

  const dialog = (
    <ConfirmDialog
      open={expiredSessionId !== null}
      onOpenChange={(open) => {
        if (!open) setExpiredSessionId(null);
      }}
      title="연결이 끊겨 집중이 종료됐어요"
      description={
        <>
          5분 안에 연결이 복구되지 않아 세션이 자동으로 종료됐어요.
          <br />
          연결이 끊기기 전까지 집중한 시간은 기록돼요.
        </>
      }
      confirmLabel="확인"
      onConfirm={() => navigate(`/focus/${expiredSessionId}/result`)}
    />
  );

  if (session && remainingSeconds !== null) {
    const handleStop = async () => {
      try {
        await updateStatus.mutateAsync({ sessionId: session.sessionId, action: 'STOP' });
      } catch (error) {
        toast('집중을 종료하지 못했어요. 다시 시도해 주세요', { icon: 'info' });
        throw error;
      }
      navigate(`/focus/${session.sessionId}/result`);
    };

    return (
      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-24 py-48">
        {disconnected && <DisconnectedBanner lastSeenAt={dataUpdatedAt} />}
        <FocusStage
          session={session}
          remainingSeconds={remainingSeconds}
          disconnected={disconnected}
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
        />
        {dialog}
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-24 pt-64 pb-48">
      {isError && !data && (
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
      {data && !updateStatus.isPending && (
        <>
          <h1 className="text-heading-1 text-text-primary">집중 시작</h1>
          <SetupCard
            today={[]}
            upcoming={[]}
            onAddTodo={() => navigate('/todo')}
            onStart={handleStart}
            pending={startSession.isPending}
          />
        </>
      )}
      {dialog}
    </div>
  );
}

function DisconnectedBanner({ lastSeenAt }: { lastSeenAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const leftSeconds = Math.max(0, Math.ceil((lastSeenAt + RECOVERY_MS - now) / 1000));
  const left = `${Math.floor(leftSeconds / 60)}:${String(leftSeconds % 60).padStart(2, '0')}`;

  return (
    <Banner tone="warning" icon="wifi-off" className="w-[720px]">
      {`연결이 끊어졌어요. ${left} 안에 다시 연결되면 집중을 이어갈 수 있어요.`}
    </Banner>
  );
}
