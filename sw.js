const CACHE_NAME = 'kho-tai-lieu-pwa-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Handle real Web Push events from server / FCM even when app/screen is off
self.addEventListener('push', (event) => {
  let payload = { title: 'Kho Tài Liệu Mở', body: 'Bạn có cập nhật mới trên hệ thống.', url: './' };
  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = {
        title: parsed.title || (parsed.notification && parsed.notification.title) || payload.title,
        body: parsed.body || (parsed.notification && parsed.notification.body) || payload.body,
        url: parsed.url || (parsed.data && parsed.data.url) || './',
      };
    } catch (_e) {
      payload.body = event.data.text() || payload.body;
    }
  }
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: 'kho-tai-lieu-push',
      renotify: true,
      vibrate: [180, 80, 180],
      data: { url: payload.url || './' },
    })
  );
});

// Allow page to trigger native OS-level SW notifications (works on iOS 16.4+ PWA & Android lock screen)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SHOW_NOTIF') {
    const { title, body, tag, docId } = event.data;
    event.waitUntil(
      self.registration.showNotification(title || 'Kho Tài Liệu Mở', {
        body: body || 'Có nội dung mới được cập nhật.',
        tag: tag || ('ktl-' + Date.now()),
        renotify: true,
        vibrate: [150, 70, 150],
        data: { url: './', docId: docId || '' },
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })
  );
});