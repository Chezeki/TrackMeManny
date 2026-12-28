import json,os,random,subprocess as sp,sys,time,re
exec(open('phone.py').read().split('def scan')[0])
D='/data/data/%s/files/data/'%APP; N=0
def adb(*a): return sp.run(['adb',*a],capture_output=True,text=True)
def say(n,ok,i=''):
    global N; N+=not ok; print(('PASS ' if ok else 'BUG  ')+n,'|',str(i)[:1700],flush=True)
def stop(): A('am','force-stop',APP); time.sleep(1.5)
def start(w=9):
    # The test phone sometimes restarts Google's services, which closes every app using them. Then it's opened again.
    for _ in range(4):
        adb('logcat','-c'); A('am','start','-W','-n',APP+'/.MainActivity'); time.sleep(w)
        if pid(): return
        print('closed by the phone, again',re.findall(r'Killing .*trackmemanny.*',log())[-1:],flush=True); time.sleep(15)
def L():
    for _ in range(4):
        l=[x or d for x,d,_ in nodes() if x or d]
        if l: return l
        time.sleep(3)
    return []
def crash(): return re.findall(r'.*(?:Process: ph\.trackmemanny\.app|chromium.*Uncaught|ANR in ph\.trackmemanny|OutOfMemory).*',log())[:3]
def cat(f): return A('cat',D+f)
def put(files):
    stop(); uid=A('stat','-c','%u',D).strip()
    for f,t in files.items(): open('x','w').write(t); adb('push','x','/data/local/tmp/x'); A('cp','/data/local/tmp/x',D+f)
    A('chown','-R',uid+':'+uid,D); A('restorecon','-R',D)
def J(t):
    try: return json.loads(t)
    except Exception: return None
def txs(o): return [r for r in (o or {}).values() if r.get('k')=='tx' and not r.get('del')]
def box():
    for _ in range(5):
        A('uiautomator','dump','/sdcard/v.xml'); m=re.search(r'class="android.widget.EditText"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',A('cat','/sdcard/v.xml'))
        if m: return list(map(int,m.groups()))
        time.sleep(2)
def typed(t): b=box(); assert b,'no typing box'; press(b); A('input','text',t.replace(' ','%s')); time.sleep(.6); A('input','keyevent','ENTER'); time.sleep(2.5)
W=[{'id':'w_cash','u':1,'k':'wallet','name':'Cash','o':1}]
def recs(n,photo=0): return {x['id']:x for x in W+[{'id':'m%d'%i,'u':1700000000000+i,'c':1700000000000+i,'k':'tx','t':'out','amt':1000+i,'date':'2026-%02d-%02d'%(1+i%12,1+i%28),'cat':'Food','sub':'Lunch','note':'made up %d'%i,'w':'w_cash',**({'photo':'p_x%d'%i} if i<photo else {})} for i in range(n)]}
def run(n,f):
    try: f()
    except Exception as e: say(n+' ran',False,repr(e)+' '+str([a or d for a,d,b in nodes() if a or d][:25]))
    c=crash(); say(n+': no crash',not c,c)
def update():
    for v in sys.argv[2:]:
        adb('uninstall',APP); r=adb('install',v+'.apk'); adb('root'); time.sleep(3); start(14); typed('77 lunch'); a=txs(J(cat('data.json'))); r=adb('install','-r','t.apk').stdout; start(12); b=txs(J(cat('data.json')) or {})
        say('update over '+v+' keeps the record','Success' in r and [x['amt'] for x in a]==[7700] and [x['id'] for x in b]==[x['id'] for x in a],(r.strip()[-20:],a,b)); typed('88 dinner'); say('  and still saves',len(txs(J(cat('data.json'))))==2); print([x or d for x,d,_ in nodes() if x or d][:12])
def damaged():
    put({'data.json':'{torn','data.prev.json':'torn too'}); start(12); typed('50 lunch'); l=A('ls',D); say('both files damaged: copies kept, app works','data.json.damaged1' in l and 'data.prev.json.damaged1' in l and cat('data.json.damaged1')=='{torn' and len(txs(J(cat('data.json'))))==1,l)
    put({'data.json':'{torn','data.prev.json':json.dumps(recs(40))}); start(12); say('newest damaged: opens the one before',(lambda l:any('This month' in x for x in l))(L()),''); typed('50 lunch'); say('  all there',len(txs(J(cat('data.json'))))==41)
def killed():
    put({'data.json':json.dumps(recs(6000)),'data.prev.json':json.dumps(recs(6000))}); low=6000; worst=[]
    for i in range(12):
        start(6); b=box(); press(b); A('input','text','5'+str(i)+'%slunch'); p=pid(); adb('shell','input keyevent ENTER & sleep %.2f; kill -9 %s'%(random.random()*1.2,p)); time.sleep(1); a,z=J(cat('data.json')),J(cat('data.prev.json')); n=len(txs(a if a else z)); worst.append(n); 
        if n<low: say('killed while saving, round %d'%i,False,(n,low)); return
        low=n
    say('killed 12 times while saving: a good file every time',True,worst); start(8); say('  and it opens',(lambda l:any('This month' in x for x in l))(L()),'')
def swipe(n=2): [A('input','swipe','500','1800','500','400') for _ in range(n)]; time.sleep(1.5)
def backup_page(): tap('Everything'); swipe(3); tap('Backup')
def save_it():
    for t in ('SAVE','Save'):
        for a,d,b in nodes():
            if a==t: press(b); return
    raise AssertionError('no Save button')
def photos():
    import base64; pic='data:image/jpeg;base64,'+base64.b64encode(os.urandom(97000)).decode()
    for n in (100,300,600):
        stop(); A('rm','-f','/sdcard/Download/*.json'); put({'data.json':json.dumps(recs(700,n)),'data.prev.json':'','photos/p_x0':pic}); adb('shell','cd %sphotos; for i in $(seq 1 %d); do cp p_x0 p_x$i; done; chown -R $(stat -c %%u .) .; restorecon -R .'%(D,n-1)); start(12); backup_page(); tap('Back up now'); time.sleep(6)
        for _ in range(12):
            if any(a in('SAVE','Save') for a,d,b in nodes()): break
            time.sleep(4)
        save_it(); time.sleep(25); s=A('ls','-l','/sdcard/Download'); m=int(A('stat -c %s /sdcard/Download/*.json').strip().split()[0] or 0); tail=A('tail -c 40 /sdcard/Download/*.json'); say('backup with %d receipt photos'%n,m>n*125000 and tail.endswith('"}}'),s.strip()[-120:]+' '+str(crash()))
def back():
    A('rm','-rf',D+'photos'); A('mkdir',D+'photos'); put({'data.json':json.dumps(recs(1)),'data.prev.json':''}); start(12); backup_page(); swipe(1); tap('Choose a file'); time.sleep(5); tap('TrackMeManny backup')
    for _ in range(40):
        time.sleep(5); n=len(A('ls',D+'photos').split()); l=[a for a,d,b in nodes() if a.startswith('Restored') or 'couldn' in a]
        if l: break
    say('restore 700 records and 600 photos',n==600 and len(txs(J(cat('data.json'))))==700,(n,l,crash()))
def finish():
    A('rm','-rf',D+'photos'); A('mkdir',D+'photos'); put({'data.json':json.dumps(recs(20)),'data.prev.json':''}); A('rm','-f','/sdcard/Download/*.json'); start(12); backup_page(); tap('Back up now'); time.sleep(4); A('kill','-9',pid()); time.sleep(3); save_it(); time.sleep(12); l=L()
    say('phone closes the app while you pick where to save: it comes back',any('This month' in x for x in l),l); say('  and says it did not save',bool(re.findall(r'Toast.*trackmemanny|trackmemanny.*Toast',log())),[x[:150] for x in re.findall(r'.*Toast.*',log())[-3:]]); say('  with every record',len(txs(J(cat('data.json'))))==20)
    stop(); start(10); tap('Add something'); tap('Receipt'); camera_open(); A('kill','-9',pid()); time.sleep(3); tap('Shutter'); time.sleep(4); tap('Done'); time.sleep(12); say('same while the camera is open',any('This month' in x for x in L()) and len(txs(J(cat('data.json'))))==20,L())
def lock():
    put({'data.json':json.dumps(recs(20)),'data.prev.json':''}); P='/data/data/%s/shared_prefs/'%APP; uid=A('stat','-c','%u',D).strip(); A('mkdir','-p',P); open('x','w').write('<?xml version="1.0" encoding="utf-8" standalone="yes" ?>\n<map><boolean name="lock" value="true" /><boolean name="asked" value="true" /></map>'); adb('push','x',P+'app.xml'); A('chown','-R',uid+':'+uid,P); A('restorecon','-R',P); A('locksettings','set-pin','1234'); start(10)
    secret=lambda:[x for x in L() if 'made up' in x or 'Spent today' in x or '₱' in x]
    say('locked: nothing of yours on the screen',not secret(),[x or d for x,d,_ in nodes() if x or d][:8]); b=box(); b and press(b); print('PIN page',[x or d for x,d,_ in nodes() if x or d][:14]); [A('input','keyevent',k) for k in ('8','9','10','11','66')]; time.sleep(6); say('  right PIN opens it',bool(secret()),(L(),A('cat','/sdcard/v.xml')[:1500])); say('  screenshots are blocked','SECURE' in A('dumpsys window windows | grep -A25 "trackmemanny.app/ph" | grep -i secure')); A('input','keyevent','HOME'); time.sleep(66); A('am','start','-n',APP+'/.MainActivity'); time.sleep(5); say('  asks again after a minute away',not secret()); A('input','keyevent','BACK'); time.sleep(4); say('  Back doesn\'t get past it',not secret()); A('input','text','1234'); A('input','keyevent','ENTER'); stop(); A('locksettings','clear','--old','1234'); A('rm','-f',P+'app.xml')
def big():
    A('settings','put','system','font_scale','2.0'); start(10); print('200% text:',L()[:14]); tap('Add something'); tap('Expense'); say('200% text: Save is on the screen',any(x=='Save' for x,_,b in nodes())); A('settings','put','system','font_scale','1.0')
adb('root'); time.sleep(4)
if sys.argv[1]=='a': run('damaged',damaged); run('killed',killed)
else: adb('install','t.apk'); start(14);  run('finish',finish); run('lock',lock); run('big text',big)
print('problems:',N); sys.exit(1 if N else 0)
