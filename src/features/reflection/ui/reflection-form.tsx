import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { Button, Chip, ChipGroup, Input } from '@/shared/ui';

import {
  DISTRACTIONS,
  EMPTY_REFLECTION_FORM,
  reflectionFormSchema,
  type ReflectionFormValues,
} from '../model/reflection-form';

export type ReflectionFormProps = {
  mode: 'create' | 'edit';
  defaultValues?: ReflectionFormValues;
  onSubmit: (values: ReflectionFormValues) => Promise<void> | void;
  onCancel: () => void;
};

export function ReflectionForm({ mode, defaultValues, onSubmit, onCancel }: ReflectionFormProps) {
  const id = useId();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReflectionFormValues>({
    resolver: zodResolver(reflectionFormSchema),
    defaultValues: defaultValues ?? EMPTY_REFLECTION_FORM,
  });
  const distractions = useWatch({ control, name: 'distractions' });
  const otherDistractionField = register('otherDistraction');

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-24">
      <div className="flex flex-col gap-12">
        <p id={`${id}-score`} className="text-label-bold text-text-primary">
          집중도 <span className="text-text-danger">*</span>
        </p>
        <div className="flex items-center gap-8">
          <span className="text-caption text-text-muted">낮음</span>
          <Controller
            control={control}
            name="focusScore"
            render={({ field }) => (
              <ChipGroup
                type="single"
                aria-labelledby={`${id}-score`}
                aria-required
                value={field.value}
                onValueChange={field.onChange}
              >
                {['1', '2', '3', '4', '5'].map((score) => (
                  <Chip key={score} value={score} className="w-[56px] justify-center">
                    {score}
                  </Chip>
                ))}
              </ChipGroup>
            )}
          />
          <span className="text-caption text-text-muted">높음</span>
        </div>
        {errors.focusScore && (
          <p role="alert" className="text-caption text-text-danger">
            {errors.focusScore.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-12">
        <p id={`${id}-distractions`} className="text-label">
          <span className="text-label-bold text-text-primary">방해요소</span>
          <span className="text-text-muted"> · 여러 개 고를 수 있어요</span>
        </p>
        <Controller
          control={control}
          name="distractions"
          render={({ field }) => (
            <ChipGroup
              type="multiple"
              aria-labelledby={`${id}-distractions`}
              value={field.value}
              onValueChange={field.onChange}
            >
              {DISTRACTIONS.map((distraction) => (
                <Chip key={distraction} value={distraction}>
                  {distraction}
                </Chip>
              ))}
            </ChipGroup>
          )}
        />
        {distractions.includes('기타') && (
          <Input
            aria-label="기타 방해요소"
            status={errors.otherDistraction ? 'error' : 'default'}
            helper={errors.otherDistraction?.message}
            {...otherDistractionField}
          />
        )}
      </div>

      <Input
        label="한 줄 회고"
        status={errors.comment ? 'error' : 'default'}
        helper={
          errors.comment?.message ??
          (mode === 'edit' && defaultValues
            ? '집중 기록(시간)은 고칠 수 없고, 회고만 고칠 수 있어요.'
            : undefined)
        }
        {...register('comment')}
      />

      <div className="flex justify-end gap-8">
        <Button
          variant={mode === 'create' ? 'ghost' : 'secondary'}
          aria-disabled={mode === 'create' && isSubmitting}
          onClick={onCancel}
        >
          {mode === 'create' ? '건너뛰기' : '취소'}
        </Button>
        <Button type="submit" variant="primary" aria-disabled={isSubmitting}>
          {mode === 'create' ? '회고 저장' : '저장'}
        </Button>
      </div>
    </form>
  );
}
