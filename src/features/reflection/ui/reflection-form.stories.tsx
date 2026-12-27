import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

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

const checkTextLimit =
  (character: string): Story['play'] =>
  async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: '4' }));
    await userEvent.click(canvas.getByRole('button', { name: '기타' }));
    const [other, comment] = canvas.getAllByRole('textbox');

    const save = async (otherLength: number, commentLength: number) => {
      await userEvent.clear(other);
      await userEvent.paste(character.repeat(otherLength));
      await userEvent.clear(comment);
      await userEvent.paste(character.repeat(commentLength));
      await userEvent.click(canvas.getByRole('button', { name: '회고 저장' }));
    };

    const expectError = (count: number, focused: HTMLElement) =>
      waitFor(() => {
        expect(canvas.getAllByText('500자 이내로 입력해 주세요.')).toHaveLength(count);
        expect(focused).toHaveFocus();
      });

    await save(501, 501);
    await expectError(2, other);
    await save(501, 500);
    await expectError(1, other);
    await save(500, 501);
    await expectError(1, comment);
    await expect(args.onSubmit).not.toHaveBeenCalled();

    await save(500, 500);
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(1));
    await expect(args.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        otherDistraction: character.repeat(500),
        comment: character.repeat(500),
      }),
      expect.anything(),
    );
  };

export const TextLimitEmoji: Story = { play: checkTextLimit('🔥') };

export const TextLimitKorean: Story = { play: checkTextLimit('가') };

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
