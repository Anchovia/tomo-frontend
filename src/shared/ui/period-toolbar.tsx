import {
  cn,
  formatPeriodLabel,
  getPeriodRange,
  isSameDay,
  PeriodUnit,
  shiftPeriod,
  startOfDay,
} from '../lib';
import { Button } from './button';
import { IconButton } from './icon-button';
import { Segmented, SegmentedItem } from './segmented';

const UNIT_OPTIONS: { value: PeriodUnit; label: string }[] = [
  { value: 'day', label: '일' },
  { value: 'week', label: '주' },
  { value: 'month', label: '월' },
];

const STEP_LABEL: Record<PeriodUnit, { prev: string; next: string }> = {
  day: { prev: '이전 날', next: '다음 날' },
  week: { prev: '이전 주', next: '다음 주' },
  month: { prev: '이전 달', next: '다음 달' },
};

function isPeriodUnit(value: string): value is PeriodUnit {
  return UNIT_OPTIONS.some((option) => option.value === value);
}

export interface PeriodToolbarProps {
  unit: PeriodUnit;
  date: Date;
  onUnitChange?: (unit: PeriodUnit) => void;
  onDateChange: (date: Date) => void;
  today?: Date;
  maxDate?: Date;
  className?: string;
}

export function PeriodToolbar({
  unit,
  date,
  onUnitChange,
  onDateChange,
  today,
  maxDate,
  className,
}: PeriodToolbarProps) {
  const stepLabel = STEP_LABEL[unit];

  return (
    <div className={cn('flex items-center justify-between', className)}>
      <h2 aria-live="polite" className="text-heading-2 text-text-primary">
        {formatPeriodLabel(date, unit)}
      </h2>

      <div className="flex items-center gap-24">
        {onUnitChange && (
          <Segmented
            value={unit}
            aria-label="기간 단위"
            onValueChange={(value) => {
              if (isPeriodUnit(value)) onUnitChange(value);
            }}
          >
            {UNIT_OPTIONS.map(({ value, label }) => (
              <SegmentedItem key={value} value={value}>
                {label}
              </SegmentedItem>
            ))}
          </Segmented>
        )}

        <div className="flex items-center gap-8">
          <Button
            onClick={() => {
              const target = today ?? new Date();
              if (!isSameDay(date, target)) onDateChange(target);
            }}
          >
            오늘
          </Button>
          <IconButton
            variant="secondary"
            icon="chevron-left"
            aria-label={stepLabel.prev}
            onClick={() => onDateChange(shiftPeriod(date, unit, -1))}
          />
          <IconButton
            variant="secondary"
            icon="chevron-right"
            aria-label={stepLabel.next}
            disabled={maxDate && getPeriodRange(date, unit).end >= startOfDay(maxDate)}
            onClick={() => onDateChange(shiftPeriod(date, unit, 1))}
          />
        </div>
      </div>
    </div>
  );
}
