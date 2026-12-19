import { useSearchParams } from 'react-router';

import { type PeriodUnit, toDateKey } from '@/shared/lib';
import { PeriodToolbar } from '@/shared/ui';

import { parseRecordPeriod, RECORD_WEEK_STARTS_ON } from '../model/record-period';
import { MonthRecords } from './month-records';
import { SessionRecords } from './session-records';

export function RecordsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { unit, date } = parseRecordPeriod(searchParams);

  const changePeriod = (nextUnit: PeriodUnit, nextDate: string) => {
    setSearchParams({ unit: nextUnit, date: nextDate });
  };

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-24 pt-48 pb-[96px]">
      <h1 className="text-heading-1 text-text-primary">집중 기록</h1>
      <PeriodToolbar
        unit={unit}
        date={date}
        onUnitChange={(next) => changePeriod(next, toDateKey(date))}
        onDateChange={(next) => changePeriod(unit, toDateKey(next))}
        weekStartsOn={RECORD_WEEK_STARTS_ON}
      />
      {unit === 'month' ? (
        <MonthRecords month={date} onOpenDay={(dateKey) => changePeriod('day', dateKey)} />
      ) : (
        <SessionRecords unit={unit} date={date} />
      )}
    </div>
  );
}
