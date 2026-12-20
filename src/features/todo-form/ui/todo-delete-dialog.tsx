import { ConfirmDialog } from '@/shared/ui';

type TodoDeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
};

export function TodoDeleteDialog(props: TodoDeleteDialogProps) {
  return (
    <ConfirmDialog
      {...props}
      title="To-do를 삭제할까요?"
      description="삭제한 To-do는 복구할 수 없어요. 이 할 일로 집중한 기록은 남고, 기록에는 To-do 이름이 그대로 보여요."
      cancelLabel="취소"
      confirmLabel="삭제하기"
    />
  );
}
