import googleLogoUrl from '@/shared/assets/google-logo.svg';
import kakaoLogoUrl from '@/shared/assets/kakao-logo.svg';
import { cn } from '@/shared/lib';

export type SocialButtonProps = {
  provider: 'kakao' | 'google';
  loading?: boolean;
  onClick: () => void;
};

const LOGO = { kakao: kakaoLogoUrl, google: googleLogoUrl } as const;
const LABEL = { kakao: '카카오 로그인', google: 'Google 계정으로 로그인' } as const;

export function SocialButton({ provider, loading = false, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className={cn(
        'flex h-[60px] w-full cursor-pointer items-center justify-center gap-8 rounded-md text-body-bold',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus',
        provider === 'kakao'
          ? 'bg-brand-kakao text-brand-kakao-text'
          : 'border border-border-strong bg-bg-card text-text-primary',
      )}
    >
      <img src={LOGO[provider]} alt="" width={20} height={20} />
      {LABEL[provider]}
    </button>
  );
}
