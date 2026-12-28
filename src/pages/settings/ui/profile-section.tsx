import { useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router';

import {
  canBecomeValidNickname,
  getNicknameFormatError,
  isValidNickname,
  type MyProfile,
  myProfileQueryKey,
  normalizeNickname,
  type SocialProvider,
  useMyProfile,
} from '@/entities/user';
import { type ImageErrorCode, ProfilePhoto } from '@/features/profile-photo';
import { isApiError } from '@/shared/api';
import googleLogoUrl from '@/shared/assets/google-logo.svg';
import kakaoLogoUrl from '@/shared/assets/kakao-logo.svg';
import { cn } from '@/shared/lib';
import { Button, Card, Input, toast } from '@/shared/ui';

import { useUpdateProfile } from '../api/account-api';
import { PROVIDER_LABEL } from '../model/account';
import { ProfileCardSkeleton, ProfileLoadError } from './profile-load-state';

const NICKNAME_RULE = '2~12자, 한글·영문·숫자만 쓸 수 있어요.';
const PROVIDER_LOGO: Record<SocialProvider, string> = {
  GOOGLE: googleLogoUrl,
  KAKAO: kakaoLogoUrl,
};
const IMAGE_ERROR_CODES: readonly string[] = [
  'INVALID_IMAGE_FILE',
  'IMAGE_FILE_TOO_LARGE',
  'UNSUPPORTED_IMAGE_FORMAT',
  'IMAGE_UPLOAD_FAILED',
] satisfies ImageErrorCode[];

// 저장 응답으로 알게 된 닉네임 문제. 중복은 저장해 봐야 알 수 있다.
type NicknameRejection = { nickname: string; reason: 'taken' | 'forbidden' };

const REJECTION_MESSAGE: Record<NicknameRejection['reason'], string> = {
  taken: '이미 사용 중인 닉네임이에요.',
  forbidden: '사용할 수 없는 닉네임이에요.',
};

function getNicknameField(nickname: string, rejection: NicknameRejection | null) {
  if (rejection?.nickname === nickname) {
    return { status: 'error', helper: REJECTION_MESSAGE[rejection.reason] } as const;
  }
  const formatError = getNicknameFormatError(nickname);
  if (formatError) return { status: 'error', helper: formatError } as const;
  return { status: 'default', helper: NICKNAME_RULE } as const;
}

function ProfileForm({ profile }: { profile: MyProfile }) {
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfile();
  // 사용자가 고치기 전에는 서버의 닉네임을 그대로 보여 준다.
  const [draft, setDraft] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [rejection, setRejection] = useState<NicknameRejection | null>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string } | 'reset' | null>(null);
  const [photoError, setPhotoError] = useState<ImageErrorCode>();
  const [checkingPhoto, setCheckingPhoto] = useState(false);

  const nickname = normalizeNickname(draft ?? profile.nickname);
  const nicknameValid = isValidNickname(nickname);
  // 한글을 조합하는 중에는 완성될 수 있는 글자를 오류로 보지 않는다.
  const isTypingNickname = composing && canBecomeValidNickname(nickname) && !nicknameValid;
  const nicknameField = isTypingNickname
    ? ({ status: 'default', helper: NICKNAME_RULE } as const)
    : getNicknameField(nickname, rejection);
  const nicknameChanged = nickname !== profile.nickname;
  const isSaving = updateProfile.isPending;
  const canSave =
    (nicknameChanged || photo !== null) &&
    nicknameValid &&
    nicknameField.status !== 'error' &&
    !checkingPhoto &&
    !isSaving;

  useEffect(() => {
    if (!photo || photo === 'reset') return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const handleSelectPhoto = (file: File) => {
    setPhotoError(undefined);
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const handleRemovePhoto = () => {
    setPhotoError(undefined);
    setPhoto(photo ? null : 'reset');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    setPhotoError(undefined);
    const nextNickname = nicknameChanged ? nickname : undefined;
    updateProfile.mutate(
      photo === 'reset'
        ? { nickname: nextNickname, resetProfileImage: true }
        : photo
          ? { nickname: nextNickname, file: photo.file }
          : { nickname },
      {
        // 성공 처리 전에 내 프로필을 다시 받아 오므로, 입력값을 비우면 새 프로필이 보인다.
        onSuccess: () => {
          toast('변경사항을 저장했어요');
          // 다시 받지 못했으면 저장 전 프로필이 보이므로 입력값을 남겨 둔다.
          if (queryClient.getQueryState(myProfileQueryKey)?.status === 'error') return;
          setDraft(null);
          setPhoto((current) => (current === photo ? null : current));
        },
        onError: (error) => {
          const code = isApiError(error) ? error.code : null;
          if (code === 'DUPLICATE_NICKNAME') return setRejection({ nickname, reason: 'taken' });
          if (code === 'INVALID_REQUEST' && nicknameChanged)
            return setRejection({ nickname, reason: 'forbidden' });
          if (code && IMAGE_ERROR_CODES.includes(code))
            return setPhotoError(code as ImageErrorCode);
          toast('변경사항을 저장하지 못했어요. 잠시 후 다시 시도해 주세요', { icon: 'info' });
        },
      },
    );
  };

  const account = [PROVIDER_LABEL[profile.provider], profile.email].filter(Boolean).join(' · ');

  return (
    <Card className="gap-24">
      <form noValidate onSubmit={handleSubmit} className="contents">
        <ProfilePhoto
          nickname={profile.nickname}
          src={photo === 'reset' ? null : (photo?.url ?? profile.profileImageUrl)}
          uploading={isSaving}
          error={photoError}
          onSelect={handleSelectPhoto}
          onRemove={handleRemovePhoto}
          onCheckingChange={setCheckingPhoto}
        />
        <Input
          label="닉네임"
          value={draft ?? profile.nickname}
          onChange={(event) => setDraft(event.target.value)}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          status={nicknameField.status}
          helper={nicknameField.helper}
          disabled={isSaving}
          autoComplete="nickname"
          className="w-[480px] max-w-full"
        />
        <hr className="border-border-subtle" />
        <div className="flex flex-col gap-8">
          <h2 className="text-label-bold text-text-primary">연결된 계정</h2>
          <div className="flex items-center gap-8">
            <span
              className={cn(
                'flex size-[28px] shrink-0 items-center justify-center rounded-full',
                profile.provider === 'KAKAO'
                  ? 'bg-brand-kakao'
                  : 'border border-border-strong bg-bg-card',
              )}
            >
              <img src={PROVIDER_LOGO[profile.provider]} alt="" width={16} height={16} />
            </span>
            <p className="min-w-0 text-body break-all text-text-primary">{account}</p>
          </div>
        </div>
        <div className="flex items-center gap-16">
          <Button
            type="submit"
            variant="primary"
            disabled={!canSave}
            aria-busy={isSaving || undefined}
          >
            변경사항 저장
          </Button>
          <Link
            to="/settings/withdrawal"
            className="ml-auto rounded-sm text-label text-text-danger hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
          >
            회원 탈퇴
          </Link>
        </div>
      </form>
    </Card>
  );
}

export function ProfileSection() {
  const { data: profile, isPending, isFetching, refetch } = useMyProfile();

  if (isPending) return <ProfileCardSkeleton />;
  // 다시 받다가 실패해도 이미 받은 프로필이 있으면 입력하던 내용을 그대로 보여 준다.
  if (!profile) return <ProfileLoadError retrying={isFetching} onRetry={() => void refetch()} />;
  return <ProfileForm profile={profile} />;
}
