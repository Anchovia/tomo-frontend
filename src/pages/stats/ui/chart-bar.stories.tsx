import type { Meta, StoryObj } from '@storybook/react-vite';

import { ChartBar } from './chart-bar';

const meta = {
  title: 'pages/stats/ChartBar',
  component: ChartBar,
  args: { state: 'default', height: 120, className: 'w-[32px]' },
  argTypes: {
    state: { control: 'inline-radio', options: ['default', 'current', 'empty'] },
    height: { control: { type: 'range', min: 4, max: 196 } },
  },
} satisfies Meta<typeof ChartBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex h-[120px] items-end gap-24">
      <ChartBar state="default" height={120} className="w-[32px]" />
      <ChartBar state="current" height={120} className="w-[32px]" />
      <ChartBar state="empty" className="w-[32px]" />
    </div>
  ),
};
