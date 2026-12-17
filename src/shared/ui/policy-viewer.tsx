import type { ReactNode } from 'react';

import { Button } from './button';
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './dialog';

export type PolicyViewerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  meta: string;
  content: ReactNode;
  // 문서를 다 읽은 자리에서 바로 동의할 수 있게 한다. 닫기만 하면 동의하지 않는다.
  onAgree: () => void;
};

export function PolicyViewer({
  open,
  onOpenChange,
  title,
  meta,
  content,
  onAgree,
}: PolicyViewerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{meta}</DialogDescription>
        </DialogHeader>
        <div className="h-[240px] overflow-y-auto rounded-lg bg-bg-soft p-20 text-body text-text-primary">
          {content}
        </div>
        <DialogActions>
          <DialogClose asChild>
            <Button>닫기</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="primary" onClick={onAgree}>
              동의하고 닫기
            </Button>
          </DialogClose>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
