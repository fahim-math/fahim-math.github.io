/* حاسبة فهيم © أ. فهيم اليوسفي — قارئ المسائل المصوّرة (يعمل على الجهاز) */
import * as ort from './ort.wasm.min.mjs';
const BASE = self.location.href.replace(/[^/]*$/, '').replace(/\?.*$/, '');
const VER = '1';
ort.env.wasm.numThreads = 1;
ort.env.wasm.simd = true;
ort.env.wasm.wasmPaths = BASE;
let ENC = null, DEC = null, VOC = null, loading = null;

async function fetchProg(url, onp) {
  const r = await fetch(url, { cache: 'force-cache' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); onp(b.length, b.length); return b; }
  const rd = r.body.getReader(); const parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onp(got, total); }
  const out = new Uint8Array(got); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
function load() {
  if (loading) return loading;
  loading = (async () => {
    const files = [['enc.q8.onnx', 13349613], ['dec.q8.onnx', 9545954]];
    const T = files.reduce((a, f) => a + f[1], 0); let done = 0;
    const bufs = [];
    for (const [f, sz] of files) {
      const b = await fetchProg(BASE + f + '?v=' + VER, (g) => postMessage({ type: 'progress', loaded: done + Math.min(g, sz), total: T }));
      done += sz; bufs.push(b);
    }
    VOC = await (await fetch(BASE + 'vocab.json?v=' + VER, { cache: 'force-cache' })).json();
    const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    ENC = await ort.InferenceSession.create(bufs[0], opt);
    DEC = await ort.InferenceSession.create(bufs[1], opt);
    postMessage({ type: 'ready' });
  })();
  loading.catch(() => { loading = null; });
  return loading;
}

/* ---------- grammar: keep only LaTeX the calculator understands ---------- */
const CMDS = new Set('frac dfrac tfrac sqrt int lim to infty sin cos tan sec csc cot ln log exp pi theta left right cdot times div leq geq le ge neq ne pm mp circ prime displaystyle textstyle operatorname mathrm quad qquad vert mid lbrace rbrace lvert rvert big Big bigl bigr Bigl Bigr limits rightarrow'.split(' '));
const CMDL = [...CMDS];
const TXTW = ['lim', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp', 'd', 'dx', 'e', 'x'];
const LET = new Set('xyeidf'.split(''));
const SUBOK = new Set(['int', 'lim', 'log']);
const isA = c => /[A-Za-z]/.test(c);
function ok(s) {
  let i = 0; const n = s.length; const st = []; let pend = false, last = null, txt = null;
  while (i < n) {
    const c = s[i];
    if (c === '\\') {
      let j = i + 1; while (j < n && isA(s[j])) j++;
      const name = s.slice(i + 1, j);
      if (j === i + 1) {
        if (j < n) { if (!',;! {}|'.includes(s[j])) return false; i = j + 1; last = null; continue; }
        return true;
      }
      if (txt !== null) return false;
      if (j === n) return CMDL.some(k => k.startsWith(name));
      if (!CMDS.has(name)) return false;
      pend = name === 'operatorname' || name === 'mathrm';
      if (name !== 'limits' && name !== 'displaystyle' && name !== 'textstyle') last = name;
      i = j; continue;
    }
    if (c === ' ' || c === '*') { i++; continue; }
    if (c === '{') { if (pend) { st.push('T'); txt = ''; } else st.push('G'); pend = false; last = null; }
    else if (c === '}') {
      if (!st.length) return false;
      const k = st.pop();
      if (k === 'T') { if (!TXTW.includes(txt)) return false; last = SUBOK.has(txt) ? txt : null; txt = null; } else last = null;
    } else if (txt !== null) {
      if (!isA(c)) return false; txt += c; if (!TXTW.some(w => w.startsWith(txt))) return false;
    } else if (c === '_') { if (!SUBOK.has(last)) return false; last = null; }
    else if (isA(c)) { if (!LET.has(c)) return false; last = null; }
    else if ('&~"#$@?`;:!\''.includes(c)) return false;
    else last = null;
    pend = false; i++;
  }
  return true;
}
const bal = s => { let d = 0; for (const c of s) { if (c === '{') d++; else if (c === '}') d--; } return d === 0; };

/* ---------- image preparation ---------- */
function resize(src, w, h, nw, nh) { // area average when shrinking, bilinear when enlarging
  const out = new Float32Array(nw * nh);
  if (nw <= w && nh <= h) {
    const sx = w / nw, sy = h / nh;
    for (let y = 0; y < nh; y++) {
      const y0 = y * sy, y1 = y0 + sy;
      for (let x = 0; x < nw; x++) {
        const x0 = x * sx, x1 = x0 + sx; let s = 0, a = 0;
        for (let yy = Math.floor(y0); yy < Math.min(h, Math.ceil(y1)); yy++) {
          const wy = Math.min(yy + 1, y1) - Math.max(yy, y0); if (wy <= 0) continue;
          for (let xx = Math.floor(x0); xx < Math.min(w, Math.ceil(x1)); xx++) {
            const wx = Math.min(xx + 1, x1) - Math.max(xx, x0); if (wx <= 0) continue;
            s += src[yy * w + xx] * wx * wy; a += wx * wy;
          }
        }
        out[y * nw + x] = a ? s / a : 255;
      }
    }
  } else {
    for (let y = 0; y < nh; y++) {
      const fy = Math.max(0, Math.min(h - 1, (y + 0.5) * h / nh - 0.5)), y0 = Math.floor(fy), y1 = Math.min(h - 1, y0 + 1), dy = fy - y0;
      for (let x = 0; x < nw; x++) {
        const fx = Math.max(0, Math.min(w - 1, (x + 0.5) * w / nw - 0.5)), x0 = Math.floor(fx), x1 = Math.min(w - 1, x0 + 1), dx = fx - x0;
        out[y * nw + x] = (src[y0 * w + x0] * (1 - dx) + src[y0 * w + x1] * dx) * (1 - dy) + (src[y1 * w + x0] * (1 - dx) + src[y1 * w + x1] * dx) * dy;
      }
    }
  }
  return out;
}
function maxf(a, w, h, k) {
  const r = k >> 1, t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let d = -r; d <= r; d++) { const xx = Math.min(w - 1, Math.max(0, x + d)); const v = a[y * w + xx]; if (v > m) m = v; } t[y * w + x] = m; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let d = -r; d <= r; d++) { const yy = Math.min(h - 1, Math.max(0, y + d)); const v = t[yy * w + x]; if (v > m) m = v; } o[y * w + x] = m; }
  return o;
}
function boxf(a, w, h, k) {
  const r = k >> 1, t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let d = -r; d <= r; d++) s += a[y * w + Math.min(w - 1, Math.max(0, x + d))]; t[y * w + x] = s / k; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let d = -r; d <= r; d++) s += t[Math.min(h - 1, Math.max(0, y + d)) * w + x]; o[y * w + x] = s / k; }
  return o;
}
function otsu(v) {
  const hst = new Float64Array(256); for (const x of v) hst[Math.max(0, Math.min(255, x | 0))]++;
  let tot = v.length, sm = 0; for (let i = 0; i < 256; i++) sm += i * hst[i];
  let wb = 0, sb = 0, best = 0, t = 128;
  for (let i = 0; i < 256; i++) { wb += hst[i]; if (!wb) continue; const wf = tot - wb; if (!wf) break; sb += i * hst[i]; const mb = sb / wb, mf = (sm - sb) / wf, b = wb * wf * (mb - mf) * (mb - mf); if (b > best) { best = b; t = i; } }
  return t;
}
function pct(a, p) { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(p / 100 * (s.length - 1)))]; }
function clean(g, w, h) {
  const f = Math.max(1, Math.round(Math.min(h, w) / 160));
  const sw = Math.max(1, Math.floor(w / f)), sh = Math.max(1, Math.floor(h / f));
  const sm = resize(g, w, h, sw, sh);
  const k = Math.max(3, (Math.floor(Math.min(sw, sh) / 6)) | 1);
  let bg = boxf(maxf(sm, sw, sh, k), sw, sh, k);
  bg = resize(bg, sw, sh, w, h);
  let n = new Float32Array(w * h);
  for (let i = 0; i < n.length; i++) n[i] = Math.min(255, Math.max(0, g[i] / Math.max(1, bg[i]) * 255));
  if (pct(n, 50) < 128) for (let i = 0; i < n.length; i++) n[i] = 255 - n[i];
  const t = Math.min(otsu(n), 235);
  const rows = new Float32Array(h), cols = new Float32Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (n[y * w + x] < t) { rows[y]++; cols[x]++; }
  const rth = Math.max(1, 0.004 * w), cth = Math.max(1, 0.01 * h);
  let y0 = -1, y1 = -1, x0 = -1, x1 = -1;
  for (let y = 0; y < h; y++) if (rows[y] > rth) { if (y0 < 0) y0 = y; y1 = y; }
  for (let x = 0; x < w; x++) if (cols[x] > cth) { if (x0 < 0) x0 = x; x1 = x; }
  if (y0 < 0 || x0 < 0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, c = new Float32Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) c[y * cw + x] = n[(y + y0) * w + x + x0];
  const lo = pct(c, 1), hi = pct(c, 99.5), d = Math.max(1, hi - lo);
  for (let i = 0; i < c.length; i++) c[i] = Math.min(255, Math.max(0, (c[i] - lo) / d * 255));
  return { c, w: cw, h: ch };
}
function prep(C, H) {
  const s = H / C.h, nw = Math.max(1, Math.round(C.w * s));
  if (nw > 672) return null;
  const im = resize(C.c, C.w, C.h, nw, H);
  const W = Math.max(32, Math.ceil(nw / 32) * 32), HH = Math.max(32, Math.ceil(H / 32) * 32);
  const a = new Float32Array(W * HH).fill((1 - 0.7931) / 0.1738);
  for (let y = 0; y < H; y++) for (let x = 0; x < nw; x++) a[y * W + x] = (Math.round(im[y * nw + x]) / 255 - 0.7931) / 0.1738;
  return new ort.Tensor('float32', a, [1, 1, HH, W]);
}

/* ---------- decoding with the grammar filter ---------- */
async function decode(x, maxlen) {
  const ctx = (await ENC.run({ img: x })).ctx;
  const out = [1]; let s = '', lp = 0;
  for (let step = 0; step < maxlen; step++) {
    const tok = new ort.Tensor('int64', BigInt64Array.from(out.map(BigInt)), [1, out.length]);
    const lg = (await DEC.run({ tok, ctx })).logits.data;
    let mx = -Infinity; for (let i = 0; i < lg.length; i++) if (lg[i] > mx) mx = lg[i];
    let z = 0; for (let i = 0; i < lg.length; i++) z += Math.exp(lg[i] - mx);
    const lz = Math.log(z) + mx;
    const idx = Array.from(lg.keys()).sort((a, b) => lg[b] - lg[a]).slice(0, 40);
    let pick = -1;
    for (const t of idx) {
      if (t === 2) { if (ok(s) && bal(s)) { pick = t; break; } continue; }
      if (t < 3) continue;
      if (ok(s + VOC[t])) { pick = t; break; }
    }
    if (pick < 0) return { s: s.trim(), sc: -9 };
    lp += lg[pick] - lz; out.push(pick);
    if (pick === 2) return { s: s.trim(), sc: lp / Math.max(1, out.length - 1) };
    s += VOC[pick];
  }
  return { s: s.trim(), sc: -9 };
}
async function read(g, w, h) {
  const C = clean(g, w, h); if (!C) return [];
  const Hs = [24, 18, 32, 14, 40, 48], res = [];
  for (const H of Hs) {
    const x = prep(C, H); if (!x) continue;
    const r = await decode(x, 110); res.push({ s: r.s, sc: r.sc, H });
    const best = Math.max(...res.map(q => q.sc));
    if (best > -0.01) break;
  }
  res.sort((a, b) => b.sc - a.sc);
  return res;
}
self.onmessage = async e => {
  const d = e.data || {};
  try {
    if (d.cmd === 'load') { await load(); return; }
    if (d.cmd === 'read') {
      await load();
      const t0 = Date.now();
      const cands = await read(d.g, d.w, d.h);
      postMessage({ type: 'result', id: d.id, cands, ms: Date.now() - t0 });
    }
  } catch (err) { postMessage({ type: 'error', id: d.id, msg: String(err && err.message || err) }); }
};
