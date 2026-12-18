import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { type SocialProvider, useMyProfile } from '@/entities/user';
import { type OAuthProvider, startWithdrawalReauth } from '@/features/social-login';
import { AgreementRow, Banner, Button, Card, toast } from '@/shared/ui';

import { PROVIDER_LABEL } from '../model/account';
import { ProfileCardSkeleton, ProfileLoadError } from './profile-load-state';

const OAUTH_PROVIDER: Record<SocialProvider, OAuthProvider> = { GOOGLE: 'google', KAKAO: 'kakao' };

// 서버가 탈퇴할 때 지우는 범위(POST /users/me/withdrawal). 따로 보관하는 정보는 없다.
const DELETED_ITEMS = [
  '프로필(닉네임·프로필 이미지)',
  'To-do·카테고리',
  '집중 기록·회고·통계',
  '알림·알림 설정',
  '약관 동의 이력·소셜 계정 연결',
];

export function WithdrawalSection() {
  const navigate = useNavigate();
  const { data: profile, isPending, isError, isFetching, refetch } = useMyProfile();
  const [agreed, setAgreed] = useState(false);
  // 소셜 로그인 화면으로 넘어가는 동안 다시 누르지 못하게 한다.
  const [redirecting, setRedirecting] = useState(false);

  // 소셜 화면에서 뒤로 가기로 돌아오면 페이지가 그대로 복원되므로 버튼을 다시 풀어 준다.
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setRedirecting(false);
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, []);

  if (isPending) return <ProfileCardSkeleton />;
  if (isError) return <ProfileLoadError retrying={isFetching} onRetry={() => void refetch()} />;

  const handleWithdraw = async () => {
    setRedirecting(true);
    try {
      await startWithdrawalReauth(OAUTH_PROVIDER[profile.provider]);
    } catch {
      setRedirecting(false);
      toast('본인 확인 화면을 열지 못했어요. 잠시 후 다시 시도해 주세요', { icon: 'info' });
    }
  };

  return (
    <Card className="gap-20">
      <Banner tone="danger">
        탈퇴하면 기록을 되돌릴 수 없어요. 다시 가입해도 새 계정으로 시작해요.
      </Banner>
      <div className="flex flex-col gap-8">
        <h2 className="text-body-bold text-text-primary">탈퇴하면 지워지는 정보</h2>
        <ul className="flex flex-col gap-8 text-body text-text-secondary">
          {DELETED_ITEMS.map((item) => (
            <li key={item}>
              <span aria-hidden>· </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <hr className="border-border-subtle" />
      <AgreementRow
        label="위 내용을 확인했고, 복구할 수 없다는 점에 동의해요."
        checked={agreed}
        onCheckedChange={setAgreed}
      />
      <p className="text-caption text-text-muted">
        탈퇴하려면 {PROVIDER_LABEL[profile.provider]} 계정으로 한 번 더 로그인해야 해요.
      </p>
      <div className="flex justify-end gap-8">
        <Button onClick={() => void navigate('/settings/profile')}>취소</Button>
        <Button
          variant="primary"
          disabled={!agreed || redirecting}
          aria-busy={redirecting || undefined}
          onClick={() => void handleWithdraw()}
        >
          탈퇴하기
        </Button>
      </div>
    </Card>
  );
}
