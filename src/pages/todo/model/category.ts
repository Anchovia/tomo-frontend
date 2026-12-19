import z from 'zod';

export type Category = {
  categoryId: number;
  name: string;
  todoCount: number;
};

export const CATEGORY_NAME_MAX_LENGTH = 100;

export function createCategoryNameSchema(existingNames: string[]) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, '카테고리 이름을 입력해 주세요')
      .max(CATEGORY_NAME_MAX_LENGTH, `${CATEGORY_NAME_MAX_LENGTH}자 이내로 입력해 주세요`)
      .refine((name) => !existingNames.includes(name), '이미 있는 카테고리예요.'),
  });
}

export function getCategoryFailureMessage(error: unknown) {
  return error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.';
}

export type CategoryNameValues = z.infer<ReturnType<typeof createCategoryNameSchema>>;
