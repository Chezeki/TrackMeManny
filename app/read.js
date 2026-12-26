/* Reads the total and the date off a receipt photo, on this device. Nothing is sent anywhere.
   Finding and reading text: PP-OCR models (PaddleOCR, Apache 2.0) on ONNX Runtime Web (MIT). Runs in a worker, and in Node for tests. */
const Read = (() => {
  const R = {};
  /* ---------- pictures: {w, h, d} with 3 numbers a dot ---------- */
  R.fromRgba = (d, w, h) => { const o = new Uint8Array(w * h * 3); for (let i = 0, j = 0; j < o.length; i += 4) { o[j++] = d[i]; o[j++] = d[i + 1]; o[j++] = d[i + 2]; } return { w, h, d: o }; };
  const turn = p => { const o = new Uint8Array(p.d.length), W = p.h; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const a = (y * p.w + x) * 3, b = (x * W + (W - 1 - y)) * 3; o[b] = p.d[a]; o[b + 1] = p.d[a + 1]; o[b + 2] = p.d[a + 2]; } return { w: p.h, h: p.w, d: o }; };
  /* Shrinks by averaging, so small print doesn't break up. */
  const resize = (p, w, h) => {
    const o = new Float32Array(w * h * 3), sx = p.w / w, sy = p.h / h, n = Math.max(1, Math.min(4, Math.round(Math.max(sx, sy))));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0, b = 0, c = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const fx = Math.min(p.w - 1, Math.max(0, (x + (i + .5) / n) * sx - .5)), fy = Math.min(p.h - 1, Math.max(0, (y + (j + .5) / n) * sy - .5)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(p.w - 1, x0 + 1), y1 = Math.min(p.h - 1, y0 + 1), u = fx - x0, v = fy - y0, k = (y0 * p.w + x0) * 3, l = (y0 * p.w + x1) * 3, m = (y1 * p.w + x0) * 3, q = (y1 * p.w + x1) * 3, A = (1 - u) * (1 - v), B = u * (1 - v), C = (1 - u) * v, D = u * v; a += p.d[k] * A + p.d[l] * B + p.d[m] * C + p.d[q] * D; b += p.d[k + 1] * A + p.d[l + 1] * B + p.d[m + 1] * C + p.d[q + 1] * D; c += p.d[k + 2] * A + p.d[l + 2] * B + p.d[m + 2] * C + p.d[q + 2] * D; } const t = (y * w + x) * 3, z = n * n; o[t] = a / z; o[t + 1] = b / z; o[t + 2] = c / z; }
    return o;
  };
  /* ---------- finding text ---------- */
  const hull = pts => { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const r = []; for (const p of l) { while (r.length > 1 && c(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return pts.length < 3 ? pts : [...half(pts), ...half(pts.slice().reverse())]; };
  /* The smallest tilted box around the points: middle, length, height, tilt. */
  const tightBox = pts => { const h = hull(pts); let best = null; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of h) { const u = x * c + y * s, v = y * c - x * s; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; } const area = (x1 - x0) * (y1 - y0); if (!best || area < best.area) best = { area, t, w: x1 - x0, h: y1 - y0, u: (x0 + x1) / 2, v: (y0 + y1) / 2 }; }
    if (!best) return null; let { t, w, h: hh, u, v } = best; const cx = u * Math.cos(t) - v * Math.sin(t), cy = u * Math.sin(t) + v * Math.cos(t); while (t > Math.PI / 4) { t -= Math.PI / 2; [w, hh] = [hh, w]; } while (t <= -Math.PI / 4) { t += Math.PI / 2; [w, hh] = [hh, w]; } return { cx, cy, w, h: hh, t }; };
  R.find = async (e, p, side) => {
    const z = Math.min(2, side / Math.max(p.w, p.h)), W = Math.max(32, Math.round(p.w * z / 32) * 32), H = Math.max(32, Math.round(p.h * z / 32) * 32), s = resize(p, W, H), x = new Float32Array(W * H * 3), M = [.485, .456, .406], D = [.229, .224, .225], n = W * H;
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (s[i * 3 + 2 - c] / 255 - M[c]) / D[c];
    const out = await e.det.run({ [e.det.inputNames[0]]: new e.ort.Tensor('float32', x, [1, 3, H, W]) }), m = out[e.det.outputNames[0]].data, seen = new Uint8Array(n), boxes = [], st = new Int32Array(n);
    for (let i = 0; i < n; i++) { if (seen[i] || m[i] <= .3) continue; let top = 0, count = 0, sum = 0; const edge = []; st[top++] = i; seen[i] = 1; while (top) { const k = st[--top], kx = k % W, ky = (k / W) | 0; count++; sum += m[k]; let rim = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = kx + dx, b = ky + dy; if (a < 0 || b < 0 || a >= W || b >= H || m[b * W + a] <= .3) { rim = true; continue; } const q = b * W + a; if (!seen[q]) { seen[q] = 1; st[top++] = q; } } if (rim) edge.push([kx, ky]); }
      if (count < 12 || sum / count < .5) continue; const b = tightBox(edge); if (!b) continue; b.w++; b.h++; const g = b.w * b.h * 1.6 / (2 * (b.w + b.h)); b.w += g * 2; b.h += g * 2; if (Math.min(b.w, b.h) < 5) continue; b.cx = (b.cx + .5) * p.w / W; b.cy = (b.cy + .5) * p.h / H; b.w *= p.w / W; b.h *= p.h / H; boxes.push(b); }
    return boxes;
  };
  /* ---------- reading one box ---------- */
  const strip = (p, b) => { const H = 48, W = Math.min(1600, Math.max(48, Math.ceil(b.w * H / b.h / 8) * 8)), n = H * W, x = new Float32Array(n * 3), c = Math.cos(b.t), s = Math.sin(b.t), k = b.h / H, kw = b.w / W, m = Math.max(1, Math.min(3, Math.round(k))); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let r = 0, g = 0, q = 0; for (let a = 0; a < m; a++) for (let d = 0; d < m; d++) { const u = (i + (d + .5) / m) * kw - b.w / 2, v = (j + (a + .5) / m) * k - b.h / 2, fx = Math.min(p.w - 1.001, Math.max(0, b.cx + u * c - v * s - .5)), fy = Math.min(p.h - 1.001, Math.max(0, b.cy + u * s + v * c - .5)), x0 = fx | 0, y0 = fy | 0, X = fx - x0, Y = fy - y0, o = (y0 * p.w + x0) * 3, l = o + (x0 + 1 < p.w ? 3 : 0), t = y0 + 1 < p.h ? p.w * 3 : 0, A = (1 - X) * (1 - Y), B = X * (1 - Y), C = (1 - X) * Y, D = X * Y; r += p.d[o] * A + p.d[l] * B + p.d[o + t] * C + p.d[l + t] * D; g += p.d[o + 1] * A + p.d[l + 1] * B + p.d[o + t + 1] * C + p.d[l + t + 1] * D; q += p.d[o + 2] * A + p.d[l + 2] * B + p.d[o + t + 2] * C + p.d[l + t + 2] * D; } const e = j * W + i, z = m * m * 127.5; x[e] = q / z - 1; x[n + e] = g / z - 1; x[2 * n + e] = r / z - 1; } return { x, W }; };
  R.text = async (e, p, b) => {
    const { x, W } = strip(p, b), out = (await e.rec.run({ [e.rec.inputNames[0]]: new e.ort.Tensor('float32', x, [1, 3, 48, W]) }))[e.rec.outputNames[0]], [, T, K] = out.dims, d = out.data; let last = 0, t = '', sum = 0, n = 0;
    for (let i = 0; i < T; i++) { let k = 0, v = d[i * K]; for (const c of e.keep) if (d[i * K + c] > v) { v = d[i * K + c]; k = c; } if (k && k !== last) { t += e.chars[k]; sum += v; n++; } last = k; }
    return { t: t.trim(), sure: n ? sum / n : 0 };
  };
  /* Only letters, numbers and signs a receipt here would use, so a smudge never becomes a Chinese character. */
  R.engine = (ort, det, rec, dict) => { const chars = ['', ...dict, ' '], ok = /^[\x20-\x7e₱¥£€ñÑéÉ×–—’‘“”•·]$/; return { ort, det, rec, chars, keep: chars.map((c, i) => i).filter(i => ok.test(chars[i])) }; };
  /* Boxes on the same line, left to right. */
  R.lines = l => { if (!l.length) return []; const tilt = l.map(b => [b.t, b.w]).sort((a, b) => a[0] - b[0]); let half = tilt.reduce((n, b) => n + b[1], 0) / 2, t = 0; for (const [a, w] of tilt) if ((half -= w) <= 0) { t = a; break; } const c = Math.cos(t), s = Math.sin(t), q = l.map(b => ({ ...b, u: b.cx * c + b.cy * s, v: b.cy * c - b.cx * s })).sort((a, b) => a.v - b.v), rows = [];
    for (const b of q) { const r = rows.filter(r => Math.abs(r.v - b.v) < Math.min(r.h, b.h) * .5).sort((x, y) => Math.abs(x.v - b.v) - Math.abs(y.v - b.v))[0]; if (r) { r.l.push(b); r.v = r.l.reduce((n, x) => n + x.v, 0) / r.l.length; r.h = Math.max(r.h, b.h); } else rows.push({ v: b.v, h: b.h, l: [b] }); }
    return rows.sort((a, b) => a.v - b.v).map(r => { r.l.sort((a, b) => a.u - b.u); return { t: r.l.map(b => b.txt).join('  '), h: r.h, sure: Math.min(...r.l.map(b => b.sure)) }; }); };
  const UPSIDE = .82;
  R.see = async (e, p, tell) => {
    const go = async (q, only, had) => { const l = had || await R.find(e, q, 1280), pick = only ? l.slice().sort((a, b) => b.w * b.h - a.w * a.h).slice(0, only) : l, r = []; for (const [i, b] of pick.entries()) { const x = await R.text(e, q, b); if (x.t && x.sure > .5) r.push({ ...b, txt: x.t, sure: x.sure }); if (tell && !only) tell((i + 1) / pick.length); } return { all: l, r }; };
    let boxes = await R.find(e, p, 1280); const tall = boxes.filter(b => b.h > b.w * 1.5).length;
    if (boxes.length > 3 && tall > boxes.length * .6) { const a = turn(p), b = turn(turn(a)), s = x => x.r.reduce((n, y) => n + y.sure, 0); const x = await go(a, 8), y = await go(b, 8), up = s(x) >= s(y); p = up ? a : b; boxes = (up ? x : y).all; }
    let got = (await go(p, 0, boxes)).r; const clear = l => l.reduce((n, b) => n + b.sure, 0);
    /* Upside down, most of it reads as nonsense. Then the other way up gets a try. */
    if (boxes.length > 3 && clear(got) < boxes.length * UPSIDE) { const q = turn(turn(p)), o = (await go(q, 0)).r; if (clear(o) > clear(got)) got = o; }
    return R.lines(got);
  };
  /* ---------- making sense of it ---------- */
  const MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), pad = n => String(n).padStart(2, '0');
  /* Money on a line: 1,234.50 or 1 234.50, and the slips a reader makes, like 12,50 or 12. 50. Whole numbers only when asked. */
  const money = (t, whole) => { const r = [], s = t.replace(/(\d)\s*([.,])\s(?=\d{2}(?!\d))/g, '$1$2').replace(/(\d)\s([.,]\d{2})(?!\d)/g, '$1$2'); for (const m of s.matchAll(/(-|\()?\s*(?:₱|PHP|P(?=[\d ]))?\s*(-)?(\d{1,3}(?:[, ]\d{3})+|\d+)[.,](\d{2})(?![\d%])(?!\s*%)/gi)) { const v = +m[3].replace(/[, ]/g, '') * 100 + +m[4]; if (v < 1e8) r.push({ v, neg: !!(m[1] || m[2]) }); } if (!r.length && whole) for (const m of s.matchAll(/(?:₱|PHP|\bP)\s*(\d{1,3}(?:,\d{3})+|\d{1,6})(?![\d.,]*\d)/gi)) r.push({ v: +m[1].replace(/,/g, '') * 100, neg: false }); return r; };
  /* Words that say what the amount beside them is. Spaces are dropped first, since readers lose them. */
  const RANK = [[/grandtotal|totalamountdue|totaldue|amountdue|amtdue|nettotal|netamount|netdue|payable|totalamountsent|totalamountpaid|totalpaid|youpaid|amountpaid|totalincl|totalsalesincl|totalamountincl|rou?nd?e?d?tota|roundedtota|afterround|^due$/, 14], [/^tota[li1]?(rm|php|p|amount|sales|bill|amt)?$|totalsales|totalamount|amountsent/, 9], [/tota/, 6], [/^amount(?!tend)|purchase|^pay$/, 5], [/sub-?tota/, 2]];
  const NOT = /change|sukli|tender|cash(?!bill)|discount|saving|vatable|vatamount|vatsales|vat-?exempt|zero-?rated|lessvat|totalvat|totalgst|totai?gst|includedgst|includesgst|suppl|tax(?!incl|inv)|gstpay|balance|points|roundingadj|exclu|exclgst|deposit|perliter|servicecharge|fee\b/, FEW = /qty|quantity|item|pcs|count/;
  R.total = lines => {
    const found = [], all = [], key = t => t.toLowerCase().replace(/0/g, m => m).replace(/[^a-z0]/g, '').replace(/t0ta/g, 'tota').replace(/0/g, '').replace(/totai/g, 'total');
    lines.forEach((l, i) => { const k = key(l.t), ms = money(l.t, true).filter(m => m.v > 0 && !m.neg); ms.forEach(m => all.push({ v: m.v, i, not: NOT.test(k) })); const hit = RANK.find(r => r[0].test(k)); if (!hit || NOT.test(k)) return;
      let m = ms.length ? Math.max(...ms.map(x => x.v)) : 0; /* the amount may sit on the next line, on its own */ if (!m) for (const j of [i + 1, i - 1]) { const o = lines[j]; if (o && key(o.t).replace(/^(rm|php|p)$/, '').length < 3) { const q = money(o.t, true).filter(z => z.v > 0); if (q.length) { m = q[q.length - 1].v; break; } } } if (m) found.push({ v: m, s: FEW.test(k) ? 3 : hit[1] + i / lines.length * 2, i }); });
    const cash = re => { for (const [i, l] of lines.entries()) if (re.test(key(l.t))) { const q = money(l.t, true); if (q.length) return q[q.length - 1].v; const o = lines[i + 1], z = o && key(o.t).length < 3 ? money(o.t, true) : []; if (z.length) return z[0].v; } return null; }, paid = cash(/cash(?!ier|bill|inv)|tender/), back = cash(/change|sukli/), sum = paid !== null && back !== null && paid > back ? paid - back : null;
    /* Strongest label first; then cash minus change, and how often the same amount shows up, back it up or overrule it. */
    const score = new Map(); for (const f of found) score.set(f.v, Math.max(score.get(f.v) || 0, f.s)); if (sum) score.set(sum, (score.get(sum) || 0) + (score.has(sum) ? 8 : 5)); let agree = new Map(); for (const [v, n] of [...score]) { const c = all.filter(a => a.v === v && !a.not).length; agree.set(v, (c > 1 ? 1 : 0) + (v === sum ? 1 : 0) + (n >= 14 ? 1 : 0)); score.set(v, n + Math.min(3, Math.max(0, c - 1)) * 1.5); }
    const best = [...score].sort((a, b) => b[1] - a[1] || b[0] - a[0]); let v = best.length ? best[0][0] : 0; /* a total rounded to 5 centavos comes after the exact one */ const last = found.filter(f => f.s >= 6 && f.v !== v && Math.abs(f.v - v) < 6 && f.i > Math.max(...found.filter(g => g.v === v).map(g => g.i))).pop(); if (last) v = last.v; const near = best[1] && Math.abs(best[1][0] - v) < 100, sure = best.length ? (agree.get(v) > 1 && !near ? 2 : 1) : 0;
    if (!v) { const rest = all.filter(a => !a.not); v = rest.length ? Math.max(...rest.map(a => a.v)) : 0; }
    const others = [...new Set([...best.map(b => b[0]), ...all.map(a => a.v).sort((a, b) => b - a)])].filter(x => x !== v).slice(0, 5); return { v, sure, others };
  };
  /* Dates, the way receipts here print them. When a date could be read two ways, take the month first unless that lands in the future or far back. */
  R.date = (lines, today, dayFirst) => {
    const out = [], now = Date.parse(today), put = (y, m, d, n) => { if (y < 100) y += 2000; if (m < 1 || m > 12 || d < 1 || d > new Date(y, m, 0).getDate()) return false; const iso = y + '-' + pad(m) + '-' + pad(d), age = (now - Date.parse(iso)) / 864e5; if (age < -1 || age > 3700) return false; out.push({ iso, n: n - (age > 400 ? 3 : 0), age }); return true; };
    lines.forEach((l, i) => { const t = l.t.replace(/[|]/g, '1').replace(/(\d)[oO](?=\d|\b)/g, '$10'), k = t.toLowerCase().replace(/[^a-z]/g, ''); let n = 10 - i / lines.length; if (/date|petsa/.test(k)) n += 4; if (/\d{1,2}[:.]\d{2}/.test(t.replace(/\d+[\/.-]\d+[\/.-]\d+/, ''))) n += 3; if (/valid|until|issued|accred|permit|ptu|expir|expiry|bir|min\b|due(?!date)|deliver|birth|return|exchange|since/.test(k)) n -= 9;
      let m; for (m of t.matchAll(/(?<!\d)(20\d{2})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{1,2})(?!\d{3})/g)) put(+m[1], +m[2], +m[3], n);
      for (m of t.matchAll(/(?<!\d)(\d{1,2})\s*[-\/.~]\s*(\d{1,2})\s*[-\/.~]\s*(20\d{2}|\d{2})(?=\D|\d{1,2}:|$)/g)) { const a = +m[1], b = +m[2], y = +m[3], md = () => put(y, a, b, n), dm = () => put(y, b, a, n); dayFirst ? dm() || md() : md() || dm(); }
      for (m of t.matchAll(/([a-z]{3})[a-z]*\.?\s*[-\/ ]?\s*(\d{1,2})(?!\d)(?:st|nd|rd|th)?\s*[-,\/. ]*\s*(20\d{2}|\d{2}(?!\d|:))/gi)) { const q = MON.indexOf(m[1].toLowerCase()); if (q >= 0) put(+m[3], q + 1, +m[2], n); }
      for (m of t.matchAll(/(?<!\d)(\d{1,2})\s*[-\/. ]*\s*([a-z]{3})[a-z]*\.?\s*[-,\/'. ]*\s*(20\d{2}|\d{2})(?!\d{3})/gi)) { const q = MON.indexOf(m[2].toLowerCase()); if (q >= 0) put(+m[3], q + 1, +m[1], n); } });
    out.sort((a, b) => b.n - a.n); return out.length ? { v: out[0].iso, sure: out[0].n > 9 ? 2 : 1 } : { v: '', sure: 0 };
  };
  R.receipt = (lines, today) => { const t = R.total(lines), d = R.date(lines, today); return { amt: t.v, amtSure: t.sure, others: t.others, date: d.v, dateSure: d.sure, lines: lines.length }; };
  return R;
})();
if (typeof module !== 'undefined') module.exports = Read;
