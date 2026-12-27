import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';

import { ReflectionForm } from './reflection-form';

const meta = {
  title: 'Features/Reflection/ReflectionForm',
  component: ReflectionForm,
  args: { mode: 'create', onSubmit: fn(), onCancel: fn() },
  decorators: [
    (Story) => (
      <div className="w-[536px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReflectionForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const RequiresScore: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: '회고 저장' }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('집중도를 골라 주세요.');
    await expect(args.onSubmit).not.toHaveBeenCalled();
  },
};

export const OtherDistraction: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('textbox', { name: '기타 방해요소' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: '기타' }));
    await expect(canvas.getByRole('textbox', { name: '기타 방해요소' })).toBeInTheDocument();
  },
};

export const TextLimit: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '4' }));
    await userEvent.click(canvas.getByRole('button', { name: '기타' }));
    const inputs = canvas.getAllByRole('textbox');

    for (const input of inputs) {
      await userEvent.click(input);
      await userEvent.paste('🔥'.repeat(501));
    }
    await userEvent.click(canvas.getByRole('button', { name: '회고 저장' }));
    await expect(await canvas.findAllByText('500자 이내로 입력해 주세요.')).toHaveLength(2);
    await expect(inputs[0]).toHaveFocus();
    await expect(args.onSubmit).not.toHaveBeenCalled();

    for (const input of inputs) {
      await userEvent.clear(input);
      await userEvent.paste('🔥'.repeat(500));
    }
    await userEvent.click(canvas.getByRole('button', { name: '회고 저장' }));
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
  },
};

export const Edit: Story = {
  args: {
    mode: 'edit',
    defaultValues: {
      focusScore: '4',
      distractions: ['주변 소음', '기타'],
      otherDistraction: '예상하지 못한 일정',
      comment: '작은 목표를 정하니 끝까지 집중할 수 있었어요.',
    },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole('radio', { name: '4' })).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: '기타' }));
    await userEvent.click(canvas.getByRole('button', { name: '저장' }));
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ distractions: ['주변 소음'], otherDistraction: '' }),
      expect.anything(),
    );
  },
};

export const Saving: Story = {
  args: {
    mode: 'edit',
    defaultValues: { focusScore: '3', distractions: [], otherDistraction: '', comment: '' },
    onSubmit: fn(() => new Promise<void>(() => {})),
  },
  play: async ({ canvas, args }) => {
    const save = canvas.getByRole('button', { name: '저장' });
    await userEvent.click(save);
    await expect(save).toHaveAttribute('aria-disabled', 'true');
    await expect(save).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.type(canvas.getByRole('textbox', { name: '한 줄 회고' }), '{Enter}');
    await expect(args.onSubmit).toHaveBeenCalledTimes(1);
  },
};
