import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { Badge } from './badge';

const tones = ['neutral', 'tomato', 'success', 'warning'] as const;

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: '디자인', tone: 'neutral' },
  argTypes: {
    tone: { control: 'inline-radio', options: tones },
  },
  parameters: {
    docs: {
      description: {
        component:
          '카테고리·결과(완료/중단)·상태를 보여 주는 읽기 전용 표시. 누를 수 있는 선택지는 `Chip`을 쓴다. 좁은 칸에서 긴 글은 `wrap`을 켜면 줄바꿈한다.',
      },
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex items-center gap-12">
      <Badge tone="neutral">디자인</Badge>
      <Badge tone="tomato">진행 중</Badge>
      <Badge tone="success">완료</Badge>
      <Badge tone="warning">중단</Badge>
    </div>
  ),
};

export const Wrap: Story = {
  args: {
    wrap: true,
    children: '기타 · 회의 링크 https://example.com/meeting/weekly-design-review 확인',
  },
  decorators: [
    (Story) => (
      <div className="w-[160px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByText(/회의 링크/);
    await expect(badge.scrollWidth).toBeLessThanOrEqual(160);
  },
};
