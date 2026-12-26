import { useNavigate } from 'react-router';

import { countPomodoros, useAllFocusSessions } from '@/entities/record';
import { useFocusStatistics } from '@/entities/stats';
import { isSamePeriod, type PeriodUnit, toDateKey, useToday } from '@/shared/lib';
import { Button, Card, CardHeader, EmptyState, PeriodToolbar } from '@/shared/ui';

import {
  BAR_WIDTH,
  CHART_TITLE,
  formatAverageBasis,
  formatComparison,
  formatSeconds,
  STATS_PERIOD,
  toBarData,
} from '../model/stats-overview';
import { FocusBarChart } from './focus-bar-chart';
import { StatsSummaryCard } from './stats-summary-card';

const CURRENT_EMPTY_TITLE: Record<PeriodUnit, string> = {
  day: '오늘은 아직 집중한 기록이 없어요',
  week: '이번 주에는 아직 집중한 기록이 없어요',
  month: '이번 달에는 아직 집중한 기록이 없어요',
};

export type StatsOverviewProps = {
  unit: PeriodUnit;
  date: Date;
  onChange: (unit: PeriodUnit, date: Date) => void;
};

export function StatsOverview({ unit, date, onChange }: StatsOverviewProps) {
  const navigate = useNavigate();
  const today = useToday();
  const params = { period: STATS_PERIOD[unit], date: toDateKey(date) };
  const statisticsQuery = useFocusStatistics(params);
  const sessionsQuery = useAllFocusSessions(params, { enabled: unit === 'day' });
  const statistics = statisticsQuery.data;

  return (
    <div className="flex flex-col gap-24">
      <PeriodToolbar
        unit={unit}
        date={date}
        onUnitChange={(next) => onChange(next, date)}
        onDateChange={(next) => onChange(unit, next)}
        maxDate={today}
      />

      <StatsSummaryCard
        stats={[
          {
            label: '집중 시간',
            value: statistics ? formatSeconds(statistics.summary.focusSeconds) : null,
            caption: statistics && formatComparison(unit, statistics.comparison.differenceSeconds),
          },
          unit === 'day'
            ? {
                label: '뽀모도로',
                value: sessionsQuery.data
                  ? `${countPomodoros(sessionsQuery.data.session)}회`
                  : null,
                caption: '완료한 회차 기준',
              }
            : {
                label: '하루 평균',
                value:
                  statistics?.summary.dailyAverageSeconds === undefined
                    ? null
                    : formatSeconds(statistics.summary.dailyAverageSeconds),
                caption: statistics && formatAverageBasis(statistics.range),
              },
          {
            label: '누적 집중 시간',
            value: statistics ? formatSeconds(statistics.summary.cumulativeFocusSeconds) : null,
            caption: '가입 후 전체',
          },
        ]}
      />

      <Card className="gap-24">
        <CardHeader title={CHART_TITLE[unit]} />
        {statisticsQuery.isError && !statistics ? (
          <EmptyState
            icon="info"
            title="통계를 불러오지 못했어요"
            action={<Button onClick={() => void statisticsQuery.refetch()}>다시 시도</Button>}
          />
        ) : !statistics ? (
          <div role="status" className="h-[258px] rounded-md bg-bg-well motion-safe:animate-pulse">
            <span className="sr-only">불러오는 중</span>
          </div>
        ) : statistics.summary.focusSeconds === 0 ? (
          isSamePeriod(date, today, unit) ? (
            <EmptyState
              icon="clock"
              title={CURRENT_EMPTY_TITLE[unit]}
              action={
                <Button variant="primary" icon="play" onClick={() => navigate('/focus')}>
                  집중 시작
                </Button>
              }
            />
          ) : (
            <EmptyState icon="clock" title="이 기간에는 집중한 기록이 없어요" />
          )
        ) : (
          <FocusBarChart
            data={toBarData(unit, statistics.chart.points)}
            aria-label={CHART_TITLE[unit]}
            barWidth={BAR_WIDTH[unit]}
          />
        )}
      </Card>

      <Button
        variant="ghost"
        icon="chevron-right"
        className="self-start"
        onClick={() =>
          navigate({ pathname: '/records', search: `?unit=${unit}&date=${toDateKey(date)}` })
        }
      >
        이 기간 집중 기록 보기
      </Button>
    </div>
  );
}
