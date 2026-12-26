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
def camera_open():
    """The emulated camera can take most of a minute the first time."""
    for _ in range(20):
        if any(t == 'Shutter' for a, d, b in nodes() for t in (a, d)): return
        time.sleep(3)
    raise AssertionError('the camera did not open')
def sheet_open():
    for _ in range(12):
        if any('taken on' in d for a, d, b in nodes()): return
        time.sleep(2)
    raise AssertionError('the photo sheet did not open')
def back_to(t):
    A('input', 'keyevent', 'BACK')
    for _ in range(8):
        time.sleep(3)
        if any(t in (a, d) for a, d, b in nodes()): return
    raise AssertionError('expected "%s" after going back' % t)
def scan(): tap('Add something'); tap('Receipt'); camera_open(); back_to('Photo of the receipt')

def receipt():
    """Receipt opens the camera by itself, changing your mind keeps the form, and a photo fills in the amount and the date."""
    scan(); tap('Photos'); sheet_open(); back_to('Photo of the receipt')
    tap('Photos'); was = None
    for _ in range(10):  # wait until the sheet has stopped moving, or the tap lands above it and closes it
        time.sleep(2); cells = [b for a, d, b in nodes() if 'taken on' in d]
        if cells and cells == was: break
        print('photo sheet', cells[:1], flush=True); was = cells
    assert cells, 'no recent photos listed'; press(cells[0])
    for _ in range(40):
        l = [a for a, d, b in nodes()]
        if any(a.startswith('Got the amount and the date') for a in l): break
        assert not any("couldn't read it" in a or "couldn&#39;t read it" in a for a in l), 'the reader did not start on this phone'; time.sleep(3)
    else: raise AssertionError('the reader took too long')
    assert any('410.5' in a for a, d, b in nodes()), 'wrong amount: %s' % l; print('read 410.50 from the test receipt')
def heic():
    """Samsung phones can save photos as HEIC, which the web view can't open but Android can."""
    sp.run(['adb', 'push', 'receipt.heic', '/sdcard/Pictures/y.heic']); A('am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file:///sdcard/Pictures/y.heic'); time.sleep(4)
    scan(); tap('Photos'); was = None
    for _ in range(10):
        time.sleep(2); cells = [b for a, d, b in nodes() if 'taken on' in d]
        if len(cells) > 1 and cells == was: break
        was = cells
    assert len(cells or []) > 1, 'the HEIC photo is not in the list'; press(cells[0])
    for _ in range(40):
        l = [a for a, d, b in nodes()]
        if any(a.startswith('Got the amount') for a in l): break
        assert not any('HEIC photo' in a for a in l), 'Android could not open the HEIC photo'; time.sleep(3)
    else: raise AssertionError('the HEIC photo was not read')
    assert '205' in l, 'wrong amount: %s' % l; print('read 205 from the HEIC photo')
def camera():
    scan(); tap('Take photo'); camera_open(); tap('Shutter'); time.sleep(4); tap('Done'); time.sleep(4); sees('Your receipt')
def share():
    tap('Everything'); [A('input', 'swipe', '500', '1800', '500', '400') for _ in range(2)]; time.sleep(2); tap('Sheet in and out'); A('input', 'swipe', '500', '1700', '500', '900'); time.sleep(2); tap('Share Excel')
    for _ in range(10):
        l = [a for a, d, b in nodes()]
        if any(a.startswith('Sharing') for a in l) and any(a.endswith('.xlsx') for a in l): return
        time.sleep(3)
    raise AssertionError('the Excel file is not in the share sheet')

sp.run(['adb', 'push', 'receipt.jpg', '/sdcard/Pictures/x.jpg']); A('am', 'broadcast', '-a', 'android.intent.action.MEDIA_SCANNER_SCAN_FILE', '-d', 'file:///sdcard/Pictures/x.jpg')
for job in (receipt, heic, camera, share):
    for go in range(5):
        A('am', 'force-stop', APP); time.sleep(2); A('logcat', '-c'); A('am', 'start', '-W', '-n', APP + '/.MainActivity'); time.sleep(12); p = pid(); bad = ''
        try: job()
        except AssertionError as e: bad = str(e)
        text = log(); crash = re.findall(r'.*(?:Process: ph\.trackmemanny\.app|chromium.*Uncaught|ANR in ph\.trackmemanny).*', text)
        if crash: print(job.__name__, 'CRASHED', crash[:3]); sys.exit(1)
        if not bad and p and pid() == p: print(job.__name__, 'works', flush=True); break
        # A fresh test phone sometimes restarts Google's own services, which closes the apps using them. Only that earns another try.
        if not re.search(r'Killing .*ph\.trackmemanny\.app.*in dying proc com\.google', text): print(job.__name__, 'FAILED:', bad or 'the app was closed'); print('\n'.join(re.findall(r'.*(?:CONSOLE|receipt reader|lowmemorykiller|Killing).*trackmemanny.*|.*(?:CONSOLE|receipt reader).*', text)[-25:])); print([a or d for a, d, b in nodes() if a or d][:40]); sys.exit(1)
        print(job.__name__, 'closed by the test phone, trying again', flush=True); time.sleep(20)
    else: sys.exit(1)
