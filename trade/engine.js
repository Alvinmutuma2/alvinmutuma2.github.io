// One stock order, moved by two people. Pure: the same rules run on the server and in the demo.
// sent > agreed > (first money) > on_way > counted > paid > done   (credit: counted > owed > paid > done)   sides: cancelled, returned
function K3T() {
  const int = (x) => { const s = String(x ?? "").replace(/[, ]/g, ""); return /^\d+(\.\d+)?$/.test(s) ? Math.round(Number(s)) : NaN; };
  const txt = (x, n) => String(x ?? "").replace(/[<>|~]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  const sum = (t, k) => t.items.reduce((a, i) => a + i.p * (k ? (i[k] ?? i.q) : i.q), 0);
  const due = (t) => { const g = sum(t, t.items.some((i) => i.g != null) ? "g" : null); return Math.max(0, g + t.fare - (t.first_ok ? t.first : 0)); };
  function make(b) {
    const items = (Array.isArray(b.items) ? b.items : []).slice(0, 20).map((i) => ({ n: txt(i.n, 60), q: int(i.q), p: int(i.p) })).filter((i) => i.n || i.q || i.p);
    const t = { seller_name: txt(b.seller_name, 60), buyer_name: txt(b.buyer_name, 60), items, fare: b.fare ? int(b.fare) : 0, first: b.first ? int(b.first) : 0, pay: b.pay === "later" ? "later" : "door", days: b.pay === "later" ? int(b.days) : 0, pay_to: txt(b.pay_to, 80), place: txt(b.place, 80), by: txt(b.by, 40), status: "sent" };
    if (t.seller_name.length < 2) return { error: "Add your business name." };
    if (t.buyer_name.length < 2) return { error: "Add the shop's name." };
    if (!items.length) return { error: "Add at least one item." };
    for (const i of items) { if (i.n.length < 2) return { error: "Every item needs a name." }; if (!(i.q >= 1 && i.q <= 10000)) return { error: "How many " + i.n + "? Use a number from 1." }; if (!(i.p >= 1 && i.p <= 1000000)) return { error: "Add the price of one " + i.n + "." }; }
    if (!(t.fare >= 0 && t.fare <= 100000)) return { error: "The transport should be a number, or 0." };
    if (sum(t) + t.fare > 5000000) return { error: "One order can be up to KSh 5,000,000." };
    if (!(t.first >= 0) || t.first > sum(t) + t.fare) return { error: "The money sent first can't be more than the whole order." };
    if (t.pay === "later" && !(t.days >= 1 && t.days <= 90)) return { error: "How many days to pay? Use 1 to 90." };
    if (t.pay_to.length < 5) return { error: "Say where the shop sends the money: your till, paybill or number." };
    if (t.place.length < 3) return { error: "Say where it is going." };
    return { t };
  }
  // role: seller | buyer
  function act(t, role, a, b, now) {
    const S = role === "seller", B = role === "buyer", no = (e) => ({ error: e }), set = (o, k, n) => ({ set: o, ev: [k, n || null] }), code = txt(b.code, 20).toUpperCase(), goodCode = !code || /^[A-Z0-9]{8,12}$/.test(code);
    if (a === "agree" && B && t.status === "sent") return set({ status: "agreed", agreed_at: now }, "agreed");
    if (a === "first" && B && t.status === "agreed" && t.first && !t.first_ok) return goodCode ? set({ first_said: now, first_code: code || null }, "first_said", code) : no("That doesn't look like an M-Pesa code. Copy it from the message, or leave it empty.");
    if (a === "first_ok" && S && t.status === "agreed" && t.first && !t.first_ok) return set({ first_ok: now }, "first_ok");
    if (a === "send" && S && t.status === "agreed") return t.first && !t.first_ok ? no("Check that the first money reached you before you send the goods.") : set({ status: "on_way", sent_at: now }, "on_way", txt(b.note, 80));
    if (a === "count" && B && t.status === "on_way") {
      const got = Array.isArray(b.got) ? b.got : [], items = t.items.map((i, k) => ({ ...i, g: got[k] == null || got[k] === "" ? i.q : int(got[k]) }));
      if (items.some((i) => !(i.g >= 0 && i.g <= i.q))) return no("Count from 0 up to what was ordered. Extra goods go back with the driver.");
      const short = items.some((i) => i.g < i.q), n = items.reduce((x, i) => x + i.g, 0);
      if (!n) return set({ items, status: "returned", counted_at: now, done_at: now, short: true }, "returned", txt(b.note, 200));
      const left = due({ ...t, items });
      return set({ items, short, counted_at: now, status: !left ? "done" : t.pay === "later" ? "owed" : "counted", done_at: left ? null : now, due_at: t.pay === "later" && left ? new Date(Date.parse(now) + t.days * 864e5).toISOString() : null }, "counted", txt(b.note, 200) || (short ? "Some were missing or not good." : "All there."));
    }
    if (a === "paid" && B && (t.status === "counted" || t.status === "owed")) return goodCode ? set({ status: "paid", paid_at: now, pay_code: code || null }, "paid_said", code) : no("That doesn't look like an M-Pesa code. Copy it from the message, or leave it empty.");
    if (a === "money_ok" && S && ["paid", "counted", "owed"].includes(t.status)) return set({ status: "done", done_at: now, paid_at: t.paid_at || now }, "money_ok");
    if (a === "money_no" && S && t.status === "paid") return set({ status: t.pay === "later" ? "owed" : "counted", paid_at: null, pay_code: null }, "money_no");
    if (a === "first_no" && S && t.status === "agreed" && t.first_said && !t.first_ok) return set({ first_said: null, first_code: null }, "first_no");
    if (a === "cancel" && (["sent", "agreed"].includes(t.status) || (S && t.status === "on_way"))) return set({ status: "cancelled", done_at: now, by_who: role }, "cancelled", txt(b.note, 200) || null);
    return no("This order has moved on. Look again.");
  }
  // what each person has shown so far, from finished orders between people
  function record(L, phone, now) {
    const b = L.filter((t) => t.buyer_phone === phone), s = L.filter((t) => t.seller_phone === phone), fin = (x) => x.filter((t) => t.status === "done"), late = (t) => !!t.due_at && Date.parse(t.paid_at || now) > Date.parse(t.due_at) + 864e5;
    return { bought: fin(b).length, on_time: fin(b).filter((t) => !late(t)).length, owing_late: b.filter((t) => t.status === "owed" && late(t)).length, sold: s.filter((t) => ["done", "returned"].includes(t.status)).length, full: fin(s).filter((t) => !t.short).length, people: new Set([...fin(b).map((t) => t.seller_phone), ...fin(s).map((t) => t.buyer_phone)]).size };
  }
  return { make, act, due, sum, record };
}
