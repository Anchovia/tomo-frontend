import z from 'zod';

import type { FocusDistraction, FocusReflection } from './focus-reflection';

export const DISTRACTIONS = [
  '스마트폰·SNS',
  '주변 소음',
  '피로·졸림',
  '다른 생각·걱정',
  '사람의 방해',
  '기타',
] as const;

export const reflectionFormSchema = z
  .object({
    focusScore: z.string().min(1, '집중도를 골라 주세요.'),
    distractions: z.array(z.enum(DISTRACTIONS)),
    otherDistraction: z.string(),
    comment: z.string(),
  })
  // 기타를 껐다 켜도 입력은 남기고, 제출할 때만 비운다.
  .transform((values) =>
    values.distractions.includes('기타') ? values : { ...values, otherDistraction: '' },
  );

export type ReflectionFormValues = z.infer<typeof reflectionFormSchema>;

export const EMPTY_REFLECTION_FORM: ReflectionFormValues = {
  focusScore: '',
  distractions: [],
  otherDistraction: '',
  comment: '',
};

export const DISTRACTION_LABEL: Record<FocusDistraction, (typeof DISTRACTIONS)[number]> = {
  SMARTPHONE_SNS: '스마트폰·SNS',
  NOISE: '주변 소음',
  FATIGUE: '피로·졸림',
  DISTRACTING_THOUGHTS: '다른 생각·걱정',
  OTHERS_INTERRUPTION: '사람의 방해',
  OTHER: '기타',
};

const DISTRACTION_CODES = Object.keys(DISTRACTION_LABEL) as FocusDistraction[];

export function toReflectionRequest(values: ReflectionFormValues) {
  return {
    focusScore: Number(values.focusScore),
    distractions: DISTRACTION_CODES.filter((code) =>
      values.distractions.includes(DISTRACTION_LABEL[code]),
    ),
    otherDistraction: values.otherDistraction,
    note: values.comment,
  };
}

export function toReflectionFormValues(reflection: FocusReflection): ReflectionFormValues {
  return {
    focusScore: String(reflection.focusScore),
    distractions: reflection.distractions.map((code) => DISTRACTION_LABEL[code]),
    otherDistraction: reflection.otherDistraction ?? '',
    comment: reflection.note ?? '',
  };
}
