/* sw.js — K3 phone alerts only. It never stores pages, so nobody is ever shown an old K3. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = {};
  try { // the push itself is empty: the phone asks K3 what to show, so nothing private passes through Google or Apple
    const s = await self.registration.pushManager.getSubscription();
    m = await fetch('https://bnqowljyddlubldxhjgb.supabase.co/functions/v1/k3match/latest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) }).then(r => r.json());
  } catch (x) {}
  return self.registration.showNotification('K3', { body: m.body || 'You have something new on K3.', icon: '/k3-icon-192.png', badge: '/k3-icon-192.png', tag: 'k3-' + (m.id || 'x'), data: { url: m.url || '/kitenzi/' } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close();
  const u = new URL(e.notification.data.url, self.location.origin); const go = u.origin === self.location.origin ? u.href : self.location.origin + '/kitenzi/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => x.url === go); return c ? c.focus() : self.clients.openWindow(go); })); });
