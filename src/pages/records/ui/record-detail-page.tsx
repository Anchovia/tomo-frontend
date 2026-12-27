import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';

import { isFocusSessionNotFound, useFocusSessionDetail } from '@/entities/record';
import { isApiError } from '@/shared/api';
import { Button, EmptyState } from '@/shared/ui';

import { RecordDetailSkeleton } from './record-detail-skeleton';
import { RecordDetailView } from './record-detail-view';

export function RecordDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const sessionQuery = useFocusSessionDetail(sessionId ?? null);

  const goBack = () =>
    location.state?.fromList
      ? navigate(-1)
      : navigate({ pathname: '/records', search: searchParams.toString() });

  const renderDetail = () => {
    if (
      isApiError(sessionQuery.error) &&
      sessionQuery.error.code === 'FOCUS_SESSION_RECORD_NOT_READY'
    ) {
      return (
        <EmptyState
          icon="clock"
          title="아직 끝나지 않은 집중이에요"
          action={<Button onClick={() => navigate('/focus')}>집중 화면으로 돌아가기</Button>}
        />
      );
    }
    if (
      sessionQuery.isError &&
      (!sessionQuery.data || isFocusSessionNotFound(sessionQuery.error))
    ) {
      return isFocusSessionNotFound(sessionQuery.error) ? (
        <EmptyState
          icon="clock"
          title="집중 기록을 찾을 수 없어요"
          action={<Button onClick={goBack}>목록으로</Button>}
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
      <Button variant="ghost" icon="chevron-left" onClick={goBack} className="self-start">
        집중 기록
      </Button>
      {renderDetail()}
    </div>
  );
}
