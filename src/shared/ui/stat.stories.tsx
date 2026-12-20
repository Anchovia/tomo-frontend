import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { Stat } from './stat';

const meta = {
  title: 'Components/Stat',
  component: Stat,
  args: {
    label: '오늘 집중 시간',
    value: '1시간 40분',
    caption: '오늘 To-do 6개 중 4개 완료',
  },
  argTypes: {
    progress: { control: { type: 'range', min: 0, max: 100 } },
  },
  decorators: [
    (Story) => (
      <div className="w-[240px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          '홈·통계의 핵심 지표(REQ-007). 값이 없으면 `value={null}`로 "–"를 보여 주고, 목표 달성률은 `progress`(0~100)로 막대를 함께 보여 준다.',
      },
    },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithProgress: Story = {
  args: {
    label: '목표 달성률',
    value: '67%',
    progress: 67,
    caption: '오늘 To-do 6개 중 4개 완료',
  },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: '목표 달성률' });
    await expect(bar).toHaveAttribute('aria-valuenow', '67');
  },
};

export const ProgressOutOfRange: Story = {
  args: { label: '목표 달성률', value: '140%', progress: 140, caption: undefined },
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: '목표 달성률' });
    await expect(bar).toHaveAttribute('aria-valuenow', '100');
  },
};

export const NodeLabel: Story = {
  args: {
    label: (
      <>
        목표 <strong>달성률</strong>
      </>
    ),
    value: '50%',
    progress: 50,
  },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('progressbar', { name: '목표 달성률' }),
    ).toBeInTheDocument();
  },
};

export const NoValue: Story = {
  args: { label: '오늘 집중 시간', value: null, caption: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('–')).toBeInTheDocument();
  },
};

export const NoGoal: Story = {
  args: {
    label: '목표 달성률',
    value: '목표 없음',
    caption: '오늘 마감인 To-do가 없어요',
  },
};

export const LongValueInNarrowColumn: Story = {
  args: { label: '순공시간', value: '1시간 40분', caption: undefined },
  decorators: [
    (Story) => (
      <div className="w-[136px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const value = within(canvasElement).getByText('1시간 40분');
    await expect(value.offsetWidth).toBeLessThanOrEqual(136);
  },
};
