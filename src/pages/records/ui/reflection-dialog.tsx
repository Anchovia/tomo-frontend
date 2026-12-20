import { useRef } from 'react';

import {
  type FocusReflection,
  ReflectionForm,
  type ReflectionFormValues,
  toReflectionFormValues,
} from '@/features/reflection';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  IconButton,
} from '@/shared/ui';

type ReflectionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: string;
  recordId: number | null;
  reflection?: FocusReflection;
  onSubmit: (values: ReflectionFormValues) => Promise<void>;
};

export function ReflectionDialog({
  open,
  onOpenChange,
  description,
  recordId,
  reflection,
  onSubmit,
}: ReflectionDialogProps) {
  const openerRef = useRef<Element | null>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[600px]"
        onOpenAutoFocus={() => {
          openerRef.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
        }}
      >
        <DialogHeader className="flex-row items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <DialogTitle>{reflection ? '집중 회고 수정' : '집중 회고 작성'}</DialogTitle>
            <DialogDescription className="wrap-break-word">{description}</DialogDescription>
          </div>
          <DialogClose asChild>
            <IconButton icon="close" aria-label="닫기" />
          </DialogClose>
        </DialogHeader>
        <ReflectionForm
          key={recordId ?? 'new'}
          mode="edit"
          defaultValues={reflection ? toReflectionFormValues(reflection) : undefined}
          onSubmit={onSubmit}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
