/* sw.js — K3 phone alerts only. It never stores pages, so nobody is ever shown an old K3. */
const API = 'https://bnqowljyddlubldxhjgb.supabase.co/functions/v1/';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let m = {};
  try { // the push itself is empty: the phone asks K3 what to show, so nothing private passes through Google or Apple
    const s = await self.registration.pushManager.getSubscription();
    m = await fetch(API + 'k3match/latest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) }).then(r => r.json());
  } catch (x) {}
  const url = m.url || '/kitenzi/', c = /^\/call\/\?c=([a-z0-9]+)/.exec(url), who = /^(📞|🎥)\s*(.+?) is calling you on K3/.exec(m.body || '');
  if (c && who) { // somebody is calling: ring like a call, with Answer on the notification, unless the call is already over
    let live = true; try { const l = await fetch(API + 'k3call/look?id=' + c[1]).then(r => r.json()); live = !!l && !l.ended && !l.error } catch (x) {}
    const name = who[2], video = who[1] === '🎥';
    if (!live) return self.registration.showNotification('Missed K3 call', { body: name + (video ? ' tried to video call you.' : ' tried to call you.'), icon: '/k3-icon-192.png', badge: '/k3-icon-192.png', tag: 'k3-call-' + c[1], data: { url: '/call/' } });
    return self.registration.showNotification(name + ' is calling on K3', { body: video ? '🎥 Video call · tap to answer' : '📞 Voice call · tap to answer', icon: '/k3-icon-192.png', badge: '/k3-icon-192.png', tag: 'k3-call-' + c[1], renotify: true, requireInteraction: true, silent: false,
      vibrate: [500, 250, 500, 250, 500, 900, 500, 250, 500, 250, 500], actions: [{ action: 'answer', title: 'Answer' }, { action: 'no', title: 'Not now' }], data: { url } });
  }
  return self.registration.showNotification('K3', { body: m.body || 'You have something new on K3.', icon: '/k3-icon-192.png', badge: '/k3-icon-192.png', tag: 'k3-' + (m.id || 'x'), data: { url } });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); if (e.action === 'no') return;
  const u = new URL(e.notification.data.url, self.location.origin); const go = u.origin === self.location.origin ? u.href : self.location.origin + '/kitenzi/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => x.url === go); return c ? c.focus() : self.clients.openWindow(go); })); });
