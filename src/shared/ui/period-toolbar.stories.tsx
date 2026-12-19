import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';

import type { PeriodUnit } from '../lib';
import { PeriodToolbar } from './period-toolbar';

const meta = {
  title: 'Components/PeriodToolbar',
  component: PeriodToolbar,
  args: {
    unit: 'month',
    date: new Date(2026, 11, 12),
    today: new Date(2026, 11, 12),
    onUnitChange: fn(),
    onDateChange: fn(),
  },
  argTypes: {
    unit: { control: 'inline-radio', options: ['day', 'week', 'month'] },
    // preview.ts의 /Date$/ 매처가 date 컨트롤을 붙이는데,
    // 값을 바꾸면 Date가 아닌 숫자(timestamp)로 넘어와 깨지므로 끈다
    date: { control: false },
    today: { control: false },
  },
  render: function Render(args) {
    const [unit, setUnit] = useState<PeriodUnit>(args.unit);
    const [date, setDate] = useState(args.date);
    return (
      <PeriodToolbar
        {...args}
        unit={unit}
        date={date}
        onUnitChange={(next) => {
          setUnit(next);
          args.onUnitChange?.(next);
        }}
        onDateChange={(next) => {
          setDate(next);
          args.onDateChange(next);
        }}
      />
    );
  },
  decorators: [
    (Story) => (
      <div className="w-[888px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component: [
          '기록·통계·알림·캘린더에서 쓰는 기간 이동 툴바.',
          '- 이전·다음은 선택한 단위(일·주·월)만큼 이동한다.',
          '- 지금 기간에 오늘이 들어 있으면 "오늘" 버튼은 비활성이다.',
          '- 주는 일요일부터 시작하고, `weekStartsOn={1}`이면 월요일부터 시작한다.',
          '- 기간 상태는 부모가 가진다(`unit`, `date` 제어 컴포넌트).',
        ].join('\n'),
      },
    },
  },
} satisfies Meta<typeof PeriodToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Week: Story = { args: { unit: 'week' } };

export const Day: Story = { args: { unit: 'day' } };

export const StepsByUnit: Story = {
  play: async ({ canvas }) => {
    const label = () => canvas.getByRole('heading', { level: 2 });

    // 월: 해가 바뀌어도 이동, 기준 날짜는 1일로 맞춰진다
    await userEvent.click(canvas.getByRole('button', { name: '다음 달' }));
    await expect(label()).toHaveTextContent('2027년 1월');
    await userEvent.click(canvas.getByRole('button', { name: '이전 달' }));
    await expect(label()).toHaveTextContent('2026년 12월');

    // 주: 12월 1일이 속한 주부터, 달·해를 걸치는 주까지
    await userEvent.click(canvas.getByRole('radio', { name: '주' }));
    await expect(label()).toHaveTextContent('11월 29일 – 12월 5일');
    const nextWeek = canvas.getByRole('button', { name: '다음 주' });
    for (let i = 0; i < 4; i++) await userEvent.click(nextWeek);
    await expect(label()).toHaveTextContent('12월 27일 – 1월 2일');

    // 일
    await userEvent.click(canvas.getByRole('radio', { name: '일' }));
    await expect(label()).toHaveTextContent('12월 29일 (화)');
    await userEvent.click(canvas.getByRole('button', { name: '다음 날' }));
    await expect(label()).toHaveTextContent('12월 30일 (수)');
  },
};

/** 오늘이 보이는 기간에서는 비활성, 벗어나면 활성 */
export const TodayButton: Story = {
  play: async ({ canvas }) => {
    const today = canvas.getByRole('button', { name: '오늘' });
    await expect(today).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: '이전 달' }));
    await expect(today).toBeEnabled();

    await userEvent.click(today);
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('2026년 12월');
    await expect(today).toBeDisabled();
  },
};

/** 통계 캘린더(IA-044)처럼 단위가 고정된 화면 */
export const WithoutUnitSwitch: Story = {
  render: function Render(args) {
    const [date, setDate] = useState(args.date);
    return <PeriodToolbar {...args} onUnitChange={undefined} date={date} onDateChange={setDate} />;
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radiogroup')).not.toBeInTheDocument();
  },
};

/** 31일에서 짧은 달을 거쳐 돌아와도 날짜가 줄어들지 않는다 */
export const MonthEndStaysStable: Story = {
  args: { date: new Date(2027, 2, 31), today: new Date(2027, 2, 31) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '이전 달' }));
    await userEvent.click(canvas.getByRole('button', { name: '다음 달' }));
    await userEvent.click(canvas.getByRole('radio', { name: '일' }));
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('3월 1일 (월)');
  },
};

/** 집중 기록처럼 주를 월요일부터 보는 화면 */
export const WeekStartsOnMonday: Story = {
  args: {
    unit: 'week',
    date: new Date(2026, 11, 13),
    today: new Date(2026, 11, 13),
    weekStartsOn: 1,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent(
      '12월 7일 – 12월 13일',
    );
    await expect(canvas.getByRole('button', { name: '오늘' })).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: '다음 주' }));
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent(
      '12월 14일 – 12월 20일',
    );
    await expect(canvas.getByRole('button', { name: '오늘' })).toBeEnabled();
  },
};
