import { Link } from 'react-router';

import { Button, Logo } from '@/shared/ui';

export type HeaderGuestProps = {
  homeHref: string;
  // 점검 및 상태 화면에서는 버튼을 숨긴다.
  showActions?: boolean;
  onLogin?: () => void;
  onStart?: () => void;
};

export function HeaderGuest({ homeHref, showActions = true, onLogin, onStart }: HeaderGuestProps) {
  return (
    <header className="h-64 border-b border-border-subtle bg-bg-page px-32">
      <div className="mx-auto flex h-full max-w-content items-center justify-between">
        <Link to={homeHref} aria-label="홈">
          <Logo />
        </Link>
        {showActions && (
          <div className="flex gap-12">
            <Button variant="ghost" onClick={onLogin}>
              로그인
            </Button>
            <Button variant="primary" onClick={onStart}>
              무료로 시작하기
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
