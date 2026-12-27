import { zodResolver } from '@hookform/resolvers/zod';
import { useId, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Category } from '@/entities/todo';
import { cn } from '@/shared/lib';
import { Button, ConfirmDialog, EmptyState, Input } from '@/shared/ui';

import {
  CATEGORY_NAME_MAX_LENGTH,
  type CategoryNameValues,
  createCategoryNameSchema,
  getCategoryFailureMessage,
} from '../model/category';
import { CategoryRow } from './category-row';
import { CategoryRowEditor } from './category-row-editor';

export type CategoryManagerProps = {
  categories: Category[];
  status?: 'loading' | 'error' | 'ready';
  onRetry?: () => void;
  onAdd: (name: string) => Promise<void> | void;
  onRename: (category: Category, name: string) => Promise<void> | void;
  onDelete: (category: Category) => Promise<void> | void;
  className?: string;
};

export function CategoryManager({
  categories,
  status = 'ready',
  onRetry,
  onAdd,
  onRename,
  onDelete,
  className,
}: CategoryManagerProps) {
  const inputId = useId();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const names = useMemo(() => categories.map((category) => category.name), [categories]);
  const schema = useMemo(() => createCategoryNameSchema(names), [names]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryNameValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  });

  const submit = handleSubmit(async ({ name }) => {
    try {
      await onAdd(name);
      reset();
    } catch (error) {
      setError('name', { message: getCategoryFailureMessage(error) });
    }
  });

  return (
    <div className={cn('flex flex-col gap-24', className)}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-8">
        <label htmlFor={inputId} className="text-label-bold text-text-primary">
          새 카테고리
        </label>

        <div className="flex items-start gap-8">
          <Input
            id={inputId}
            placeholder="예: 토익, 졸업 작품"
            className="flex-1"
            status={errors.name ? 'error' : 'default'}
            helper={
              errors.name?.message ?? `1~${CATEGORY_NAME_MAX_LENGTH}자 · 같은 이름은 만들 수 없어요`
            }
            {...register('name')}
          />

          <Button type="submit" icon="plus" disabled={isSubmitting}>
            추가
          </Button>
        </div>
      </form>

      {status === 'error' && (
        <EmptyState
          role="alert"
          icon="info"
          title="카테고리를 불러오지 못했어요"
          action={onRetry && <Button onClick={onRetry}>다시 시도</Button>}
        />
      )}

      {categories.length > 0 && (
        <ul
          aria-label="카테고리 목록"
          className={cn(
            'max-h-[168px] overflow-y-auto',
            '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
          )}
        >
          {categories.map((category) => (
            <li key={category.categoryId}>
              {editingId === category.categoryId ? (
                <CategoryRowEditor
                  defaultName={category.name}
                  otherNames={names.filter((name) => name !== category.name)}
                  onSave={async (name) => {
                    await onRename(category, name);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <CategoryRow
                  name={category.name}
                  todoCount={category.todoCount}
                  onEdit={() => setEditingId(category.categoryId)}
                  onDelete={() => {
                    setDeleteError(null);
                    setDeleting(category);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`'${deleting?.name}' 카테고리를 삭제할까요?`}
        description={
          <>
            이 카테고리의 To-do {deleting?.todoCount ?? 0}개는 지워지지 않고 '없음'으로 옮겨져요.
            {deleteError && (
              <span role="alert" className="mt-8 block text-text-danger">
                {deleteError}
              </span>
            )}
          </>
        }
        cancelLabel="취소"
        confirmLabel="삭제하기"
        onConfirm={async () => {
          if (!deleting) return;
          setDeleteError(null);
          try {
            await onDelete(deleting);
          } catch (error) {
            setDeleteError(getCategoryFailureMessage(error));
            throw error;
          }
        }}
      />
    </div>
  );
}
