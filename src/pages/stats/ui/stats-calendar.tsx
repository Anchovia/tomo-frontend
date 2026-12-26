import { formatFocusMinutes } from '@/entities/record';
import { useFocusStatistics } from '@/entities/stats';
import { cn, formatPeriodLabel, toDateKey, useToday } from '@/shared/lib';
import {
  Button,
  CalendarGrid,
  EmptyState,
  HeatmapCell,
  type HeatmapLevel,
  PeriodToolbar,
} from '@/shared/ui';

import { formatSeconds, toMinutes } from '../model/stats-overview';
import { StudyCell } from './study-cell';

export type StatsCalendarProps = {
  month: Date;
  onMonthChange: (month: Date) => void;
  onOpenDay: (day: Date) => void;
};

export function StatsCalendar({ month, onMonthChange, onOpenDay }: StatsCalendarProps) {
  const today = useToday();
  const statisticsQuery = useFocusStatistics({ period: 'MONTH', date: toDateKey(month) });
  const statistics = statisticsQuery.data;
  const minutesByDate = new Map(
    statistics?.chart.points.map((point) => [point.key, toMinutes(point.focusSeconds)]),
  );

  const focusedDays = [...minutesByDate.values()].filter((minutes) => minutes >= 10).length;

  return (
    <div className="flex flex-col gap-16">
      <PeriodToolbar unit="month" date={month} onDateChange={onMonthChange} maxDate={today} />
      <p className="text-label text-text-secondary">
        {month.getMonth() + 1}월 순공시간{' '}
        {statistics ? formatSeconds(statistics.summary.focusSeconds) : '–'} · 10분 이상 집중한 날{' '}
        {statistics ? `${focusedDays}일` : '–'}
      </p>
      {statisticsQuery.isError && !statistics ? (
        <EmptyState
          icon="info"
          title="학습 기록을 불러오지 못했어요"
          action={<Button onClick={() => void statisticsQuery.refetch()}>다시 시도</Button>}
        />
      ) : (
        <CalendarGrid
          month={month}
          aria-label={`${formatPeriodLabel(month, 'month')} 학습 기록`}
          // 기록이 없는 달에도 달력은 그대로 보여 주고, 날짜를 누르면 빈 상세가 나온다
          onDateActivate={onOpenDay}
          getCellLabel={(date) => {
            const minutes = minutesByDate.get(toDateKey(date));
            return `${formatPeriodLabel(date, 'day')} ${minutes ? formatFocusMinutes(minutes) : '기록 없음'}`;
          }}
          renderCell={({ date, state }) => (
            <StudyCell
              date={date}
              state={state}
              focusMinutes={minutesByDate.get(toDateKey(date))}
              // 처음 불러오는 동안은 흐리게
              className={cn(!statistics && 'opacity-60 motion-safe:animate-pulse')}
            />
          )}
        />
      )}
      <CalendarLegend />
    </div>
  );
}

const LEGEND_LEVELS: HeatmapLevel[] = [0, 1, 2, 3, 4];

function CalendarLegend() {
  return (
    <p className="flex items-center gap-8 text-label text-text-secondary">
      <span>10분 미만</span>
      <span aria-hidden className="flex items-center gap-4">
        {LEGEND_LEVELS.map((level) => (
          <HeatmapCell key={level} level={level} />
        ))}
      </span>
      <span>2시간 이상 · 날짜를 누르면 그날 기록을 볼 수 있어요</span>
    </p>
  );
}
