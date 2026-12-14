const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

// 값이 없으면 모든 요청이 엉뚱한 주소로 가므로 앱 시작 시점에 바로 알린다.
if (!apiBaseUrl) {
  throw new Error(
    'VITE_API_BASE_URL 환경 변수가 없습니다. .env.local에 API 서버 주소를 넣어 주세요.',
  );
}

// 주소 끝에 /가 붙어 있으면 요청 주소가 //api/v1이 되어 서버가 400으로 막는다.
export const API_BASE_URL = apiBaseUrl.replace(/\/+$/, '');
