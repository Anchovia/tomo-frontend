import { useNavigate } from 'react-router';

import {
  FocusSessionDetail,
  formatFocusMinutes,
  RecordListItem,
  toFocusRecordSummary,
  useAllFocusSessions,
  useFocusSessionDetails,
} from '@/entities/record';
import { useFocusStatistics } from '@/entities/stats';
import { formatPeriodLabel, toDateKey } from '@/shared/lib';
import { Button, Card, CardHeader, EmptyState } from '@/shared/ui';

import { sortByStartedAt, toTimelineSegments } from '../model/stats-day';
import { formatSeconds } from '../model/stats-overview';
import { FocusTimeline } from './focus-timeline';
import { StatsSummaryCard } from './stats-summary-card';

export type StatsDayDetailProps = {
  day: Date;
  onBack: () => void;
};

export function StatsDayDetail({ day, onBack }: StatsDayDetailProps) {
  const navigate = useNavigate();
  const params = { period: 'DAY', date: toDateKey(day) } as const;
  const statisticsQuery = useFocusStatistics(params);
  const sessionsQuery = useAllFocusSessions(params);
  const sessions = sessionsQuery.data?.session;
  const focusSeconds = statisticsQuery.data?.summary.focusSeconds;
  // 일시정지·휴식 합계는 목록에 없어 세션마다 상세를 받아 더한다(하루 세션 수만큼 요청)
  const details = useFocusSessionDetails(sessions?.map((session) => session.sessionId) ?? []);
  const sumDetails = (pick: (detail: FocusSessionDetail) => number) =>
    sessions && details.data
      ? formatFocusMinutes(details.data.reduce((sum, detail) => sum + pick(detail), 0))
      : null;

  const detailsRetry = details.isError && (
    <button type="button" className="underline" onClick={details.refetch}>
      불러오지 못했어요 · 다시 시도
    </button>
  );

  const renderTimeline = () => {
    if (sessions) return <FocusTimeline segments={toTimelineSegments(day, sessions)} />;
    if (sessionsQuery.isError) {
      return <p className="text-body text-text-secondary">타임라인을 불러오지 못했어요</p>;
    }
    return (
      <div role="status" className="h-[108px] rounded-md bg-bg-well motion-safe:animate-pulse">
        <span className="sr-only">불러오는 중</span>
      </div>
    );
  };

  const renderRecords = () => {
    if (sessionsQuery.isError && !sessions) {
      return (
        <EmptyState
          icon="clock"
          title="집중 기록을 불러오지 못했어요"
          action={<Button onClick={() => void sessionsQuery.refetch()}>다시 시도</Button>}
        />
      );
    }
    if (!sessions) {
      return (
        <div role="status" className="h-[160px] rounded-md bg-bg-well motion-safe:animate-pulse">
          <span className="sr-only">불러오는 중</span>
        </div>
      );
    }
    if (sessions.length === 0) {
      return <EmptyState icon="calendar" title="이 날은 집중 기록이 없어요" />;
    }
    return (
      <ul className="-mx-20 flex flex-col gap-16">
        {sortByStartedAt(sessions).map((session) => (
          <li key={session.sessionId}>
            <RecordListItem
              record={{
                ...toFocusRecordSummary(session),
                endedAt: session.endedAt,
                reflection:
                  session.recordId === null ? null : (session.reflection ?? '한 줄 회고 없음'),
              }}
              onOpen={() => navigate(`/records/${session.sessionId}`)}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="flex flex-col gap-24">
      <Button variant="ghost" icon="chevron-left" onClick={onBack} className="self-start">
        캘린더
      </Button>
      <h1 className="text-heading-1 text-text-primary">{formatPeriodLabel(day, 'day')}</h1>

      <StatsSummaryCard
        stats={[
          {
            label: '집중 시간',
            value: focusSeconds === undefined ? null : formatSeconds(focusSeconds),
          },
          {
            label: '일시정지',
            value: sumDetails((detail) => detail.totalPausedMinutes),
            caption: detailsRetry,
          },
          {
            label: '휴식',
            value: sumDetails((detail) => detail.totalBreakMinutes),
            caption: detailsRetry,
          },
        ]}
      />

      <Card className="gap-16 py-24">
        <CardHeader title="집중 타임라인" />
        {renderTimeline()}
      </Card>

      <Card className="gap-16 py-24">
        <CardHeader title={`집중 기록 ${sessions ? sessions.length : ''}`.trim()} />
        {renderRecords()}
      </Card>
    </div>
  );
}
