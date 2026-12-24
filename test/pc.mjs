/* Asks the real Windows app, through its own browser window, to read the test receipt. Start the app with WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9333 */
import fs from 'node:fs';
let page, why; for (let i = 0; i < 30 && !page; i++) { await new Promise(f => setTimeout(f, 2000)); try { const l = await (await fetch('http://127.0.0.1:9333/json')).json(); why = JSON.stringify(l).slice(0, 600); page = l.find(t => /page|webview/.test(t.type)); } catch (e) { why = String(e.cause || e); } }
if (!page) throw 'the app window did not answer: ' + why; const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((yes, no) => { ws.onopen = yes; ws.onerror = no; });
const img = fs.readFileSync(new URL('receipt.jpg', import.meta.url)).toString('base64');
ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true, returnByValue: true, expression: `(async () => { const b = new Blob([Uint8Array.from(atob('${img}'), c => c.charCodeAt(0))], { type: 'image/jpeg' }), t = Date.now(), r = await Scan.read(b, () => 0); return JSON.stringify({ amt: r.amt, date: r.date, ms: Date.now() - t }); })()` } }));
const got = await new Promise((yes, no) => { ws.onmessage = m => { const q = JSON.parse(m.data); if (q.id === 1) yes(q.result); }; setTimeout(() => no('took too long'), 120000); });
console.log('receipt on Windows:', got.result && got.result.value || JSON.stringify(got)); const r = JSON.parse(got.result.value); if (r.amt !== 41050 || !/-12-21$/.test(r.date)) process.exit(1); process.exit(0);
