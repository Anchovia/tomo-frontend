import { Fragment, useRef } from 'react';
import { useBlocker, useNavigate } from 'react-router';

import {
  FOCUS_RECORD_RESULT_LABEL,
  type FocusSessionDetail,
  formatRecordDay,
  formatTimeRange,
  NO_TODO_TITLE,
  toFocusSessionStats,
} from '@/entities/record';
import {
  getReflectionErrorMessage,
  ReflectionForm,
  type ReflectionFormValues,
  toReflectionRequest,
  useCreateFocusReflection,
} from '@/features/reflection';
import { Badge, Card, CardHeader, ConfirmDialog, Stat, toast } from '@/shared/ui';

type FocusResultViewProps = {
  session: FocusSessionDetail;
};

export function FocusResultView({ session }: FocusResultViewProps) {
  const navigate = useNavigate();
  const createReflection = useCreateFocusReflection();
  const leavingRef = useRef(false);
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !leavingRef.current && currentLocation.pathname !== nextLocation.pathname,
  );

  const stats = toFocusSessionStats(session);

  const goToRecord = () => {
    leavingRef.current = true;
    navigate(`/records/${session.sessionId}`, { replace: true });
  };

  const handleSubmit = async (values: ReflectionFormValues) => {
    try {
      await createReflection.mutateAsync({
        sessionId: session.sessionId,
        ...toReflectionRequest(values),
      });
    } catch (error) {
      if (!leavingRef.current) toast(getReflectionErrorMessage(error), { icon: 'info' });
      return;
    }
    if (leavingRef.current) return;
    goToRecord();
  };

  return (
    <>
      <div className="flex flex-col items-start gap-8">
        {session.status === 'COMPLETED' ? (
          <Badge tone="success">{session.repeatCount}회 모두 완료</Badge>
        ) : (
          <Badge>{FOCUS_RECORD_RESULT_LABEL[session.status]}</Badge>
        )}
        <h1 className="text-heading-1 text-text-primary">집중을 마쳤어요</h1>
        <p className="max-w-full text-body wrap-break-word text-text-secondary">
          {session.todoTitle ?? NO_TODO_TITLE} · {formatRecordDay(session.startedAt)}{' '}
          {formatTimeRange(session.startedAt, session.endedAt)}
        </p>
      </div>

      <Card className="flex-row gap-24">
        {stats.map((stat, index) => (
          <Fragment key={stat.label}>
            {index > 0 && <div className="w-px self-stretch bg-border-subtle" />}
            <Stat label={stat.label} value={stat.value} className="min-w-0 flex-1" />
          </Fragment>
        ))}
      </Card>

      <Card className="gap-24">
        <CardHeader title="집중 회고" />
        <ReflectionForm
          key={session.sessionId}
          mode="create"
          onSubmit={handleSubmit}
          onCancel={goToRecord}
        />
      </Card>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && !leavingRef.current) blocker.reset?.();
        }}
        title="회고를 작성하지 않고 나갈까요?"
        description="회고는 기록 상세에서도 쓸 수 있어요."
        confirmLabel="나가기"
        cancelLabel="계속 쓰기"
        onConfirm={() => {
          leavingRef.current = true;
          blocker.proceed?.();
        }}
      />
    </>
  );
}
