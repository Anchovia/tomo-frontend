import { useNavigate, useParams } from 'react-router';

import { isFocusSessionNotFound, useFocusSessionDetail } from '@/entities/record';
import { Button, EmptyState } from '@/shared/ui';

import { RecordDetailSkeleton } from './record-detail-skeleton';
import { RecordDetailView } from './record-detail-view';

export function RecordDetailPage() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const sessionQuery = useFocusSessionDetail(sessionId ?? null);

  const renderDetail = () => {
    if (sessionQuery.isError) {
      return isFocusSessionNotFound(sessionQuery.error) ? (
        <EmptyState
          icon="clock"
          title="집중 기록을 찾을 수 없어요"
          action={<Button onClick={() => navigate('/records')}>목록으로</Button>}
        />
      ) : (
        <EmptyState
          icon="clock"
          title="집중 기록을 불러오지 못했어요"
          action={<Button onClick={() => void sessionQuery.refetch()}>다시 시도</Button>}
        />
      );
    }
    if (!sessionQuery.data) {
      return <RecordDetailSkeleton />;
    }
    return <RecordDetailView session={sessionQuery.data} />;
  };

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-24 pt-48 pb-[96px]">
      <Button
        variant="ghost"
        icon="chevron-left"
        onClick={() => navigate('/records')}
        className="self-start"
      >
        집중 기록
      </Button>
      {renderDetail()}
    </div>
  );
}
