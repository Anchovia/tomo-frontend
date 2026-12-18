import { useState } from 'react';

import { getTodoCategoryLabel } from '@/entities/todo';
import {
  type ActiveFocusSession,
  Dial,
  type DialProps,
  PresetChip,
} from '@/features/focus-session';
import { cn } from '@/shared/lib';
import { Badge, Button, ConfirmDialog } from '@/shared/ui';

const DIAL_STATE: Record<ActiveFocusSession['status'], DialProps['state']> = {
  FOCUSING: 'focus',
  RESTING: 'break',
  PAUSED: 'paused',
  AWAITING_EXTENSION: 'done',
};

const EXTENSION_PRESETS = [5, 10, 25];

export type FocusStageProps = {
  session: ActiveFocusSession;
  remainingSeconds: number;
  disconnected: boolean;
  recoveryExpired?: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => Promise<unknown>;
  onExtend: (minutes: number) => void;
  onComplete: () => void;
  pending?: boolean;
};

export function FocusStage({
  session,
  remainingSeconds,
  disconnected,
  recoveryExpired,
  onPause,
  onResume,
  onStop,
  onExtend,
  onComplete,
  pending,
}: FocusStageProps) {
  const [extensionMinutes, setExtensionMinutes] = useState(10);
  const { status, currentCycle, totalCycles, breakMinutes, todoTitle, categoryName } = session;
  const resting = status === 'RESTING';
  const paused = status === 'PAUSED';
  const awaiting = status === 'AWAITING_EXTENSION';
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
  const seconds = String(remainingSeconds % 60).padStart(2, '0');

  const statusText = disconnected
    ? recoveryExpired
      ? '다시 연결되면 결과를 확인할 수 있어요'
      : '다시 연결되면 이어서 집중할 수 있어요'
    : paused
      ? '일시정지됨 · 일시정지 시간은 순공시간에서 빠져요'
      : resting
        ? '잠깐 쉬어가요. 휴식 시간은 순공시간에 포함되지 않아요'
        : status === 'FOCUSING' && currentCycle < totalCycles
          ? `다음: ${breakMinutes}분 휴식`
          : null;

  return (
    <div className="flex w-[720px] flex-col items-center gap-24 rounded-3xl bg-bg-soft px-80 py-48">
      <div className="flex flex-col items-center gap-8">
        <p className={cn('text-label-bold', resting ? 'text-text-success' : 'text-text-secondary')}>
          {resting
            ? `휴식 · 다음은 ${currentCycle + 1} / ${totalCycles}회차`
            : `${currentCycle} / ${totalCycles}회차`}
        </p>
        {todoTitle && (
          <div className="flex items-center gap-8">
            <p className="text-heading-2 text-text-primary">{todoTitle}</p>
            <Badge>{getTodoCategoryLabel(categoryName ?? '')}</Badge>
          </div>
        )}
      </div>
      <div className="size-[400px]">
        <div className="origin-top-left scale-125">
          <Dial
            state={disconnected && !awaiting ? 'paused' : DIAL_STATE[status]}
            minutes={remainingSeconds / 60}
          />
        </div>
      </div>
      {awaiting ? (
        <p className="text-heading-1 text-text-primary">{totalCycles}회차를 모두 마쳤어요</p>
      ) : (
        <p
          className={cn(
            'text-timer-xl',
            paused || disconnected ? 'text-text-muted' : 'text-text-primary',
          )}
        >
          {`${minutes}:${seconds}`}
        </p>
      )}
      {statusText && !awaiting && (
        <p
          className={cn(
            'text-label',
            disconnected ? 'text-text-warning' : paused ? 'text-text-secondary' : 'text-text-muted',
          )}
        >
          {statusText}
        </p>
      )}
      {awaiting && (
        <>
          <p className="text-label text-text-muted">
            조금 더 집중할까요? 연장한 시간도 오늘 기록에 더해져요.
          </p>
          <div className="flex gap-12">
            {EXTENSION_PRESETS.map((preset) => (
              <PresetChip
                key={preset}
                selected={extensionMinutes === preset}
                onClick={() => setExtensionMinutes(preset)}
              >
                {preset}분
              </PresetChip>
            ))}
          </div>
          <div className="flex gap-16">
            <Button
              variant="soft"
              size="lg"
              disabled={disconnected || pending}
              onClick={onComplete}
            >
              마치고 결과 보기
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={disconnected || pending}
              onClick={() => onExtend(extensionMinutes)}
            >
              {extensionMinutes}분 더 집중
            </Button>
          </div>
        </>
      )}
      {status !== 'AWAITING_EXTENSION' && (
        <div className="flex gap-16">
          {paused ? (
            <Button
              variant="primary"
              size="lg"
              icon="play"
              disabled={disconnected || pending}
              onClick={onResume}
            >
              재개
            </Button>
          ) : (
            <Button
              variant="soft"
              size="lg"
              icon="pause"
              disabled={disconnected || resting || pending}
              onClick={onPause}
            >
              일시정지
            </Button>
          )}
          <ConfirmDialog
            trigger={
              <Button variant="soft" size="lg" icon="stop" disabled={disconnected || pending}>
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
            onConfirm={onStop}
          />
        </div>
      )}
    </div>
  );
}
