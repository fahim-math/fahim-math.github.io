/* حاسبة فهيم © أ. فهيم اليوسفي — قارئ المسائل المصوّرة (يعمل على الجهاز) */
import * as ort from './ort.wasm.min.mjs';
const BASE = self.location.href.replace(/[^/]*$/, '').replace(/\?.*$/, '');
const VER = '1';
const REV = 2;
ort.env.wasm.numThreads = 1;
ort.env.wasm.simd = true;
ort.env.wasm.wasmPaths = BASE;
let ENC = null, CKV = null, STEP = null, VOC = null, loading = null;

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
    const files = [['enc.q8.onnx', 13349613, '1'], ['ctxkv.q8.onnx', 1068199, '2'], ['step.q8.onnx', 8230291, '2']];
    const T = files.reduce((a, f) => a + f[1], 0); let done = 0;
    const bufs = [];
    for (const [f, sz, fv] of files) {
      const b = await fetchProg(BASE + f + '?v=' + fv, (g) => postMessage({ type: 'progress', loaded: done + Math.min(g, sz), total: T }));
      done += sz; bufs.push(b);
    }
    VOC = await (await fetch(BASE + 'vocab.json?v=' + VER, { cache: 'force-cache' })).json();
    const opt = { executionProviders: ['wasm'], graphOptimizationLevel: 'all' };
    ENC = await ort.InferenceSession.create(bufs[0], opt);
    CKV = await ort.InferenceSession.create(bufs[1], opt);
    STEP = await ort.InferenceSession.create(bufs[2], opt);
    postMessage({ type: 'ready' });
  })();
  loading.catch(() => { loading = null; });
  return loading;
}

/* ---------- grammar: keep only LaTeX the calculator understands ---------- */
const CMDS = new Set('frac dfrac tfrac sqrt int lim to infty sin cos tan sec csc cot ln log exp pi theta left right cdot times div leq geq le ge neq ne pm mp circ prime displaystyle textstyle operatorname mathrm quad qquad vert mid lbrace rbrace lvert rvert big Big bigl bigr Bigl Bigr limits rightarrow'.split(' '));
const CMDL = [...CMDS];
const TXTW = ['lim', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp', 'd', 'dx', 'e', 'x'];
const LET = new Set('xyeidfghkntabc'.split(''));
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


/* ---------- robust preparation for real photos: shading, tilt, stray marks, neighbouring lines ---------- */
function minf(a, w, h, k) { const b = new Float32Array(a.length); for (let i = 0; i < a.length; i++) b[i] = 255 - a[i]; const m = maxf(b, w, h, k); for (let i = 0; i < m.length; i++) m[i] = 255 - m[i]; return m; }
function strokeW(m, w, h) {
  const runs = []; const step = Math.max(1, Math.floor(h / 60));
  for (let y = 0; y < h; y += step) { let r = 0; for (let x = 0; x < w; x++) { if (m[y * w + x]) r++; else if (r) { runs.push(r); r = 0; } } if (r) runs.push(r); }
  if (!runs.length) return 3; runs.sort((a, b) => a - b); return runs[runs.length >> 1];
}
function normbg(g, w, h) {
  const k0 = Math.max(9, Math.floor(Math.min(h, w) / 10)) | 1;
  let bg = minf(maxf(g, w, h, k0), w, h, k0);
  const n0 = new Float32Array(g.length); for (let i = 0; i < g.length; i++) n0[i] = Math.min(255, Math.max(0, g[i] / Math.max(1, bg[i]) * 255));
  const t = otsu(n0); const m = new Uint8Array(g.length); for (let i = 0; i < g.length; i++) m[i] = n0[i] < t ? 1 : 0;
  const sw = strokeW(m, w, h); const k = Math.min(k0, Math.max(5, Math.round(3 * sw))) | 1;
  bg = boxf(minf(maxf(g, w, h, k), w, h, k), w, h, 3);
  const n = new Float32Array(g.length); for (let i = 0; i < g.length; i++) n[i] = Math.min(255, Math.max(0, g[i] / Math.max(1, bg[i]) * 255));
  return n;
}
function labelC(m, w, h) { // 8-connected components -> {lab, comps}
  const lab = new Int32Array(w * h), par = [0];
  const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  let nx = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!m[i]) continue;
    let r = 0; const nb = [];
    if (y > 0) { if (x > 0 && lab[i - w - 1]) nb.push(lab[i - w - 1]); if (lab[i - w]) nb.push(lab[i - w]); if (x < w - 1 && lab[i - w + 1]) nb.push(lab[i - w + 1]); }
    if (x > 0 && lab[i - 1]) nb.push(lab[i - 1]);
    if (!nb.length) { par.push(nx); lab[i] = nx++; continue; }
    r = Math.min(...nb.map(find)); lab[i] = r; for (const a of nb) { const ra = find(a); if (ra !== r) par[ra] = r; }
  }
  const C = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!lab[i]) continue; const r = find(lab[i]); lab[i] = r;
    let c = C.get(r); if (!c) { c = { i: r, x0: x, x1: x, y0: y, y1: y, a: 0 }; C.set(r, c); }
    c.a++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
  }
  return { lab, comps: [...C.values()] };
}
function rotate(a, w, h, deg, fill) { // bilinear, canvas expands
  const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  const nw = Math.ceil(Math.abs(w * c) + Math.abs(h * s)), nh = Math.ceil(Math.abs(w * s) + Math.abs(h * c));
  const o = new Float32Array(nw * nh), cx = w / 2, cy = h / 2, ncx = nw / 2, ncy = nh / 2;
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const dx = x - ncx, dy = y - ncy, sx = c * dx - s * dy + cx, sy = s * dx + c * dy + cy;
    const x0 = Math.floor(sx), y0 = Math.floor(sy);
    if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) { o[y * nw + x] = fill; continue; }
    const fx = sx - x0, fy = sy - y0, i = y0 * w + x0;
    o[y * nw + x] = (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + w] * (1 - fx) + a[i + w + 1] * fx) * fy;
  }
  return { a: o, w: nw, h: nh };
}
function clean3(g0, w0, h0) {
  let g = g0, w = w0, h = h0;
  const s = Math.min(1, 900 / Math.max(w, h));
  if (s < 1) { const nw = Math.max(1, Math.round(w * s)), nh = Math.max(1, Math.round(h * s)); g = resize(g0, w0, h0, nw, nh); w = nw; h = nh; }
  else g = Float32Array.from(g0);
  let n = normbg(g, w, h);
  if (pct(n, 50) < 128) for (let i = 0; i < n.length; i++) n[i] = 255 - n[i];
  const t = Math.min(otsu(n), 230);
  let m = new Uint8Array(n.length); for (let i = 0; i < n.length; i++) m[i] = n[i] < t ? 1 : 0;
  // pieces cut by the crop edge
  let cutMed = 0;
  const cut = c => { // a piece cut by the crop edge (kept when it is a mostly-visible full-height glyph at the left/right edge)
    const tv = c.y0 <= 1 || c.y1 >= h - 2, lr = c.x0 <= 1 || c.x1 >= w - 2; if (!tv && !lr) return false; if ((c.x1 - c.x0) >= 0.5 * w) return false;
    const ch = c.y1 - c.y0 + 1, cw = c.x1 - c.x0 + 1; if (!tv && cutMed && ch >= 0.6 * cutMed && ch <= 1.8 * cutMed && cw >= 0.45 * ch) return false; return true; };
  { const L = labelC(m, w, h); const drop = new Set();
    { const hs0 = L.comps.filter(c => !(c.x0 <= 1 || c.y0 <= 1 || c.x1 >= w - 2 || c.y1 >= h - 2) && c.a >= 12).map(c => c.y1 - c.y0 + 1).sort((p, q) => p - q); cutMed = hs0.length ? hs0[hs0.length >> 1] : 0; }
    for (const c of L.comps) if (cut(c)) drop.add(c.i);
    if (drop.size) for (let i = 0; i < n.length; i++) if (drop.has(L.lab[i])) { n[i] = 255; m[i] = 0; } }
  // deskew by the variance of the row profile
  { const sc = Math.min(1, 300 / Math.max(w, h)), sw = Math.max(1, Math.round(w * sc)), sh = Math.max(1, Math.round(h * sc));
    const mf = new Float32Array(m.length); for (let i = 0; i < m.length; i++) mf[i] = m[i] * 255;
    const sm = resize(mf, w, h, sw, sh);
    const score = a => { const R = rotate(sm, sw, sh, a, 0); let sum = 0, sq = 0; for (let y = 0; y < R.h; y++) { let p = 0; for (let x = 0; x < R.w; x++) p += R.a[y * R.w + x] / 255; sum += p; sq += p * p; } const mu = sum / R.h; return sq / R.h - mu * mu; };
    const s0 = score(0); let best = 0, bs = s0;
    for (let a = -8; a <= 8.001; a += 1) { const v = score(a); if (v > bs * 1.0001) { bs = v; best = a; } }
    for (let a = best - 0.75; a <= best + 0.76; a += 0.25) { const v = score(a); if (v > bs * 1.0001) { bs = v; best = a; } }
    if (Math.abs(best) > 0.3 && bs > s0 * 1.03) { const R = rotate(n, w, h, best, 255); n = R.a; w = R.w; h = R.h; m = new Uint8Array(n.length); for (let i = 0; i < n.length; i++) m[i] = n[i] < t ? 1 : 0; } }
  const L = labelC(m, w, h); let comps = L.comps; if (!comps.length) return null;
  const areas = comps.map(c => c.a).sort((a, b) => a - b), p50 = areas[areas.length >> 1];
  const upper = areas.filter(a => a >= p50), medA = upper[upper.length >> 1];
  const big = comps.filter(c => c.a >= Math.max(6, 0.02 * medA));
  const hs = big.map(c => c.y1 - c.y0 + 1).sort((a, b) => a - b), med = hs.length ? hs[hs.length >> 1] : 1;
  let keep = big.filter(c => !cut(c));
  if (!keep.length) keep = big; if (!keep.length) return null;
  const prof = new Float32Array(h); for (const c of keep) { const v = c.a / (c.y1 - c.y0 + 1); for (let y = c.y0; y <= c.y1; y++) prof[y] += v; }
  const gap = Math.max(2, 0.45 * med), bands = []; let st = -1, last = -1;
  for (let y = 0; y < h; y++) if (prof[y] > 0) { if (st < 0) st = y; else if (y - last > gap) { bands.push([st, last]); st = y; } last = y; }
  if (st >= 0) bands.push([st, last]);
  const inB = (c, b) => c.y0 >= b[0] - 1 && c.y1 <= b[1] + 1;
  const bScore = b => keep.filter(c => inB(c, b)).reduce((a, c) => a + c.a, 0) * Math.exp(-Math.pow(((b[0] + b[1]) / 2 - h / 2) / (0.35 * h), 2));
  bands.sort((p, q) => bScore(q) - bScore(p)); const B = bands[0];
  let sel = keep.filter(c => inB(c, B)); if (!sel.length) return null;
  sel.sort((p, q) => p.x0 - q.x0); const groups = [[sel[0]]]; let right = sel[0].x1;
  for (const c of sel.slice(1)) { if (c.x0 - right > 1.3 * (B[1] - B[0] + 1)) groups.push([c]); else groups[groups.length - 1].push(c); right = Math.max(right, c.x1); }
  if (groups.length > 1) { const gs = G => G.reduce((a, c) => a + c.a, 0) * Math.exp(-Math.pow(((Math.min(...G.map(c => c.x0)) + Math.max(...G.map(c => c.x1))) / 2 - w / 2) / (0.6 * w), 2)); sel = groups.sort((p, q) => gs(q) - gs(p))[0]; }
  { // edge glyphs kept above must sit next to the expression; then drop trailing dots (a colon or full stop from the text)
    const small = c => (c.y1 - c.y0 + 1) < 0.32 * med && (c.x1 - c.x0 + 1) < 0.45 * med;
    const edge = c => c.x0 <= 1 || c.x1 >= w - 2;
    const core = sel.filter(c => !edge(c) && !small(c));
    if (core.length) sel = sel.filter(c => { if (!edge(c)) return true; const gp = Math.min(...core.map(o => Math.max(o.x0 - c.x1, c.x0 - o.x1))); return gp <= (c.x0 <= 1 ? 1.0 : 0.6) * med; });
    sel.sort((p, q) => p.x0 - q.x0);
    let lb = -1; for (let i = sel.length - 1; i >= 0; i--) if (!small(sel[i])) { lb = i; break; }
    if (lb >= 1 && lb < sel.length - 1) { const tail = sel.slice(lb + 1), bx = Math.max(...sel.slice(0, lb + 1).map(c => c.x1)); if (Math.min(...tail.map(c => c.x0)) - bx >= 0.25 * med) sel = sel.slice(0, lb + 1); }
  }
  const ids = new Set(sel.map(c => c.i));
  const y0 = Math.min(...sel.map(c => c.y0)), y1 = Math.max(...sel.map(c => c.y1)), x0 = Math.min(...sel.map(c => c.x0)), x1 = Math.max(...sel.map(c => c.x1));
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, out = new Float32Array(cw * ch); const ink = [];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const i = (y + y0) * w + x + x0; const v = ids.has(L.lab[i]) ? n[i] : 255; out[y * cw + x] = v; if (ids.has(L.lab[i])) ink.push(v); }
  let lo = 0; if (ink.length) { ink.sort((a, b) => a - b); lo = ink[Math.floor(0.02 * (ink.length - 1))]; }
  for (let i = 0; i < out.length; i++) out[i] = Math.min(255, Math.max(0, (out[i] - lo) / Math.max(1, 255 - lo) * 255));
  return { c: out, w: cw, h: ch };
}

/* ---------- decoding with the grammar filter ---------- */
async function decode(x, maxlen) { // step-by-step decoding with cached keys/values
  const ctx = (await ENC.run({ img: x })).ctx;
  const kv = await CKV.run({ ctx });
  let pk = new ort.Tensor('float32', new Float32Array(0), [4, 1, 8, 0, 64]), pv = new ort.Tensor('float32', new Float32Array(0), [4, 1, 8, 0, 64]);
  let s = '', lp = 0, tok = 1, n = 0;
  for (let pos = 0; pos < maxlen; pos++) {
    const o = await STEP.run({ tok: new ort.Tensor('int64', BigInt64Array.from([BigInt(tok)]), [1, 1]), pos: new ort.Tensor('int64', BigInt64Array.from([BigInt(pos)]), [1]), pk, pv, ck: kv.ck, cv: kv.cv });
    pk = o.nk; pv = o.nv; const lg = o.logits.data;
    let mx = -Infinity; for (let i = 0; i < lg.length; i++) if (lg[i] > mx) mx = lg[i];
    let z = 0; for (let i = 0; i < lg.length; i++) z += Math.exp(lg[i] - mx);
    const lz = Math.log(z) + mx;
    const idx = top40(lg);
    let pick = -1;
    for (const t of idx) {
      if (t === 2) { if (ok(s) && bal(s)) { pick = t; break; } continue; }
      if (t < 3) continue;
      if (ok(s + VOC[t])) { pick = t; break; }
    }
    if (pick < 0) return { s: s.trim(), sc: -9 };
    lp += lg[pick] - lz; n++;
    if (pick === 2) return { s: s.trim(), sc: lp / n };
    s += VOC[pick]; tok = pick;
  }
  return { s: s.trim(), sc: -9 };
}
function top40(lg) { // indices of the 40 largest logits
  const idx = []; const val = [];
  for (let i = 0; i < lg.length; i++) {
    const v = lg[i]; if (idx.length === 40 && v <= val[39]) continue;
    let j = idx.length < 40 ? idx.length : 39; if (idx.length < 40) { idx.push(i); val.push(v); }
    while (j > 0 && val[j - 1] < v) { idx[j] = idx[j - 1]; val[j] = val[j - 1]; j--; }
    idx[j] = i; val[j] = v;
  }
  return idx;
}
const nz = s => s.replace(/\s+/g, '').replace(/\\(textstyle|displaystyle|left|right|,|;|!|quad|qquad)/g, '').replace(/\\ /g, '').replace(/[{}]/g, '');
async function read(g, w, h) {
  // read at several scales; stop as soon as two readings agree
  const order = [24, 32, 18, 40, 14, 48], res = [];
  const run = async (C, tag) => {
    for (const H of order) {
      const x = prep(C, H); if (!x) continue;
      const r = await decode(x, 110); const q = { s: r.s, sc: r.sc, H, tag }; res.push(q);
      if (q.sc > -0.15 && res.some(o => o !== q && o.sc > -0.15 && nz(o.s) === nz(q.s))) return true;
    }
    return false;
  };
  const C3 = clean3(g, w, h);
  let done = C3 ? await run(C3, 'a') : false;
  if (!done) { const C2 = clean(g, w, h); if (C2) await run(C2, 'b'); }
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
