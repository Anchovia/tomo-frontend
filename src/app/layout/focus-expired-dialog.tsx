import { useNavigate } from 'react-router';

import { clearLostFocusSession, useFocusSessionConnection } from '@/features/focus-session';
import { ConfirmDialog } from '@/shared/ui';

export function FocusExpiredDialog() {
  const navigate = useNavigate();
  const { expired } = useFocusSessionConnection();

  return (
    <ConfirmDialog
      open={expired !== null}
      onOpenChange={(open) => {
        if (!open) {
          navigate(`/focus/${expired?.session.sessionId}/result`);
          clearLostFocusSession();
        }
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
      onConfirm={() => {}}
    />
  );
}
