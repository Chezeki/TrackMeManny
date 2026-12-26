const C = require('../app/core.js'), eq = (a, b, m) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('WRONG', m, '\n  got ', JSON.stringify(a), '\n  want', JSON.stringify(b)); } };
let r0, n = 0, bad = 0, T = '2026-12-22', id = 0;
const S = recs => { const s = {}; C.merge(s, C.starter()); C.merge(s, [{ id: 'w_bdo', u: 1, k: 'wallet', name: 'BDO', o: 3 }, ...recs]); return s; };
const tx = o => ({ id: 't' + ++id, u: 100, c: id, k: 'tx', t: 'out', date: T, amt: 0, cat: 'Food', w: 'w_cash', ...o });
const P = (t, h = 12, s = S([])) => C.parse(t, s, T, h), pick = (o, ...k) => k.map(x => o[x]);
// quick add
eq(pick(P('150 lunch gcash'), 't', 'amt', 'cat', 'sub', 'w', 'note'), ['out', 15000, 'Food', 'Lunch', 'w_gcash', 'lunch'], 'lunch');
eq(pick(P('24 chicken 483 g-cash yesterday'), 'amt', 'w', 'date', 'note'), [48300, 'w_gcash', '2026-12-21', '24 chicken'], '24 chicken');
eq(pick(P('₱60 2 c2 green'), 'amt', 'sub', 'note'), [6000, 'Drink', '2 c2 green'], 'c2');
eq(pick(P('1.5k meralco nov 30'), 'amt', 'cat', 'date'), [150000, 'Bills', '2026-11-30'], '1.5k');
eq(pick(P('2,672.91 electricity'), 'amt', 'sub'), [267291, 'Electricity Bill'], 'comma');
eq(pick(P('grab 180'), 'cat', 'sub'), ['Transport', 'Grab/Indrive'], 'grab');
eq(pick(P('jollibee 180', 20), 'cat', 'sub'), ['Food', 'Dinner'], 'meal by hour');
eq(pick(P('500 gcash to cash'), 't', 'w', 'w2'), ['move', 'w_gcash', 'w_cash'], 'move');
eq(pick(P('withdraw 1000 bdo'), 't', 'w', 'w2'), ['move', 'w_bdo', 'w_cash'], 'withdraw');
eq(pick(P('transfer 300 bdo to gcash'), 't', 'w', 'w2'), ['move', 'w_bdo', 'w_gcash'], 'transfer');
eq(pick(P('cash in 500 gcash'), 't', 'w', 'w2', 'amt'), ['move', 'w_cash', 'w_gcash', 50000], 'cash in');
eq(pick(P('+10000 allowance from mom gcash'), 't', 'amt', 'w', 'allowance'), ['in', 1000000, 'w_gcash', true], 'allowance');
eq(pick(P('2000 from dad'), 't', 'note'), ['in', 'dad'], 'dad');
eq(pick(P('lent ana 200 for lunch'), 'k', 'dir', 'who', 'note', 'amt'), ['debt', 'owed', 'Ana', 'lunch', 20000], 'lent');
eq(pick(P('ana owes me 95'), 'dir', 'who'), ['owed', 'Ana'], 'owes me');
eq(pick(P('utang ko kay ana 95 booth'), 'dir', 'who', 'note'), ['owe', 'Ana', 'booth'], 'utang ko');
eq(pick(P('owe ana 95'), 'dir', 'who'), ['owe', 'Ana'], 'owe');
eq(C.tidy({ cat: 'Food', sub: 'Restaurant - Lunch', tags: ['a'] }), { cat: 'Food', sub: 'Lunch', f: { Note: 'a' } }, 'tidy'); eq([C.typeOf('Bills', 'Electricity Bill'), C.typeOf('Bills', 'Water Bill')], ['Variable', 'Variable'], 'meralco and water vary'); eq([C.typeOf('Bills', 'Wifi'), C.typeOf('Subscriptions'), C.typeOf('Investments')], ['Variable', 'Fixed', 'Investment'], 'type');
eq(P('lunch').missing, 'amount', 'no amount'); eq(P('   '), null, 'blank');
eq(pick(P('200 jan 32 thing'), 'date'), [T], 'bad date');
const old = S([tx({ note: 'Chooks to go', cat: 'Food', sub: 'Meal prep', hist: 1 }), tx({ note: 'chooks again', cat: 'Food', sub: 'Meal prep', hist: 1 })]);
eq(pick(P('350 chooks', 12, old), 'cat', 'sub'), ['Food', 'Meal prep'], 'learns');
eq(P('99 blorp').unsure, true, 'unsure');
// wallets
let s = S([tx({ t: 'adj', w: 'w_gcash', amt: 100000 }), tx({ w: 'w_gcash', amt: 15000 }), tx({ w: 'w_gcash', amt: 99900, date: '2026-12-20' }), tx({ w: 'w_gcash', amt: 77700, hist: 1 }), tx({ t: 'move', w: 'w_gcash', w2: 'w_cash', amt: 20000, fee: 1500 }), tx({ t: 'in', w: 'w_cash', amt: 5000 })]);
eq(C.balances(s, T), { w_cash: 25000, w_gcash: 63500, w_bdo: 0 }, 'balances; dated before the set amount is already inside it');
s = S([{ id: 'd1', u: 1, k: 'debt', dir: 'owed', who: 'Ana', amt: 20000, w: 'w_cash', date: T }, { id: 'p1', u: 1, k: 'pay', debt: 'd1', amt: 5000, w: 'w_gcash', date: T }]);
eq([C.balances(s, T).w_cash, C.balances(s, T).w_gcash, C.debts(s)[0].left], [-20000, 5000, 15000], 'utang');
// interest: 1,000,000 centavos at 3.65% = 100 a day before tax
const bank = (o, d = '2026-12-01') => S([{ id: 'w_x', u: 2, k: 'wallet', name: 'X', rate: 3.65, ...o }, tx({ t: 'adj', w: 'w_x', amt: 1000000, date: d })]);
const X = (s, t) => { const w = C.wallets(s, t).find(w => w.id === 'w_x'); return [w.bal, w.earned, w.pending]; };
eq(X(bank({ cred: 'month' }), '2026-12-11'), [1000000, 0, 1000], 'pending until month end');
eq(X(bank({ cred: 'month' }), '2027-01-01'), [1003100, 3100, 0], 'added at month end');
eq(X(bank({ cred: 'day' }), '2026-12-03'), [1000200, 200, 0], 'daily');
eq(X(bank({ cred: 'day', tax: 1 }), '2026-12-03'), [1000160, 160, 0], '20% tax');
eq(X(bank({ cred: 'day', since: '2026-12-02' }), '2026-12-03'), [1000100, 100, 0], 'since');
let y = bank({ cred: 'month' }, '2026-01-01'); eq(Math.abs(X(y, '2027-01-01')[0] - C.project(y.w_x, 1000000, 12)) < 5, true, 'a full year matches the projection');
eq(C.walletLine(bank({ cred: 'day' }), 'w_x', '2026-12-03').length, 3, 'line');
// budget
s = S([{ id: 'b', u: 1, k: 'budget', amt: 1000000, from: '2026-12-21', to: '2026-12-30' }, tx({ amt: 100000, date: '2026-12-21' }), tx({ amt: 20000 }), tx({ amt: 500000, nb: 1 }), { id: 'bl', u: 1, k: 'bill', name: 'Wifi', amt: 90000, next: '2026-12-25', every: 'month', day: 25 }]);
let f = C.safe(s, T); eq([f.left, f.days, f.perDay, f.today, f.bills], [790000, 9, 90000, 70000, 90000], 'safe today');
C.merge(s, [{ ...s.bl, u: 2, next: '2027-01-25' }, tx({ amt: 90000, bill: 'bl' })]); eq(C.safe(s, T).today, 70000, 'paying a set-aside bill does not change today');
eq(C.safe(s, '2027-01-05'), null, 'budget ended');
eq([19999, 20000, 100000, -5].map(C.note), [100, 200, 1000, 20], 'note color');
// bills
eq(C.nextDue({ every: 'month', day: 31 }, '2027-01-31'), '2027-02-28', 'short month'); eq(C.nextDue({ every: 'month', day: 31 }, '2027-02-28'), '2027-03-31', 'back to 31');
eq(C.nextDue({ every: 'week' }, '2026-12-28'), '2027-01-04', 'week'); eq(C.nextDue({ every: 'year', day: 29 }, '2028-02-29'), '2029-02-28', 'leap');
eq(C.reminders(S([{ id: 'q', u: 1, k: 'bill', name: 'Wifi', next: '2026-12-25', every: 'month' }]), +new Date(2026, 11, 22)).length, 2, 'reminders');
s = S([{ id: 'b', u: 1, k: 'budget', amt: 100000, cush: 20000, from: T, to: T }, tx({ amt: 5000, miss: 1, w: undefined })]); f = C.safe(s, T);
eq([f.left, f.cushion, f.missing], [80000, 15000, 5000], 'cushion soaks up missing money'); C.merge(s, [tx({ amt: 25000, miss: 1 })]); eq(C.safe(s, T).left, 70000, 'past the cushion it costs you');
s = S([{ id: 'a', u: 1, k: 'bill', name: 'Data', amt: 100, next: '2026-12-24', every: 'week', rem: 3 }, { id: 'z', u: 1, k: 'bill', name: 'Late', amt: 5, next: '2026-11-30', every: 'once' }, tx({ amt: 100, bill: 'a', date: '2026-12-17' })]); f = C.billMonth(s, '2026-12', T);
eq([f.due.map(x => x.date), f.paid.length, f.toPay, f.done], [['2026-11-30', '2026-12-24', '2026-12-31'], 1, 205, 100], 'bill month'); eq(C.billMonth(s, '2027-01', T).due.length, 4, 'next month');
// search
s = S([tx({ note: 'Pho was so good', amt: 85000, f: { With: 'Ana', Place: 'Pho Hoa', Mood: 'date' }, date: '2026-11-08' }), tx({ note: 'ana owes', amt: 5000 }), tx({ note: 'Meralco', cat: 'Bills', amt: 372346, w: 'w_gcash' }), tx({ t: 'adj', amt: 1, note: 'ana' })]);
{ const p = C.ranked(S(['Lunch', 'Lunch', 'Dinner'].map((sub, i) => ({ id: 'p' + i, u: 1, k: 'tx', t: 'out', amt: 1, date: '2026-12-01', cat: 'Food', sub }))), '2026-12-02').pairs; eq(p.slice(0, 2), [['Food', 'Lunch'], ['Food', 'Dinner']], 'usual picks, most used first'); }
const Q = q => C.search(s, q).length;
{ const n = S([['a', { With: 'Sam, Toby', Place: 'Taft, Manila' }], ['b', { With: 'Sam' }], ['c', {}]].map(([id, f]) => ({ id, u: 1, k: 'tx', t: 'out', amt: 100, date: '2026-12-01', cat: 'Food', f })));
  eq(C.notePicks(n), [['With', ['Sam', 'Toby']], ['Place', ['Taft, Manila']]], 'little notes to pick from'); eq([C.search(n, '', { f: { With: 'Sam' } }).length, C.search(n, '', { f: { With: 'Toby' } }).length, C.search(n, '', { f: { With: 'Sam', Place: 'Taft, Manila' } }).length, C.search(n, '', { f: {} }).length], [2, 1, 1, 3], 'filter by little notes'); }
eq(['ana', 'with:ana', 'mood:date', 'november pho', 'gcash', '3723.46', '3,723', '>800', '<100', 'place:"pho hoa"', 'zzz', ''].map(Q), [2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 3], 'search');
eq(C.details(s), { With: ['Ana'], Place: ['Pho Hoa'], Mood: ['date'] }, 'details');
s = S([tx({ cat: 'Bills', date: '2026-08-01' }), tx({ cat: 'Bills', date: '2026-08-02' }), tx({ cat: 'Travel', sub: 'Trips', date: '2026-12-20' }), tx({ cat: 'Food', sub: 'Dinner' }), tx({ cat: 'Food', sub: 'Snacks' }), tx({ cat: 'Food', sub: 'Dinner' })]); r0 = C.ranked(s, T);
eq([r0.top, r0.topSubs.Food, r0.topSubs.Travel[0], r0.cats.length], [['Food', 'Travel', 'Bills'], ['Dinner', 'Snacks'], 'Trips', Object.keys(C.CATS).length], 'most used first, recent counts more');
s.set_cats = { id: 'set_cats', u: 1, k: 'set', order: { '': ['Medical', 'Fun Stuff'], Food: ['Snacks'] } }; r0 = C.ranked(s, T); eq([r0.cats.slice(0, 3), r0.subs.Food.slice(0, 2), r0.top[0]], [['Medical', 'Fun Stuff', 'Food'], ['Snacks', 'Breakfast'], 'Food'], 'your own order');
eq([['Personal Care', 'Fun Stuff', 'WELKIN HSR'], ['Shopping', 'Fun Stuff', 'Hangout with ana'], ['Personal Care', 'Self Care (Haircut/Nails/Massage,Teeth)', 'Dental check'], ['Personal Care', 'Self Care (Laundry, Skin Care, Nic)', 'Laundry 7kg'], ['Personal Care', 'Self Care (Laundry, Skin Care, Nic)', 'stuff'], ['Health', 'Medicines', 'x']].map(([cat, sub, note]) => { const v = C.tidy({ cat, sub, note }); return v.cat + '>' + v.sub; }), ['Fun Stuff>Games', 'Fun Stuff>Hangouts', 'Medical>Dental', 'Personal Care>Laundry', 'Personal Care>Laundry/Skin Care/Nic', 'Medical>Medicines'], 'sheet sorted into the new ones');
s = S([tx({ cat: 'Bills', sub: 'Wifi', amt: 500 }), tx({ cat: 'Subscriptions', sub: 'Apps', amt: 70 }), tx({ cat: 'Food', amt: 30, ty: 'Investment' }), tx({ t: 'in', amt: 1000 }), C.catRec('Bills', 'Wifi', { ty: 'Fixed', u: 5 })]);
r0 = C.year(s, '2026'); eq([r0.rows.length, r0.rows[11], C.search(s, '', { ty: 'Fixed' }).length], [12, { ym: '2026-12', in: 1000, fixed: 570, variable: 0, invest: 30, out: 600, net: 400 }, 2], 'year table and your own type');
C.merge(s, C.recat(s, { cat: 'Bills', sub: '' }, { cat: 'Bayarin', sub: '' }).map(x => ({ ...x, u: 300 }))); eq(C.typeOf('Bayarin', 'Wifi', s), 'Fixed', 'type follows a rename');
eq(C.typeOf('', '', S([])), 'Variable', 'no category yet');
// money that isn't really yours
s = S([{ id: 'b', u: 1, k: 'budget', amt: 1000000, from: '2026-12-01', to: '2026-12-31' }, tx({ id: 'e1', amt: 386100, date: '2026-12-19', cov: { who: 'Mom' } }), tx({ id: 'e2', amt: 117600, date: '2026-12-21', cov: { who: 'Mom' } }), tx({ id: 'e3', amt: 55200, date: '2026-12-15', cov: { who: 'Mom' } }), tx({ id: 'e4', amt: 5000 }), tx({ id: 'e5', amt: 9100, cov: { who: 'Mom' }, date: '2026-12-02' })]);
eq([C.safe(s, T).spent, C.covered(s).reduce((n, x) => n + x.left, 0)], [5000, 568000], 'covered ones skip the allowance');
eq(C.exact(C.covered(s), 558900).sort(), ['e1', 'e2', 'e3'], 'finds the 3 that add up'); eq(C.exact(C.covered(s), 123), [], 'no match');
r0 = C.spread(C.covered(s).filter(x => ['e1', 'e2', 'e3'].includes(x.id)), 558900); eq([r0.alloc, r0.extra, r0.short], [{ e3: 55200, e1: 386100, e2: 117600 }, 0, 0], 'spread'); eq([C.spread([{ id: 'a', date: T, left: 100, amt: 100 }], 130).extra, C.spread([{ id: 'a', date: T, left: 100, amt: 100 }], 60).short], [30, 40], 'extra and short');
C.merge(s, [tx({ id: 'i1', t: 'in', amt: 558900, alloc: r0.alloc }), tx({ id: 'i2', t: 'in', amt: 8000, alloc: { e5: 8000 } })]); eq(C.covered(s).filter(x => x.left).map(x => [x.id, x.left]), [['e5', 1100]], 'only the short one waits');
C.merge(s, [{ ...s.e5, u: 500, cov: { who: 'Mom', shut: 1 } }]); eq([C.safe(s, T).spent, C.spentMine(s, '2026-12-01', '2026-12-31'), C.covered(s).filter(x => x.left).length], [6100, 6100, 0], 'you cover the rest'); C.merge(s, [{ id: 'i1', u: 900, del: 1 }]); eq(C.covered(s).filter(x => x.left).length, 3, 'deleting the money brings them back');
s = S([{ id: 'p', u: 1, k: 'pot', name: 'Wifi', each: 100000 }, tx({ t: 'in', pot: 'p', amt: 1500000 }), tx({ pot: 'p', amt: 100000 }), tx({ pot: 'p', amt: 100000 }), { id: 'r', u: 1, k: 'rel', pot: 'p', amt: 20000, date: T }, { id: 'b', u: 1, k: 'budget', amt: 500000, from: T, to: T }, { id: 'l', u: 1, k: 'bill', name: 'Wifi', amt: 100000, next: T, every: 'month', pot: 'p' }]);
r0 = C.pots(s)[0]; eq([r0.left, r0.months, C.safe(s, T).left, C.balances(s, T).w_cash], [1280000, 12, 500000, 1300000], 'pot'); eq([C.search(s, 'wifi pot').length, C.year(s, '2026').total.net], [3, 1300000], 'pot is searchable and stays in the totals');
// bills that log themselves
s = S([{ id: 'gl', u: 50, k: 'bill', name: 'Globe', amt: 10900, next: '2026-12-06', every: 'week', auto: 1, w: 'w_gcash', cat: 'Bills', sub: 'Data/Mobile Network' }, { id: 'me', u: 50, k: 'bill', name: 'Meralco', amt: 5, next: '2026-12-01', every: 'month' }]);
const s2 = JSON.parse(JSON.stringify(s)); C.merge(s, C.autoPay(s, T)); eq([C.list(s, 'tx').map(x => x.date), s.gl.next, C.autoPay(s, T).length, s.me.next], [['2026-12-06', '2026-12-13', '2026-12-20'], '2026-12-27', 0, '2026-12-01'], 'auto bills catch up, once');
{ const k = Object.keys(s).find(k => /^au_.*1213$/.test(k)); C.merge(s, [{ ...s[k], amt: 9900, u: 4e11 * 4 + 2e11 }]); s[k].u = 1.8e12; const d = Object.keys(s).find(k => /^au_.*1206$/.test(k)); s[d] = { id: d, u: 1.8e12, del: 1 }; C.merge(s2, C.autoPay(s2, T)); C.merge(s, Object.values(s2)); eq([C.list(s, 'tx').length, s[k].amt], [2, 9900], 'a late device does not undo an edit or a delete'); }
r0 = C.reminders(S([{ id: 'q', u: 1, k: 'bill', name: 'Globe', amt: 10900, next: '2026-12-27', every: 'week', auto: 1 }]), +new Date(2026, 11, 22)); eq([r0.length, r0[0].due, r0[0].title], [1, '2026-12-27', 'Globe logs itself today'], 'a bill that logs itself reminds once');
s = S([{ id: 'set_count', u: 1, k: 'set', day: 0 }, tx({ t: 'adj', amt: 1, date: '2026-12-10' })]); r0 = C.reminders(s, +new Date(2026, 11, 22, 12)); eq([r0.length, new Date(r0[0].at).getDate(), new Date(r0[0].at).getHours(), C.lastCount(s)], [2, 27, 19, '2026-12-10'], 'weekly count');
{ const t = C.backup(s, T), e = {}; r0 = C.restore(t, e); C.merge(e, r0.recs); eq([JSON.stringify(e) === JSON.stringify(s), C.restore(t, s).recs.length, !!C.restore('{}', s).error, !!C.restore('x', s).error], [true, 0, true, true], 'backup round trip'); }
eq(C.pots(S([{ id: 'p', u: 1, k: 'pot', name: 'W', start: 500 }, tx({ pot: 'p', amt: 100 })]))[0].left, 400, 'pot with money already in it');
// never more than what's really there
s = S([{ id: 'b', u: 1, k: 'budget', amt: 1200000, from: T, to: '2027-01-07' }, tx({ t: 'adj', w: 'w_gcash', amt: 1500000 }), { id: 'p', u: 1, k: 'pot', name: 'Wifi', start: 1000000 }, { id: 'g', u: 1, k: 'bill', name: 'Globe', amt: 10000, next: '2026-12-27', every: 'once' }]);
f = C.safe(s, T); eq([f.capped, f.left, f.plan], [true, 490000, 1190000], 'capped by real money'); C.merge(s, [tx({ w: 'w_gcash', amt: 30000 })]); r0 = C.safe(s, T); eq([r0.perDay, r0.left], [f.perDay, 460000], 'spending today lowers today, not the daily amount');
C.merge(s, [tx({ t: 'in', w: 'w_cash', amt: 5000000 })]); eq([C.safe(s, T).capped, C.safe(s, T).left], [false, 1160000], 'enough money: allowance decides'); s = S([{ id: 'b', u: 1, k: 'budget', amt: 500, from: T, to: T }]); eq(C.safe(s, T).capped, false, 'no cap before the first count');
// your own categories
s = S([tx({ id: 'q1', cat: 'Food', sub: 'Lunch', note: 'pho' }), tx({ id: 'q2', cat: 'Food', sub: 'Dinner' }), { id: 'bb', u: 1, k: 'bill', name: 'Baon', cat: 'Food', sub: 'Lunch' }]);
const up = (r, u) => C.merge(s, r.map(x => ({ ...x, u })));
up([C.catRec('Pets', ''), C.catRec('Pets', 'Treats')], 200); eq([C.cats(s).Pets, C.findCat(C.cats(s), 'treat')], [['Treats'], [{ cat: 'Pets', sub: 'Treats' }]], 'add and find');
up(C.recat(s, { cat: 'Food', sub: 'Lunch' }, { cat: 'Food', sub: 'Tanghalian' }), 201); eq([s.q1.sub, s.bb.sub, s.q2.sub, C.cats(s).Food.includes('Lunch'), C.guess(s, 'lunch', 12).sub], ['Tanghalian', 'Tanghalian', 'Dinner', false, 'Tanghalian'], 'rename one');
up(C.recat(s, { cat: 'Food', sub: '' }, { cat: 'Kain', sub: '' }), 202); eq([s.q1.cat, C.cats(s).Food, C.cats(s).Kain.includes('Tanghalian'), C.guess(s, 'lunch', 12)], ['Kain', undefined, true, { cat: 'Kain', sub: 'Tanghalian' }], 'rename category');
up(C.recat(s, { cat: 'Pets', sub: 'Treats' }, { cat: 'Shopping', sub: 'Treats' }), 203); eq([C.cats(s).Pets, C.cats(s).Shopping.includes('Treats')], [[], true], 'move');
up([C.catRec('Kain', 'Dinner', { hide: 1 })], 204); eq([C.cats(s).Kain.includes('Dinner'), C.cats(s, true).Kain.includes('Dinner'), C.guess(s, 'dinner', 19).unsure, s.q2.sub], [false, true, true, 'Dinner'], 'remove keeps old expenses');
up([C.catRec('Kain', 'Dinner')], 205); eq(C.cats(s).Kain.includes('Dinner'), true, 'bring back');
up(C.recat(s, { cat: 'Kain', sub: '' }, { cat: 'Food', sub: '' }), 206); eq([s.q1.cat, C.cats(s).Kain, C.guess(s, 'lunch', 12).cat], ['Food', undefined, 'Food'], 'rename back does not loop');
up(C.recat(s, { cat: 'Food', sub: '' }, { cat: 'FOOD', sub: '' }), 207); eq([s.q1.cat, Object.keys(C.cats(s)).filter(c => /food/i.test(c)), C.guess(s, 'lunch', 12).cat], ['FOOD', ['FOOD'], 'FOOD'], 'capitals only');
// sheet files
const csv = '"How to",,\r\nDate,Category,Expense Name,Type,Amount (In INR),Payment Mode,Account,Notes\n9 Sep 2026,Food,"Self, care",Variable,"1,091.00",Cash,G-Cash,"say ""hi"""\n9 Sep 2026,Food,X,Variable,50.00,Cash,Maya,a\n9 Sep 2026,Food,X,Variable,50.00,Cash,Maya,a\n,,,,0.00,,,\nnope,Food,X,,20,,,z\n';
s = S([]); let r = C.fromCsv(csv, s, 5); eq([r.added, r.bad, r.recs.find(x => x.amt === 109100).w], [3, 1, 'w_gcash'], 'csv in'); C.merge(s, r.recs);
eq([C.fromCsv(csv, s, 9).added, s.w_maya.name], [0, 'Maya'], 'csv twice'); eq(!!C.fromCsv('a,b\n1,2', s, 1).error, true, 'wrong file');
s = S([tx({ note: '=1+1,"x"', f: { With: 'Ana' } })]); eq(C.csvRows(C.toCsv(s))[1].filter((v, i) => i === 8 || i === 12), ["'=1+1,\"x\"", 'Ana'], 'csv out');
// sync: random edits on three devices always end up the same
let seed = 7; const rnd = k => (seed = (seed * 48271) % 2147483647) % k, dev = [S([]), S([]), S([])];
const sync = (a, b) => { const d = JSON.parse(JSON.stringify(C.answer(b, { t: 'index', idx: C.index(a) }))); C.merge(a, d.send); C.answer(b, { t: 'put', recs: [...d.need.map(i => a[i]), ...Object.values(a).filter(x => b[x.id] && b[x.id].u === x.u)] }); };
for (let i = 0; i < 3000; i++) { const q = dev[rnd(3)], k = 't' + rnd(60); C.merge(q, [rnd(5) ? tx({ id: k, u: 100 + rnd(400), amt: rnd(9999) }) : { id: k, u: 100 + rnd(400), del: 1 }]); if (!rnd(20)) sync(dev[rnd(3)], dev[0]); }
const flat = o => JSON.stringify(Object.keys(o).sort().map(k => o[k]));
for (const d of [1, 2, 1, 2]) sync(dev[d], dev[0]); eq([flat(dev[1]) === flat(dev[0]), flat(dev[2]) === flat(dev[0])], [true, true], 'devices agree');
eq(C.merge({}, [{ id: '<x>', u: 1, k: 'tx' }, { id: 'a', u: 1, k: 'evil' }, { id: 'a', u: 1, k: 'tx', t: 'out', amt: 1.5, date: T }, { id: 'a', u: 1, k: 'tx', t: 'out', amt: 1, date: T, note: { x: 1 } }, null]), 0, 'junk refused');
eq(Object.keys(C.hubFeed(S([]), T, 0)).length, 10, 'hub feed');
console.log(bad ? bad + ' of ' + n + ' WRONG' : n + ' checks passed'); process.exit(bad ? 1 : 0);
