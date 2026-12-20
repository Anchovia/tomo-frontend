import { Link } from 'react-router';

import { Button } from '@/shared/ui';

import { StatusTray } from './status-tray';

export function ForbiddenPage() {
  return (
    <StatusTray
      code="403"
      title="접근할 수 없는 페이지예요"
      description="이 페이지를 볼 수 있는 권한이 없어요."
      actions={
        <Button variant="primary" size="lg" asChild>
          <Link to="/">홈으로</Link>
        </Button>
      }
    />
  );
}
