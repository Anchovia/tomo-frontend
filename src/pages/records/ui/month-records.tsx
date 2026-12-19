import { useAllFocusSessions } from '../api/all-focus-sessions-query';
import { useFocusStatistics } from '../api/focus-statistics-query';
import {
  formatWeekTitle,
  groupByWeek,
  toDailyFocusMinutes,
  toPeriodParams,
  toRecordStats,
  uniqueBySessionId,
} from '../model/record-period';
import { RecordDayRow } from './record-day-row';
import { RecordGroupCard } from './record-group-card';
import { RecordListSkeleton } from './record-list-skeleton';
import { RecordStats } from './record-stats';
import { RecordsEmpty, RecordsError } from './records-status';

type MonthRecordsProps = {
  month: Date;
  onOpenDay: (dateKey: string) => void;
};

export function MonthRecords({ month, onOpenDay }: MonthRecordsProps) {
  const params = toPeriodParams('month', month);
  const sessionsQuery = useAllFocusSessions(params);
  const statisticsQuery = useFocusStatistics(params);
  const sessions = uniqueBySessionId(sessionsQuery.data?.session ?? []);

  const renderList = () => {
    if (
      (sessionsQuery.isError && sessions.length === 0) ||
      (statisticsQuery.isError && !statisticsQuery.data)
    ) {
      return (
        <RecordsError
          onRetry={() => {
            void sessionsQuery.refetch();
            void statisticsQuery.refetch();
          }}
        />
      );
    }
    const statistics = statisticsQuery.data;
    if (!sessionsQuery.data || !statistics) {
      return <RecordListSkeleton />;
    }
    if (sessions.length === 0) {
      return <RecordsEmpty unit="month" date={month} />;
    }
    const today = new Date();
    return groupByWeek(sessions, toDailyFocusMinutes(statistics.chart.points)).map((week) => (
      <RecordGroupCard
        key={week.start.getTime()}
        title={formatWeekTitle(week.start, month, today)}
        focusMinutes={week.focusMinutes}
      >
        {week.days.map((day) => (
          <li key={day.date}>
            <RecordDayRow day={day} onOpen={() => onOpenDay(day.date)} />
          </li>
        ))}
      </RecordGroupCard>
    ));
  };

  return (
    <>
      <RecordStats
        stats={toRecordStats(statisticsQuery.data?.summary.focusSeconds, sessionsQuery.data)}
      />
      {renderList()}
    </>
  );
}
