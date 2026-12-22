const fs = require('fs'), R = f => fs.readFileSync(__dirname + '/' + f, 'utf8'), b64 = f => 'data:image/svg+xml;base64,' + fs.readFileSync(__dirname + '/brand/' + f).toString('base64'), font = fs.readFileSync(__dirname + '/brand/SaanText.woff2').toString('base64');
fs.mkdirSync(__dirname + '/out', { recursive: true });
fs.writeFileSync(__dirname + '/out/index.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>TrackMeManny app draft</title>
<meta name="claude:search" content="Clickable draft of TrackMeManny, a personal expense tracker app in green and white like a spreadsheet. Log expenses, set an allowance, track wallets and bank interest, bills, utang and savings goals, and search every record. A pug mascot sits in the header. A round plus button opens a ring of options. Uses sample data.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="icon" href="${b64('logo.svg')}">
<script>${R('app/look.js')}</script>
<style>@font-face{font-family:Saan;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:400 700;font-display:block}
${R('app/ui.css')}#draft{background:var(--gb);color:#fff;font-size:13px;display:flex;justify-content:center;gap:10px;align-items:center;padding:env(safe-area-inset-top) 10px 0}#draft button{text-decoration:underline;min-height:30px}body{display:grid;grid-template-rows:auto minmax(0,1fr)}</style></head>
<body><div id="draft"><span>Draft with sample data</span><button id="reset">Start over</button></div>
<div id="app"><header id="top"></header><div id="fx" aria-live="polite"></div><main id="main" tabindex="-1"></main><div id="ring"><p>What happened?</p></div><nav id="nav" aria-label="Main"></nav></div>
<dialog id="dlg"></dialog><div id="toast" role="status"></div>
<script>const BISCUIT = '${b64('biscuit.svg')}';</script><script>${R('app/core.js')}</script><script>${R('app/sample.js')}</script><script>${R('app/host.js')}</script><script>${R('app/ui.js')}</script></body></html>`);
/* The real app: same screens, no sample data, nothing may load from outside. */
const page = fs.readFileSync(__dirname + '/out/index.html', 'utf8');
const real = page.replace(/<title>[^<]*/, '<title>TrackMeManny').replace(/<meta name="claude:search"[^>]*>\n/, `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; form-action 'none'; base-uri 'none'">\n`).replace(/<div id="draft">.*?<\/div>\n/, '').replace(R('app/sample.js'), 'const SAMPLE = () => [];').replace('body{display:grid;grid-template-rows:auto minmax(0,1fr)}', 'body{display:grid;grid-template-rows:minmax(0,1fr)}');
if (/Draft with sample|Chooks to go', 350/.test(real)) throw 'draft left in';
fs.writeFileSync(__dirname + '/out/app.html', real);
