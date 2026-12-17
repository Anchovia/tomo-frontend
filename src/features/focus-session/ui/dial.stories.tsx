import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';

import { Dial } from './dial';

const meta = {
  title: 'Features/FocusSession/Dial',
  component: Dial,
  args: { state: 'setting', minutes: 25, onMinutesChange: fn() },
  decorators: [
    (Story) => (
      <div className="flex justify-center bg-bg-soft p-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Dial>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Setting: Story = {
  render: function Render(args) {
    const [minutes, setMinutes] = useState(args.minutes);
    return (
      <Dial
        {...args}
        minutes={minutes}
        onMinutesChange={(next) => {
          setMinutes(next);
          args.onMinutesChange?.(next);
        }}
      />
    );
  },
  play: async ({ canvas, args }) => {
    const slider = canvas.getByRole('slider', { name: '집중 시간' });
    await userEvent.click(slider);
    await userEvent.keyboard('{ArrowRight}');
    await expect(slider).toHaveAttribute('aria-valuenow', '26');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    await expect(slider).toHaveAttribute('aria-valuetext', '24분');
    await expect(args.onMinutesChange).toHaveBeenLastCalledWith(24);
  },
};

export const Focus: Story = {
  args: { state: 'focus', minutes: 18.7 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img')).toHaveAccessibleName('남은 시간 19분');
  },
};

export const Break: Story = { args: { state: 'break', minutes: 5 } };

export const Paused: Story = { args: { state: 'paused', minutes: 18.7 } };

export const Done: Story = { args: { state: 'done', minutes: 0 } };
