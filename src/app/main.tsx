import './globals.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { restoreSession, syncSessionAcrossTabs } from '@/shared/api';

import { App } from './app';

// 네트워크·서버 오류로 복구에 실패하면 브라우저 기본 오류 보고로 넘긴다. 앱은 비로그인 상태로 계속 쓸 수 있다.
const restore = () => void restoreSession().catch(reportError);

syncSessionAcrossTabs(restore);
restore();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
