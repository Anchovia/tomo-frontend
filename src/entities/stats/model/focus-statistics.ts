export type FocusStatisticsPeriod = 'DAY' | 'WEEK' | 'MONTH';

export type FocusStatisticsParams = {
  period: FocusStatisticsPeriod;
  date?: string;
};

export type FocusStatisticsChartPoint = {
  key: string;
  label: string;
  focusSeconds: number;
  isCurrent: boolean;
};

export type FocusStatistics = {
  period: FocusStatisticsPeriod;
  range: { startDate: string; endDate: string };
  hasRecords: boolean;
  summary: {
    focusSeconds: number;
    // DAY에서는 필드 자체가 오지 않는다
    dailyAverageSeconds?: number;
    cumulativeFocusSeconds: number;
  };
  comparison: {
    previousFocusSeconds: number;
    differenceSeconds: number;
  };
  chart: {
    granularity: 'HOUR' | 'DAY';
    points: FocusStatisticsChartPoint[];
  };
};
