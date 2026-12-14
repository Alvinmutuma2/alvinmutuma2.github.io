/* K3 Pay for apps. Drop this into any page on k3nya.com:
 *   <div data-k3pay="ap_xxxxxxxx"></div>
 *   <script src="https://k3nya.com/k3pay.js"></script>
 * It draws a "Pay with K3" button. The price always comes from K3's server, never from the page.
 * When a payment is confirmed it fires  k3pay:paid  on the div, with {ref, receipt, amount}.
 * Check any payment yourself:  GET https://bnqowljyddlubldxhjgb.supabase.co/functions/v1/k3payapp/verify?ref=REF
 */
(function () {
  var API = 'https://bnqowljyddlubldxhjgb.supabase.co/functions/v1/';
  var CSS = ':host{all:initial;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.b{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:12px;background:#111;color:#fff;font-family:inherit;font-weight:600;font-size:16px;line-height:1;padding:14px 18px;cursor:pointer;min-height:48px}' +
    '.b i{font-style:normal;color:#1db954;letter-spacing:-4px;font-weight:800}.b:disabled{opacity:.5}' +
    '.sh{position:fixed;inset:0;background:#000a;display:flex;align-items:flex-end;justify-content:center;z-index:2147483647}' +
    '.in{background:#fff;color:#111;width:100%;max-width:440px;border-radius:20px 20px 0 0;padding:20px;font-family:inherit;font-size:16px;line-height:1.45}' +
    '.in h3{margin:0 0 2px;font-size:20px}.in p{margin:0 0 12px;color:#666;font-size:14px}' +
    '.in input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:13px;border:1px solid #ccc;border-radius:12px;margin:0 0 10px}' +
    '.row{display:flex;gap:8px}.row button{flex:1;min-height:50px;border-radius:12px;border:0;font-family:inherit;font-weight:600;font-size:16px;cursor:pointer}' +
    '.no{background:#eee;color:#111}.ok{background:#1db954;color:#000}.e{color:#c00;font-size:14px;min-height:18px;margin-bottom:6px}' +
    '.t{text-align:center}.t b{display:block;font-size:34px;color:#1db954;letter-spacing:-8px}.f{color:#999;font-size:11px;text-align:center;margin-top:12px}';
  function call(path, body) {
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json(); }).catch(function () { return { error: 'No connection. Try again.' }; });
  }
  function savedPhone() { try { var p = JSON.parse(localStorage.getItem('k3-msg-v1') || '{}').phone; return p ? String(p).replace(/^254/, '0') : ''; } catch (e) { return ''; } }
  function ksh(n) { return 'KSh ' + Number(n).toLocaleString('en-KE'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function mount(el) {
    if (el.__k3) return; el.__k3 = 1;
    var id = el.getAttribute('data-k3pay'), root = el.attachShadow ? el.attachShadow({ mode: 'open' }) : el;
    root.innerHTML = '<style>' + CSS + '</style><button class="b" disabled>K3 Pay…</button>';
    var btn = root.querySelector('.b');
    call('k3payapp/app?id=' + encodeURIComponent(id)).then(function (a) {
      if (!a.id) { btn.textContent = a.error || 'Payment not set up'; return; }
      btn.disabled = false;
      btn.innerHTML = 'Pay ' + ksh(a.price) + ' <i>✓✓</i>';
      btn.onclick = function () { sheet(root, el, a); };
    });
  }
  function sheet(root, el, a) {
    var s = document.createElement('div'); s.className = 'sh';
    s.innerHTML = '<div class="in"><h3>' + esc(a.name) + '</h3><p>' + esc(a.app) + ' · ' + ksh(a.price) + '</p>' +
      '<input inputmode="tel" placeholder="Your M-Pesa number, 07…" value="' + esc(savedPhone()) + '"><div class="e"></div>' +
      '<div class="row"><button class="no">Cancel</button><button class="ok">Pay ' + ksh(a.price) + '</button></div><div class="f">K3 Pay · M-Pesa through Paystack</div></div>';
    root.appendChild(s);
    var inn = s.querySelector('.in'), e = s.querySelector('.e');
    s.querySelector('.no').onclick = function () { s.remove(); };
    s.querySelector('.ok').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Sending…'; e.textContent = '';
      call('k3payapp/charge', { product: a.id, phone: s.querySelector('input').value }).then(function (j) {
        if (!j.id) { b.disabled = false; b.textContent = 'Pay ' + ksh(a.price); e.textContent = j.error || 'Try again.'; return; }
        inn.innerHTML = '<h3>Check your phone</h3><p>' + esc(j.message) + '</p><p>Waiting for M-Pesa…</p><div class="row"><button class="no">Close</button></div>';
        inn.querySelector('.no').onclick = function () { s.remove(); };
        var n = 40;
        (function poll() {
          call('k3pay/status?id=' + encodeURIComponent(j.id)).then(function (st) {
            if (st.status === 'paid') return done(j.id, st);
            if (st.status === 'failed' || --n <= 0) {
              inn.innerHTML = '<h3>Not paid</h3><p>' + esc(st.reason || 'M-Pesa did not confirm it. Nothing was taken.') + '</p><div class="row"><button class="no">Close</button></div>';
              inn.querySelector('.no').onclick = function () { s.remove(); };
              return;
            }
            setTimeout(poll, 3000);
          });
        })();
      });
    };
    function done(ref, st) {
      inn.innerHTML = '<div class="t"><b>✓✓</b><h3>' + ksh(a.price) + ' paid</h3><p>' + esc(a.name) + (st.receipt ? ' · M-Pesa ' + esc(st.receipt) : '') + '</p></div><div class="row"><button class="ok">Done</button></div>';
      el.dispatchEvent(new CustomEvent('k3pay:paid', { bubbles: true, detail: { ref: ref, receipt: st.receipt || null, amount: a.price, product: a.id } }));
      inn.querySelector('.ok').onclick = function () { s.remove(); if (a.next_url) location.href = a.next_url + (a.next_url.indexOf('?') < 0 ? '?' : '&') + 'k3ref=' + encodeURIComponent(ref); };
    }
  }
  function scan() { var l = document.querySelectorAll('[data-k3pay]'); for (var i = 0; i < l.length; i++) mount(l[i]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.K3Pay = { scan: scan };
})();
