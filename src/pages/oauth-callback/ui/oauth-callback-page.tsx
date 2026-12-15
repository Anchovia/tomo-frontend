export type OAuthCallbackPageProps = {
  provider: 'kakao' | 'google';
};

const PROVIDER_LABEL = { kakao: '카카오', google: 'Google' } as const;

export function OAuthCallbackPage({ provider }: OAuthCallbackPageProps) {
  return (
    <div className="mx-auto w-full max-w-content py-48">
      <h1 className="text-heading-2 text-text-primary">{PROVIDER_LABEL[provider]} 로그인</h1>
    </div>
  );
}
