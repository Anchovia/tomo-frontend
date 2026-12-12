import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

import { cn } from '../lib/cn';
import { HeatmapCell, type HeatmapLevel } from './heatmap-cell';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

export type HeatmapDay = {
  // 로컬 날짜 YYYY-MM-DD. 하루도 빠짐없이 오름차순으로 넘긴다.
  date: string;
  level: HeatmapLevel;
  // 말풍선과 스크린리더가 읽는 글자(예: "11월 24일 (화) · 1시간 15분")
  label: string;
};

export type HeatmapProps = {
  days: HeatmapDay[];
  'aria-label': string;
  className?: string;
};

// 53주(1년)가 홈 카드 폭(Figma 히트맵 1082px)에 들어가도록 칸 16px, 간격 4px, 요일 열 22px + 4px.
// 월 줄은 Figma대로 16px + 6px.
const CELL = 16;
const STEP = 20;
const GRID_X = 26;
const GRID_Y = 22;
const WEEKDAY_LABELS: Record<number, string> = { 1: '월', 3: '수', 5: '금' };

const LEVEL_FILL: Record<HeatmapLevel, string> = {
  0: 'fill-heatmap-0',
  1: 'fill-heatmap-1',
  2: 'fill-heatmap-2',
  3: 'fill-heatmap-3',
  4: 'fill-heatmap-4',
};

const LEVELS: HeatmapLevel[] = [0, 1, 2, 3, 4];

function parseDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// 칸이 300개를 넘어서 하나의 SVG로 그리고, 키보드는 방향키로 칸을 옮긴다.
export function Heatmap({ days, 'aria-label': ariaLabel, className }: HeatmapProps) {
  // active는 키보드·마우스가 가리키는 칸, open은 말풍선 표시 여부. Esc로 닫아도 위치는 남긴다.
  const [active, setActive] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [prevDays, setPrevDays] = useState(days);
  const liveId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);

  // 기간이 바뀌면 이전 배열 위치를 가리키지 않도록 선택을 비운다.
  if (prevDays !== days) {
    setPrevDays(days);
    setActive(null);
    setOpen(false);
  }

  const offset = days.length > 0 ? parseDate(days[0].date).getDay() : 0;
  const weekCount = Math.ceil((offset + days.length) / 7);
  const width = GRID_X + weekCount * STEP - (STEP - CELL);
  const height = GRID_Y + 7 * STEP - (STEP - CELL);

  const position = (index: number) => {
    const slot = index + offset;
    return { x: GRID_X + Math.floor(slot / 7) * STEP, y: GRID_Y + (slot % 7) * STEP };
  };

  // 월 이름은 일요일이 그 달인 첫 열에 붙인다(Figma). 첫 열은 기간 시작일의 달을 쓰되,
  // 바로 다음 열에서 새 달이 시작되면 글자가 겹치므로 생략한다.
  const monthStarts: { column: number; month: number }[] = [];
  for (let column = 0; column < weekCount; column++) {
    const month = parseDate(days[Math.max(0, column * 7 - offset)].date).getMonth();
    if (monthStarts.at(-1)?.month !== month) monthStarts.push({ column, month });
  }
  const months = monthStarts
    .filter(({ column }, i) => !(column === 0 && monthStarts[i + 1]?.column === 1))
    .map(({ column, month }) => ({ x: GRID_X + column * STEP, label: `${month + 1}월` }));

  const handleKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    // 말풍선은 Esc로 닫을 수 있어야 한다(WCAG 1.4.13).
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    const moves: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: -7,
      ArrowRight: 7,
    };
    const move = moves[event.key];
    if (move === undefined || days.length === 0) return;
    event.preventDefault();
    setOpen(true);
    setActive((current) => {
      const next = (current ?? days.length - 1) + move;
      return next >= 0 && next < days.length ? next : current;
    });
  };

  // 좁은 화면에서 키보드로 옮긴 칸이 스크롤 밖에 있으면 보이는 곳으로 끌어온다.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !focused || active === null) return;
    const x = GRID_X + Math.floor((active + offset) / 7) * STEP;
    const { scrollLeft, clientWidth } = container;
    if (x < scrollLeft || x + CELL > scrollLeft + clientWidth) {
      container.scrollLeft = x - clientWidth / 2;
    }
  }, [active, focused, offset]);

  const activeDay = active === null ? null : days[active];
  const activePosition = active === null ? null : position(active);
  const showTooltip = open && activeDay !== null && activePosition !== null;

  return (
    <div className={cn('flex w-fit max-w-full flex-col gap-8', className)}>
      {/* 좁은 화면에서는 잔디만 가로로 스크롤한다. 패딩은 포커스 테두리가 잘리지 않게 둔 여백. */}
      <div ref={scrollRef} className="-m-[6px] max-w-[calc(100%+12px)] overflow-x-auto p-[6px]">
        <div className="relative w-fit">
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="group"
            aria-label={`${ariaLabel}. 방향키로 날짜를 옮겨 볼 수 있어요.`}
            aria-describedby={liveId}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              setFocused(true);
              if (days.length === 0) return;
              setActive((current) => current ?? days.length - 1);
              setOpen(true);
            }}
            onBlur={() => {
              setFocused(false);
              setOpen(false);
            }}
            onMouseLeave={() => {
              if (!focused) setOpen(false);
            }}
            className="block rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-focus"
          >
            <g className="fill-text-muted text-caption" aria-hidden>
              {months.map((month) => (
                <text key={month.x} x={month.x} y={12}>
                  {month.label}
                </text>
              ))}
              {Object.entries(WEEKDAY_LABELS).map(([row, label]) => (
                <text key={row} x={0} y={GRID_Y + Number(row) * STEP + 12}>
                  {label}
                </text>
              ))}
            </g>
            <g aria-hidden>
              {days.map((day, index) => {
                const { x, y } = position(index);
                return (
                  <rect
                    key={day.date}
                    x={x}
                    y={y}
                    width={CELL}
                    height={CELL}
                    rx={3}
                    className={LEVEL_FILL[day.level]}
                    onMouseEnter={() => {
                      setActive(index);
                      setOpen(true);
                    }}
                  />
                );
              })}
              {activePosition && focused && (
                <rect
                  x={activePosition.x - 2}
                  y={activePosition.y - 2}
                  width={CELL + 4}
                  height={CELL + 4}
                  rx={4}
                  className="fill-none stroke-border-focus stroke-2"
                />
              )}
            </g>
          </svg>

          {showTooltip && (
            <Tooltip open>
              <TooltipTrigger asChild>
                <span
                  aria-hidden
                  tabIndex={-1}
                  className="pointer-events-none absolute"
                  style={{
                    left: activePosition.x,
                    top: activePosition.y,
                    width: CELL,
                    height: CELL,
                  }}
                />
              </TooltipTrigger>
              <TooltipContent updatePositionStrategy="always">{activeDay.label}</TooltipContent>
            </Tooltip>
          )}
          <p id={liveId} aria-live="polite" className="sr-only">
            {focused && open && activeDay ? activeDay.label : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 text-caption text-text-muted" aria-hidden>
        <span className="mr-4">적음</span>
        {LEVELS.map((level) => (
          <HeatmapCell key={level} level={level} />
        ))}
        <span className="ml-4">많음</span>
      </div>
    </div>
  );
}
