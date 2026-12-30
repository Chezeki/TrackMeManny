"""Closing forms halfway, and fixing old mistakes. The pretend phone comes from screens.py, but this file can run beside it.
Made-up data only. Run node build.js first, then: python3 test/more.py   (needs: pip install playwright)"""
import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'screens.py'); exec(compile(open(P, encoding='utf8').read().split('with sync_playwright() as p:')[0], P, 'exec'))
def send(g): g.locator('dialog [type=submit]').click(); g.wait_for_timeout(650)
def ring(g, n): g.click('#plus'); g.wait_for_timeout(250); g.locator('#ring button', has_text=re.compile('^' + n + '$')).click(); g.wait_for_timeout(150)
def hold(g, sel='dialog .hold'): h = g.locator(sel).last; h.scroll_into_view_if_needed(); b = h.bounding_box(); g.mouse.move(b['x'] + 9, b['y'] + 9); g.mouse.down(); g.wait_for_timeout(1100); g.mouse.up(); g.wait_for_timeout(300)
fld = lambda g, l: g.locator('dialog label.f', has_text=re.compile('^' + re.escape(l))).locator('input,select').first
is_open = lambda g: g.locator('dialog[open]').count() == 1
asks = lambda g: g.locator('dialog .ask').count() == 1
back = lambda g: (g.evaluate("hostEvent('back','','')"), g.wait_for_timeout(80))
with sync_playwright() as p:
    B = p.chromium.launch()

    # ---- closing a form halfway
    g = app({'data': store()}); ring(g, 'Expense'); back(g); t('Back closes an untouched form right away', not is_open(g))
    ring(g, 'Expense'); g.locator('dialog .amt').fill('150'); back(g); t('Back asks once something is typed', is_open(g) and asks(g)); back(g); t('  Back again goes on with it', is_open(g) and not asks(g) and g.input_value('dialog .amt') == '150')
    g.locator('dialog header button').click(); t('  X asks too', asks(g)); g.click('text=Keep editing'); send(g); t('  and it still saves', [x['amt'] for x in tx(g)] == [15000] and not is_open(g))
    ring(g, 'Expense'); g.locator('dialog .amt').fill('99'); g.keyboard.press('Escape'); t('Esc asks too', is_open(g) and asks(g)); g.click("text=Don't save"); g.wait_for_timeout(100); t('  Don\'t save closes it and saves nothing', not is_open(g) and len(tx(g)) == 1)
    ring(g, 'Expense'); back(g); t('  and the next form starts fresh', not is_open(g))
    g.click('[data-v=home]'); g.fill('#quick', 'lent ana 200 for lunch'); g.keyboard.press('Enter'); g.wait_for_timeout(150); back(g); t('an utang typed on Home isn\'t lost to Back', is_open(g) and asks(g)); t('no errors', not g.errs, g.errs)

    # ---- fixing old mistakes
    bal = lambda g, w='w_cash': g.evaluate("w=>Core.balances(JSON.parse(F.data),Core.iso(new Date()))[w]", w); live = lambda g, k: [r for r in recs(g).values() if r.get('k') == k and not r.get('del')]
    debt = {'id': 'd1', 'u': 5, 'k': 'debt', 'dir': 'owed', 'who': 'Ana', 'amt': 50000, 'date': '2026-12-01', 'w': 'w_cash', 'note': 'lunch'}; pays = [{'id': 'p1', 'u': 6, 'k': 'pay', 'debt': 'd1', 'amt': 10000, 'date': '2026-12-05', 'w': 'w_cash'}, {'id': 'p2', 'u': 7, 'k': 'pay', 'debt': 'd1', 'amt': 5000, 'date': '2026-12-06', 'w': 'w_gcash'}]
    g = app({'data': store(debt, *pays)}); page(g, 'Utang'); g.click('[aria-label="Edit the utang with Ana"]'); t('an utang opens with what was paid', all(x in g.locator('dialog').inner_text() for x in ('What they paid', '₱100', '₱50')))
    g.locator('dialog .amt').fill('100'); send(g); t('  it can\'t be less than what was paid', is_open(g) and 'already paid' in g.locator('dialog .err').first.inner_text()); g.locator('dialog .amt').fill('400'); fld(g, 'Who?').fill('Bea'); send(g); r = recs(g)['d1']; t('  fixing the amount and the name', (r['amt'], r['who'], r['date'], bal(g)) == (40000, 'Bea', '2026-12-01', -30000), (r, bal(g)))
    g.click('[aria-label="Edit the utang with Bea"]'); g.locator('dialog button', has_text=re.compile('^Remove$')).first.click(); g.wait_for_timeout(200); t('  taking back a mistaken payment', [x['id'] for x in live(g, 'pay')] == ['p1'] and bal(g, 'w_gcash') == 0); g.click('#toast button'); g.wait_for_timeout(200); t('  Undo', len(live(g, 'pay')) == 2 and bal(g, 'w_gcash') == 5000)
    g.click('[aria-label="Edit the utang with Bea"]'); hold(g); t('deleting it puts the wallets back', not live(g, 'debt') and (bal(g), bal(g, 'w_gcash')) == (0, 0), (bal(g), bal(g, 'w_gcash'))); page(g, 'Recently deleted'); g.locator('[aria-label="Bring back Bea"]').click(); g.wait_for_timeout(200); t('  and it can be brought back with its payments', len(live(g, 'debt')) == 1 and bal(g) == -30000, bal(g))
    g = app({'data': store(debt)}); page(g, 'Utang'); g.click("text=Won't pay"); send(g); t('a friend who won\'t pay', len(live(g, 'pay')) == 1 and len(tx(g)) == 1); g.click('[aria-label="Edit the utang with Ana"]'); g.locator('dialog button', has_text=re.compile('^Remove$')).first.click(); g.wait_for_timeout(200); t('  taking that back takes the missing money back too', not live(g, 'pay') and not tx(g), tx(g))
    goal = [{'id': 'g1', 'u': 5, 'k': 'goal', 'name': 'Bike', 'target': 90000}, {'id': 's1', 'u': 6, 'k': 'save', 'goal': 'g1', 'amt': 2000, 'date': '2026-12-05', 'w': 'w_cash'}, {'id': 'o1', 'u': 5, 'k': 'pot', 'name': 'Wifi', 'start': 50000}, {'id': 'r1', 'u': 6, 'k': 'rel', 'pot': 'o1', 'amt': 1000, 'date': '2026-12-06'}]
    g = app({'data': store(*goal)})
    for n, k in (('Savings goals', 'save'), ('Pots', 'rel')): page(g, n); g.locator('#main button', has_text=re.compile('^Edit$')).first.click(); g.locator('dialog button', has_text=re.compile('^Remove$')).first.click(); g.wait_for_timeout(200); t('taking one back in ' + n, not live(g, k) and not g.errs, g.errs)
    t('  the wallet has it again', bal(g) == 0, bal(g))

    # ---- the same expense again
    g = app({'data': store(T('e1', f={'With': 'Ana'}, photo='p_a', bill='l1', cov={'who': 'Mom', 'shut': 1}))}); g.click('[data-v=records]'); g.locator('.row.ic').first.click(); g.click('text=Log it again today'); g.wait_for_timeout(150); send(g); l = sorted(tx(g), key=lambda x: x['date']); n = l[-1]
    t('logging it again makes a new one for today', len(l) == 2 and l[0]['id'] == 'e1' and n['date'] == g.evaluate('Core.iso(new Date())') and (n['amt'], n['cat'], n['note'], n['f'], n['cov']) == (5000, 'Food', 'made up e1', {'With': 'Ana'}, {'who': 'Mom'}) and 'photo' not in n and 'bill' not in n, n)
    g.locator('.row.ic').first.click(); g.locator('dialog .amt').fill('77'); g.click('text=Log it again today'); t('  not while something else is being changed', is_open(g) and g.input_value('dialog .amt') == '77'); t('no errors', not g.errs, g.errs)
    gone = {'id': 'w_x', 'u': 1.75e12, 'del': 1, 'at': 1.75e12, 'was': {'k': 'wallet', 'name': 'Old bank'}}; g = app({'data': store(gone, {'id': 'l1', 'u': 5, 'k': 'bill', 'name': 'Gym', 'amt': 100, 'next': '2027-12-27', 'every': 'year', 'day': 27, 'auto': 1, 'w': 'w_x'})}, when='2027-12-10T10:00:00+08:00', wait=900); g.click('[aria-label="Bills and reminders"]'); g.clock.run_for(200); t('a bill whose wallet was deleted says so', 'its wallet is deleted' in g.locator('#main').inner_text())

    # ---- the second hunt: Esc again and again, renamed and deleted utang, the same rate, the same expense twice
    for pc in (False, True):
        g = app({'data': store()}, pc=pc); ring(g, 'Expense'); g.locator('dialog .amt').fill('150'); s = []
        for i in range(5): g.keyboard.press('Escape'); g.wait_for_timeout(60); s.append((is_open(g), asks(g)))
        t('Esc five times never throws away what was typed' + (', PC' if pc else ''), s == [(True, i % 2 == 0) for i in range(5)] and g.input_value('dialog .amt') == '150', s)
    ring_date = g.locator('dialog .ask button', has_text='Keep editing'); ring_date.click(); g.locator('dialog button.face').first.click(); g.wait_for_timeout(100); n = g.locator('dialog .dp').count(); g.keyboard.press('Escape'); g.wait_for_timeout(80); t('  Esc with a list open closes only the list', n == 1 and g.locator('dialog .dp').count() == 0 and is_open(g) and not asks(g), n)
    old = [{'id': 'p9', 'u': 6, 'k': 'pay', 'debt': 'd1', 'amt': 50000, 'date': '2026-12-05'}, {'id': 't9', 'u': 6, 'k': 'tx', 't': 'out', 'amt': 50000, 'date': '2026-12-05', 'cat': 'Missing money', 'sub': 'Unpaid utang', 'note': "Ana didn't pay: lunch", 'miss': 1}]
    g = app({'data': store(debt)}); page(g, 'Utang'); g.click("text=Won't pay"); send(g); g.click('[aria-label="Edit the utang with Ana"]'); fld(g, 'Who?').fill('Bea'); send(g); g.click('[aria-label="Edit the utang with Bea"]'); g.locator('dialog button', has_text=re.compile('^Remove$')).first.click(); g.wait_for_timeout(200); t('a renamed friend still takes the missing money back', not live(g, 'pay') and not tx(g), tx(g))
    for name, recs0 in (('', None), (', from 1.6.0', old)):
        g = app({'data': store(debt, *(recs0 or []))}); page(g, 'Utang')
        if not recs0: g.click("text=Won't pay"); send(g)
        g.click('[aria-label="Edit the utang with Ana"]'); hold(g); t('deleting an utang that was never paid takes its missing money too' + name, not live(g, 'debt') and not tx(g), tx(g)); g.click('#toast button'); g.wait_for_timeout(200); t('  Undo brings both back', len(live(g, 'debt')) == 1 and len(tx(g)) == 1)
    bank = {'id': 'w_b', 'u': 1.7e12, 'k': 'wallet', 'name': 'Bank', 'rate': 4, 'rated': '2026-01-01', 'o': 3}; g = app({'data': store(bank)}); page(g, 'Banks'); g.locator('.nudge button', has_text='Change').click(); send(g); t('saving the same rate answers the question', g.locator('.nudge').count() == 0 and recs(g)['w_b']['rated'] == g.evaluate('Core.iso(new Date())'))
    g = app({'data': store()}); hint = lambda: g.locator('.quick + .hint').inner_text(); g.fill('#quick', '150 lunch'); a = hint(); g.keyboard.press('Enter'); g.wait_for_timeout(200); g.fill('#quick', '150 Lunch'); b1 = hint(); g.fill('#quick', '151 lunch'); t('typing the same expense twice says so', 'already' not in a and 'already have this one' in b1 and 'already' not in hint(), (a, b1)); g.fill('#quick', '150 lunch'); g.keyboard.press('Enter'); g.wait_for_timeout(200); t('  and it can still be added', len(tx(g)) == 2 and not g.errs, g.errs)
print(ok, 'passed,', bad, 'failed'); sys.exit(1 if bad else 0)
