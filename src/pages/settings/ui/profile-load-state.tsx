import { Banner, Card } from '@/shared/ui';

/** 내 프로필을 불러오는 동안 카드 자리를 잡아 둔다. */
export function ProfileCardSkeleton() {
  return (
    <Card role="status" className="gap-24">
      <span className="sr-only">불러오는 중</span>
      <div aria-hidden className="flex flex-col gap-24 motion-safe:animate-pulse">
        <div className="flex items-center gap-24">
          <div className="size-[96px] rounded-full bg-bg-well" />
          <div className="h-control w-[120px] rounded-md bg-bg-well" />
        </div>
        <div className="h-[48px] w-[480px] max-w-full rounded-md bg-bg-well" />
        <div className="h-control w-[160px] rounded-md bg-bg-well" />
      </div>
    </Card>
  );
}

export type ProfileLoadErrorProps = {
  retrying: boolean;
  onRetry: () => void;
};

export function ProfileLoadError({ retrying, onRetry }: ProfileLoadErrorProps) {
  return (
    <Banner
      tone="danger"
      action={
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="shrink-0 cursor-pointer rounded-sm text-label-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:cursor-default disabled:text-text-disabled"
        >
          {retrying ? '불러오는 중' : '다시 시도'}
        </button>
      }
    >
      프로필 정보를 불러오지 못했어요.
    </Banner>
  );
}
