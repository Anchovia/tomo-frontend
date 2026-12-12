import type { Meta, StoryObj } from '@storybook/react-vite';

import { HeatmapCell } from './heatmap-cell';

const levels = [0, 1, 2, 3, 4] as const;

const meta = {
  title: 'Components/HeatmapCell',
  component: HeatmapCell,
  args: { level: 2 },
  argTypes: {
    level: { control: 'inline-radio', options: levels },
  },
  parameters: {
    docs: {
      description: {
        component:
          '집중 잔디 한 칸. 레벨은 하루 순공시간 기준 0: 10분 미만, 1: 10~30분, 2: 30~60분, 3: 60~120분, 4: 120분 이상. 변환은 `entities/record`의 `getHeatmapLevel`을 쓴다. 14px 칸으로 범례 등에 쓰고, Heatmap 안의 16px 칸은 SVG로 그린다.',
      },
    },
  },
} satisfies Meta<typeof HeatmapCell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Levels: Story = {
  render: (args) => (
    <div className="flex items-center gap-24">
      {levels.map((level) => (
        <HeatmapCell key={level} {...args} level={level} aria-label={`레벨 ${level}`} />
      ))}
    </div>
  ),
};
