import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { StudyCell } from './study-cell';

const meta = {
  title: 'pages/stats/StudyCell',
  component: StudyCell,
  args: { date: new Date(2026, 11, 11), state: 'default', focusMinutes: 75 },
  argTypes: {
    state: { control: 'inline-radio', options: ['default', 'today', 'outside'] },
    date: { control: false },
    focusMinutes: { control: { type: 'number', min: 0, step: 5 } },
  },
  decorators: [
    (Story) => (
      <div className="w-[126px] overflow-hidden rounded-md border border-border-subtle">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StudyCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('1시간 15분')).toBeInTheDocument();
  },
};

export const Today: Story = { args: { state: 'today', date: new Date(2026, 11, 12) } };

export const NoRecord: Story = {
  args: { focusMinutes: 0 },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-level]')).toBeNull();
  },
};

export const Outside: Story = {
  args: { state: 'outside', date: new Date(2027, 0, 1), focusMinutes: 40 },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('40분')).not.toBeInTheDocument();
  },
};
