/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string | undefined;
  readonly VITE_GOOGLE_CLIENT_ID: string | undefined;
  readonly VITE_KAKAO_REST_API_KEY: string | undefined;
  readonly VITE_FIREBASE_API_KEY: string | undefined;
  readonly VITE_FIREBASE_PROJECT_ID: string | undefined;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string | undefined;
  readonly VITE_FIREBASE_APP_ID: string | undefined;
  readonly VITE_FIREBASE_VAPID_KEY: string | undefined;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
