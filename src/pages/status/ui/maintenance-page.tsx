import { StatusTray } from './status-tray';

export function MaintenancePage() {
  return (
    <StatusTray
      code="점검"
      title="서비스 점검 중이에요"
      description="점검하는 동안 TOMO를 쓸 수 없어요. 이전까지의 집중 기록은 안전하게 보관돼요."
    />
  );
}
