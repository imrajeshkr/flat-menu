// Flat Menu service worker: shows phone alerts and opens the right screen when tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { title: 'Flat Menu', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Flat Menu', { body: d.body || '', tag: d.tag, renotify: !!d.tag, icon: '/app/icon-192.png', badge: '/app/icon-192.png', data: { url: d.url || '/' }, actions: (d.actions || []).slice(0, 2) }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  // a 👍/👎 button on the alert opens the rate screen with the vote filled in
  const url = new URL((e.notification.data?.url || '/') + (e.action ? '/' + e.action : ''), self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => x.url.startsWith(self.location.origin));
    if (c) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
