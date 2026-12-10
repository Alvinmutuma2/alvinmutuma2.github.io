/* k3.js — the K3 spine. Include it with one line on any page under k3nya.com:
     <script src="/k3.js"></script>
   Then:
     K3.ask(messages, context?)      -> {reply, left, member} | {error}   Claude, as the K3nyan
     K3.pay(phone, product?)         -> {id, message} | {error}           M-Pesa prompt via K3 Pay (Paystack)
     K3.waitPaid(id)                 -> {status, code, receipt}           waits until Paystack confirms
     K3.login(phone, key)            -> {token, code} | {error}           sign in with a K3 key (dash optional) or the M-Pesa receipt of a paid K3 payment
     K3.me()                         -> {signedIn, code}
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
  function load() { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } }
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
  window.K3 = {
    ask: function (messages, context) { return call('k3nyan', '/ask', { body: { messages: messages, context: context } }); },
    pay: function (phone, product) { return call('k3pay', '/stk', { body: { phone: phone, product: product || 'join' } }); },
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
    forget: function () { var s = load(); s.token = null; s.key = null; store(s); },
    savedPhone: function () { var p = load().phone; return p ? String(p).replace(/^254/, '0') : ''; },
    // any K3 function with the signed-in session, e.g. K3.call('k3pages', '/mine') or K3.call('k3pages', '/save', {slug, data})
    call: function (fn, path, body) { return call(fn, path, body ? { body: body } : {}); }
  };
})();
