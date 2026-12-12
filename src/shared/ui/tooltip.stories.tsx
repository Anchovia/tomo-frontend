import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Button } from './button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          '차트 막대·잔디 칸처럼 값을 짧게 보여 주는 말풍선. 마우스를 올리거나 키보드로 포커스하면 열린다. 꼭 알아야 하는 정보는 말풍선에만 두지 않는다.',
      },
    },
  },
  render: () => (
    <div className="flex h-[120px] items-end justify-center">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>화요일</Button>
        </TooltipTrigger>
        <TooltipContent>화요일 · 1시간 15분</TooltipContent>
      </Tooltip>
    </div>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenOnFocus: Story = {
  play: async ({ canvasElement }) => {
    const body = within(document.body);
    await expect(body.queryByRole('tooltip')).not.toBeInTheDocument();
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: '화요일' })).toHaveFocus();
    await expect(
      await body.findByRole('tooltip', { name: '화요일 · 1시간 15분' }),
    ).toBeInTheDocument();
  },
};
