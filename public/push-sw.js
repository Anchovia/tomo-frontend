// 브라우저 푸시(FCM)를 받아 알림을 띄우는 서비스 워커.
// 서버는 제목·본문 없이 데이터만 보낸다(notificationId, type, todoId, sessionId, revision, validUntil).
// 문구는 여기서 정하고, 실제 내용은 알림 목록(서버)이 기준이다.
const FOREGROUND_PUSH_MESSAGE = 'tomo-push';
const CLIENT_ACK_MS = 1000;
const TEXT = {
  TODO: '할 일 알림 시간이에요',
  SYSTEM: '서비스 알림이 있어요',
};

function readPushData(event) {
  try {
    const payload = event.data ? event.data.json() : {};
    // FCM 웹 푸시는 { data: {...} } 모양으로 온다.
    return payload.data ?? payload;
  } catch {
    return null;
  }
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  const data = readPushData(event);
  if (!data || !data.notificationId) return;
  // 늦게 도착해 이미 유효 시간이 지난 알림은 띄우지 않는다.
  if (data.validUntil && Date.parse(data.validUntil) < Date.now()) return;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      // 앱을 보고 있으면 브라우저 알림 대신 그 탭 하나에만 알린다. 탭이 목록을 다시 받아 알림창을 띄운다.
      const visible =
        clients.find((client) => client.focused) ??
        clients.find((client) => client.visibilityState === 'visible');
      // 앱 화면(알림을 받는 헤더가 있는 화면)만 응답한다. 로그인·점검 화면처럼 응답이 없으면 브라우저 알림을 띄운다.
      return (visible ? askClient(visible) : Promise.resolve(false)).then((handled) => {
        if (!handled) return showPushNotification(data);
      });
    }),
  );
});

function askClient(client) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(false), CLIENT_ACK_MS);
    channel.port1.onmessage = () => {
      clearTimeout(timer);
      resolve(true);
    };
    client.postMessage({ type: FOREGROUND_PUSH_MESSAGE }, [channel.port2]);
  });
}

function showPushNotification(data) {
  const type = data.type === 'SYSTEM' ? 'SYSTEM' : 'TODO';
  return self.registration.showNotification('TOMO', {
    body: TEXT[type],
    icon: '/favicon-180.png',
    // 같은 알림이 두 번 와도 하나만 남긴다.
    tag: `tomo-${data.notificationId}`,
    data: { url: type === 'TODO' && data.todoId ? `/todo/${data.todoId}` : '/notifications' },
  });
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? '/notifications', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const client = clients.find((c) => new URL(c.url).origin === self.location.origin);
      if (client) return client.focus().then((c) => c.navigate(url));
      return self.clients.openWindow(url);
    }),
  );
});
