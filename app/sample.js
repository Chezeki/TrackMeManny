/* Made-up records for the draft. */
const SAMPLE = (C, T) => {
  const r = [], D = n => C.addDays(T, -n); let i = 0; const tx = (ago, amt, note, cat, sub, w, o) => r.push({ id: 's' + ++i, u: 10, c: i, k: 'tx', t: 'out', date: D(ago), amt: Math.round(amt * 100), note, cat, sub, w, ...o });
  const eat = [['Chooks to go', 350, 'Ingredients/Seasonings'], ['Siomai rice and C2', 129, 'Lunch'], ['Pho', 425, 'Lunch'], ['Iced matcha', 180, 'Cafe / Coffee'], ['24 chicken', 383, 'Dinner'], ['Sisig and rice', 145, 'Lunch'], ['Spanish bread', 35, 'Snacks'], ['Chicken katsu', 239, 'Dinner'], ['C2 green', 38, 'Drink']];
  for (let d = 75; d >= 0; d--) {
    const [n, a, s] = eat[(d * 7 + 3) % 9]; tx(d, a, n, 'Food', s, d % 3 ? 'w_gcash' : 'w_cash', d % 9 === 4 ? { f: { With: 'Ana', Place: 'Taft' } } : {});
    if (d % 4 === 1) { const [n2, a2, s2] = eat[(d * 5 + 1) % 9]; tx(d, a2, n2, 'Food', s2, 'w_cash'); }
    if (d % 7 === 2) tx(d, 118, 'InDrive home', 'Transport', 'Grab/Indrive', 'w_gcash'); if (d % 14 === 6) tx(d, 648.5, 'Weekly groceries', 'Groceries', 'Ingredients/Seasonings', 'w_gcash', { f: { Place: 'Puregold' } }); if (d % 14 === 9) tx(d, 240, 'Laundry 7kg', 'Personal Care', 'Laundry', 'w_cash');
    if (d % 30 === 20) { tx(d, 999, 'Wi-Fi', 'Bills', 'Wifi', 'w_gcash', { ty: 'Fixed', pot: 'o1' }); tx(d, 2980 + d * 6, 'Meralco', 'Bills', 'Electricity Bill', 'w_gcash', { nb: 1 }); } if (d % 30 === 14) tx(d, 299, 'Welkin', 'Fun Stuff', 'Games', 'w_gcash', {});
  }
  tx(3, 542, 'Unli wings', 'Food', 'Dinner', 'w_gcash', { f: { With: 'Ana, Leo', Place: 'Vito Cruz' } });
  for (const d of [72, 42, 12]) { r.push({ id: 's' + ++i, u: 10, c: i, k: 'tx', t: 'in', date: D(d), amt: 1000000, note: 'Allowance', w: 'w_gcash' }); r.push({ id: 'sb' + d, u: 10, k: 'budget', amt: 1000000, cush: 50000, from: D(d), to: D(d - 29) }); }
  r.push({ id: 's' + ++i, u: 10, c: i, k: 'tx', t: 'move', date: D(5), amt: 150000, w: 'w_gcash', w2: 'w_cash', note: '' });
  r.push({ id: 'w_bdo', u: 10, k: 'wallet', name: 'BDO', o: 3, rate: 0.25, tax: 1, cred: 'month' }, { id: 'w_save', u: 10, k: 'wallet', name: 'Digital savings', o: 4, rate: 4, tax: 1, cred: 'day' });
  for (const [w, a, d] of [['w_cash', 3650, 60], ['w_gcash', 2400, 60], ['w_bdo', 8200, 60], ['w_save', 5000, 60], ['w_gcash', 5310, 13], ['w_cash', 1420, 13]]) r.push({ id: 'sa' + w + d, u: 10, c: 1, k: 'tx', t: 'adj', date: D(d), amt: a * 100, w });
  r.push({ id: 's_top', u: 10, c: 2, k: 'tx', t: 'move', date: D(30), amt: 100000, w: 'w_bdo', w2: 'w_save', note: '' });
  r.push({ id: 'l1', u: 10, k: 'bill', name: 'Wi-Fi', pot: 'o1', amt: 99900, next: C.addDays(T, 5), every: 'month', day: C.day(C.addDays(T, 5)).getDate(), w: 'w_gcash', cat: 'Bills', sub: 'Wifi' }, { id: 'l2', u: 10, k: 'bill', name: 'Meralco', amt: 310000, next: C.addDays(T, 3), every: 'month', day: C.day(C.addDays(T, 3)).getDate(), w: 'w_gcash', cat: 'Bills', sub: 'Electricity Bill', cov: { who: 'Mom' } }, { id: 'l3', u: 10, k: 'bill', name: 'Google storage', amt: 4900, next: C.addDays(T, 12), every: 'month', day: C.day(C.addDays(T, 12)).getDate(), w: 'w_gcash', cat: 'Subscriptions', sub: 'Storage' });
  r.push({ id: 'o1', u: 10, k: 'pot', name: 'Wifi', each: 99900 }, { id: 'oi', u: 10, c: 1, k: 'tx', t: 'in', date: D(70), amt: 1200000, note: 'Internet fund', w: 'w_gcash', pot: 'o1', hist: 1 });
  tx(4, 1480, 'Tagaytay food trip', 'Travel', 'Miscellaneous', 'w_gcash', { cov: { who: 'Mom' } }); tx(4, 552, 'InDrive with family', 'Transport', 'Grab/Indrive', 'w_gcash', { cov: { who: 'Mom' } }); tx(2, 1176, 'Bus ticket home', 'Transport', 'Bus Tickets', 'w_gcash', { cov: { who: 'Mom' } });
  r.push({ id: 'l4', u: 10, k: 'bill', name: 'Mobile data', amt: 10900, next: C.addDays(T, 1), every: 'week', auto: 1, w: 'w_gcash', cat: 'Bills', sub: 'Data/Mobile Network' });
  tx(6, 109, 'Mobile data', 'Bills', 'Data/Mobile Network', 'w_gcash', { bill: 'l4', ty: 'Fixed' }); tx(13, 109, 'Mobile data', 'Bills', 'Data/Mobile Network', 'w_gcash', { bill: 'l4', ty: 'Fixed' }); tx(9, 185, 'Missing from Cash', 'Missing money', 'Forgot to log', 'w_cash', { miss: 1 });
  r.push({ id: 'd1', u: 10, k: 'debt', dir: 'owed', who: 'Leo', amt: 26000, note: 'His share of the wings', w: 'w_gcash', date: D(3) }, { id: 'd2', u: 10, k: 'debt', dir: 'owe', who: 'Ana', amt: 9500, note: 'Photo booth', w: 'w_cash', date: D(8) });
  r.push({ id: 'g1', u: 10, k: 'goal', name: 'New headset', target: 350000 }, { id: 'v1', u: 10, k: 'save', goal: 'g1', amt: 80000, w: 'w_bdo', date: D(40) }, { id: 'g2', u: 10, k: 'goal', name: 'Emergency fund', target: 1000000 }, { id: 'v2', u: 10, k: 'save', goal: 'g2', amt: 150000, w: 'w_bdo', date: D(45) });
  const gone = (ago, id, was) => { const at = Date.now() - ago * 864e5; r.push({ id, u: at, del: 1, at, was }); };
  gone(1, 'x1', { k: 'tx', t: 'out', c: 9, date: D(2), amt: 16500, note: 'Milk tea', cat: 'Food', sub: 'Drink', w: 'w_cash' }); gone(9, 'x2', { k: 'goal', name: 'Desk lamp', target: 120000 }); gone(27, 'x3', { k: 'bill', name: 'Old gym', amt: 80000, next: D(20), every: 'month', day: C.day(D(20)).getDate(), w: 'w_gcash', cat: 'Personal Care', sub: 'Gym', auto: 1 }); return r;
};
