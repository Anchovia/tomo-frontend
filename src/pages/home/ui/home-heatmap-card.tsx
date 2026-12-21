import { useState } from 'react';

import { addDays, startOfDay, startOfWeek, toDateKey } from '@/shared/lib';
import { Card, CardHeader, Heatmap, type HeatmapDay } from '@/shared/ui';

const WEEKS_BEFORE = 58;

// 집중 잔디는 MVP 2차 기능이라 데이터 없이 틀만 띄운다.
function emptyYear(today: Date): HeatmapDay[] {
  const end = startOfDay(today);
  const start = addDays(startOfWeek(end), -WEEKS_BEFORE * 7);
  const count = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(start, i);
    return {
      date: toDateKey(date),
      level: 0,
      label: `${date.getMonth() + 1}월 ${date.getDate()}일 · 준비 중`,
    };
  });
}

export function HomeHeatmapCard() {
  const [days] = useState(() => emptyYear(new Date()));
  return (
    <Card className="gap-16">
      <CardHeader title="집중 잔디" />
      <Heatmap days={days} aria-label="최근 집중 잔디(준비 중)" />
    </Card>
  );
}
