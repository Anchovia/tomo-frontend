import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import { CalendarEvent } from './calendar-event';

const meta = {
  title: 'pages/calendar/Event',
  component: CalendarEvent,
  args: { title: '디자인 컨셉 정리', status: 'open', onClick: fn() },
  argTypes: { status: { control: 'inline-radio', options: ['open', 'done'] } },
  decorators: [
    (Story) => (
      <div className="w-[110px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CalendarEvent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  play: async ({ args, canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: '디자인 컨셉 정리' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Done: Story = {
  args: { status: 'done' },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole('button', { name: '디자인 컨셉 정리 (완료)' }),
    ).toBeInTheDocument();
  },
};

export const LongTitle: Story = {
  args: { title: '디자인 컨셉 정리하고 와이어프레임까지 마무리하기' },
};
