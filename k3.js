/* k3.js — the K3 spine. Include it with one line on any page under k3nya.com:
     <script src="/k3.js"></script>
   Then:
     K3.ask(messages, context?)      -> {reply, left, member} | {error}   Claude, as the K3nyan
     K3.pay(phone, product?)         -> {id, message} | {error}           M-Pesa prompt via K3 Pay (Paystack)
     K3.waitPaid(id)                 -> {status, code, receipt}           waits until Paystack confirms
     K3.login(phone, key)            -> {token, code} | {error}           sign in with a K3 key (dash optional) or the M-Pesa receipt of a paid K3 payment
     K3.me()                         -> {signedIn, code}
     K3.confirm('Release KSh 900?')  -> the PIN once it is right, or null   asks for the 4-digit PIN (sets one the first time)
     K3.setPin({fresh})              -> true | false                        choose a PIN
     K3.logout()
     K3.auto()                       -> Promise<boolean>  signed in, or signs in by itself with the key remembered on this phone
     K3.forget()                     -> forget the key on this phone (lock)
     K3.call(fn, path, body?)        -> any K3 function, signed in (K3 Pages: k3nya.com/build and k3nya.com/p)
   Products the server knows (prices are set on the server, never here):
     join (KSh 1), realestates (KSh 1,500), bc (KSh 6,000 / 30 days), rentpay (KSh 35,000 / 30 days)
   A payment is real only when waitPaid() says "paid". Never trust an SMS or a screenshot. */
(function () {
  var BASE = 'https://bnqowljyddlubldxhjgb.supabase.co/functions/v1/';
  var SKEY = 'k3-msg-v1'; // shared with k3nya.com/join, so one sign-in works everywhere
  function load() { try { var s = JSON.parse(localStorage.getItem(SKEY)) || {}; if (!s.key && s.code) s.key = s.code; return s; } catch (e) { return {}; } } // a number that has joined is never asked for its key again on this phone
  function store(s) { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {} }
  function call(fn, path, opts, again) {
    opts = opts || {};
    var h = { 'Content-Type': 'application/json' }, s = load();
    if (s.token) h.Authorization = 'Bearer ' + s.token;
    return fetch(BASE + fn + path, { method: opts.body ? 'POST' : 'GET', headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { error: 'Bad reply' }; }).then(function (j) {
        if (r.status === 401) {
          var t = load(); t.token = null; store(t);
          // remembered on this phone: sign in again by itself, once, and retry
          if (!again && t.phone && t.key && fn + path !== 'k3pay/login') return relogin().then(function (ok) { return ok ? call(fn, path, opts, true) : j; });
        }
        return j; }); })
      .catch(function () { return { error: 'No connection. Try again.' }; });
  }
  function relogin() {
    var s = load();
    if (!s.phone || !s.key) return Promise.resolve(false);
    return call('k3pay', '/login', { body: { phone: s.phone, code: s.key } }, true).then(function (j) {
      if (j.token) { var t = load(); t.token = j.token; t.code = j.code; store(t); return true; }
      return false;
    });
  }
  // ---- the PIN sheet: four numbers, one question ----
  function sheet(title, sub, label, fn, extra) {
    return new Promise(function (done) {
      var d = document.createElement('div'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', title);
      d.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.65);display:flex;align-items:flex-end;justify-content:center;font:16px/1.45 "IBM Plex Sans",system-ui,sans-serif';
      var B = 'width:100%;min-height:50px;border-radius:12px;font:inherit;font-weight:600;margin-top:10px;cursor:pointer;';
      d.innerHTML = '<div style="background:#17181a;color:#f3f3f1;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom))"><b style="font-size:19px" id="kpT"></b><p id="kpS" style="color:#a3a4a8;margin:6px 0 12px"></p><input id="kpI" inputmode="numeric" type="password" autocomplete="off" maxlength="4" aria-label="4-digit PIN" style="width:100%;box-sizing:border-box;font:inherit;font-size:30px;letter-spacing:.5em;text-align:center;padding:12px;border-radius:12px;border:1.5px solid #3a3b40;background:#101113;color:#f3f3f1"><div id="kpE" role="status" style="color:#ff8f86;min-height:24px;margin-top:8px"></div><button id="kpG" style="' + B + 'border:0;background:#f26207;color:#fff"></button><button id="kpN" style="' + B + 'border:1px solid #3a3b40;background:none;color:#f3f3f1">' + (extra || 'Not now') + '</button></div>';
      document.body.appendChild(d); var q = function (i) { return d.querySelector('#' + i); };
      q('kpT').textContent = title; q('kpS').textContent = sub; q('kpG').textContent = label; q('kpI').focus();
      function end(v) { d.remove(); done(v); }
      function go() { var p = q('kpI').value; if (!/^\d{4}$/.test(p)) { q('kpE').textContent = 'Type 4 numbers.'; return; } q('kpG').disabled = true;
        fn(p, { ask: function (t, s, l) { q('kpT').textContent = t; q('kpS').textContent = s; q('kpG').textContent = l; q('kpI').value = ''; q('kpE').textContent = ''; q('kpG').disabled = false; q('kpI').focus(); }, bad: function (e) { q('kpE').textContent = e; q('kpI').value = ''; q('kpG').disabled = false; q('kpI').focus(); }, end: end }); }
      q('kpG').onclick = go; q('kpN').onclick = function () { end(null); }; q('kpI').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    });
  }
  function setPin(o) {
    o = o || {}; var first = null;
    return sheet('Choose a 4-digit PIN', 'It signs you in on a new phone and confirms when you release money. It is not your M-Pesa PIN.', 'Next', function (p, s) {
      if (!first) { first = p; return s.ask('Type it once more', 'So we know it is right.', 'Save my PIN'); }
      if (p !== first) { first = null; s.ask('They were different', 'Choose your 4-digit PIN again.', 'Next'); return; }
      call('k3id', '/pin-set', { body: { pin: p, fresh: !!o.fresh, old: o.old, key: o.key } }).then(function (j) {
        if (j.error) { first = null; return s.ask('Choose another PIN', j.error, 'Next'); }
        if (j.code) { var t = load(); t.code = t.key = j.code; store(t); } s.end(p); });
    }).then(function (p) { return p; });
  }
  function confirmPin(title) {
    return call('k3id', '/me').then(function (m) {
      if (m.error) return null; if (!m.pin) return setPin();
      return sheet(title || 'Confirm it is you', 'Your 4-digit K3 PIN. Not your M-Pesa PIN.', 'Confirm', function (p, s) { call('k3id', '/pin-check', { body: { pin: p } }).then(function (j) { j.ok ? s.end(p) : s.bad(j.error || 'Try again.'); }); }, 'Back');
    });
  }
  window.K3 = {
    setPin: setPin, confirm: confirmPin,
    ask: function (messages, context) { return call('k3nyan', '/ask', { body: { messages: messages, context: context } }); },
    pay: function (phone, product) { return call('k3id', '/buy', { body: { phone: phone, product: product || 'join' } }); },
    waitPaid: function (id, tries) {
      tries = tries || 40;
      return new Promise(function (done) {
        (function poll(n) {
          call('k3pay', '/status?id=' + encodeURIComponent(id)).then(function (j) {
            if (j.status === 'paid' || j.status === 'failed' || n <= 0) done(j); else setTimeout(function () { poll(n - 1); }, 3000);
          });
        })(tries);
      });
    },
    login: function (phone, key) {
      var raw = String(key || '').toUpperCase().replace(/\s+/g, '');
      var m = raw.match(/^([A-Z0-9]{2})-?([A-Z0-9]{6})$/); // K3ABC123 -> K3-ABC123
      return call('k3pay', '/login', { body: { phone: phone, code: m ? m[1] + '-' + m[2] : raw, receipt: raw } }).then(function (j) {
        // remember the number and the real key on this phone, so signing in is a one-time thing
        if (j.token) { var s = load(); s.token = j.token; s.code = j.code; s.phone = phone; s.key = j.code; store(s); }
        return j;
      });
    },
    me: function () { var s = load(); return { signedIn: !!s.token, code: s.code || null }; },
    logout: function () { var s = load(); s.token = null; store(s); },
    // signed in already, or remembered on this phone? -> Promise<boolean>
    auto: function () { return load().token ? Promise.resolve(true) : relogin(); },
    // forget this phone completely (key too): the only way to lock it again
    forget: function () { var s = load(); s.token = null; s.key = null; s.code = null; s.v = 'pay'; s.msgs = []; store(s); },
    savedPhone: function () { var p = load().phone; return p ? String(p).replace(/^254/, '0') : ''; },
    // any K3 function with the signed-in session, e.g. K3.call('k3pages', '/mine') or K3.call('k3pages', '/save', {slug, data})
    call: function (fn, path, body) { return call(fn, path, body ? { body: body } : {}); }
  };
})();
