import { Link, useNavigate } from 'react-router';

import { Button } from '@/shared/ui';

import { StatusTray } from './status-tray';

declare global {
  interface Window {
    // 설치된 TypeScript에 Navigation API 타입이 없고, 지원하지 않는 브라우저도 있다.
    readonly navigation?: { readonly canGoBack: boolean };
  }
}

export function NotFoundPage() {
  const navigate = useNavigate();

  // 새 탭 화면이나 다른 사이트도 history.length에 포함되므로, 서비스 안의 기록만 보는 canGoBack으로 판단한다.
  const goBack = () => {
    if (window.navigation?.canGoBack) {
      navigate(-1);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <StatusTray
      code="404"
      title="페이지를 찾을 수 없어요"
      description="요청하신 페이지가 없거나 주소가 바뀌었을 수 있어요."
      actions={
        <>
          <Button variant="primary" size="lg" asChild>
            <Link to="/">홈으로</Link>
          </Button>
          <Button size="lg" icon="chevron-left" onClick={goBack}>
            이전 페이지
          </Button>
        </>
      }
    />
  );
}
