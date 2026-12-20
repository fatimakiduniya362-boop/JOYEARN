// JoyEarn Provider-Agnostic Web Push Service Worker (Cloudflare Queue + Web Push)
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { notification: { title: 'JoyEarn', body: event.data ? event.data.text() : '' } };
  }
  const notif = payload.notification || {};
  const data = payload.data || {};
  const title = notif.title || data.title || 'JoyEarn';
  const body = notif.body || data.message || data.body || 'You have a new notification on JoyEarn.';
  const tag = data.notificationId || data.postId || data.type || 'joyearn_push';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      data,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const data = event.notification.data || {};
  let targetUrl = '/';
  if (data.postId || data.vlogId) {
    targetUrl = `/?post=${encodeURIComponent(data.postId || data.vlogId)}`;
  } else if (data.targetType === 'announcement' && data.targetId) {
    targetUrl = `/?announcement=${encodeURIComponent(data.targetId)}`;
  } else if (data.targetType === 'profile') {
    targetUrl = '/?tab=profile';
  } else if (data.targetType === 'wallet') {
    targetUrl = '/?tab=wallet';
  }

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsArr) => {
      for (const client of clientsArr) {
        if ('focus' in client) {
          client.postMessage({ type: 'JOYEARN_PUSH_DEEP_LINK', payload: data });
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
