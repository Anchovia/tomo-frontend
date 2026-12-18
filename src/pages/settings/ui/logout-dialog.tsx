import { useNavigate } from 'react-router';

import { ConfirmDialog } from '@/shared/ui';

import { useLogout } from '../api/account-api';

export type LogoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function LogoutDialog({ open, onOpenChange }: LogoutDialogProps) {
  const navigate = useNavigate();
  const logout = useLogout();

  // 서버 요청이 실패해도 이 기기의 토큰은 지워져 비로그인 상태가 되므로 로그인 화면으로 보낸다.
  // 안내는 탈퇴 완료처럼 로그인 화면이 한 번만 보여 준다.
  const handleConfirm = async () => {
    let notice = '로그아웃했어요';
    try {
      await logout.mutateAsync();
    } catch {
      notice = '이 기기에서는 로그아웃했지만 서버에 알리지 못했어요';
    }
    await navigate('/login', { replace: true, state: { notice } });
  };

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="로그아웃할까요?"
      description="다시 로그인하면 기록을 그대로 이어서 볼 수 있어요."
      confirmLabel="로그아웃"
      cancelLabel="취소"
      onConfirm={handleConfirm}
    />
  );
}
