import {
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui';

import { CategoryManager, type CategoryManagerProps } from './category-manager';

export type CategoryManagerDialogProps = CategoryManagerProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CategoryManagerDialog({
  open,
  onOpenChange,
  ...managerProps
}: CategoryManagerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onEscapeKeyDown={(event) => {
          if (event.target instanceof Element && event.target.closest('[data-category-editor]')) {
            event.preventDefault();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>카테고리 관리</DialogTitle>
          <DialogDescription>
            To-do를 묶을 카테고리를 직접 만들어요. 카테고리를 지워도 To-do는 지워지지 않고
            '없음'으로 옮겨져요.
          </DialogDescription>
        </DialogHeader>

        <CategoryManager {...managerProps} />

        <DialogActions>
          <DialogClose asChild>
            <Button variant="primary">완료</Button>
          </DialogClose>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
