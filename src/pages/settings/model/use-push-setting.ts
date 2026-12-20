import { useEffect, useState } from 'react';

import type { MyProfile } from '@/entities/user';
import { isApiError } from '@/shared/api';
import {
  getWebPushAvailability,
  subscribeWebPush,
  unsubscribeWebPush,
  type WebPushAvailability,
  WebPushPermissionError,
} from '@/shared/lib';
import { toast } from '@/shared/ui';

import {
  useUpdateNotificationSettings,
  useUpdatePushRegistration,
} from '../api/notification-settings-api';

// 저장이 끝났다는 체크 표시를 보여 주는 시간
const SAVED_VISIBLE_MS = 2_000;

const FAILED_MESSAGE = '브라우저 푸시 설정을 바꾸지 못했어요. 다시 시도해 주세요';

/**
 * 브라우저 푸시 켜기·끄기. 켜면 알림 권한 → 푸시 구독 → 이 로그인 세션 등록 → 수신 설정 순서로,
 * 끄면 수신 설정 → 등록 해제 → 구독 해제 순서로 처리한다.
 * 계정의 pushEnabled가 켜져 있어도 이 브라우저가 등록되지 않았거나 권한이 없으면 꺼진 것으로 보여 준다.
 */
export function usePushSetting(profile: MyProfile) {
  const [availability, setAvailability] = useState<WebPushAvailability | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const updateSettings = useUpdateNotificationSettings();
  const updateRegistration = useUpdatePushRegistration();

  useEffect(() => {
    let active = true;
    void getWebPushAvailability().then((next) => active && setAvailability(next));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), SAVED_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [saved]);

  const enabled =
    availability === 'granted' && profile.pushEnabled && profile.pushRegistrationVersion !== null;

  const change = async (next: boolean) => {
    setPending(true);
    setSaved(false);
    try {
      if (next) {
        const fid = await subscribeWebPush();
        await updateRegistration.mutateAsync({
          fid,
          expectedVersion: profile.pushRegistrationVersion,
        });
        await updateSettings.mutateAsync({ pushEnabled: true });
        setAvailability('granted');
      } else {
        await updateSettings.mutateAsync({ pushEnabled: false });
        await updateRegistration.mutateAsync({
          fid: null,
          expectedVersion: profile.pushRegistrationVersion,
        });
        await unsubscribeWebPush();
      }
      setSaved(true);
    } catch (error) {
      if (error instanceof WebPushPermissionError) {
        // 권한 창을 닫기만 했으면(default) 그대로 두고, 막았으면 안내를 보여 준다.
        setAvailability(error.permission);
      } else if (isApiError(error) && error.code === 'CONCURRENT_REQUEST_CONFLICT') {
        // 다른 탭·기기에서 먼저 바꿨다. 같은 요청을 다시 보내지 않고, 다시 받은 프로필을 보여 준다.
        toast('다른 곳에서 설정이 바뀌었어요. 확인하고 다시 시도해 주세요', { icon: 'info' });
      } else {
        toast(FAILED_MESSAGE, { icon: 'info' });
      }
    } finally {
      setPending(false);
    }
  };

  return { availability, enabled, pending, saved, change };
}
