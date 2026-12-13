import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, screen, userEvent, within } from 'storybook/test';

import { DatePicker } from './date-picker';

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: { layout: 'centered' },
  args: {
    onBlur: fn(),
    label: '마감일',
    value: '',
    onValueChange: fn(),
    className: 'w-[280px]',
  },
  // 팝업이 아래로 열릴 공간
  decorators: [
    (Story) => (
      <div className="h-[520px]">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <DatePicker
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithValue: Story = {
  args: { value: '2026-11-24' },
};

// 마감일처럼 오늘 이전은 고를 수 없다
export const MinDateToday: Story = {
  args: { minDate: new Date() },
};

export const ErrorState: Story = {
  args: { status: 'error', helper: '마감일을 선택해 주세요.' },
};

export const Disabled: Story = {
  args: { value: '2026-11-24', disabled: true },
};

// 열기 → 날짜 선택 → 닫히고 입력칸에 표시
export const SelectDate: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /마감일/ });

    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: '날짜 선택' });
    await userEvent.click(within(dialog).getByRole('button', { name: /25/ }));

    await expect(args.onValueChange).toHaveBeenCalledWith('2026-11-25');
    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(trigger).toHaveTextContent('11월 25일 (수)');
  },
};

// 이미 선택된 날을 다시 눌러도 선택은 유지되고 창은 닫힌다
export const ReselectSameDate: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /마감일/ });

    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: '날짜 선택' });
    const selectedDay = dialog.querySelector('[data-selected] button');
    if (!selectedDay) throw new Error('선택된 날이 없어요');

    await userEvent.click(selectedDay);

    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(trigger).toHaveTextContent('11월 24일 (화)');
  },
};

// 키보드: Enter로 열기 → 방향키 → Enter로 선택 → 입력칸으로 포커스 복귀
export const Keyboard: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /마감일/ });

    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('dialog', { name: '날짜 선택' });

    await userEvent.keyboard('{ArrowRight}{Enter}');

    await expect(args.onValueChange).toHaveBeenCalledWith('2026-11-25');
    await expect(trigger).toHaveFocus();
  },
};

// Esc → 값은 그대로, 닫히고 입력칸으로 포커스 복귀
export const EscapeToClose: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /마감일/ });

    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: '날짜 선택' });
    await userEvent.keyboard('{Escape}');

    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(args.onValueChange).not.toHaveBeenCalled();
    await expect(trigger).toHaveFocus();
  },
};

// 열린 상태에서 disabled가 되면 팝업이 닫히고 값이 바뀌지 않는다
export const DisabledWhileOpen: Story = {
  args: { value: '2026-11-24' },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [disabled, setDisabled] = useState(false);

    return (
      <div className="flex flex-col gap-16">
        <button type="button" onClick={() => setDisabled(true)}>
          비활성화
        </button>
        <DatePicker
          {...args}
          value={value}
          disabled={disabled}
          onValueChange={(next) => {
            setValue(next);
            args.onValueChange(next);
          }}
        />
      </div>
    );
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: /마감일/ }));
    await screen.findByRole('dialog', { name: '날짜 선택' });

    // 팝업이 열린 채로 부모가 disabled로 바꾼다
    canvas.getByRole('button', { name: '비활성화' }).click();

    await expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: /마감일/ })).toBeDisabled();
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

// 달력을 열 때는 blur가 아니고, DatePicker 밖으로 나갈 때만 blur
export const BlurOnlyWhenLeaving: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: /마감일/ });

    // 열기 → 포커스가 달력 안으로 가도 blur 아님
    await userEvent.click(trigger);
    await screen.findByRole('dialog', { name: '날짜 선택' });
    await userEvent.keyboard('{ArrowRight}');
    await expect(args.onBlur).not.toHaveBeenCalled();

    // Esc로 닫고 트리거로 복귀 → 여전히 blur 아님
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(args.onBlur).not.toHaveBeenCalled();

    // Tab으로 DatePicker를 떠남 → 이때 blur
    await userEvent.tab();
    await expect(args.onBlur).toHaveBeenCalledOnce();
  },
};

// 올바른 값은 날짜로 표시된다
export const ValidValue: Story = {
  args: { value: '2026-11-24' },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: /마감일/ });
    await expect(trigger).toHaveTextContent('11월 24일 (화)');
  },
};

// 비어 있거나 형식이 틀렸거나 없는 날짜면 날짜로 해석하지 않고 placeholder를 보여준다
const INVALID_VALUES = ['', 'abc', '2026-1-24', '2026/11/24', '2026-02-31', '2026-13-01'];

export const InvalidValues: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {INVALID_VALUES.map((value) => (
        <DatePicker key={value} label={`값: '${value}'`} value={value} onValueChange={() => {}} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const value of INVALID_VALUES) {
      const trigger = canvas.getByRole('button', { name: new RegExp(`값: '${value}'`) });
      await expect(trigger).toHaveTextContent('날짜 선택');
    }
  },
};

// 0~99년도 1900년대로 바뀌지 않는다
export const TwoDigitYear: Story = {
  args: { value: '0050-01-01' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /마감일/ }));

    const dialog = await screen.findByRole('dialog', { name: '날짜 선택' });
    await expect(within(dialog).getByText('50년 1월')).toBeInTheDocument();
  },
};
