"""Bugs found by filling in the forms in odd ways. The pretend phone comes from screens.py, but this file can run beside it.
Made-up data only. Run node build.js first, then: python3 test/forms.py   (needs: pip install playwright)"""
import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screens.py'); exec(compile(open(P, encoding='utf8').read().split('with sync_playwright() as p:')[0], P, 'exec'))
def send(g): g.locator('dialog [type=submit]').click(); g.wait_for_timeout(650)
def ring(g, n): g.click('#plus'); g.wait_for_timeout(250); g.locator('#ring button', has_text=re.compile('^' + n + '$')).click(); g.wait_for_timeout(150)
fld = lambda g, l: g.locator('dialog label.f', has_text=re.compile('^' + re.escape(l))).locator('input,select').first
is_open = lambda g: g.locator('dialog[open]').count() == 1
def edit_wallet(g, n): g.click('[data-v=wallets]'); g.locator('.row', has_text=n).first.click(); g.click('text=Edit details')
GONE = {'id': 'w_x', 'u': 1.75e12, 'del': 1, 'at': 1.75e12, 'was': {'k': 'wallet', 'name': 'Old bank'}}
with sync_playwright() as p:
    B = p.chromium.launch()

    # ---- nothing typed gets lost or moved
    g = app({'data': store(T('e1', w='w_x'), GONE)}); g.click('[data-v=records]'); g.locator('.row.ic').first.click(); t('an expense from a deleted wallet says so', 'Old bank (deleted)' in g.locator('dialog').inner_text())
    fld(g, 'What was it?').fill('new note'); send(g); r = recs(g)['e1']; t('  changing its note leaves the other wallets alone', r['note'] == 'new note' and r['w'] == 'w_x', r)
    ring(g, 'Expense'); t('  and a new expense can\'t use it', '(deleted)' not in g.locator('dialog').inner_text())
    g = app({'data': store(T('e1', t='move', w='w_x', w2='w_gcash', cat=None, sub=None), GONE).replace(', "cat": null, "sub": null', '')}); g.click('[data-v=records]'); g.locator('.row.ic').first.click(); fld(g, 'Note').fill('x'); send(g); r = recs(g)['e1']; t('  the same for a transfer', (r['note'], r['w'], r['w2']) == ('x', 'w_x', 'w_gcash'), r)
    rent = {'id': 'l1', 'u': 5, 'k': 'bill', 'name': 'Rent', 'amt': 100000, 'next': '2027-02-28', 'every': 'month', 'day': 31, 'w': 'w_cash'}
    g = app({'data': store(rent)}, when='2027-02-10T10:00:00+08:00', wait=900); page0 = lambda: (g.click('[data-v=more]'), g.locator('#main button', has=g.locator('b', has_text=re.compile('^Bills$'))).first.click(), g.clock.run_for(200))
    page0(); g.locator('[aria-label="Edit Rent"]').first.click(); fld(g, 'Around how much?').fill('1200'); g.locator('dialog [type=submit]').click(); g.clock.run_for(1500); g.wait_for_timeout(150); r = recs(g)['l1']; t('a bill for the 31st stays one after an edit in February', (r['day'], r['amt']) == (31, 120000), r)
    g = app({'data': store()}); ring(g, 'Expense'); g.locator('dialog .amt').fill('100')
    for v in ('first', 'second'): g.locator('text=Add a note').click(); g.locator('dialog .det').last.locator('input').nth(1).fill(v)
    send(g); t('two little notes with no name are both kept', tx(g)[0].get('f') == {'Note': 'first, second'}, tx(g)[0].get('f'))

    # ---- amounts that can't be read are asked again
    for a, want in (('1,50', []), ('1e5', []), ('-5', []), ('1,250.50', [125050]), ('.5', [50])): g = app({'data': store()}, wait=300); ring(g, 'Expense'); g.locator('dialog .amt').fill(a); send(g); t('typing ' + a + ' as an amount', [x['amt'] for x in tx(g)] == want and is_open(g) == (not want), [x['amt'] for x in tx(g)])
    g = app({'data': store()}, wait=300); ring(g, 'Transfer'); g.locator('dialog .amt').fill('100'); fld(g, 'Fee, if any').fill('15 pesos'); send(g); t('a fee that can\'t be read isn\'t dropped quietly', is_open(g) and not tx(g))
    if is_open(g): fld(g, 'Fee, if any').fill('15'); send(g)
    t('  and a good one is saved', [x.get('fee') for x in tx(g)] == [1500])
    g = app({'data': store()}, wait=300); page(g, 'Allowance'); g.click('text=Start a new allowance'); g.locator('dialog .amt').fill('5000'); fld(g, 'Cushion').fill('5oo'); send(g); t('the same for a cushion', is_open(g))
    if is_open(g): fld(g, 'Cushion').fill(''); send(g)
    t('  which can stay empty', not is_open(g))

    # ---- wallets
    had = {'id': 'a0', 'u': 9, 'c': 9, 'k': 'tx', 't': 'adj', 'w': 'w_gcash', 'amt': 10000000, 'date': '2026-01-05'}
    g = app({'data': store(had)}); edit_wallet(g, 'GCash'); fld(g, 'Interest, % a year').fill('10'); send(g); x = g.evaluate("(s=>Core.wallets(s,Core.iso(new Date())).find(w=>w.id==='w_gcash'))(JSON.parse(F.data))"); t('turning on interest doesn\'t invent interest from before', (x['earned'], x['pending'], x['bal']) == (0, 0, 10000000), x)
    n = g.evaluate("(s=>Core.wallets(s,Core.addDays(Core.iso(new Date()),40)).find(w=>w.id==='w_gcash'))(JSON.parse(F.data))"); t('  and it earns from then on', n['earned'] > 0, n)
    edit_wallet(g, 'GCash'); h = g.locator('dialog .hold').bounding_box(); g.mouse.move(h['x'] + 9, h['y'] + 9); g.mouse.down(); g.wait_for_timeout(1100); g.mouse.up(); g.wait_for_timeout(300); t('the page after deleting a wallet still has a title', g.locator('#top h1').inner_text() != '')

    # ---- a name that means something to the computer
    for r in (T('c1', cat='constructor'), T('c1', f={'constructor': 'x'}), T('c1', cov={'who': 'constructor'})):
        g = app({'data': store(r)}, wait=300)
        for n in ('Categories', 'Paid back', 'Records', 'Monthly recap'): page(g, n)
        t('every page opens with ' + str({k: r[k] for k in ('cat', 'f', 'cov') if 'constructor' in str(r.get(k))}), not g.errs, g.errs)

    # ---- the connection drops halfway through a sync
    g = app({'data': store(T('e1'))}); other(g, T('pc1', u=NEW)); g.evaluate("(old=>F.other=t=>{if(JSON.parse(t).t==='put')throw 'dropped';return old(t)})(F.other);0"); add(g, '50 lunch'); page(g, 'Phone and PC'); g.fill('#code', 'ABCDEFGHJKLMNPQR'); g.locator('#main form [type=submit]').click(); g.wait_for_timeout(1200)
    t('what already came over is saved', 'pc1' in recs(g), list(recs(g)))

    # ---- a bank changes its rate
    bank = {'id': 'w_b', 'u': 1.75e12, 'c': 1.75e12, 'k': 'wallet', 'name': 'Bank', 'rate': 4, 'cred': 'day', 'since': '2026-06-01', 'o': 3}; had = {'id': 'a0', 'u': 9, 'c': 9, 'k': 'tx', 't': 'adj', 'w': 'w_b', 'amt': 10000000, 'date': '2026-06-01'}
    done = [{'id': 'b1', 'u': 5, 'k': 'budget', 'amt': 900000, 'from': '2026-12-01', 'to': '2027-02-01'}, {'id': 'l9', 'u': 5, 'k': 'bill', 'name': 'Gym', 'amt': 100, 'next': '2027-06-01', 'every': 'month', 'day': 1}, {**had, 'id': 'a1', 'w': 'w_cash', 'date': '2026-12-29'}]
    g = app({'data': store(bank, had, *done)}, when='2026-12-30T10:00:00+08:00', wait=900); tick = lambda n=300: (g.clock.run_for(n), g.wait_for_timeout(60)); t('Home asks if the rate is still right', 'Is Bank still 4% a year?' in g.locator('#main').inner_text())
    g.locator('.nudge button', has_text='Change').click(); tick(); fld(g, 'Interest, % a year').fill('8'); tick(); note = g.locator('dialog p.note').inner_text(); t('changing it says what happens to the interest first', 'gets worked out again' in note and 'stays the same' in note, note)
    said = re.findall(r'₱[\d,.]*\d', note); bal = lambda: g.evaluate("(s=>Core.wallets(s,'2026-12-30').find(w=>w.id==='w_b'))(JSON.parse(F.data))"); before = bal(); g.locator('dialog [type=submit]').click(); tick(1500); a = bal(); money = lambda c: g.evaluate('c=>Core.money(c)', c)
    t('  and what it said is what you get', [money(before['earned'] + before['pending']), money(a['earned'] + a['pending']), money(a['bal'])] == said and a['bal'] == before['bal'], (said, a)); t('  it stops asking', 'Is Bank still' not in g.locator('#main').inner_text() and recs(g)['w_b']['rated'] == '2026-12-30')
    g = app({'data': store(bank, had, *done)}, when='2026-12-30T10:00:00+08:00', wait=900); g.locator('.nudge button', has_text='Yes').click(); tick(); r = recs(g)['w_b']; t('Yes keeps the rate and stops asking', (r['rate'], r['rated']) == (4, '2026-12-30') and 'Is Bank still' not in g.locator('#main').inner_text() and not g.errs, (r, g.errs))
print(ok, 'passed,', bad, 'failed'); sys.exit(1 if bad else 0)
