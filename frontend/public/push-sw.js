self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    await self.registration.showNotification('Đến giờ học từ vựng', {
      body: 'Ôn vài thẻ để giữ chuỗi ngày học.',
      icon: '/app-icon.svg',
      tag: 'vl-nhac-hoc',
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find(client => 'focus' in client);
    if (!open) return self.clients.openWindow('/hom-nay');
    await open.focus();
    return open.navigate('/hom-nay').catch(() => self.clients.openWindow('/hom-nay'));
  })());
});
