import { useId } from 'react';

import { type MyProfile, useMyProfile } from '@/entities/user';
import { Badge, Banner, Card, Icon, toast, Toggle } from '@/shared/ui';

import { useUpdateNotificationSettings } from '../api/notification-settings-api';
import { usePushSetting } from '../model/use-push-setting';

function NotificationSettingsSkeleton() {
  return (
    <Card role="status" className="px-32 py-8">
      <span className="sr-only">불러오는 중</span>
      <div aria-hidden className="flex flex-col motion-safe:animate-pulse">
        <div className="flex items-center justify-between border-b border-border-subtle py-20">
          <div className="h-[26px] w-[80px] rounded-sm bg-bg-well" />
          <div className="h-[26px] w-control rounded-full bg-bg-well" />
        </div>
        <div className="flex items-center justify-between border-b border-border-subtle py-20">
          <div className="h-[26px] w-[200px] rounded-sm bg-bg-well" />
          <div className="h-[26px] w-control rounded-full bg-bg-well" />
        </div>
        <div className="flex items-center justify-between py-20">
          <div className="h-[26px] w-[120px] rounded-sm bg-bg-well" />
          <div className="h-[22px] w-64 rounded-sm bg-bg-well" />
        </div>
      </div>
    </Card>
  );
}

const PUSH_DESCRIPTION = {
  unsupported: '이 브라우저에서는 푸시 알림을 받을 수 없어요.',
  default: '브라우저를 닫아 둬도 알림 시간에 알려 드려요.',
  granted: '브라우저를 닫아 둬도 알림 시간에 알려 드려요.',
  denied: '브라우저에서 알림이 차단돼 있어요. 주소창의 사이트 설정에서 알림을 허용해 주세요.',
} as const;

// 브라우저 푸시. 피그마에 없어 시안으로 확인받는 행이다.
// 권한이 막혔거나 지원하지 않는 브라우저에서도 화면은 그대로 쓰고, 토글만 막는다(노션 IA-047).
function PushRow({ profile }: { profile: MyProfile }) {
  const { availability, enabled, pending, saved, change } = usePushSetting(profile);
  const labelId = useId();
  const descriptionId = useId();
  const blocked = availability === 'unsupported' || availability === 'denied';

  return (
    <div className="flex items-center gap-16 border-b border-border-subtle py-20">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p id={labelId} className="text-body-bold text-text-primary">
          브라우저 푸시
        </p>
        {availability && (
          <p
            id={descriptionId}
            className={
              availability === 'denied'
                ? 'text-label text-text-danger'
                : 'text-label text-text-secondary'
            }
          >
            {PUSH_DESCRIPTION[availability]}
          </p>
        )}
      </div>
      <span role="status" className="flex size-16 shrink-0 items-center justify-center">
        {pending ? (
          <span
            aria-label="저장 중"
            className="size-16 rounded-full border-2 border-bg-well border-t-accent-tomato motion-safe:animate-spin"
          />
        ) : saved ? (
          <Icon name="check" aria-label="저장됨" className="size-16 text-status-done" />
        ) : null}
      </span>
      <Toggle
        aria-labelledby={labelId}
        aria-describedby={availability ? descriptionId : undefined}
        checked={enabled}
        disabled={availability === null || blocked || pending}
        onCheckedChange={(checked) => void change(checked)}
      />
    </div>
  );
}

/** 알림 설정(피그마 IA-047). 일정 알림은 바로 저장하고, 필수 시스템 알림은 끌 수 없다. */
export function NotificationSettingsSection() {
  const { data: profile, isPending, isFetching, refetch } = useMyProfile();
  const updateSettings = useUpdateNotificationSettings();
  const todoLabelId = useId();

  if (isPending) return <NotificationSettingsSkeleton />;
  // 한 번 받은 설정은 다시 받다 실패해도 그대로 보여 준다.
  if (!profile) {
    return (
      <Banner
        tone="danger"
        action={
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="shrink-0 cursor-pointer rounded-sm text-label-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:cursor-default disabled:text-text-disabled"
          >
            {isFetching ? '불러오는 중' : '다시 시도'}
          </button>
        }
      >
        알림 설정을 불러오지 못했어요.
      </Banner>
    );
  }

  // 저장하는 동안에는 누른 값을 먼저 보여 준다. 끝나면 다시 받은 프로필 값을 따른다.
  const notificationEnabled =
    updateSettings.isPending && updateSettings.variables.notificationEnabled !== undefined
      ? updateSettings.variables.notificationEnabled
      : profile.notificationEnabled;

  return (
    <Card className="px-32 py-8">
      <div className="flex items-center gap-16 border-b border-border-subtle py-20">
        <p id={todoLabelId} className="min-w-0 flex-1 text-body-bold text-text-primary">
          일정 알림
        </p>
        <Toggle
          aria-labelledby={todoLabelId}
          checked={notificationEnabled}
          disabled={updateSettings.isPending}
          onCheckedChange={(checked) =>
            updateSettings.mutate(
              { notificationEnabled: checked },
              {
                onError: () =>
                  toast('알림 설정을 바꾸지 못했어요. 다시 시도해 주세요', { icon: 'info' }),
              },
            )
          }
        />
      </div>
      <PushRow profile={profile} />
      <div className="flex items-center gap-16 py-20">
        <p className="min-w-0 flex-1 text-body-bold text-text-primary">서비스 필수 안내</p>
        <Badge>항상 받음</Badge>
      </div>
    </Card>
  );
}
