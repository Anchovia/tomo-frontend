import { Navigate, useNavigate, useParams } from 'react-router';

import { isFocusSessionNotFound, useFocusSessionDetail } from '@/entities/record';
import { isApiError } from '@/shared/api';
import { Button, EmptyState } from '@/shared/ui';

import { FocusResultSkeleton } from './focus-result-skeleton';
import { FocusResultView } from './focus-result-view';

export function FocusResultPage() {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const sessionQuery = useFocusSessionDetail(sessionId ?? null);

  const renderContent = () => {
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
          title="집중 결과를 찾을 수 없어요"
          action={<Button onClick={() => navigate('/records')}>기록으로</Button>}
        />
      ) : (
        <EmptyState
          icon="clock"
          title="집중 결과를 불러오지 못했어요"
          action={<Button onClick={() => void sessionQuery.refetch()}>다시 시도</Button>}
        />
      );
    }
    if (!sessionQuery.data) {
      return <FocusResultSkeleton />;
    }
    if (sessionQuery.data.recordId !== null) {
      return <Navigate to={`/records/${sessionQuery.data.sessionId}`} replace />;
    }
    return <FocusResultView session={sessionQuery.data} />;
  };

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-24 pt-48 pb-[96px]">
      {renderContent()}
    </div>
  );
}
