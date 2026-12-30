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
/* ---- the bug hunt on 1.6.0 ---- */
const W3 = () => { const s = W(); C.merge(s, [{ id: 'w_maya', u: 1, k: 'wallet', name: 'Maya', o: 3 }]); return s; }, way = text => { const p = C.parse(text, W3(), day, 12, 'w_cash'); return p.t === 'move' ? p.w.slice(2) + ' to ' + p.w2.slice(2) : p.t; };
for (const [text, want] of [['cash in 500', 'cash to gcash'], ['deposit 500', 'cash to gcash'], ['transfer 500 to maya from gcash', 'gcash to maya'], ['transfer 500 to gcash from cash', 'cash to gcash'],
  ['cash in 500 maya', 'cash to maya'], ['withdraw 500', 'gcash to cash'], ['withdraw 500 maya', 'maya to cash'], ['transfer 500 gcash to maya', 'gcash to maya'], ['transfer 500 from gcash to maya', 'gcash to maya'], ['move 500 to gcash', 'cash to gcash']]) t('which way: ' + text, way(text), want);
for (const [text, want] of [['2 marlboro 340', 'out | 340 | 2 marlboro | ' + day], ['decaf 20', 'out | 20 | decaf | ' + day], ['25 decorations 500', 'out | 500 | 25 decorations | ' + day], ['mark 20 lunch 150', 'out | 150 | mark 20 lunch | ' + day],
  ['lunch 90 sept 5', 'out | 90 | lunch | 2026-09-05'], ['lunch 90 december 25', 'out | 90 | lunch | 2026-12-25'], ['lunch 90 5 mar', 'out | 90 | lunch | 2026-03-05'], ['lunch 90 mar. 5', 'out | 90 | lunch | 2026-03-05']]) t('a word that only starts like a month: ' + text, q(text), want);
t('February 29 before it comes never turns into a day that does not exist', C.parse('lunch 90 feb 29', W(), '2028-01-10', 12).date, '2028-01-10');
{ const s = W(); C.merge(s, [{ id: 't1', u: 5, k: 'tx', t: 'in', amt: 125000050, date: day, note: 'x', w: 'w_cash' }]); t('searching amounts in the millions, and with centavos', ['1,250,000', '\u20b11,250,000.50', '1250000', '>1,250,000.25', '>1,250,000.75'].map(x => C.search(s, x).length), [1, 1, 1, 1, 0]); }
{ const s = W(), at = +C.day(day) - 9e8; C.merge(s, [{ id: 'a0', u: 1, c: 1, k: 'tx', t: 'adj', w: 'w_cash', amt: 1000000, date: '2026-12-01' }, bill({ auto: 1, amt: 100000, next: day, day: 28, u: at })]); C.merge(s, C.autoPay(s, day)); const count = +C.day(day) - 3 * 36e5; C.merge(s, [{ id: 'a1', u: count, c: count, k: 'tx', t: 'adj', w: 'w_cash', amt: 900000, date: day }]);
  t('counting in the morning, after a bill logged itself: the wallet has what was typed', C.balances(s, day).w_cash, 900000); }
{ const s = W(), count = +C.day(day) + 36e5; C.merge(s, [{ id: 'a1', u: count, c: count, k: 'tx', t: 'adj', w: 'w_cash', amt: 900000, date: day }, bill({ auto: 1, amt: 100000, next: day, day: 28, u: count + 5000 })]); C.merge(s, C.autoPay(s, day)); t('a bill added after counting still comes out', C.balances(s, day).w_cash, 800000); }
for (const r of [{ cat: 'constructor' }, { cat: 'Food', sub: 'constructor' }, { cat: 'Food', f: { constructor: 'x' } }]) { const s = W(); C.merge(s, [{ id: 't1', u: 5, k: 'tx', t: 'out', amt: 100, date: day, sub: '', note: '', ...r }, { id: 't2', u: 5, k: 'tx', t: 'out', amt: 100, date: day, cat: 'Food', sub: '', note: '' }]);
  let e = ''; try { C.cats(s); C.details(s); C.notePicks(s); C.ranked(s, day); C.sheets(s, day); if (/native/.test(C.toCsv(s) + JSON.stringify([C.recap(s, '2026-12'), C.sheets(s, day)]))) e = 'junk'; } catch (x) { e = x.message; } t('a name that means something to the computer: ' + JSON.stringify(r), e, ''); }
{ const s = W(), r = C.fromCsv('Date,Category,Expense Name,Type,Amount,Account,Notes\n12/20/2026,Food,Lunch,fixed,100,Cash,a\n12/20/2026,Food,Lunch,Need,200,Cash,b\n12/21/2026,Food,Lunch,Investments,300,Cash,c\n', s, 50); C.merge(s, r.recs); const y = C.year(s, '2026').total; t('a sheet with its own types: the columns still add up to the total', [y.fixed, y.variable, y.invest, y.out], [10000, 20000, 30000, 60000]); t('  and a filter finds them', ['Fixed', 'Variable', 'Investment'].map(ty => C.search(s, '', { ty }).length), [1, 1, 1]); }
{ const s = W(), b = W(); C.merge(s, [{ id: 't1', u: 5, k: 'tx', t: 'out', amt: 100, date: day, cat: '@home', sub: '-x', note: '=a', f: { With: '@sam' }, w: 'w_cash' }]); C.merge(b, C.fromCsv(C.toCsv(s), b, 9).recs); const x = b.t1; t('names starting with @ or - come back from a CSV the same', [x.cat, x.sub, x.note, x.f.With], ['@home', '-x', '=a', '@sam']); }
if (C.typed) t('amounts that are typed', ['1,250.50', '\u20b1 1500', 'php 50', '.5', '-5', '12.', '1,50', '12,50', '1e5', '0x10', '.', '', 'x'].map(C.typed), [125050, 150000, 5000, 50, -500, 1200, NaN, NaN, NaN, NaN, NaN, NaN, NaN]); else t('C.typed is there', false, true);
/* ---- banks change their rates ---- */
{ const b = o => ({ id: 'w_b', u: +C.day('2026-09-01'), k: 'wallet', name: 'Bank', rate: 4, ...o }), at = (o, d) => { const s = W(); C.merge(s, [b(o)]); return C.ratesDue(s, d).length; };
  t('asks after 90 days, from the last change when it was never confirmed', [at({}, '2026-11-29'), at({}, '2026-11-30')], [0, 1]); t('  and from the day it was confirmed', [at({ rated: day }, '2027-03-27'), at({ rated: day }, '2027-03-28')], [0, 1]); t('  never for a wallet without interest', at({ rate: undefined }, '2030-01-01'), 0);
  const s = W(); C.merge(s, [b({ rated: '2026-10-10' })]); const r = C.reminders(s, +C.day('2026-12-28')); t('one reminder on the day', r.map(x => [C.iso(new Date(x.at)), new Date(x.at).getHours(), x.title]), [['2027-01-08', 10, 'Is Bank still 4% a year?']]); t('  none when it has passed', C.reminders(s, +C.day('2027-02-01')).length, 0); t('  the record is fine in a backup', C.sane(s.w_b), true); }
console.log(ok + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
