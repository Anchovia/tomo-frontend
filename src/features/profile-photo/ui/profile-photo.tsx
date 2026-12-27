import { type ChangeEvent, useRef, useState } from 'react';

import defaultProfileUrl from '@/shared/assets/default-profile.svg';
import { Avatar, Button, IconButton } from '@/shared/ui';

import { IMAGE_ERROR_MESSAGE, type ImageErrorCode, validateImage } from '../model/validate-image';

export type ProfilePhotoProps = {
  nickname: string;
  src?: string | null;
  uploading?: boolean;
  error?: ImageErrorCode;
  onSelect: (file: File) => void;
  onRemove: () => void;
  onCheckingChange?: (checking: boolean) => void;
};

export function ProfilePhoto({
  nickname,
  src,
  uploading = false,
  error,
  onSelect,
  onRemove,
  onCheckingChange,
}: ProfilePhotoProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const latestFile = useRef<File | null>(null);
  const [checkError, setCheckError] = useState<ImageErrorCode | null>(null);
  const [prevUploading, setPrevUploading] = useState(uploading);
  const errorCode = checkError ?? error;

  if (uploading !== prevUploading) {
    setPrevUploading(uploading);
    if (uploading) setCheckError(null);
  }

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 같은 파일을 다시 골라도 change가 발생하게 비운다.
    event.target.value = '';
    if (!file) return;
    latestFile.current = file;
    onCheckingChange?.(true);
    const code = await validateImage(file);
    if (latestFile.current !== file) return;
    onCheckingChange?.(false);
    setCheckError(code);
    if (!code) onSelect(file);
  };

  const handleRemove = () => {
    latestFile.current = null;
    onCheckingChange?.(false);
    setCheckError(null);
    onRemove();
  };

  return (
    <div className="flex items-center gap-24">
      {/* 사진이 없으면 가입 후 서버가 쓰는 기본 토마토 이미지를 미리 보여 준다. */}
      <div className="relative flex shrink-0">
        <Avatar size="lg" name={nickname} src={src ?? defaultProfileUrl} />
        <IconButton
          variant="secondary"
          icon={src ? 'close' : 'plus'}
          aria-label={src ? '사진 삭제' : '사진 추가'}
          disabled={uploading}
          onClick={src ? handleRemove : () => inputRef.current?.click()}
          className="absolute -right-4 bottom-0 size-32 shadow-card"
        />
      </div>
      <div className="flex flex-col gap-8">
        <Button
          icon="camera"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="self-start"
        >
          사진 선택
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={handleChange}
        />
        {errorCode ? (
          <p role="alert" className="text-caption text-text-danger">
            {IMAGE_ERROR_MESSAGE[errorCode]}
          </p>
        ) : (
          <p className="text-caption text-text-muted">
            JPG·PNG·WebP · 최대 5MB · 가로·세로 4,096px 이하
          </p>
        )}
      </div>
    </div>
  );
}
