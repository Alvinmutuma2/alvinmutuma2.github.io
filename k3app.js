/* k3app.js: keeps a K3 app on the phone. <script src="/k3app.js" data-app="HC" data-sw="/hc/sw.js" defer></script>
   Shows one small bar, once a day at most, and only when the phone can really do it. */
(() => {
const me = document.currentScript, name = me.dataset.app || 'K3', sw = me.dataset.sw, say = me.dataset.say || '📱 Keep <b>' + name + '</b> on your phone', yes1 = me.dataset.yes || 'Keep it', K = 'k3app.' + name; let ev = null;
const on = matchMedia('(display-mode: standalone)').matches || navigator.standalone, get = () => { try { return +localStorage.getItem(K) || 0 } catch (e) { return 0 } }, set = v => { try { localStorage.setItem(K, v) } catch (e) {} };
if (sw && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(sw).catch(() => {});
if (on) return;
function bar(html, yes) { if (document.getElementById('k3keep') || Date.now() - get() < 864e5) return;
  const d = document.createElement('div'); d.id = 'k3keep'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Keep this app');
  d.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:500px;margin:0 auto;z-index:8;background:#14201a;color:#fff;border:1px solid #ffffff33;border-radius:16px;padding:10px 8px 10px 16px;display:flex;align-items:center;gap:8px;font:16px/1.35 system-ui,sans-serif;box-shadow:0 8px 30px #0006';
  d.innerHTML = '<span style="flex:1">' + html + '</span>' + (yes ? '<button id="k3kY" style="border:0;border-radius:11px;background:#fff;color:#14201a;font:inherit;font-weight:650;min-height:44px;padding:0 16px;cursor:pointer">' + yes1 + '</button>' : '') + '<button id="k3kN" aria-label="Close" style="border:0;background:none;color:#fff;font-size:20px;min-width:44px;min-height:44px;cursor:pointer">✕</button>';
  document.body.appendChild(d); d.querySelector('#k3kN').onclick = () => { set(Date.now()); d.remove() }; if (yes) d.querySelector('#k3kY').onclick = async () => { d.remove(); set(Date.now()); ev.prompt(); await ev.userChoice; ev = null } }
const calm = f => { let n = 0; const go = () => { const g = document.getElementById('gd'); if ((!g || g.hidden) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return f(); if (++n < 60) setTimeout(go, 3000) }; setTimeout(go, 6000) };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; calm(() => bar(say, true)) });
if (/iPhone|iPad/.test(navigator.userAgent)) calm(() => bar('📱 Keep <b>' + name + '</b>: tap Share, then Add to Home Screen', false));
})();
