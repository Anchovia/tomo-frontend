import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import {
  AGE_CHECK_DOCUMENT,
  formatPolicyMeta,
  PolicyContent,
  type PolicyDocument,
  PRIVACY_CONSENT_DOCUMENT,
  TERMS_DOCUMENT,
} from '@/entities/policy';
import {
  canBecomeValidNickname,
  getNicknameFormatError,
  isValidNickname,
  normalizeNickname,
} from '@/entities/user';
import { type ImageErrorCode, ProfilePhoto } from '@/features/profile-photo';
import { isApiError, isSignupUnconfirmed, setSignupUnconfirmed } from '@/shared/api';
import { AgreementRow, Button, Input, PolicyViewer, toast } from '@/shared/ui';

import { useRegisterProfile } from '../api/signup-api';
import type { NicknameStatus } from '../model/nickname';
import { useNicknameAvailability } from '../model/use-nickname-availability';

type AgreementKey = 'age14OrOlder' | 'termsAgreed' | 'privacyAgreed';

const AGREEMENT_ITEMS: { key: AgreementKey; label: string; document: PolicyDocument }[] = [
  { key: 'age14OrOlder', label: '(필수) 만 14세 이상이에요', document: AGE_CHECK_DOCUMENT },
  { key: 'termsAgreed', label: '(필수) 이용약관에 동의해요', document: TERMS_DOCUMENT },
  {
    key: 'privacyAgreed',
    label: '(필수) 개인정보 수집·이용에 동의해요',
    document: PRIVACY_CONSENT_DOCUMENT,
  },
];

const NO_AGREEMENTS: Record<AgreementKey, boolean> = {
  age14OrOlder: false,
  termsAgreed: false,
  privacyAgreed: false,
};

const NICKNAME_RULE = '2~12자, 한글·영문·숫자만 쓸 수 있어요.';
const SIGNUP_EXPIRED_NOTICE = '가입 시간이 지났어요. 다시 로그인해 주세요';
const SIGNUP_UNCONFIRMED_NOTICE = '이미 가입됐을 수 있어요. 다시 로그인해 주세요';
const IMAGE_ERROR_CODES: readonly string[] = [
  'INVALID_IMAGE_FILE',
  'IMAGE_FILE_TOO_LARGE',
  'UNSUPPORTED_IMAGE_FORMAT',
  'IMAGE_UPLOAD_FAILED',
] satisfies ImageErrorCode[];

function getNicknameField(nickname: string, status: NicknameStatus) {
  const formatError = getNicknameFormatError(nickname);
  if (formatError) return { status: 'error', helper: formatError } as const;
  if (status === 'available') {
    return { status: 'success', helper: `사용 가능한 닉네임이에요. ${NICKNAME_RULE}` } as const;
  }
  if (status === 'taken') {
    return { status: 'error', helper: '이미 사용 중인 닉네임이에요.' } as const;
  }
  if (status === 'takenOnSubmit') {
    return {
      status: 'error',
      helper: '다른 사용자가 먼저 등록한 닉네임이에요. 다시 입력해 주세요.',
    } as const;
  }
  if (status === 'forbidden') {
    return { status: 'error', helper: '사용할 수 없는 닉네임이에요.' } as const;
  }
  if (status === 'checking') {
    return { status: 'default', helper: `확인하는 중이에요. ${NICKNAME_RULE}` } as const;
  }
  return { status: 'default', helper: NICKNAME_RULE } as const;
}

function RequiredLabel({ children }: { children: string }) {
  return (
    <>
      {children} <span aria-hidden>*</span>
    </>
  );
}

export function SignupPage() {
  const navigate = useNavigate();
  const registerProfile = useRegisterProfile();
  const submittingRef = useRef(false);
  // 아직 입력칸을 쓰지 않았으면 null. 처음 열었을 때는 미입력 오류를 보여 주지 않는다.
  const [nicknameInput, setNicknameInput] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [agreements, setAgreements] = useState(NO_AGREEMENTS);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [photoError, setPhotoError] = useState<ImageErrorCode>();
  const [checkingPhoto, setCheckingPhoto] = useState(false);
  // 닫히는 동안에도 내용이 보이도록 마지막 문서를 남겨 둔다.
  const [viewer, setViewer] = useState<{
    key: AgreementKey;
    document: PolicyDocument;
    open: boolean;
  } | null>(null);
  // 가입 응답으로 알게 된 닉네임 문제. 그 닉네임에 머무는 동안만 쓴다.
  const [rejected, setRejected] = useState<{ nickname: string; status: NicknameStatus } | null>(
    null,
  );

  const nickname = normalizeNickname(nicknameInput ?? '');
  const nicknameValid = isValidNickname(nickname);

  const goLoginExpired = useCallback(() => {
    const notice = isSignupUnconfirmed() ? SIGNUP_UNCONFIRMED_NOTICE : SIGNUP_EXPIRED_NOTICE;
    void navigate('/login', { replace: true, state: { notice } });
  }, [navigate]);

  const isSubmitting = registerProfile.isPending;
  const checkedStatus = useNicknameAvailability(
    nickname,
    nicknameValid && !isSubmitting,
    goLoginExpired,
  );
  const nicknameStatus = rejected?.nickname === nickname ? rejected.status : checkedStatus;
  // 한글을 조합하는 중에는 완성될 수 있는 글자를 오류로 보지 않는다.
  const isTypingNickname = composing && canBecomeValidNickname(nickname) && !nicknameValid;
  const nicknameField =
    nicknameInput === null || isTypingNickname
      ? ({ status: 'default', helper: NICKNAME_RULE } as const)
      : getNicknameField(nickname, nicknameStatus);

  // 미리보기 주소는 사진을 바꾸거나 화면을 떠날 때 해제한다.
  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const allAgreed = Object.values(agreements).every(Boolean);
  const canSubmit =
    nicknameValid &&
    allAgreed &&
    nicknameStatus !== 'taken' &&
    nicknameStatus !== 'takenOnSubmit' &&
    nicknameStatus !== 'forbidden' &&
    !checkingPhoto &&
    !isSubmitting;

  const handleSelectPhoto = (file: File) => {
    setPhotoError(undefined);
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const handleRemovePhoto = () => {
    setPhotoError(undefined);
    setPhoto(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || submittingRef.current) return;
    submittingRef.current = true;
    setPhotoError(undefined);
    const wasUnconfirmed = isSignupUnconfirmed();
    setSignupUnconfirmed(true);
    registerProfile.mutate(
      {
        nickname,
        agreements: { age14OrOlder: true, termsAgreed: true, privacyAgreed: true },
        file: photo?.file,
      },
      {
        // 성공하면 로그인 상태가 되어 SignupOnly 가드가 홈으로 보낸다.
        onError: (error) => {
          submittingRef.current = false;
          const code = isApiError(error) ? error.code : null;
          const mayBeRegistered = code === null || code === 'INTERNAL_SERVER_ERROR';
          setSignupUnconfirmed(wasUnconfirmed || mayBeRegistered);
          if (code === 'INVALID_SIGNUP_TOKEN') return goLoginExpired();
          // 닉네임이 이미 쓰이면 서버가 409로 답한다.
          if (code === 'DUPLICATE_NICKNAME') {
            return setRejected({ nickname, status: 'takenOnSubmit' });
          }
          if (code === 'INVALID_NICKNAME') return setRejected({ nickname, status: 'forbidden' });
          if (code && IMAGE_ERROR_CODES.includes(code))
            return setPhotoError(code as ImageErrorCode);
          toast(
            mayBeRegistered
              ? '가입됐는지 확인하지 못했어요. 잠시 후 다시 시도해 주세요'
              : '가입하지 못했어요. 잠시 후 다시 시도해 주세요',
            { icon: 'info' },
          );
        },
      },
    );
  };

  return (
    <div className="flex justify-center px-20 pt-64 pb-[96px]">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex w-[560px] max-w-full flex-col gap-24 rounded-2xl border border-border-subtle bg-bg-card p-40 shadow-card"
      >
        <h1 className="text-heading-1 text-text-primary">환영해요!</h1>
        <ProfilePhoto
          nickname={nickname}
          src={photo?.url}
          uploading={isSubmitting}
          error={photoError}
          onSelect={handleSelectPhoto}
          onRemove={handleRemovePhoto}
          onCheckingChange={setCheckingPhoto}
        />
        <Input
          label={<RequiredLabel>닉네임</RequiredLabel>}
          value={nicknameInput ?? ''}
          onChange={(event) => {
            const next = event.target.value;
            setNicknameInput(next);
            // 다른 닉네임으로 바꾸면 가입 응답의 거부를 지운다. 돌아오면 다시 확인한 결과를 쓴다.
            if (rejected && normalizeNickname(next) !== rejected.nickname) setRejected(null);
          }}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          onBlur={() => setNicknameInput((input) => input ?? '')}
          status={nicknameField.status}
          helper={nicknameField.helper}
          disabled={isSubmitting}
          autoComplete="nickname"
          required
        />
        <hr className="border-border-subtle" />
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-label-bold text-text-primary">약관 동의</legend>
          <AgreementRow
            kind="all"
            label="모두 동의해요"
            checked={allAgreed}
            onCheckedChange={(checked) =>
              setAgreements({ age14OrOlder: checked, termsAgreed: checked, privacyAgreed: checked })
            }
          />
          {AGREEMENT_ITEMS.map((item) => (
            <AgreementRow
              key={item.key}
              label={item.label}
              checked={agreements[item.key]}
              onCheckedChange={(checked) =>
                setAgreements((current) => ({ ...current, [item.key]: checked }))
              }
              onView={() => setViewer({ key: item.key, document: item.document, open: true })}
            />
          ))}
        </fieldset>
        <Button type="submit" variant="primary" size="lg" disabled={!canSubmit}>
          {isSubmitting ? '가입하는 중이에요' : '가입하기'}
        </Button>
      </form>
      {viewer && (
        <PolicyViewer
          open={viewer.open}
          onOpenChange={(open) => setViewer({ ...viewer, open })}
          title={viewer.document.title}
          meta={formatPolicyMeta(viewer.document)}
          content={<PolicyContent document={viewer.document} />}
          onAgree={() => setAgreements((current) => ({ ...current, [viewer.key]: true }))}
        />
      )}
    </div>
  );
}
