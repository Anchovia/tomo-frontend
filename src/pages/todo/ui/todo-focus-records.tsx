import { Link as RouterLink } from 'react-router';

import { RecordRow, toFocusRecordSummary, useFocusSessionList } from '@/entities/record';
import { Card, CardAction, CardHeader } from '@/shared/ui';

type TodoFocusRecordsProps = {
  todoId: number;
};

export function TodoFocusRecords({ todoId }: TodoFocusRecordsProps) {
  const recordsQuery = useFocusSessionList({ todoId });
  // 상세에서는 첫 페이지만 보여 주고, 나머지는 기록 화면에서 본다
  const sessions = recordsQuery.data?.pages[0]?.session ?? [];

  const renderBody = () => {
    if (recordsQuery.isError) {
      return <p className="py-24 text-label text-text-secondary">기록을 불러오지 못했어요.</p>;
    }
    if (!recordsQuery.data) {
      return <p className="py-24 text-label text-text-secondary">불러오는 중…</p>;
    }
    if (sessions.length === 0) {
      return (
        <p className="py-24 text-label text-text-secondary">
          아직 이 할 일로 집중한 기록이 없어요.
        </p>
      );
    }
    return (
      <ul>
        {sessions.map((session) => (
          <li key={session.sessionId}>
            <RecordRow record={toFocusRecordSummary(session)} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Card className="gap-16">
      <CardHeader
        title="이 할 일로 집중한 기록"
        action={
          <CardAction asChild>
            <RouterLink to="/records">기록에서 보기</RouterLink>
          </CardAction>
        }
      />
      {renderBody()}
    </Card>
  );
}
