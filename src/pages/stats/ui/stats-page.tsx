import { useLocation, useNavigate, useSearchParams } from 'react-router';

import { TabItem, TabList, TabPanel, Tabs } from '@/shared/ui';

import { parseStatsSearch, type StatsSearch, toStatsSearch } from '../model/stats-search';
import { StatsCalendar } from './stats-calendar';
import { StatsDayDetail } from './stats-day-detail';
import { StatsOverview } from './stats-overview';

type StatsHistoryState = { fromCalendar?: boolean };

export function StatsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = parseStatsSearch(searchParams);
  const update = (next: Partial<StatsSearch>, state?: StatsHistoryState) =>
    setSearchParams(toStatsSearch({ ...search, ...next }), { state });
  const fromCalendar = (location.state as StatsHistoryState | null)?.fromCalendar === true;

  if (search.tab === 'calendar' && search.day) {
    const { day } = search;
    return (
      <div className="mx-auto flex w-full max-w-content flex-col pt-48 pb-[96px]">
        <StatsDayDetail
          day={day}
          onBack={() => (fromCalendar ? navigate(-1) : update({ day: null, date: day }))}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-24 pt-48 pb-[96px]">
      <h1 className="text-heading-1 text-text-primary">통계</h1>
      <Tabs
        value={search.tab}
        onValueChange={(value) => update({ tab: value === 'calendar' ? 'calendar' : 'overview' })}
      >
        <TabList>
          <TabItem value="overview">개요</TabItem>
          <TabItem value="calendar">캘린더</TabItem>
        </TabList>
        <TabPanel value="overview" className="pt-24">
          <StatsOverview
            unit={search.unit}
            date={search.date}
            onChange={(unit, date) => update({ unit, date })}
          />
        </TabPanel>
        <TabPanel value="calendar" className="pt-24">
          <StatsCalendar
            month={search.date}
            onMonthChange={(date) => update({ date })}
            onOpenDay={(day) => update({ day }, { fromCalendar: true })}
          />
        </TabPanel>
      </Tabs>
    </div>
  );
}
