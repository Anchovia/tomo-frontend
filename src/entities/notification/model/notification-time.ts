const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

function formatClock(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/**
 * 알림 생성 시각을 목록에 보여 줄 말로 바꾼다. 기기 시계가 아니라 서버가 준 createdAt을 기준으로 센다.
 * 오늘은 '방금 전'·'N분 전'·'N시간 전', 어제는 '어제 HH:mm', 그 전은 'M월 D일 HH:mm'이다.
 */
export function formatNotificationTime(createdAt: string, now = new Date()) {
  const created = new Date(createdAt);
  const diff = now.getTime() - created.getTime();
  const daysAgo = Math.round((startOfDay(now) - startOfDay(created)) / (24 * HOUR_MS));

  if (daysAgo <= 0) {
    if (diff < MINUTE_MS) return '방금 전';
    if (diff < HOUR_MS) return `${Math.floor(diff / MINUTE_MS)}분 전`;
    return `${Math.floor(diff / HOUR_MS)}시간 전`;
  }
  if (daysAgo === 1) return `어제 ${formatClock(created)}`;
  return `${created.getMonth() + 1}월 ${created.getDate()}일 ${formatClock(created)}`;
}
