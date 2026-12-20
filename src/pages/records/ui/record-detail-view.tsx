import { useState } from 'react';

import {
  FOCUS_RECORD_RESULT_LABEL,
  type FocusSessionDetail,
  formatTimeRange,
  NO_TODO_TITLE,
  toFocusSessionStats,
} from '@/entities/record';
import {
  type FocusReflection,
  getReflectionErrorMessage,
  type ReflectionFormValues,
  toReflectionRequest,
  useCreateFocusReflection,
  useUpdateFocusReflection,
} from '@/features/reflection';
import { formatPeriodLabel } from '@/shared/lib';
import { Badge, toast } from '@/shared/ui';

import { RecordReflectionCard } from './record-reflection-card';
import { RecordSessionCard } from './record-session-card';
import { RecordStats } from './record-stats';
import { ReflectionDialog } from './reflection-dialog';

type RecordDetailViewProps = {
  session: FocusSessionDetail;
};

export function RecordDetailView({ session }: RecordDetailViewProps) {
  const createReflection = useCreateFocusReflection();
  const updateReflection = useUpdateFocusReflection();
  const [dialog, setDialog] = useState<{ reflection?: FocusReflection } | null>(null);
  const [focusEdit, setFocusEdit] = useState(false);

  const title = session.todoTitle ?? NO_TODO_TITLE;
  const when = `${formatPeriodLabel(new Date(session.startedAt), 'day')} ${formatTimeRange(session.startedAt, session.endedAt)}`;
  const stats = toFocusSessionStats(session);

  const handleSubmit = async (values: ReflectionFormValues) => {
    try {
      if (session.recordId === null) {
        await createReflection.mutateAsync({
          sessionId: session.sessionId,
          ...toReflectionRequest(values),
        });
        setFocusEdit(true);
      } else {
        await updateReflection.mutateAsync({
          recordId: session.recordId,
          ...toReflectionRequest(values),
        });
      }
    } catch (error) {
      toast(getReflectionErrorMessage(error), { icon: 'info' });
      return;
    }
    setDialog(null);
  };

  return (
    <>
      <div className="flex flex-col items-start gap-8">
        <Badge tone={session.status === 'COMPLETED' ? 'success' : 'neutral'}>
          {FOCUS_RECORD_RESULT_LABEL[session.status]}
        </Badge>
        <h1 className="max-w-full text-heading-1 wrap-break-word text-text-primary">{title}</h1>
        <p className="text-body text-text-secondary">{when}</p>
      </div>

      <RecordStats stats={stats} />

      <div className="flex items-stretch gap-24">
        <RecordSessionCard session={session} />
        <RecordReflectionCard
          recordId={session.recordId}
          focusEdit={focusEdit}
          onWrite={() => setDialog({})}
          onEdit={(reflection) => setDialog({ reflection })}
        />
      </div>

      <ReflectionDialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
        description={`${title} · ${when}`}
        recordId={dialog?.reflection ? session.recordId : null}
        reflection={dialog?.reflection}
        onSubmit={handleSubmit}
      />
    </>
  );
}
