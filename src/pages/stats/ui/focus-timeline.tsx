import { cn } from '@/shared/lib';

import type { TimelineSegment } from '../model/stats-day';

const HOUR_MARKS = [0, 6, 12, 18, 24];

export type FocusTimelineProps = {
  segments: TimelineSegment[];
};

// 하루(0~24시)를 한 줄 막대로 그리고, 세션이 있던 구간을 칠한다.
export function FocusTimeline({ segments }: FocusTimelineProps) {
  return (
    <div className="flex flex-col gap-8">
      <div
        role="img"
        aria-label={
          segments.length === 0 ? '집중한 구간이 없어요' : `집중한 구간 ${segments.length}개`
        }
        className="relative h-[24px] overflow-hidden rounded-sm bg-bg-well"
      >
        {segments.map((segment) => (
          <span
            key={segment.sessionId}
            className={cn(
              'absolute inset-y-0',
              segment.result === 'COMPLETED' ? 'bg-accent-tomato' : 'bg-text-muted',
            )}
            style={{ left: `${segment.left}%`, width: `${segment.width}%` }}
          />
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-caption text-text-muted">
        {HOUR_MARKS.map((hour) => (
          <span key={hour}>{hour}시</span>
        ))}
      </div>
      <div aria-hidden className="flex items-center gap-12 text-caption text-text-secondary">
        <span className="flex items-center gap-4">
          <span className="size-8 rounded-full bg-accent-tomato" />
          완료
        </span>
        <span className="flex items-center gap-4">
          <span className="size-8 rounded-full bg-text-muted" />
          중단
        </span>
      </div>
    </div>
  );
}
