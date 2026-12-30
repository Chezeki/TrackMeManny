"""Bugs found by trying to break the app: a pretend phone and PC whose files, disk, clock and other device can go wrong.
Made-up data only. Run node build.js first, then: python3 test/screens.py   (needs: pip install playwright)"""
import datetime, json, os, re, sys
from playwright.sync_api import sync_playwright
OUT = os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out')); ok = bad = 0
def t(name, good, info=''):
    global ok, bad
    if good: ok += 1
    else: bad += 1; print('FAIL', name, '|', str(info)[:300])
HOST = """(()=>{const F=window.F=Object.assign({data:'',prev:'',meta:'',backup:null,photos:{},log:[],kept:[],bad:{}},%s),J=JSON.stringify;
const mix=(t,ids)=>t.slice(0,-1)+',"photos":{'+JSON.parse(ids).filter(i=>F.photos[i]&&F.photos[i]!=='torn').map(i=>J(i)+':'+J(F.photos[i])).join(',')+'}}';
const ops={load:()=>{if(F.bad.load>0){F.bad.load--;throw 'locked'}return F.data},loadPrev:()=>{if(F.bad.prev)throw 'locked';return F.prev},save:a=>{if(F.bad.save)throw 'full';F.prev=F.data;F.data=a[0];return 'ok'},metaGet:()=>F.meta,metaSet:a=>{F.meta=a[0];return 'ok'},seed:()=>'',
photoList:()=>J(Object.keys(F.photos)),photoGet:a=>{if(F.photos[a[0]]==='torn')throw 'torn';return F.photos[a[0]]||''},photoPut:a=>{if(F.bad.photo)throw 'full';F.photos[a[0]]=a[1];return 'ok'},photoDrop:a=>{delete F.photos[a[0]];return 'ok'},autoBackup:a=>{if(F.backup===null)return 'none';F.backup=mix(a[0],a[1]);return 'ok'},saveDoc:a=>{F.doc=a;if(a[3]==='backup')F.backup=a[2]=mix(a[2],a[4]);return 'ok'},
find:()=>J(F.peers||[]),send:a=>{if(!F.other)throw 'no answer';return F.other(a[3])},recent:()=>'[]',address:()=>'192.168.1.5',keepBroken:()=>{if(F.bad.keep)throw 'locked';F.kept.push(F.data,F.prev);return 'ok'}};
const call=(id,n,a)=>{F.log.push(n);setTimeout(()=>{let r,k=true;try{r=ops[n]?ops[n](a):'ok'}catch(e){k=false;r=String(e)}hostReply(id,k,r)},1)};
if(%s)Object.defineProperty(window,'chrome',{value:{webview:{postMessage:m=>{const o=JSON.parse(m);call(o.id,o.name,o.args)}}}});else window.TMM={call:(i,n,a)=>call(i,n,JSON.parse(a))};})();"""
def app(files=None, pc=False, when=None, wait=500):
    c = B.new_context(viewport={'width': 1100 if pc else 384, 'height': 820}, timezone_id='Asia/Manila'); g = c.new_page(); g.errs = []; g.on('pageerror', lambda e: g.errs.append(str(e)[:200]))
    if when: g.clock.install(time=when)
    g.add_init_script(HOST % (json.dumps(files or {}), 'true' if pc else 'false')); g.goto('file://' + os.path.abspath(OUT) + '/app.html')
    if when: g.clock.run_for(wait); g.wait_for_timeout(200)
    else: g.wait_for_timeout(wait)
    return g
recs = lambda g: json.loads(g.evaluate('F.data') or '{}')
tx = lambda g: [r for r in recs(g).values() if r.get('k') == 'tx' and not r.get('del')]
T = lambda i, amt=5000, date='2026-12-20', **k: {'id': i, 'u': 1.7e12, 'c': 1.7e12, 'k': 'tx', 't': 'out', 'amt': amt, 'date': date, 'cat': 'Food', 'sub': 'Lunch', 'note': 'made up ' + i, 'w': 'w_cash', **k}
W = [{'id': 'w_cash', 'u': 1, 'k': 'wallet', 'name': 'Cash', 'o': 1}, {'id': 'w_gcash', 'u': 1, 'k': 'wallet', 'name': 'GCash', 'o': 2}]
store = lambda *r: json.dumps({x['id']: x for x in [*W, *r]})
backup = lambda *r, **k: json.dumps({'app': 'trackmemanny', 'kind': 'backup', 'version': 1, 'made': '2026-12-27', 'recs': [*W, *r], **k})
PIC = 'data:image/jpeg;base64,/9j/AAAA'
def page(g, n): g.click('[data-v=more]'); g.locator('#main button').filter(has=g.locator('b', has_text=re.compile('^' + re.escape(n) + '$'))).first.click(); g.wait_for_timeout(100)
def restore(g, text): page(g, 'Backup'); g.set_input_files('#bk', files=[{'name': 'b.json', 'mimeType': 'application/json', 'buffer': text.encode()}]); g.wait_for_timeout(500); return g.locator('#main p[role=status]').inner_text()
def add(g, text): g.click('[data-v=home]'); g.fill('#quick', text); g.keyboard.press('Enter'); g.wait_for_timeout(250)
def other(g, *more):   # another device with the same records, plus something new
    g.evaluate("""more=>{if(!window.S2){window.S2={};Core.merge(S2,Object.values(JSON.parse(F.data)));F.peers=[{host:'1.1.1.1',port:1,name:'PC'}];F.other=t=>{const m=JSON.parse(t);return JSON.stringify(m.t==='photos'?(F.pics||{t:'photos',need:[],extra:[]}):m.t==='photo'?{t:'photo',data:F.pic}:m.t==='putphoto'?(F.sent=(F.sent||[]).concat(m.id),{t:'ok'}):Core.answer(S2,m))}}Core.merge(S2,more)}""", list(more))
def join(g): other(g); page(g, 'Phone and PC'); g.fill('#code', 'ABCDEFGHJKLMNPQR'); g.locator('#main form [type=submit]').click(); g.wait_for_timeout(2300)
def sync(g, *more): other(g, *more); g.evaluate("hostEvent('resume','','')"); g.wait_for_timeout(500)
NEW = 1.9e12
with sync_playwright() as p:
    B = p.chromium.launch(); many = [T('m%d' % i) for i in range(50)]; good = backup(*many)

    # ---- saved files that can't be read
    g = app({'data': '{torn', 'prev': 'also torn', 'meta': json.dumps({'autob': 1}), 'backup': good}, wait=2200)
    t('both files damaged: the good backup is left alone', g.evaluate('F.backup') == good, g.evaluate('F.backup.length'))
    t('  the damaged files are put aside before anything is saved', g.evaluate('F.kept') == ['{torn', 'also torn'], g.evaluate('F.kept'))
    add(g, '50 lunch'); t('  it can still be used', len(tx(g)) == 1)
    page(g, 'Backup'); t('  the Backup page says what to do', 'damaged' in g.locator('#main').inner_text(), '')
    t('  restoring brings everything back', 'Restored 5' in restore(g, good) and len(tx(g)) == 51, len(tx(g)))
    t('  and automatic backup is on again', not json.loads(g.evaluate('F.meta')).get('hurt'), g.evaluate('F.meta'))
    g = app({'data': store(*many), 'prev': '', 'bad': {'load': 2}}, wait=2600); t('file busy for a moment at the start: it waits and opens it', g.evaluate("Object.keys(JSON.parse(F.data)).length") >= 52 and g.locator('#main .row').count() > 3, g.locator('#main .row').count())
    g = app({'data': store(*many), 'prev': '', 'bad': {'load': 99, 'keep': 1}}, wait=3000); add(g, '50 lunch'); add(g, '60 lunch'); t('file stays busy: nothing is saved over it', len(tx(g)) == 50 and 'save' in g.locator('#toast').inner_text(), len(tx(g)))
    g.evaluate('F.bad={}'); add(g, '70 lunch'); t('  once it is free, a copy goes aside and saving works', len(g.evaluate('F.kept')) == 2 and len(json.loads(g.evaluate('F.kept[0]'))) == 52 and len(tx(g)) == 3, (len(g.evaluate('F.kept')), len(tx(g))))
    g = app({'data': '{torn', 'prev': store(*many)}, wait=1800); add(g, '50 lunch'); t('newest file damaged: the one before it opens, and the damaged one is kept', len(tx(g)) == 51 and '{torn' in g.evaluate('F.kept'), (len(tx(g)), g.evaluate('F.kept')))
    g = app({'data': store(*many), 'meta': json.dumps({'autob': 1}), 'backup': 'old'}, wait=2200); t('a healthy app still backs up by itself', g.evaluate('F.backup') != 'old'); t('  and puts nothing aside', g.evaluate('F.kept') == [])

    # ---- backups
    g = app({'data': store(T('e1')), 'bad': {'photo': 1}}); m = restore(g, backup(T('r1', photo='p_a'), T('r2'), photos={'p_a': PIC}))
    t('no room for a receipt photo: the records are still restored', len(tx(g)) == 3 and not g.errs, (len(tx(g)), g.errs)); t('  and it says so', 'photo' in m, m)
    g = app({'data': store({'id': 'r1', 'u': NEW, 'del': 1})}); m = restore(g, backup(T('r1'))); t('a record deleted here: it says why it stays gone', 'deleted' in m, m)
    st = store(T('e1', photo='p_torn'), T('e2', photo='p_ok')); ph = {'p_torn': 'torn', 'p_ok': PIC}
    g = app({'data': st, 'photos': ph, 'meta': json.dumps({'autob': 1}), 'backup': 'old'}, wait=2200); t('one unreadable photo doesn\'t stop the automatic backup', PIC in g.evaluate('F.backup') and not g.errs, g.errs)
    page(g, 'Backup'); g.click('text=Back up now'); g.wait_for_timeout(600); t('  or Back up now', g.evaluate('!!F.doc && F.doc[2].includes("made up e1")'))
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date().isoformat()
    g = app({'data': store(T('e1'), {'id': 'set_backup', 'u': 9, 'k': 'set', 'date': today}), 'meta': json.dumps({'autob': 1}), 'backup': 'old'}, wait=2200); t('the PC backed up today: the phone still does its own', g.evaluate('F.backup') != 'old')

    # ---- two devices
    bill = {'id': 'l1', 'u': 5, 'k': 'bill', 'name': 'Wifi', 'amt': 135000, 'next': '2026-12-27', 'every': 'month', 'day': 27, 'w': 'w_cash'}; st = store(T('e1', note='old note'), bill)
    g = app({'data': st}); join(g); g.click('[data-v=records]'); g.locator('.row.ic').first.click(); sync(g, {**T('e1', note='old note'), 'cov': {'who': 'Ana'}, 'u': NEW}); g.locator('dialog .amt').fill('60'); g.locator('dialog [type=submit]').click(); g.wait_for_timeout(700)
    r = recs(g)['e1']; t('the PC changes one thing while the phone edits another: both stay', r['amt'] == 6000 and r.get('cov') == {'who': 'Ana'}, r)
    paid = {'id': 'au_l1_20261227', 'u': NEW, 'c': NEW, 'k': 'tx', 't': 'out', 'amt': 135000, 'date': '2026-12-27', 'cat': 'Bills', 'sub': '', 'note': 'Wifi', 'w': 'w_cash', 'bill': 'l1'}
    g = app({'data': st}); join(g); page(g, 'Bills'); g.locator('button', has_text=re.compile('^Paid$')).first.click(); sync(g, paid, {**bill, 'next': '2027-01-27', 'u': NEW}); g.locator('dialog [type=submit]').click(); g.wait_for_timeout(700)
    t('paid on the PC while the phone\'s Pay form is open: once', len([x for x in tx(g) if x.get('bill')]) == 1 and recs(g)['l1']['next'] == '2027-01-27'); t('  and the form says so', 'already' in g.locator('dialog').inner_text())
    g = app({'data': st}); join(g); page(g, 'Bills'); g.locator('button', has_text=re.compile('^Paid$')).first.click(); sync(g, {**paid, 'id': 't_old'}, {**bill, 'next': '2027-01-27', 'u': NEW}); g.locator('dialog [type=submit]').click(); g.wait_for_timeout(700); t('  also when the PC still has an older version of the app', len([x for x in tx(g) if x.get('bill')]) == 1)
    g = app({'data': st}); pay = lambda: (page(g, 'Bills'), g.locator('button', has_text=re.compile('^Paid$')).first.click(), g.locator('dialog [type=submit]').click(), g.wait_for_timeout(700))
    pay(); t('paying a bill', [x['id'] for x in tx(g) if x.get('bill')] == ['au_l1_20261227'] and recs(g)['l1']['next'] == '2027-01-27'); g.click('#toast button'); g.wait_for_timeout(200); t('  Undo', not [x for x in tx(g) if x.get('bill')] and recs(g)['l1']['next'] == '2026-12-27'); pay(); t('  paying it again after Undo', len([x for x in tx(g) if x.get('bill')]) == 1 and recs(g)['l1']['next'] == '2027-01-27')
    g = app({'data': st}); join(g); g.click('[data-v=home]'); g.fill('#quick', '150 lun'); g.evaluate('document.activeElement.blur()'); sync(g, T('q1', 100, today, u=NEW)); t('a half-typed expense survives a sync', g.input_value('#quick') == '150 lun', g.input_value('#quick')); g.focus('#quick'); g.keyboard.press('Enter'); g.wait_for_timeout(200); t('  and the box is empty after adding it', g.input_value('#quick') == '')
    g = app({'data': store(T('e1', photo='p_torn'), T('e2', photo='p_ok')), 'photos': ph}); other(g); g.evaluate("F.pics={t:'photos',need:['p_torn','p_ok'],extra:[]}"); join(g); t('one unreadable photo doesn\'t stop a sync', set(g.evaluate('F.sent')) == {'p_ok'} and 'Connected' in g.locator('#main p[role=status]').inner_text(), g.evaluate('F.sent'))
    for n, o in {'junk': "F.other=t=>'<html>'", 'nothing': "F.other=t=>'null'", 'wrong shapes': "F.other=t=>JSON.stringify({t:'diff',send:[null,5,{id:'x'},{id:'__proto__',u:1,del:1}],need:[null,'nope',5]})"}.items():
        g = app({'data': st}); g.evaluate("F.peers=[{host:'1.1.1.1',port:1,name:'PC'}];" + o + ';0'); page(g, 'Phone and PC'); g.fill('#code', 'ABCDEFGHJKLMNPQR'); g.locator('#main form [type=submit]').click(); g.wait_for_timeout(1000); add(g, '50 lunch'); t('the other device answers with ' + n, not g.errs and len(tx(g)) == 2, g.errs)

    # ---- time
    late = store({'id': 'b', 'u': 5, 'k': 'budget', 'amt': 310000, 'from': '2026-12-01', 'to': '2026-12-31'}, T('n1', 5000, '2026-12-28'))
    for pc in (0, 1):
        g = app({'data': late}, pc=pc, when='2026-12-28T23:58:00+08:00'); a = g.locator('#main .cells').inner_text(); g.clock.run_for(4 * 60000); b = g.locator('#main .cells').inner_text(); t('left open past midnight: Home moves to the new day', '4 days' in a and '3 days' in b, b[:60])
    g = app({'data': late}, when='2026-12-28T23:58:00+08:00'); g.click('#plus'); g.locator('#ring button', has_text='Expense').click(); g.locator('dialog .amt').fill('77'); g.clock.run_for(4 * 60000); g.locator('dialog button[aria-label=Close]').click(); g.click("text=Don't save"); g.clock.run_for(60000); t('  also with a form open at midnight', '3 days' in g.locator('#main .cells').inner_text())

    # ---- nothing in it yet, and tapping fast
    g = app(); page(g, 'Monthly recap'); x = g.locator('#main').inner_text() + g.locator('#fx').inner_text(); t('Monthly recap with no records', 'Invalid' not in x and 'undefined' not in x, x[:80]); g.click('text=See the year'); g.wait_for_timeout(100); t('  See the year', not g.errs, g.errs)
    g = app({'data': store()}); g.click('#plus'); g.locator('#ring button', has_text='Expense').click(); g.locator('dialog .amt').fill('77'); x = g.locator('dialog [type=submit]').bounding_box(); [g.mouse.click(x['x'] + 30, x['y'] + 20) for _ in range(4)]; g.wait_for_timeout(600); t('four fast taps on Save make one expense', len(tx(g)) == 1, len(tx(g)))
    g = app({'data': store()}); page(g, 'Wallets'); g.click('text=Add a wallet or bank'); g.locator('dialog input').first.fill('Maya'); g.locator('dialog .amt').fill('99999999999999'); g.locator('dialog [type=submit]').click(); g.wait_for_timeout(600)
    t('an impossible wallet amount is refused, not saved and lost later', g.evaluate("Object.values(JSON.parse(F.data||'{}')).every(Core.valid)") and g.locator('dialog .err').inner_text() != '', recs(g))

    # ---- recently deleted
    now = datetime.datetime.now(datetime.timezone.utc).timestamp() * 1000; DAY = 864e5
    def gone(r, ago=0, **k): at = int(now - ago * DAY); return {'id': r['id'], 'u': at, 'del': 1, 'at': at, 'was': {x: v for x, v in r.items() if x not in ('id', 'u')}, **k}
    def counted(days, ago=0, *m, **k): d = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date() - datetime.timedelta(days=ago); return json.dumps({'bin': {'day': d.isoformat(), 'days': days, 'bin': {x['id'] + '|' + str(x['at']): 0 for x in m}, 'pic': k.get('pic', {})}})
    main = lambda g: g.locator('#main').inner_text(); live = lambda g, i: not recs(g)[i].get('del')
    def hold(g, sel, ms=1100): x = g.locator(sel).bounding_box(); g.mouse.move(x['x'] + 20, x['y'] + 15); g.mouse.down(); g.wait_for_timeout(ms); g.mouse.up(); g.wait_for_timeout(300)
    def open_rec(g, text): g.click('[data-v=records]'); g.locator('.row.ic', has_text=text).first.click(); g.wait_for_timeout(100)
    g = app({'data': store(T('e1', photo='p_a', f={'With': 'Ana'}), T('e2', 6000)), 'photos': {'p_a': PIC}, 'meta': json.dumps({'autob': 1}), 'backup': 'old'}); page(g, 'Recently deleted'); t('nothing deleted yet: it says so', '30 days' in main(g) and not g.locator('text=Empty now').count(), main(g))
    was = recs(g)['e1']; open_rec(g, 'made up e1'); hold(g, 'dialog .hold'); t('deleting says it is kept', '30 days' in g.locator('#toast').inner_text(), g.locator('#toast').inner_text()); page(g, 'Recently deleted'); t('  and it is on the page', 'made up e1' in main(g) and '30 days left' in main(g) and '₱50' in main(g), main(g))
    g.click('#top [aria-label=Search]'); g.fill('#sk', 'made up e1'); g.wait_for_timeout(100); t('  search doesn\'t find it', 'made up e1' not in main(g)); page(g, 'Backup'); g.click('text=Back up now'); g.wait_for_timeout(600); b = json.loads(g.evaluate('F.doc[2]')); t('  a backup has it, with its photo', [r for r in b['recs'] if r['id'] == 'e1'][0]['was']['photo'] == 'p_a' and b['photos'].get('p_a') == PIC, b.get('photos'))
    page(g, 'Recently deleted'); g.click('text="Bring back"'); g.wait_for_timeout(300); r = recs(g)['e1']; t('Bring back: the same record, only newer', {**r, 'u': 0} == {**was, 'u': 0} and r['u'] > was['u'], r); t('  and the page is empty', 'Nothing here' in main(g)); g.click('#toast button'); g.wait_for_timeout(200); t('  Undo puts it back in the list', not live(g, 'e1') and 'made up e1' in main(g)); g2 = app({'data': g.evaluate('F.data'), 'prev': ''}); page(g2, 'Recently deleted'); t('  still there after reopening', 'made up e1' in main(g2) and not g2.errs, g2.errs)
    hold(g, '#main .hold', 200); t('Empty now needs a hold, not a tap', 'was' in recs(g)['e1']); hold(g, '#main .hold'); t('  holding empties it, and the marker stays', {k: v for k, v in recs(g)['e1'].items() if k != 'u'} == {'id': 'e1', 'del': 1} and 'Nothing here' in main(g), recs(g)['e1']); g.wait_for_timeout(300); t('  the photo isn\'t removed right away', g.evaluate('!!F.photos.p_a'))
    # doubles, bills, pots
    g = app({'data': store(gone(T('e1')), T('e2', note='typed again'))}); page(g, 'Recently deleted'); g.click('text="Bring back"'); g.wait_for_timeout(200); t('typed again since: it asks first', g.locator('dialog').is_visible() and 'typed again' in g.locator('dialog').inner_text() and not live(g, 'e1'), g.locator('dialog').inner_text()); g.click('dialog [aria-label=Close]'); t('  closing it changes nothing', not live(g, 'e1')); g.click('#main >> text="Bring back"'); x = g.locator('dialog [type=submit]').bounding_box(); [g.mouse.click(x['x'] + 30, x['y'] + 20) for _ in range(3)]; g.wait_for_timeout(700); t('  Bring back in the question does it, once', live(g, 'e1') and len(tx(g)) == 2 and not g.locator('dialog').is_visible() and not g.errs, g.errs)
    d0 = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).date(); old = (d0 - datetime.timedelta(days=80)); auto = {'id': 'l1', 'u': 5, 'k': 'bill', 'name': 'Old plan', 'amt': 10000, 'next': old.isoformat(), 'every': 'month', 'day': old.day, 'w': 'w_cash', 'auto': 1}
    g = app({'data': store(gone(auto, 20))}); page(g, 'Recently deleted'); g.click('text="Bring back"'); g.wait_for_timeout(300); g.evaluate("hostEvent('resume','','')"); g.wait_for_timeout(300); t('a bill that logs itself comes back without logging what it missed', recs(g)['l1']['next'] >= d0.isoformat() and [x for x in tx(g) if x['date'] < d0.isoformat()] == [], (recs(g)['l1'], tx(g)))
    g = app({'data': store({'id': 'o1', 'u': 5, 'k': 'pot', 'name': 'Condo fund', 'start': 90000}, T('e1', pot='o1'), T('e2', pot='o1'))}); page(g, 'Pots'); g.locator('#main button', has_text=re.compile('Edit|Condo fund')).first.click(); g.wait_for_timeout(200); hold(g, 'dialog .hold'); t('a pot deleted', not live(g, 'o1') and 'pot' not in recs(g)['e1'], recs(g)['o1']); page(g, 'Recently deleted'); g.click('text="Bring back"'); g.wait_for_timeout(300); r = recs(g); t('  brought back with its records', r['e1'].get('pot') == r['e2'].get('pot') == 'o1' and not r['e1'].get('nb') and '2 records' in g.locator('#toast').inner_text(), r['e1'])
    g.click('#toast button'); g.wait_for_timeout(200); r = recs(g); t('  Undo takes them out again', r['o1'].get('del') and not r['e1'].get('pot') and r['o1'].get('links') == ['e1', 'e2'], r['o1'])
    # another device meanwhile
    g = app({'data': store(gone(T('e1')), T('e2'))}); join(g); page(g, 'Recently deleted'); g.click('text="Bring back"'); g.wait_for_timeout(100); sync(g, {'id': 'e1', 'u': NEW, 'del': 1}); g.locator('dialog [type=submit]').click(); g.wait_for_timeout(300); t('emptied on the other device while the question is open: it says so', 'for good' in g.locator('dialog').inner_text() and not live(g, 'e1'), g.locator('dialog').inner_text()); g.click('dialog [aria-label=Close]')
    g = app({'data': store(gone(T('e1')), T('e9', 9900))}); join(g); page(g, 'Recently deleted'); sync(g, {**T('e1'), 'u': NEW}); t('brought back on the other device while the page is open: the page follows', 'Nothing here' in main(g) and live(g, 'e1'), main(g))
    g = app({'data': store(T('e1'), T('e9', 9900))}); join(g); open_rec(g, 'made up e1'); m = gone(T('e1'), was={'k': 'tx'}); m = {**gone(T('e1')), 'u': NEW, 'at': NEW}; sync(g, m); hold(g, 'dialog .hold'); t('deleted on both, here with the form still open: what was in it is kept', recs(g)['e1'].get('was', {}).get('amt') == 5000, recs(g)['e1'])
    # cleaning by itself
    a, b2 = gone(T('a1', photo='p_a'), 31), gone(T('a2'), 29); f = {'data': store(a, b2, T('e1', photo='p_k')), 'photos': {'p_a': PIC, 'p_k': PIC, 'p_l': PIC, 'p_n': PIC}}
    g = app({**f, 'meta': counted(31, 1, a, b2, pic={'p_l': 2, 'p_n': 25})}); r = recs(g); t('opening the app clears what is over 30 days old, and only that', r['a1'] == {'id': 'a1', 'u': a['u'] + 1, 'del': 1} and 'was' in r['a2'], r['a1']); t('  and photos nothing has used for two weeks, and only those', sorted(g.evaluate('Object.keys(F.photos)')) == ['p_a', 'p_k', 'p_n'], g.evaluate('Object.keys(F.photos)'))
    g = app(f); t('without a count yet, like after a new install, nothing goes', 'was' in recs(g).get('a1', a) and len(g.evaluate('Object.keys(F.photos)')) == 4 and not g.errs, g.errs); page(g, 'Recently deleted'); t('  and it shows the days it still counts', '30 days left' in main(g) and '1 day left' in main(g), main(g))
    g = app({**f, 'data': '{torn', 'prev': 'torn', 'meta': counted(90, 1, pic={'p_a': 1, 'p_k': 1, 'p_l': 1, 'p_n': 1})}, wait=2200); add(g, '50 lunch'); g.evaluate("hostEvent('resume','','')"); g.wait_for_timeout(300); t('saved file damaged: no photo is touched', len(g.evaluate('Object.keys(F.photos)')) == 4)
    g = app({**f, 'data': store(), 'meta': counted(90, 1, pic={'p_a': 1, 'p_k': 1})}); t('no records at all: no photo is touched', len(g.evaluate('Object.keys(F.photos)')) == 4)
    g = app({**f, 'bad': {'save': 1}, 'meta': counted(31, 1, a)}); t('storage full while clearing: no crash', not g.errs and 'save' in g.locator('#toast').inner_text(), g.errs)
    start = datetime.datetime(2026, 11, 30, 16, 0, tzinfo=datetime.timezone.utc).timestamp() * 1000; m = {'id': 'a1', 'u': start, 'del': 1, 'at': start, 'was': {k: v for k, v in T('a1').items() if k not in ('id', 'u')}}
    g = app({'data': store(m, T('e1')), 'meta': json.dumps({'bin': {'day': '2026-12-30', 'days': 29, 'bin': {'a1|%d' % start: 0}, 'pic': {}}})}, when='2026-12-30T23:58:00+08:00'); a1 = 'was' in json.loads(g.evaluate('F.data') or '{}').get('a1', m); g.clock.run_for(5 * 60000); t('left open past midnight into day 30', a1 and 'was' not in recs(g)['a1'], recs(g).get('a1'))
    # messy, and a lot of it
    ugly = [T('u1', note='<img src=x onerror=alert(1)>'), T('u2', note='x' * 400), T('u3', note='\U0001F354' * 60), T('u4', amt=10**13, note=''), T('u5', note='', cat='', sub=''), {'id': 'u6', 'u': 1, 'k': 'wallet', 'name': 'W' * 200}, T('u7', t='move', w='nope', w2='w_gcash'), {'id': 'u8', 'u': 1, 'k': 'budget', 'amt': 5, 'from': '2026-12-01', 'to': '2026-12-31'}, {'id': 'u9', 'u': 1, 'k': 'debt', 'amt': 5, 'date': '2026-12-01', 'dir': 'owe'}, {'id': 'v1', 'u': 1, 'k': 'pay', 'amt': 5, 'debt': 'u9', 'date': '2026-12-01'}, {'id': 'v2', 'u': 1, 'k': 'rel', 'amt': 5, 'pot': 'zz', 'date': '2026-12-01'}, {'id': 'v3', 'u': 1, 'k': 'bill', 'name': 'No date'}]
    g = app({'data': store(*[gone(r, i) for i, r in enumerate(ugly)])}); page(g, 'Recently deleted')
    for w in (320, 384, 1100): g.set_viewport_size({'width': w, 'height': 820}); g.wait_for_timeout(60); t('odd names and amounts at %d wide: all listed, nothing sticks out' % w, g.locator('#main .row').count() == len(ugly) and not g.locator('#main .row img').count() and g.evaluate("(()=>{const m=document.querySelector('#main');return m.scrollWidth<=m.clientWidth&&[...m.querySelectorAll('.row *')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)})()"), (g.locator('#main .row').count(), g.errs))
    for _ in ugly:
        g.locator('#main >> text="Bring back"').first.click(); g.wait_for_timeout(120)
        if g.locator('dialog').is_visible(): g.locator('dialog [type=submit]').click(); g.wait_for_timeout(700)
    t('  and each one can be brought back', all(live(g, r['id']) for r in ugly) and not g.errs, g.errs); [g.click('[data-v=%s]' % v) for v in ('home', 'records', 'wallets', 'more')]; t('  and the other pages still open', not g.errs, g.errs)
    g = app({'data': store(*[gone(T('k%d' % i, 100 + i), i % 29) for i in range(4000)], T('e1'))}, wait=1500); page(g, 'Recently deleted'); n = g.locator('#main .row').count(); g.click('text=Show more'); g.wait_for_timeout(200); t('4,000 deleted: shown bit by bit', n == 100 and g.locator('#main .row').count() == 300 and '4,000' in main(g), n); g.locator('#main .hold').scroll_into_view_if_needed(); hold(g, '#main .hold'); t('  all emptied at once', not [r for r in recs(g).values() if r.get('was')] and len(tx(g)) == 1)
print('%d passed, %d failed' % (ok, bad)); sys.exit(1 if bad else 0)
