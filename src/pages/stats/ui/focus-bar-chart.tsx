import { type KeyboardEvent, useRef, useState } from 'react';

import { formatFocusMinutes } from '@/entities/record';
import { cn } from '@/shared/lib';
import { EmptyState, Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui';

import { ChartBar } from './chart-bar';

export type FocusBarDatum = {
  key: string;
  // 말풍선·스크린리더용 이름(예: "화요일", "16시", "11월 24일")
  label: string;
  // x축에 보일 글자. 일·월 단위처럼 일부만 보일 때는 비운다.
  axisLabel?: string;
  minutes: number;
  // 오늘·지금
  current?: boolean;
};

export type FocusBarChartProps = {
  data: FocusBarDatum[];
  'aria-label': string;
  // Figma: 주 40px, 일(24칸) 16px, 월(30칸 안팎) 14px
  barWidth: number;
  className?: string;
};

// Figma 통계 Plot: 높이 220px, 맨 위 눈금선은 위에서 24px, y축 라벨 열 64px
const PLOT_HEIGHT = 220;
const SCALE_HEIGHT = 196;
const GRID_STEPS = [30, 60, 120, 180, 240, 360, 480, 720];

function getGrid(maxMinutes: number) {
  const step = GRID_STEPS.find((candidate) => maxMinutes / candidate <= 3) ?? 720;
  const top = Math.max(step * 2, Math.ceil(maxMinutes / step) * step);
  return { top, lines: Array.from({ length: top / step + 1 }, (_, i) => i * step) };
}

export function FocusBarChart({
  data,
  'aria-label': ariaLabel,
  barWidth,
  className,
}: FocusBarChartProps) {
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const initialFocus = Math.max(
    data.findIndex((datum) => datum.current),
    0,
  );
  const [focusIndex, setFocusIndex] = useState(initialFocus);
  const [prevData, setPrevData] = useState(data);

  // 기간이 바뀌면 이전 배열 위치 대신 오늘·지금 막대(없으면 첫 막대)부터 다시 시작한다.
  if (prevData !== data) {
    setPrevData(data);
    setFocusIndex(initialFocus);
  }

  const maxMinutes = Math.max(0, ...data.map((datum) => datum.minutes));

  if (maxMinutes === 0) {
    return (
      <EmptyState
        icon="clock"
        title="이 기간에는 집중한 기록이 없어요"
        className={cn('mx-auto w-[400px]', className)}
      />
    );
  }

  const grid = getGrid(maxMinutes);
  const toHeight = (minutes: number) => (minutes / grid.top) * SCALE_HEIGHT;

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: data.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined || next < 0 || next >= data.length) return;
    event.preventDefault();
    setFocusIndex(next);
    barsRef.current[next]?.focus();
  };

  return (
    <div className={cn('flex flex-col gap-16', className)}>
      <div
        role="group"
        aria-label={`${ariaLabel}. 방향키로 막대를 옮겨 볼 수 있어요.`}
        className="relative flex items-end pl-[64px]"
        style={{ height: PLOT_HEIGHT }}
      >
        {grid.lines.map((minutes) => {
          const bottom = toHeight(minutes);
          return (
            <div key={minutes} aria-hidden>
              <div
                className="absolute right-0 left-[64px] h-px bg-chart-grid"
                style={{ bottom: minutes === 0 ? -1 : bottom }}
              />
              <span
                className="absolute left-0 text-caption whitespace-nowrap text-text-muted"
                style={{ bottom: bottom - 9 }}
              >
                {minutes === 0 ? '0' : formatFocusMinutes(minutes)}
              </span>
            </div>
          );
        })}

        {data.map((datum, index) => {
          const value = formatFocusMinutes(datum.minutes);
          const state = datum.minutes === 0 ? 'empty' : datum.current ? 'current' : 'default';
          return (
            <div
              key={datum.key}
              className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-[6px]"
            >
              {datum.current && datum.minutes > 0 && (
                <span
                  className="text-caption-bold whitespace-nowrap text-accent-tomato"
                  aria-hidden
                >
                  {value}
                </span>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    ref={(element) => {
                      barsRef.current[index] = element;
                    }}
                    role="img"
                    aria-label={`${datum.label} ${value}`}
                    tabIndex={index === focusIndex ? 0 : -1}
                    onKeyDown={(event) => moveFocus(event, index)}
                    onFocus={() => setFocusIndex(index)}
                    className="flex justify-center rounded-t-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                    style={{ width: barWidth }}
                  >
                    <ChartBar state={state} height={toHeight(datum.minutes)} className="w-full" />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  {datum.label} · {value}
                </TooltipContent>
              </Tooltip>
            </div>
          );
        })}
      </div>

      <div className="flex pl-[64px]" aria-hidden>
        {data.map((datum) => (
          <span
            key={datum.key}
            className={cn(
              'min-w-0 flex-1 text-center text-caption whitespace-nowrap text-text-secondary',
              datum.current && 'text-caption-bold text-accent-tomato',
            )}
          >
            {datum.axisLabel}
          </span>
        ))}
      </div>
    </div>
  );
}
