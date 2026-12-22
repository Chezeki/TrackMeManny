/* Light or dark. Runs before anything is drawn, so the screen never flashes white. The choice stays on this device. */
const LOOK = (() => {
  const root = document.documentElement, mq = window.matchMedia('(prefers-color-scheme: dark)'), KEY = 'tmm-look'; let pick = root.dataset.look || 'auto', sys = null;
  if (window.TMM && window.TMM.look) { const a = window.TMM.look().split('|'); pick = a[0]; sys = a[1] === '1'; }
  else if (!root.dataset.look) try { pick = localStorage.getItem(KEY) || 'auto'; } catch (e) {}
  if (!['auto', 'light', 'dark'].includes(pick)) pick = 'auto';
  const L = { get pick() { return pick; }, get dark() { return pick === 'dark' || (pick === 'auto' && (sys === null ? mq.matches : sys)); }, tell: null,
    paint() { root.classList.toggle('dark', L.dark); if (L.tell) L.tell(pick, L.dark); },
    set(p) { pick = p; try { localStorage.setItem(KEY, p); } catch (e) {} L.paint(); }, system(d) { sys = d; L.paint(); } };
  mq.addEventListener('change', () => L.paint()); L.paint(); return L;
})();
