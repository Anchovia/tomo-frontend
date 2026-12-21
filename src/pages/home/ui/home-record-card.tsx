import { useNavigate } from 'react-router';

import { type FocusSessionListItem, RecordRow, toFocusRecordSummary } from '@/entities/record';
import { Button, Card, CardHeader, EmptyState } from '@/shared/ui';

import { RowsSkeleton } from './home-todo-card';

const MAX_ROWS = 3;

export type HomeRecordCardProps = {
  sessions: FocusSessionListItem[] | undefined;
  isError: boolean;
  onRetry: () => void;
};

export function HomeRecordCard({ sessions, isError, onRetry }: HomeRecordCardProps) {
  const navigate = useNavigate();

  const renderBody = () => {
    if (isError && !sessions) {
      return (
        <EmptyState
          icon="clock"
          title="집중 기록을 불러오지 못했어요"
          action={<Button onClick={onRetry}>다시 시도</Button>}
        />
      );
    }
    if (!sessions) return <RowsSkeleton />;
    if (sessions.length === 0) {
      return <EmptyState icon="clock" title="이번 주 집중 기록이 아직 없어요" />;
    }
    return (
      <ul>
        {sessions.slice(0, MAX_ROWS).map((session) => (
          <li key={session.sessionId}>
            <RecordRow
              record={toFocusRecordSummary(session)}
              onOpen={() => navigate(`/records/${session.sessionId}`)}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <Card className="gap-16">
      <CardHeader
        title="최근 학습 기록"
        action={
          <Button variant="ghost" onClick={() => navigate('/records')}>
            전체 보기
          </Button>
        }
      />
      {renderBody()}
    </Card>
  );
}
