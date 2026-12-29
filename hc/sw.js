/* HC as an app: always the newest page when there is internet, the last one when there is not. Only pages are kept, never anyone's records. */
const C='hc-11',S=['/hc/','/hc/app.js','/hc/voice.js','/hc/fr.js','/hc/pdf.js','/hc/book.js','/hc/yard.js','/hc/market/','/hc/market/app.js','/hc/hc.css','/k3.js','/k3app.js','/lib/qrcode.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(S)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hc-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const k=u.origin+u.pathname;
 e.respondWith(fetch(e.request.mode==='navigate'?new Request(k,{cache:'no-cache',credentials:'same-origin',redirect:'manual'}):e.request).then(r=>{if(r.ok&&r.type==='basic'){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(k,c)))}return r}).catch(()=>caches.match(k).then(r=>r||(e.request.mode==='navigate'?caches.match(S[0]):Response.error()))))});
