import { useNavigate } from 'react-router';

import { isSamePeriod, type PeriodUnit } from '@/shared/lib';
import { Button, Card, EmptyState } from '@/shared/ui';

import { RECORD_WEEK_STARTS_ON } from '../model/record-period';

const CURRENT_EMPTY_TITLE: Record<PeriodUnit, string> = {
  day: '오늘은 아직 집중 기록이 없어요',
  week: '이번 주에는 아직 집중 기록이 없어요',
  month: '이번 달에는 아직 집중 기록이 없어요',
};

type RecordsEmptyProps = {
  unit: PeriodUnit;
  date: Date;
};

export function RecordsEmpty({ unit, date }: RecordsEmptyProps) {
  const navigate = useNavigate();
  const current = isSamePeriod(date, new Date(), unit, RECORD_WEEK_STARTS_ON);

  return (
    <Card className="py-24">
      {current ? (
        <EmptyState
          icon="clock"
          title={CURRENT_EMPTY_TITLE[unit]}
          action={
            <Button variant="primary" icon="play" onClick={() => navigate('/focus')}>
              집중 시작
            </Button>
          }
          className="mx-auto w-[400px]"
        />
      ) : (
        <EmptyState
          icon="clock"
          title="이 기간에는 집중 기록이 없어요"
          className="mx-auto w-[400px]"
        />
      )}
    </Card>
  );
}

type RecordsErrorProps = {
  onRetry: () => void;
};

export function RecordsError({ onRetry }: RecordsErrorProps) {
  return (
    <Card className="py-24">
      <EmptyState
        icon="clock"
        title="기록을 불러오지 못했어요"
        action={<Button onClick={onRetry}>다시 시도</Button>}
        className="mx-auto w-[400px]"
      />
    </Card>
  );
}
