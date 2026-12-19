import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { cn } from '@/shared/lib';
import { Button, DatePicker, Input, Select, SelectItem } from '@/shared/ui';

import { EMPTY_TODO_FORM, todoFormSchema, TodoFormValues } from '../model/todo-form';

const PRIORITY_OPTIONS = [
  { value: 'HIGH', label: '높음' },
  { value: 'MEDIUM', label: '보통' },
  { value: 'LOW', label: '낮음' },
] as const;

export type TodoFormProps = {
  mode: 'create' | 'edit';
  categories: { categoryId: number; name: string }[];
  categoriesLoaded: boolean;
  defaultValues?: TodoFormValues;
  onSubmit: (values: TodoFormValues) => Promise<void> | void;
  onCancel: () => void;
  className?: string;
};

function RequiredLabel({ children }: { children: string }) {
  return (
    <>
      {children} <span aria-hidden>*</span>
    </>
  );
}

export function TodoForm({
  mode,
  categories,
  categoriesLoaded,
  defaultValues = EMPTY_TODO_FORM,
  onSubmit,
  onCancel,
  className,
}: TodoFormProps) {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues,
    // 서버 값이 바뀌면 입력되지 않은 칸만 최신 값으로 바꾼다
    // 입력중인 칸은 그래도 두어 다시 마운트할 때처럼 입력이 사라지지 않는다
    values: defaultValues,
    resetOptions: { keepDirtyValues: true },
  });

  const noCategories = categoriesLoaded && categories.length === 0;

  useEffect(() => {
    if (!categoriesLoaded) return;
    const current = getValues('categoryName');
    if (current && !categories.some((category) => category.name === current)) {
      setValue('categoryName', '', { shouldDirty: true });
    }
  }, [categories, categoriesLoaded, getValues, setValue]);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className={cn('flex flex-col gap-20', className)}
    >
      <Input
        label={<RequiredLabel>제목</RequiredLabel>}
        placeholder="할 일을 입력해 주세요"
        aria-required
        status={errors.title ? 'error' : 'default'}
        helper={errors.title?.message}
        {...register('title')}
      />

      <div className="grid grid-cols-2 items-start gap-x-16 gap-y-20">
        <Controller
          control={control}
          name="categoryName"
          render={({ field }) => (
            <Select
              label={<RequiredLabel>카테고리</RequiredLabel>}
              placeholder={noCategories ? '없음' : '카테고리 선택'}
              value={field.value}
              onValueChange={field.onChange}
              disabled={noCategories}
              status={errors.categoryName ? 'error' : 'default'}
              helper={
                errors.categoryName?.message ??
                (noCategories ? '사이드바의 + 로 카테고리를 먼저 만들어 주세요.' : undefined)
              }
            >
              {categories.map((category) => (
                <SelectItem key={category.categoryId} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </Select>
          )}
        />

        <Controller
          control={control}
          name="priority"
          render={({ field }) => (
            <Select label="우선순위" value={field.value} onValueChange={field.onChange}>
              {PRIORITY_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </Select>
          )}
        />

        <Controller
          control={control}
          name="dueDate"
          render={({ field }) => (
            <DatePicker
              label={<RequiredLabel>마감일</RequiredLabel>}
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              ref={field.ref}
              minDate={new Date()}
              status={errors.dueDate ? 'error' : 'default'}
              helper={errors.dueDate?.message}
            />
          )}
        />

        <Input
          inputMode="numeric"
          label={<RequiredLabel>예상 소요 시간</RequiredLabel>}
          placeholder="25"
          trailingIcon="clock"
          aria-required
          status={errors.estimatedMinutes ? 'error' : 'default'}
          helper={errors.estimatedMinutes?.message}
          {...register('estimatedMinutes')}
        />
      </div>

      <Input
        type="time"
        label="알림 시간"
        placeholder="알림 없음"
        trailingIcon="bell"
        className="[&_input::-webkit-calendar-picker-indicator]:hidden"
        onClick={(event) => event.currentTarget.showPicker?.()}
        helper="알림은 서비스 안에서만 보내요. 집중 중에는 목록에만 쌓여요."
        {...register('alarmTime')}
      />

      <div className="flex justify-end gap-8">
        <Button type="button" onClick={onCancel}>
          취소
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {mode === 'create' ? '등록' : '저장'}
        </Button>
      </div>
    </form>
  );
}
