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
print(ok, 'passed,', bad, 'failed'); sys.exit(1 if bad else 0)
