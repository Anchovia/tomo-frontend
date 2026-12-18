import { type KeyboardEvent, type PointerEvent, useRef } from 'react';

import { cn } from '@/shared/lib';
import { Icon } from '@/shared/ui';

const CENTER = 160;
const WELL_RADIUS = 118;
const TICK_RADIUS = 135;

export type DialProps = {
  state: 'setting' | 'focus' | 'break' | 'paused' | 'done';
  // setting은 설정한 분, 나머지는 남은 시간을 분으로 받는다(소수 가능).
  minutes: number;
  onMinutesChange?: (minutes: number) => void;
};

function point(radius: number, degree: number) {
  const radian = ((degree - 90) * Math.PI) / 180;
  return { x: CENTER + radius * Math.cos(radian), y: CENTER + radius * Math.sin(radian) };
}

// 60분이 한 바퀴다.
function remainingPath(minutes: number) {
  const degree = Math.min(minutes, 60) * 6;
  if (degree >= 360) return null;
  const end = point(WELL_RADIUS, degree);
  return `M${CENTER} ${CENTER} V${CENTER - WELL_RADIUS} A${WELL_RADIUS} ${WELL_RADIUS} 0 ${degree > 180 ? 1 : 0} 1 ${end.x} ${end.y}Z`;
}

export function Dial({ state, minutes, onMinutesChange }: DialProps) {
  const dialRef = useRef<HTMLDivElement>(null);
  const path = remainingPath(minutes);
  const color = state === 'break' ? 'fill-timer-break' : 'fill-timer-focus';
  const handle = point(WELL_RADIUS, minutes * 6);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (state !== 'setting' || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const rect = dialRef.current!.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const degree = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
    let next = Math.round(degree / 6) || 60;
    // 30분 넘게 차이 나면 12시를 넘은 것이므로 가까운 끝에서 멈춘다.
    if (Math.abs(next - minutes) > 30) next = minutes > 30 ? 60 : 1;
    if (next !== minutes) onMinutesChange?.(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (state !== 'setting') return;
    const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(60, Math.max(1, minutes + step));
    if (next !== minutes) onMinutesChange?.(next);
  };

  if (state === 'done') {
    return (
      <div aria-hidden className="relative size-[320px]">
        <div className="absolute inset-[10px] rounded-full bg-bg-soft shadow-raised-lg" />
        <svg viewBox="0 0 320 320" className="absolute inset-0">
          <circle
            cx={CENTER}
            cy={CENTER}
            r={127.5}
            strokeWidth={13}
            className="fill-none stroke-status-done"
          />
        </svg>
        <Icon name="check" className="absolute inset-[100px] size-[120px] text-status-done" />
      </div>
    );
  }

  return (
    <div
      ref={dialRef}
      className="relative size-[320px]"
      {...(state !== 'setting' && {
        role: 'img',
        // 매초 바뀌면 스크린리더가 계속 읽으므로 분 단위로만 알린다.
        'aria-label': `남은 시간 ${Math.ceil(minutes)}분`,
      })}
    >
      <div className="absolute inset-[10px] rounded-full bg-bg-soft shadow-raised-lg" />
      <div className="absolute inset-[42px] rounded-full bg-bg-soft shadow-inset" />
      <svg aria-hidden viewBox="0 0 320 320" className="absolute inset-0">
        <g className={cn(color, state === 'paused' && 'opacity-40')}>
          {path ? <path d={path} /> : <circle cx={CENTER} cy={CENTER} r={WELL_RADIUS} />}
        </g>
        {Array.from({ length: 60 }, (_, index) => {
          const tick = point(TICK_RADIUS, index * 6);
          const major = index % 5 === 0;
          return (
            <circle
              key={index}
              cx={tick.x}
              cy={tick.y}
              r={major ? 2.5 : 1.25}
              className={major ? 'fill-timer-tick-major' : 'fill-timer-tick'}
            />
          );
        })}
      </svg>
      <div className="absolute inset-[124px] flex items-center justify-center rounded-full bg-bg-soft shadow-raised-md">
        <svg aria-hidden viewBox="0 0 10 10" className={cn('size-[10px]', color)}>
          <circle cx="5" cy="5" r="5" />
        </svg>
      </div>
      {state === 'setting' && (
        <div
          role="slider"
          tabIndex={0}
          aria-label="집중 시간"
          aria-valuemin={1}
          aria-valuemax={60}
          aria-valuenow={minutes}
          aria-valuetext={`${minutes}분`}
          className="absolute size-[30px] -translate-1/2 cursor-grab touch-none rounded-full border-4 border-timer-focus bg-bg-card shadow-raised-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus active:cursor-grabbing"
          style={{ left: handle.x, top: handle.y }}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={handlePointerMove}
          onKeyDown={handleKeyDown}
        />
      )}
    </div>
  );
}
