import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import { DatePickerCalendar } from './date-picker-calendar';

const meta = {
  title: 'Components/DatePicker/Calendar',
  component: DatePickerCalendar,
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      // 실제로는 DatePicker의 팝업이 그리는 상자. 스토리에서 모양만 흉내 낸다.
      <div className="rounded-lg border border-border-subtle bg-bg-card p-16 shadow-popover">
        <Story />
      </div>
    ),
  ],
  args: { onSelect: fn() },
  render: function Render(args) {
    const [selected, setSelected] = useState(args.selected);
    return (
      <DatePickerCalendar
        {...args}
        selected={selected}
        onSelect={(date) => {
          setSelected(date);
          args.onSelect(date);
        }}
      />
    );
  },
} satisfies Meta<typeof DatePickerCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithSelected: Story = {
  args: { selected: new Date(2026, 10, 24) },
};

// 마감일처럼 오늘 이전은 고를 수 없다
export const MinDateToday: Story = {
  args: { minDate: new Date() },
};

// 오늘 버튼 → 오늘 날짜 선택
export const TodayButton: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '오늘' }));

    await expect(args.onSelect).toHaveBeenCalledOnce();
    const [picked] = (args.onSelect as ReturnType<typeof fn>).mock.calls[0] as [Date];
    await expect(picked.toDateString()).toBe(new Date().toDateString());
  },
};

// 이번 달이 아닌 흐린 날짜는 눌러도 선택되지 않는다
export const OutsideDaysDisabled: Story = {
  args: { selected: new Date(2026, 10, 24) },
  play: async ({ canvasElement, args }) => {
    const grid = within(canvasElement).getByRole('grid');
    const outside = grid.querySelector('[data-outside] button');
    if (!outside) throw new Error('흐린 날짜가 없어요');

    await userEvent.click(outside);
    await expect(args.onSelect).not.toHaveBeenCalled();
  },
};

// 바깥에서 선택값이 다른 달로 바뀌면 그 달로 이동한다
export const SyncWithExternalValue: Story = {
  args: { selected: new Date(2026, 10, 24) },
  render: function Render(args) {
    const [selected, setSelected] = useState(args.selected);
    return (
      <div className="flex flex-col gap-16">
        <button type="button" onClick={() => setSelected(new Date(2027, 0, 10))}>
          2027년 1월 10일로 변경
        </button>
        <DatePickerCalendar {...args} selected={selected} onSelect={setSelected} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('2026년 11월')).toBeInTheDocument();

    await userEvent.click(canvas.getByRole('button', { name: '2027년 1월 10일로 변경' }));

    await expect(canvas.getByText('2027년 1월')).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-selected] button')).toHaveTextContent('10');
  },
};

// ‹ ›로 달을 넘겨도 선택값이 그대로면 선택된 달로 돌아가지 않는다
export const NavigateKeepsMonth: Story = {
  args: { selected: new Date(2026, 10, 24) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '다음 달' }));
    await expect(canvas.getByText('2026년 12월')).toBeInTheDocument();
  },
};

// 스크린리더용 날짜 이름이 한국어로 나온다
export const KoreanLabels: Story = {
  args: { selected: new Date(2026, 10, 24) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('button', { name: /2026년 11월 24일 화요일, 선택됨/ }),
    ).toBeInTheDocument();
  },
};
