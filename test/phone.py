"""Uses the app on a test phone the way a person would: photos, camera, changing your mind, sharing. Needs adb and an installed app."""
import re, subprocess as sp, sys, time
APP = 'ph.trackmemanny.app'
A = lambda *a: sp.run(['adb', 'shell', *a], capture_output=True, text=True).stdout
pid = lambda: A('pidof', APP).strip()
log = lambda: A('logcat', '-d')

def nodes():
    for _ in range(4):
        out = A('uiautomator', 'dump', '/sdcard/v.xml'); s = A('cat', '/sdcard/v.xml')
        if '<node' in s and 'dumped' in out: break
        time.sleep(2)
    g = lambda n, k: (re.search(' ' + k + '="([^"]*)"', n) or [0, ''])[1]
    return [(g(n, 'text').strip(), g(n, 'content-desc').strip(), list(map(int, re.findall(r'\d+', g(n, 'bounds'))))) for n in re.findall(r'<node .*?>', s)]
def press(b): A('input', 'tap', str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2)); time.sleep(3)
def tap(t):
    for _ in range(3):
        for a, d, b in nodes():
            if (t in (a, d) or a.startswith(t + ' ')) and b[2] > b[0] and b[3] > b[1]: return press(b)
        time.sleep(2)
    raise AssertionError('no "%s" on the screen' % t)
def sees(t): assert any(t in (a, d) for a, d, b in nodes()), 'expected "%s" on the screen' % t
def front(t): w = A('dumpsys', 'window'); f = re.findall(r'mCurrentFocus=.*', w); assert f and t.lower() in f[0].lower(), 'expected %s in front, got %s' % (t, f[:1])
def back(): A('input', 'keyevent', 'BACK'); time.sleep(4)
def form(): tap('Add something'); tap('Receipt'); sees('New expense')

def photos():
    form(); tap('Photos'); time.sleep(3); front('photopicker'); back(); sees('New expense')
    tap('Photos'); time.sleep(3); cells = [b for a, d, b in nodes() if 'taken on' in d]; assert cells, 'no recent photos listed'; press(cells[0]); time.sleep(3); sees('Remove photo')
def camera():
    form(); tap('Take photo'); time.sleep(4); front('camera'); back(); sees('New expense')
    tap('Take photo'); time.sleep(4); tap('Shutter'); time.sleep(4); tap('Done'); time.sleep(4); sees('Remove photo')
def share():
    tap('Everything'); [A('input', 'swipe', '500', '1800', '500', '400') for _ in range(2)]; time.sleep(2); tap('Sheet in and out'); A('input', 'swipe', '500', '1700', '500', '900'); time.sleep(2); tap('Share Excel'); time.sleep(4); front('chooser')
    assert any(a.endswith('.xlsx') for a, d, b in nodes()), 'the Excel file is not in the share sheet'

A('screencap', '-p', '/sdcard/Pictures/x.png'); A('am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file:///sdcard/Pictures/x.png')
for job in (photos, camera, share):
    for go in range(5):
        A('am', 'force-stop', APP); time.sleep(2); A('logcat', '-c'); A('am', 'start', '-W', '-n', APP + '/.MainActivity'); time.sleep(12); p = pid(); bad = ''
        try: job()
        except AssertionError as e: bad = str(e)
        text = log(); crash = re.findall(r'.*(?:Process: ph\.trackmemanny\.app|chromium.*Uncaught).*', text)
        if crash: print(job.__name__, 'CRASHED', crash[:3]); sys.exit(1)
        if not bad and p and pid() == p: print(job.__name__, 'works', flush=True); break
        # A fresh test phone sometimes restarts Google's own services, which closes the apps using them. Only that earns another try.
        if not re.search(r'Killing .*ph\.trackmemanny\.app.*in dying proc com\.google', text): print(job.__name__, 'FAILED:', bad or 'the app was closed'); print([a or d for a, d, b in nodes() if a or d][:40]); sys.exit(1)
        print(job.__name__, 'closed by the test phone, trying again', flush=True); time.sleep(20)
    else: sys.exit(1)
