/* k3pop.js — the Optimizer's pop-up. One line on any page under k3nya.com: <script src="/k3pop.js" defer></script>
   Signed in to K3? Then a paid task, a shop's ask or a meetup that matches what you set appears here, whichever K3 app you are in. */
(() => {
const K = 'k3pop.v1', esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), ksh = n => 'KSh ' + Number(n || 0).toLocaleString('en-KE');
let S; try { S = JSON.parse(localStorage.getItem(K)) } catch (e) {} S = S || {}; S.later = S.later || {}; const save = () => { try { localStorage.setItem(K, JSON.stringify(S)) } catch (e) {} };
const signed = () => { try { const s = JSON.parse(localStorage.getItem('k3-msg-v1')) || {}; return !!(s.token || (s.phone && (s.key || s.code))) } catch (e) { return false } };
const need = () => window.K3 ? Promise.resolve() : new Promise((y, n) => { const s = document.createElement('script'); s.src = '/k3.js'; s.onload = y; s.onerror = n; document.head.appendChild(s) });
const call = (p, b) => K3.call('k3match', p, b), when = t => new Date(t).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
let box = null, N = null;
const css = `#k3pp{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;font:16px/1.45 "IBM Plex Sans",system-ui,sans-serif;text-align:left}#k3pp *{box-sizing:border-box}
#k3pp>div{background:#17181a;color:#f3f3f1;width:100%;max-width:520px;border-radius:18px 18px 0 0;border-top:3px solid #f26207;padding:18px 18px calc(18px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto}
#k3pp .k{color:#ffa56b;font-weight:600;font-size:14px}#k3pp h3{font-size:20px;line-height:1.3;margin:4px 0;color:#f3f3f1;font-weight:600;letter-spacing:0;font-family:inherit}#k3pp p{margin:0;color:#a3a4a8;font-size:15px}#k3pp .y{font-size:26px;font-weight:600;margin:10px 0 2px;color:#f3f3f1}
#k3pp button,#k3pp a.b{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;border-radius:12px;border:1px solid #2b2c30;background:#0b0b0c;color:#f3f3f1;font:inherit;font-weight:500;margin-top:10px;padding:10px 14px;cursor:pointer;text-decoration:none}#k3pp button.o,#k3pp a.b.o{box-shadow:none;background:#f26207;border-color:#f26207;color:#fff;font-weight:600}
#k3pp .t{display:grid;grid-template-columns:1fr 1fr;gap:8px}#k3pp input{width:100%;font:inherit;font-size:16px;padding:12px;border:1.5px solid #2b2c30;border-radius:12px;background:#101113;color:#f3f3f1;margin-top:10px;color-scheme:dark}#k3pp .e{color:#ff8f86;margin-top:8px}#k3pp :focus-visible{outline:2px solid #f26207;outline-offset:1px}`;
function show(html, on) { if (!box) { if (!document.getElementById('k3ppc')) { const c = document.createElement('style'); c.id = 'k3ppc'; c.textContent = css; document.head.appendChild(c) } box = document.createElement('div'); box.id = 'k3pp'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box) }
 box.innerHTML = `<div>${html}<div class="e" role="status"></div></div>`; box.onclick = async e => { const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; b.disabled = true; try { await on(b.dataset.p, b) } finally { b.disabled = false } } }
const err = t => { const e = box && box.querySelector('.e'); if (e) e.textContent = t }, val = i => (box.querySelector('#' + i) || {}).value || '';
const close = () => { if (box) box.remove(); box = null };
const hide = (id, min) => { S.later[id] = Date.now() + min * 6e4; for (const k in S.later) if (S.later[k] < Date.now()) delete S.later[k]; save() };
const next = () => { close(); setTimeout(() => check(true), 700) };
// after an answer: ask once whether the phone should ring for the next one
function bye(title, body, link) { const can = N && !N.push && canRing() && !S.rang;
 show(`<h3>${title}</h3><p>${body}</p>${link || ''}${can ? '<button class="o" data-p="ring">🔔 Ring my phone for the next one</button>' : ''}<button data-p="x">${can ? 'Not now' : 'Close'}</button>`, async a => { if (a === 'ring') { const r = await ring(); S.rang = 1; save(); return r.ok ? bye('🔔 Alerts are on', 'Your phone rings for tasks and messages, even when K3 is closed. Nights stay quiet.') : err(r.error) } if (can) { S.rang = 1; save() } next() }) }
function job(o) { const pro = o.lane === 'pro', no = o.need_cert && !N.met;
 show(`<div class="k">${pro ? '💼' : '🧰'} ${o.why.some(x => /not held/.test(x)) ? 'A role that fits you' : 'A paid task that fits you'}</div><h3>${esc(o.title)}</h3><p>${esc(o.area)}${o.due ? ' · ' + esc(o.due) : ''}${o.km >= 1 ? ' · about ' + Math.round(o.km) + ' km' : ''}</p><div class="y">You get ${ksh(o.gets)}</div><p>${o.why.some(x => /not held/.test(x)) ? 'K3 pays you directly after approving the work. It is not held first.' : 'Already paid by the client and held by K3.'}</p><p style="color:#8fe3b4;margin-top:8px">Why you: ${esc(o.why.filter(x => !/not held/.test(x)).join(', '))}</p>${no ? '<p style="margin-top:8px">It is in someone\'s home, so they can pick you once K3 has met you in person.</p>' : ''}
 ${pro ? `<a class="b o" href="/job/?j=${esc(o.code)}">Read it and send my pitch</a>` : '<button class="o" data-p="y">Nataka · I want it</button>'}${no ? '<a class="b" href="/optimizer/?meet=k3">Book a time to meet K3</a>' : ''}<div class="t"><button data-p="n">Not this one</button><button data-p="l">Later</button></div>${pro ? '' : `<a class="b" style="border:0;background:none;color:#a3a4a8" href="/job/?j=${esc(o.code)}">See the whole job first</a>`}`,
 async a => { if (a === 'l') { hide('o' + o.id, 45); return next() } if (a === 'n') return why(o);
  const r = await K3.call('k3work', '/hand', { j: o.code }); if (r.error) return err(r.error); N.offers = N.offers.filter(x => x.id !== o.id); bye('✋ Your hand is up', 'The client has been told. K3 messages you the moment they pick.', `<a class="b" href="/job/?j=${esc(o.code)}">Follow this job</a>`) }) }
function why(o) { const L = o.kind === 'stock' ? ['Out of stock', "I don't make this", 'Too far', 'Order is too small'] : ['Too far', 'Pay is too low', 'Busy then', 'Not my kind of work'];
 show(`<h3>What's not right about it?</h3><p>K3 uses this to send you better ones.</p><div class="t">${L.map(x => `<button data-p="${esc(x)}">${esc(x)}</button>`).join('')}</div><button data-p="_o">Other</button><button data-p="_b">‹ Back</button>`, async a => {
  if (a === '_b') return o.kind === 'stock' ? stock(o) : job(o);
  if (a === '_o') return show(`<h3>Tell K3 in a few words</h3><input id="w" maxlength="80"><button class="o" data-p="s">Send</button><button data-p="b">‹ Back</button>`, async z => z === 'b' ? why(o) : said(o, val('w') || 'Other'));
  return said(o, a) }) }
async function said(o, w) { const r = await call('/answer', { id: o.id, why: w }); if (r.error) return err(r.error);
 if (!r.tip) return bye('Got it', 'That one is gone. The next one should fit better.');
 show(`<h3>Got it. Should K3 remember this?</h3><p>You can change it any time in your Optimizer.</p><button class="o" data-p="y">${esc(r.tip.say)}</button><button data-p="n">No, just this once</button>`, async a => { if (a === 'y') { const q = await call('/wants', r.tip.km ? { km: r.tip.km } : { min_pay: r.tip.min_pay }); if (q.error) return err(q.error) } next() }) }
function stock(o) { show(`<div class="k">📦 A shop wants what you make</div><h3>${esc(o.title)}</h3><p>${esc(o.shop)} · ${esc(o.area)}${o.due ? ' · by ' + esc(o.due) : ''}${o.budget ? ' · up to ' + ksh(o.budget) : ''}</p><input id="pr" inputmode="numeric" placeholder="Your price for all of it, in KSh" aria-label="Your price in KSh"><input id="nt" maxlength="200" placeholder="Delivery day, brand, anything else" aria-label="Note"><button class="o" data-p="y">Send my price</button><div class="t"><button data-p="n">Not this one</button><button data-p="l">Later</button></div>`,
 async a => { if (a === 'l') { hide('o' + o.id, 45); return next() } if (a === 'n') return why(o); const r = await call('/answer', { id: o.id, yes: 1, price: val('pr').replace(/\D/g, ''), note: val('nt') }); if (r.error) return err(r.error); bye('✓ Price sent', `${esc(o.shop)} sees it now and can call you.`, `<a class="b" href="/stock/?n=${esc(o.code)}">See their number</a>`) }) }
function meet(m) { show(`<div class="k">📅 ${esc(m.with)} wants to meet</div><h3>${esc(m.kind)}${m.place ? ' · ' + esc(m.place) : ''}</h3><p>${m.title ? 'About "' + esc(m.title) + '". ' : ''}${esc(m.note || '')}</p>${m.kind === 'Phone call' ? '<p>If you agree, you both see each other\'s number.</p>' : ''}${m.times.filter(t => new Date(t) > Date.now()).map(t => `<button class="o" data-p="t${esc(t)}">${when(t)}</button>`).join('')}<button data-p="o">Other time</button><div class="t"><button data-p="n">No thanks</button><button data-p="l">Later</button></div>`,
 async a => { if (a === 'l') { hide('m' + m.id, 45); return next() }
  if (a === 'o') return show(`<h3>When works for you?</h3><input type="datetime-local" id="dt" aria-label="Date and time"><button class="o" data-p="s">Offer this time</button><button data-p="b">‹ Back</button>`, async z => { if (z === 'b') return meet(m); const d = new Date(val('dt')); if (isNaN(d)) return err('Pick a date and time.'); const r = await call('/meet-answer', { id: m.id, times: [d.toISOString()] }); r.error ? err(r.error) : bye('Sent', 'They pick next. K3 tells you.') });
  const r = await call('/meet-answer', a === 'n' ? { id: m.id, no: 1 } : { id: m.id, time: a.slice(1) }); if (r.error) return err(r.error); a === 'n' ? next() : bye('✓ Set for ' + when(a.slice(1)), 'K3 reminds you both an hour before.', `<a class="b" href="/optimizer/?m=${m.id}">See the meetup</a>`) }) }
// ---- phone alerts ----
const canRing = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && Notification.permission !== 'denied';
async function ring() { await need();
 if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return { error: /iPhone|iPad/.test(navigator.userAgent) ? 'On iPhone: tap Share, then "Add to Home Screen", open K3 from there, and switch this on again.' : "This browser can't ring. Open K3 in Chrome." };
 if (await Notification.requestPermission() !== 'granted') return { error: 'Your phone is blocking K3. Allow notifications for k3nya.com in the browser settings, then try again.' };
 try { const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' }); await new Promise(y => { const w = reg.active; if (w) return y(); const s = reg.installing || reg.waiting; s.addEventListener('statechange', () => { if (s.state === 'activated') y() }) });
  const k = await call('/vapid'); if (!k.key) return { error: 'No connection. Try again.' }; const raw = Uint8Array.from(atob(k.key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let s = await reg.pushManager.getSubscription(); if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
  return await call('/push-on', { endpoint: s.endpoint }) } catch (e) { return { error: "Couldn't switch alerts on. Try again." } } }
async function unring() { const reg = await navigator.serviceWorker.getRegistration('/'), s = reg && await reg.pushManager.getSubscription(); if (s) { await call('/push-off', { endpoint: s.endpoint }); await s.unsubscribe() } return { ok: true } }
// ---- never interrupt someone who is typing, or stack on another sheet ----
const busy = () => box || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '') && document.activeElement.value || document.querySelector('.overlay,.gd:not([hidden]),#gd:not([hidden]),#k3tc,#kpI,dialog[open],[role=dialog]:not([hidden])');
async function check(force) { if (document.hidden || !signed() || /^\/(join|desk|optimizer|talk|call)\b/.test(location.pathname) ) return; if (busy() && !force) { clearTimeout(check.t); check.t = setTimeout(check, 3000); return } await need();
 const r = await call('/next'); if (r.error || busy()) return; N = r; const here = (new URLSearchParams(location.search).get('j') || new URLSearchParams(location.search).get('n') || '').toUpperCase(), ok = id => !(S.later[id] > Date.now());
 const m = r.meets.find(x => ok('m' + x.id)); if (m) return meet(m); const o = r.offers.find(x => ok('o' + x.id) && x.code !== here); if (!o) { if (await pinAsk()) return; return calls(r) } if (o.status === 'new') call('/seen', { ids: [o.id] }); o.kind === 'stock' ? stock(o) : job(o) }
// ---- nobody can call you on K3 while K3 is closed until this phone says yes to alerts, so ask once, kindly, and again in three days ----
function calls(r) { const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone && !('PushManager' in window);
 if (!r.push && canRing() && Notification.permission === 'granted') { ring(); return } // the phone already said yes once: switch on quietly, no question
 let worked = false; try { worked = !!localStorage.getItem('k3call.worked') } catch (e) {} if (!worked) return; // asked only once a K3 call has worked on both ends; K3 Call asks first, this sheet is the reminder
 if (!S.callAsk) { S.callAsk = Date.now() + 3 * 864e5; save(); return }
 if (r.push || S.callAsk > Date.now() || !(canRing() || ios) || (window.Notification && Notification.permission === 'denied')) return;
 show(`<div class="k">📞 K3 Call</div><h3>Get K3 calls on this phone</h3><p>When someone on K3 calls you, your phone rings with their name and an Answer button, even when K3 is closed. Nights stay quiet for tasks, never for calls.</p>${ios ? '<p style="margin-top:8px">On iPhone: tap <b>Share</b>, then <b>Add to Home Screen</b>. Open K3 from there and tap the button below.</p>' : ''}<button class="o" data-p="on">🔔 Turn on call alerts</button><button data-p="x">Not now</button>`,
  async a => { if (a === 'x') { S.callAsk = Date.now() + 3 * 864e5; save(); return close() } const q = await ring(); if (!q.ok) return err(q.error); S.rang = 1; S.callAsk = Date.now() + 3650 * 864e5; save();
   show('<h3>🔔 Call alerts are on</h3><p>When someone calls you on K3, this phone rings, even when K3 is closed.</p><button class="o" data-p="t">Send a test ring</button><button data-p="x">Done</button>', async z => { if (z === 'x') return close(); const t = await call('/push-test'); t.error ? err(t.error) : err('Sent. Your phone should ring in a few seconds.') }) }) }
// ---- somebody is calling you on K3: shows on whichever K3 page you have open ----
let rung = {};
// the K3 ring: K3's own two-note tone, made in the browser, so there is no sound file to load. Phones only let a page make sound after you have
// touched it once, so the first tap anywhere on K3 wakes the speaker. Until then a call still shows and the phone still buzzes.
let AC = null; const wake = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume() } catch (e) {} };
['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, wake, { passive: true, capture: true }));
function note(f, at, len) { const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2;
 const g2 = AC.createGain(); g2.gain.value = .18; o2.connect(g2).connect(g); o.connect(g).connect(AC.destination);
 g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.32, at + .02); g.gain.setValueAtTime(.32, at + len - .06); g.gain.exponentialRampToValueAtTime(.001, at + len); [o, o2].forEach(x => { x.start(at); x.stop(at + len + .02) }) }
let tone = null;
function ringOn() { ringOff(); let n = 0; const once = () => { if (++n > 15) return ringOff(); // about 45 seconds, then it stops by itself
  try { navigator.vibrate && navigator.vibrate([400, 200, 400]) } catch (e) {}
  if (AC && AC.state === 'running') { const t = AC.currentTime + .05; [[784, 0], [659, .22], [784, .44], [659, .66], [784, 1.1], [659, 1.32], [784, 1.54], [659, 1.76]].forEach(([f, d]) => note(f, t + d, .2)) } };
 once(); tone = setInterval(once, 3000) }
function ringOff() { clearInterval(tone); tone = null; try { navigator.vibrate && navigator.vibrate(0) } catch (e) {} }
async function ringing() { if (document.hidden || !signed() || /^\/(join|desk|call)\b/.test(location.pathname)) return; await need(); const c = await K3.call('k3call', '/waiting'); const o = document.getElementById('k3rg');
 if (!c || !c.id || rung[c.id]) { if (o && !(c && c.id)) { o.remove(); ringOff() } return } if (o) return; const d = document.createElement('div'); d.id = 'k3rg'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'Incoming call');
 d.style.cssText = 'position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));max-width:500px;margin:0 auto;z-index:80;background:#0b1f19;color:#fff;border:1px solid #24b37b;border-radius:18px;padding:14px 16px;font:16px/1.4 system-ui,sans-serif;box-shadow:0 10px 40px #000a';
 const off = canRing() && Notification.permission !== 'granted', mute = !(AC && AC.state === 'running');
 if (!document.getElementById('k3rgc')) { const s = document.createElement('style'); s.id = 'k3rgc'; s.textContent = '@keyframes k3rgp{0%{box-shadow:0 0 0 0 #24b37b99}70%{box-shadow:0 0 0 14px #24b37b00}100%{box-shadow:0 0 0 0 #24b37b00}}@keyframes k3rgs{from{transform:translateY(-120%)}to{transform:none}}#k3rg{animation:k3rgs .25s ease-out}#k3ry{animation:k3rgp 1.4s infinite}@media (prefers-reduced-motion:reduce){#k3rg,#k3ry{animation:none}}'; document.head.appendChild(s) }
 d.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><div aria-hidden="true" style="width:46px;height:46px;flex:none;border-radius:50%;background:#24b37b;color:#04150e;display:grid;place-items:center;font-size:22px">${c.video ? '🎥' : '📞'}</div><div style="min-width:0"><b style="font-size:19px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.name || c.from)}</b><div style="color:#a5bdb2">is calling on K3${c.name ? ' · ' + esc(c.from) : ''}${c.video ? ' · video' : ''}</div></div></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px"><button id="k3rn" style="min-height:48px;border-radius:13px;border:1px solid #2a4a3e;background:none;color:#fff;font:inherit;font-weight:600;cursor:pointer">Not now</button><a id="k3ry" href="/call/?c=${esc(c.id)}" style="min-height:48px;border-radius:13px;background:#24b37b;color:#04150e;font-weight:700;display:grid;place-items:center;text-decoration:none">Answer</a></div>
 ${mute ? '<button id="k3rs" style="margin-top:8px;width:100%;min-height:40px;border:0;background:none;color:#a5bdb2;font:inherit;font-size:14px;cursor:pointer">🔈 Tap for sound</button>' : ''}${off ? '<button id="k3rp" style="margin-top:4px;width:100%;min-height:40px;border:0;background:none;color:#7fe0b4;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer">🔔 Ring my phone even when K3 is closed</button>' : ''}`;
 document.body.appendChild(d); ringOn(); const done = () => { ringOff(); d.remove() };
 d.querySelector('#k3rn').onclick = () => { rung[c.id] = 1; done(); K3.call('k3call', '/no', { id: c.id }) }; d.querySelector('#k3ry').onclick = () => { rung[c.id] = 1; ringOff() };
 const s = d.querySelector('#k3rs'); if (s) s.onclick = () => { wake(); s.remove(); setTimeout(ringOn, 80) };
 const p = d.querySelector('#k3rp'); if (p) p.onclick = async () => { p.disabled = true; const r = await ring(); p.textContent = r.ok ? '🔔 Done. K3 calls will ring your phone.' : r.error } }
setTimeout(ringing, 2500); setInterval(ringing, 6000); document.addEventListener('visibilitychange', () => { if (!document.hidden) ringing() });
// ---- a phone that already allowed K3 is switched on with no question, and kept on once a day in case the phone dropped it.
// Nobody is asked here: K3 Call asks after the first call that works on both ends. ----
function auto() { if (!signed() || !canRing() || Notification.permission !== 'granted' || /^\/(join|desk)\b/.test(location.pathname) || S.renew > Date.now()) return;
 S.renew = Date.now() + 864e5; save(); need().then(ring).then(r => { if (!r || !r.ok) { S.renew = 0; save() } }) }
setTimeout(auto, 1500);
// ---- one K3 PIN instead of the key: every member who signed in with the key is asked, on any K3 page, once a day until it is done ----
// Each person picks their own 4 numbers. A PIN everyone shares would let anyone who knows a number into that account, so easy ones (1234, 0000, years) are refused.
async function pinAsk() { if (S.pinOk || S.pinAsk > Date.now()) return false; S.pinAsk = Date.now() + 864e5; save();
 const m = await K3.call('k3id', '/me'); if (!m || m.error) return false; if (m.pin) { S.pinOk = 1; save(); return false }
 show('<div class="k">🔑 One step</div><h3>Choose your K3 PIN</h3><p>4 numbers you pick, so you never type your K3 key again. On any phone, sign in with your number and this PIN. It is not your M-Pesa PIN.</p><button class="o" data-p="y">Choose my PIN</button><button data-p="n">Later</button>',
  async a => { close(); if (a !== 'y') return; const p = await K3.setPin(); if (p) { S.pinOk = 1; save(); keep(p) } }); return true }
// the phone keeps the number and PIN in its own password manager (Google or Apple), and offers them on the next sign-in, on any phone signed in to that account
async function keep(pin, phone) { try { const id = phone || (K3.savedPhone && K3.savedPhone()); if (!id || !/^\d{4}$/.test(String(pin)) || !window.PasswordCredential || !navigator.credentials) return;
 await navigator.credentials.store(new PasswordCredential({ id, password: String(pin), name: 'K3 · ' + id })) } catch (e) {} }
window.K3Pop = { ring, unring, check: () => check(true), need, auto, keep };
setTimeout(check, 2500); setInterval(check, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden) check() });
})();
