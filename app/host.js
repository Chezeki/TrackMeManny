/* The line between the screens and the device. The Android and Windows apps each answer these calls; the draft has no device, so HOST is null there.
   Everything goes through call(name, ...text) and comes back as text. */
const HOST = (() => {
  const kind = window.TMM ? 'android' : window.chrome && window.chrome.webview ? 'windows' : null; if (!kind) return null;
  const wait = {}; let n = 0;
  window.hostReply = (id, ok, text) => { const w = wait[id]; if (!w) return; delete wait[id]; ok ? w[0](text) : w[1](new Error(text)); };
  const on = {}; window.hostEvent = (type, id, text) => { if (on[type]) on[type](id, text); };
  const call = (name, ...args) => new Promise((yes, no) => { const id = String(++n); wait[id] = [yes, no]; args = args.map(String); if (kind === 'android') window.TMM.call(id, name, JSON.stringify(args)); else window.chrome.webview.postMessage(JSON.stringify({ id, name, args })); });
  return { kind, call, on };
})();
