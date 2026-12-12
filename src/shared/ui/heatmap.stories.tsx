import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';

import { Heatmap, type HeatmapDay } from './heatmap';
import type { HeatmapLevel } from './heatmap-cell';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

// 스토리용 고정 데이터: 평일 위주, 주말은 가볍게, 시험 기간엔 몰아서, 방학엔 쉬는 흐름.
// 실제 화면에서는 entities/record의 getHeatmapLevel·formatFocusMinutes로 만든다.
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function focusMinutesOn(date: Date, random: () => number) {
  const month = date.getMonth() + 1;
  const weekday = date.getDay();
  const weekend = weekday === 0 || weekday === 6;
  const exam = month === 4 || month === 6 || month === 10 || month === 12;
  const vacation = month === 7 || (month === 8 && date.getDate() < 20) || month === 2;

  const skip = vacation ? 0.6 : weekend ? 0.45 : 0.12;
  if (random() < skip) return random() < 0.5 ? 0 : Math.floor(random() * 10);

  const base = exam ? 110 : vacation ? 35 : 60;
  const scale = weekend ? 0.55 : 1;
  return Math.round(base * scale * (0.5 + random()));
}

function makeDays(end: Date, count: number): HeatmapDay[] {
  const random = seeded(11);
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(end);
    date.setDate(end.getDate() - (count - 1 - i));
    const minutes = focusMinutesOn(date, random);
    const level: HeatmapLevel =
      minutes >= 120 ? 4 : minutes >= 60 ? 3 : minutes >= 30 ? 2 : minutes >= 10 ? 1 : 0;
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const time =
      minutes >= 60
        ? `${Math.floor(minutes / 60)}시간${minutes % 60 ? ` ${minutes % 60}분` : ''}`
        : `${minutes}분`;
    return {
      date: iso,
      level,
      label: `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAYS[date.getDay()]}) · ${time}`,
    };
  });
}

const meta = {
  title: 'Components/Heatmap',
  component: Heatmap,
  args: {
    'aria-label': '최근 집중 잔디',
    // 53주: 2025-12-14(일) ~ 2026-12-13(일)
    days: makeDays(new Date(2026, 11, 13), 52 * 7 + 1),
  },
  argTypes: { days: { control: false } },
  parameters: {
    docs: {
      description: {
        component:
          'GitHub 잔디처럼 최근 53주(1년)를 1주 = 1열로 보여 준다. 위에 월, 왼쪽에 요일(월·수·금). 칸에 마우스를 올리거나 포커스 후 방향키로 옮기면 날짜와 순공시간이 말풍선으로 보이고 스크린리더도 읽는다. 집중 잔디(058)는 2차 기능이라 지금은 모양만 쓴다.',
      },
    },
  },
} satisfies Meta<typeof Heatmap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
  args: {
    days: makeDays(new Date(2026, 11, 13), 52 * 7 + 1).map((day) => ({ ...day, level: 0 })),
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const grid = canvas.getByRole('group');
    await expect(grid).toHaveFocus();
    const last = args.days[args.days.length - 1];
    await expect(canvas.getByText(last.label, { selector: 'p' })).toBeInTheDocument();
    await userEvent.keyboard('{ArrowUp}');
    const previous = args.days[args.days.length - 2];
    await expect(canvas.getByText(previous.label, { selector: 'p' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByText(previous.label, { selector: 'p' })).not.toBeInTheDocument();
    // 말풍선을 닫아도 위치는 그대로라 다음 방향키는 닫기 전 칸에서 이어진다.
    await userEvent.keyboard('{ArrowUp}');
    const beforePrevious = args.days[args.days.length - 3];
    await expect(canvas.getByText(beforePrevious.label, { selector: 'p' })).toBeInTheDocument();
  },
};

export const NoDays: Story = {
  args: { days: [] },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('group')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(within(document.body).queryByRole('tooltip')).not.toBeInTheDocument();
  },
};

// 2026-03-18(수)부터 시작: 첫 열에 3월, 그 뒤로는 일요일이 그 달인 첫 열에 4·5·6월이 붙는다.
export const StartsMidMonth: Story = {
  args: { days: makeDays(new Date(2026, 5, 30), 105) },
  play: async ({ canvasElement }) => {
    const labels = [...canvasElement.querySelectorAll('svg text')].map((text) => ({
      label: text.textContent,
      x: Number(text.getAttribute('x')),
    }));
    const months = labels.filter(({ label }) => label?.endsWith('월') && label.length > 1);
    await expect(months.map(({ label }) => label)).toEqual(['3월', '4월', '5월', '6월']);
    // 4월 5일(일)은 4번째 열(인덱스 3) → x = 26 + 3 × 20
    await expect(months[1].x).toBe(86);
  },
};
