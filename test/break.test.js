/* Bugs found by trying to break the app. Made-up data only. Run: node test/break.test.js */
'use strict';
const C = require(process.env.CORE || '../app/core.js'); let ok = 0, bad = 0;
const t = (name, got, want) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) ok++; else { bad++; console.log('FAIL', name, '\n   got ', g, '\n   want', w); } };
const W = () => { const s = {}; C.merge(s, C.starter()); return s; }, day = '2026-12-28', copy = o => JSON.parse(JSON.stringify(o));
const q = (text, now = day) => { const p = C.parse(text, W(), now, 12, 'w_cash'); return !p || p.missing ? 'nothing' : [p.k === 'debt' ? p.dir : p.t, p.amt / 100, p.note, p.date].join(' | '); };
const swap = (a, b) => { for (let i = 0; i < 2; i++) for (const [x, y] of [[a, b], [b, a]]) { const r = C.answer(y, { t: 'index', idx: C.index(x) }); C.merge(x, r.send); C.merge(y, r.need.map(id => x[id])); } };
const live = s => C.list(s, 'tx').filter(x => x.bill).map(x => x.amt);

/* ---- typing an expense the way people really do ---- */
for (const [text, want] of [
  ['180php coffee', 'out | 180 | coffee | ' + day], ['180 pesos coffee', 'out | 180 | coffee | ' + day], ['150lunch', 'out | 150 | lunch | ' + day], ['lunch150', 'out | 150 | lunch | ' + day],
  ['lunch 150!', 'out | 150 | lunch | ' + day], ['lunch: 150.', 'out | 150 | lunch | ' + day], ['lunch (150)', 'out | 150 | lunch | ' + day], ['grab 250 12/25', 'out | 250 | grab | 2026-12-25'],
  ['grab 09171234567 150', 'out | 150 | grab 09171234567 | ' + day], ['order 1234567890 250 shopee', 'out | 250 | order 1234567890 shopee | ' + day], ['sweldo 25000', 'in | 25000 | sweldo | ' + day],
  /* and what already worked has to keep working */
  ['150 lunch', 'out | 150 | lunch | ' + day], ['24 chicken 483', 'out | 483 | 24 chicken | ' + day], ['c2 25', 'out | 25 | c2 | ' + day], ['7eleven 85', 'out | 85 | 7eleven | ' + day], ['100plus 45', 'out | 45 | 100plus | ' + day],
  ['1/2 chicken 150', 'out | 150 | 1/2 chicken | ' + day], ['open 24/7 store 90', 'out | 90 | open 24/7 store | ' + day], ['1.5k shoes', 'out | 1500 | shoes | ' + day], ['1,250.50 groceries', 'out | 1250.5 | groceries | ' + day], ['lunch', 'nothing'], ['c2', 'nothing'], ['ps5', 'nothing']
]) t('typed: ' + text, q(text), want);
t('an emoji stuck to the number', q('\u{1F354}150').split(' | ').slice(0, 2), ['out', '150']);
t('a slash date that is not here yet means last year', q('grab 250 12/31').split(' | ')[3], '2025-12-31');
t('a slash date that does not exist is left alone', q('grab 250 2/31').split(' | ')[3], day);

/* ---- one bill, two devices ---- */
const bill = o => ({ id: 'l_wifi', u: 100, k: 'bill', name: 'Wifi', amt: 135000, next: '2026-12-27', every: 'month', day: 27, cat: 'Bills', sub: 'Wifi', w: 'w_cash', ...o });
const pay = (s, amt, date, u) => { const b = s.l_wifi; C.merge(s, copy([{ ...C.billTx(s, b, { amt, date }), id: C.payId ? C.payId(b) : 't_' + u, u, c: u }, { ...b, next: C.nextDue(b, b.next), u: u + 1 }])); };
{ const a = W(), b = W(); for (const s of [a, b]) C.merge(s, [bill()]); pay(a, 135000, day, 5000); pay(b, 135000, day, 9000); swap(a, b); t('paid on both while apart counts once', [live(a), live(b)], [[135000], [135000]]); t('and it is due next month', [a.l_wifi.next, b.l_wifi.next], ['2027-01-27', '2027-01-27']); }
{ const a = W(), b = W(); for (const s of [a, b]) C.merge(s, [bill({ auto: 1 })]); pay(a, 140000, '2026-12-25', 5000); C.merge(b, C.autoPay(b, day)); swap(a, b); t('paid early by hand while the other logged it by itself: once, and the typed amount stays', [live(a), live(b)], [[140000], [140000]]); }
{ const a = W(), b = W(); C.merge(a, [bill({ auto: 1, amt: 150000, u: 200 })]); C.merge(b, [bill({ auto: 1 })]); C.merge(a, C.autoPay(a, day)); C.merge(b, C.autoPay(b, day)); swap(a, b); t('the amount changed on one before both logged it: both end up the same, with the new amount', [live(a), live(b)], [[150000], [150000]]); }
{ const a = W(); C.merge(a, [bill({ auto: 1 })]); const old = copy(a.l_wifi), id = C.payId ? C.payId(old) : 'x'; pay(a, 135000, '2026-12-25', 5000); C.merge(a, [{ id, u: 6000, del: 1, undo: 1 }, { ...old, u: 6001 }]); C.merge(a, C.autoPay(a, day)); t('paid early, then Undo: it still logs itself on the day', live(a), [135000]); }
{ const a = W(); C.merge(a, [bill({ auto: 1 })]); C.merge(a, C.autoPay(a, day)); const x = C.list(a, 'tx')[0]; C.merge(a, [{ id: x.id, u: 9e11, del: 1 }]); C.merge(a, C.autoPay(a, day)); t('deleted on purpose stays deleted', live(a), []); }
console.log(ok + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
