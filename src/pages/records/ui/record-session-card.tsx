import { type FocusSessionDetail, formatClock } from '@/entities/record';
import { Card, CardHeader } from '@/shared/ui';

import { RecordInfoRow } from './record-info-row';

type RecordSessionCardProps = {
  session: FocusSessionDetail;
};

export function RecordSessionCard({ session }: RecordSessionCardProps) {
  return (
    <Card className="min-w-0 flex-1 gap-8 px-32 py-24">
      <CardHeader title="세션 정보" />
      <dl className="flex flex-col gap-8">
        <RecordInfoRow label="시작 시각">{formatClock(session.startedAt)}</RecordInfoRow>
        <RecordInfoRow label="종료 시각">{formatClock(session.endedAt)}</RecordInfoRow>
        <RecordInfoRow
          label="연결 To-do"
          className={session.todoTitle === null ? undefined : 'text-body-bold text-accent-tomato'}
        >
          {session.todoTitle ?? '없음'}
        </RecordInfoRow>
        <RecordInfoRow label="설정">
          {session.focusMinutes}분 집중 · {session.breakMinutes}분 휴식 · {session.repeatCount}회
        </RecordInfoRow>
      </dl>
    </Card>
  );
}
