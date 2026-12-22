// Shows exam reminders. It has no fetch handler on purpose: pages with grades
// and payments must never be saved in the browser.

const EXAMS_PAGE = '/dashboard/exams';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Older versions saved pages here.
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
  );
});

self.addEventListener('push', (event) => {
  const { title, body } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      lang: 'ka',
      icon: '/icons/icon-192.png',
      tag: 'exam-reminders',
      renotify: true, // Make a sound even if yesterday's message is still there.
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(EXAMS_PAGE));
});
