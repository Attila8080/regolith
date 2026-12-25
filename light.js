// Regolith: light, stone and planets. Terrain and worlds are worked out point by point from noise and lit
// from the left, and every building is given real shadow, a lit edge and a dark side as it is painted.
const PT = (() => { const r = seeded0(4711), a = new Float32Array(65536); for (let i = 0; i < 65536; i++) a[i] = r(); return a; })();
function seeded0(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function nz(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i & 255, b = (i + 1) & 255, c = (j & 255) << 8, d = ((j + 1) & 255) << 8, p = PT[a | c], q = PT[a | d]; return p + (PT[b | c] - p) * u + (q + (PT[b | d] - q) * u - p - (PT[b | c] - p) * u) * v; }
function fbm(x, y, o) { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * nz(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return v; }
function nz3(x, y, z) { const k = Math.floor(z); let w = z - k; w = w * w * (3 - 2 * w); const a = nz(x + k * 37, y + k * 91), b = nz(x + k * 37 + 37, y + k * 91 + 91); return a + (b - a) * w; }
function fbm3(x, y, z, o) { let v = 0, a = .5; for (let i = 0; i < o; i++) { v += a * nz3(x, y, z); x = x * 2.03 + 5.3; y = y * 2.03 + 1.7; z = z * 2.03 + 3.1; a *= .5; } return v; }
const sheet1 = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const step1 = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const TONE = { moon: [[38, 31, 38], [148, 136, 123], [240, 230, 210]], mars: [[44, 14, 16], [168, 78, 46], [246, 168, 108]] };
const tone = (t, v, k) => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v < .5 ? t[0][k] + (t[1][k] - t[0][k]) * v * 2 : t[1][k] + (t[2][k] - t[1][k]) * (v - .5) * 2; };

// Mountains: a strip of land seen from the side, nearest row first, with shadows thrown along it by a low sun.
function mountains(w, h, u, o = {}) {
  const s = o.res || 1, C = Math.round(w * s), Rw = 170, amp = (o.amp || 80) * u, T = TONE[o.tone || 'moon'], hm = new Float32Array(C * Rw), off = o.seed || 0;
  for (let r = 0; r < Rw; r++) { const t = r / (Rw - 1), e = step1(.04, .7, t) * (1 - .3 * step1(.75, 1, t)); for (let x = 0; x < C; x++) { const px = x / s / u / 105 + off, pz = t * 1.9, wx = px + nz(px * 2.3 + 5, pz * 2) * .35, a = 1 - Math.abs(2 * fbm(wx, pz, 3) / .875 - 1), b = fbm(wx * 5 + 7, pz * 6, 4); hm[r * C + x] = amp * (e * (.1 + a * a * .82 * (.3 + nz(px * .6 + 3, 1.5) * 1.1)) + (.04 + e * .22) * (b - .45)); } }
  const c = sheet1(C, h * s), x2 = c.getContext('2d'), im = x2.createImageData(c.width, c.height), D = im.data, top = new Int32Array(C).fill(c.height), last = new Float32Array(C).fill(-1), base = h * s;
  for (let r = 0; r < Rw; r++) { const t = r / (Rw - 1), haze = t * .13; let run = -1e9; for (let x = 0; x < C; x++) { const i = r * C + x, z = hm[i]; run -= .4 / s; const sh = Math.min(1, Math.max(0, (run - z) / (5 * u))); if (z > run) run = z;
    const dx = (hm[i + (x < C - 2 ? 2 : 0)] - hm[i - (x > 1 ? 2 : 0)]) * s * .5, dz = (hm[r < Rw - 1 ? i + C : i] - hm[r ? i - C : i]) / u; let v = .42 + dx * .3 - dz * .03 + haze; v = Math.min(.86, Math.max(.1, v)) * (1 - sh * .66) + haze * sh * .5; const was = last[x] < 0 ? v : last[x]; last[x] = v;
    const y = Math.max(0, Math.round(base - (z + t * 7 * u) * s)), y1 = top[x]; if (y >= y1) continue;
    for (let q = y; q < y1; q++) { const f = (y1 - q) / (y1 - y), k = was + (v - was) * f + (nz(x / 1.7 / s, q / 1.3 / s + r) - .5) * .09, j = (q * C + x) * 4; D[j] = tone(T, k, 0); D[j + 1] = tone(T, k, 1); D[j + 2] = tone(T, k, 2); D[j + 3] = 255; } top[x] = y; } }
  x2.putImageData(im, 0, 0); return c;
}
// The ground: dust, craters and stones with the light raking across them. keep lists places to leave flat.
function terrain(w, h, u, o = {}) {
  const s = o.res || 1, C = Math.round(w * s), Rw = Math.round(h * s), T = TONE[o.tone || 'moon'], hm = new Float32Array(C * Rw), q = seeded(o.seed || 12), keep = o.keep || [];
  for (let r = 0; r < Rw; r++) { const y = r / s / u; for (let x = 0; x < C; x++) { const px = x / s / u; hm[r * C + x] = (fbm(px / 46, y / 15, 4) * 7 + nz(px / 3.1, y / 1.3) * .55 + nz(px / 130 + 4, y / 40) * 5) * u; } }
  const n = Math.round(w / u / (o.few ? 16 : 9)); for (let i = 0; i < n; i++) { const t = q(), cx = q() * w, cy = h * (.03 + t * t * .95); let R1 = (3 + q() * q() * 30 * (.35 + t)) * u; if (keep.some(k => Math.hypot(cx - k[0], (cy - k[1]) * 2.6) < k[2] + R1)) R1 = Math.min(R1, 3.5 * u);
    const ry = R1 * .34, d = R1 * .2; for (let r = Math.max(0, Math.floor((cy - ry * 1.7) * s)); r < Math.min(Rw, (cy + ry * 1.7) * s); r++) for (let x = Math.max(0, Math.floor((cx - R1 * 1.7) * s)); x < Math.min(C, (cx + R1 * 1.7) * s); x++) { const k = Math.hypot((x / s - cx) / R1, (r / s - cy) / ry); if (k < 1.7) hm[r * C + x] += k < 1 ? d * (k * k * 1.5 - 1.05) : d * .45 * (1 - (k - 1) / .7) ** 2; } }
  const c = sheet1(C, Rw), x2 = c.getContext('2d'), im = x2.createImageData(C, Rw), D = im.data;
  for (let r = 0; r < Rw; r++) { let run = -1e9; const v0 = r / Rw, edge = r / s; for (let x = 0; x < C; x++) { const i = r * C + x, z = hm[i]; run -= .3 / s; const sh = Math.min(1, Math.max(0, (run - z) / (.8 * u))); if (z > run) run = z; const dx = (hm[x < C - 1 ? i + 1 : i] - hm[x ? i - 1 : i]) * s, dy = (hm[r < Rw - 1 ? i + C : i] - hm[r ? i - C : i]) * s; let v = .5 + dx * .42 + dy * .07 - v0 * .1 + (nz(x / s / u / 60, r / s / u / 14 + 50) - .5) * .13; v = v * (1 - sh * .62) + (nz(x * .83 + 9, r * .91) - .5) * .05; const j = i * 4; D[j] = tone(T, v, 0); D[j + 1] = tone(T, v, 1); D[j + 2] = tone(T, v, 2); D[j + 3] = 255 * Math.min(1, Math.max(0, edge / u - fbm(x / s / u / 40, 3, 3) * 9 + 1)); } }
  x2.putImageData(im, 0, 0);
  for (let i = 0; i < w / u * .8; i++) { const t = q(), px = q() * C, py = (.04 + t * .95) * Rw, r = (.5 + q() * q() * 2.6 * (.4 + t)) * u * s; x2.fillStyle = 'rgba(28,20,26,.5)'; x2.beginPath(); x2.ellipse(px + r * 1.5, py + r * .25, r * 1.9, r * .5, 0, 0, 7); x2.fill(); x2.fillStyle = grad(x2, px - r, py - r, px + r, py + r, ...(o.tone === 'mars' ? ['#f0a878', '#5d2418'] : ['#efe5d1', '#5c5150'])); x2.beginPath(); x2.ellipse(px, py - r * .3, r, r * .72, 0, 0, 7); x2.fill(); }
  return c;
}

// --- Sprites. While one is being painted the old flat shadows are left out, and every glow is noted down so
// that it can bloom over the finished picture and light the ground after dark.
let LIT = null;
const noteGlow = (c, x, y, r, col) => { const m = LIT.inv.multiply(c.getTransform()), p = m.transformPoint({ x, y }), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); LIT.glows.push([p.x, p.y, r * k, col]); };
// A lit window. By day it is only paint; after dark it is what you see first.
const pane = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); if (LIT) { const m = LIT.inv.multiply(c.getTransform()), p = m.transformPoint({ x, y }), k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); LIT.panes.push([p.x, p.y, w * k, h * k, col]); } };
let grit = null; const gritTex = () => { if (!grit) { grit = sheet1(160, 160); const x = grit.getContext('2d'), im = x.createImageData(160, 160); for (let i = 0; i < 25600; i++) { const a = i % 160, b = Math.floor(i / 160), v = nz(a / 7, b / 5) * .6 + nz(a / 1.6, b / 1.6) * .4; im.data[i * 4 + 3] = Math.max(0, (v - .42) * 150); im.data[i * 4] = 40; im.data[i * 4 + 1] = 28; im.data[i * 4 + 2] = 32; } x.putImageData(im, 0, 0); } return grit; };
// Paints draw(c) into its own picture, lights it, and hands back the picture with its shadow and glows.
function sprite(x0, y0, w, h, d, u, foot, draw) {
  const cv1 = sheet1(w * d, h * d), c = cv1.getContext('2d'), base = new DOMMatrix([d, 0, 0, d, -x0 * d, -y0 * d]), was = LIT; LIT = { inv: base.inverse(), glows: [], panes: [] }; c.setTransform(base); draw(c); const { glows, panes } = LIT; LIT = was; c.setTransform(1, 0, 0, 1, 0, 0);
  const W1 = cv1.width, H1 = cv1.height, tint = (dx, dy, col) => { const e = sheet1(W1, H1), x = e.getContext('2d'); x.drawImage(cv1, 0, 0); if (dx || dy) { x.globalCompositeOperation = 'destination-out'; x.drawImage(cv1, dx, dy); } x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, W1, H1); return e; };
  const sk = .34, sh = sheet1(W1 * sk, H1 * sk), sx = sh.getContext('2d'); sx.drawImage(cv1, 0, 0, sh.width, sh.height); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#1a1119'; sx.fillRect(0, 0, sh.width, sh.height);
  const e = Math.max(1, 1.1 * u * d), hi = tint(e, e * .8, '#fff3da'), lo = tint(-e * 1.5, -e * .5, '#150d18');
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(gritTex(), 'repeat'); c.globalAlpha = .55; c.fillRect(0, 0, W1, H1); c.globalAlpha = 1;
  c.fillStyle = grad(c, 0, 0, W1, 0, 'rgba(255,236,200,.16)', 'rgba(255,236,200,0)', 'rgba(24,14,34,.12)', 'rgba(24,14,34,.42)'); c.fillRect(0, 0, W1, H1);
  const fy = (foot - y0) * d; c.fillStyle = grad(c, 0, fy - 16 * u * d, 0, fy + 3 * u * d, 'rgba(24,14,28,0)', 'rgba(24,14,28,.42)'); c.fillRect(0, 0, W1, H1);
  c.globalAlpha = .5; c.drawImage(lo, 0, 0); c.globalAlpha = .62; c.drawImage(hi, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  return { cv: cv1, sh, glows, panes, x0, y0, w, h, foot };
}
const bloom = (c, list, k) => { c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, r, col] of list) glow(c, x, y, r, col.replace(/[\d.]+\)$/, m => (parseFloat(m) * k).toFixed(3) + ')')); c.restore(); };
function castShadow(c, s, a = .55, long = 1.05) { const k = long, m = .2, Y = s.foot; c.save(); c.transform(1, 0, -k, -m, k * Y, Y + m * Y); c.globalAlpha = a; c.drawImage(s.sh, s.x0, s.y0, s.w, s.h); c.restore(); }
function putSprite(c, s) { c.drawImage(s.cv, s.x0, s.y0, s.w, s.h); }
// Small things that move are painted once at the origin and then stamped wherever they are.
let stampKey = '', stamps = {};
function stamp(c, k, x, y, u, w, h, draw) { const key = [U, DPR].join(); if (key !== stampKey) { stampKey = key; stamps = {}; } const s = stamps[k] = stamps[k] || sprite(-w * u, -h * u, w * 2 * u, (h + 8) * u, DPR, u, 0, q => draw(q, u)); c.save(); c.translate(x, y); castShadow(c, s, .5, .9); putSprite(c, s); if (s.glows.length) bloom(c, s.glows, .8); c.restore(); }

// --- Worlds. Each has a flat map made once, then wrapped round a ball.
const MW = 384, MH1 = 192, maps = {};
const STUFF = { mercury: { c: ['#5d5048', '#a8968a', '#e0d3c4'], pits: 60 }, venus: { c: ['#a8712e', '#e2b566', '#f8e6b4'], swirl: 1, air: '255,214,140' }, moon: { c: ['#5f5953', '#b3aba0', '#eee7da'], pits: 55, seas: 1 }, mars: { c: ['#5a2418', '#c0562e', '#f0a068'], pits: 18, seas: 1, caps: 1, air: '255,170,130' },
  io: { c: ['#8a5a20', '#dcc04a', '#fbf2b4'], spots: 26 }, europa: { c: ['#8c6a54', '#d8d4c8', '#fbfaf4'], cracks: 1 }, ganymede: { c: ['#4f463f', '#9c9080', '#dcd4c6'], pits: 30, cracks: .5 }, callisto: { c: ['#332b28', '#6e6056', '#d8ccba'], pits: 95 }, titan: { c: ['#a8641c', '#dc9a3e', '#f0bc68'], swirl: .35, air: '255,180,90' }, rhea: { c: ['#87827c', '#cfcac0', '#fffdf6'], pits: 55 }, iapetus: { c: ['#2c2420', '#8f8478', '#f2ece0'], pits: 35, split: 1 },
  titania: { c: ['#5f5650', '#b0a59e', '#e8e0d8'], pits: 30, cracks: .8 }, oberon: { c: ['#4a3834', '#957f76', '#d8c4b8'], pits: 45 }, triton: { c: ['#8a6a66', '#dcbcb2', '#fdeee6'], pits: 8, spots: 14 }, pluto: { c: ['#5a3a28', '#cba985', '#f6e8d2'], pits: 14, heart: 1 },
  jupiter: { c: ['#8a4f30', '#d8a878', '#f6e6cc'], bands: 15, spot: 1 }, saturn: { c: ['#a87f45', '#e0c28a', '#faedc8'], bands: 11, soft: 1 }, uranus: { c: ['#6fb0b8', '#a4d8da', '#d6f4f2'], bands: 5, soft: 1, air: '170,235,240' }, neptune: { c: ['#23478c', '#4c7acb', '#a6cbf4'], bands: 8, spot: .6, air: '120,170,255' } };
function mapOf(k, green = 0) {
  const id = k === 'earth' ? k + Math.round(green * 20) : k; if (maps[id]) return maps[id]; if (k === 'earth') for (const o in maps) if (o.startsWith('earth')) delete maps[o];
  const T = STUFF[k], hm = new Float32Array(MW * MH1), out = new Uint8ClampedArray(MW * MH1 * 3), C = T && T.c.map(hex), q = seeded(k.length * 997 + k.charCodeAt(0) * 31 + k.charCodeAt(1)), pits = []; for (let i = 0; i < (T && T.pits || 0); i++) { const a = q() * 6.283, z = q() * 2 - 1, r = Math.sqrt(1 - z * z); pits.push([Math.cos(a) * r, z, Math.sin(a) * r, .04 + q() ** 3 * .24]); } const spots = []; for (let i = 0; i < (T && T.spots || 0); i++) { const a = q() * 6.283, z = q() * 1.6 - .8, r = Math.sqrt(1 - z * z); spots.push([Math.cos(a) * r, z, Math.sin(a) * r, .05 + q() * .1, q()]); }
  const g0 = Math.round(green * 20) / 20;
  for (let j = 0; j < MH1; j++) { const la = (j + .5) / MH1 * Math.PI, y = Math.cos(la), sl = Math.sin(la); for (let i = 0; i < MW; i++) { const lo = i / MW * 6.2832, x = Math.cos(lo) * sl, z = Math.sin(lo) * sl, n = j * MW + i, o = n * 3;
    if (k === 'earth') {
      const l = fbm3(x * 1.7 + 4, y * 1.7 + 2, z * 1.7 + 8, 5) + (fbm3(x * 6, y * 6 + 30, z * 6, 3) - .43) * .22, land = step1(.495, .52, l), dry = fbm3(x * 3 + 20, y * 3, z * 3, 3), ice = step1(.8, .92, Math.abs(y) + dry * .15), cl = step1(lerp(.47, .52, g0), lerp(.62, .72, g0), fbm3(x * 2.6 + 40, y * 5 + 3, z * 2.6 + 11, 5) + .06), G = land ? [[lerp(112, lerp(58, 172, step1(.42, .6, dry)), g0), lerp(66, lerp(112, 150, step1(.42, .6, dry)), g0), lerp(44, lerp(52, 96, step1(.42, .6, dry)), g0)]][0] : 0, sea = [lerp(66, 18, g0), lerp(42, 66 + l * 60, g0), lerp(36, 122 + l * 60, g0)], hit = Math.hypot(x - .18, y + .12, z - .97), ring = step1(.52, .2, hit), crack = step1(.05, 0, Math.abs(fbm3(x * 4, y * 4, z * 4 + 60, 4) - .47)) * step1(.8, .2, hit) * .75; hm[n] = land * (l - .5) * 5 + cl * .7;
      for (let e = 0; e < 3; e++) { let v = lerp(sea[e], land ? G[e] : 0, land); v = lerp(v, [236, 244, 246][e], ice * g0); v = lerp(v, lerp([176, 128, 94][e], 250, g0), cl * lerp(.55, .9, g0)); const heat = (ring * .85 + crack) * (1 - Math.min(1, g0 * 1.8)); v = lerp(v, [255, 128, 44][e], Math.min(1, heat)); v = lerp(v, [255, 226, 150][e], step1(.22, .05, hit) * (1 - Math.min(1, g0 * 1.8))); out[o + e] = v; } continue; }
    let v, ht = 0; if (T.bands) { const wob = (fbm3(x * 2.4, y * 9, z * 2.4, 4) - .47) * (T.soft ? .22 : .5); v = .5 + Math.sin((y + wob * .3) * T.bands) * (T.soft ? .2 : .3) + (fbm3(x * 3, y * 16, z * 3, 3) - .44) * (T.soft ? .2 : .7); if (T.spot) { const d = Math.hypot((x - .55) * 1, (y + .34) * 2.1, (z - .8) * 1); if (d < .3) v = lerp(v, T.spot < 1 ? .1 : .02, step1(.3, .2, d)); else if (d < .36) v = lerp(v, .95, .6); } }
    else { v = fbm3(x * 2.2 + 3, y * 2.2, z * 2.2 + 6, 5) * 1.05; ht = v * 1.6; if (T.swirl) v = .5 + (fbm3(x * 1.5 + v * 1.4, y * 6 + v * 2, z * 1.5, 4) - .46) * 1.8 * T.swirl; else v = .5 + (v - .5) * 1.5; if (T.seas) v -= step1(.5, .6, fbm3(x * 1.3 + 9, y * 1.3 + 9, z * 1.3, 3)) * .28; if (T.cracks) { const a = step1(.035, 0, Math.abs(fbm3(x * 2.6 + 8, y * 2.6, z * 2.6, 3) - .43)); v -= a * .42 * T.cracks; ht -= a * .2; }
      for (const p of pits) { const d = Math.hypot(x - p[0], y - p[1], z - p[2]) / p[3]; if (d < 1.5) { ht += d < 1 ? (d * d - 1) * p[3] * 5 + p[3] * 1.5 : p[3] * 1.5 * (1.5 - d) * 2; if (p[3] < .1) v += (1.5 - d) * .12; } } for (const p of spots) { const d = Math.hypot(x - p[0], y - p[1], z - p[2]) / p[3]; if (d < 1.4) v = lerp(v, p[4] < .5 ? .04 : 1, step1(1.4, .6, d) * .75); }
      if (T.split) v = lerp(v * .35, v, step1(-.2, .15, x + (v - .5) * .5)); if (T.caps) v = lerp(v, 1.4, step1(.86, .93, Math.abs(y) + v * .06)); if (T.heart) { const a = Math.min(Math.hypot((x - .16) * 1.2, y - .06, z - .97), Math.hypot((x + .2) * 1.2, y - .1, z - .97)); v = lerp(v, 1.05, step1(.36, .27, a)); } }
    hm[n] = ht; const w = v < 0 ? 0 : v > 1 ? 1 : v, a = w < .5 ? 0 : 1, f = w < .5 ? w * 2 : w * 2 - 1; for (let e = 0; e < 3; e++) out[o + e] = v > 1.2 ? 246 : C[a][e] + (C[a + 1][e] - C[a][e]) * f; } }
  return maps[id] = { px: out, hm };
}
const balls = {};
// Draws a world of radius r. rot turns it, and lx, ly say where the light comes from.
function world(c, x, y, r, k, rot = 0, lx = -.72, ly = -.38, green = 0) {
  const d = Math.min(c === g ? DPR : 2, 2.5), n = Math.max(8, Math.round(r * 2 * d)), la = Math.round(Math.atan2(ly, lx) * 30), id = `${k}${n}`, tick1 = Math.round(rot * n * .5), key = `${tick1}|${la}|${Math.round(green * 20)}`; let b = balls[id];
  if (!b) { if (Object.keys(balls).length > 60) for (const o in balls) delete balls[o]; const cv1 = sheet1(n, n), u = new Float32Array(n * n * 3), m = n / 2; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = (i + .5 - m) / m, e = (j + .5 - m) / m, q = 1 - a * a - e * e, o = (j * n + i) * 3; if (q <= 0) { u[o] = -9; continue; } const z = Math.sqrt(q); u[o] = Math.atan2(a, z) / 6.2832 * MW; u[o + 1] = Math.max(0, Math.acos(-e) / Math.PI * MH1 - .5); u[o + 2] = z; } b = balls[id] = { cv1, x: cv1.getContext('2d'), u, im: null }; b.im = b.x.createImageData(n, n); }
  if (b.key !== key) { b.key = key; const M = mapOf(k, green), T = STUFF[k] || {}, D = b.im.data, u = b.u, m = n / 2, sp = rot / 6.2832 * MW, an = la / 30, X1 = Math.cos(an) * .84, Y1 = Math.sin(an) * .84, Z1 = .54, air = k === 'earth' ? [lerp(255, 130, green), lerp(170, 200, green), lerp(110, 255, green)] : T.air ? T.air.split(',').map(Number) : null, bump = k === 'earth' ? .32 : T.bands || T.swirl ? .04 : .5;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * n + i, o = p * 3, q = p * 4; if (u[o] === -9) { D[q + 3] = 0; continue; } const z = u[o + 2], fx1 = u[o] - sp, ix = Math.floor(fx1), f = fx1 - ix, a0 = ((ix % MW) + MW) % MW, a1 = (a0 + 1) % MW, r0 = u[o + 1] | 0, fv = u[o + 1] - r0, row = r0 * MW, r2 = Math.min(MH1 - 1, r0 + 1) * MW, s0 = (row + a0) * 3, s1 = (row + a1) * 3, s2 = (r2 + a0) * 3, s3 = (r2 + a1) * 3, nx = (i + .5 - m) / m, ny = (j + .5 - m) / m;
      let l = nx * X1 + ny * Y1 + z * Z1; l += (M.hm[row + a1] - M.hm[row + a0]) * -Math.sign(X1) * -bump * Math.max(0, z); l = l < 0 ? 0 : Math.min(1.12, l * 1.18); const li = .035 + .97 * Math.pow(l, .8), rim = air ? Math.pow(1 - z, 2.4) * Math.min(1, l * 1.6 + .08) * .85 : 0, em = k === 'earth' ? Math.max(0, 1 - green * 1.8) : 0;
      for (let e = 0; e < 3; e++) { const t0 = M.px[s0 + e] + (M.px[s1 + e] - M.px[s0 + e]) * f, t = t0 + (M.px[s2 + e] + (M.px[s3 + e] - M.px[s2 + e]) * f - t0) * fv; let v = t * li; if (em) v = Math.max(v, t * em * .9 * step1(175, 240, M.px[s0])); if (air) v += (air[e] - v) * rim; D[q + e] = v; }
      D[q + 3] = 255 * Math.min(1, (1 - Math.sqrt(nx * nx + ny * ny)) * m); }
    b.x.putImageData(b.im, 0, 0); }
  const T = STUFF[k] || {}, air = k === 'earth' ? (green > .4 ? '120,200,255' : '255,140,80') : T.air; if (air) { const q = c.createRadialGradient(x + lx * r * .1, y + ly * r * .1, r * .93, x + lx * r * .1, y + ly * r * .1, r * 1.3); q.addColorStop(0, `rgba(${air},.42)`); q.addColorStop(.35, `rgba(${air},.13)`); q.addColorStop(1, `rgba(${air},0)`); disc(c, x, y, r * 1.3, q); }
  c.drawImage(b.cv1, x - r, y - r, r * 2, r * 2);
}
// Saturn's rings, back half and then front half, with the ball between them.
function rings(c, x, y, r, front) { c.save(); c.translate(x, y); c.rotate(-.35); c.beginPath(); c.rect(-r * 3, front ? 0 : -r * 3, r * 6, r * 3); c.clip(); for (const [a, w, k] of [[1.36, .1, 'rgba(150,126,92,.6)'], [1.56, .2, 'rgba(240,220,176,.92)'], [1.8, .13, 'rgba(206,182,138,.85)'], [2.05, .16, 'rgba(228,206,162,.7)']]) { c.strokeStyle = k; c.lineWidth = r * w; c.beginPath(); c.ellipse(0, 0, r * a, r * a * .3, 0, 0, 7); c.stroke(); } c.restore(); }
// A picture of a world for the panels: the thing itself, close up, with its sun and stars.
function portrait(c, w, h, k) {
  c.fillStyle = grad(c, 0, 0, w, h, '#2a2228', '#0d0a11'); c.fillRect(0, 0, w, h); const q = seeded(k.length * 333 + k.charCodeAt(0)); for (let i = 0; i < w * h / 700; i++) { c.globalAlpha = .2 + q() * .7; c.fillStyle = '#f6f0e2'; const s = h / 160 * (.6 + q()); c.fillRect(q() * w, q() * h, s, s); } c.globalAlpha = 1; glow(c, 0, h * .1, h * .9, 'rgba(255,228,180,.4)');
  if (k === 'belt') { for (let i = 0; i < 26; i++) { const t = q(), r = h * (.02 + t * t * .16), x = q() * w, y = h * (.2 + q() * .65), p = []; for (let a = 0; a < 11; a++) { const z = r * (.75 + q() * .4); p.push([x + Math.cos(a * .571) * z * 1.25, y + Math.sin(a * .571) * z]); } poly(c, p, grad(c, x - r, y - r, x + r, y + r, '#d8c4a4', '#7a6552', '#1c1418')); disc(c, x + r * .2, y - r * .1, r * .22, 'rgba(30,20,22,.45)'); } return; }
  const o = WORLDS[k] && WORLDS[k].o, r = h * .4; if (o === 'jupiter' || o === 'saturn' || o === 'uranus' || o === 'neptune') { const x = w * .9, y = h * .24, z = h * .3; if (o === 'saturn') rings(c, x, y, z * .7, 0); world(c, x, y, o === 'saturn' ? z * .7 : z, o, 1); if (o === 'saturn') rings(c, x, y, z * .7, 1); } world(c, w * .4, h * .54, r, k, .4, -.72, -.38, S.green);
}
