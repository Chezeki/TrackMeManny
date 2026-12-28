{
'use strict';
const C = Core, $ = q => document.querySelector(q);
const h = (tag, props, ...kids) => {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const k in props || {}) { const v = props[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const k of kids.flat(3)) if (k !== null && k !== undefined && k !== false) e.append(k); return e;
};
const PATH = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', list: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14', wallet: 'M4 7h15v12H4zM4 7l11-3v3M15 13h4', grid: 'M4 4h6.5v6.5H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z',
  plus: 'M12 5v14M5 12h14', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', minus: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', search: 'M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L20 20', out: 'M7 17L17 7M9 7h8v8', in: 'M17 7L7 17M15 17H7V9',
  move: 'M4 9h15l-4-4M20 15H5l4 4', cam: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 10.500a3 3 0 100 6 3 3 0 000-6z', people: 'M9 5a3 3 0 100 6 3 3 0 000-6zM3.500 19c0-3.500 2.500-5 5.500-5s5.500 1.500 5.500 5M16 6a2.500 2.500 0 010 5M17 14c2.500.3 3.500 2 3.500 4.500',
  bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', check: 'M5 12.500l4.500 4.500L19 7.500', goal: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', cal: 'M4 6h16v14H4zM4 10h16M8 3.500V7M16 3.500V7',
  bank: 'M4 9l8-5 8 5zM6 9v8M10 9v8M14 9v8M18 9v8M4 20h16', tag: 'M4 4h8l8 8-8 8-8-8zM8 8h.01', sync: 'M5 11a7 7 0 0112-4l2 2M19 5v4h-4M19 13a7 7 0 01-12 4l-2-2M5 19v-4h4', file: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 16.500h6', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3', hub: 'M12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM12 9.500V4M12 14.500V20M9.800 13.300L5 16M14.200 13.300L19 16M9.800 10.700L5 8M14.200 10.700L19 8', moon: 'M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z', filter: 'M4 7h16M7 12h10M10 17h4', fork: 'M7 3v18M4.500 3v4.500a2.500 2.500 0 005 0V3M17 3c-2.500 1-3.500 4-3.500 8H17M17 3v18', cup: 'M5 9h11v6a4 4 0 01-4 4H9a4 4 0 01-4-4zM16 10.500h1.500a2.500 2.500 0 010 5H16M8.500 3v3M12.500 3v3', bus: 'M5 4.500h14V17H5zM5 11.500h14M8 17v2.500M16 17v2.500M8.500 14.300h.01M15.500 14.300h.01', trip: 'M4 8h16v11.500H4zM9 8V4.500h6V8M8.500 8v11.500M15.500 8v11.500', cart: 'M3 4h2.500L8 15h10l2-8H6.300M9.500 19.500h.01M16.500 19.500h.01',
  drop: 'M12 3.500c3.500 4 5.500 6.500 5.500 9.500a5.500 5.500 0 01-11 0c0-3 2-5.500 5.500-9.500z', heart: 'M12 20S4 15 4 9.500A4 4 0 0112 7.500a4 4 0 018 2C20 15 12 20 12 20z', star: 'M12 4l2.500 5.200 5.500.8-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.8z', med: 'M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z', book: 'M12 6c-2-1.500-5-2-8-1.500V18c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500c-3-.5-6 0-8 1.500zM12 6v13.500', bag: 'M5 8h14l1 12H4zM8.500 10.500V7a3.500 3.500 0 017 0v3.500', bolt: 'M13 3L5.500 14H11l-1 7 8-11h-5.500z', wifi: 'M3.500 9.500a12 12 0 0117 0M6.500 13a7.500 7.500 0 0111 0M9.500 16.300a3.500 3.500 0 015 0M12 19.500h.01',
  phone: 'M7.500 3h9v18h-9zM11 18h2', cloud: 'M7 18a4 4 0 01-.500-8A5.500 5.500 0 0117 9a4.500 4.500 0 01.500 9z', gift: 'M4 8h16v4H4zM5.500 12v8h13v-8M12 8v12M12 8C8 8 7 6.800 7 5.500S10.500 2.500 12 8c1.500-5.500 5-3.800 5-2.500S16 8 12 8z', cash: 'M3 7h18v10H3zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5zM6 12h.01M18 12h.01', clock: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4.500l3 2', what: 'M12 4a8 8 0 100 16 8 8 0 000-16zM10 10a2 2 0 113 1.700c-.7.4-1 .8-1 1.500M12 16h.01', share: 'M12 15V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1', img: 'M4 5h16v14H4zM4 16l4.500-5 4 4 2.500-2.500L20 17M15.500 9h.01', trash: 'M4.500 7h15M9 7V4h6v3M6.500 7l1 13h9l1-13M10 10.500v6M14 10.500v6', jar: 'M8 3.500h8v3H8zM8 6.500c-2 1-2.500 2.500-2.500 4V20h13v-9.500c0-1.500-.500-3-2.500-4M5.500 13h13', bell: 'M6 17V11a6 6 0 0112 0v6l1.500 1.500h-15zM10 21h4'
};
const icon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', PATH[n]); s.append(p); return s; };

/* A picture for what the words are about. The first match wins, so the exact kind (coffee) comes before the big one (food). */
const LOOKUP = [[/missing|redacted/i, 'what'], [/cafe|coffee|drink|matcha|tea\b/i, 'cup'], [/wi-?fi|internet|converge|pldt/i, 'wifi'], [/meralco|electric|kuryente/i, 'bolt'], [/water|laundry/i, 'drop'], [/mobile|\bdata\b|\bload\b|globe|smart|phone/i, 'phone'], [/storage|cloud|subscription|netflix|spotify/i, 'cloud'], [/grocer/i, 'cart'], [/bus|grab|indrive|jeep|train|lrt|mrt|taxi|transport|gas\b|toll|park/i, 'bus'], [/travel|trip|hotel|flight/i, 'trip'], [/gift/i, 'gift'], [/medic|doctor|dentist|health|hospital/i, 'med'], [/school|book|tuition|print|class/i, 'book'], [/food|lunch|dinner|breakfast|snack|meal/i, 'fork'], [/personal|care|hair|skin|self/i, 'heart'], [/fun|game|movie|hobb|entertain/i, 'star'], [/cloth|shop|shoe|online/i, 'bag'], [/rent|condo|house|home/i, 'home'], [/invest|saving/i, 'chart'], [/bill/i, 'bill']];
const glyph = (...words) => { for (const w of words) if (w) for (const [re, n] of LOOKUP) if (re.test(w)) return n; return 'tag'; };
const pic = n => h('span.gl', null, icon(n)), wpic = w => pic(wicon(w)), wicon = w => (w.rate ? 'bank' : /gcash|maya|pay\b/i.test(w.name) ? 'phone' : /cash|coin/i.test(w.name) ? 'cash' : /bank|bdo|bpi/i.test(w.name) ? 'bank' : 'wallet');
/* Section title: icon, words, and maybe a button on the right. */
const HEAD = [[/^Spending|Amount over|Where it went/, 'chart'], [/^Bills|^To pay/, 'bill'], [/^Latest|Past and|What moved/, 'clock'], [/^Paid|^Settled/, 'check'], [/remind/, 'bell'], [/missing/, 'what'], [/owe/, 'people'], [/^Waiting/, 'in'], [/^Counts/, 'filter'], [/notes/, 'tag'], [/^Pages/, 'grid'], [/^Your money/, 'wallet'], [/^Keep/, 'list'], [/^Organize/, 'tag'], [/^This app/, 'phone']];
const H2 = (text, btn) => { const m = HEAD.find(x => x[0].test(text)); return h('h2.sec', null, h('i', null, icon(m ? m[1] : 'list')), h('span', null, text), btn || null); };

/* ---------- state ---------- */
const KEY = 'saan-draft-1';
let S = {}, view = 'home', arg = null, sel = 'left', stack = [], filt = { q: '', t: '', ym: '', cat: '', sub: '', ty: '' }, lastWallet = 'w_gcash';
const today = () => C.iso(new Date()), M = C.money;
const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Object.keys(o).length) { C.merge(S, Object.values(o)); if (!S.set_v) { for (const r of Object.values(S)) if ((r.k === 'tx' || r.k === 'bill') && !r.del && r.cat) S[r.id] = C.tidy(r); } S.set_v = { id: 'set_v', u: 1, k: 'set', n: 2 }; C.touch(S); return true; } } catch (e) {} return false; };
let saved = null, after = null, rescue = false; /* rescue: a file that couldn't be opened has no copy yet, so nothing may be saved over it */
const keep = quiet => {
  if (!HOST) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} return; }
  saved = (rescue ? HOST.call('keepBroken').then(() => { rescue = false; return HOST.call('save', JSON.stringify(S)); }) : HOST.call('save', JSON.stringify(S))).catch(() => toast('Couldn\'t save. Check if your storage is full.'));
  clearTimeout(after); after = setTimeout(() => { remind(); if (!quiet) syncAll(); }, 2500);
};
let clock = 0; const stamp = () => clock = C.stamp(clock, Date.now());
const uid = p => p + '_' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
/* What the records looked like when the open form was made. If another device changed one since, only what was edited here goes on top. */
let formBase = null;
const onTop = r => { const was = formBase && formBase[r.id], now = S[r.id]; if (!was || !now || was === now || was.del || now.del || r.del) return; for (const k in { ...was, ...now, ...r }) if (JSON.stringify(r[k]) === JSON.stringify(was[k])) r[k] = now[k]; };
const put = (...recs) => { const before = recs.map(r => [r.id, S[r.id]]); for (let r of recs) { onTop(r); r.u = Math.max(stamp(), (S[r.id] ? S[r.id].u : 0) + 1); if (r.del && S[r.id]) r = C.binned(S[r.id], r.u, r.links); if (!r.c && !r.del) r.c = r.u; S[r.id] = r; } C.touch(S); keep(); return () => { for (const [id, old] of before) S[id] = old ? { ...old, u: stamp() } : { id, u: stamp(), del: 1 }; C.touch(S); keep(); draw(); }; };
const drop = id => put({ id, del: 1 });
let tt; const toast = (msg, undo) => { const t = $('#toast'); t.replaceChildren(h('span', null, msg), undo ? h('button', { onclick: () => { undo(); t.style.display = 'none'; } }, 'Undo') : ''); t.style.display = 'flex'; clearTimeout(tt); tt = setTimeout(() => t.style.display = 'none', 6000); };
const nice = d => { const n = C.diff(today(), d); return n === 0 ? 'Today' : n === -1 ? 'Yesterday' : n === 1 ? 'Tomorrow' : C.day(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: d.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' }); };
const short = d => C.day(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), monthName = ym => C.day(ym + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const wname = id => S[id] && !S[id].del ? S[id].name : 'No wallet';
const say = (cell, text) => $('#fx').replaceChildren(h('b', null, cell), h('span', null, text));
const go = (v, a, back) => { if (!back && (v !== view || a !== arg)) stack.push([view, arg]); view = v; arg = a === undefined ? null : a; draw(); $('#main').scrollTop = 0; };
const goBack = () => { const p = stack.pop() || ['home', null]; go(p[0], p[1], true); };

/* ---------- numbers ---------- */
const range = (from, to) => C.list(S, 'tx').filter(x => x.t === 'out' && x.date >= from && x.date <= to), sum = a => a.reduce((n, x) => n + x.amt, 0);
const weekStart = () => { const d = C.day(today()); return C.addDays(today(), -((d.getDay() + 6) % 7)); };
const many = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

/* ---------- pieces ---------- */
const txRow = x => {
  const minus = x.t === 'out', title = x.t === 'move' ? wname(x.w) + ' to ' + wname(x.w2) : x.t === 'adj' ? 'Amount set for ' + wname(x.w) : x.note || x.sub || x.src || x.cat || 'Money in';
  const bits = [x.t === 'out' ? x.cat + (x.sub ? ' > ' + x.sub : '') : x.t === 'in' ? 'Money in' : x.t === 'move' ? 'Transfer' : 'Wallet', x.t === 'move' || !x.w ? '' : wname(x.w), ...Object.entries(x.f || {}).map(([k, v]) => /^with$/i.test(k) ? 'with ' + v : /^place$/i.test(k) ? 'at ' + v : k + ': ' + v)].filter(Boolean).join(' | ');
  return h('button.row.ic', { onclick: () => x.t === 'adj' ? go('wallet', x.w) : txForm(x) }, pic(x.t === 'in' ? 'in' : x.t === 'move' ? 'move' : x.t === 'adj' ? 'wallet' : x.miss ? 'what' : glyph(x.sub, x.cat, x.note)), h('b', null, title), h('small', null, bits, x.photo ? ' (receipt)' : '', x.cov ? h('span.tag', null, ' ' + covText(x)) : x.pot && S[x.pot] && !S[x.pot].del ? h('span.tag', null, ' ' + S[x.pot].name + ' pot') : x.nb ? ' (not in allowance)' : ''), h('span.n' + (x.t === 'in' ? '.pos' : ''), null, (minus ? '' : x.t === 'in' ? '+' : '') + M(x.amt)));
};
const covText = x => { const c = C.covered(S).find(y => y.id === x.id); return !c ? '' : c.cov.shut && c.got < c.amt ? c.cov.who + ' paid ' + M(c.got) : c.left ? c.cov.who + ' owes ' + M(c.left) : 'Paid back by ' + c.cov.who; };
const billRow = b => { const n = C.diff(today(), b.next); return h('div.row.ic', null, pic(glyph(b.name, b.sub, b.cat)), h('b', null, b.name), h('small' + (n < 0 ? '.neg' : ''), null, (n < 0 ? 'Past due by ' + many(-n, 'day') : n === 0 ? 'Due today' : 'Due ' + (n === 1 ? 'tomorrow' : 'in ' + n + ' days')) + (b.amt ? ', around ' + M(b.amt) : ', no amount yet') + (b.auto ? ', logs itself' : '') + (b.pot && S[b.pot] && !S[b.pot].del ? ' (' + S[b.pot].name + ' pot)' : b.cov ? ' (' + b.cov.who + ' covers it)' : b.nb ? ' (not in allowance)' : '')), h('div.act', null, h('button.btn.alt.sm', { onclick: () => billForm(b), 'aria-label': 'Edit ' + b.name }, 'Edit'), h('button.btn.sm', { onclick: () => payBill(b) }, 'Paid'))); };
const TILE_PIC = { left: 'cal', safe: 'check', day: 'clock', week: 'chart', month: 'cal', all: 'wallet', utang: 'people', bill: 'bill', inn: 'in', miss: 'what', goal: 'goal', rate: 'bank', back: 'in', pots: 'jar' };
const cell = (id, label, value, note, tell) => h('button.cell', { 'aria-pressed': String(sel === id), onclick: e => { sel = id; document.querySelectorAll('.cells .cell,.bars button').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); tell(); } }, h('small.lb', null, h('span', null, label), icon(TILE_PIC[id] || 'list')), h('strong' + (String(value)[0] === '\u2212' ? '.neg' : ''), null, value), h('em', null, note));

/* ---------- pickers: every list, date and file button gets our own look ----------
   The plain control stays underneath and keeps the value, so the forms don't need to know. */
let shut = null;
const dropAt = (face, build) => {
  if (shut && shut.face === face) { shut(); return; } if (shut) shut();
  const at = face.closest('.two,.det,label') || face.parentNode, box = h('div.dp'), end = back => { box.remove(); face.setAttribute('aria-expanded', 'false'); if (shut === end) shut = null; if (back) face.focus({ preventScroll: true }); }; end.face = face;
  shut = end; at.after(box); face.setAttribute('aria-expanded', 'true'); build(box, end); box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(true); } }); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
};
/* Repaint whenever a form sets the value itself. */
const hook = (el, paint) => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); Object.defineProperty(el, 'value', { configurable: true, get() { return d.get.call(el); }, set(v) { d.set.call(el, v); paint(); } }); return v => { el.value = v; for (const t of ['input', 'change']) el.dispatchEvent(new Event(t, { bubbles: true })); }; };
const wrapIn = (el, cls) => { const w = h('span.' + cls), l = el.closest('label'); el.replaceWith(w); w.append(el); el.hidden = true; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); if (l) l.addEventListener('click', e => { if (!e.target.closest('button') && (e.target === l || w.contains(e.target)) && w.classList.contains('chs')) e.preventDefault(); }); w.name = el.getAttribute('aria-label') || (l && [...l.childNodes].filter(n => n.nodeType === 3 || n.tagName === 'SPAN' && n !== w).map(n => n.textContent).join('').trim()) || ''; return w; };
const oText = o => o.dataset.t || o.textContent, oPic = o => o.dataset.i ? icon(o.dataset.i) : null;
const skinSelect = el => {
  const had = document.activeElement === el;
  const all = [...el.options], few = el.closest('dialog') && all.length < 6 && !el.querySelector('optgroup') && all.reduce((n, o) => n + o.textContent.length, 0) < 46, w = wrapIn(el, few ? 'chs' : 'fc2'); let face;
  const paint = () => {
    const now = el.selectedOptions[0];
    if (few) { w.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(all[i] === now))); return; }
    face.replaceChildren(...[now && oPic(now), h('span', null, now ? now.textContent : ''), icon('down')].filter(Boolean)); face.setAttribute('aria-label', (w.name ? w.name + ': ' : '') + (now ? now.textContent : '') + '. Change');
  };
  const set = hook(el, paint);
  if (few) { w.setAttribute('role', 'radiogroup'); w.setAttribute('aria-label', w.name); el.before(...all.map((o, i) => h('button', { type: 'button', role: 'radio', onclick: () => set(o.value), onkeydown: e => { const n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!n) return; e.preventDefault(); const j = (i + n + all.length) % all.length; set(all[j].value); w.querySelectorAll('button')[j].focus(); } }, oPic(o), oText(o)))); el.focus = () => w.querySelector('button').focus(); return paint(); }
  face = h('button.face', { type: 'button', 'aria-expanded': 'false', onclick: () => dropAt(face, (box, end) => {
    const opts = [...el.options], tiles = opts.length > 6 && opts.filter(o => o.dataset.i).length > opts.length - 3, pills = !tiles && opts.length > 5 && opts.every(o => o.textContent.length < 24), list = h('div.' + (tiles ? 'cg.auto' : pills ? 'pl' : 'ol'), { role: 'listbox', 'aria-label': w.name });
    const show = q => list.replaceChildren(...opts.filter(o => !q || o.textContent.toLowerCase().includes(q)).map(o => h('button' + (tiles ? '.ct' + (o.selected ? '.now' : '') : ''), { type: 'button', role: 'option', 'aria-selected': String(o.selected), onclick: () => { end(true); set(o.value); } }, tiles ? icon(o.dataset.i || 'grid') : oPic(o), h('span', null, oText(o)), !tiles && !pills && o.dataset.s ? h('small', null, o.dataset.s) : null, !tiles && !pills && o.selected ? icon('check') : null)));
    if (opts.length > 16) box.append(h('div.sq', null, icon('search'), h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search ' + w.name, autocomplete: 'off', oninput: e => { e.stopPropagation(); show(e.target.value.trim().toLowerCase()); } })));
    show(''); box.append(list); const c = list.querySelector('[aria-selected=true]'); if (c) c.focus({ preventScroll: true });
    list.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!n) return; e.preventDefault(); const b = [...list.children], j = b.indexOf(document.activeElement) + n; if (b[j]) b[j].focus(); });
  }) });
  el.before(face); el.focus = () => face.focus({ preventScroll: true }); paint(); if (had) el.focus();
};
/* Calendar. A dot means you logged something that day. */
const calendar = (box, now, pick, dots) => {
  let y, m, big = false; const go2 = d => { [y, m] = d.split('-').map(Number); }, iso = d => y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0'), step2 = n => { m += n; if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } }; go2(now || today());
  const paint = (focus, btn) => {
    const back = () => { if (btn !== undefined) box.querySelectorAll('.ch button')[btn].focus({ preventScroll: true }); };
    const nav = n => h('button', { type: 'button', 'aria-label': (n < 0 ? 'Previous ' : 'Next ') + (big ? 'year' : 'month'), onclick: () => { big ? y += n : step2(n); paint(0, n < 0 ? 0 : 2); } }, icon(n < 0 ? 'back' : 'next'));
    const top = h('div.ch', null, nav(-1), h('button.cm', { type: 'button', 'aria-expanded': String(big), onclick: () => { big = !big; paint(0, 1); } }, big ? y : monthName(iso(1).slice(0, 7)) + (monthName(iso(1).slice(0, 7)).includes(y) ? '' : ' ' + y), icon('down')), nav(1));
    if (big) { box.replaceChildren(top, h('div.cy', null, Array.from({ length: 12 }, (_, i) => h('button', { type: 'button', 'aria-pressed': String(now && now.startsWith(y + '-' + String(i + 1).padStart(2, '0'))), onclick: () => { m = i + 1; big = false; paint(0, 1); } }, new Date(2026, i, 1).toLocaleString('en-US', { month: 'short' }))))); back(); return; }
    const lead = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate();
    box.replaceChildren(top, h('div.cd', { role: 'group', 'aria-label': 'Days' }, ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(t => h('i', { 'aria-hidden': 'true' }, t)), Array.from({ length: lead }, () => h('span')), Array.from({ length: n }, (_, i) => { const d = iso(i + 1); return h('button' + (d === today() ? '.td' : ''), { type: 'button', 'data-d': d, 'aria-pressed': String(d === now), 'aria-label': C.day(d).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + (dots && dots.has(d) ? ', has records' : ''), onclick: () => pick(d) }, i + 1, dots && dots.has(d) ? h('u') : null); })),
      h('div.cf', null, dots ? h('small', null, h('u'), 'Has records') : h('span'), h('button.lnk', { type: 'button', onclick: () => pick(today()) }, 'Today')));
    back(); if (focus) { const e = box.querySelector('[data-d="' + focus + '"]'); if (e) e.focus({ preventScroll: true }); }
  };
  box.addEventListener('keydown', e => { const d = e.target.dataset && e.target.dataset.d, n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!d || !n) return; e.preventDefault(); const t = C.addDays(d, n); go2(t); paint(t); }); paint(now || today());
};
const skinDate = el => {
  const quick = el.dataset.q, w = wrapIn(el, quick ? 'chs' : 'fc2'), dayName = d => d ? C.day(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: d.slice(0, 4) === today().slice(0, 4) ? undefined : 'numeric' }) : 'Pick a day', yest = C.addDays(today(), -1);
  const open = () => dropAt(face, (box, end) => { box.classList.add('cal'); calendar(box, el.value, d => { end(true); set(d); }, quick ? new Set(C.list(S, 'tx').filter(x => x.t !== 'adj').map(x => x.date)) : null); });
  const face = h('button' + (quick ? '' : '.face'), { type: 'button', 'aria-expanded': 'false', onclick: open }), b = quick ? [[today(), 'Today'], [yest, 'Yesterday']].map(([d, t]) => h('button', { type: 'button', 'data-d': d, onclick: () => { if (shut && shut.face === face) shut(); set(d); } }, t)) : [];
  const paint = () => { const v = el.value, own = quick && v !== today() && v !== yest; b.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.d === v))); face.replaceChildren(icon('cal'), h('span', null, quick && !own ? 'Other day' : dayName(v)), quick ? '' : icon('down')); if (quick) face.setAttribute('aria-pressed', String(own)); face.setAttribute('aria-label', (w.name ? w.name + ': ' : '') + dayName(v) + '. Open the calendar'); };
  const set = hook(el, paint); if (quick) { w.setAttribute('role', 'group'); w.setAttribute('aria-label', w.name); } el.before(...b, face); el.focus = () => face.focus({ preventScroll: true }); paint();
};
const skinFile = el => {  const w = wrapIn(el, 'fc2'), face = h('button.face', { type: 'button', onclick: () => el.click() }, icon('file'), h('span', null, 'Choose a file')); el.before(face); };
/* Suggestions while typing: a row of pills under the box, filtered as you type. */
const skinList = el => {
  const id = el.getAttribute('list'); el.removeAttribute('list'); el.dataset.sug = id; let box = null; const hide = () => { if (box) box.remove(); box = null; };
  const show = () => { const src = document.getElementById(id), q = el.value.trim().toLowerCase(), l = src ? [...src.options].map(o => o.value).filter(v => v.toLowerCase().includes(q) && v.toLowerCase() !== q).slice(0, 8) : []; hide(); if (!l.length || document.activeElement !== el) return; box = h('div.sg', { role: 'group', 'aria-label': 'Suggestions', onpointerdown: e => e.preventDefault() }, l.map(v => h('button', { type: 'button', tabindex: '-1', onclick: () => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); hide(); } }, v))); (el.closest('.det,label.f,.two') || el).after(box); };
  el.addEventListener('focus', show); el.addEventListener('input', show); el.addEventListener('blur', hide);
};
const skin = n => { if (n.nodeType !== 1) return; const f = (q, go) => { if (n.matches(q)) go(n); n.querySelectorAll(q).forEach(go); }; f('select:not([hidden])', skinSelect); f('input[type=date]:not([hidden])', skinDate); f('input[type=file]:not([hidden])', skinFile); f('input[list]', skinList); };
new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) if (n.isConnected) skin(n); if (shut && !shut.face.isConnected) shut = null; }).observe(document.body, { childList: true, subtree: true });

/* ---------- a button that fills up while it works, then says Done ---------- */
const wait = ms => new Promise(f => setTimeout(f, matchMedia('(prefers-reduced-motion: reduce)').matches ? Math.min(ms, 60) : ms));
const work = async (btn, job, end, quick) => {
  if (btn.classList.contains('busy')) return; const old = [...btn.childNodes], full = p => btn.style.setProperty('--p', p), put = (...k) => btn.replaceChildren(h('i', { 'aria-hidden': 'true' }), h('span', null, ...k)); btn.classList.add('busy'); btn.setAttribute('aria-busy', 'true'); put(...old.map(n => n.cloneNode(true))); full(0); btn.offsetWidth; full(quick ? 1 : .12);
  let ok = false; try { ok = await job(full); await wait(quick ? 240 : 350); } catch (e) {}
  btn.removeAttribute('aria-busy'); if (ok !== false) { full(1); put(icon('check'), end || 'Done'); btn.classList.add('ok'); await wait(quick ? 260 : 1500); } btn.classList.remove('busy', 'ok'); btn.replaceChildren(...old); return ok;
};

/* ---------- hold to confirm: fills while held, drains if you let go ---------- */
const HOLD = 900;
const holdBtn = (text, done) => {
  let timer = null; const label = h('span', null, text), b = h('button.btn.bad.hold', { type: 'button', 'aria-label': 'Hold to ' + text.toLowerCase() }, h('i', { 'aria-hidden': 'true' }), label);
  const stop = () => { if (timer === null) return; clearTimeout(timer); timer = null; b.classList.remove('on'); label.textContent = 'Hold to ' + text.toLowerCase(); };
  const begin = () => { if (timer !== null) return; b.classList.add('on'); label.textContent = 'Keep holding'; timer = setTimeout(() => { timer = null; done(); }, HOLD); };
  b.addEventListener('pointerdown', e => { if (e.button) return; b.setPointerCapture(e.pointerId); begin(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) b.addEventListener(k, stop);
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) begin(); } }); b.addEventListener('keyup', stop); b.addEventListener('contextmenu', e => e.preventDefault()); return b;
};

/* ---------- spending chart: day, week, month or year ---------- */
let span = 'week';
const tiny = c => { const p = c / 100; return !c ? '' : p < 1000 ? String(Math.round(p)) : (p < 9950 ? (p / 1000).toFixed(1).replace('.0', '') : Math.round(p / 1000)) + 'k'; };
const SPANS = {
  day: t => { const c = {}; for (const x of range(t, t)) c[x.cat] = (c[x.cat] || 0) + x.amt; const e = Object.entries(c).sort((a, b) => b[1] - a[1]), top = e.length > 5 ? [...e.slice(0, 4), ['Other', e.slice(4).reduce((n, x) => n + x[1], 0)]] : e; return top.map(([name, amt]) => ({ name, full: name + ' today', amt, now: true })); },
  week: t => { const ws = weekStart(); return Array.from({ length: 7 }, (_, i) => { const d = C.addDays(ws, i); return { name: C.day(d).toLocaleDateString('en-US', { weekday: 'short' }), full: nice(d), from: d, to: d, now: d === t }; }); },
  month: t => { const ym = t.slice(0, 8), end = new Date(+t.slice(0, 4), +t.slice(5, 7), 0).getDate(), p = n => ym + String(n).padStart(2, '0'); return [1, 8, 15, 22, 29].filter(a => a <= end).map(a => { const b = a === 29 ? end : a + 6; return { name: a === b ? String(a) : a + '\u2013' + b, full: short(p(a)) + (a === b ? '' : ' to ' + short(p(b))), from: p(a), to: p(b), now: t >= p(a) && t <= p(b) }; }); },
  year: t => Array.from({ length: 12 }, (_, i) => { const ym = t.slice(0, 5) + String(i + 1).padStart(2, '0'), d = C.day(ym + '-01'); return { name: d.toLocaleDateString('en-US', { month: 'short' }).slice(0, 1), full: monthName(ym), from: ym + '-01', to: ym + '-31', now: ym === t.slice(0, 7) }; })
};
const spending = (t, top) => {
  const names = [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['year', 'Year']], head = { day: 'Spending today', week: 'Spending this week', month: 'Spending this month', year: 'Spending this year' }, title = H2('Spending'), box = h('div'), tabs = h('div.glide', { role: 'group', 'aria-label': 'Show spending by' });
  const show = () => {
    const bars = SPANS[span](t).map(x => x.from ? { ...x, amt: sum(range(x.from, x.to)) } : x), max = Math.max(...bars.map(x => x.amt), 1); title.querySelector('span').textContent = head[span]; tabs.style.setProperty('--at', names.findIndex(n => n[0] === span)); tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(names[i][0] === span)));
    box.replaceChildren(bars.length ? h('div.bars.by-' + span, { style: 'grid-template-columns:repeat(' + bars.length + ',minmax(0,1fr))' }, bars.map(x => h('button' + (x.now ? '.now' : ''), { 'aria-pressed': 'false', 'aria-label': x.full + ', ' + M(x.amt), onclick: e => { document.querySelectorAll('.cells .cell,.bars button').forEach(b => b.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); const r = x.from ? range(x.from, x.to) : null; say(x.full, '= ' + M(x.amt) + (r ? ', ' + many(r.length, 'expense') + top(r) : '')); } }, h('div.v', null, span === 'year' ? tiny(x.amt) : x.from && x.from > t ? '' : M(x.amt, false), h('i.b', { style: 'height:calc((100% - 24px) * ' + (x.amt / max).toFixed(4) + ')' })), h('span', null, x.name)))) : h('p.empty', null, 'Nothing spent today yet.'));
  };
  tabs.append(...names.map(([k, n]) => h('button', { type: 'button', onclick: () => { span = k; show(); } }, n))); show(); return [title, tabs, box];
};

/* ---------- home tiles: which ones show, and in what order ---------- */
const TILES = [['left', 'Allowance left', 1], ['safe', 'Safe to spend today', 1], ['day', 'Spent today', 1], ['week', 'This week', 1], ['month', 'This month', 1], ['all', 'All wallets', 1], ['utang', 'Utang', 1], ['bill', 'Bills to pay', 1], ['inn', 'Money in', 0], ['miss', 'Missing money', 0], ['goal', 'Saved for goals', 0], ['rate', 'Interest earned', 0], ['back', 'Coming back to me', 0], ['pots', 'Set aside in pots', 0]];
const tilesNow = () => {
  const r = S.set_tiles, base = TILES.map(([id, name, on]) => ({ id, name, on: !!on })); if (!r || r.del || !Array.isArray(r.order) || !Array.isArray(r.on)) return base;
  const at = x => { const i = r.order.indexOf(x.id); return i < 0 ? 99 : i; }, out = base.map(x => ({ ...x, on: r.on.includes(x.id) })).sort((a, b) => at(a) - at(b)); return out.some(x => x.on) ? out : base;
};
const sorter = checks => {
  const box = h('div.tl', null), live = h('p.hint', { 'aria-live': 'polite', style: 'padding:0;min-height:20px' }), move = (r, d) => { const o = d < 0 ? r.previousElementSibling : r.nextElementSibling; if (!o) return; /* Move the neighbor, not the row itself, or the finger loses its grip. */ if (d < 0) r.after(o); else r.before(o); dirty = true; live.textContent = r.dataset.n + ' is now number ' + ([...box.children].indexOf(r) + 1) + '.'; };
  const fill = list => box.replaceChildren(...list.map(x => {
    const up = h('button', { type: 'button', 'aria-label': 'Move ' + x.name + ' up', onclick: () => { move(r, -1); up.focus(); } }, icon('up')), down = h('button', { type: 'button', 'aria-label': 'Move ' + x.name + ' down', onclick: () => { move(r, 1); down.focus(); } }, icon('down')), grip = h('span.grip', { 'aria-hidden': 'true' }, icon('grip'));
    const r = h('div.tr', { 'data-id': x.id, 'data-n': x.name }, grip, checks ? h('label.c', null, h('input', { type: 'checkbox', checked: x.on }), x.name) : h('span', null, x.name), up, down);
    grip.addEventListener('pointerdown', e => { e.preventDefault(); grip.setPointerCapture(e.pointerId); r.classList.add('drag'); });
    grip.addEventListener('pointermove', e => { if (!r.classList.contains('drag')) return; const p = r.previousElementSibling, n = r.nextElementSibling, mid = q => { const b = q.getBoundingClientRect(); return b.top + b.height / 2; }; if (p && e.clientY < mid(p)) move(r, -1); else if (n && e.clientY > mid(n)) move(r, 1); });
    for (const k of ['pointerup', 'pointercancel']) grip.addEventListener(k, () => r.classList.remove('drag')); return r;
  }));
  return { box, live, fill };
};
const tilesForm = () => {
  const { box, live, fill } = sorter(true);
  fill(tilesNow());
  form('Edit tiles', [h('p', null, 'Check the ones you want on Home. Drag the dots or use the arrows to move them.'), box, live, h('button.btn.alt', { type: 'button', onclick: () => { fill(TILES.map(([id, name, on]) => ({ id, name, on: !!on }))); dirty = true; } }, 'Back to the usual tiles')], () => {
    const rows = [...box.children], on = rows.filter(r => r.querySelector('input').checked).map(r => r.dataset.id); if (!on.length) return 'Keep at least one tile.'; toast('Tiles saved', put({ id: 'set_tiles', k: 'set', order: rows.map(r => r.dataset.id), on }));
  });
};

/* ---------- screens ---------- */
const V = {};
V.home = () => {
  const t = today(), f = C.safe(S, t), ws = weekStart(), ms = t.slice(0, 8) + '01', d = range(t, t), w = range(ws, t), m = range(ms, t), wal = C.wallets(S, t), total = wal.reduce((n, x) => n + x.bal, 0), db = C.debts(S).filter(x => x.left > 0), bm = C.billMonth(S, t.slice(0, 7), t), cv = C.covered(S).filter(x => x.left > 0), pt = C.pots(S), aside = pt.reduce((n, x) => n + Math.max(0, x.left), 0), gs = C.goals(S), lost = C.missing(S, ms, t), ins = C.list(S, 'tx').filter(x => x.t === 'in' && x.date >= ms && x.date <= t), got = sum(ins);
  const top = a => { const c = {}; for (const x of a) c[x.cat] = (c[x.cat] || 0) + x.amt; const b = Object.entries(c).sort((p, q) => q[1] - p[1])[0]; return b ? ', most on ' + b[0] + ' (' + M(b[1]) + ')' : ''; };
  const owed = db.filter(x => x.dir === 'owed').reduce((n, x) => n + x.left, 0), owe = db.filter(x => x.dir === 'owe').reduce((n, x) => n + x.left, 0);
  const tells = {
    left: () => f && f.capped ? say('Really yours', '= ' + M(f.wallets) + ' in wallets' + (f.pots ? ', minus ' + M(f.pots) + ' in pots' : '') + (f.bills ? ', minus ' + M(f.bills) + ' for bills' : '') + (f.cushion ? ', minus ' + M(f.cushion) + ' cushion' : '') + '. Your allowance says ' + M(f.plan) + ', but this is what you have.') : f ? say('Allowance', '= ' + M(f.budget.amt) + ' given, minus ' + M(f.spent) + ' spent, ' + M(f.bills) + ' for bills' + (f.budget.cush ? ' and ' + M(f.cushion) + ' cushion' : '')) : say('Allowance', 'Set your allowance and the date it has to last until.'),
    safe: () => f ? say('Safe today', '= ' + M(f.left + f.todaySpent) + ' over ' + many(f.days, 'day') + ' is ' + M(f.perDay) + ' a day, minus ' + M(f.todaySpent) + ' spent today') : say('Safe today', 'Needs an allowance first.'),
    day: () => say('Today', '= ' + many(d.length, 'expense') + top(d)), week: () => say('This week', '= ' + many(w.length, 'expense') + ' since ' + short(ws) + top(w)), month: () => say('This month', '= ' + many(m.length, 'expense') + ' since ' + short(ms) + top(m)),
    all: () => say('All wallets', '= ' + wal.map(x => x.name + ' ' + M(x.bal, false)).join(' + ')), inn: () => say('Money in', '= ' + (ins.map(x => (x.note || 'Money in') + ' ' + M(x.amt, false)).join(' + ') || 'nothing yet this month')), miss: () => say('Missing', '= things you forgot to log + utang that never got paid'),
    goal: () => say('Goals', '= ' + (gs.map(x => x.name + ' ' + M(x.saved, false)).join(' + ') || 'no goals yet')), rate: () => say('Interest', '= ' + (wal.filter(x => x.rate).map(x => x.name + ' ' + M(x.earned + x.pending)).join(' + ') || 'no wallets with interest')),
    back: () => say('Paid back', '= ' + (cv.map(x => (x.note || x.cat) + ' ' + M(x.left, false)).join(' + ') || 'nothing waiting')), pots: () => say('Pots', '= ' + (pt.map(x => x.name + ' ' + M(x.left, false)).join(' + ') || 'no pots yet')),
    bill: () => say('Bills', '= ' + (bm.due.map(x => x.bill.name + ' ' + (x.bill.amt ? M(x.bill.amt, false) : '(no amount yet)')).join(' + ') || 'nothing left to pay')),
    utang: () => say('Utang', '= ' + M(owed) + ' owed to you, minus ' + M(owe) + ' you owe')
  };
  const bills = C.bills(S).filter(b => C.diff(t, b.next) <= 7), recent = C.search(S, '').slice(0, 6);
  const show = tilesNow().filter(x => x.on).map(x => x.id); if (!show.includes(sel)) sel = show[0]; tells[sel]();
  const late = bm.due.filter(x => x.date < t).length;
  const tile = {
      left: cell('left', f && f.capped ? 'Really yours to spend' : 'Allowance left', f ? M(f.left) : 'Not set', f ? many(f.days, 'day') + ' to go' : 'Set it in Everything', tells.left),
      safe: cell('safe', 'Safe to spend today', f ? M(f.today) : '–', f ? (f.today < 0 ? 'Over for today' : 'Then ' + M(f.tomorrow, false) + ' tomorrow') : '', tells.safe),
      day: cell('day', 'Spent today', M(sum(d)), many(d.length, 'expense'), tells.day), week: cell('week', 'This week', M(sum(w)), 'Since ' + short(ws), tells.week),
      month: cell('month', 'This month', M(sum(m)), 'Since ' + short(ms), tells.month), all: cell('all', 'All wallets', M(total), aside ? M(aside, false) + ' is set aside' : many(wal.length, 'wallet'), tells.all),
      utang: cell('utang', 'Utang', M(owed - owe), owed || owe ? M(owed, false) + ' in, ' + M(owe, false) + ' out' : 'All settled', tells.utang),
      bill: cell('bill', 'Bills to pay', M(bm.toPay), bm.due.length ? many(bm.due.length, 'bill') + (late ? ', ' + late + ' past due' : ' this month') : 'All paid this month', tells.bill),
      inn: cell('inn', 'Money in', M(got), 'Since ' + short(ms), tells.inn), miss: cell('miss', 'Missing money', M(lost), f && f.budget.cush ? M(f.cushion, false) + ' cushion left' : 'This month', tells.miss),
      goal: cell('goal', 'Saved for goals', M(gs.reduce((n, x) => n + x.saved, 0)), many(gs.length, 'goal'), tells.goal), rate: cell('rate', 'Interest earned', M(wal.reduce((n, x) => n + x.earned + x.pending, 0)), 'All banks', tells.rate), back: cell('back', 'Coming back to me', M(cv.reduce((n, x) => n + x.left, 0)), many(cv.length, 'expense'), tells.back), pots: cell('pots', 'Set aside in pots', M(aside), many(pt.length, 'pot'), tells.pots)
  };
  const quick = h('input', { id: 'quick', placeholder: '150 lunch gcash', 'aria-label': 'Type an expense fast', autocomplete: 'off', enterkeyhint: 'done' }), hint = h('p.hint', { 'aria-live': 'polite' }, 'Type it like a text: amount, what it was, wallet.');
  const read = () => C.parse(quick.value, S, today(), new Date().getHours(), lastWallet);
  quick.addEventListener('input', () => { const p = read(); hint.textContent = !p ? 'Type it like a text: amount, what it was, wallet.' : p.missing ? 'Add how much it was.' : describe(p); });
  const send = e => { e.preventDefault(); const p = read(); if (!p || p.missing) { hint.textContent = 'Add how much it was, like 150 lunch gcash.'; quick.focus(); return; } if (p.k === 'debt') { quick.value = ''; return debtForm(null, p); } delete p.unsure; delete p.allowance; if (p.t === 'out') p.ty = C.typeOf(p.cat, p.sub, S); const u = put({ id: uid('t'), ...p }); quick.value = ''; toast('Added ' + describe(p), u); draw(); };
  const last = C.lastCount(S), ago = last ? C.diff(last, t) : -1;
  const nudge = !setupLeft().length ? (ago >= 7 ? h('div.nudge', null, h('img', { src: BISCUIT, alt: '' }), h('span', null, 'You last counted your money ' + many(ago, 'day') + ' ago.'), h('button.btn.sm', { onclick: () => countForm() }, 'Count')) : null) : h('div.nudge', null, h('img', { src: BISCUIT, alt: '' }), h('span', null, 'Finish setting up: ' + setupLeft().join(', ') + '.'), h('button.btn.sm', { onclick: () => go('setup') }, 'Set up'));
  return [h('div.wrap', null, nudge,
    h('div.cells.home', null, show.map(k => tile[k])), h('div.edit', null, h('button', { onclick: tilesForm }, icon('grid'), 'Edit tiles')),
    h('form.quick', { onsubmit: send }, quick, h('button.btn', { type: 'submit' }, 'Add')), hint,
    h('div.cols', null,
      h('section', null, spending(t, top),
        H2('Bills this week', h('button', { onclick: () => go('bills') }, 'See all')), bills.length ? h('div.rows', null, bills.map(billRow)) : h('p.empty', null, 'Nothing due in the next 7 days.')),
      h('section', null, H2('Latest', h('button', { onclick: () => go('records') }, 'See all')), h('div.rows', null, recent.map(txRow)))))];
};
const describe = p => p.k === 'debt' ? (p.dir === 'owed' ? (p.who || 'Someone') + ' owes you ' + M(p.amt) : 'You owe ' + (p.who || 'someone') + ' ' + M(p.amt)) : p.t === 'move' ? M(p.amt) + ' from ' + wname(p.w) + ' to ' + wname(p.w2) : p.t === 'in' ? M(p.amt) + ' in, ' + wname(p.w) : [M(p.amt), p.cat + (p.sub ? ' > ' + p.sub : ''), wname(p.w), nice(p.date)].join(', ');

let filtOpen = null;
const KINDS = [['', 'All'], ['out', 'Expenses'], ['in', 'Money in'], ['move', 'Transfers']];
const noFilt = () => ({ q: '', t: '', ym: '', cat: '', sub: '', ty: '', f: {} });
V.records = () => {
  filt.f = filt.f || {}; if (filtOpen === null) filtOpen = innerWidth >= 640;
  const input = h('input', { id: 'q', type: 'search', value: filt.q, placeholder: 'Search anything', 'aria-label': 'Search records', autocomplete: 'off' }), box = h('div'), tabs = h('div.glide', { role: 'group', 'aria-label': 'Kind of record' }), top = h('div.fs');
  const show = () => {
    const r = C.search(S, filt.q, filt), out = sum(r.filter(x => x.t === 'out')), inn = sum(r.filter(x => x.t === 'in')); say(many(r.length, 'record'), '= ' + M(out) + ' spent' + (inn ? ', ' + M(inn) + ' in' : ''));
    const by = {}; for (const x of r.slice(0, 250)) (by[x.date] = by[x.date] || []).push(x);
    box.replaceChildren(...(r.length ? Object.keys(by).map(d => h('div', null, h('div.day', null, h('span', null, nice(d)), h('span', null, M(sum(by[d].filter(x => x.t === 'out'))))), by[d].map(txRow))) : [h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), h('p', null, 'Biscuit sniffed around and found nothing.'), h('button.btn.alt', { style: 'margin-top:14px', onclick: () => { filt = noFilt(); draw(); } }, 'Show everything'))]), r.length > 250 ? h('p.empty', null, 'Showing the newest 250. Search or pick a month to see the rest.') : '');
  };
  input.addEventListener('input', () => { filt.q = input.value; show(); });
  /* What is picked right now: [words, how to take it off]. */
  const on = () => [filt.ym && [monthName(filt.ym), () => filt.ym = ''], filt.cat && [filt.cat, () => filt.cat = filt.sub = ''], filt.sub && [filt.sub, () => filt.sub = ''], filt.ty && [filt.ty, () => filt.ty = ''], ...Object.keys(filt.f).filter(k => filt.f[k]).map(k => [k + ' ' + filt.f[k], () => delete filt.f[k]])].filter(Boolean);
  const pick = (name, all, now, opts, set) => h('label.fp' + (now ? '.on' : ''), null, h('span', null, name), h('select', { 'data-p': name, onchange: e => { set(e.target.value); controls(name); show(); } }, h('option', { value: '' }, all), opts.map(([v, n]) => h('option', { value: v, selected: now === v, 'data-i': name === 'Category' ? glyph(v) : null }, n))));
  const controls = back => {
    const a = on(), same = l => l.map(v => [v, v]), clear = () => { filt = { ...noFilt(), q: filt.q, t: filt.t }; controls(); show(); };
    btn.replaceChildren(icon('filter'), 'Filter', a.length ? h('b', { 'aria-label': many(a.length, 'filter') + ' on' }, a.length) : ''); btn.setAttribute('aria-expanded', String(filtOpen));
    tabs.style.setProperty('--at', KINDS.findIndex(k => k[0] === filt.t)); tabs.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(KINDS[i][0] === filt.t)));
    top.replaceChildren(...(filtOpen ? [h('div.fg', null,
      pick('Month', 'Any month', filt.ym, [...C.months(S)].reverse().map(m => [m, monthName(m)]), v => filt.ym = v),
      pick('Category', 'Any', filt.cat, same(Object.keys(C.cats(S, true))), v => { filt.cat = v; filt.sub = ''; }),
      filt.cat ? pick('Subcategory', 'All of ' + filt.cat, filt.sub, same(C.cats(S, true)[filt.cat] || []), v => filt.sub = v) : null,
      pick('Counts as', 'Anything', filt.ty, same(['Fixed', 'Variable', 'Investment']), v => filt.ty = v),
      C.notePicks(S).map(([k, l]) => pick(k, /^(with|who)$/i.test(k) ? 'Anyone' : 'Any ' + k.toLowerCase(), filt.f[k] || '', same(l), v => v ? filt.f[k] = v : delete filt.f[k]))),
      a.length ? h('button.lnk', { onclick: clear }, 'Clear filters') : ''] : a.length ? [h('div.fc', null, a.map(([n, off]) => h('button', { 'aria-label': 'Remove ' + n, onclick: () => { off(); controls(); show(); } }, n, icon('x'))))] : []).filter(Boolean));
    if (back) { const e = [...top.querySelectorAll('select')].find(e => e.dataset.p === back); if (e) e.focus(); }
  };
  const btn = h('button.btn.alt.fb2', { onclick: () => { filtOpen = !filtOpen; controls(); } });
  tabs.append(...KINDS.map(([k, n]) => h('button', { type: 'button', onclick: () => { filt.t = k; controls(); show(); } }, n))); controls(); show();
  return [h('div.wrap', null, h('div.quick', null, h('div.sq', null, icon('search'), input), btn), top, tabs, h('div.rows', null, box))];
};

V.wallets = () => {
  const ws = C.wallets(S, today()), total = ws.reduce((n, x) => n + x.bal, 0), earned = ws.reduce((n, x) => n + x.earned + x.pending, 0); say('Total', '= ' + M(total) + (earned ? ', including ' + M(earned) + ' interest' : ''));
  return [h('div.wrap', null, h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Everything you have'), h('strong', null, M(total)), h('em', null, 'Not linked to any bank or e-wallet. You type the amounts.'))),
    h('div.rows', null, ws.map(w => h('button.row.ic', { onclick: () => go('wallet', w.id) }, wpic(w), h('b', null, w.name), h('small', null, w.rate ? w.rate + '% a year, ' + M(w.earned + w.pending) + ' earned so far' : 'No interest'), h('span.n' + (w.bal < 0 ? '.neg' : ''), null, M(w.bal))))), h('div.pad', null, h('button.btn', { onclick: () => countForm() }, 'Count my money'), h('button.btn.alt', { onclick: () => walletForm() }, 'Add a wallet or bank')))];
};
V.wallet = id => {
  const w = C.wallets(S, today()).find(x => x.id === id); if (!w) return V.wallets();
  const line = C.walletLine(S, id, today()).slice(-90), rows = C.search(S, '', { w: id, all: true }).filter(x => !x.hist).slice(0, 15);
  say(w.name, w.rate ? '= ' + w.rate + '% a year' + (w.tax ? ' minus 20% tax' : '') + ', added ' + (w.cred === 'day' ? 'every day' : 'at month end') : '= the amount you set, plus and minus what you log');
  return [h('div.wrap', null, h('div.cells', null, h('div.cell.wide', null, h('small', null, 'In ' + w.name + ' now'), h('strong' + (w.bal < 0 ? '.neg' : ''), null, M(w.bal))), w.rate ? [h('div.cell', null, h('small', null, 'Interest earned'), h('strong', null, M(w.earned)), h('em', null, w.pending ? M(w.pending) + ' more coming' : 'Up to date')), h('div.cell', null, h('small', null, 'In a year'), h('strong', null, M(C.project(w, w.bal, 12), false)), h('em', null, 'If you leave it alone'))] : null),
    h('div.pad.two', null, h('button.btn', { onclick: () => setForm(w) }, 'Update amount'), h('button.btn.alt', { onclick: () => walletForm(S[id]) }, 'Edit details')),
    line.length > 1 ? [H2('Amount over time'), chart(line, w.name)] : null, H2('What moved it'), h('div.rows', null, rows.length ? rows.map(txRow) : h('p.empty', null, 'Nothing yet. Log something with this wallet and it shows here.')))];
};
const chart = (line, name) => {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.id = 'line'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', name + ' went from ' + M(line[0][1]) + ' to ' + M(line[line.length - 1][1]));
  const el = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; s.append(e); return e; };
  const make = () => {
    const W = s.clientWidth || 340, H = 190, L = 16, R = 16, v = line.map(x => x[1]); let lo = Math.min(...v), hi = Math.max(...v); if (hi === lo) { hi += 100; lo -= 100; } const X = i => L + i / (line.length - 1) * (W - L - R), Y = n => 152 - (n - lo) / (hi - lo) * 118; s.replaceChildren(); s.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    for (const n of [hi, lo]) { el('line', { x1: L, x2: W - R, y1: Y(n), y2: Y(n), stroke: 'var(--line)' }); el('text', { x: L, y: Y(n) - 6, 'font-size': 13, fill: 'var(--mut)' }, M(n, false)); }
    el('path', { d: line.map((p, i) => (i ? 'V' + Y(p[1]) : 'M' + X(0) + ' ' + Y(p[1])) + (i < line.length - 1 ? 'H' + X(i + 1) : '')).join(''), fill: 'none', stroke: 'var(--g)', 'stroke-width': 2 });
    el('text', { x: L, y: 180, 'font-size': 13, fill: 'var(--mut)' }, short(line[0][0])); el('text', { x: W - R, y: 180, 'font-size': 13, fill: 'var(--mut)', 'text-anchor': 'end' }, 'Today');
    const bar = el('line', { y1: 24, y2: 160, stroke: 'var(--gd)', visibility: 'hidden' }), dot = el('circle', { r: 5, fill: 'var(--g)', stroke: 'var(--w)', 'stroke-width': 2, cx: X(line.length - 1), cy: Y(v[v.length - 1]) });
    const at = e => { const b = s.getBoundingClientRect(), i = Math.max(0, Math.min(line.length - 1, Math.round((e.clientX - b.left - L) / (W - L - R) * (line.length - 1)))); bar.setAttribute('x1', X(i)); bar.setAttribute('x2', X(i)); bar.setAttribute('visibility', 'visible'); dot.setAttribute('cx', X(i)); dot.setAttribute('cy', Y(v[i])); say(nice(line[i][0]), '= ' + M(v[i])); };
    s.onpointermove = at; s.onpointerdown = at;
  };
  const ro = new ResizeObserver(make); ro.observe(s); return s;
};

V.more = () => {
  const t = today(), f = C.safe(S, t), db = C.debts(S).filter(x => x.left > 0), g = C.goals(S), n = C.list(S, 'tx').length; say('Everything', '= ' + many(n, 'record') + ' and every tool in the app');
  const item = (ic, name, note, to) => h('button', { onclick: () => typeof to === 'function' ? to() : go(to) }, pic(ic), h('b', null, name), h('small', null, note));
  const sec = (title, ...items) => [H2(title), h('div.menu.rows', null, items)];
  return [h('div.wrap', null,
    sec('Your money', item('cal', 'Allowance', f ? M(f.left, false) + ' left' : 'Set it up', 'allowance'), item('wallet', 'Wallets', 'Cash and e-wallets', 'wallets'), item('bank', 'Banks', 'With their interest', 'banks'), item('list', 'Records', many(n, 'record') + ', searchable', 'records')),
    sec('Keep track', item('bill', 'Bills', billSum(), 'bills'), item('people', 'Utang', many(db.length, 'open one'), 'utang'), item('what', 'Missing money', M(C.missing(S, today().slice(0, 8) + '01', today()), false) + ' this month', 'missing'), item('in', 'Paid back', M(C.covered(S).reduce((n, x) => n + x.left, 0), false) + ' still coming', 'back'), item('jar', 'Pots', M(C.pots(S).reduce((n, x) => n + Math.max(0, x.left), 0), false) + ' set aside', 'pots'), item('goal', 'Savings goals', many(g.length, 'goal'), 'goals'), item('chart', 'Monthly recap', 'Where it all went', 'recap'), item('list', 'Yearly summary', 'Fixed, variable, investments', 'year')),
    sec('Organize', item('tag', 'Categories', 'Add, rename or move', 'terms'), item('cam', 'Receipts', many(C.list(S, 'tx').filter(x => x.photo).length, 'photo'), () => { filt = { q: 'receipt', t: '', ym: '', cat: '', sub: '', ty: '' }; go('records'); }), item('file', 'Sheet in and out', 'Bring in or save a CSV', 'files'), item('trash', 'Recently deleted', C.trash(S).length ? many(C.trash(S).length, 'thing') : 'Nothing in it', 'trash')),
    sec('This app', item('check', 'Set up', setupLeft().length ? setupLeft().length + ' left' : 'All done', 'setup'), item('file', 'Backup', S.set_backup && S.set_backup.date ? 'Last: ' + short(S.set_backup.date) : 'Not yet', 'backup'), item('sync', 'Phone and PC', 'How they share data', 'devices'), item('moon', 'Dark mode', LOOKS()[LOOK.pick], 'look'), item('lock', 'Lock', 'Fingerprint or phone PIN', 'lock'), item('people', 'Share with friends', 'Get the link', 'friends')), h('p.by', null, h('b', null, 'BISCT. CO.'), 'Founded by Chezeki'))];
};
/* Each device keeps its own choice, so the phone can be dark while the PC stays light. */
const LOOKS = () => ({ auto: 'Same as ' + (HOST && HOST.kind === 'windows' ? 'Windows' : 'your phone'), light: 'Off', dark: 'On' });
V.look = () => { const n = LOOKS(); say('Dark mode', '= ' + n[LOOK.pick]); return [h('div.wrap', null, h('div.rows', { role: 'radiogroup', 'aria-label': 'Dark mode' }, ['auto', 'dark', 'light'].map(k => h('button.row', { role: 'radio', 'aria-checked': String(LOOK.pick === k), onclick: () => { LOOK.set(k); draw(); } }, h('b', null, n[k]), h('span.n.pos', null, LOOK.pick === k ? icon('check') : null)))), h('p.hint', { style: 'padding-top:12px' }, 'This only changes this device.'))]; };
const billSum = () => { const m = C.billMonth(S, today().slice(0, 7), today()); return m.due.length ? m.due.length + ' to pay this month' : 'All paid this month'; };
V.banks = () => { const b = C.wallets(S, today()).filter(w => w.rate); say('Interest', '= ' + M(b.reduce((n, x) => n + x.earned + x.pending, 0)) + ' earned in all'); return [h('div.wrap', null, h('p.note', null, 'Banks aren\'t linked. Set the amount and the yearly rate, and the app works out the interest from there. Real banks round differently, so fix the amount whenever you check.'), h('div.rows', null, b.map(w => h('button.row.ic', { onclick: () => go('wallet', w.id) }, wpic(w), h('b', null, w.name), h('small', null, w.rate + '% a year, around ' + M(C.project(w, w.bal, 12), false) + ' in a year'), h('span.n', null, M(w.bal), h('small.pos', null, '+' + M(w.earned + w.pending)))))), h('div.pad', null, h('button.btn', { onclick: () => walletForm(null, true) }, 'Add a bank')))]; };
V.allowance = () => {
  const f = C.safe(S, today()), all = C.list(S, 'budget').sort((a, b) => a.from < b.from ? 1 : -1); say('Allowance', f ? '= ' + M(f.budget.amt) + ' from ' + short(f.budget.from) + ' to ' + short(f.budget.to) : 'Not set yet');
  return [h('div.wrap', null, f ? h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Left until ' + short(f.budget.to)), h('strong' + (f.left < 0 ? '.neg' : ''), null, M(f.left)), h('em', null, M(f.perDay) + ' a day for ' + many(f.days, 'day') + (f.capped ? '. Based on what you really have, since your allowance says ' + M(f.plan) + '.' : ''))), h('div.cell', null, h('small', null, 'Spent'), h('strong', null, M(f.spent))), h('div.cell', null, h('small', null, 'Kept for bills'), h('strong', null, M(f.bills))), f.budget.cush ? h('div.cell.wide', { style: 'background:var(--w)' }, h('small', null, 'Cushion for missing money'), h('strong', { style: 'font-size:25px' }, M(f.cushion) + ' of ' + M(f.budget.cush))) : null) : h('p.note', null, 'Type how much you got and when it has to last until. The app then splits it by day.'), h('div.pad', null, h('button.btn', { onclick: () => budgetForm() }, 'Start a new allowance')), H2('Past and current'), h('div.rows', null, all.map(b => { const sp = C.spentMine(S, b.from, b.to); return h('button.row', { onclick: () => budgetForm(b) }, h('b', null, short(b.from) + ' to ' + short(b.to)), h('small', null, M(sp) + ' spent'), h('span.n', null, M(b.amt))); })))];
};
V.bills = ym => {
  const t = today(), now = t.slice(0, 7); ym = ym || now; const m = C.billMonth(S, ym, t), n = m.paid.length + m.due.length, step = k => { const d = C.day(ym + '-01'); d.setMonth(d.getMonth() + k); go('bills', C.iso(d).slice(0, 7), true); }, rem = C.reminders(S, Date.now()).slice(0, 4), name = monthName(ym).split(' ')[0];
  say(name, '= ' + M(m.done) + ' paid + ' + M(m.toPay) + ' still to pay');
  return [h('div.wrap', null, h('div', { style: 'display:flex;align-items:center;justify-content:space-between;padding:6px 8px;border-bottom:1px solid var(--line)' }, h('button.btn.alt.sm', { onclick: () => step(-1), 'aria-label': 'Month before' }, icon('back')), h('b', null, monthName(ym)), h('button.btn.alt.sm', { onclick: () => step(1), 'aria-label': 'Next month', style: 'transform:scaleX(-1)' }, icon('back'))),
    h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Still to pay in ' + name), h('strong', null, M(m.toPay)), h('em', null, n ? m.paid.length + ' of ' + n + ' paid' : 'No bills this month'), h('span.meter', null, h('i', { style: 'width:' + (n ? m.paid.length / n * 100 : 0) + '%' })))),
    h('div.cols', null, h('section', null, H2('To pay'), h('div.rows', null, m.due.length ? m.due.map((x, i) => x.date === x.bill.next ? billRow(x.bill) : h('div.row.ic', null, pic(glyph(x.bill.name, x.bill.sub, x.bill.cat)), h('b', null, x.bill.name), h('small', null, 'Due ' + short(x.date)), h('span.n', null, M(x.bill.amt || 0)))) : h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), 'Good boy! Everything is paid for ' + name + '.')),
      H2('Paid'), h('div.rows', null, m.paid.length ? m.paid.map(txRow) : h('p.empty', null, 'Nothing paid yet. Tap Paid on a bill and it moves here.'))),
    h('section', null, H2('Your next reminders'), h('div.rows', null, rem.length ? rem.map(r => h('div.row', null, h('b', null, r.name ? r.name + ', due ' + short(r.due) : r.title), h('small', null, 'Reminds you ' + new Date(r.at).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })), h('span.n', { style: 'color:var(--g)' }, icon('bell')))) : h('p.empty', null, 'None coming up.')), h('p.hint', { style: 'padding-top:10px' }, HOST ? 'These pop up on your phone. Pick how early for each bill.' : 'These will pop up on your phone in the real app. Pick how early for each bill.'))),
    h('div.pad', null, h('button.btn', { onclick: () => billForm() }, 'Add a bill')))];
};
V.missing = () => {
  const t = today(), f = C.safe(S, t), list = C.search(S, '').filter(x => x.miss), ms = t.slice(0, 8) + '01'; say('Missing', f && f.budget.cush ? '= ' + M(f.missing) + ' lost out of a ' + M(f.budget.cush) + ' cushion' : '= money that left without being logged');
  return [h('div.wrap', null, h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Went missing this month'), h('strong', null, M(C.missing(S, ms, t))), h('em', null, 'Things you forgot to log, and utang that never got paid')), h('div.cell', null, h('small', null, 'Cushion left'), h('strong', null, f ? M(f.cushion) : '–'), h('em', null, f && f.budget.cush ? 'of ' + M(f.budget.cush) : 'Not set')), h('div.cell', null, h('small', null, 'All time'), h('strong', null, M(sum(list))), h('em', null, many(list.length, 'time')))),
    h('div.pad', null, h('p', null, 'Count what you really have. If it\'s less than what the app says, the gap gets logged here so your totals stay right.'), h('button.btn', { onclick: () => countForm() }, 'Count my money'), h('button.btn.alt', { onclick: () => f ? budgetForm(S[f.budget.id]) : budgetForm() }, 'Set the cushion')),
    h('div.pad', { style: 'padding-top:0' }, F('Remind me to count', countDay())), H2('What went missing'), h('div.rows', null, list.length ? list.map(txRow) : h('p.empty', null, 'Nothing so far.')), h('p.hint', { style: 'padding-top:10px' }, 'Remembered what one was? Tap it and change the details.'))];
};
V.utang = () => {
  const d = C.debts(S), row = x => h('div.row', null, h('b', null, x.who), h('small', null, [x.note, nice(x.date), x.left < x.amt ? M(x.left) + ' left of ' + M(x.amt) : ''].filter(Boolean).join(' | ')), h('div.act', null, h('b', null, M(x.left > 0 ? x.left : x.amt)), x.left > 0 && x.dir === 'owed' ? h('button.btn.alt.sm', { onclick: () => writeOff(x) }, 'Won\'t pay') : null, x.left > 0 ? h('button.btn.sm', { onclick: () => payDebt(x) }, x.dir === 'owed' ? 'Got paid' : 'I paid') : h('span.soon', null, 'Settled')));
  const a = d.filter(x => x.left > 0 && x.dir === 'owed'), b = d.filter(x => x.left > 0 && x.dir === 'owe'), c = d.filter(x => x.left <= 0), tot = q => q.reduce((n, x) => n + x.left, 0); say('Utang', '= ' + M(tot(a)) + ' coming to you, ' + M(tot(b)) + ' to pay');
  return [h('div.wrap', null, H2('They owe you'), h('div.rows', null, a.length ? a.map(row) : h('p.empty', null, 'Nobody owes you right now.')), H2('You owe'), h('div.rows', null, b.length ? b.map(row) : h('p.empty', null, 'You owe nobody.')), c.length ? [H2('Settled'), h('div.rows', null, c.map(row))] : null, h('div.pad', null, h('button.btn', { onclick: () => debtForm() }, 'Add utang')))];
};
V.back = () => {
  const c = C.covered(S), w = c.filter(x => x.left > 0), d = c.filter(x => x.left <= 0), tot = w.reduce((n, x) => n + x.left, 0), by = {}; for (const x of w) (by[x.cov.who] = by[x.cov.who] || []).push(x); say('Paid back', w.length ? '= ' + Object.entries(by).map(([k, v]) => k + ' ' + M(v.reduce((n, x) => n + x.left, 0), false)).join(' + ') : '= nothing waiting');
  return [h('div.wrap', null, h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Still coming back to you'), h('strong', null, M(tot)), h('em', null, 'These don\'t touch your allowance'))), h('div.pad', null, h('button.btn', { onclick: () => txForm(null, { t: 'in', why: 'back' }) }, 'Got money back')),
    Object.entries(by).map(([k, v]) => [H2('Waiting for ' + k, v.length > 1 ? h('button', { onclick: () => txForm(null, { t: 'in', why: 'back', ids: v.map(x => x.id), note: k + ' paid me back' }) }, 'All paid') : null), h('div.rows', null, v.map(x => h('div.row', null, h('b', null, x.note || x.sub || x.cat), h('small', null, nice(x.date) + (x.got ? ', got ' + M(x.got) + ' of ' + M(x.amt) : '')), h('div.act', null, h('b', null, M(x.left)), h('button.btn.alt.sm', { onclick: () => { const u = put({ ...S[x.id], cov: { ...x.cov, shut: 1 } }); toast('The rest is on you now', u); draw(); }, 'aria-label': 'I will cover ' + (x.note || x.cat) }, 'My treat'), h('button.btn.sm', { onclick: () => txForm(null, { t: 'in', why: 'back', ids: [x.id], note: k + ' paid me back', w: x.w }) }, 'Got it')))))]),
    w.length ? null : h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), 'Nobody owes you for expenses right now.'), d.length ? [H2('Settled'), h('div.rows', null, d.map(x => txRow(S[x.id])))] : null, h('p.hint', { style: 'padding-top:12px' }, 'To put one here, open an expense and pick "Someone pays me back".'))];
};
V.pots = () => {
  const p = C.pots(S), tot = p.reduce((n, x) => n + Math.max(0, x.left), 0); say('Pots', '= ' + (p.map(x => x.name + ' ' + M(x.left, false)).join(' + ') || 'none yet'));
  return [h('div.wrap', null, h('div.cells', null, h('div.cell.wide', null, h('small', null, 'Set aside for something'), h('strong', null, M(tot)), h('em', null, 'It\'s in your wallets, but it\'s not for spending'))),
    p.map(x => h('div.pad', { style: 'border-bottom:1px solid var(--line)' }, h('div', { style: 'display:flex;justify-content:space-between;gap:12px' }, h('b', null, x.name), h('b' + (x.left < 0 ? '.neg' : ''), null, M(x.left) + ' left')), h('span.meter', { style: 'margin:0' }, h('i', { style: 'width:' + (x.given ? Math.max(0, Math.min(100, x.left / x.given * 100)) : 0) + '%' })), h('p', { style: 'font-size:15px;color:var(--mut)' }, M(x.used) + ' used of ' + M(x.given) + (x.out ? ', ' + M(x.out) + ' taken out' : '') + (x.left < 0 ? '. You went over by ' + M(-x.left) + '.' : x.each ? '. Good for ' + many(x.months, 'more month') + ' at ' + M(x.each) + '.' : '.')),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, h('button.btn.sm', { onclick: () => { filt = { q: '"' + x.name.toLowerCase() + ' pot"', t: '', ym: '', cat: '', sub: '', ty: '' }; go('records'); } }, 'See records'), h('button.btn.alt.sm', { onclick: () => txForm(null, { t: 'in', why: 'pot', pot: x.id }) }, 'Add money'), x.left > 0 ? h('button.btn.alt.sm', { onclick: () => relForm(x) }, 'Take out') : null, h('button.btn.alt.sm', { onclick: () => potForm(S[x.id]) }, 'Edit')))),
    p.length ? null : h('p.empty', null, 'No pots yet. Make one when someone gives you money for one thing, like a year of wifi.'), h('div.pad', null, h('button.btn', { onclick: () => txForm(null, { t: 'in', why: 'pot', newPot: 1 }) }, 'New pot'), h('p.hint', { style: 'padding:0' }, 'Then pick the pot under "Who pays for this?" on an expense or a bill.')))];
};
V.goals = () => { const g = C.goals(S); say('Goals', '= ' + M(g.reduce((n, x) => n + x.saved, 0)) + ' set aside'); return [h('div.wrap', null, g.map(x => h('div.pad', { style: 'border-bottom:1px solid var(--line)' }, h('div', { style: 'display:flex;justify-content:space-between;gap:12px' }, h('b', null, x.name), h('span', null, M(x.saved, false) + ' of ' + M(x.target, false))), h('span.meter', { style: 'margin:0' }, h('i', { style: 'width:' + Math.min(100, x.saved / x.target * 100) + '%' })), h('div', { style: 'display:flex;gap:10px' }, h('button.btn.sm', { onclick: () => saveForm(x) }, 'Add money'), h('button.btn.alt.sm', { onclick: () => goalForm(S[x.id]) }, 'Edit')))), h('div.pad', null, h('button.btn', { onclick: () => goalForm() }, 'Add a goal')))]; };
V.recap = ym => {
  const ms = C.months(S); ym = ym || ms[ms.length - 1] || today().slice(0, 7); const i = ms.indexOf(ym), r = C.recap(S, ym), own = C.spentMine(S, ym + '-01', ym + '-31'), p = i > 0 ? C.recap(S, ms[i - 1]) : null, max = r.cats.length ? r.cats[0][1] : 1; say(monthName(ym).split(' ')[0], '= ' + M(r.in) + ' in, minus ' + M(r.out) + ' out, is ' + M(r.in - r.out));
  return [h('div.wrap', null, h('div.pad', null, h('select', { 'aria-label': 'Month', onchange: e => go('recap', e.target.value, true) }, ms.slice().reverse().map(m => h('option', { value: m, selected: m === ym }, monthName(m))))), h('div.cells', { style: 'border-top:1px solid var(--line)' }, h('div.cell.wide', null, h('small', null, 'Spent'), h('strong', null, M(r.out)), h('em', null, p ? (r.out > p.out ? M(r.out - p.out, false) + ' more than ' : M(p.out - r.out, false) + ' less than ') + monthName(ms[i - 1]).split(' ')[0] : many(r.n, 'expense'))), h('div.cell', null, h('small', null, 'Yours to pay'), h('strong', null, M(own)), h('em', null, 'After what others cover')), h('div.cell', null, h('small', null, 'Covered for you'), h('strong', null, M(r.out - own)), h('em', null, 'Paid back, pots and libre')), h('div.cell', null, h('small', null, 'Biggest expense'), h('strong', null, r.top ? M(r.top.amt) : '–'), h('em', null, r.top ? r.top.note || r.top.sub : '')), h('div.cell', null, h('small', null, 'Biggest day'), h('strong', null, r.bigDay ? M(r.bigDay.amt) : '–'), h('em', null, r.bigDay ? short(r.bigDay.date) : ''))),
    H2('Counts as', h('button', { onclick: () => go('year', ym.slice(0, 4)) }, 'See the year')), h('div.cells.tri', null, ['Fixed', 'Variable', 'Investment'].map(t => h('button.cell', { onclick: () => { filt = { q: '', t: 'out', ym, cat: '', sub: '', ty: t }; go('records'); } }, h('small', null, t), h('strong', null, M(r.types[t] || 0)), h('em', null, r.out ? Math.round((r.types[t] || 0) / r.out * 100) + '% of it' : '')))),
    H2('Where it went'), r.cats.map(([c, n]) => h('button.hb', { onclick: () => { filt = { q: '', t: 'out', ym, cat: c, sub: '', ty: '' }; go('records'); } }, h('b', null, icon(glyph(c)), c), h('span', null, M(n)), h('i', { style: 'width:' + n / max * 100 + '%' }))))];
};
V.year = y => {
  const ys = [...new Set(C.months(S).map(m => m.slice(0, 4)))]; y = y || ys[ys.length - 1] || today().slice(0, 4); const r = C.year(S, y), now = today().slice(0, 7), n = v => v ? M(v) : '–', t = r.total;
  say(y, '= ' + M(t.in) + ' in, minus ' + M(t.out) + ' out, is ' + M(t.net)); const line = (r, name, cls) => h('tr' + (cls || ''), null, h('th', { scope: 'row' }, name), [r.in, r.fixed, r.variable, r.invest, r.out].map(v => h('td', null, n(v))), h('td' + (r.net < 0 ? '.neg' : ''), null, n(r.net)));
  return [h('div.wrap', null, h('div.pad', null, h('select', { 'aria-label': 'Year', onchange: e => go('year', e.target.value, true) }, (ys.length ? ys : [y]).slice().reverse().map(v => h('option', { value: v, selected: v === y }, v)))), h('div.yr', { tabindex: '0', role: 'region', 'aria-label': 'Year table, scrolls sideways' }, h('table', null, h('thead', null, h('tr', null, ['Month', 'Income', 'Fixed', 'Variable', 'Investments', 'Total spent', 'Net'].map(c => h('th', { scope: 'col' }, c)))), h('tbody', null, r.rows.filter((x, i) => (x.ym <= now || x.in || x.out) && r.rows.slice(0, i + 1).some(q => q.in || q.out)).map(x => { const e = line(x, C.day(x.ym + '-01').toLocaleDateString('en-US', { month: 'short' })); e.addEventListener('click', () => go('recap', x.ym)); return e; }), line(t, 'Total', '.tot')))), h('p.hint', { style: 'padding-top:10px' }, 'Same as the Yearly Summary tab in your sheet. Swipe the table sideways to see it all.'))];
};
/* First-time setup. Each line is done once the app has what it needs. */
const setupLeft = () => [[C.lastCount(S), 'wallets'], [C.list(S, 'budget').length, 'allowance'], [C.bills(S).length || (S.set_setup && S.set_setup.nobills), 'bills']].filter(x => !x[0]).map(x => x[1]);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const countDay = () => h('select', { 'aria-label': 'Weekly count reminder', onchange: e => { const v = +e.target.value, u = put({ id: 'set_count', k: 'set', day: v }); toast(v < 0 ? 'Reminder off' : 'Every ' + DAYS[v] + ' at 7 PM', u); draw(); } }, [[-1, 'No reminder'], ...DAYS.map((d, i) => [i, 'Every ' + d + ', 7 PM'])].map(([v, t]) => h('option', { value: v, selected: (S.set_count && !S.set_count.del ? S.set_count.day : -1) === v }, t)));
V.setup = () => {
  const w = C.wallets(S, today()), f = C.safe(S, today()), b = C.bills(S), p = C.pots(S), left = setupLeft(); say('Set up', left.length ? '= ' + left.join(' + ') + ' left' : '= all done');
  const step = (ok, name, note, ...btn) => h('div.st' + (ok ? '.ok' : ''), null, h('i', { 'aria-label': ok ? 'Done' : 'Not done' }, ok ? icon('check') : null), h('div', null, h('b', null, name), h('p', null, note), h('div', null, btn)));
  return [h('div.wrap', null, h('p.note', null, 'Do these once. You can change any of them later, and skip what you don\'t need.'),
    step(!!C.lastCount(S), 'What do you have right now?', C.lastCount(S) ? w.map(x => x.name + ' ' + M(x.bal)).join(', ') : 'Type the real amount in each one. Everything starts from these.', h('button.btn.sm', { onclick: () => countForm() }, 'Type amounts'), h('button.btn.alt.sm', { onclick: () => walletForm() }, 'Add a wallet or bank')),
    step(!!f, 'Your allowance', f ? M(f.budget.amt) + ' until ' + short(f.budget.to) + '. That\'s ' + M(f.perDay) + ' a day.' : 'How much you got, and until when. It can be different every time.', h('button.btn.sm', { onclick: () => f ? budgetForm(S[f.budget.id]) : budgetForm() }, f ? 'Change' : 'Add allowance')),
    step(b.length || (S.set_setup && S.set_setup.nobills), 'Bills that repeat', b.length ? b.map(x => x.name + (x.auto ? ' (logs itself)' : '')).join(', ') : 'Get reminded, or let the same-amount ones log themselves.', h('button.btn.sm', { onclick: () => billForm() }, 'Add a bill'), b.length ? null : h('button.btn.alt.sm', { onclick: () => { put({ id: 'set_setup', k: 'set', nobills: 1 }); draw(); } }, 'I have none')),
    step(p.length, 'Money kept for one thing', p.length ? p.map(x => x.name + ' ' + M(x.left)).join(', ') : 'Optional. Like a year of wifi money you\'re holding.', h('button.btn.sm', { onclick: () => potForm() }, 'Add a pot')),
    step(S.set_count && !S.set_count.del && S.set_count.day >= 0, 'Weekly count', 'Optional. A reminder to check your real amounts, so nothing goes missing for long.', countDay()),
    step(C.list(S, 'tx').some(x => x.hist), 'Old records', 'Optional. Bring in a backup or your old sheet.', h('button.btn.alt.sm', { onclick: () => go('backup') }, 'Restore a backup'), h('button.btn.alt.sm', { onclick: () => go('files') }, 'Bring in a sheet')))];
};
/* One photo that can't be read shouldn't stop a whole backup or sync. */
const photoOf = id => HOST.call('photoGet', id).catch(() => '');
/* What a backup needs: the records, and which photos go with them. The device adds the photos itself, one at a time, because
   hundreds of them at once are more than a phone's memory can hold. */
const backupText = async () => { const use = new Set(refs()); return [C.backup(S, today()), JSON.stringify((await havePhotos()).filter(id => use.has(id)))]; };
const textOf = async f => C.decode(new Uint8Array(await f.arrayBuffer()));
V.backup = () => {
  const msg = h('p', { role: 'status', style: 'font-weight:600;color:var(--gd)' }), area = h('textarea', { readonly: true, 'aria-label': 'Backup text', style: 'display:none;height:120px;font-size:13px' }), n = C.list(S, 'tx').length, last = S.set_backup && S.set_backup.date;
  const file = h('input', { type: 'file', id: 'bk', accept: HOST ? undefined : '.json,application/json', onchange: async e => { const f = e.target.files[0]; if (!f) return; const t = await textOf(f), r = C.restore(t, S); e.target.value = ''; if (r.error) { msg.textContent = r.error; return; } C.merge(S, r.recs); for (const x of r.recs) clock = Math.max(clock, x.u); /* Records first: they matter more than the photos, and a full phone may not fit those. */ keep(); if (meta.hurt) { meta.hurt = 0; saveMeta(); }
    const all = JSON.parse(t.replace(/^\uFEFF/, '')), ph = all.photos || {}, gone = (all.recs || []).filter(x => x && !x.del && S[x.id] && S[x.id].del).length; let lost = 0; if (HOST) for (const id in ph) if (/^p_\w+$/.test(id) && goodPhoto(ph[id])) await HOST.call('photoPut', id, ph[id]).catch(() => lost++);
    msg.textContent = (r.recs.length ? 'Restored ' + many(r.n, 'record') + (r.made ? ' from ' + nice(r.made) : '') + '.' + (r.bad ? ' ' + many(r.bad, 'broken row') + ' in the file had to be skipped.' : '') : r.bad ? 'Nothing new in there, and ' + many(r.bad, 'row') + ' in the file couldn\'t be used.' : 'Everything in that backup is already here.') + (gone ? ' ' + many(gone, 'record') + ' in it ' + (gone === 1 ? 'was' : 'were') + ' deleted after that backup, so ' + (gone === 1 ? 'it stays' : 'they stay') + ' deleted. Look in Recently deleted if you want ' + (gone === 1 ? 'it' : 'them') + ' back.' : '') + (lost ? ' ' + many(lost, 'receipt photo') + ' couldn\'t be saved. Check if your storage is full, then restore it again.' : ''); } });
  const mark = () => put({ id: 'set_backup', k: 'set', date: today() });
  const go1 = async () => { if (!HOST) { area.value = C.backup(S, today()); area.style.display = 'block'; mark(); navigator.clipboard.writeText(area.value).then(() => toast('Backup copied'), () => { area.focus(); area.select(); toast('Copy it from the box'); }); return; } const [b, ids] = await backupText(), ok = await HOST.call('saveDoc', 'TrackMeManny backup ' + today() + '.json', 'application/json', b, 'backup', ids).catch(e => e.message); if (ok === 'ok') { meta.bday = today(); meta.bfail = meta.hurt = 0; saveMeta(); mark(); setTimeout(() => { if (view === 'backup' && !dlg.open) draw(); }, 2200); return true; } if (ok !== 'cancel') msg.textContent = 'The backup didn\'t save. Try another folder.'; return false; };
  const [au, auBox] = check(meta.autob, 'Do it by itself once a day, into the same file'); au.addEventListener('change', () => { meta.autob = au.checked ? 1 : 0; saveMeta(); toast(au.checked ? 'Will back up once a day' : 'Automatic backup is off'); });
  say('Backup', '= ' + many(n, 'record') + (last ? ', last backed up ' + nice(last).toLowerCase() : ', not backed up yet'));
  return [h('div.wrap.pad', null, h('b', null, 'Back up'), h('p', null, HOST ? 'Saves everything into one file. Pick your private Google Drive folder if you see it in the list, or any folder you like.' : 'Saves everything into one file. In the real app you pick where, like your private Google Drive folder. In this draft you can copy it.'), h('button.btn', { onclick: e => HOST ? work(e.currentTarget, go1, 'Backed up') : go1() }, 'Back up now'), HOST && last ? auBox : null, meta.hurt ? h('p.err', null, 'Your saved file was damaged, so the app started empty. Restore your last backup below. Automatic backup is paused until then, so it can\'t replace the good one.') : null, meta.bfail ? h('p.err', null, 'The last automatic backup didn\'t work. Tap Back up now and pick the place again.') : null, area,
    h('b', null, 'Restore'), h('p', null, 'Pick a backup file. It only fills in what\'s missing or older, so it can\'t erase newer records.'), file, msg, h('p.note', { style: 'margin:0' }, 'Keep backups private. Anyone who opens the file can read your records.'))];
};
V.terms = () => {
  const rk = C.ranked(S, today()), c = rk.subs, d = C.details(S), names = rk.cats, use = {}, box = h('div.rows'), q = h('input', { type: 'search', id: 'cq', placeholder: 'Search categories: dinner, wifi', 'aria-label': 'Search categories', autocomplete: 'off' });
  for (const x of C.list(S, 'tx')) if (x.t === 'out') { use[x.cat] = (use[x.cat] || 0) + 1; use[x.cat + '\n' + x.sub] = (use[x.cat + '\n' + x.sub] || 0) + 1; }
  const see = (cat, sub) => { filt = { q: '', t: 'out', ym: '', cat, sub, ty: '' }; go('records'); }, cnt = (k, cat, sub) => use[k] ? h('button.lnk', { onclick: () => see(cat, sub), 'aria-label': 'See ' + (sub || cat) + ' expenses' }, many(use[k], 'expense')) : h('small', null, 'Unused');
  const show = () => { const t = q.value.trim(), hit = t ? C.findCat(c, t) : null, list = hit ? names.filter(n => hit.some(x => x.cat === n)) : names; box.replaceChildren(...(list.length ? list.map(n => {
    const whole = hit && hit.some(x => x.cat === n && !x.sub), subs = c[n].filter(u => !hit || whole || hit.some(x => x.cat === n && x.sub === u)), lock = n === 'Missing money';
    return h('details.tm', { open: !!hit || opened.has(n), ontoggle: e => { if (!q.value.trim()) e.currentTarget.open ? opened.add(n) : opened.delete(n); } }, h('summary', null, icon('down'), h('b', null, n), h('small', null, many(c[n].length, 'subcategory').replace('subcategorys', 'subcategories'))), h('div.tb', null,
      subs.map(u => h('div.ts', null, h('span', null, u.replace(/\//g, '/\u200b')), cnt(n + '\n' + u, n, u), lock ? h('span') : h('button.lnk', { onclick: () => termForm(n, u), 'aria-label': 'Edit ' + u }, 'Edit'))), lock ? null : h('div.ta', null, h('button.btn.alt.sm', { onclick: () => termForm('', '', n) }, 'Add under ' + n), c[n].length > 1 ? h('button.btn.alt.sm', { onclick: () => arrange(n), 'aria-label': 'Arrange what is under ' + n }, 'Arrange') : null, h('button.btn.alt.sm', { onclick: () => termForm(n, '') }, 'Edit ' + n))));
  }) : [h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), 'Nothing called that yet. You can add it above.')])); };
  q.addEventListener('input', show); show(); say('Categories', '= ' + names.length + ' categories, ' + names.reduce((n, x) => n + c[x].length, 0) + ' subcategories');
  return [h('div.wrap', null, h('div.quick', null, q, h('button.btn', { onclick: () => termForm() }, 'Add')), h('div.ar', null, h('span', null, 'Tap Edit on any of them to move it somewhere else.'), h('button.btn.alt.sm', { onclick: () => arrange('') }, 'Arrange')), box, Object.keys(d).length ? [H2('Little notes you use'), h('div.rows', null, Object.entries(d).map(([k, v]) => h('button.row', { onclick: () => { filt = { q: k.toLowerCase() + ':', t: '', ym: '', cat: '', sub: '', ty: '' }; go('records'); } }, h('b', null, k), h('small', null, v.join(', ')))))] : null)];
};
const opened = new Set();
const XL = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
const saveOut = async (kind, share) => {
  const x = kind === 'xlsx', ok = await HOST.call(share ? 'share' : 'saveDoc', 'TrackMeManny ' + today() + '.' + kind, x ? XL : 'text/csv', x ? b64(C.xlsx(C.sheets(S, today()))) : C.toCsv(S), kind).catch(() => 'bad');
  if (ok === 'bad') toast(share ? 'It couldn\'t be shared. Try Save Excel.' : 'It didn\'t save. Try another folder.'); else if (ok === 'ok' && !share) toast('Saved');
};
V.files = () => {
  const msg = h('p.err', { role: 'status', style: 'color:var(--gd)' }), area = h('textarea', { readonly: true, 'aria-label': 'Your records as CSV', style: 'display:none;height:160px;font-size:13px' });
  say('Sheet', '= your records as rows and columns');
  const file = h('input', { type: 'file', id: 'csv', accept: HOST ? undefined : '.csv,text/csv', onchange: async e => { const f = e.target.files[0]; if (!f) return; const r = C.fromCsv(await textOf(f), S, stamp()); e.target.value = ''; if (r.error) { msg.textContent = r.error; return; } C.merge(S, r.recs); keep(); msg.textContent = 'Added ' + many(r.added, 'record') + '.' + (r.same ? ' ' + r.same + ' were already here.' : '') + (r.bad ? ' ' + many(r.bad, 'row') + ' couldn\'t be used. Check the date and amount on them.' : '') + (r.twins ? ' ' + many(r.twins, 'record') + ' may be doubled: the same day and amount was already in the app. Check Records.' : ''); } });
  return [h('div.wrap.pad', null, h('b', null, 'Bring in your Google Sheet'), h('p', null, 'In Google Sheets, open the Daily Expenses or Income tab, then File, Download, CSV. Bringing in the same file twice adds nothing twice, and so does this app\'s own CSV. To move everything to another phone, use Backup instead.'), file, msg, h('b', null, 'Take your records out'), h('p', null, 'The Excel file has a tab each for expenses, money in, months, wallets, bills and utang. The CSV is one plain list.'),
    HOST ? h('div.rb.two', null, h('button', { type: 'button', onclick: () => saveOut('xlsx') }, icon('list'), 'Save Excel'), h('button', { type: 'button', onclick: () => saveOut('csv') }, icon('file'), 'Save CSV'), HOST.kind === 'android' ? h('button', { type: 'button', onclick: () => saveOut('xlsx', true) }, icon('share'), 'Share Excel') : null) : h('div.rb.two', null, h('button', { type: 'button', onclick: () => { const u = URL.createObjectURL(new Blob([C.xlsx(C.sheets(S, today()))], { type: XL })); h('a', { href: u, download: 'TrackMeManny sample.xlsx' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); } }, icon('list'), 'Save Excel'), h('button', { type: 'button', onclick: () => { area.value = C.toCsv(S); area.style.display = 'block'; navigator.clipboard.writeText(area.value).then(() => toast('Copied. Paste it into a sheet.'), () => { area.focus(); area.select(); toast('Select all and copy it from the box.'); }); } }, icon('file'), 'Copy as CSV')),
    h('p.note', { style: 'margin:0' }, 'Need something fixed? Send the Excel file to Claude. Every row has an ID, so Claude can make a small file that you open in Backup, Restore, and only the fixed rows change. The file has your real spending in it, so only send it to someone you trust.'), area)];
};
const page = (cell, text, ...kids) => { say(cell, text); return [h('div.wrap.pad', null, kids)]; };
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => ABC[b % 32]).join(''), pretty = c => c.replace(/(.{4})(?=.)/g, '$1 '), readCode = t => { t = t.toUpperCase().replace(/[^A-Z0-9]/g, ''); return t.length === 16 && [...t].every(c => ABC.includes(c)) ? t : ''; };
V.devices = () => {
  if (!HOST) return draftDevices();
  const pc = HOST.kind === 'windows', code = h('input', { id: 'code', placeholder: 'ABCD EFGH JKLM NPQR', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', style: 'font-size:20px;font-weight:700;letter-spacing:.04em' }), addr = h('input', { id: 'addr', value: meta.addr || '', placeholder: '192.168.1.5', inputmode: 'decimal', autocomplete: 'off' }), msg = h('p', { role: 'status', style: 'font-weight:600' });
  const join = async e => { e.preventDefault(); const c = code.value.trim() ? readCode(code.value) : meta.code; if (!c) { msg.textContent = 'The code has 16 letters and numbers. Check it on your PC.'; return; } if (addr.value.trim() && !/^[\w.:-]{3,60}$/.test(addr.value.trim())) { msg.textContent = 'The address looks like 192.168.1.5.'; return; } meta.code = c; meta.addr = addr.value.trim(); await saveMeta(); if (pc) await HOST.call('serve', c).catch(() => 0); msg.textContent = 'Looking for your other device...'; await work(e.submitter || e.target.querySelector('[type=submit]'), async full => { let n = 0; step = full; try { n = await syncAll(true); } finally { step = () => 0; } if (n) say('Sync', '= synced just now'); msg.textContent = n ? 'Connected to ' + link.name + '. It has your latest records now.' : 'Couldn\'t find it. Open the app on both, and put both on the same Wi-Fi or your phone\'s hotspot. If it still can\'t, type the address shown on your PC.'; return n > 0; }, 'Synced'); };
  say('Sync', meta.last ? '= last synced ' + new Date(meta.last).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : meta.code ? '= waiting for your other device' : '= not connected yet');
  const ip = h('p', null, ''); if (pc) HOST.call('address').then(t => ip.textContent = t ? 'Address of this PC: ' + t : 'This PC isn\'t on a network right now.');
  return [h('div.wrap.pad', null,
    pc ? [h('b', null, 'Code for this PC'), meta.code ? h('div', { style: 'font-size:26px;font-weight:700;letter-spacing:.04em;border:2px solid var(--g);padding:14px;text-align:center;user-select:text' }, pretty(meta.code)) : h('button.btn', { onclick: async () => { meta.code = newCode(); await saveMeta(); await HOST.call('serve', meta.code).catch(() => 0); draw(); } }, 'Make a code'), h('p', null, 'On your phone, open Everything, then Phone and PC, and type this code. Keep it private: anyone with it on your Wi-Fi can read your data.'), ip, h('p.hint', { style: 'padding:0' }, 'If Windows asks to let TrackMeManny through the firewall, allow it.')] : null,
    h('form', { onsubmit: join, style: 'display:grid;gap:12px' }, h('b', null, pc ? 'Or join another PC' : meta.code ? 'Connected with a code' : 'Connect to your PC'), pc ? h('p', null, 'For your laptop and your desktop: type the code from the other one, so all of them use the same code.') : h('p', null, 'Get the code from your PC, then type it here.'), pc ? null : h('div.rows', null, ...[['TrackMeManny on your PC', 'Everything, then Phone and PC', 'sync'], ['Castra on your PC', 'My wallet, then Connect my phone', 'hub']].map(([t, d, i]) => h('div.row.ic', { style: 'padding-inline:0' }, pic(i), h('b', null, t), h('small', null, d)))), F(meta.code && !pc ? 'New code (leave empty to keep the one you have)' : 'Code', code), h('details', null, h('summary', { style: 'min-height:40px;color:var(--g);font-weight:600' }, 'It can\'t find my PC'), F('Address shown on your PC', addr)), h('button.btn' + (pc ? '.alt' : ''), { type: 'submit' }, meta.code && !pc ? 'Sync now' : 'Connect'), msg),
    h('p.note', { style: 'margin:0' }, 'After this they sync by themselves whenever both apps are open on the same Wi-Fi. If you change the same record on two devices, the newest change stays.' + (pc ? '' : ' Castra only reads your records. It never changes them.')))];
};
const draftDevices = () => page('Sync', '= your phone and PC talking straight to each other', h('p.note', { style: 'margin:0' }, 'This is only a draft, so nothing connects here yet. This is how it will work.'), h('b', null, '1. Open the app on your PC'), h('p', null, 'It shows a private code.'), h('div', { style: 'font-size:26px;font-weight:700;letter-spacing:.04em;border:2px solid var(--g);padding:14px;text-align:center' }, 'K7QM 2XWD 9RTA 4HNC'), h('b', null, '2. Type the code once on your phone or laptop'), h('p', null, 'Only devices with the code can read your data.'), h('b', null, '3. That\'s it'), h('p', null, 'When both apps are open on the same Wi-Fi, they swap whatever is new. Away from home, your phone keeps everything and catches up later. No website and no account in between.'));
V.lock = () => {
  if (!HOST) return draftLock();
  if (HOST.kind === 'windows') return page('Lock', '= only your Windows account can open it', h('b', null, 'Already on'), h('p', null, 'Your saved file is locked to your Windows account, so nobody else\'s account can read it. Lock your PC with Windows + L when you leave it.'), h('p.note', { style: 'margin:0' }, 'Never put card numbers, PINs or passwords in the notes. The app never needs them.'));
  const [on, box] = check(meta.lock, 'Ask for my fingerprint or phone PIN'); on.addEventListener('change', async () => { const a = await HOST.call('lock', on.checked ? '1' : '0').catch(() => 'bad'); if (a === 'nopin') { on.checked = false; toast('Set a screen lock on your phone first.'); return; } meta.lock = on.checked ? 1 : 0; saveMeta(); toast(on.checked ? 'Lock is on' : 'Lock is off'); });
  return page('Lock', '= only you can open it', box, h('p', null, 'It asks when you open the app, and again if you leave it for more than a minute. It also hides the app from screenshots and the recent apps view.'), h('p.note', { style: 'margin:0' }, 'Never put card numbers, PINs or passwords in the notes. The app never needs them.'));
};
const draftLock = () => page('Lock', '= only you can open it', h('b', null, 'On your phone'), h('p', null, 'Opens with the same fingerprint or PIN your phone already uses.'), h('b', null, 'On your PC'), h('p', null, 'The saved file is locked to your Windows account.'), h('p.note', { style: 'margin:0' }, 'Never put card numbers, PINs or passwords in the notes. The app never needs them.'));
const SITE = 'https://chezeki.github.io/TrackMeManny/';
V.friends = () => page('Friends', '= same app, separate data', h('p', null, 'Send them this link. They get their own empty copy, and nothing of yours comes with it.'), h('p', null, h('b', { style: 'overflow-wrap:anywhere;user-select:all' }, SITE)), h('div', null, h('button.btn', { onclick: () => navigator.clipboard.writeText(SITE).then(() => toast('Link copied'), () => toast('Press and hold the link to copy it.')) }, 'Copy the link')));

/* ---------- recently deleted ---------- */
const BINS = { wallet: 'Wallet', budget: 'Allowance', bill: 'Bill', debt: 'Utang', pay: 'Utang payment', goal: 'Savings goal', save: 'Savings', pot: 'Pot', rel: 'Taken out of a pot' };
const binName = x => { const n = id => S[id] ? S[id].del ? (S[id].was || {}).name || (S[id].was || {}).who || 'a deleted one' : S[id].name || S[id].who : 'a deleted one';
  return x.k === 'tx' ? x.t === 'move' ? n(x.w) + ' to ' + n(x.w2) : x.t === 'adj' ? 'Amount set for ' + n(x.w) : x.note || x.sub || x.src || x.cat || 'Money in' : x.k === 'budget' ? short(x.from) + ' to ' + short(x.to) : x.k === 'debt' ? x.who || 'Utang' : x.k === 'pay' ? n(x.debt) : x.k === 'save' ? n(x.goal) : x.k === 'rel' ? n(x.pot) : x.name || BINS[x.k]; };
const binKind = x => x.k === 'tx' ? { out: 'Expense', in: 'Money in', move: 'Transfer', adj: 'Wallet amount' }[x.t] : BINS[x.k];
const binAmt = x => x.k === 'goal' ? x.target : x.k === 'pot' ? x.start : x.k === 'wallet' ? undefined : x.amt;
const binPic = x => pic(x.k === 'tx' ? x.t === 'in' ? 'in' : x.t === 'move' ? 'move' : x.t === 'adj' ? 'wallet' : x.miss ? 'what' : glyph(x.sub, x.cat, x.note) : { wallet: 'wallet', budget: 'cal', bill: 'bill', debt: 'people', pay: 'people', goal: 'goal', save: 'goal', pot: 'jar', rel: 'jar' }[x.k]);
const bringBack = id => {
  const b = C.bringBack(S, id, today()); if (!b) { toast(S[id] && !S[id].del ? 'That one is already back.' : 'That one is already gone for good.'); draw(); return; }
  /* It's worked out again on saving, because a sync may have changed things while the question was open. */
  const save = () => { const n = C.bringBack(S, id, today()); if (!n) return S[id] && !S[id].del ? 'That one is already back. You can close this.' : 'That one is already gone for good. You can close this.'; const r = n.rec; clock = Math.max(clock, S[id].u + 1);
    toast('It\'s back' + (n.linked ? ', with ' + many(n.linked, 'record') + ' in it' : n.skipped ? r.auto ? '. Next one: ' + nice(r.next) : '. It won\'t log itself, since its date has passed' : n.lostPot ? '. Its pot is still deleted, so it isn\'t in one' : r.w && S[r.w] && S[r.w].del ? '. Its wallet is still deleted' : ''), put(...n.recs)); };
  const why = []; if (b.twin) why.push(b.rec.k === 'budget' ? 'You already have an allowance for some of these days (' + binName(b.twin) + '). With both, the app may show the wrong one.' : 'You already have one that looks the same: ' + [binName(b.twin), binAmt(b.twin) ? M(binAmt(b.twin)) : '', b.twin.date ? nice(b.twin.date) : ''].filter(Boolean).join(', ') + '. Bringing this back may count it twice.');
  if (b.saved) why.push(M(b.saved) + ' was saved for this. It comes out of your wallets and your allowance again.');
  if (!why.length) { save(); draw(); return; }
  form('Bring back ' + binName(b.rec) + '?', why.map(t => h('p', null, t)), save, null, 'Bring back');
};
let binMax = 100;
V.trash = () => {
  const l = C.trash(S), now = Date.now(); say('Deleted', l.length ? '= ' + many(l.length, 'thing') + ' you can bring back' : '= nothing here');
  if (!l.length) return [h('div.wrap', null, h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), 'Nothing here. What you delete stays here for 30 days, in case you change your mind.'))];
  const row = x => { const r = x.rec, n = C.daysLeft(x, now, meta.bin), a = binAmt(r); return h('div.row.ic', null, binPic(r), h('b', null, binName(r)), h('small', null, [binKind(r), a ? M(a) : '', r.photo ? 'receipt' : ''].filter(Boolean).join(' | '), h('br'), 'Deleted ' + (d => C.diff(d, today()) > 1 ? short(d) : nice(d).toLowerCase())(C.iso(new Date(Math.min(x.at, now)))) + ', ' + (n ? many(n, 'day') + ' left' : 'goes any day now')), h('div.act', null, h('button.btn.alt.sm', { onclick: () => bringBack(x.id), 'aria-label': 'Bring back ' + binName(r) }, 'Bring back'))); };
  return [h('div.wrap', null, h('p.note', null, 'These don\'t count anywhere. After 30 days they\'re cleared by themselves. Until then, they\'re also in your backups.'), h('div.rows', null, l.slice(0, binMax).map(row)),
    l.length > binMax ? h('div.pad', null, h('button.btn.alt', { onclick: () => { binMax += 200; draw(); } }, 'Show more')) : null,
    h('div.pad', null, h('p.hint', { style: 'padding:0' }, 'Emptying clears ' + (l.length === 1 ? 'the one thing' : l.length === 2 ? 'both things' : 'all ' + l.length.toLocaleString('en-US') + ' things') + ' here for good, on your other device too.'), h('div', null, holdBtn('Empty now', () => { const r = C.emptied(S, l.map(x => x.id)); if (r.length) { C.merge(S, r); for (const x of r) clock = Math.max(clock, x.u); keep(); } toast('Emptied'); draw(); }))))];
};

/* ---------- forms ---------- */
const dlg = $('#dlg'); let dirty = false; dlg.addEventListener('input', () => dirty = true); dlg.addEventListener('cancel', e => { if (shut) { e.preventDefault(); shut(true); } }); dlg.addEventListener('click', e => { if (e.target === dlg && !dirty) dlg.close(); });
const form = (title, body, save, del, word) => {
  dirty = false; const err = h('p.err', { role: 'alert' }), base = { ...S };
  dlg.replaceChildren(h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); let m; formBase = base; try { m = save(); } finally { formBase = null; } if (typeof m === 'string') { err.textContent = m; err.scrollIntoView({ block: 'center' }); return; } const f = e.currentTarget; f.inert = true; work(f.querySelector('[type=submit]'), () => saved, word ? 'Done' : 'Saved', true).then(() => { if (f.isConnected && dlg.open) dlg.close(); if (!dlg.open) draw(); }); } }, h('header', null, h('h2', null, title), h('button', { type: 'button', 'aria-label': 'Close', onclick: () => dlg.close() }, icon('x'))), h('div.pad', null, body, err), h('footer', null, del ? holdBtn('Delete', () => { dlg.close(); const u = del(); toast('Deleted. Kept for 30 days', u); draw(); }) : null, h('button.btn', { type: 'submit' }, word || 'Save'))));
  dlg.showModal(); const a = dlg.querySelector('input,select'); if (a && matchMedia('(min-width:900px)').matches) a.focus(); dlg.scrollTop = 0;
};
const F = (label, el) => h('label.f', null, label, el), money = (v, big) => h('input' + (big ? '.amt' : ''), { inputmode: 'decimal', value: v ? String(v / 100) : '', placeholder: '₱0', autocomplete: 'off' }), date = (v, q) => h('input', { type: 'date', value: v || today(), 'data-q': q });
const wsel = (v, none) => h('select', null, none ? h('option', { value: '' }, none) : null, C.wallets(S, today()).map(w => h('option', { value: w.id, selected: w.id === v, 'data-i': wicon(w), 'data-s': M(w.bal) }, w.name))), check = (v, t) => { const b = h('input', { type: 'checkbox', checked: !!v }); return [b, h('label.c', null, b, t)]; };
const amtOf = e => { const n = C.toCents(e.value || 'x'); return n > 0 && n < 1e12 ? n : 0; };

/* Adding and editing categories. "Where does it go?" is what makes it a category or a subcategory. */
const whereSel = (list, v) => h('select', null, h('option', { value: '', selected: !v, 'data-i': 'plus', 'data-t': 'On its own' }, 'On its own (new category)'), h('optgroup', { label: 'Under a category' }, list.filter(c => c !== 'Missing money').map(c => h('option', { value: c, selected: c === v, 'data-i': glyph(c), 'data-t': c }, 'Under ' + c))));
const newTerm = (cats, name, under) => {
  name = name.replace(/\s+/g, ' ').trim(); if (!name) return 'Give it a name.'; if (name.length > 40) return 'Keep the name under 40 letters.';
  const low = name.toLowerCase(); if (!under) { const c = Object.keys(cats).find(c => c.toLowerCase() === low) || name; return { cat: c, sub: '', recs: [C.catRec(c, '')] }; }
  const u = (cats[under] || []).find(c => c.toLowerCase() === low) || name; return { cat: under, sub: u, recs: [C.catRec(under, u), ...(S[C.catId(under, '')] && !S[C.catId(under, '')].del && !S[C.catId(under, '')].hide ? [] : [C.catRec(under, '')])] };
};
/* Your own order, for the categories ('' as the key) or for what's under one of them. */
const arrange = cat => {
  const r = C.ranked(S, today()), { box, live, fill } = sorter(false), names = (cat ? r.subs[cat] : r.cats).filter(c => c !== 'Missing money'), old = () => (S.set_cats && !S.set_cats.del && S.set_cats.order) || {};
  fill(names.map(n => ({ id: n, name: n })));
  form(cat ? 'Arrange ' + cat : 'Arrange categories', [h('p', null, 'Drag the dots or use the arrows. The three you use most still show at the very top when you add an expense.'), box, live, h('button.btn.alt', { type: 'button', onclick: () => { fill(names.slice().sort((a, b) => a.localeCompare(b)).map(n => ({ id: n, name: n }))); dirty = true; } }, 'Sort A to Z')], () => { toast('Order saved', put({ id: 'set_cats', k: 'set', order: { ...old(), [cat || '']: [...box.children].map(e => e.dataset.id) } })); });
};
const termForm = (cat, sub, under) => {
  const cats = C.cats(S), edit = !!cat, n = h('input', { value: edit ? sub || cat : '', placeholder: 'Milk tea', autocomplete: 'off' }), at = whereSel(Object.keys(cats).filter(c => !edit || sub || c !== cat), edit ? (sub ? cat : '') : under || ''), kids = edit && !sub ? cats[cat].length : 0, used = edit ? C.search(S, '', { cat, sub: sub || undefined }).length : 0, was = edit ? C.typeOf(cat, sub, S) : '', ty = h('select', null, edit ? null : h('option', { value: '' }, 'The usual'), ['Variable', 'Fixed', 'Investment'].map(t => h('option', { value: t, selected: t === was }, t))), [old, oldBox] = check(true, 'Change the ' + many(used, 'expense') + ' already logged too'); oldBox.style.display = 'none'; ty.addEventListener('change', () => oldBox.style.display = used && ty.value !== was ? '' : 'none');
  /* Puts the picked type on the category's record, and on its old expenses if asked. */
  const typed = recs => { if (!ty.value || (edit && ty.value === was)) return recs; const last = recs.find(x => x.k === 'cat' && !x.hide) || C.catRec(cat, sub), m = new Map(recs.map(x => [x.id, x])); m.set(last.id, { ...last, ty: ty.value }); if (edit && old.checked) for (const x of C.search(S, '', { cat, sub: sub || undefined })) m.set(x.id, { ...(m.get(x.id) || x), ty: ty.value }); return [...m.values()]; };
  const recsFor = (recs, to) => typed(recs.sort((a, b) => (b.id === C.catId(to.cat, to.sub)) - (a.id === C.catId(to.cat, to.sub))));
  form(edit ? 'Edit ' + (sub || cat) : 'New category or subcategory', [F('Name', n), kids ? null : F('Where does it go?', at), F('Usually counts as', ty), oldBox, edit ? h('p.hint', { style: 'padding:0' }, used ? 'If you rename or move it, its ' + many(used, 'expense') + ' will follow. If you delete it, they keep the old name and it just leaves the list.' : 'No expenses use this yet.') : h('p.hint', { style: 'padding:0' }, 'Example: Food is a category. Dinner is a subcategory under it.')], () => {
    const r = newTerm(cats, n.value, kids ? '' : at.value); if (typeof r === 'string') return r; if (!edit) { toast('Added ' + (r.sub ? r.cat + ' > ' + r.sub : r.cat), put(...recsFor(r.recs, r))); return; }
    const name = n.value.replace(/\s+/g, ' ').trim(), to = at.value && !kids ? { cat: at.value, sub: r.sub } : { cat: r.cat, sub: '' }; if (to.cat === cat && to.sub === (sub || '') && name === (sub || cat)) { if (ty.value !== was) toast('Saved', put(...typed([C.catRec(cat, sub)]))); return; }
    if (r.sub === name || r.cat === name) { /* exact name */ } else if (to.sub) to.sub = name; else to.cat = name;
    if (!sub && to.sub) { toast('Moved', put(...C.recat(S, { cat, sub: '' }, { cat: to.cat, sub: '' }).filter(x => x.k !== 'cat').map(x => ({ ...x, sub: to.sub })), C.catRec(cat, '', { hide: 1, into: to }), ...typed([C.catRec(to.cat, to.sub)]))); return; }
    toast('Saved', put(...recsFor(C.recat(S, { cat, sub }, to), to)));
  }, edit ? () => put(C.catRec(cat, sub, { hide: 1 })) : null);
};

/* Made-up receipts for the draft only. */
const demoShots = () => [129, 215, 340, 118, 1284].map((a, i) => { const c = h('canvas'), g = c.getContext('2d'); c.width = 300; c.height = 300; g.fillStyle = ['#8d7763', '#5b6f7c', '#a3917a', '#4e5b52', '#7b6a86'][i]; g.fillRect(0, 0, 300, 300); g.translate(150, 160); g.rotate([-.08, .05, .1, -.04, .07][i]); g.fillStyle = '#fbfaf5'; g.fillRect(-85, -130, 170, 290); g.fillStyle = '#222'; g.textAlign = 'center'; g.font = '700 24px sans-serif'; g.fillText('Store ' + (i + 1), 0, -92); g.fillStyle = '#b9b7ae'; for (let y = -66; y < 60; y += 20) { g.fillRect(-66, y, 70 + (y * 7 + 500) % 30, 7); g.fillRect(40, y, 26, 7); } g.fillStyle = '#222'; g.font = '700 28px sans-serif'; g.fillText('\u20b1' + a, 0, 100); return { src: c.toDataURL('image/jpeg', .8) }; });
/* "Who pays for this?" on expenses and bills. */
const paySel = (o, bill) => {
  const pots = C.pots(S), v = o.cov ? 'back' : o.pot && S[o.pot] && !S[o.pot].del ? 'pot:' + o.pot : o.nb ? 'nb' : 'me', whos = [...new Set([...C.covered(S).map(x => x.cov.who), 'Mom', 'Dad'])], done = !bill && o.cov && (C.paidBack(S)[o.id] || 0) > 0;
  const el = h('select', null, [['me', 'Me, from my allowance'], ['back', 'Someone pays me back'], ...pots.map(p => ['pot:' + p.id, p.name + ' pot (' + M(p.left, false) + ' left)']), ['nb', 'Nobody, just don\'t count it']].map(([k, t]) => h('option', { value: k, selected: k === v, 'data-i': k === 'me' ? 'wallet' : k === 'back' ? 'people' : k === 'nb' ? 'x' : 'jar' }, t))), who = h('input', { value: o.cov ? o.cov.who : '', list: 'l-who', placeholder: 'Mom', autocomplete: 'off' }), [now, nowBox] = check(false, 'They already gave me the money (or it was libre)');
  const more = h('div.nw', null, F('Who?', who), bill || done ? null : nowBox, h('p.hint', { style: 'padding:0' }, done ? covText(o) + '.' : 'It waits in Paid back until the money comes.'), h('datalist', { id: 'l-who' }, whos.map(w => h('option', { value: w })))), show = () => more.style.display = el.value === 'back' ? '' : 'none'; el.addEventListener('change', show); show();
  return { box: h('div', { style: 'display:grid;gap:10px' }, F('Who pays for this?', el), more), bad: () => el.value === 'back' && !who.value.trim() ? 'Type who pays you back.' : '', now: () => el.value === 'back' && now.checked, get: () => ({ nb: el.value === 'nb' ? 1 : undefined, pot: el.value.startsWith('pot:') ? el.value.slice(4) : undefined, cov: el.value === 'back' ? { ...(o.cov || {}), who: who.value.trim() } : undefined }) };
};
/* Take photo and Photos, plus drag and paste on a PC. take() gets the picture. */
/* Android may only lend the photo for a moment, so the app copies it once and never goes back to the original. */
const held = async f => { for (let n = 0; n < 3; n++) try { return new Blob([await f.arrayBuffer()], { type: f.type || 'image/jpeg' }); } catch (e) { console.warn('photo: ' + (e && e.message || e)); await new Promise(y => setTimeout(y, 400)); } return null; };
const photoPick = (take, pv, title = 'Receipt photo') => {
  const input = cam => h('input', { type: 'file', accept: 'image/*', capture: cam ? 'environment' : null, hidden: true, 'data-out': true, onchange: async e => { const el = e.target, f = el.files[0]; if (!f) return; const b = await held(f); el.value = ''; if (b) take(b); else toast('That photo couldn\'t be opened. Try picking it again.'); } }), snap = input(true), shot = input(false), onPc = HOST ? HOST.kind === 'windows' : matchMedia('(hover:hover)').matches;
  /* On the phone this opens your recent photos right away. On a PC there is no such sheet, so the app shows its own. */
  const photos = h('button', { type: 'button', 'aria-expanded': 'false', onclick: () => HOST && !onPc ? shot.click() : dropAt(photos, async box => {
    const all = h('button.ph.more', { type: 'button', onclick: () => shot.click() }, icon('file'), h('span', null, 'Browse')), g = h('div.pg2', null, Array.from({ length: 5 }, () => h('span.ph'))); box.append(h('b', null, 'Recent photos'), g);
    let l = []; try { l = HOST ? JSON.parse(await HOST.call('recent')) : demoShots(); } catch (e) {} if (!box.isConnected) return;
    g.replaceChildren(...l.map((p, n) => h('button.ph', { type: 'button', 'aria-label': 'Photo ' + (n + 1), onclick: async () => { try { const t = HOST ? await HOST.call('recentGet', p.id) : p.src; take(new Blob([Uint8Array.from(atob(t.split(',')[1]), c => c.charCodeAt(0))], { type: 'image/jpeg' })); } catch (e) { toast('That photo couldn\'t be opened.'); } } }, h('img', { src: p.src, alt: '' }))), all); if (!HOST) box.append(h('p.hint', { style: 'padding:8px 0 0' }, 'These are samples. On your phone, this opens your real recent photos.')); else if (!l.length) box.append(h('p.hint', { style: 'padding:8px 0 0' }, 'No photos in Pictures or Downloads yet.')); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }) }, icon('img'), 'Photos');
  const shots = h('div.rc', null, h('b.cl', null, title), h('div.two.rb', null, HOST && onPc ? null : h('button', { type: 'button', onclick: () => snap.click() }, icon('cam'), 'Take photo'), photos), onPc ? h('p.hint', { style: 'padding:6px 0 0' }, 'You can also drag a photo here, or paste one with Ctrl + V.') : null, pv);
  /* These live outside the form: on some phones, cancelling a photo picker closes whatever form it is inside. */
  document.querySelectorAll('[data-out]').forEach(e => e.remove()); document.body.append(snap, shot);
  const watch = () => { if (onPc) { const f = dlg.firstChild, img = d => [...(d ? d.files : [])].find(q => q.type.startsWith('image/') || /\.(jpe?g|png|webp|hei[cf])$/i.test(q.name)), paste = e => { if (!f.isConnected || !dlg.open) return document.removeEventListener('paste', paste); const q = img(e.clipboardData); if (q) { e.preventDefault(); take(q); } }; document.addEventListener('paste', paste); f.addEventListener('dragover', e => { e.preventDefault(); shots.classList.add('over'); }); f.addEventListener('dragleave', () => shots.classList.remove('over')); f.addEventListener('drop', e => { e.preventDefault(); shots.classList.remove('over'); take(img(e.dataTransfer)); }); } };
  return { shots, onPc, watch, snap: () => snap.click() };
};
/* ---------- reading receipts, on this device ---------- */
const Scan = (() => {
  const at = HOST ? 'https://app.invalid/read/' : 'read/', jobs = {}; let w = null, up = null, n = 0, nap = 0;
  const get = async (f, as) => { const q = await fetch(at + f); if (!q.ok) throw new Error(f); return q[as || 'arrayBuffer'](); };
  const stop = () => { if (w) w.terminate(); w = up = null; for (const id in jobs) { jobs[id].no(new Error('stopped')); delete jobs[id]; } };
  const start = () => up = up || (async () => {
    const [code, wasm, find, read, chars] = await Promise.all([get('worker.js', 'text'), get('ort.wasm'), get('find.onnx'), get('read.onnx'), get('chars.txt', 'text')]);
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' })); w = new Worker(url);
    await new Promise((yes, no) => { w.onerror = e => { no(new Error(e.message || 'worker')); stop(); }; w.onmessage = m => { const q = m.data, j = jobs[q.id]; if (q.t === 'ready') yes(); else if (!j) { if (q.t === 'bad') no(new Error(q.e)); } else if (q.t === 'part') j.tell(q.p); else { delete jobs[q.id]; q.t === 'done' ? j.yes(q.r) : j.no(new Error(q.e)); } }; w.postMessage({ t: 'start', wasm, find, read, chars }, [wasm, find, read]); });
  })().catch(e => { stop(); throw e; });
  /* It frees its memory a minute after the last receipt. */
  const rest = () => { clearTimeout(nap); nap = setTimeout(() => Object.keys(jobs).length ? rest() : stop(), 60000); };
  return { warm: () => { rest(); start().catch(() => 0); }, read: async (f, tell) => {
    rest(); const b = await createImageBitmap(f), z = Math.min(1, 2000 / Math.max(b.width, b.height)), c = h('canvas'); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data.buffer;
    await start(); const id = ++n; return new Promise((yes, no) => { jobs[id] = { yes, no, tell }; w.postMessage({ t: 'read', id, d, w: c.width, h: c.height, today: today() }, [d]); });
  } };
})();
const smaller = async f => { const b = await createImageBitmap(f), z = Math.min(1, 900 / Math.max(b.width, b.height)), c = h('canvas'); c.width = b.width * z; c.height = b.height * z; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .7); };
/* Some phones save photos as HEIC, which this screen can't open. Android itself can, so it makes a JPG of it first. */
const isHeic = async f => /^ftyp(hei|hev|mif1|msf1)/.test(new TextDecoder('latin1').decode(await f.slice(4, 12).arrayBuffer()));
const openPic = async f => { try { return [f, await smaller(f)]; } catch (e) { if (!await isHeic(f)) throw e; if (!HOST || HOST.kind !== 'android') throw new Error('heic'); const t = await new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result); r.onerror = no; r.readAsDataURL(f); }), g = await HOST.call('jpeg', t.slice(t.indexOf(',') + 1)).catch(() => { throw new Error('heic'); }), b = new Blob([Uint8Array.from(atob(g), c => c.charCodeAt(0))], { type: 'image/jpeg' }); return [b, await smaller(b)]; } };
const cantOpen = e => e && e.message === 'heic' ? 'That\'s a HEIC photo, which this device can\'t open. Save it as a JPG first, or take a screenshot of it.' : 'That photo couldn\'t be opened. Try a JPG or PNG.';
/* Snap a receipt: the photo fills in the amount and the date, and the rest can wait. */
const scanForm = () => {
  let pic1 = '', turn1 = 0, typed = false, dated = false; const a = money(0, true), d = date('', 1), w = wsel(lastWallet), msg = h('p.sm', { role: 'status' }), bar = h('div.sbar', { hidden: true }, h('i')), prev = h('div.sv'), alt = h('div'), twin = h('p.hint', { style: 'padding:0' });
  const check2 = () => { const v = amtOf(a), x = v && C.list(S, 'tx').find(x => x.t === 'out' && x.amt === v && x.date === d.value); twin.textContent = x ? 'You already have ' + M(v) + ' on that day (' + (x.note || x.sub || x.cat) + '). Is it the same one?' : ''; };
  const alts = l => { alt.replaceChildren(l.length ? h('div', null, h('p.hint', { style: 'padding:0 0 7px' }, 'Not that one? Other amounts on it:'), h('div.pl', null, l.map(v => h('button', { type: 'button', onclick: () => { const old = amtOf(a); a.value = String(v / 100); alts(l.map(x => x === v ? old : x).filter(Boolean)); msg.textContent = ''; check2(); } }, M(v))))) : ''); };
  const take = async f => {
    if (!f) return; const me = ++turn1; if (shut) shut(); typed = typed && !!amtOf(a); try { [f, pic1] = await openPic(f); } catch (e) { toast(cantOpen(e)); return; } if (me !== turn1) return;
    /* A new photo starts clean, so an amount from the last one can't stay behind. */ alt.replaceChildren(); twin.textContent = ''; if (!typed) a.value = ''; if (!dated) d.value = today();
    dirty = true; prev.replaceChildren(h('img', { src: pic1, alt: 'Your receipt' }), bar); prev.classList.add('go'); rest.hidden = false; bar.hidden = false; bar.style.setProperty('--p', .04); msg.className = 'sm'; msg.textContent = 'Reading the receipt...'; prev.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    let r = null; try { r = await Scan.read(f, p => { if (me === turn1) bar.style.setProperty('--p', p); }); } catch (e) { console.warn('receipt reader: ' + (e && e.message || e)); } if (me !== turn1 || !prev.isConnected) return; prev.classList.remove('go'); bar.hidden = true;
    if (!r) { msg.textContent = 'This device couldn\'t read it. Type the amount, and the photo is still saved.'; return; }
    if (r.date && !dated) { d.value = r.date; } if (r.amt && !typed) a.value = String(r.amt / 100);
    const both = r.amt && r.date; msg.className = 'sm' + (r.amt && r.amtSure === 2 && r.date ? ' ok' : ' look'); msg.textContent = !r.amt ? 'Couldn\'t find the total. Type it in.' + (r.date ? '' : ' The date is set to today.') : (both ? 'Got the amount and the date.' : 'Got the amount, but no date, so it\'s set to today.') + (r.amtSure === 2 ? '' : ' Give the amount a quick look.'); alts(typed ? [] : r.others); check2();
  };
  a.addEventListener('input', () => { typed = true; check2(); }); d.addEventListener('change', () => { dated = true; check2(); });
  const { shots, watch, snap } = photoPick(take, null, 'Photo of the receipt');
  const save = () => { if (!amtOf(a)) return pic1 ? 'Type how much it was.' : 'Take a photo of the receipt first, or use Expense to type one.'; let photo = pic1 || undefined; if (pic1 && HOST) { photo = uid('p'); HOST.call('photoPut', photo, pic1).catch(() => toast('The photo couldn\'t be saved.')); } lastWallet = w.value || lastWallet; const rec = { id: uid('t'), k: 'tx', t: 'out', amt: amtOf(a), date: d.value, note: '', cat: 'Miscellaneous', sub: '', ty: C.typeOf('Miscellaneous', '', S), w: w.value || undefined, photo }; toast('Saved ' + M(rec.amt), put(rec)); };
  const rest = h('div', { hidden: true, style: 'display:grid;gap:14px' }, F('Amount', a), alt, F('Date', d), F('Paid with', w), twin, h('div.two', null, h('button.btn.alt', { type: 'button', onclick: () => { const m = save(); if (typeof m === 'string') { toast(m); return; } dlg.close(); draw(); scanForm(); } }, 'Save and snap another'), h('button.btn.alt', { type: 'button', onclick: () => { const now = { t: 'out', amt: amtOf(a), date: d.value, w: w.value, pic: pic1 }; dlg.close(); txForm(null, now); } }, 'Add more details')));
  form('Receipt', [shots, h('div', null, prev, msg), rest], save); watch(); if (!HOST || HOST.kind === 'windows') msg.textContent = 'Pick a photo and the app fills in the amount and date. It\'s read on this device and never sent anywhere.'; else msg.textContent = 'The app fills in the amount and date from the photo. It\'s read on your phone and never sent anywhere.'; if (!HOST || HOST.kind === 'windows') Scan.warm(); /* on a phone it waits for the photo, so the camera gets the memory */
  if (HOST ? HOST.kind !== 'windows' : matchMedia('(pointer:coarse)').matches) snap();
};
const txForm = (x, pre) => {
  const kind = x ? x.t : pre.t; x = x || null; const o = x || { t: kind, date: today(), w: lastWallet, ...pre };
  const a = money(o.amt, true), d = date(o.date, 1), w = wsel(o.w, x && !x.w ? 'No wallet' : ''), note = h('input', { value: o.note || '', placeholder: kind === 'in' ? 'Allowance from mom' : 'What was it?', autocomplete: 'off' }), nice0 = { out: 'expense', in: 'money in', move: 'transfer' }[kind], del = x ? () => drop(x.id) : null, title = (x ? 'Edit ' : 'New ') + nice0;
  const common = () => ({ ...(x || {}), id: x ? x.id : uid('t'), k: 'tx', t: kind, amt: amtOf(a), date: d.value, note: note.value.trim() });
  if (kind === 'move') {
    const w2 = wsel(o.w2 || 'w_cash'), fee = money(o.fee);
    return form(title, [F('Amount', a), h('div.two', null, F('From', w), F('To', w2)), h('div.two', null, F('Fee, if any', fee), F('Date', d)), F('Note', note), h('p.hint', { style: 'padding:0' }, 'Moving money between your own wallets doesn\'t count as spending.')], () => { if (!amtOf(a)) return 'Type how much you moved.'; if (w.value === w2.value) return 'Pick two different wallets.'; if (!d.value) return 'Pick a date.'; toast('Saved', put({ ...common(), w: w.value, w2: w2.value, fee: amtOf(fee) || undefined })); }, del);
  }
  if (kind === 'in') {
    const pots = C.pots(S), start = x ? (x.alloc ? 'back' : x.pot ? 'pot' : 'plain') : pre.why || 'plain', why = h('select', null, [['plain', 'Just money in'], ...(x ? [] : [['allow', 'My allowance']]), ['back', 'Paying me back for something'], ['pot', 'For one thing only (a pot)']].map(([k, t]) => h('option', { value: k, selected: k === start, 'data-i': { plain: 'in', allow: 'cal', back: 'people', pot: 'jar' }[k] }, t)));
    const until = date(C.addDays(today(), 30)), wait = C.covered(S).map(y => x && x.alloc && x.alloc[y.id] ? { ...y, left: y.left + x.alloc[y.id] } : y).filter(y => y.left > 0 || (x && x.alloc && x.alloc[y.id])), sum0 = h('p', { 'aria-live': 'polite', style: 'font-weight:700' }), touched = { on: !!(x && x.alloc) };
    const boxes = wait.map(y => { const [c, el] = check(x && x.alloc ? x.alloc[y.id] : pre && pre.ids && pre.ids.includes(y.id), h('span', null, (y.note || y.sub || y.cat) + ', ' + short(y.date) + ' (' + y.cov.who + ')')); el.append(h('b', { style: 'margin-left:auto' }, M(y.left))); return { y, c, el }; }), picked = () => boxes.filter(q => q.c.checked).map(q => q.y);
    const calc = () => { const m = amtOf(a), p = picked(), q = C.spread(p, m); sum0.textContent = !m || !p.length ? '' : q.extra ? M(q.extra) + ' extra. It just stays as money in.' : q.short ? M(q.short) + ' short. That part keeps waiting.' : 'Exact match.'; };
    a.addEventListener('input', () => { if (!touched.on) { const ids = C.exact(wait, amtOf(a)); if (ids.length) boxes.forEach(q => q.c.checked = ids.includes(q.y.id)); else boxes.forEach(q => q.c.checked = false); } calc(); }); boxes.forEach(q => q.c.addEventListener('change', () => { touched.on = true; calc(); }));
    if (pre && pre.ids) { touched.on = true; if (!a.value) a.value = String(picked().reduce((n, y) => n + y.left, 0) / 100); } calc();
    const pot = h('select', null, pots.map(p => h('option', { value: p.id, selected: p.id === o.pot }, p.name)), h('option', { value: 'new', selected: !pots.length || !!(pre && pre.newPot) }, '+ New pot')), pn = h('input', { placeholder: 'Wifi for the condo', autocomplete: 'off' }), pe = money(0), [inside, insideBox] = check(x && x.hist, 'I already have this money, don\'t add it to my wallet again'), np = h('div', { style: 'display:grid;gap:10px' }, F('What is it for?', pn), F('How much a month, about?', pe));
    const parts = { allow: h('div', null, F('Has to last until', until)), back: h('div.nw', null, h('b', null, 'What does it cover?'), boxes.length ? boxes.map(q => q.el) : h('p.hint', { style: 'padding:0' }, 'Nothing is waiting. First open the expense and pick "Someone pays me back".'), sum0), pot: h('div.nw', null, F('Which pot?', pot), np, insideBox) }, show = () => { for (const k in parts) parts[k].style.display = why.value === k ? '' : 'none'; np.style.display = pot.value === 'new' ? 'grid' : 'none'; }; why.addEventListener('change', show); pot.addEventListener('change', show); show();
    return form(title, [F('Amount', a), F('What is this money?', why), Object.values(parts), F('From', note), h('div.two', null, F('Goes into', w), F('Date', d))], () => {
      if (!amtOf(a)) return 'Type how much you got.'; if (!d.value) return 'Pick a date.'; const k = why.value, rec = { ...common(), w: w.value || undefined, alloc: undefined, pot: undefined }, r = [rec]; if (!x || x.pot) rec.hist = undefined;
      if (k === 'allow') { if (!(until.value > d.value)) return 'Pick an end date after the start.'; r.push({ id: uid('b'), k: 'budget', amt: rec.amt, from: d.value, to: until.value }); }
      if (k === 'back') { const p = picked(); if (!p.length) return 'Check what it covers.'; rec.alloc = C.spread(p, rec.amt).alloc; if (!rec.note) rec.note = p[0].cov.who + ' paid me back'; }
      if (k === 'pot') { if (pot.value === 'new') { if (!pn.value.trim()) return 'Type what the pot is for.'; const id = uid('o'); r.push({ id, k: 'pot', name: pn.value.trim(), each: amtOf(pe) || undefined }); rec.pot = id; } else rec.pot = pot.value; if (inside.checked) rec.hist = 1; if (!rec.note) rec.note = 'For ' + (pot.value === 'new' ? pn.value.trim() : S[pot.value].name); }
      toast('Saved', put(...r)); if (k === 'pot' || (k === 'back' && view !== 'back')) setTimeout(() => go(k === 'pot' ? 'pots' : 'back'));
    }, del);
  }
  /* Its own copy, because new categories get added while the form is open. */ const ranks0 = C.ranked(S, today()), rank = { ...ranks0, cats: [...ranks0.cats], subs: Object.fromEntries(Object.entries(ranks0.subs).map(([k, v]) => [k, [...v]])) }, cats = rank.subs, list = (id, v) => h('datalist', { id }, v.map(y => h('option', { value: y }))), type = h('select', null, ['Variable', 'Fixed', 'Investment'].map(t => h('option', { value: t, selected: (o.ty || C.typeOf(o.cat, o.sub, S)) === t }, t)));
  /* Food starts on the meal for this time of day. Everything else starts on what you pick most. */
  const usual = c => { const hr = new Date().getHours(), meal = hr < 10 ? 'Breakfast' : hr < 15 ? 'Lunch' : hr < 18 ? 'Snacks' : 'Dinner'; return (cats[c] || []).includes(meal) ? meal : (rank.topSubs[c] || [])[0] || ''; };
  let cat = o.cat || rank.top[0] || 'Food', sub = x ? o.sub || '' : o.sub || usual(cat), own = !!o.cat, adding = '', fresh = [], ownType = !!o.ty; type.addEventListener('change', () => ownType = true);
  if (!cats[cat]) { cats[cat] = []; rank.cats.push(cat); } if (sub && !cats[cat].includes(sub)) cats[cat].push(sub);
  const first = { cat, sub }, pickBox = h('div.pk'), order = [...rank.top, ...rank.cats.filter(v => !rank.top.includes(v))]; let openP = false, look = '';
  const choose = (c, u) => { own = true; dirty = true; adding = ''; openP = false; if (!cats[c]) { cats[c] = []; rank.cats.push(c); } if (!order.includes(c)) order.push(c); cat = c; sub = u; };
  const pickNew = what => {
    const i = h('input', { placeholder: 'Milk tea', autocomplete: 'off' }), at = whereSel(rank.cats, what === 'cat' ? '' : cat), msg = h('p.err', { role: 'alert' });
    const ok = () => { const r = newTerm(cats, i.value, at.value); if (typeof r === 'string') { msg.textContent = r; i.focus(); return; } fresh.push(...r.recs); if (r.sub && !cats[r.cat].includes(r.sub)) cats[r.cat].push(r.sub); choose(r.cat, r.sub); paint('.cp'); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); return h('div.nw', null, F('Name', i), F('Where does it go?', at), msg, h('button.btn', { type: 'button', onclick: ok }, 'Add it'));
  };
  /* The usual picks in one tap. Tap the box for every category, then what kind. */
  const quick = (() => { const m = usual('Food'), l = cats.Food && m ? [['Food', m]] : []; for (const p of rank.pairs) if (l.length < 6 && p[1] && !l.some(q => q[0] === p[0] && q[1] === p[1])) l.push(p); return l; })();
  const grid = () => {
    const search = h('input', { type: 'search', value: look, placeholder: 'Search dinner, wifi, laundry', 'aria-label': 'Search categories', autocomplete: 'off' }), body = h('div'), list = h('div.cg'); let on = '';
    const take = (c, u) => { choose(c, u); paint('.cp'); };
    const tiles = back => {
      const cols = Math.max(2, Math.floor((list.clientWidth || 340) / 108)), at = order.indexOf(on), end = at < 0 ? -1 : Math.min(order.length, (Math.floor(at / cols) + 1) * cols) - 1; list.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
      const kids = order.map(v => h('button.ct' + (v === cat ? '.now' : ''), { type: 'button', 'aria-expanded': String(v === on), 'data-c': v, onclick: () => { if (!(cats[v] || []).length) return take(v, ''); on = on === v ? '' : v; tiles(v); } }, icon(glyph(v)), h('span', null, v)));
      kids.push(h('button.ct.add', { type: 'button', onclick: () => { adding = 'cat'; paint('input'); } }, icon('plus'), h('span', null, 'New')));
      if (at >= 0) { const top = rank.topSubs[on] || [], subs = [...top, ...cats[on].filter(u => !top.includes(u))]; kids.splice(end + 1, 0, h('div.cs', { role: 'group', 'aria-label': 'Kinds of ' + on, style: '--n:' + (at % cols + .5) / cols * 100 + '%' }, subs.map(u => h('button', { type: 'button', 'aria-pressed': String(on === cat && u === sub), onclick: () => take(on, u) }, u)), h('button', { type: 'button', 'aria-pressed': String(on === cat && !sub), onclick: () => take(on, '') }, 'Just ' + on), h('button.lnk', { type: 'button', onclick: () => { cat = on; adding = 'sub'; paint('input'); } }, '+ New'))); }
      list.replaceChildren(...kids); if (back) { const e = [...list.querySelectorAll('.ct')].find(e => e.dataset.c === back); e.focus({ preventScroll: true }); const p = list.querySelector('.cs'); if (p) p.scrollIntoView({ block: 'nearest' }); }
    };
    const show = () => {
      if (!look.trim()) { body.replaceChildren(list); tiles(); return; } const f = C.findCat(cats, look).slice(0, 8);
      body.replaceChildren(f.length ? h('div.fd', null, f.map(q => h('button', { type: 'button', onclick: () => take(q.cat, q.sub || '') }, icon(glyph(q.sub, q.cat)), h('span', null, q.sub || 'Just ' + q.cat), q.sub ? h('small', null, q.cat) : ''))) : h('p.hint', { style: 'padding:12px 0' }, 'None like that. Clear the search and tap New to add it.'));
    };
    search.addEventListener('input', () => { look = search.value; show(); }); search.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const f = body.querySelector('.fd button'); if (f) f.click(); } });
    requestAnimationFrame(() => { show(); const p = pickBox.querySelector('.cl'); if (p) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); }); return h('div.cp-in', null, h('div.sq', null, icon('search'), search), body);
  };
  const paint = focus => {
    if (!ownType) type.value = C.typeOf(cat, sub, S);
    pickBox.replaceChildren(h('div', null, h('b.cl', null, 'Category'),
      h('button.cp', { type: 'button', 'aria-expanded': String(openP), 'aria-label': 'Category: ' + cat + (sub ? ', ' + sub : '') + '. Change', onclick: () => { openP = !openP; adding = ''; look = ''; paint('.cp'); } }, pic(glyph(sub, cat)), h('span', null, h('b', null, sub || cat), sub ? h('small', null, cat) : ''), icon('down')),
      adding ? h('div.cp-in', null, pickNew(adding), h('button.lnk', { type: 'button', onclick: () => { adding = ''; openP = true; paint('.cp'); } }, 'Back to the list')) : openP ? grid() : h('div.cq', { role: 'group', 'aria-label': 'Your usual ones' }, quick.map(([c, u]) => h('button', { type: 'button', 'aria-pressed': String(c === cat && u === sub), onclick: () => { choose(c, u); paint('.cq [aria-pressed=true]'); } }, icon(glyph(u, c)), u)))));
    if (focus) { const e = pickBox.querySelector(focus); if (e) e.focus({ preventScroll: focus !== 'input' }); }
  };
  pickBox.addEventListener('keydown', e => { if (e.key === 'Escape' && (openP || adding)) { e.preventDefault(); e.stopPropagation(); openP = false; adding = ''; paint('.cp'); } });
  paint();
  note.addEventListener('input', () => { if (own) return; let g = C.guess(S, note.value, new Date().getHours()); if (g.unsure) g = first; if (g.cat === cat && g.sub === sub) return; cat = g.cat; sub = g.sub; if (!cats[cat]) { cats[cat] = []; rank.cats.push(cat); } if (sub && !cats[cat].includes(sub)) cats[cat].push(sub); if (!openP && !adding) paint(); });
  const known = C.details(S), dets = h('div', { style: 'display:grid;gap:8px' });
  const addDet = (k, v) => { const kn = h('input', { value: k || '', list: 'l-det', placeholder: 'Name', 'aria-label': 'Name of the note', autocomplete: 'off' }), vid = 'l' + uid('v'), dl = h('datalist', { id: vid }), vn = h('input', { value: v || '', list: vid, placeholder: 'Anything', 'aria-label': 'Note', autocomplete: 'off' }), fill = () => dl.replaceChildren(...(known[kn.value] || []).map(y => h('option', { value: y }))); fill(); kn.addEventListener('input', fill); const r = h('div.det', null, kn, vn, h('button', { type: 'button', 'aria-label': 'Remove note', onclick: () => r.remove() }, icon('x')), dl); dets.append(r); return kn; };
  for (const k in o.f || {}) addDet(k, o.f[k]); if (!x) for (const k of ['Place', 'With']) addDet(k, '');
  const payer = paySel(o);
  let photo = o.photo, fresh1 = (pre && pre.pic) || '', pv = h('div'); const showPic = async () => { let src = fresh1 || photo || ''; if (HOST && src.startsWith('p_')) { src = await HOST.call('photoGet', src).catch(() => ''); if (!src) { pv.replaceChildren(h('p.hint', { style: 'padding:0' }, 'This photo is on your other device. It comes over the next time they sync.')); return; } } pv.replaceChildren(src ? h('div', null, h('img.pic', { src, alt: 'Receipt' }), h('div', null, h('button.lnk', { type: 'button', onclick: () => { photo = undefined; fresh1 = ''; dirty = true; showPic(); } }, 'Remove photo'))) : ''); }; showPic();
  /* A receipt added here fills in the amount and date too, but only while they're still empty or untouched. */
  let dayPicked = !!x || !!(pre && pre.date); d.addEventListener('change', () => dayPicked = true);
  let turn2 = 0; const take = async f => { if (!f) return; const me = ++turn2; try { const [g, p] = await openPic(f); if (me !== turn2) return; f = g; fresh1 = p; } catch (z) { toast(cantOpen(z)); return; } if (shut) shut(); showPic(); dirty = true; if (x || amtOf(a)) return; try { const r = await Scan.read(f, () => 0); if (me !== turn2 || !r.amt || amtOf(a) || !a.isConnected) return; a.value = String(r.amt / 100); if (r.date && !dayPicked) d.value = r.date; a.dispatchEvent(new Event('input', { bubbles: true })); toast('Read ' + M(r.amt) + ' from the receipt. Check that it\'s right.'); } catch (z) {} };
  const { shots, onPc, watch } = photoPick(take, pv);
  form(title, [F('Amount', a), F('What was it?', note), pickBox, h('div.two', null, F('Paid with', w), F('Date', d)), payer.box, h('div', null, h('b', { style: 'font-size:14px' }, 'Little notes'), h('p.hint', { style: 'padding:0 0 8px' }, 'Anything you want to remember. You can search all of it.'), dets, h('button.btn.alt.sm', { type: 'button', style: 'margin-top:8px', onclick: () => addDet().focus() }, 'Add a note')), shots, F('Counts as', type), list('l-det', [...new Set([...Object.keys(known), 'Place', 'With', 'Reason', 'Mood', 'Order number'])])], () => {
    if (!amtOf(a)) return 'Type how much it was.'; if (adding) return 'Tap Add it to save the new one first, or go back to the list.'; if (!d.value) return 'Pick a date.'; const f = {}; for (const r of dets.children) { const [k, v] = r.querySelectorAll('input'); if (v.value.trim()) f[k.value.trim() || 'Note'] = v.value.trim(); }
    lastWallet = w.value || lastWallet;
    const pb = payer.bad(); if (pb) return pb; if (fresh1) { if (HOST) { photo = uid('p'); HOST.call('photoPut', photo, fresh1).catch(() => toast('The photo couldn\'t be saved.')); } else photo = fresh1; } const rec = { ...common(), cat, sub, miss: cat === 'Missing money' ? 1 : undefined, ty: type.value, w: w.value || undefined, ...payer.get(), f: Object.keys(f).length ? f : undefined, photo };
    toast('Saved ' + M(rec.amt), put(...fresh, rec, ...(payer.now() ? [{ id: uid('t'), k: 'tx', t: 'in', amt: rec.amt, date: rec.date, note: rec.cov.who + ' covered ' + (rec.note || rec.sub || rec.cat), w: rec.w, alloc: { [rec.id]: rec.amt } }] : [])));
  }, del);
  watch();
};
const walletForm = (w, bank) => {
  const o = w || {}, places = [].concat(...Object.values(C.PLACES)), n = h('input', { value: o.name || '', list: 'l-pl', placeholder: 'Pick or type any name', autocomplete: 'off' }), a = money(0, true), r = h('input', { inputmode: 'decimal', value: o.rate || '', placeholder: '0' }), cred = h('select', null, h('option', { value: 'month', selected: o.cred !== 'day' }, 'At month end'), h('option', { value: 'day', selected: o.cred === 'day' }, 'Every day')), [tax, taxBox] = check(w ? o.tax : true, 'Take off the 20% tax on interest');
  form(w ? 'Edit ' + o.name : bank ? 'Add a bank' : 'Add a wallet or bank', [F('Name', n), w ? null : F('How much is in it now?', a), h('div.two', null, F('Interest, % a year', r), F('Added', cred)), taxBox, h('p.hint', { style: 'padding:0' }, 'Leave interest at 0 for cash and e-wallets. The rate is on your bank\'s app or website.'), h('datalist', { id: 'l-pl' }, places.map(p => h('option', { value: p })))], () => {
    const rate = Number(r.value || 0); if (!n.value.trim()) return 'Give it a name.'; if (!(rate >= 0 && rate <= 100)) return 'Type the rate as a number, like 3.5.'; if (!w && a.value.trim() && !(Math.abs(C.toCents(a.value)) < 1e12)) return 'Type the amount as a number.';
    const id = w ? w.id : uid('w'), changed = w && ((w.rate || 0) !== rate || !!w.tax !== tax.checked || (w.cred || 'month') !== cred.value), cur = w ? C.balances(S, today())[id] : C.toCents(a.value || '0'), recs = [{ ...(w || { o: 5 }), id, k: 'wallet', name: n.value.trim(), rate: rate || undefined, tax: rate && tax.checked ? 1 : undefined, cred: rate ? cred.value : undefined }];
    /* A new rate starts from today, so what was already earned stays. */
    if (!w || changed) recs.push({ id: uid('t'), k: 'tx', t: 'adj', w: id, amt: cur, date: today() }); toast('Saved', put(...recs));
  }, w ? () => drop(w.id) : null);
};
/* Sets a wallet to its real amount. A shortfall can be logged as missing money; it's stamped just before the new amount, so it isn't taken off twice. */
const settle = (w, real, log) => { const gap = w.bal - real, c = stamp(), r = []; if (gap > 0 && log) r.push({ id: uid('t'), c, k: 'tx', t: 'out', amt: gap, date: today(), cat: 'Missing money', sub: 'Forgot to log', note: 'Missing from ' + w.name, w: w.id, miss: 1 }); r.push({ id: uid('t'), c: c + 1, k: 'tx', t: 'adj', w: w.id, amt: real, date: today() }); return r; };
const gapText = g => g > 0 ? M(g) + ' is missing' : g < 0 ? M(-g) + ' more than expected' : 'Matches';
const setForm = w => countForm([w]);
const countForm = only => {
  const ws = only || C.wallets(S, today()), [log, box] = check(true, 'Log what\'s missing as Missing money'), tot = h('p', { 'aria-live': 'polite', style: 'font-weight:700' }), rows = ws.map(w => { const a = money(0); a.placeholder = 'App says ' + M(w.bal); const g = h('small', { style: 'font-weight:400;color:var(--mut)' }, 'App says ' + M(w.bal)); return { w, a, g, el: h('label.f', null, h('span', { style: 'font-size:16px' }, w.name), a, g) }; });
  const val = r => { if (!r.a.value.trim()) return null; const n = C.toCents(r.a.value); return Math.abs(n) < 1e12 ? n : NaN; }, calc = () => { let m = 0; for (const r of rows) { const v = val(r); r.g.textContent = v === null ? 'App says ' + M(r.w.bal) : isNaN(v) ? 'Type a number' : gapText(r.w.bal - v); if (v !== null && !isNaN(v)) m += Math.max(0, r.w.bal - v); } tot.textContent = m ? M(m) + ' went missing in all.' : ''; };
  rows.forEach(r => r.a.addEventListener('input', calc));
  form(only ? 'Update ' + only[0].name : 'Count my money', [h('p', null, 'Type what\'s really there.' + (only ? '' : ' Skip any you didn\'t check.')), rows.map(r => r.el), tot, box], () => { const r = rows.filter(x => val(x) !== null); if (!r.length) return 'Type at least one amount.'; if (r.some(x => isNaN(val(x)))) return 'Type the amounts as numbers.'; const m = r.reduce((n, x) => n + Math.max(0, x.w.bal - val(x)), 0); toast(m && log.checked ? 'Updated. ' + M(m) + ' logged as missing.' : 'Updated', put(...r.flatMap(x => settle(x.w, val(x), log.checked)))); });
};
const writeOff = x => form(x.who + ' won\'t pay', [h('p', null, 'This closes the ' + M(x.left) + ' and counts it as missing money. If you set a cushion, it comes out of that first.'), h('p.hint', { style: 'padding:0' }, 'The money already left your wallet when you lent it, so your wallets don\'t change.')], () => { toast('Closed', put({ id: uid('p'), k: 'pay', debt: x.id, amt: x.left, date: today() }, { id: uid('t'), k: 'tx', t: 'out', amt: x.left, date: today(), cat: 'Missing money', sub: 'Unpaid utang', note: x.who + ' didn\'t pay' + (x.note ? ': ' + x.note : ''), miss: 1 })); });
const budgetForm = b => { const o = b || {}, a = money(o.amt, true), f = date(o.from), t = date(o.to || C.addDays(today(), 30)), cu = money(o.cush); form(b ? 'Edit allowance' : 'New allowance', [F('How much?', a), h('div.two', null, F('From', f), F('Has to last until', t)), F('Cushion for missing money and unpaid utang', cu), h('p.hint', { style: 'padding:0' }, 'Optional. The app hides this much from what you can spend, and uses it when money goes missing.')], () => { if (!amtOf(a)) return 'Type how much you got.'; if (amtOf(cu) >= amtOf(a)) return 'The cushion has to be smaller than the allowance.'; if (!f.value || !(t.value >= f.value)) return 'Pick an end date after the start.'; toast('Saved', put({ ...o, id: o.id || uid('b'), k: 'budget', amt: amtOf(a), cush: amtOf(cu) || undefined, from: f.value, to: t.value })); }, b ? () => drop(b.id) : null); };
const billForm = b => {
  const o = b || {}, n = h('input', { value: o.name || '', placeholder: 'Meralco, Wi-Fi, Spotify', autocomplete: 'off' }), a = money(o.amt), d = date(o.next), e = h('select', null, [['month', 'Every month'], ['week', 'Every week'], ['year', 'Every year'], ['once', 'Just once']].map(([v, t]) => h('option', { value: v, selected: o.every === v }, t))), w = wsel(o.w || lastWallet), payer = paySel(o, true), [auto, autoBox] = check(o.auto, 'Log it by itself on the due date. Best for bills that are always the same amount.'), ty = h('select', null, [['', 'The usual'], ['Variable', 'Variable (amount changes)'], ['Fixed', 'Fixed (same every time)'], ['Investment', 'Investment']].map(([v, t]) => h('option', { value: v, selected: (o.ty || '') === v }, t))), rem = h('select', null, [[1, '1 day before'], [3, '3 days before'], [7, '1 week before'], [0, 'Only on the day']].map(([v, t]) => h('option', { value: v, selected: (o.rem === undefined ? 1 : o.rem) === v }, t)));
  form(b ? 'Edit bill' : 'New bill', [F('Bill', n), h('div.two', null, F('Around how much?', a), F('Next due', d)), h('div.two', null, F('Repeats', e), F('Remind me', rem)), h('div.two', null, F('Paid with', w), F('Counts as', ty)), payer.box, autoBox, h('p.hint', { style: 'padding:0' }, 'Not sure how much it\'ll be? Leave the amount empty. You still get the reminder, and nothing is set aside.')], () => { if (!n.value.trim()) return 'Give the bill a name.'; if (!d.value) return 'Pick the due date.'; const pb = payer.bad(); if (pb) return pb; if (auto.checked && !amtOf(a)) return 'Type the amount so it can log itself.'; const g = C.guess(S, n.value, 12); toast('Saved', put({ ...o, id: o.id || uid('l'), k: 'bill', name: n.value.trim(), amt: amtOf(a), next: d.value, day: C.day(d.value).getDate(), every: e.value, rem: +rem.value, ty: ty.value || undefined, w: w.value, cat: g.unsure ? 'Bills' : g.cat, sub: g.unsure ? '' : g.sub, auto: auto.checked ? 1 : undefined, ...payer.get() })); }, b ? () => drop(b.id) : null);
};
const payBill = b => { const a = money(b.amt, true), w = wsel(b.w), d = date('', 1); form('Pay ' + b.name, [F('How much was it?', a), h('div.two', null, F('Paid with', w), F('Date', d))], () => { if (!amtOf(a)) return 'Type how much it was.'; if (!d.value) return 'Pick a date.'; const id = C.payId(b), was = S[id], paid = was && !was.del; if (S[b.id].next !== b.next && (paid || C.list(S, 'tx').some(x => x.bill === b.id && !formBase[x.id]))) return b.name + ' is already marked paid for ' + short(b.next) + '. You can close this.';
  const u = put({ ...C.billTx(S, b, { amt: amtOf(a), date: d.value, w: w.value }), id: paid ? uid('t') : id }, { ...S[b.id], next: b.every === 'once' ? '' : C.nextDue(b, b.next), amt: b.auto || !b.amt ? b.amt : amtOf(a) }); toast(b.name + ' paid', () => { u(); if (S[id].del) S[id].undo = 1; keep(); }); }); };
const debtForm = (x, p) => { const o = p || { dir: 'owed', w: lastWallet }, dir = h('select', null, h('option', { value: 'owed', selected: o.dir === 'owed' }, 'They owe me'), h('option', { value: 'owe', selected: o.dir === 'owe' }, 'I owe them')), who = h('input', { value: o.who || '', placeholder: 'Name', autocomplete: 'off' }), a = money(o.amt, true), n = h('input', { value: o.note || '', placeholder: 'What for?', autocomplete: 'off' }), w = wsel(o.w), d = date(o.date, 1); form('New utang', [F('Amount', a), h('div.two', null, F('Which way?', dir), F('Who?', who)), F('Note', n), h('div.two', null, F('Wallet', w), F('Date', d))], () => { if (!amtOf(a)) return 'Type how much.'; if (!who.value.trim()) return 'Type who it is.'; if (!d.value) return 'Pick a date.'; toast('Saved', put({ id: uid('d'), k: 'debt', dir: dir.value, who: who.value.trim(), amt: amtOf(a), note: n.value.trim(), w: w.value, date: d.value })); }); };
const payDebt = x => { const a = money(x.left, true), w = wsel(x.w); form(x.dir === 'owed' ? x.who + ' paid you' : 'You paid ' + x.who, [F('How much?', a), F('Wallet', w), h('p.hint', { style: 'padding:0' }, M(x.left) + ' is left.')], () => { if (!amtOf(a)) return 'Type how much.'; if (amtOf(a) > x.left) return 'That\'s more than what\'s left (' + M(x.left) + ').'; toast('Saved', put({ id: uid('p'), k: 'pay', debt: x.id, amt: amtOf(a), w: w.value, date: today() })); }); };
const potForm = p => { if (!p) return newPotForm(); const n = h('input', { value: p.name, autocomplete: 'off' }), e = money(p.each); form('Edit ' + p.name, [F('What is it for?', n), F('How much a month, about?', e), h('p.hint', { style: 'padding:0' }, 'Deleting a pot keeps its records. They just stop belonging to it.')], () => { if (!n.value.trim()) return 'Type what it\'s for.'; toast('Saved', put({ ...p, name: n.value.trim(), each: amtOf(e) || undefined })); }, () => put({ id: p.id, del: 1, links: [...C.list(S, 'tx'), ...C.list(S, 'bill')].filter(x => x.pot === p.id).map(x => x.id) }, ...C.list(S, 'tx').filter(x => x.pot === p.id).map(x => ({ ...x, pot: undefined, nb: x.t === 'out' ? 1 : undefined })), ...C.bills(S).filter(x => x.pot === p.id).map(x => ({ ...x, pot: undefined, nb: 1 })))); };
const newPotForm = () => { const n = h('input', { placeholder: 'Wifi for the condo', autocomplete: 'off' }), a = money(0, true), e = money(0); form('New pot', [F('How much is in it now?', a), F('What is it for?', n), F('How much a month, about?', e), h('p.hint', { style: 'padding:0' }, 'Use this for money you already have. If someone is giving it to you now, use Money in instead.')], () => { if (!amtOf(a)) return 'Type how much is in it.'; if (!n.value.trim()) return 'Type what it\'s for.'; toast('Saved', put({ id: uid('o'), k: 'pot', name: n.value.trim(), start: amtOf(a), each: amtOf(e) || undefined })); }); };
const relForm = p => { const a = money(p.left, true), b = C.budgetNow(S, today()), [al, box] = check(!!b, 'Add it to my current allowance'); form('Take out of ' + p.name, [F('How much?', a), b ? box : null, h('p.hint', { style: 'padding:0' }, 'For when there\'s extra, like after switching to a cheaper plan. Your wallets don\'t change.')], () => { if (!amtOf(a)) return 'Type how much.'; if (amtOf(a) > p.left) return 'There\'s only ' + M(p.left) + ' in it.'; toast('Took out ' + M(amtOf(a)), put({ id: uid('r'), k: 'rel', pot: p.id, amt: amtOf(a), date: today() }, ...(b && al.checked ? [{ ...S[b.id], amt: b.amt + amtOf(a) }] : []))); }); };
const goalForm = g => { const o = g || {}, n = h('input', { value: o.name || '', placeholder: 'New keyboard', autocomplete: 'off' }), a = money(o.target, true); form(g ? 'Edit goal' : 'New goal', [F('Saving for', n), F('How much do you need?', a)], () => { if (!n.value.trim()) return 'Give it a name.'; if (!amtOf(a)) return 'Type how much you need.'; toast('Saved', put({ ...o, id: o.id || uid('g'), k: 'goal', name: n.value.trim(), target: amtOf(a) })); }, g ? () => drop(g.id) : null); };
const saveForm = g => { const a = money(0, true), w = wsel(lastWallet); form('Save for ' + g.name, [F('How much?', a), F('Taken from', w), h('p.hint', { style: 'padding:0' }, 'This comes out of that wallet and out of your allowance.')], () => { if (!amtOf(a)) return 'Type how much.'; toast('Saved', put({ id: uid('s'), k: 'save', goal: g.id, amt: amtOf(a), w: w.value, date: today() })); }); };

/* ---------- frame ---------- */
const TITLE = { seek: 'Search', look: 'Dark mode', home: 'TrackMeManny', records: 'Records', wallets: 'Wallets', wallet: 'Wallet', more: 'Everything', banks: 'Banks', allowance: 'Allowance', missing: 'Missing money', bills: 'Bills', utang: 'Utang', goals: 'Savings goals', recap: 'Monthly recap', terms: 'Categories', setup: 'Set up', backup: 'Backup', back: 'Paid back', pots: 'Pots', year: 'Yearly summary', files: 'Sheet in and out', devices: 'Phone and PC', lock: 'Lock', friends: 'Share with friends', trash: 'Recently deleted' };
const TABS = [['home', 'Home', 'home'], ['records', 'Records', 'list'], null, ['wallets', 'Wallets', 'wallet'], ['more', 'Everything', 'grid']];
const app = $('#app'), ring = open => { app.classList.toggle('open', open); $('#plus').setAttribute('aria-expanded', String(open)); $('#plus').setAttribute('aria-label', open ? 'Close' : 'Add something'); if (open) $('#ring .big').focus(); };
const RING = [['Utang', 'people', () => debtForm()], ['Transfer', 'move', () => txForm(null, { t: 'move' })], ['Expense', 'out', () => txForm(null, { t: 'out' })], ['Money in', 'in', () => txForm(null, { t: 'in' })], ['Receipt', 'cam', () => scanForm()], ['Bill', 'bill', () => go('bills')]];
const ORDER = [174, 140, 106, 74, 40, 6];
$('#ring').append(...RING.map(([n, ic, fn], i) => { const a = ORDER[i] * Math.PI / 180, R = 140; return h('button' + (n === 'Expense' ? '.big' : ''), { style: '--x:' + Math.round(Math.cos(a) * R * .97) + 'px;--y:' + Math.round(-Math.sin(a) * R * 1.08 - 44) + 'px', onclick: () => { ring(false); fn(); } }, h('i', null, icon(ic)), n); }));
$('#ring').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.tagName === 'P') ring(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && app.classList.contains('open')) { ring(false); $('#plus').focus(); } });
/* Search from anywhere: the icon stretches into a bar, and it finds records and pages. */
let seekQ = '';
const seekBar = () => {
  const i = h('input', { id: 'sk', type: 'search', value: seekQ, placeholder: 'Search anything', 'aria-label': 'Search anything', autocomplete: 'off', enterkeyhint: 'search' }); i.addEventListener('input', () => { seekQ = i.value; draw(); $('#main').scrollTop = 0; }); i.addEventListener('keydown', e => { if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') { e.preventDefault(); goBack(); } });
  $('#top').replaceChildren(h('button.bk', { 'aria-label': 'Close search', onclick: goBack }, icon('back')), h('div.sk', null, icon('search'), i)); i.focus();
};
V.seek = () => {
  const q = seekQ.trim(), r = C.search(S, q), pages = q ? Object.keys(TITLE).filter(k => !['home', 'wallet', 'seek', 'more'].includes(k) && TITLE[k].toLowerCase().includes(q.toLowerCase())) : [];
  if (q) say(many(r.length, 'record'), '= ' + M(sum(r.filter(x => x.t === 'out'))) + ' spent'); else say('Search', '= try lunch, gcash, >500 or a page name');
  return [h('div.wrap', null, pages.length ? [H2('Pages'), h('div.rows', null, pages.map(k => h('button.row.ic', { onclick: () => go(k) }, pic(PAGE_PIC[k] || 'list'), h('b', null, TITLE[k]))))] : null, r.length ? [H2(q ? 'Records' : 'Latest', q && r.length > 30 ? h('button', { onclick: () => { filt = { ...noFilt(), q }; go('records'); } }, 'See all') : null), h('div.rows', null, r.slice(0, q ? 30 : 8).map(txRow))] : pages.length ? null : h('div.empty.dog', null, h('img.pup', { src: BISCUIT, alt: '' }), 'Biscuit sniffed around and found nothing.'))];
};
const PAGE_PIC = { look: 'moon', records: 'list', wallets: 'wallet', wallet: 'wallet', more: 'grid', banks: 'bank', allowance: 'cal', missing: 'what', bills: 'bill', utang: 'people', goals: 'goal', recap: 'chart', terms: 'tag', setup: 'check', backup: 'file', back: 'in', pots: 'jar', year: 'list', files: 'file', devices: 'sync', lock: 'lock', friends: 'people', trash: 'trash' };
const draw = () => {
  const typing = $('#quick'), half = typing && typing.value, at = typing && document.activeElement === typing;
  const main = view === 'home' || TABS.some(t => t && t[0] === view);
  if (view === 'seek') { if (!$('#sk')) seekBar(); } else $('#top').replaceChildren(...[main ? null : h('button.bk', { 'aria-label': 'Back', onclick: goBack }, icon('back')), view === 'home' ? h('img', { src: BISCUIT, alt: '' }) : h('span.pg', null, icon(PAGE_PIC[view] || 'list')), h('h1', null, view === 'wallet' && S[arg] ? S[arg].name : TITLE[view]), view === 'records' ? null : h('button', { 'aria-label': 'Search', onclick: () => { seekQ = ''; go('seek'); } }, icon('search')), h('button', { 'aria-label': 'Bills and reminders', onclick: () => go('bills') }, icon('bell'))].filter(Boolean));
  $('#main').replaceChildren(...V[view](arg));
  if (half && $('#quick')) { $('#quick').value = half; $('#quick').dispatchEvent(new Event('input')); if (at) $('#quick').focus({ preventScroll: true }); }
  document.querySelectorAll('#nav [data-v]').forEach(b => { if (b.dataset.v === view || (view === 'wallet' && b.dataset.v === 'wallets') || (!main && view !== 'wallet' && view !== 'seek' && b.dataset.v === 'more')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
};
$('#nav').append(...TABS.map(t => t ? h('button', { 'data-v': t[0], onclick: () => { ring(false); if (t[0] === 'records') filt = { q: '', t: '', ym: '', cat: '', sub: '', ty: '' }; stack = []; go(t[0], null, true); } }, icon(t[2]), t[1]) : [h('span.gap'), h('button', { id: 'plus', 'aria-label': 'Add something', 'aria-expanded': 'false', onclick: () => ring(!app.classList.contains('open')) }, icon('plus'))]).flat());
/* ---------- device: sync, reminders, backup ---------- */
/* Kept on this device only: the sync code and a few switches. */
let meta = {}, link = { name: '' }, busy = false, step = () => 0;
const saveMeta = () => HOST ? HOST.call('metaSet', JSON.stringify(meta)) : Promise.resolve();
const remind = () => { if (HOST && HOST.kind === 'android') HOST.call('remind', JSON.stringify(C.reminders(S, Date.now()))).catch(() => 0); };
const got = n => { if (!n) return; for (const id in S) clock = Math.max(clock, S[id].u); keep(true); auto(); if (!dlg.open && view !== 'devices' && view !== 'backup' && !app.classList.contains('open') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) { const y = $('#main').scrollTop; draw(); $('#main').scrollTop = y; } };
const refs = () => [...C.photos(S)];
const havePhotos = async () => JSON.parse(await HOST.call('photoList')), goodPhoto = t => typeof t === 'string' && t.length < 4e6 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t);
/* Another device is asking. Only devices with the code get this far. */
const answer = async m => {
  if (m.t === 'photos') { const have = await havePhotos(), r = refs(); return { t: 'photos', need: r.filter(p => !have.includes(p) && m.have.includes(p)), extra: have.filter(p => r.includes(p) && !m.have.includes(p)) }; }
  if (m.t === 'photo') return { t: 'photo', data: /^p_\w+$/.test(m.id) ? await photoOf(m.id) : '' };
  if (m.t === 'putphoto') { if (/^p_\w+$/.test(m.id) && goodPhoto(m.data)) await HOST.call('photoPut', m.id, m.data); return { t: 'ok' }; }
  const a = C.answer(S, m); if (a.t === 'ok') { got(a.n); meta.last = Date.now(); saveMeta(); } return a;
};
const syncOne = async p => {
  const ask = async m => JSON.parse(await HOST.call('send', p.host, p.port, meta.code, JSON.stringify(m)));
  step(.4); const a = await ask({ t: 'index', idx: C.index(S) }), n = C.merge(S, Array.isArray(a.send) ? a.send : []); if (a.need && a.need.length) await ask({ t: 'put', recs: a.need.map(id => S[id]).filter(Boolean) }); got(n); step(.65);
  const b = await ask({ t: 'photos', have: await havePhotos() }); for (const id of (b.extra || []).slice(0, 60)) if (/^p_\w+$/.test(id)) { const q = await ask({ t: 'photo', id }); if (goodPhoto(q.data)) await HOST.call('photoPut', id, q.data).catch(() => 0); } for (const id of (b.need || []).slice(0, 60)) { const data = await photoOf(id); if (data) await ask({ t: 'putphoto', id, data }); }
  step(.95); link = p; meta.last = Date.now(); await saveMeta();
};
const syncAll = async force => {
  if (!HOST || !meta.code || (busy && !force) || (document.visibilityState !== 'visible' && !force)) return 0; busy = true; let n = 0;
  try { let list = []; try { list = JSON.parse(await HOST.call('find', meta.code)); } catch (e) {} if (meta.addr && !list.some(p => p.host === meta.addr)) list.push({ host: meta.addr, port: 47615, name: 'your PC' }); for (const p of list) try { await syncOne(p); n++; } catch (e) {} } finally { busy = false; } return n;
};
const daily = async () => { if (!HOST || !meta.autob || meta.hurt || meta.bday === today()) return; const a = await HOST.call('autoBackup', ...await backupText()).catch(() => 'bad'); meta.bfail = a === 'ok' ? 0 : 1; if (a === 'ok') meta.bday = today(); saveMeta(); if (a === 'ok') put({ id: 'set_backup', k: 'set', date: today() }); };
/* Runs when the app opens, when you come back to it, and once an hour in case the day changed. */
const auto = () => { const r = C.autoPay(S, today()); if (!r.length) return; C.merge(S, r); for (const x of r) clock = Math.max(clock, S[x.id].u); keep(); const t = r.filter(x => x.k === 'tx' && S[x.id] && !S[x.id].del); if (t.length) toast(t.length === 1 ? t[0].note + ' logged itself: ' + M(t[0].amt) : many(t.length, 'bill') + ' logged themselves'); return true; };
/* Clears what's been deleted for 30 days, and photos nothing uses anymore. Photos are left alone while the saved file is damaged or
   empty, because then nothing would seem to use them. */
let sweeping = false;
const sweep = async () => {
  if (sweeping) return; sweeping = true; try {
    let files = null; if (HOST && !rescue && !meta.hurt && C.list(S, 'tx').length) try { files = (await havePhotos()).filter(f => /^p_\w+$/.test(f)); } catch (e) {}
    const r = C.clean(S, Date.now(), today(), meta.bin, files, files ? C.photos(S) : null); if (JSON.stringify(r.seen) !== JSON.stringify(meta.bin)) { meta.bin = r.seen; await saveMeta(); }
    if (r.recs.length) { C.merge(S, r.recs); for (const x of r.recs) clock = Math.max(clock, x.u); keep(); if (view === 'trash' && !dlg.open) draw(); }
    for (const f of r.drop) if (!C.photos(S).has(f)) await HOST.call('photoDrop', f).catch(() => 0);
  } catch (e) {} finally { sweeping = false; }
};
let shown = '';
const wake = () => { if (document.visibilityState !== 'visible') return; if (auto()) shown = ''; if (shown !== today() && !dlg.open) { draw(); shown = today(); } sweep(); syncAll(); daily(); };
const start = () => { C.fast(S); C.merge(S, C.starter()); for (const id in S) clock = Math.max(clock, S[id].u); document.addEventListener('visibilitychange', wake); setInterval(wake, 36e5); setInterval(() => { if (shown !== today() && !dlg.open) wake(); }, 20000); shown = today(); auto(); draw(); sweep(); };
const sample = () => { C.merge(S, C.starter()); C.merge(S, SAMPLE(C, today())); S.set_v = { id: 'set_v', u: 1, k: 'set', n: 2 }; C.fast(S); };
if (!HOST) {
  if (!load()) sample(); start();
  window.claude?.hot?.snapshot?.(() => ({ view, arg })); window.claude?.hot?.ready?.(d => { if (d.view && V[d.view]) go(d.view, d.arg, true); });
  $('#reset').addEventListener('click', () => { try { localStorage.removeItem(KEY); } catch (e) {} S = {}; sample(); stack = []; auto(); go('home', null, true); toast('Sample data is back'); });
} else (async () => {
  const read = t => { if (!t) return false; const o = JSON.parse(t); C.merge(S, Object.values(o)); return Object.keys(S).length > 0; };
  try { meta = JSON.parse(await HOST.call('metaGet') || '{}') || {}; } catch (e) { meta = {}; }
  /* A file can be busy for a moment, like while an antivirus looks at it, so it's worth asking again. */
  const open = async src => { for (let n = 0; ; n++) try { return await HOST.call(src); } catch (e) { if (n > 3) throw e; await new Promise(f => setTimeout(f, 300)); } };
  let ok = false, broke = false; for (const src of ['load', 'loadPrev']) { try { ok = read(await open(src)); } catch (e) { broke = true; } if (ok) break; }
  /* Saving would soon replace the damaged files, so copies go aside first. The backup waits too, or it would copy an empty app over the good one. */
  if (broke) await HOST.call('keepBroken').catch(() => rescue = true);
  if (!ok && broke) { meta.hurt = 1; saveMeta().catch(() => 0); }
  if (!ok && !broke) { const seed = await HOST.call('seed').catch(() => ''); if (seed) { const r = C.restore(seed, S); if (!r.error) { C.merge(S, r.recs); } } }
  if (!ok && broke) toast('Your saved file couldn\'t be read. Restore a backup from Everything, then Backup.');
  HOST.on.ask = async (id, text) => { let out; try { out = await answer(JSON.parse(text)); } catch (e) { out = { t: 'huh' }; } HOST.call('answer', id, JSON.stringify(out)); };
  HOST.on.resume = wake; HOST.on.look = (id, d) => LOOK.system(d === '1'); LOOK.tell = (p, d) => HOST.call('look', p, d ? '1' : '0').catch(() => 0); LOOK.paint();
  HOST.on.back = () => { if (shut && shut.face.isConnected) shut(true); else if (dlg.open) dlg.close(); else if (app.classList.contains('open')) ring(false); else if (stack.length) goBack(); else if (view !== 'home') go('home', null, true); else HOST.call('exit'); };
  start(); if (!ok && !broke) keep(); remind(); if (HOST.kind === 'windows' && meta.code) HOST.call('serve', meta.code).catch(() => 0);
  setTimeout(() => { syncAll(); daily(); }, 1200); setInterval(() => syncAll(), 60000); HOST.call('ready');
})();
}
