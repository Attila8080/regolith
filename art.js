// Regolith: everything drawn on the canvas. Light always comes from the left.
const cv = document.getElementById('stage'), g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, U = 1, clock = 0, spots = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const lerp = (a, b, t) => a + (b - a) * t;
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], t))).join()})`; };
function grad(c, x0, y0, x1, y1, ...st) { const o = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => o.addColorStop(i / (st.length - 1), s)); return o; }
function poly(c, pts, fill) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = fill; c.fill(); }
function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
function rr(c, x, y, w, h, r, fill) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }

let wide = null; // the painted base, see base.js
function resize() {
  wide = null;
  const b = cv.parentElement.getBoundingClientRect(); DPR = Math.min(2.5, devicePixelRatio || 1);
  W = Math.max(280, b.width); H = Math.max(200, b.height); cv.width = W * DPR; cv.height = H * DPR; U = Math.min(W / 390, H / 480); U = clamp(U, .55, 1.9); backs = {};
}
let backs = {};
function back(key, paint) {
  if (!backs[key]) { const c = document.createElement('canvas'); c.width = W * DPR; c.height = H * DPR; const x = c.getContext('2d'); x.scale(DPR, DPR); paint(x); backs = { [key]: c }; }
  g.drawImage(backs[key], 0, 0, W, H);
}
function stars(c, h, seed = 7, n = 130) { const r = seeded(seed); for (let i = 0; i < n; i++) { c.globalAlpha = .25 + r() * .7; const s = r() < .08 ? 1.6 : .8; c.fillStyle = r() < .2 ? '#ffd9b8' : '#f3efe6'; c.fillRect(r() * W, r() * h, s, s); } c.globalAlpha = 1; }

// Earth: ash brown at the start with the wound still glowing, blue and green by the end.
function earth(c, x, y, r, green, t) {
  world(c, x, y, r, 'earth', -1.25 + (calm ? 0 : (t || 0) * .012), -.72, -.38, green);
  if (t !== undefined && green < .5 && !calm) { const k = Math.floor(t * 2.2), z = seeded(k * 97 + 5); z(); if (z() < .35 && t * 2.2 % 1 < .3) { const a = x + (z() - .2) * r * .9, b = y + (z() - .5) * r; glow(c, a, b, r * .22, 'rgba(255,225,190,.5)'); c.strokeStyle = '#fff3d8'; c.lineWidth = r * .014; c.beginPath(); c.moveTo(a, b); for (let i = 0; i < 4; i++) c.lineTo(a + (z() - .4) * r * .2, b + (i + 1) * r * .04); c.stroke(); } }
}

// The view from the guns: hills, then the plain, in one go.
function moonGround(c, y, mars) { const o = mars ? 'mars' : 'moon', m = mountains(W, 130 * U, U, { amp: mars ? 110 : 80, seed: mars ? 31 : 12, tone: o, res: 1.5 }), t = terrain(W, H - y + 8 * U, U, { tone: o, res: 1.5, seed: 5, few: 1 }); c.drawImage(m, 0, y - 128 * U, W, 130 * U); c.drawImage(t, 0, y - 6 * U, W, H - y + 8 * U); }
const shade = (c, x, y, w, h = 7) => { if (LIT) return; c.fillStyle = 'rgba(58,46,40,.5)'; c.beginPath(); c.ellipse(x + w * .32, y, w * .72, h * U, 0, 0, 7); c.fill(); };

function dome(c, x, y, r, green, lit) {
  shade(c, x, y, r * 1.25, r * .2 / U); const cy = y - r * .2, R1 = r;
  // the footing, with a row of lit ports
  c.fillStyle = grad(c, x - r * 1.1, 0, x + r * 1.1, 0, '#b8afa2', '#f4eee0', '#a59b8d', '#5d544f'); c.beginPath(); c.moveTo(x - r * 1.1, cy + r * .02); c.lineTo(x + r * 1.1, cy + r * .02); c.lineTo(x + r * 1.1, y); c.quadraticCurveTo(x, y + r * .2, x - r * 1.1, y); c.closePath(); c.fill();
  c.save(); c.beginPath(); c.ellipse(x, cy, R1, R1, 0, Math.PI, 0); c.quadraticCurveTo(x, cy + r * .22, x - R1, cy); c.closePath(); c.clip();
  const b = c.createRadialGradient(x - r * .35, cy - r * .55, r * .1, x, cy - r * .2, r * 1.15); if (green) { b.addColorStop(0, '#b9e6d4'); b.addColorStop(.5, '#5f9f8c'); b.addColorStop(1, '#173a40'); } else { b.addColorStop(0, '#a9d3d4'); b.addColorStop(.5, '#4b7f88'); b.addColorStop(1, '#142f3c'); } c.fillStyle = b; c.fillRect(x - r, cy - r, r * 2, r * 1.3);
  const q = seeded(Math.round(r * 7 + x)); if (green) { for (let i = 0; i < 15; i++) { const px = x + (q() * 2 - 1) * r * .82, s = r * (.09 + q() * .13), py = cy - s * .4 + q() * r * .07; disc(c, px, py, s, ['#2c5f38', '#3f7d3e', '#285636'][i % 3]); disc(c, px - s * .25, py - s * .3, s * .6, ['#5f9f4e', '#7dbb58', '#4f8f4a'][i % 3]); } if (lit && LIT) glow(c, x, cy - r * .3, r * 1.1, 'rgba(190,255,190,.16)'); }
  else { for (let i = 0; i < 9; i++) { const h = r * (.22 + q() * .5) * Math.sqrt(Math.max(.1, 1 - ((i - 4) / 4.9) ** 2)), bx = x - r * .86 + i * r * .19, w = r * .165; c.fillStyle = grad(c, bx, 0, bx + w, 0, '#a59385', '#5b4b48'); c.fillRect(bx, cy - h, w, h + r * .1); c.fillStyle = '#d8cbb8'; c.fillRect(bx, cy - h, w, r * .025); for (let k = 0; k * r * .1 < h - r * .08; k++) for (let e = 0; e < 2; e++) { const w = [bx + r * (.025 + e * .07), cy - h + r * (.05 + k * .1), r * .045, r * .05]; if (lit && q() < .78) pane(c, ...w, '#ffdf96'); else { c.fillStyle = '#3a3036'; c.fillRect(...w); } } } if (lit && LIT) glow(c, x, cy - r * .32, r * 1.35, 'rgba(255,205,120,.3)'); }
  const f = c.createLinearGradient(0, cy - r * .3, 0, cy + r * .1); f.addColorStop(0, 'rgba(255,220,160,0)'); f.addColorStop(1, `rgba(255,220,160,${lit ? .34 : .1})`); c.fillStyle = f; c.fillRect(x - r, cy - r, r * 2, r * 1.2);
  // the glass: ribs, hoops, and the sun on it
  c.strokeStyle = 'rgba(232,248,246,.5)'; c.lineWidth = Math.max(.7, r * .02); for (const k of [.28, .56, .82]) { c.beginPath(); c.ellipse(x, cy, r * k, r, 0, Math.PI, 0); c.stroke(); } c.beginPath(); c.moveTo(x, cy - r); c.lineTo(x, cy + r * .1); c.stroke(); for (const k of [.32, .62, .86]) { const w = r * Math.sqrt(1 - k * k); c.beginPath(); c.ellipse(x, cy - r * k, w, w * .1, 0, 0, Math.PI); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(244,252,250,.85)'; c.lineWidth = Math.max(.9, r * .035); c.beginPath(); c.arc(x, cy, R1, Math.PI, 0); c.stroke();
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = r * .06; c.beginPath(); c.arc(x, cy, r * .85, Math.PI * 1.14, Math.PI * 1.34); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = r * .12; c.beginPath(); c.arc(x, cy, r * .68, Math.PI * 1.17, Math.PI * 1.3); c.stroke(); c.strokeStyle = 'rgba(160,215,230,.5)'; c.lineWidth = r * .03; c.beginPath(); c.arc(x, cy, r * .9, Math.PI * 1.72, Math.PI * 1.94); c.stroke();
  for (let i = -3; i < 4; i++) pane(c, x + i * r * .29 - r * .05, y - r * (.09 - .085 * (1 - (i / 3.6) ** 2)), r * .1, r * .055, lit ? '#ffd888' : '#4a3f3c');
}
function panel(c, x, y, s, mk, afloat) {
  if (!afloat) { shade(c, x, y + s * .12, s * .8, 4); c.fillStyle = '#6a6058'; c.fillRect(x - s * .04, y - s * .4, s * .09, s * .5); }
  const p = [[x - s * .62, y - s * .3], [x - s * .26, y - s * .92], [x + s * .6, y - s * .74], [x + s * .24, y - s * .1]];
  poly(c, p, grad(c, x - s * .5, y - s, x + s * .5, y, ...(mk === 3 ? ['#f6e9b8', '#cf8d3a', '#7f4a2a'] : mk === 2 ? ['#a8d4dc', '#2f7f94', '#174b60'] : ['#7fa9c9', '#34608c', '#1c3a5e'])));
  c.strokeStyle = 'rgba(240,240,232,.55)'; c.lineWidth = Math.max(.6, s * .02); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(lerp(p[0][0], p[3][0], i / 4), lerp(p[0][1], p[3][1], i / 4)); c.lineTo(lerp(p[1][0], p[2][0], i / 4), lerp(p[1][1], p[2][1], i / 4)); c.stroke(); }
  c.beginPath(); c.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); c.lineTo((p[2][0] + p[3][0]) / 2, (p[2][1] + p[3][1]) / 2); c.stroke();
}
function block(c, x, y, w, h, a, b, roof) { shade(c, x + w / 2, y, w * .7, 6); c.fillStyle = grad(c, x, 0, x + w, 0, a, b); c.fillRect(x, y - h, w, h); poly(c, [[x + w, y - h], [x + w * 1.16, y - h * 1.1], [x + w * 1.16, y - h * .08], [x + w, y]], 'rgba(48,38,36,.85)'); poly(c, [[x, y - h], [x + w * .16, y - h * 1.1], [x + w * 1.16, y - h * 1.1], [x + w, y - h]], roof); }

// A ship seen from the side. Used on the pad, in lists and on the title.
function ship(c, t, x, y, s, flame) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (flame) { c.fillStyle = '#ffd27a'; c.beginPath(); c.moveTo(-4, 0); c.lineTo(0, 14 + Math.sin(clock * 40) * 4); c.lineTo(4, 0); c.fill(); }
  const hull = grad(c, -10, 0, 10, 0, '#f6f1e4', '#cfc6b4', '#7a7067'), dark = '#4b423f', red = '#d2401f';
  const leg = w => { c.strokeStyle = dark; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-w * .5, -5); c.lineTo(-w, 0); c.moveTo(w * .5, -5); c.lineTo(w, 0); c.stroke(); };
  if (t === 'probe') { leg(6); rr(c, -4, -14, 8, 10, 2, hull); c.strokeStyle = '#e9e2d2'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -18, 5, .2, 2.9); c.stroke(); c.fillStyle = red; c.fillRect(-1, -20, 2, 5); c.fillStyle = '#34608c'; c.fillRect(-13, -11, 8, 5); c.fillRect(5, -11, 8, 5); }
  else if (t === 'hopper') { leg(12); rr(c, -11, -17, 22, 12, 5, hull); disc(c, -4, -12, 3.6, '#2f7f94'); c.strokeStyle = red; c.lineWidth = 2.6; c.beginPath(); c.moveTo(10, -13); c.lineTo(17, -18); c.lineTo(19, -10); c.stroke(); poly(c, [[16, -11], [22, -11], [19, -3]], dark); }
  else if (t === 'skiff') { leg(7); poly(c, [[0, -30], [6, -14], [13, -4], [-13, -4], [-6, -14]], hull); poly(c, [[0, -30], [2.5, -21], [-2.5, -21]], red); rr(c, -2.5, -19, 5, 6, 2, '#2f7f94'); }
  else if (t === 'hauler') { leg(15); for (const k of [-14, 1]) { rr(c, k, -17, 13, 12, 2, grad(c, k, 0, k + 13, 0, '#d8743c', '#8a3f22')); c.fillStyle = 'rgba(255,240,220,.5)'; c.fillRect(k + 2, -13, 9, 1.4); } rr(c, -8, -30, 16, 13, 5, hull); c.fillStyle = '#2f7f94'; c.fillRect(-4, -27, 8, 4); }
  else if (t === 'seed' || t === 'ark') { const k = t === 'ark' ? 1.25 : 1; c.scale(k, k); leg(11); c.beginPath(); c.moveTo(-9, -5); c.bezierCurveTo(-13, -25, -5, -36, 0, -42); c.bezierCurveTo(5, -36, 13, -25, 9, -5); c.closePath(); c.fillStyle = hull; c.fill(); c.fillStyle = t === 'ark' ? '#4f8f5a' : red; c.fillRect(-10.6, -14, 21, 3); for (const y of [-31, -25, -19]) disc(c, 0, y, 2, '#ffd888'); }
  else if (t === 'carrier') { leg(20); poly(c, [[-26, -8], [-12, -24], [12, -24], [26, -8], [18, -5], [-18, -5]], hull); rr(c, -9, -33, 18, 10, 2, '#9c3a26'); c.fillStyle = dark; for (let i = 0; i < 4; i++) c.fillRect(-16 + i * 9, -13, 6, 5); }
  else if (t === 'terra') { leg(15); disc(c, 0, -18, 13, hull); c.fillStyle = '#4f8f5a'; c.fillRect(-13, -20, 26, 4); c.strokeStyle = '#e9e2d2'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -18, 20, 5, -.2, 0, 7); c.stroke(); disc(c, 0, -31, 3, '#8fd0a0'); }
  else if (t === 'fighter') { poly(c, [[0, -16], [4, -5], [14, 0], [-14, 0], [-4, -5]], hull); rr(c, -1.6, -11, 3.2, 5, 1, '#2f7f94'); }
  c.restore();
}
function tag(text, x, y, on) { if (!started) return; g.font = `600 ${Math.max(13, 13 * Math.min(U, 1.15))}px "Saira Condensed",sans-serif`; const w = g.measureText(text).width + 14, h = 21; x = clamp(x, w / 2 + 4, W - w / 2 - 4); rr(g, x - w / 2, y, w, h, 3, on ? '#d2401f' : 'rgba(34,29,28,.86)'); g.fillStyle = on ? '#fff' : '#f0e8d8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + h / 2 + .5); }

// --- Solar system map
let zoom = 0, sel = null, MH = 0; // MH: how much height the map may use, less when a panel covers it
const scaleR = r => Math.pow(r, .5) / Math.pow([5.6, 41][zoom], .5) * Math.min(W, MH) * .45;
const mapXY = (o, day) => { const [r, p] = ORBITS[o], a = S.phase[o] + (day ?? S.day) / p * Math.PI * 2; return { x: W / 2 + Math.cos(a) * scaleR(r), y: MH / 2 + Math.sin(a) * scaleR(r) * .96 }; };
const PLN = { mercury: 'Mercury', venus: 'Venus', earth: 'Earth and Moon', mars: 'Mars', belt: 'Belt', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto' };
// The Sun, with a corona that breathes.
function sunAt(c, x, y, r) { const b = calm ? 0 : Math.sin(clock * .9) * .06; glow(c, x, y, r * 5.2, 'rgba(255,170,80,.3)'); glow(c, x, y, r * (2.6 + b * 4), 'rgba(255,214,140,.75)'); c.save(); c.translate(x, y); c.rotate(calm ? 0 : clock * .03); for (let i = 0; i < 12; i++) { c.rotate(.5236); poly(c, [[r * .8, -r * .1], [r * (2 + (i % 3) * .5 + b * 3), 0], [r * .8, r * .1]], 'rgba(255,224,160,.2)'); } c.restore(); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, '#fffdf2'); q.addColorStop(.7, '#ffeab0'); q.addColorStop(1, '#ffb858'); disc(c, x, y, r, q); }
// Clouds of gas and dust behind the stars.
const clouds = {}; function nebula(seed) { if (clouds[seed]) return clouds[seed]; const n = 150, c = sheet1(n, n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i / n, b = j / n, w = fbm(a * 3 + seed, b * 3, 3), v = step1(.42, .82, fbm(a * 4 + w * 2.4, b * 4 + seed + w * 2, 5)) * (1 - Math.min(1, Math.abs(a * .7 + b - .85 + (w - .44) * .8) * 1.5)), k = nz(a * 2.5 + 40, b * 2.5 + seed), o = (j * n + i) * 4; im.data[o] = 90 + k * 150; im.data[o + 1] = 74 + 46 * k; im.data[o + 2] = 150 - k * 70; im.data[o + 3] = Math.max(0, v) * 190; } x.putImageData(im, 0, 0); return clouds[seed] = c; }
const PCOL = { mercury: ['#c9b5a2', 5], venus: ['#ecca86', 8], earth: ['#a8704e', 9], mars: ['#d9603a', 7], jupiter: ['#d8a878', 17], saturn: ['#e3c68c', 14], uranus: ['#9fd0cf', 11], neptune: ['#5f86c4', 11], pluto: ['#d2b795', 5] };
function drawMap() {
  spots = []; MH = sel && innerWidth < 860 ? H * .48 : H;
  back(`map${W}x${H}z${zoom}m${MH}`, c => {
    c.fillStyle = '#0d1218'; c.fillRect(0, 0, W, H); c.drawImage(nebula(91), 0, 0, W, H); const q = c.createRadialGradient(W / 2, MH / 2, 0, W / 2, MH / 2, W * .7); q.addColorStop(0, 'rgba(255,190,110,.42)'); q.addColorStop(.3, 'rgba(190,120,80,.16)'); q.addColorStop(1, 'rgba(20,26,34,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H); stars(c, H, 19, 260);
    for (const o in ORBITS) { if (o === 'belt') { const r = seeded(77), R = scaleR(2.7); for (let i = 0; i < 900; i++) { const a = r() * 6.28, d = R * (.92 + (r() + r()) * .08); c.globalAlpha = .25 + r() * .7; c.fillStyle = ['#d8c09a', '#a88e72', '#7d6a5a'][i % 3]; const s = .6 + r() * r() * 2; c.fillRect(W / 2 + Math.cos(a) * d, MH / 2 + Math.sin(a) * d * .96, s, s); } c.globalAlpha = 1; continue; }
      c.strokeStyle = 'rgba(236,224,200,.24)'; c.lineWidth = 1; c.beginPath(); c.ellipse(W / 2, MH / 2, scaleR(ORBITS[o][0]), scaleR(ORBITS[o][0]) * .96, 0, 0, 7); c.stroke(); }
  });
  const s0 = zoom ? 6 : 13; sunAt(g, W / 2, MH / 2, s0);
  const seen = zoom ? ['earth', 'mars', 'belt', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'] : ['mercury', 'venus', 'earth', 'mars', 'belt', 'jupiter'];
  // ships first, so planets sit on top
  for (const s of S.ships.concat(S.trips.map(t => t.back ? { t: 'trip', from: t.w, to: 'moon', dep: t.arr, arr: t.back } : { t: 'trip', from: 'moon', to: t.w, dep: t.dep, arr: t.arr }))) if (s.to) {
    const a = mapXY(WORLDS[s.from].o, s.dep), b = mapXY(WORLDS[s.to].o, s.arr), k = clamp((S.day - s.dep) / (s.arr - s.dep), 0, 1), mx = (a.x + b.x) / 2 + (b.y - a.y) * .16, my = (a.y + b.y) / 2 - (b.x - a.x) * .16, P = t => [lerp(lerp(a.x, mx, t), lerp(mx, b.x, t), t), lerp(lerp(a.y, my, t), lerp(my, b.y, t), t)];
    g.setLineDash([3, 5]); g.strokeStyle = 'rgba(255,170,120,.6)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke(); g.setLineDash([]);
    const p = P(k), q = P(Math.min(1, k + .02)); g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); poly(g, [[8, 0], [-5, -5], [-2, 0], [-5, 5]], s.t === 'trip' ? '#ffe08a' : s.t === 'probe' ? '#8fd6d0' : '#ff9a62'); g.restore();
  }
  const put = [];
  for (const o of seen) {
    const p = o === 'belt' ? { x: W / 2 + scaleR(2.7) * .7, y: MH / 2 - scaleR(2.7) * .69 } : mapXY(o), ws = Object.keys(WORLDS).filter(w => WORLDS[w].o === o), mine = ws.filter(w => S.col[w] && !S.col[w].free);
    if (o !== 'belt') {
      const [col, r0] = PCOL[o], r = r0 * (zoom ? .85 : 1.35) * Math.max(1, U * .95); if (o === 'earth') { const n = Math.hypot(W / 2 - p.x, MH / 2 - p.y) || 1, lx = (W / 2 - p.x) / n * .85, ly = (MH / 2 - p.y) / n * .85, a = calm ? 0 : clock * .15; world(g, p.x, p.y, r, 'earth', calm ? 0 : clock * .05, lx, ly, S.green); world(g, p.x + Math.cos(a) * (r + 8), p.y + Math.sin(a) * (r + 8) * .8, 4, 'moon', 0, lx, ly); } else { const n = Math.hypot(W / 2 - p.x, MH / 2 - p.y) || 1; if (o === 'saturn') rings(g, p.x, p.y, r, 0); world(g, p.x, p.y, r, o, calm ? 0 : clock * .05, (W / 2 - p.x) / n * .85, (MH / 2 - p.y) / n * .85); if (o === 'saturn') rings(g, p.x, p.y, r, 1); }
      if (mine.length) { g.strokeStyle = mine.some(w => S.col[w].sick) ? '#ffdf5a' : '#ff7a45'; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, r + 6, 0, 7); g.stroke(); }
      if (ws.some(w => S.sites[w])) { disc(g, p.x + r + 3, p.y - r - 1, 8, '#ffe08a'); g.fillStyle = '#221d1c'; g.font = '700 13px Saira,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', p.x + r + 3, p.y - r - .5); }
      if (sel === o) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, r + 10, 0, 7); g.stroke(); }
      if (!(zoom && ['mercury', 'venus'].includes(o))) lab(o, p.x, p.y + r + 5);
    } else lab(o, p.x, p.y);
    function lab(o, x, y) { const t = zoom && o === 'earth' ? 'Earth' : PLN[o]; if (zoom && (o === 'mars' || o === 'belt')) return; g.font = '600 13px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; const w = g.measureText(t).width / 2 + 3, xx = clamp(x, w, W - w); if (put.some(q => Math.abs(q[0] - xx) < q[2] + w && Math.abs(q[1] - y) < 15)) y -= 2 * (y - p.y) + 13; put.push([xx, y, w]); g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = 'rgba(17,24,28,.9)'; g.strokeText(t, xx, y); g.fillStyle = '#f0e8d8'; g.fillText(t, xx, y); }
    if (!(zoom && (o === 'mars' || o === 'belt'))) spots.push({ k: 'orbit:' + o, x: p.x - 28, y: p.y - 28, w: 56, h: 64, d: p });
  }
}

// An officer's portrait, built from a number so that each face stays the same.
function face(c, s, o) {
  const q = seeded(o.look % 99991 + 7); q(); const skin = ['#f0c8a0', '#d9a070', '#a86e48', '#7a4a30', '#e8b48c', '#5a3626'][Math.floor(q() * 6)], hair = ['#2a1e1c', '#5a3422', '#a8562a', '#d9b46a', '#8e8a84', '#3c2a3e'][Math.floor(q() * 6)], cut = Math.floor(q() * 5), wide = .9 + q() * .2, coat = o.hue || { mining: '#8a3f22', build: '#d8743c', lab: '#2f7f94', guard: '#5a6a3a' }[o.job] || '#5d544a';
  c.save(); c.scale(s / 100, s / 100); c.fillStyle = grad(c, 0, 0, 100, 100, '#6b5a50', '#2e2524'); c.fillRect(0, 0, 100, 100); disc(c, 16, 14, 26, 'rgba(255,225,180,.16)');
  c.fillStyle = grad(c, 10, 0, 90, 0, coat, '#2e2524'); c.beginPath(); c.moveTo(6, 100); c.quadraticCurveTo(12, 74, 38, 72); c.lineTo(62, 72); c.quadraticCurveTo(90, 74, 94, 100); c.fill(); poly(c, [[38, 72], [50, 84], [62, 72], [58, 66], [42, 66]], '#ece4d2');
  if (cut === 3) { c.fillStyle = hair; c.beginPath(); c.ellipse(50, 50, 31, 36, 0, 0, 7); c.fill(); }
  c.fillStyle = skin; c.fillRect(42, 58, 16, 14); c.beginPath(); c.ellipse(50, 44, 21 * wide, 26, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(60,25,25,.28)'; c.beginPath(); c.ellipse(78, 48, 20, 36, 0, 0, 7); c.fill(); c.restore();
  c.fillStyle = hair; c.beginPath(); if (cut === 0) { c.ellipse(50, 27, 23, 13, 0, Math.PI, 0); c.lineTo(72, 36); c.lineTo(28, 36); } else if (cut === 1) { c.ellipse(46, 25, 25, 14, -.15, 0, 7); } else if (cut === 2) { for (let i = 0; i < 6; i++) { c.moveTo(38 + i * 7, 24); c.arc(30 + i * 8, 26 - Math.sin(i / 5 * 3.14) * 8, 9, 0, 7); } } else if (cut === 3) { c.ellipse(50, 26, 26, 13, 0, Math.PI, 0); c.lineTo(76, 40); c.quadraticCurveTo(58, 24, 26, 42); } else { c.ellipse(50, 24, 19, 7, 0, Math.PI, 0); } c.fill();
  c.fillStyle = '#fffaf0'; for (const x of [42, 59]) { c.beginPath(); c.ellipse(x, 45, 4.4, 3.2, 0, 0, 7); c.fill(); } for (const x of [42.6, 59.6]) disc(c, x, 45.2, 2.2, '#2a1e1c'); c.strokeStyle = hair; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(37, 39); c.lineTo(46, 38 + q() * 2); c.moveTo(55, 38 + q() * 2); c.lineTo(64, 39); c.stroke();
  c.strokeStyle = 'rgba(70,30,25,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(51, 46); c.lineTo(53, 53); c.lineTo(49, 54); c.stroke(); c.beginPath(); c.moveTo(43, 60); c.quadraticCurveTo(50, o.hurt ? 57 : 60 + q() * 5, 57, 60); c.stroke();
  if (o.hurt) { c.fillStyle = '#f4efe3'; c.save(); c.translate(50, 29); c.rotate(-.12); c.fillRect(-24, -4, 48, 8); c.restore(); disc(c, 62, 27, 2.6, '#c23a1b'); }
  c.fillStyle = '#ffd27a'; for (let i = 0; i < (o.rk || 0); i++) c.fillRect(16 + i * 6, 86, 4, 9); c.restore();
}

// --- Raids: a gunner's view. z runs from far (1) to on top of you (0).
let R = null;
function raidStart() {
  const r = S.raid, mars = r.at === 'mars', s = mars ? S.ships.find(o => o.id === r.ship) : null; backs = {};
  R = { mars, n: r.n, left: r.n, out: 0, foes: [], fx: [], killed: 0, through: 0, lives: mars ? s.wing : 99, heat: 0, jam: 0, t: 0, next: .8, shake: 0, big: r.big, pace: Math.min(2.3, 1.3 + S.raids * .11), gun: 0, las: 2, wing: 1.5, gunN: mars ? 0 : S.arms.gun * guardRatio() * work('guard') * (S.tech.plasma ? 1.4 : 1) * (S.tech.radar ? 1.1 : 1), hot: S.tech.plasma, wall: mars ? 0 : wallOf(), lasN: mars ? 0 : S.arms.laser * guardRatio() * work('guard'), wingN: (mars ? s.wing : S.arms.fighter) * (have('hangar') ? 1.6 : 1), end: 0 };
}
const proj = f => { const k = 1 / (f.z * 5 + .22), sx = Math.sin(R.t * f.w + f.p) * .16 * f.z; const o = .62 + .4 * (1 - f.z); return { x: W / 2 + (f.x + sx) * W * .5 * o, y: H * .46 + (f.y + Math.cos(R.t * f.w * .7 + f.p) * .06) * H * .42 * o + (1 - f.z) * H * .1, s: k * 13 * U * (f.big ? 1.7 : 1) }; };
function boom(x, y, s) { R.fx.push({ k: 'boom', x, y, s, t: 0, l: .55, p: Array.from({ length: 11 }, () => [rnd(6.28), rnd(.4, 1.3)]) }); }
function hitFoe(f, v) { f.hp -= v; const p = proj(f); if (f.hp <= 0) { R.foes = R.foes.filter(o => o !== f); R.killed++; boom(p.x, p.y, p.s); fx.on('boom'); } else { R.fx.push({ k: 'spark', x: p.x, y: p.y, s: p.s * .6, t: 0, l: .2 }); fx.on('ping'); } }
function raidShoot(x, y) {
  if (!R || R.end || R.jam) return; R.heat += (S.perks.twin ? 6 : 9) * (R.hot ? .7 : 1) * (1 - mod('heat')); if (R.heat >= 100) { R.jam = 1; fx.on('jam'); } fx.on('shot');
  let b = null, bd = 1e9; for (const f of R.foes) { const p = proj(f), d = Math.hypot(p.x - x, p.y - y); if (d < Math.max(30, p.s * 1.5) && d < bd) { bd = d; b = f; } }
  const p = b ? proj(b) : { x, y }; for (const sx of [.16, .84]) R.fx.push({ k: 'shot', x0: W * sx, y0: H * .93, x: p.x, y: p.y, t: 0, l: .12 }); if (b) hitFoe(b, S.perks.twin ? 2 : 1);
}
function raidStep(d) {
  if (!R) return; R.t += d; R.shake = Math.max(0, R.shake - d * 2.5); R.heat = Math.max(0, R.heat - d * 34); if (R.jam && R.heat < 30) R.jam = 0;
  R.fx.forEach(e => e.t += d); R.fx = R.fx.filter(e => e.t < e.l);
  if (R.end) { R.end -= d; if (R.end <= 0) { const { killed, through, mars, lives } = R; R = null; backs = {}; endRaid(killed, mars ? (lives > 0 ? 0 : 1) : through); after(); } return; }
  R.next -= d; if (R.out < R.n && R.next <= 0) { const big = R.out >= R.n - R.big; R.out++; R.next = rnd(.4, 1.4) / R.pace * Math.max(.6, 1.2 - R.n * .02); R.foes.push({ x: rnd(-.8, .8), y: rnd(-.75, .15), z: 1, hp: big ? 4 : Math.random() < Math.min(.6, S.raids * .09) ? 2 : 1, big, v: (big ? .085 : rnd(.115, .17)) * R.pace, w: rnd(.8, 1.9), p: rnd(6) }); }
  for (const f of [...R.foes]) { f.z -= f.v * d; if (f.z <= 0) { R.foes = R.foes.filter(o => o !== f); R.through++; const held = R.wall && R.through <= R.wall; R.shake = held ? .3 : 1; if (held) R.flash = 1; if (R.mars) R.lives -= f.big ? 2 : 1; fx.on('hit'); } }
  const near = R.foes.filter(f => f.z < .8).sort((a, b) => a.z - b.z);
  R.gun -= d * R.gunN; if (R.gun <= 0 && near[0]) { R.gun = 7; const p = proj(near[0]); R.fx.push({ k: 'auto', x0: rnd(W), y0: H * .8, x: p.x, y: p.y, t: 0, l: .16 }); hitFoe(near[0], 1); }
  R.las -= d * R.lasN; const z = R.foes.find(f => f.big && f.z < .9) || near[0]; if (R.las <= 0 && z) { R.las = 4.5; const p = proj(z); R.fx.push({ k: 'laser', x0: W * .8, y0: 0, x: p.x, y: p.y, t: 0, l: .35 }); hitFoe(z, 4); }
  R.wing -= d * Math.min(20, R.wingN); const y = pick(near); if (R.wing <= 0 && y) { R.wing = R.mars ? 20 : 15; const p = proj(y), l = Math.random() < .5; R.fx.push({ k: 'wing', x0: l ? -30 : W + 30, y0: H * rnd(.3, .7), x: p.x, y: p.y, t: 0, l: .5 }); hitFoe(y, 1); }
  if ((R.out >= R.n && !R.foes.length) || (R.mars && R.lives <= 0)) R.end = 1.3;
}
function blast(c, x, y, s, k, bits) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, s * (3 + k * 5), `rgba(255,140,60,${.85 * (1 - k)})`); glow(c, x, y, s * (1.6 + k * 1.4), `rgba(255,246,214,${1 - k})`); c.restore(); c.globalAlpha = 1 - k; c.strokeStyle = '#ffdcae'; c.lineWidth = s * .16 * (1 - k); c.beginPath(); c.ellipse(x, y, s * (1 + k * 5), s * (1 + k * 5) * .42, -.3, 0, 7); c.stroke(); for (const [a, v] of bits) { const d = s * v * k * 5.5, q = Math.max(0, d - s * 1.3 * v); line(c, v > .9 ? '#ffe2b0' : '#ff8a4a', s * .16, [x + Math.cos(a) * q, y + Math.sin(a) * q], [x + Math.cos(a) * d, y + Math.sin(a) * d]); } c.globalAlpha = 1; }
function raider(c, x, y, s, big, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s / 10, s / 10);
  poly(c, [[-3, 0], [-19, -7], [-13, 4], [-4, 5]], '#8e2f1e'); poly(c, [[3, 0], [19, -7], [13, 4], [4, 5]], '#5d1c17'); poly(c, [[-19, -7], [-16, -13], [-13, 4]], '#e0653a'); poly(c, [[19, -7], [16, -13], [13, 4]], '#9c3a26');
  poly(c, [[0, -8], [6, 0], [3, 8], [-3, 8], [-6, 0]], grad(c, -6, 0, 6, 0, '#f08a55', '#a83a22', '#5d1c17')); line(c, 'rgba(255,220,180,.75)', .8, [-19, -7], [-4, -1]); line(c, 'rgba(255,190,150,.6)', .8, [-6, 0], [0, -8], [5, -1]); line(c, 'rgba(30,8,10,.5)', .6, [-13, 4], [-9, -4]); line(c, 'rgba(30,8,10,.5)', .6, [13, 4], [9, -4]); disc(c, 0, 0, 2.6, '#ffe7a0'); disc(c, 0, 0, 1.3, '#2a1416'); disc(c, -8, 1.5, 1.7, '#ffb46a'); disc(c, 8, 1.5, 1.7, '#ffb46a');
  if (big) { poly(c, [[-6, -8], [0, -15], [6, -8]], '#c9a13c'); c.strokeStyle = '#c9a13c'; c.lineWidth = 1.2; c.strokeRect(-3, 8, 6, 3); } c.restore();
}
function drawRaid() {
  const j = calm ? 0 : R.shake * 9; g.save(); g.translate(rnd(-j, j), rnd(-j, j));
  back(`raid${W}x${H}${R.mars}${S.arms.gun}`, c => {
    c.fillStyle = R.mars ? grad(c, 0, 0, 0, H, '#1b0f14', '#6e2a20', '#d9784a') : grad(c, 0, 0, 0, H * .8, '#08070c', '#241822'); c.fillRect(0, 0, W, H); if (!R.mars) c.drawImage(nebula(37), 0, 0, W, H * .8); stars(c, H * (R.mars ? .4 : .75), 5, 240);
    if (R.mars) moonGround(c, H * .74, 1);
    else { earth(c, W * .22, H * .2, Math.min(W, H) * .12, S.green); const y = H * .82; moonGround(c, y); const e = era();
      for (const [i, x] of [.36, .64, .3, .7].entries()) if (i < Math.min(4, have('dome'))) stand(c, W * x, y + 12 * U, 26 * U, 26 * U, q => dome(q, W * x, y + 12 * U, (17 - i * 2) * U, 1, 1)); stand(c, W * .5, y + 22 * U, 64 * U, 66 * U, q => dome(q, W * .5, y + 22 * U, (30 + e * 4) * U, 0, 1)); for (let i = 0; i < S.arms.gun; i++) stand(c, W * (.06 + .88 * ((i * .37 + .22) % 1)), y + 6 * U, 26 * U, 34 * U, q => KIT.gun(q, W * (.06 + .88 * ((i * .37 + .22) % 1)), y + 6 * U, U * .7, S.tech.plasma)); }
  });
  for (const f of [...R.foes].sort((a, b) => b.z - a.z)) { const p = proj(f); glow(g, p.x, p.y, Math.max(9, p.s * 2.4), `rgba(255,120,60,${f.z > .55 ? .7 : .38})`); if (f.z > .55) { disc(g, p.x, p.y, 1.5 + (1 - f.z) * 3, '#ffd0a0'); } raider(g, p.x, p.y, Math.max(4, p.s), f.big, Math.sin(R.t * f.w + f.p) * .4); if (f.big && f.z < .8) { g.fillStyle = '#2a1416'; g.fillRect(p.x - 18, p.y - p.s * 1.9, 36, 4); g.fillStyle = '#ffd27a'; g.fillRect(p.x - 18, p.y - p.s * 1.9, 36 * f.hp / 4, 4); } }
  for (const e of R.fx) { const k = e.t / e.l;
    if (e.k === 'shot' || e.k === 'auto') { const a = clamp(k * 1.4, 0, 1), b = clamp(k * 1.4 - .5, 0, 1); for (const [w, al] of [[4, .28], [1, 1]]) { g.globalAlpha = al; g.strokeStyle = R.hot ? w > 1 ? '#4fe0d4' : '#e8fffb' : w > 1 ? '#ff9a4a' : '#fff6dc'; g.lineWidth = (e.k === 'shot' ? 3.2 : 1.8) * w; g.lineCap = 'round'; g.beginPath(); g.moveTo(lerp(e.x0, e.x, b), lerp(e.y0, e.y, b)); g.lineTo(lerp(e.x0, e.x, a), lerp(e.y0, e.y, a)); g.stroke(); } g.globalAlpha = 1; if (e.k === 'shot' && k < .5) glow(g, e.x0, e.y0 - 30 * U, 34 * U, 'rgba(255,214,140,.8)'); }
    else if (e.k === 'laser') { g.globalAlpha = 1 - k; g.strokeStyle = '#8fe0d8'; g.lineWidth = 7 * (1 - k); g.beginPath(); g.moveTo(e.x0, e.y0); g.lineTo(e.x, e.y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    else if (e.k === 'wing') { const x = lerp(e.x0, e.x + (e.x - e.x0) * .8, k), y = lerp(e.y0, e.y, k); g.save(); g.translate(x, y); g.rotate(e.x > e.x0 ? 1.4 : -1.4); ship(g, 'fighter', 0, 0, 1.2 * U); g.restore(); }
    else if (e.k === 'spark') { glow(g, e.x, e.y, e.s * 3 * (1 - k) + 1, 'rgba(255,230,170,.9)'); disc(g, e.x, e.y, e.s * .6 * (1 - k), '#fffbe8'); }
    else blast(g, e.x, e.y, e.s, k, e.p); }
  if (R.shake > .5) { g.fillStyle = `rgba(255,120,60,${(R.shake - .5) * .5})`; g.fillRect(0, 0, W, H); }
  if (R.wall && !R.mars) { R.flash = Math.max(0, (R.flash || 0) - .03); shell(g, W / 2, H * .87, Math.min(W * .47, H * .4), R.through >= R.wall ? .18 : .5 + R.flash * 1.5); }
  // the player's two guns
  for (const sx of [.16, .84]) { const x = W * sx, y = H * .985, rec = R.fx.some(e => e.k === 'shot') ? 5 : 0; g.save(); g.translate(x, y + rec); g.rotate((.5 - sx) * .7); rr(g, -7 * U, -44 * U, 14 * U, 48 * U, 3 * U, grad(g, -7 * U, 0, 7 * U, 0, '#e6ddcb', '#6d625a')); g.fillStyle = R.jam ? '#ffcf5a' : '#d2401f'; g.fillRect(-7 * U, -44 * U, 14 * U, 6 * U); g.restore(); disc(g, x, y + 10 * U, 24 * U, '#4b423f'); }
  g.restore();
  // readouts
  const y = 12; rr(g, 10, y, W - 20, 34, 4, 'rgba(34,29,28,.88)'); g.font = '600 16px "Saira Condensed",sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#f0e8d8'; g.textAlign = 'left'; g.fillText(`${R.n - R.killed - (R.mars ? 0 : R.through)} left`, 20, y + 18); g.textAlign = 'right'; g.fillText(R.mars ? `Interceptors ${Math.max(0, R.lives)}` : R.wall && R.through < R.wall ? `Shield ${Math.round(R.wall - R.through)}` : `Got through ${R.through}`, W - 20, y + 18);
  const bw = W - 230; g.fillStyle = '#55493f'; g.fillRect(100, y + 13, bw, 9); g.fillStyle = R.jam ? '#ffcf5a' : '#d2401f'; g.fillRect(100, y + 13, bw * Math.min(1, R.heat / 100), 9);
  if (R.jam) tag('Guns overheated', W / 2, H * .84, 1); else if (R.t < 4) tag('Tap the raiders to shoot', W / 2, H * .72, 1); else if (R.end) tag(R.mars && R.lives <= 0 ? 'Fall back' : 'All clear', W / 2, H * .45, 1);
}
