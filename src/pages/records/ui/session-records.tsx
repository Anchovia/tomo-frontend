import { useNavigate, useSearchParams } from 'react-router';

import { RecordListItem, toFocusRecordSummary, useFocusSessionList } from '@/entities/record';
import { toDateKey } from '@/shared/lib';
import { Button, toast } from '@/shared/ui';

import { useFocusStatistics } from '../api/focus-statistics-query';
import {
  formatDayTitle,
  groupByDay,
  toDailyFocusSeconds,
  toPeriodParams,
  toRecordStats,
  uniqueBySessionId,
} from '../model/record-period';
import { RecordGroupCard } from './record-group-card';
import { RecordListSkeleton } from './record-list-skeleton';
import { RecordStats } from './record-stats';
import { RecordsEmpty, RecordsError } from './records-status';

type SessionRecordsProps = {
  unit: 'day' | 'week';
  date: Date;
};

export function SessionRecords({ unit, date }: SessionRecordsProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const params = toPeriodParams(unit, date);
  const sessionsQuery = useFocusSessionList(params);
  const statisticsQuery = useFocusStatistics(params);
  const pages = sessionsQuery.data?.pages;
  const lastPage = pages?.at(-1);
  const sessions = uniqueBySessionId(pages?.flatMap((page) => page.session) ?? []);

  const handleMore = async () => {
    const result = await sessionsQuery.fetchNextPage();
    if (result.isError) {
      toast('기록을 더 불러오지 못했어요. 다시 시도해 주세요', { icon: 'info' });
    }
  };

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
    if (!lastPage || !statistics) {
      return <RecordListSkeleton />;
    }
    if (sessions.length === 0) {
      return <RecordsEmpty unit={unit} date={date} />;
    }
    const today = new Date();
    const dailySeconds = toDailyFocusSeconds(statistics.chart.points);
    return (
      <>
        {groupByDay(sessions).map((group) => (
          <RecordGroupCard
            key={group.date.getTime()}
            title={
              unit === 'day' ? `기록 ${lastPage.totalElements}` : formatDayTitle(group.date, today)
            }
            focusMinutes={
              unit === 'day'
                ? Math.floor(statistics.summary.focusSeconds / 60)
                : Math.floor(dailySeconds[toDateKey(group.date)] / 60)
            }
          >
            {group.sessions.map((session) => (
              <li key={session.sessionId}>
                <RecordListItem
                  record={{
                    ...toFocusRecordSummary(session),
                    endedAt: session.endedAt,
                    reflection:
                      session.recordId === null ? null : (session.reflection ?? '한 줄 회고 없음'),
                  }}
                  onOpen={() =>
                    navigate(
                      {
                        pathname: `/records/${session.sessionId}`,
                        search: searchParams.toString(),
                      },
                      { state: { fromList: true } },
                    )
                  }
                />
              </li>
            ))}
          </RecordGroupCard>
        ))}
        {sessionsQuery.hasNextPage && (
          <Button
            onClick={() => void handleMore()}
            aria-disabled={sessionsQuery.isFetchingNextPage}
            className="self-start"
          >
            이전 기록 더 보기
          </Button>
        )}
      </>
    );
  };

  return (
    <>
      <RecordStats stats={toRecordStats(statisticsQuery.data?.summary.focusSeconds, lastPage)} />
      {renderList()}
    </>
  );
}
