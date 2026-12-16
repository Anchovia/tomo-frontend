import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';

import { cn } from '@/shared/lib';
import { IconButton, Input } from '@/shared/ui';

import { getCategoryErrorMessage } from '../api/category-query';
import { CategoryNameValues, createCategoryNameSchema } from '../model/category';

export type CategoryRowEditorProps = {
  defaultName: string;
  otherNames: string[];
  onSave: (name: string) => Promise<void> | void;
  onCancel: () => void;
  className?: string;
};

export function CategoryRowEditor({
  defaultName,
  otherNames,
  onSave,
  onCancel,
  className,
}: CategoryRowEditorProps) {
  const schema = useMemo(() => createCategoryNameSchema(otherNames), [otherNames]);

  const {
    register,
    handleSubmit,
    setFocus,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryNameValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: defaultName },
  });

  useEffect(() => {
    setFocus('name', { shouldSelect: true });
  }, [setFocus]);

  const submit = handleSubmit(async ({ name }) => {
    if (name === defaultName) {
      onCancel();
      return;
    }
    try {
      await onSave(name);
    } catch (error) {
      setError('name', { message: getCategoryErrorMessage(error) });
    }
  });

  return (
    <form
      noValidate
      onSubmit={submit}
      data-category-editor=""
      className={cn(
        'flex flex-col justify-center border-b border-border-subtle',
        errors.name ? 'py-4' : 'h-48',
        className,
      )}
    >
      <div className="flex items-center gap-8">
        <Input
          aria-label={`${defaultName} 새 이름`}
          className="flex-1 [&>div]:h-40"
          status={errors.name ? 'error' : 'default'}
          helper={errors.name?.message}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              onCancel();
            }
          }}
          {...register('name')}
        />
        <IconButton type="submit" icon="check" aria-label="저장" disabled={isSubmitting} />
        <IconButton icon="close" aria-label="취소" onClick={onCancel} />
      </div>
    </form>
  );
}
