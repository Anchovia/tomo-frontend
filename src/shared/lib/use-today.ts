import { useEffect, useState } from 'react';

import { isSameDay } from './calendar-date';

// 화면을 켜 둔 채 자정이 지나도 오늘 날짜가 바뀌도록 한다.
export function useToday() {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setToday((prev) => (isSameDay(prev, now) ? prev : now));
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return today;
}
