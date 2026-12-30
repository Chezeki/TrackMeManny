/* Money logic shared by every device. No screens and no device calls in here, so it can be tested alone.
   All amounts are whole centavos. Every record is {id, u: time changed, k: kind, ...}. Deleted records stay as {del:1},
   with what was in them kept inside for 30 days. */
(function (root) {
'use strict';
const C = {};
const pad = n => String(n).padStart(2, '0');
C.iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
C.day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
C.addDays = (s, n) => { const d = C.day(s); d.setDate(d.getDate() + n); return C.iso(d); };
C.diff = (a, b) => Math.round((C.day(b) - C.day(a)) / 864e5);
C.money = (c, dec) => {
  const neg = c < 0; c = Math.abs(Math.round(c)); const cents = c % 100;
  return (neg ? '\u2212' : '') + '₱' + Math.floor(c / 100).toLocaleString('en-US') + (dec === false || (!cents && !dec) ? '' : '.' + pad(cents));
};
C.toCents = v => { const n = Number(String(v).replace(/[₱,\s]/g, '').replace(/^php/i, '')); return isFinite(n) ? Math.round(n * 100) : NaN; };
/* An amount someone typed. Stricter: 1,50 could mean 1.50 or 150, so it's asked again instead of guessed. */
C.typed = v => { const t = String(v).replace(/[₱\s]/g, '').replace(/^php/i, ''); return /\d/.test(t) && /^[+-]?(\d*|\d{1,3}(,\d{3})+)(\.\d*)?$/.test(t) ? C.toCents(t) : NaN; };
/* Names people type are used as keys, so lists by name start from this. A plain {} already has a "constructor" in it. */
const bare = () => Object.create(null), has = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;

/* Started from the Expense Master tab of the original sheet, then sorted: Fun Stuff and Medical stand on their own. */
C.CATS = {
  Food: ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Drink', 'Cafe / Coffee', 'Ingredients/Seasonings', 'Meats/Eggs/Frozen'],
  Groceries: ['Ingredients/Seasonings', 'Meats/Eggs/Frozen', 'Fruits/Vegetables', 'Juices/Sodas/Etc.', 'Drink', 'Hardware/Tools'],
  Bills: ['Electricity Bill', 'Water Bill', 'Wifi', 'Data/Mobile Network', 'Rent / Apartment', 'LPG Cylinder'],
  Transport: ['Grab/Indrive', 'Jeep', 'LRT/MRT', 'Bus Tickets'],
  'Fun Stuff': ['Games', 'Hangouts', 'Movies/Concerts', 'Hobbies'],
  Medical: ['Medicines', 'Doctor Consultation', 'Dental', 'Hospital'],
  'Personal Care': ['Laundry', 'Skin Care', 'Haircut', 'Nails/Massage', 'Gym', 'Nic'],
  Shopping: ['Clothes', 'Gadgets', 'Kitchenware', 'Hardware/Tools', 'Online Orders'],
  Subscriptions: ['Apps', 'Streaming', 'Storage'],
  School: ['Printing', 'Books', 'Supplies', 'Fees'],
  Travel: ['Flight Tickets', 'Train Tickets', 'Bus Tickets', 'Miscellaneous'],
  Investments: ['Savings', 'Stocks/Funds'],
  Miscellaneous: ['Gifts', 'Emergency Expense', 'Miscellaneous']
};
/* The sheet's longer names, and names from earlier drafts, all land on one short name. */
const SAME = { 'restaurant - breakfast': 'Breakfast', 'restaurant - lunch': 'Lunch', 'restaurant - dinner': 'Dinner', 'juices/sodas/ect.': 'Juices/Sodas/Etc.', 'self care (laundry, skin care, nic)': 'Laundry/Skin Care/Nic', 'self care (haircut/nails/massage,teeth)': 'Haircut/Nails/Massage/Teeth',
  'rent / apartment emi': 'Rent / Apartment', 'broadband bill': 'Wifi', drinks: 'Drink', 'meal prep': 'Ingredients/Seasonings', electricity: 'Electricity Bill', water: 'Water Bill', 'mobile data': 'Data/Mobile Network', other: 'Miscellaneous' };
C.tidy = x => { const v = { ...x }; if (v.sub && SAME[v.sub.toLowerCase()]) v.sub = SAME[v.sub.toLowerCase()]; if (v.cat === 'Monthly Fixed') v.cat = 'Bills'; const n = (v.note || '').toLowerCase();
  if (v.cat === 'Health') v.cat = 'Medical';
  if (v.cat === 'Fun' || v.sub === 'Fun Stuff') { v.cat = 'Fun Stuff'; v.sub = /hsr|welkin|acheron|\bbp\b|genshin|steam|game/.test(n) ? 'Games' : /hang ?out|tribute|booth/.test(n) ? 'Hangouts' : 'Hobbies'; }
  if (v.sub === 'Movie/Concert Tickets') { v.cat = 'Fun Stuff'; v.sub = 'Movies/Concerts'; }
  /* The sheet kept several kinds of self care in one option. The note says which; if it doesn't, the old name stays. */
  if (/^(Laundry\/Skin|Haircut\/Nails)/.test(v.sub || '')) { if (/dental|dentist/.test(n)) { v.cat = 'Medical'; v.sub = 'Dental'; } else { const to = /laundry/.test(n) ? 'Laundry' : /haircut|gupit/.test(n) ? 'Haircut' : /\bgym\b/.test(n) ? 'Gym' : ''; if (to) { v.cat = 'Personal Care'; v.sub = to; } } }
  if (v.tags) { if (v.tags.length) v.f = { ...v.f, Note: v.tags.join(', ') }; delete v.tags; } return v; };
/* Fixed, Variable or Investment. Your own choice for a subcategory wins, then its category's, then the usual. */
C.typeOf = (cat, sub, s) => { if (!cat) return 'Variable'; const a = s && sub && live(s, cat, sub), b = s && live(s, cat, ''); return (a && a.ty) || (b && b.ty) || usualType(cat, sub); };
/* What an expense counts as. A sheet may say "fixed" or something else entirely, and it still has to land on one of the three. */
C.kindOf = (x, s) => { const m = /^\s*(fixed|variable|invest)/i.exec(x.ty || ''); return m ? { f: 'Fixed', v: 'Variable', i: 'Investment' }[m[1][0].toLowerCase()] : C.typeOf(x.cat, x.sub, s); };
const usualType = (cat, sub) => cat === 'Investments' ? 'Investment' : cat === 'Subscriptions' || /^(Rent|LPG)/.test(sub || '') ? 'Fixed' : 'Variable';
C.starter = () => [
  { id: 'w_cash', u: 1, k: 'wallet', name: 'Cash', o: 1 },
  { id: 'w_gcash', u: 1, k: 'wallet', name: 'GCash', o: 2 }
];

/* ---------- store: a plain {id: record} object ---------- */
/* Slow answers are remembered until a record changes. Only for a store that asked with C.fast, and every change to it has to go
   through C.merge or be followed by C.touch. */
const MEMO = new WeakMap();
C.fast = s => { MEMO.set(s, new Map()); return s; };
C.touch = s => { if (MEMO.has(s)) MEMO.set(s, new Map()); };
const memo = (name, fn) => (s, ...a) => { const m = MEMO.get(s); if (!m) return fn(s, ...a); const k = name + '|' + a.join('|'); if (!m.has(k)) m.set(k, fn(s, ...a)); return m.get(k); };
const listed = memo('list', (s, k) => Object.values(s).filter(r => r.k === k && !r.del));
C.list = (s, k) => listed(s, k).slice();
/* A time for a change, always later than any seen before. The small random step keeps two devices from landing on the same time
   when one of their clocks is ahead, because then neither would send its change to the other. */
C.stamp = (clock, now) => Math.max(now, clock + 1 + Math.floor(Math.random() * 1000));
C.newer = (a, b) => !b || a.u > b.u || (a.u === b.u && JSON.stringify(a) > JSON.stringify(b));
C.valid = r => r && typeof r === 'object' && typeof r.id === 'string' && /^[\w-]{1,64}$/.test(r.id) && typeof r.u === 'number' && isFinite(r.u) && r.u < 4e12 &&
  (r.del === 1 || (['tx', 'wallet', 'budget', 'bill', 'debt', 'pay', 'goal', 'save', 'photo', 'set', 'cat', 'pot', 'rel'].includes(r.k) &&
   ['amt', 'target', 'cush', 'fee', 'start', 'each'].every(f => r[f] === undefined || Number.isSafeInteger(r[f])) &&
   ['date', 'from', 'to', 'next'].every(f => r[f] === undefined || r[f] === '' || /^\d{4}-\d\d-\d\d$/.test(r[f])) &&
   (r.k !== 'tx' || (r.date && r.amt !== undefined && r.t)) && (r.k !== 'wallet' || r.name) && (r.cov === undefined || (r.cov && typeof r.cov === 'object' && typeof r.cov.who === 'string')) && (r.alloc === undefined || (r.alloc && typeof r.alloc === 'object' && Object.values(r.alloc).every(n => Number.isSafeInteger(n) && n >= 0))) && (r.k !== 'pot' || r.name) &&
   (r.k !== 'cat' || (r.cat && (!r.into || (typeof r.into.cat === 'string' && typeof r.into.sub === 'string')))) &&
   ['name', 'note', 'cat', 'sub', 'who', 'src', 'ty'].every(f => r[f] === undefined || typeof r[f] === 'string') &&
   (r.rate === undefined || (typeof r.rate === 'number' && r.rate >= 0 && r.rate <= 100)) &&
   (r.tags === undefined || (Array.isArray(r.tags) && r.tags.every(t => typeof t === 'string'))) &&
   (r.f === undefined || (r.f && typeof r.f === 'object' && Object.values(r.f).every(t => typeof t === 'string')))));
/* Stricter, for files coming in: real dates, amounts that make sense, and kinds the app knows. */
const realDay = d => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); return !!m && +m[1] >= 1900 && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= new Date(+m[1], +m[2], 0).getDate(); };
C.sane = r => C.valid(r) && (r.del === 1 || (['date', 'from', 'to', 'next'].every(f => !r[f] || realDay(r[f])) && ['amt', 'target', 'cush', 'fee', 'start', 'each'].every(f => r[f] === undefined || (Math.abs(r[f]) <= 1e13 && (r[f] >= 0 || r.t === 'adj'))) &&
  (r.k !== 'tx' || ['out', 'in', 'move', 'adj'].includes(r.t)) && (!['debt', 'pay', 'save', 'budget', 'rel'].includes(r.k) || r.amt !== undefined) && (!['debt', 'save'].includes(r.k) || !!r.date) && (r.k !== 'budget' || (!!r.from && !!r.to)) && ['w', 'w2', 'debt', 'goal', 'pot', 'photo', 'bill', 'every', 'dir'].every(f => r[f] === undefined || typeof r[f] === 'string')));
C.merge = (s, recs) => { let n = 0; for (const r of recs) if (C.valid(r) && C.newer(r, s[r.id])) { s[r.id] = r; n++; } if (n) C.touch(s); return n; };
C.index = s => { const o = {}; for (const id in s) o[id] = s[id].u; return o; };
/* What each side is missing. */
C.answer = (s, msg) => {
  if (msg.t === 'index') {
    const send = [], need = [];
    for (const id in s) { const u = msg.idx[id]; if (u === undefined || s[id].u > u) send.push(s[id]); }
    for (const id in msg.idx) if (!s[id] || msg.idx[id] > s[id].u) need.push(id);
    return { t: 'diff', send, need };
  }
  if (msg.t === 'put') return { t: 'ok', n: C.merge(s, msg.recs || []) };
  return { t: 'huh' };
};

/* ---------- recently deleted ---------- */
/* A deleted record keeps what was in it inside its marker for 30 days: {id, u, del: 1, at: when, was: {...the record}}. Everything sits
   under "was", so nothing that adds up, searches or exports records can count it by accident. Cleaning takes the contents out
   and leaves the marker, so a device that was away can't bring the record back to life. */
C.KEEP = 30;
const DAY = 864e5, BIN = ['tx', 'wallet', 'budget', 'bill', 'debt', 'pay', 'goal', 'save', 'pot', 'rel'];
/* The marker for a record that's being deleted. Deleting what's already in here changes nothing in it. */
C.binned = (r, u, links) => {
  const m = { id: r.id, u, del: 1 }; if (r.del) return { ...r, u }; if (!BIN.includes(r.k)) return m;
  const { id, u: x, ...was } = r; return { ...m, at: u, was, ...(links && links.length ? { links } : {}) };
};
/* What can still be brought back, newest first. Contents that make no sense, like from a damaged file, are left out. */
C.trash = s => {
  const out = []; for (const id in s) { const m = s[id]; if (!m.del || !m.was || typeof m.was !== 'object' || m.was.del || !BIN.includes(m.was.k)) continue; const rec = { ...m.was, id: m.id, u: m.u }; if (C.sane(rec)) out.push({ id: m.id, at: Number.isFinite(m.at) ? m.at : m.u, rec }); }
  return out.sort((a, b) => b.at - a.at || (a.id < b.id ? 1 : -1));
};
/* Takes the contents out. The time goes up by exactly one, so two devices that each do this end up with the very same marker, and
   anything done to the record since, like bringing it back on the other device, is later and wins. */
C.emptied = (s, ids) => ids.filter(id => s[id] && s[id].del && s[id].was).map(id => ({ id, u: s[id].u + 1, del: 1, ...(s[id].undo ? { undo: 1 } : {}) }));
/* Which contents and which photos have been here long enough. A clock can be wrong, so its word alone isn't enough: the app also
   counts the days it has seen go by, at most 10 for one jump and none for a step back. "seen" is that count, kept on this device only.
   Photos no record uses anymore wait two more weeks, because a sync or a restore may still ask for them. */
C.clean = (s, now, today, seen, files, used) => {
  const was = seen && typeof seen === 'object' ? seen : {}, gap = was.day ? C.diff(was.day, today) : 0, days = (was.days || 0) + Math.min(10, Math.max(0, gap)), q = { day: today, days, bin: {}, pic: {} }, due = [], drop = [];
  const age = (old, key) => { const from = old && Number.isFinite(old[key]) ? Math.min(old[key], days) : days; return [from, days - from]; };
  for (const id in s) { const m = s[id]; if (!m.del || !m.was) continue; const at = Number.isFinite(m.at) ? m.at : m.u, key = id + '|' + at, [from, n] = age(was.bin, key);
    /* A time that hasn't come yet means a clock was ahead back then. Only the counted days can be trusted for those. */
    if (n >= C.KEEP && (now - at >= C.KEEP * DAY || at > now + DAY)) due.push(id); else q.bin[key] = from; }
  if (files) for (const f of files) { if (used.has(f)) continue; const [from, n] = age(was.pic, f); if (n >= 14) drop.push(f); q.pic[f] = from; } else q.pic = was.pic || {};
  return { recs: C.emptied(s, due), drop, seen: q };
};
/* Days left for the screen. When the date can't be trusted, or says it's over while the app is still counting, it shows what the
   count has left. 0 means any day now. */
C.daysLeft = (x, now, seen) => { const left = x.at > now + DAY ? 0 : Math.max(0, Math.min(C.KEEP, Math.ceil((x.at + C.KEEP * DAY - now) / DAY))); if (left) return left; const f = seen && seen.bin && seen.bin[x.id + '|' + x.at]; return Math.max(0, C.KEEP - (Number.isFinite(f) ? seen.days - f : 0)); };
/* Every photo a record still needs, counting the ones that can be brought back. */
C.photos = s => new Set([...C.list(s, 'tx'), ...C.trash(s).map(x => x.rec)].map(x => x.photo).filter(p => /^p_\w+$/.test(p || '')));
const same = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
/* Something that's already here and looks the same, in case it was typed again after it was deleted. */
C.lookalike = (s, r) => C.list(s, r.k).find(x => x.id !== r.id && (r.k === 'tx' ? x.t === r.t && x.date === r.date && x.amt === r.amt && (r.t !== 'adj' || x.w === r.w) : r.k === 'budget' ? x.from <= r.to && r.from <= x.to :
  r.k === 'debt' ? x.dir === r.dir && x.amt === r.amt && same(x.who, r.who) : ['wallet', 'bill', 'goal', 'pot'].includes(r.k) ? same(x.name, r.name) : r.k === 'pay' ? x.debt === r.debt && x.amt === r.amt && x.date === r.date : r.k === 'save' ? x.goal === r.goal && x.amt === r.amt && x.date === r.date : x.pot === r.pot && x.amt === r.amt && x.date === r.date)) || null;
/* Brings one back: the same record under the same id, with what changed around it in the meantime put right. */
C.bringBack = (s, id, today) => {
  const t = s[id] && s[id].del && C.trash(s).find(x => x.id === id); if (!t) return null; const m = s[id], r = { ...t.rec }, recs = [r], back = { recs, rec: r, linked: 0 };
  if (r.k === 'tx' || r.k === 'bill') {
    if (r.cat) { const g = C.follow(s, { cat: r.cat, sub: r.sub }); r.cat = g.cat; r.sub = g.sub; }
    /* Its pot is gone, so it's treated like the pot's other records were when the pot was deleted. */
    if (r.pot && (!s[r.pot] || s[r.pot].del)) { delete r.pot; back.lostPot = 1; if (r.k === 'bill' || r.t === 'out') r.nb = 1; }
  }
  /* A bill that logs itself starts again from its next date. Whatever it missed while it was deleted isn't logged. */
  if (r.k === 'bill' && r.auto && r.next && r.next < today) { if (r.every === 'once') delete r.auto; else for (let n = 0; r.next < today && n < 6000; n++) r.next = C.nextDue(r, r.next); back.skipped = 1; }
  /* A pot gets back the records it had, except the ones you've since put somewhere else. */
  if (r.k === 'pot') for (const i of Array.isArray(m.links) ? new Set(m.links) : []) { const x = typeof i === 'string' && s[i]; if (!x || x.del || !(x.k === 'tx' || x.k === 'bill') || x.pot || x.cov || x.alloc || ((x.k === 'bill' || x.t === 'out') && !x.nb)) continue; recs.push({ ...x, pot: id, nb: undefined }); back.linked++; }
  if (r.k === 'goal') back.saved = C.list(s, 'save').filter(x => x.goal === id).reduce((n, x) => n + x.amt, 0);
  back.twin = C.lookalike(s, r); return back;
};

/* ---------- wallets and banks ---------- */
/* Nothing is linked to a real account. You say what's in it, and from then on it's worked out from what you log.
   "adj" = you typed the real amount: anything dated earlier, or logged earlier the same day, is already inside it.
   hist = brought in from an old tracker: counts as spending, doesn't touch wallet balances.
   Interest: rate is % a year, worked out daily on that day's balance, added daily or at month end. tax = 20% withheld. */
C.PLACES = {
  'E-wallets': ['GCash', 'Maya', 'GrabPay', 'ShopeePay', 'Coins.ph', 'PayPal'],
  Banks: ['BDO', 'BPI', 'Metrobank', 'UnionBank', 'Landbank', 'Security Bank', 'RCBC', 'PNB', 'China Bank', 'EastWest'],
  'Digital banks': ['Maya Savings', 'GoTyme', 'MariBank', 'CIMB', 'Tonik', 'UNO Digital Bank', 'GSave'],
  Cash: ['Cash', 'Alkansya', 'Emergency cash']
};
C.moves = (s, only) => {
  const ev = {}; for (const w of C.list(s, 'wallet')) if (!only || w.id === only) ev[w.id] = [];
  const add = (w, r, n) => { if (ev[w]) ev[w].push({ date: r.date, c: r.c || 0, n }); };
  for (const x of C.list(s, 'tx')) {
    if (x.hist) continue;
    if (x.t === 'out') add(x.w, x, -x.amt); else if (x.t === 'in') add(x.w, x, x.amt);
    else if (x.t === 'adj') { if (ev[x.w]) ev[x.w].push({ date: x.date, c: x.c || 0, set: x.amt }); }
    else if (x.t === 'move') { add(x.w, x, -x.amt - (x.fee || 0)); add(x.w2, x, x.amt); }
  }
  for (const d of C.list(s, 'debt')) add(d.w, d, d.dir === 'owed' ? -d.amt : d.amt);
  for (const p of C.list(s, 'pay')) { const d = s[p.debt]; if (d && !d.del) add(p.w, p, d.dir === 'owed' ? p.amt : -p.amt); }
  for (const g of C.list(s, 'save')) { const t = s[g.goal]; if (t && !t.del) add(g.w, g, -g.amt); }
  for (const id in ev) ev[id].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.c - b.c);
  return ev;
};
C.replay = (w, ev, today, keepDays) => {
  const line = []; let bal = 0, earned = 0, pend = 0, i = 0;
  if (!w.rate && !keepDays) { for (const e of ev) if (e.date <= today) bal = e.set !== undefined ? e.set : bal + e.n; return { bal, earned: 0, pending: 0, line }; }
  if (!ev.length) return { bal: 0, earned: 0, pending: 0, line };
  const daily = (w.rate || 0) / 36500 * (w.tax ? 0.8 : 1); let d = ev[0].date;
  if (C.diff(d, today) > 4000) d = C.addDays(today, -4000);
  for (; d <= today; d = C.addDays(d, 1)) {
    while (i < ev.length && ev[i].date <= d) { const e = ev[i++]; if (e.set !== undefined) { bal = e.set; } else bal += e.n; }
    /* Today isn't over, so it hasn't earned yet. */
    if (daily && d < today && d >= (w.since || '')) {
      if (bal > 0) pend += bal * daily;
      if (w.cred === 'day' || C.addDays(d, 1).slice(8) === '01') { const n = Math.floor(pend + 1e-4); bal += n; earned += n; pend -= n; }
    }
    if (keepDays) line.push([d, bal]);
  }
  return { bal, earned, pending: Math.max(0, Math.floor(pend + 1e-4)), line };
};
C.wallets = (s, today) => { const ev = C.moves(s); return C.list(s, 'wallet').sort((a, b) => (a.o || 9) - (b.o || 9) || (a.name < b.name ? -1 : 1)).map(w => ({ ...w, ...C.replay(w, ev[w.id], today) })); };
C.balances = (s, today) => Object.fromEntries(C.wallets(s, today).map(w => [w.id, w.bal]));
C.walletLine = (s, id, today) => C.replay(s[id], C.moves(s, id)[id] || [], today, true).line;
/* The app can't look up what a bank gives, so it asks every three months if the rate is still right. rated = the day you last set or
   confirmed it. Banks from before this was kept count from their last change. */
C.RATE_DAYS = 90;
C.rateDay = w => C.addDays(w.rated || C.iso(new Date(w.u)), C.RATE_DAYS);
C.ratesDue = (s, today) => C.list(s, 'wallet').filter(w => w.rate && C.rateDay(w) <= today).sort((a, b) => a.name < b.name ? -1 : 1);
/* What it would grow to if nothing goes in or out. */
C.project = (w, bal, months) => {
  const r = (w.rate || 0) / 100 * (w.tax ? 0.8 : 1), n = w.cred === 'day' ? 365 : 12;
  return Math.round(bal * Math.pow(1 + r / n, n * months / 12));
};

/* ---------- search ---------- */
/* Every word has to match something: note, category, wallet, tag, amount, date, or one of your own details.
   "with:sam" looks only inside the detail called With. */
const MONTHS = 'january february march april may june july august september october november december'.split(' ');
C.haystack = (s, x) => {
  const f = x.f || {}, d = C.day(x.date);
  return [x.note, x.cat, x.sub, x.src, x.ty, (s[x.w] || {}).name, (s[x.w2] || {}).name, ...Object.entries(f).map(([k, v]) => k + ' ' + v),
    x.date, MONTHS[d.getMonth()], String(d.getDate()), (x.amt / 100).toFixed(2), x.t === 'in' ? 'income money in' : x.t === 'move' ? 'transfer' : '', x.cov ? 'paid back by ' + x.cov.who : '', x.pot && s[x.pot] ? s[x.pot].name + ' pot' : '', x.photo ? 'receipt photo' : '', x.nb ? 'not in budget' : ''].join(' \u0002 ').toLowerCase();
};
C.search = (s, q, opt) => {
  opt = opt || {}; const parts = (q || '').toLowerCase().match(/[^\s:"]+:"[^"]*"|"[^"]*"|\S+/g) || [];
  return C.list(s, 'tx').filter(x => {
    if (x.t === 'adj' && !opt.all) return false;
    if (opt.t && x.t !== opt.t) return false; if (opt.cat && x.cat !== opt.cat) return false; if (opt.sub && x.sub !== opt.sub) return false; if (opt.ty && (x.t !== 'out' || C.kindOf(x, s) !== opt.ty)) return false; if (opt.w && x.w !== opt.w && x.w2 !== opt.w) return false;
    if (opt.ym && x.date.slice(0, 7) !== opt.ym) return false;
    for (const k in opt.f || {}) if (opt.f[k] && !C.noteParts(k, has(x.f, k)).includes(opt.f[k])) return false;
    if (!parts.length) return true;
    const hay = C.haystack(s, x);
    return parts.every(p => {
      const m = p.match(/^([^:]+):(.+)$/), un = v => v.replace(/"/g, '');
      if (m && x.f) for (const k in x.f) if (k.toLowerCase() === m[1] && x.f[k].toLowerCase().includes(un(m[2]))) return true;
      if (m) return hay.includes(un(p)) ;
      const cmp = p.match(/^([<>])₱?(\d[\d,]*(?:\.\d+)?)$/); if (cmp) { const n = C.toCents(cmp[2]); return cmp[1] === '>' ? x.amt > n : x.amt < n; }
      return hay.includes(un(p).replace(/^₱/, '').replace(/^\d+(?:,\d{3})+/, v => v.replace(/,/g, '')));
    });
  }).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.c || b.u) - (a.c || a.u) || (a.id < b.id ? 1 : -1));
};
/* "Sam, Toby" under With means two people, so each can be picked alone. */
C.noteParts = (k, v) => !v ? [] : /^(with|who|people|friends?)$/i.test(k) ? String(v).split(/\s*(?:,|&|\band\b)\s*/).filter(Boolean) : [String(v)];
/* Every little note with its answers, most used first. */
C.notePicks = s => { const o = bare(); for (const x of C.list(s, 'tx')) for (const k in x.f || {}) for (const v of C.noteParts(k, x.f[k])) { o[k] = o[k] || bare(); o[k][v] = (o[k][v] || 0) + 1; } return Object.entries(o).map(([k, v]) => [k, Object.keys(v).sort((a, b) => v[b] - v[a] || (a < b ? -1 : 1))]); };
/* The detail names and answers used before, for suggestions. */
C.details = s => { const o = bare(); for (const x of C.list(s, 'tx')) for (const k in x.f || {}) (o[k] = o[k] || new Set()).add(x.f[k]); for (const k in o) o[k] = [...o[k]]; return o; };
/* Your own categories and subcategories. A "cat" record adds one, hides one (hide), or says where it moved (into). */
C.catId = (cat, sub) => 'c_' + C.hash(cat.toLowerCase() + '\n' + (sub || '').toLowerCase());
C.catRec = (cat, sub, o) => ({ id: C.catId(cat, sub), k: 'cat', cat, sub: sub || '', ...o });
const live = (s, cat, sub) => { const r = s[C.catId(cat, sub)]; return r && !r.del ? r : null; };
/* Follows renames and moves, so "lunch" still lands right after Food becomes something else. */
C.follow = (s, g) => { let { cat, sub } = g; for (let i = 0; i < 8; i++) { const a = sub && live(s, cat, sub), b = live(s, cat, ''); if (a && a.hide && a.into) ({ cat, sub } = a.into); else if (b && b.hide && b.into) cat = b.into.cat; else break; }
  const c = live(s, cat, ''), u = sub && live(s, cat, sub); return { ...g, cat: c ? c.cat : cat, sub: u ? u.sub : sub }; };
C.hidden = (s, cat, sub) => { const a = live(s, cat, ''), b = sub ? live(s, cat, sub) : null; return !!((a && a.hide) || (b && b.hide)); };
C.cats = (s, all) => {
  const o = bare(), add = (c, u) => { if (!c || (!all && C.hidden(s, c, ''))) return; const a = live(s, c, ''), b = u && live(s, c, u); if (a && !a.hide) c = a.cat; if (b && !b.hide) u = b.sub; o[c] = o[c] || []; if (u && !o[c].includes(u) && (all || !C.hidden(s, c, u))) o[c].push(u); };
  for (const c in C.CATS) { add(c); for (const u of C.CATS[c]) add(c, u); }
  for (const r of C.list(s, 'cat')) if (!r.hide) add(r.cat, r.sub);
  for (const x of C.list(s, 'tx')) if (x.t === 'out') add(x.cat, x.sub);
  return o;
};
/* Renames or moves one. Every expense and bill under it goes along. Gives back the records to save. */
C.recat = (s, from, to) => {
  const tyOf = (c, u) => { const r = live(s, c, u); return r && r.ty ? { ty: r.ty } : {}; };
  const out = [], hit = x => x.cat === from.cat && (!from.sub || x.sub === from.sub), same = C.catId(from.cat, from.sub) === C.catId(to.cat, to.sub);
  for (const x of [...C.list(s, 'tx'), ...C.list(s, 'bill')]) if (hit(x)) out.push({ ...x, cat: to.cat, sub: from.sub ? to.sub : x.sub });
  if (!from.sub) for (const u of C.cats(s)[from.cat] || []) out.push(C.catRec(to.cat, u, tyOf(from.cat, u)));
  if (!same) out.push(C.catRec(from.cat, from.sub, { hide: 1, into: { cat: to.cat, sub: to.sub || '' } }));
  out.push(C.catRec(to.cat, to.sub, tyOf(from.cat, from.sub))); if (to.sub && !C.cats(s)[to.cat]) out.push(C.catRec(to.cat, ''));
  return [...new Map(out.map(r => [r.id, r])).values()];
};
C.findCat = (cats, q) => { const w = q.toLowerCase().split(/\s+/).filter(Boolean), out = []; if (!w.length) return out; for (const c in cats) { if (w.every(z => c.toLowerCase().includes(z))) out.push({ cat: c, sub: '' }); for (const u of cats[c]) if (w.every(z => (c + ' ' + u).toLowerCase().includes(z)) && w.some(z => u.toLowerCase().includes(z))) out.push({ cat: c, sub: u }); } return out; };
/* Most used first, with recent ones counting more: a use loses half its weight every 30 days. */
C.ranked = (s, today) => {
  const all = C.cats(s), c = bare(), k = bare();
  for (const x of C.list(s, 'tx')) if (x.t === 'out' && x.cat && !x.miss) { const w = Math.pow(0.5, Math.max(0, C.diff(x.date, today)) / 30); c[x.cat] = (c[x.cat] || 0) + w; const key = x.cat + '\n' + (x.sub || ''); k[key] = (k[key] || 0) + w; }
  const by = (list, f) => list.map((v, i) => [v, f(v) || 0, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(v => v[0]), own = s.set_cats && !s.set_cats.del && s.set_cats.order || {};
  /* The top three go by use. The rest keep your own order, or the usual one. New ones go last. */
  const mine = (list, key) => { const o = Array.isArray(has(own, key)) ? own[key] : [], at = v => { const i = o.indexOf(v); return i < 0 ? 999 : i; }; return list.map((v, i) => [v, at(v), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(v => v[0]); };
  const cats = mine(Object.keys(all), ''), subs = bare(); for (const v of cats) subs[v] = mine(all[v], v);
  const pairs = Object.keys(k).map(p => p.split('\n')).filter(p => subs[p[0]] && (!p[1] || subs[p[0]].includes(p[1]))).sort((a, b) => k[b.join('\n')] - k[a.join('\n')]);
  return { pairs, cats, subs, top: by(cats.filter(v => c[v]), v => c[v]).slice(0, 3), topSubs: Object.assign(bare(), Object.fromEntries(cats.map(v => [v, by(subs[v].filter(u => k[v + '\n' + u]), u => k[v + '\n' + u]).slice(0, 3)]))) };
};

C.debts = s => {
  const paid = {}; for (const p of C.list(s, 'pay')) paid[p.debt] = (paid[p.debt] || 0) + p.amt;
  return C.list(s, 'debt').map(d => ({ ...d, left: d.amt - (paid[d.id] || 0) })).sort((a, b) => (b.left > 0) - (a.left > 0) || (a.date < b.date ? 1 : -1));
};
C.goals = s => {
  const g = {}; for (const x of C.list(s, 'save')) g[x.goal] = (g[x.goal] || 0) + x.amt;
  return C.list(s, 'goal').map(x => ({ ...x, saved: g[x.id] || 0 }));
};

/* ---------- money that isn't really yours ---------- */
/* Paid back: an expense with cov {who} is covered by someone. Money in lists what it covers in alloc {expense id: amount}.
   shut = they won't give the rest, so the rest is yours. Pot: money given for one thing. Money in and expenses point at it with pot.
   Both sides stay in the totals, so they cancel out the way they do in a sheet. Only the allowance skips them. */
C.paidBack = s => { const o = {}; for (const x of C.list(s, 'tx')) if (x.t === 'in' && x.alloc) for (const id in x.alloc) if (s[id] && !s[id].del) o[id] = (o[id] || 0) + x.alloc[id]; return o; };
C.mine = (x, back) => x.nb || (x.pot && !x.cov) ? 0 : x.cov ? (x.cov.shut ? Math.max(0, x.amt - (back[x.id] || 0)) : 0) : x.amt;
C.covered = s => { const p = C.paidBack(s); return C.list(s, 'tx').filter(x => x.t === 'out' && x.cov).map(x => ({ ...x, got: Math.min(x.amt, p[x.id] || 0), left: x.cov.shut ? 0 : Math.max(0, x.amt - (p[x.id] || 0)) })).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? 1 : -1); };
/* Which waiting expenses add up to exactly this much? Fewest first. */
C.exact = (list, amt) => { const l = list.slice(0, 18); for (let k = 1; k <= Math.min(5, l.length); k++) { const go = (i, left, pick) => { if (pick.length === k) return left === 0 ? pick : null; for (let j = i; j < l.length; j++) if (l[j].left <= left) { const r = go(j + 1, left - l[j].left, [...pick, l[j].id]); if (r) return r; } return null; }; const r = go(0, amt, []); if (r) return r; } return []; };
/* Spreads the money over the picked expenses, oldest first. extra = more than they cost, short = still missing. */
C.spread = (list, amt) => { const alloc = {}; let left = amt, short = 0; for (const x of list.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.amt - b.amt)) { const n = Math.min(left, x.left); if (n) alloc[x.id] = n; left -= n; short += x.left - n; } return { alloc, extra: left, short }; };
C.pots = s => { const o = {}; for (const p of C.list(s, 'pot')) o[p.id] = { ...p, given: p.start || 0, used: 0, out: 0 }; for (const x of C.list(s, 'tx')) if (x.pot && o[x.pot]) { if (x.t === 'in') o[x.pot].given += x.amt; else if (x.t === 'out' && !x.cov) o[x.pot].used += x.amt; } for (const r of C.list(s, 'rel')) if (o[r.pot]) o[r.pot].out += r.amt; return Object.values(o).map(p => { const left = p.given - p.used - p.out; return { ...p, left, months: p.each ? Math.floor(Math.max(0, left) / p.each) : null }; }); };

/* ---------- bills ---------- */
C.nextDue = (b, from) => {
  const d = C.day(from);
  if (b.every === 'week') return C.addDays(from, 7);
  const months = b.every === 'year' ? 12 : 1, day = b.day || d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth() + months, 1, 12), last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(day, last)); return C.iso(t);
};
C.bills = s => C.list(s, 'bill').filter(b => b.next).sort((a, b) => a.next < b.next ? -1 : a.next > b.next ? 1 : 0);
C.dueIn = (b, to) => { let n = 0, d = b.next; while (d && d <= to && n < 60) { n++; if (b.every === 'once') break; d = C.nextDue(b, d); } return n; };
/* What paying a bill logs, and where its next due date lands. */
C.billTx = (s, b, o) => ({ k: 'tx', t: 'out', cat: b.cat || 'Bills', sub: b.sub || '', note: b.name, w: b.w, bill: b.id, ty: b.ty || C.typeOf(b.cat || 'Bills', b.sub, s), nb: b.nb, pot: b.pot, cov: b.cov, amt: b.amt, ...o });
/* One payment per bill per due date: every device gives it the same id, so a bill paid on two of them still counts once. */
C.payId = b => 'au_' + b.id.slice(0, 40) + '_' + b.next.replace(/-/g, '');
/* c, its place in the day, comes from the bill too: a wallet counted later that day already has this payment inside its amount.
   Bills with auto on log themselves on the due date. The time comes from the bill, so the newest version of the bill wins, and
   anything you typed, changed or deleted yourself stays that way. A payment you took back with Undo (undo) may log itself again. */
C.autoPay = (s, today) => {
  const out = [];
  for (const b0 of C.bills(s)) { let b = b0; for (let n = 0; b.auto && b.amt > 0 && b.next && b.next <= today && n < 120; n++) {
    const id = C.payId(b), was = s[id]; out.push({ ...C.billTx(s, b, { date: b.next }), id, u: was && was.del && was.undo ? was.u + 1 : b.u + 1, c: b.u + 1, auto: 1 });
    b = { ...b, next: b.every === 'once' ? '' : C.nextDue(b, b.next), u: b.u + 1 };
  } if (b !== b0) out.push(b); }
  return JSON.parse(JSON.stringify(out));
};
/* When you last typed a wallet's real amount. */
C.lastCount = s => C.list(s, 'tx').filter(x => x.t === 'adj').map(x => x.date).sort().pop() || '';
C.reminders = (s, now) => {
  const out = [], w = s.set_count;
  if (w && !w.del && w.day >= 0) for (let i = 0; i < 2; i++) { const d = new Date(now); d.setHours(19, 0, 0, 0); d.setDate(d.getDate() + (w.day - d.getDay() + 7) % 7 + (i * 7)); if (+d <= now) d.setDate(d.getDate() + 14); if (!out.some(x => x.at === +d)) out.push({ id: 'count' + i, at: +d, title: 'Count your money', body: 'Two minutes now, no mystery later' }); }
  for (const b of C.bills(s)) for (const [off, word] of [...(b.rem === 0 || b.auto ? [] : [[-(b.rem || 1), (b.rem || 1) === 1 ? 'tomorrow' : 'in ' + b.rem + ' days']]), [0, 'today']]) {
    const d = C.day(C.addDays(b.next, off)); d.setHours(9, 0, 0, 0);
    if (+d > now && +d < now + 45 * 864e5) out.push({ id: b.id + off, at: +d, name: b.name, due: b.next, title: b.name + (b.auto ? ' logs itself ' : ' is due ') + word, body: b.auto ? C.money(b.amt) + '. Check that the payment went through.' : b.amt ? 'Around ' + C.money(b.amt) : 'Tap to log it when it\'s paid' });
  }
  for (const w of C.list(s, 'wallet')) if (w.rate) { const d = C.day(C.rateDay(w)); d.setHours(10, 0, 0, 0); if (+d > now && +d < now + 45 * 864e5) out.push({ id: 'rate' + w.id, at: +d, title: 'Is ' + w.name + ' still ' + w.rate + '% a year?', body: 'Banks change their rates. Check it on your bank\'s app, then tell TrackMeManny.' }); }
  return out.sort((a, b) => a.at - b.at).slice(0, 40);
};

/* One month's checklist: what's paid and what still needs paying. Late bills from before stay on this month's list. */
C.billMonth = (s, ym, today) => {
  const last = C.addDays(C.nextDue({ every: 'month', day: 1 }, ym + '-01'), -1), now = today.slice(0, 7), due = [];
  for (const b of C.bills(s)) for (let d = b.next, n = 0; d && d <= last && n < 60; n++) { if (d.slice(0, 7) === ym || (ym === now && d < today)) due.push({ bill: b, date: d }); if (b.every === 'once') break; d = C.nextDue(b, d); }
  const paid = C.list(s, 'tx').filter(x => x.bill && x.t === 'out' && x.date.slice(0, 7) === ym).sort((a, b) => a.date < b.date ? -1 : 1);
  return { due: due.sort((a, b) => a.date < b.date ? -1 : 1), paid, toPay: due.reduce((n, x) => n + (x.bill.amt || 0), 0), done: paid.reduce((n, x) => n + x.amt, 0) };
};

/* ---------- safe to spend ---------- */
C.missing = (s, from, to) => C.list(s, 'tx').filter(x => x.miss && x.t === 'out' && !x.nb && x.date >= from && x.date <= to).reduce((n, x) => n + x.amt, 0);
/* What an allowance period really cost you, after what others cover. */
C.spentMine = (s, from, to) => { const p = C.paidBack(s); return C.list(s, 'tx').filter(x => x.t === 'out' && x.date >= from && x.date <= to).reduce((n, x) => n + C.mine(x, p), 0); };
/* What went into savings goals in that time. The allowance counts it as used, so lists of it say so too. */
C.savedIn = (s, from, to) => C.list(s, 'save').filter(x => s[x.goal] && !s[x.goal].del && x.date >= from && x.date <= to).reduce((n, x) => n + x.amt, 0);
C.budgetNow = (s, today) => C.list(s, 'budget').filter(b => b.from <= today && today <= b.to).sort((a, b) => a.from < b.from ? 1 : a.from > b.from ? -1 : b.u - a.u)[0] || null;
C.safe = (s, today) => {
  const b = C.budgetNow(s, today); if (!b) return null;
  const back = C.paidBack(s); let spent = 0, todaySpent = 0;
  for (const x of C.list(s, 'tx')) if (x.t === 'out' && x.date >= b.from && x.date <= b.to) { const n = C.mine(x, back); spent += n; if (x.date === today && !x.bill) todaySpent += n; }
  for (const x of C.list(s, 'save')) if (s[x.goal] && !s[x.goal].del && x.date >= b.from && x.date <= b.to) spent += x.amt;
  let bills = 0; for (const x of C.bills(s)) if (!x.nb && !x.cov && !x.pot) bills += (x.amt || 0) * C.dueIn(x, b.to);
  /* The cushion covers missing money and utang that never got paid. Whatever isn't used stays set aside. */
  const missing = C.missing(s, b.from, b.to), cushion = Math.max(0, (b.cush || 0) - missing);
  /* Never more than what's really there: every wallet, minus the pots. Only once real amounts have been typed. */
  const plan = b.amt - spent - bills - cushion, wallets = C.wallets(s, today).reduce((n, w) => n + w.bal, 0), pots = C.pots(s).reduce((n, p) => n + Math.max(0, p.left), 0), real = wallets - pots - bills - cushion;
  const capped = !!C.lastCount(s) && real < plan, days = C.diff(today, b.to) + 1, left = capped ? real : plan, perDay = Math.floor((left + todaySpent) / days);
  return { budget: b, spent, bills, missing, cushion, plan, wallets, pots, capped, left, days, perDay, todaySpent, today: perDay - todaySpent, tomorrow: days > 1 ? Math.floor(left / (days - 1)) : 0 };
};
/* The banknote whose color the day wears. */
C.note = c => c >= 100000 ? 1000 : c >= 50000 ? 500 : c >= 20000 ? 200 : c >= 10000 ? 100 : c >= 5000 ? 50 : 20;

/* ---------- monthly recap ---------- */
C.recap = (s, ym) => {
  const tx = C.list(s, 'tx').filter(x => x.date.slice(0, 7) === ym), out = tx.filter(x => x.t === 'out'), sum = a => a.reduce((n, x) => n + x.amt, 0);
  const cats = bare(), days = {}, types = {};
  for (const x of out) { cats[x.cat] = (cats[x.cat] || 0) + x.amt; days[x.date] = (days[x.date] || 0) + x.amt; const t = C.kindOf(x, s); types[t] = (types[t] || 0) + x.amt; }
  const big = Object.entries(days).sort((a, b) => b[1] - a[1])[0];
  return { ym, in: sum(tx.filter(x => x.t === 'in')), out: sum(out), n: out.length, types,
    cats: Object.entries(cats).sort((a, b) => b[1] - a[1]), days,
    top: out.slice().sort((a, b) => b.amt - a.amt)[0] || null, bigDay: big ? { date: big[0], amt: big[1] } : null };
};
/* The Yearly Summary tab: every month's income, the three types, the total and what's left. */
C.year = (s, y) => {
  const row = ym => { const r = C.recap(s, ym), t = k => r.types[k] || 0; return { ym, in: r.in, fixed: t('Fixed'), variable: t('Variable'), invest: t('Investment'), out: r.out, net: r.in - r.out }; }, rows = Array.from({ length: 12 }, (_, i) => row(y + '-' + pad(i + 1)));
  return { rows, total: rows.reduce((a, r) => { for (const k in a) a[k] += r[k]; return a; }, { in: 0, fixed: 0, variable: 0, invest: 0, out: 0, net: 0 }) };
};
C.months = s => [...new Set(C.list(s, 'tx').filter(x => x.t === 'out' || x.t === 'in').map(x => x.date.slice(0, 7)))].sort();

/* ---------- quick add ---------- */
const DICT = [
  [/\b(almusal|breakfast|agahan|tapsilog|silog)\b/, 'Food', 'Breakfast'], [/\b(lunch|tanghalian)\b/, 'Food', 'Lunch'], [/\b(dinner|hapunan)\b/, 'Food', 'Dinner'],
  [/\b(merienda|snacks?|chips|siomai|kwek|turon|bread)\b/, 'Food', 'Snacks'], [/\b(coffee|kape|starbucks|matcha|latte|cafe)\b/, 'Food', 'Cafe / Coffee'],
  [/\b(c2|milk ?tea|soda|coke|juice|water bottle|energy drink|monster|sola|pocari)\b/, 'Food', 'Drink'],
  [/\b(meralco|melarco\w*|electric\w*|kuryente)\b/, 'Bills', 'Electricity Bill'], [/\b(water bill|maynilad|manila water)\b/, 'Bills', 'Water Bill'], [/\b(wi-?fi|internet|pldt|converge)\b/, 'Bills', 'Wifi'],
  [/\b(load|data|globe|smart|dito)\b/, 'Bills', 'Data/Mobile Network'], [/\b(rent|upa|condo dues|(?:condo|apartment|rental|room|dorm|house) deposit)\b/, 'Bills', 'Rent / Apartment'],
  [/\b(grab ?food|foodpanda|jollibee|jabee|mcdo\w*|kfc|mang inasal|chowking|ribshack|samgyup\w*|ramen|pizza|burger)\b/, 'Food', null],
  [/\b(grab|indrive|angkas|joyride|taxi)\b/, 'Transport', 'Grab/Indrive'], [/\b(jeep\w*|tricycle|trike)\b/, 'Transport', 'Jeep'], [/\b(lrt|mrt|beep)\b/, 'Transport', 'LRT/MRT'], [/\b(bus)\b/, 'Transport', 'Bus Tickets'],
  [/\b(grocer\w*|puregold|sm market|palengke|alfamart|7-?11|7-?eleven)\b/, 'Groceries', 'Ingredients/Seasonings'],
  [/\b(laundry|labada)\b/, 'Personal Care', 'Laundry'], [/\b(haircut|gupit)\b/, 'Personal Care', 'Haircut'], [/\b(nails|massage)\b/, 'Personal Care', 'Nails/Massage'], [/\b(gym)\b/, 'Personal Care', 'Gym'], [/\b(dentist|dental)\b/, 'Medical', 'Dental'],
  [/\b(gamot|medicine|meds|biogesic|mercury drug|watsons)\b/, 'Medical', 'Medicines'], [/\b(checkup|doctor|clinic)\b/, 'Medical', 'Doctor Consultation'],
  [/\b(print\w*|photocopy|xerox)\b/, 'School', 'Printing'], [/\b(books?|textbook)\b/, 'School', 'Books'], [/\b(tuition)\b/, 'School', 'Fees'],
  [/\b(movie|cinema|concert|tickets?)\b/, 'Fun Stuff', 'Movies/Concerts'], [/\b(hsr|genshin|steam|game|battle ?pass|top ?up|welkin|gacha)\b/, 'Fun Stuff', 'Games'],
  [/\b(shopee|lazada|tiktok shop)\b/, 'Shopping', 'Online Orders'], [/\b(clothes|shirt|shoes|pants)\b/, 'Shopping', 'Clothes'],
  [/\b(netflix|spotify|youtube premium|disney)\b/, 'Subscriptions', 'Streaming'], [/\b(google one|icloud|claude|chatgpt)\b/, 'Subscriptions', 'Apps'],
  [/\b(gift|regalo)\b/, 'Miscellaneous', 'Gifts']
];
const STOP = new Set('the and for with from yung ang ng sa na ko ako para just some again also more that this fuck fucking shit ass really good'.split(' '));
const words = t => (t || '').toLowerCase().match(/[a-z0-9ñ]{3,}/g) || [];
C.guess = (s, note, hour) => { const g = C.follow(s, rawGuess(s, note, hour)); return C.hidden(s, g.cat, g.sub) ? { cat: 'Miscellaneous', sub: 'Miscellaneous', unsure: true } : g; };
const rawGuess = (s, note, hour) => {
  const t = ' ' + (note || '').toLowerCase() + ' ';
  const meal = hour < 10 ? 'Breakfast' : hour < 15 ? 'Lunch' : hour < 18 ? 'Snacks' : 'Dinner';
  /* Something named the same way before wins: people repeat themselves. */
  const mine = words(note).filter(w => !STOP.has(w)), score = {};
  if (mine.length) {
    const txs = C.list(s, 'tx').filter(x => x.t === 'out' && x.cat);
    for (const w of mine) {
      const hits = {}; let n = 0;
      for (const x of txs) if (words(x.note).includes(w)) { const key = x.cat + '\n' + (x.sub || ''); hits[key] = (hits[key] || 0) + (x.hist ? 1 : 2); n += x.hist ? 1 : 2; }
      for (const key in hits) score[key] = (score[key] || 0) + hits[key] / n * Math.min(n, 4);
    }
  }
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  for (const [re, cat, sub] of DICT) if (re.test(t)) return { cat, sub: sub || meal };
  if (best && best[1] >= 1) { const [cat, sub] = best[0].split('\n'); return { cat, sub }; }
  return { cat: 'Miscellaneous', sub: 'Miscellaneous', unsure: true };
};
const MONTH = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?', MD = new RegExp('\\b(' + MONTH + ')\\.? (\\d{1,2})\\b', 'i'), DM = new RegExp('\\b(\\d{1,2}) (' + MONTH + ')\\b', 'i'); /* whole names only, so 2 marlboro isn't March 2 */
const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const WDAYS = ['sunday|sun|linggo', 'monday|mon|lunes', 'tuesday|tue|tues|martes', 'wednesday|wed|miyerkules', 'thursday|thu|thurs|huwebes', 'friday|fri|biyernes', 'saturday|sat|sabado'], LAST = new RegExp('\\b(?:last|noong|nung) (' + WDAYS.join('|') + ')\\b', 'i');
C.findDate = (t, today) => {
  let m;
  if ((m = t.match(/\b(yesterday|kahapon|kagabi|last night)\b/i))) return { date: C.addDays(today, -1), cut: m[0] };
  if ((m = t.match(/\b(today|ngayon)\b/i))) return { date: today, cut: m[0] };
  if ((m = t.match(/\b(\d{1,2}|a|an|one|two|three) days? ago\b/i))) return { date: C.addDays(today, -({ a: 1, an: 1, one: 1, two: 2, three: 3 }[m[1].toLowerCase()] || +m[1])), cut: m[0] };
  /* "last friday" is the latest one before today. Only a day's name could be anything, like friday night drinks. */
  if ((m = t.match(LAST))) { const i = WDAYS.findIndex(d => d.split('|').includes(m[1].toLowerCase())); return { date: C.addDays(today, -((C.day(today).getDay() - i + 6) % 7 + 1)), cut: m[0] }; }
  if ((m = t.match(MD)) || (m = t.match(DM))) {
    const a = isNaN(m[1]) ? [m[1], m[2]] : [m[2], m[1]], y = +today.slice(0, 4), mo = MON.indexOf(a[0].slice(0, 3).toLowerCase()) + 1, d = +a[1];
    if (d < 1 || d > new Date(y, mo, 0).getDate()) return { date: today };
    let v = y + '-' + pad(mo) + '-' + pad(d); if (v > today) v = (y - 1) + v.slice(4); return realDay(v) ? { date: v, cut: m[0] } : { date: today };
  }
  /* 12/25. Things like 1/2 chicken and 24/7 are not dates. */
  if ((m = t.match(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/)) && !/^(1\/[2348]|2\/3|3\/4)$/.test(m[0])) { const v = today.slice(0, 4) + '-' + pad(+m[1]) + '-' + pad(+m[2]), w = v > today ? (today.slice(0, 4) - 1) + v.slice(4) : v; if (realDay(w)) return { date: w, cut: m[0] }; }
  return { date: today };
};
const PAID_ON = /\b(condo|rent|upa|apartment|room|kwarto|dorm|boarding|bedspace|house|bahay|unit|hotel|resort|airbnb|booking|reservation|venue|security|down|lease)\b/;
const OWN = new RegExp('\\b(' + [...new Set([].concat(...Object.values(C.PLACES)).map(p => p.toLowerCase().replace(/[.]/g, '\\.')))].join('|') + '|transfer|deposit|move|cash|money|pera|my|to|in|into|sa|from|the|bank|atm|account|savings?|ipon|7-?eleven|7-?11|wallet|e-?wallet|ko|ng|na|and|for|on|of|today|please|funds?)\\b', 'g');
C.parse = (text, s, today, hour, lastWallet) => {
  let t = ' ' + text.replace(/\s+/g, ' ').trim() + ' '; if (!t.trim()) return null;
  let cashIn = false; t = t.replace(/\bcash ?-?in\b/i, () => { cashIn = true; return ' '; });
  const dt = C.findDate(t, today); if (dt.cut) t = t.replace(dt.cut, ' ');
  t = t.replace(/(\p{Extended_Pictographic}\uFE0F?)(?=[₱\d])/gu, '$1 ').replace(/(\d)(?=\p{Extended_Pictographic})/gu, '$1 ');
  /* The amount: a number with a peso sign, or else the biggest one ("24 chicken 483" is 483). */
  const find = () => {
    const re = /(^|[\s(])([+₱]|php ?|p)?\s?(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(k)?(\s?(?:php|pesos?))?[!?.,;:)]*(?=\s|$)/gi, l = []; let m;
    while ((m = re.exec(t))) { l.push({ raw: m[0], sign: m[6] || (m[2] && m[2] !== '+'), long: !m[2] && !m[6] && /^(\d{7,}|0\d{3,})$/.test(m[3]), c: Math.round(Number(m[3].replace(/,/g, '') + (m[4] || '')) * (m[5] ? 1000 : 1) * 100) }); re.lastIndex = m.index + m[0].length; }
    /* Phone and order numbers aren't the amount when there's a normal number too. */
    return l.some(n => !n.long) ? l.filter(n => !n.long) : l;
  };
  let nums = find();
  /* "150lunch" and "lunch150", but only when there's no other number, so 7eleven and 100plus stay names. */
  if (!nums.length) { t = t.replace(/(^|\s)(₱?\d{2,}(?:\.\d{1,2})?)(?=[a-zñ]{3,}(?:\s|$))/i, '$1$2 ').replace(/(\s[a-zñ]{3,})(?=₱?\d{2,}(?:\.\d{1,2})?[!?.,]*(?:\s|$))/i, '$1 '); nums = find(); }
  const pick = nums.filter(n => n.sign)[0] || nums.slice().sort((a, b) => b.c - a.c)[0];
  if (!pick || !pick.c || pick.c > 1e11) return { missing: 'amount' };
  const plus = /^\s*\+/.test(t); t = t.replace(pick.raw, ' ').replace(/^\s*\+/, ' ');
  /* Wallets, in the order they're written. */
  const ws = C.list(s, 'wallet'), found = [];
  for (const w of ws.slice().sort((a, b) => b.name.length - a.name.length)) {
    const pat = w.name.toLowerCase().replace(/[^a-z0-9ñ]/g, '').split('').join('[- ]?'); if (!pat) continue;
    const r = new RegExp('(^|[^a-z0-9-])(' + pat + ')(?![a-z0-9])', 'i'), x = t.match(r);
    if (x) { found.push({ w, at: x.index }); t = t.replace(r, (q, a, b) => a + '\u0001'.repeat(b.length)); }
  }
  found.sort((a, b) => a.at - b.at);
  const low = t.toLowerCase(), between = found.length > 1 ? low.slice(found[0].at, found[1].at) : '';
  const clean = x => x.replace(/\u0001+/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.:–-]+|[\s,:–-]+$/g, '').replace(/\s(via|using|with|sa|from|to|on|in|thru)$/i, '').replace(/^(for|sa|via|using|from)\s/i, '').trim();
  const byName = n => ws.find(w => w.name.toLowerCase().replace(/[^a-z]/g, '') === n), def = byName('cash') || ws[0], w1 = found[0] && found[0].w;
  const base = { date: dt.date, amt: pick.c, w: (w1 || s[lastWallet] && !s[lastWallet].del && s[lastWallet] || def || {}).id };
  /* "deposit 500" and "transfer 500 to maya" move your own money. "condo deposit 5000" pays for something, and so does "transfer fee 15".
     For a deposit, what it's for comes first, or it's a thing people pay a deposit on. "deposit 500 gcash mall" is only where it was done. */
  const verb = /\b(transfer|withdr[ae]w|deposit|move)\b/.exec(low), rest = x => x.replace(/\u0001+/g, ' ').replace(OWN, ' ').replace(/[^a-z0-9ñ]/g, ''), about = verb && rest(verb[1] === 'deposit' && !PAID_ON.test(low) ? low.slice(0, verb.index) : low), paysFor = verb && !/^withdr/.test(verb[1]) && found.length < 2 && about && !/\b(to|into|sa)\s*\u0001/.test(low);
  const isMove = cashIn || (verb && !paysFor) || (found.length > 1 && /\b(to|papunta)\b|->/.test(between));
  if (isMove && ws.length > 1) {
    let a = found[0] && found[0].w, b = found[1] && found[1].w;
    if (/withdr/.test(low)) { a = [a, b].find(x => x && x !== def) || ws.find(x => x !== def); b = def; }
    else if ((cashIn || /deposit/.test(low)) && a && !b) { /* "deposit 500 cash" takes the cash somewhere */ if (a === def && !/\bto\s*\u0001/.test(low)) b = ws.find(x => x !== a); else { b = a; a = def === b ? ws.find(x => x !== b) : def; } }
    else if (a && !b) { if (/\bto\s*\u0001/.test(low)) { b = a; a = ws.find(x => x !== b); } else b = ws.find(x => x !== a); }
    else if (!a) { a = ws.find(x => x !== def); b = def; if (cashIn || /deposit/.test(low)) [a, b] = [b, a]; }
    /* "to maya from gcash" says it backwards. */ else if (/\u0001[^\u0001]*\bfrom\s*\u0001/.test(low)) [a, b] = [b, a];
    if (a && b && a !== b) return { k: 'tx', t: 'move', date: dt.date, amt: pick.c, w: a.id, w2: b.id, note: '' };
  }
  let dm;
  /* "utang ni ana" is what Ana owes. "utang ko kay ana" is the other way. */
  if ((dm = low.match(/\b(?:(?:may )?utang (?:(?:sakin|sa akin|sa ?'?kin) )?|umutang |inutang )(?:sakin |sa akin )?(?:ni|si) /))) return { k: 'debt', dir: 'owed', ...base, ...who(clean(cutWord(t, dm))) };
  if ((dm = low.match(/\b(lent|pinautang|pautang|pahiram|pinahiram)\b/)) || (dm = low.match(/\bowes( me)?\b/))) return { k: 'debt', dir: 'owed', ...base, ...who(clean(cutWord(t, dm))) };
  if ((dm = low.match(/\b(i owe|owe|umutang( ako)?( kay)?|inutang( ko)?( kay)?|utang( ko)?( kay)?|borrowed|humiram|hiram)\b/))) return { k: 'debt', dir: 'owe', ...base, ...who(clean(cutWord(t, dm))) };
  const note = clean(t);
  if (plus || /\b(allowance|baon|salary|sahod|sweldo|suweldo|received|refund|reimburse\w*|bigay|cashback)\b/.test(low) || /\bfrom (mom|dad|mama|papa|mommy|daddy|ate|kuya|lola|lolo|tita|tito)\b/.test(low))
    return { k: 'tx', t: 'in', ...base, note, allowance: /\b(allowance|baon)\b/.test(low) || undefined };
  const g = C.guess(s, note, hour);
  return { k: 'tx', t: 'out', ...base, cat: g.cat, sub: g.sub, note, unsure: g.unsure };
};
const cutWord = (t, m) => t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length);
const who = r => { const p = r.replace(/^(to|kay|from|si|me|ko)\s/i, '').split(' '); const n = p.shift() || ''; return { who: n ? n[0].toUpperCase() + n.slice(1) : '', note: p.join(' ').replace(/^(for|sa)\s/i, '') }; };

/* ---------- spreadsheet in and out ---------- */
/* Text from a file, whatever saved it: Excel uses older formats that turn ñ and ₱ into junk when read the usual way. */
C.decode = b => {
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xFE && b[1] === 0xFF) return new TextDecoder('utf-16be').decode(b);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1252').decode(b); }
};
C.csvRows = (t, sep) => {
  sep = sep || ','; const rows = []; let row = [], cell = '', q = false; t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell.trim()) { q = true; cell = ''; } else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); } return rows;
};
C.hash = t => { let a = 0x811c9dc5, b = 0x1234567; for (const ch of t) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; } return a.toString(36) + b.toString(36); };
/* flip: this file writes the day before the month. */
const anyDate = (v, flip) => {
  v = (v || '').trim().replace(/^[a-z]{3,9}\.?,\s*/i, '').replace(/[ T,]+\d{1,2}:\d{2}(:\d{2})?(\.\d+)?\s*([ap]\.?m\.?)?\s*(z|[+-]\d\d:?\d\d)?$/i, ''); let m;
  const mk = (y, mo, d) => { if (y < 100) y += 2000; return y >= 1900 && mo >= 1 && mo <= 12 && d >= 1 && d <= new Date(y, mo, 0).getDate() ? y + '-' + pad(mo) + '-' + pad(d) : null; }, mon = t => MON.indexOf(t.slice(0, 3).toLowerCase()) + 1;
  if ((m = v.match(/^(\d{4})[-\/.](\d\d?)[-\/.](\d\d?)$/))) return mk(+m[1], +m[2], +m[3]);
  if ((m = v.match(/^(\d\d?)[ -]([a-z]{3,9})\.?[ ,-]+(\d{4}|\d\d)$/i))) return mk(+m[3], mon(m[2]), +m[1]);
  if ((m = v.match(/^([a-z]{3,9})\.?[ -](\d\d?),?[ -](\d{4}|\d\d)$/i))) return mk(+m[3], mon(m[1]), +m[2]);
  if ((m = v.match(/^(\d\d?)[-\/.](\d\d?)[-\/.](\d{4}|\d\d)$/))) return flip ? mk(+m[3], +m[2], +m[1]) : mk(+m[3], +m[1], +m[2]);
  return null;
};
/* 25/12/2026 can only be day first, 12/25/2026 only month first. One of those settles the whole file. */
const dayFirst = list => { let d = 0, m = 0; for (const v of list) { const q = /^\s*(\d\d?)[-\/.](\d\d?)[-\/.](\d{4}|\d\d)\b/.exec(v || ''); if (!q) continue; if (+q[1] > 12 && +q[2] <= 12) d++; if (+q[2] > 12 && +q[1] <= 12) m++; } return d > m; };
const anyAmount = (v, euro) => { v = v.replace(/^\s*(php|₱|p(?=\s*[\d.]))\s*|\s*(php|pesos?)\s*$/gi, ''); if (euro) v = v.replace(/\./g, '').replace(',', '.'); const n = /^[\s₱]*-?[\d,\s₱]*\.?\d*\s*$/.test(v) ? C.toCents(v || 'x') : NaN; return Math.abs(n) <= 1e13 ? n : NaN; };
const walletKey = n => (n || '').toLowerCase().replace(/[^a-z0-9]/g, ''), sameWallet = n => walletKey(n) || (n || '').trim().toLowerCase();
const KIND = { expense: 'out', income: 'in', transfer: 'move', 'balance fix': 'adj' };
/* Reads the Daily Expenses or Income tab, or the app's own CSV. The same row always gets the same id, so importing twice adds nothing. */
C.fromCsv = (text, s, now) => {
  if (/^PK\u0003\u0004/.test(text)) return { error: 'That\'s an Excel file. Open it in Excel or Google Sheets, save the tab as CSV, then bring that in.' };
  const isHead = r => r.some(c => /^\s*date\s*$/i.test(c)) && r.some(c => /^\s*amount/i.test(c)); let rows, hi = -1, sep;
  for (sep of [',', ';', '\t']) { rows = C.csvRows(text, sep); hi = rows.findIndex(isHead); if (hi >= 0) break; }
  if (hi < 0) return { error: 'This file has no Date and Amount columns. Export the Daily Expenses or Income tab as CSV.' };
  const head = rows[hi].map(c => c.trim().toLowerCase()), col = re => head.findIndex(h => re.test(h));
  const at = { date: col(/^date$/), amt: col(/^amount/), cat: col(/^category/), sub: col(/^(expense name|subcategory)/), ty: col(/^(type|counts as)$/), acc: col(/^(account|paid with|wallet)$/), src: col(/^income source|^source/), note: col(/^(notes?|what it was|description|details?)$/), kind: col(/^kind$/), to: col(/^to account$/), fee: col(/^fee$/), old: col(/^from old records$/), id: col(/^id$/) };
  const own = at.kind >= 0 && at.to >= 0, income = !own && at.src >= 0 && at.cat < 0, recs = [], seen = {}, wallets = Object.create(null), body = rows.slice(hi + 1), flip = dayFirst(body.map(r => r[at.date])), euro = sep === ';' && !body.some(r => /\.\d{1,2}\s*$/.test(r[at.amt] || '')) && body.some(r => /,\d{1,2}\s*$/.test(r[at.amt] || '')); let bad = 0, had = 0;
  for (const w of C.list(s, 'wallet')) wallets[sameWallet(w.name)] = w.id;
  const wallet = name => { const k = sameWallet(name); if (!k) return undefined; if (!wallets[k]) { let id = /^[a-z0-9]{1,40}$/.test(k) ? 'w_' + k : 'w_' + C.hash(k); while (s[id]) id = 'w_' + C.hash(id + k); wallets[k] = id; recs.push({ id, u: now, k: 'wallet', name: name.slice(0, 60), o: 9 }); } return wallets[k]; };
  /* The app's own rows are matched to what's already here: by ID, or by what they say in files from before there was one. */
  const left = {}, says = x => [x.t, x.date, x.amt, (x.note || '').replace(/\s+/g, ' ').trim().toLowerCase()].join('|'), extra = own ? head.map((h, i) => i).filter(i => rows[hi][i].trim() && !Object.values(at).includes(i)) : []; if (own) for (const x of C.list(s, 'tx')) { const k = says(x); left[k] = (left[k] || 0) + 1; }
  for (const r of body) {
    const g = i => i >= 0 ? (r[i] || '').replace(/\s+/g, ' ').trim() : '', raw = g(at.amt), amt = raw ? anyAmount(raw, euro) : NaN, date = anyDate(g(at.date), flip);
    if (own) {
      /* Takes off the quote that saving put in front. */ const plain = v => v.replace(/^'(?=[=+\-@])/, ''), t = KIND[g(at.kind).toLowerCase()], id = g(at.id), note = plain(g(at.note)); if (!raw && !g(at.date)) continue; if (!t || !date || isNaN(amt) || (t !== 'adj' && !(amt > 0))) { bad++; continue; }
      if (id && /^[\w-]{1,64}$/.test(id) ? s[id] : left[says({ t, date, amt, note })]-- > 0) { had++; continue; }
      const key = [t, date, amt, note.toLowerCase(), walletKey(g(at.acc))].join('|'), n = seen[key] = (seen[key] || 0) + 1, x = { id: /^[\w-]{1,64}$/.test(id) ? id : 'own_' + C.hash(key + '|' + n), u: 1, c: now + recs.length, k: 'tx', t, date, amt, note, w: wallet(g(at.acc)) };
      /* A CSV holds less than a backup or another device does, so its time is the oldest there is and theirs always wins. */
      /* Older files don't say which rows were from before the app, so those stay out of the wallets, and balance fixes can't be used. */
      if (at.old < 0) { if (t === 'adj') { bad++; continue; } x.hist = 1; } else if (g(at.old)) x.hist = 1;
      if (t === 'move') { x.w2 = wallet(g(at.to)); const f = g(at.fee) ? anyAmount(g(at.fee)) : 0; if (f > 0) x.fee = f; } if (t === 'out') { x.cat = plain(g(at.cat)) || 'Miscellaneous'; x.sub = plain(g(at.sub)); if (g(at.ty)) x.ty = g(at.ty); } if (t === 'in' && g(at.sub)) x.src = plain(g(at.sub));
      for (const i of extra) if (g(i)) x.f = { ...x.f, [plain(rows[hi][i].trim())]: plain(g(i)) }; recs.push(x); continue;
    }
    if (!amt) { if (g(at.date) && isNaN(amt) && raw) bad++; continue; }
    if (!date || !(amt > 0)) { bad++; continue; }
    const acc = g(at.acc), w = wallet(acc);
    const note = g(at.note), key = [income ? 'i' : 'o', date, amt, note.toLowerCase(), walletKey(acc)].join('|'), n = seen[key] = (seen[key] || 0) + 1;
    const x = { id: 'imp_' + C.hash(key + '|' + n), u: now, k: 'tx', t: income ? 'in' : 'out', date, amt, note, hist: 1 };
    if (income) x.src = g(at.src); else { x.cat = g(at.cat) || 'Miscellaneous'; x.sub = g(at.sub); x.ty = g(at.ty) || 'Variable'; if (w) x.w = w; }
    recs.push(income ? x : C.follow(s, C.tidy(x)));
  }
  const fresh = recs.filter(r => !s[r.id]), day = x => x.t + '|' + x.date + '|' + x.amt, logged = {}; for (const x of C.list(s, 'tx')) if (!/^(imp|own)_/.test(x.id)) logged[day(x)] = (logged[day(x)] || 0) + 1;
  /* Possible doubles: the same day and amount was already typed into the app. */
  const twins = own ? 0 : fresh.filter(x => x.k === 'tx' && logged[day(x)]-- > 0).length;
  return { twins, recs: fresh, added: fresh.filter(r => r.k === 'tx').length, same: had + recs.length - fresh.length, bad, income };
};
/* Everything as sheets: names on top, real dates and numbers under them. The ID lets a fixed row find its way back. */
C.sheets = (s, today) => {
  const name = id => s[id] && s[id].name || '', P = c => c == null ? '' : c / 100, D = d => d ? { d } : '', keys = Object.keys(C.details(s)), tx = C.list(s, 'tx').sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0), back = C.paidBack(s), of = t => tx.filter(x => t.includes(x.t)), EVERY = { month: 'Every month', week: 'Every week', year: 'Every year', once: 'Just once' };
  return [
    { name: 'Expenses', cols: [['Date', 12], ['Category', 16], ['Subcategory', 22], ['Amount', 13, 1], ['What it was', 30], ['Paid with', 14], ['Counts as', 12], ['Paid back by', 14], ['Got back', 12, 1], ['Pot', 14], ['Outside allowance', 18], ['From old records', 17], ...keys.map(k => [k, 16]), ['ID', 20]], rows: of(['out']).map(x => [D(x.date), x.cat || '', x.sub || '', P(x.amt), x.note || '', name(x.w), C.kindOf(x, s), x.cov ? x.cov.who : '', x.cov ? P(back[x.id] || 0) : '', name(x.pot), x.nb ? 'Yes' : '', x.hist ? 'Yes' : '', ...keys.map(k => has(x.f, k) || ''), x.id]) },
    { name: 'Money in', cols: [['Date', 12], ['Amount', 13, 1], ['From', 34], ['Goes into', 14], ['Pays back', 40], ['Pot', 14], ['From old records', 17], ['ID', 20]], rows: of(['in']).map(x => [D(x.date), P(x.amt), x.note || x.sub || '', name(x.w), Object.keys(x.alloc || {}).map(i => s[i] ? s[i].note || s[i].sub || s[i].cat : '').filter(Boolean).join(', '), name(x.pot), x.hist ? 'Yes' : '', x.id]) },
    { name: 'Transfers and fixes', cols: [['Date', 12], ['Kind', 14], ['Amount', 13, 1], ['From', 14], ['To', 14], ['Fee', 10, 1], ['Note', 34], ['ID', 20]], rows: of(['move', 'adj']).map(x => [D(x.date), x.t === 'move' ? 'Transfer' : 'Balance fix', P(x.amt), name(x.w), name(x.w2), P(x.fee), x.note || '', x.id]) },
    { name: 'By month', cols: [['Month', 12], ['Money in', 14, 1], ['Fixed', 13, 1], ['Variable', 13, 1], ['Investments', 13, 1], ['Total spent', 14, 1], ['Net', 14, 1]], rows: C.months(s).map(ym => { const r = C.recap(s, ym), t = k => P(r.types[k] || 0); return [ym, P(r.in), t('Fixed'), t('Variable'), t('Investment'), P(r.out), P(r.in - r.out)]; }) },
    { name: 'Wallets', cols: [['Wallet', 20], ['Has now', 14, 1], ['Interest a year (%)', 18], ['ID', 20]], rows: C.wallets(s, today).map(w => [w.name, P(w.bal), w.rate || '', w.id]) },
    { name: 'Bills', cols: [['Bill', 20], ['Amount', 13, 1], ['Next due', 12], ['How often', 14], ['Paid with', 14], ['Logs itself', 12], ['Pot', 14], ['ID', 20]], rows: C.bills(s).map(b => [b.name, b.amt ? P(b.amt) : '', D(b.next), EVERY[b.every] || '', name(b.w), b.auto ? 'Yes' : '', name(b.pot), b.id]) },
    { name: 'Utang', cols: [['Who', 18], ['Direction', 14], ['Amount', 13, 1], ['Still left', 13, 1], ['What for', 30], ['Date', 12], ['ID', 20]], rows: C.debts(s).map(x => [x.who, x.dir === 'owed' ? 'Owes me' : 'I owe', P(x.amt), P(x.left), x.note || '', D(x.date), x.id]) },
  ];
};
/* A small Excel file writer: plain XML parts in a zip that isn't squeezed. */
C.xlsx = sheets => {
  const X = v => String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').slice(0, 32767) /* the most one Excel cell takes */.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'), col = n => { let r = ''; for (n++; n; n = Math.floor((n - 1) / 26)) r = String.fromCharCode(65 + (n - 1) % 26) + r; return r; }, H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/', M = NS + 'spreadsheetml/2006/main', R = NS + 'officeDocument/2006/relationships';
  const cell = (v, r, c, money) => { const at = ' r="' + col(c) + r + '"'; return v === '' || v == null ? '' : typeof v === 'number' ? '<c' + at + (money ? ' s="2"' : '') + '><v>' + v + '</v></c>' : v.d ? '<c' + at + ' s="3"><v>' + C.diff('1899-12-30', v.d) + '</v></c>' : '<c' + at + ' t="inlineStr"' + (r === 1 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + X(v) + '</t></is></c>'; };
  const sheet = q => { const last = col(q.cols.length - 1); return H + '<worksheet xmlns="' + M + '"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + q.cols.map((c, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + c[1] + '" customWidth="1"/>').join('') + '</cols><sheetData>' + [q.cols.map(c => c[0]), ...q.rows].map((r, i) => '<row r="' + (i + 1) + '">' + r.map((v, c) => cell(v, i + 1, c, q.cols[c][2])).join('') + '</row>').join('') + '</sheetData><autoFilter ref="A1:' + last + (q.rows.length + 1) + '"/></worksheet>'; };
  const files = [['[Content_Types].xml', H + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((q, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', H + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', H + '<workbook xmlns="' + M + '" xmlns:r="' + R + '"><sheets>' + sheets.map((q, i) => '<sheet name="' + X(q.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', H + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + sheets.map((q, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', H + '<styleSheet xmlns="' + M + '"><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF107C41"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
    ...sheets.map((q, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', sheet(q)])];
  const T = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), crc = b => { let c = 0xFFFFFFFF; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }, enc = new TextEncoder(), parts = [], dir = []; let at = 0, dirLen = 0;
  const head = (sig, l) => { const v = new DataView(new ArrayBuffer(l.reduce((n, x) => n + x[1], 4))); v.setUint32(0, sig, true); let p = 4; for (const [x, z] of l) { z === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += z; } return new Uint8Array(v.buffer); };
  for (const [n, t] of files) { const nb = enc.encode(n), b = enc.encode(t), c = crc(b), same = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [b.length, 4], [b.length, 4], [nb.length, 2], [0, 2]]; const l = head(0x04034b50, same), d = head(0x02014b50, [[20, 2], ...same, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]); parts.push(l, nb, b); dir.push(d, nb); at += l.length + nb.length + b.length; dirLen += d.length + nb.length; }
  const all = [...parts, ...dir, head(0x06054b50, [[0, 2], [0, 2], [files.length, 2], [files.length, 2], [dirLen, 4], [at, 4], [0, 2]])], out = new Uint8Array(all.reduce((n, b) => n + b.length, 0)); let p = 0; for (const b of all) { out.set(b, p); p += b.length; } return out;
};
C.toCsv = s => {
  /* A note starting with = + - @ would run as a formula in a spreadsheet, so it gets a quote in front. */
  const q = v => { v = String(v == null ? '' : v); if (/^[=+\-@\t]/.test(v) && isNaN(v)) v = "'" + v; return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const name = id => s[id] && s[id].name || '', rows = [['Date', 'Kind', 'Category', 'Expense Name', 'Type', 'Amount', 'Account', 'To account', 'Notes', 'Fee', 'From old records', 'ID', ...Object.keys(C.details(s))]], keys = Object.keys(C.details(s));
  for (const x of C.list(s, 'tx').sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    rows.push([x.date, { out: 'Expense', in: 'Income', move: 'Transfer', adj: 'Balance fix' }[x.t], x.cat || '', x.sub || x.src || '', x.t === 'out' ? x.ty || C.typeOf(x.cat, x.sub, s) : '', (x.amt / 100).toFixed(2), name(x.w), name(x.w2), x.note || '', x.fee ? (x.fee / 100).toFixed(2) : '', x.hist ? 'Yes' : '', x.id, ...keys.map(k => has(x.f, k) || '')]);
  return '\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n') + '\r\n';
};

/* ---------- backup ---------- */
C.backup = (s, today) => JSON.stringify({ app: 'trackmemanny', kind: 'backup', version: 1, made: today, recs: Object.values(s) });
/* Restoring only fills in what's missing or older, so an old backup can't undo newer work. */
C.restore = (text, s) => { let j; try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { return { error: 'This isn\'t a TrackMeManny backup.' }; } if (!j || j.app !== 'trackmemanny' || !Array.isArray(j.recs)) return { error: 'This isn\'t a TrackMeManny backup.' }; const ok = j.recs.filter(C.sane), use = ok.filter(r => C.newer(r, s[r.id])); return { made: realDay(j.made) ? j.made : '', recs: use, n: use.filter(r => r.k === 'tx' && !r.del).length, bad: j.recs.length - ok.length }; };

/* ---------- a small read-only summary for Castra ---------- */
C.hubFeed = (s, today, now) => {
  const f = C.safe(s, today), d = C.debts(s).filter(x => x.left > 0), sum = k => d.filter(x => x.dir === k).reduce((n, x) => n + x.left, 0);
  return { app: 'trackmemanny', version: 1, made: new Date(now).toISOString(), currency: 'PHP',
    safeToday: f ? f.today / 100 : null, budgetLeft: f ? f.left / 100 : null, budgetEnds: f ? f.budget.to : null,
    bills: C.bills(s).filter(b => b.next <= C.addDays(today, 30)).map(b => ({ id: b.id, title: b.name, due: b.next, amount: b.amt ? b.amt / 100 : null })),
    owedToMe: sum('owed') / 100, iOwe: sum('owe') / 100 };
};
for (const n of ['trash', 'wallets', 'paidBack', 'covered', 'debts', 'goals', 'pots', 'cats', 'details', 'notePicks', 'ranked', 'safe', 'recap', 'months', 'year', 'billMonth', 'missing', 'spentMine', 'lastCount', 'budgetNow']) C[n] = memo(n, C[n]);
root.Core = C; if (typeof module !== 'undefined') module.exports = C;
})(typeof globalThis !== 'undefined' ? globalThis : this);
