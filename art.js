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

// Earth: ash brown at the start, blue and green by the end.
function earth(c, x, y, r, green, t) {
  const gl = c.createRadialGradient(x, y, r * .9, x, y, r * 1.45); gl.addColorStop(0, green > .4 ? 'rgba(120,200,225,.45)' : 'rgba(214,120,70,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); disc(c, x, y, r * 1.45, gl);
  c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
  c.fillStyle = grad(c, x - r, y - r, x + r, y + r, mix('#b98058', '#4fa3c9', green), mix('#5a3a30', '#1c4f80', green)); c.fillRect(x - r, y - r, r * 2, r * 2);
  const q = seeded(31), land = mix('#8f5a3e', '#5d9a55', green);
  for (let i = 0; i < 9; i++) { c.fillStyle = land; c.beginPath(); const a = x + (q() * 2 - 1) * r * .8, b = y + (q() * 2 - 1) * r * .8, s = r * (.16 + q() * .28); for (let k = 0; k < 9; k++) { const an = k / 9 * 6.28, rr = s * (.65 + q() * .55); c[k ? 'lineTo' : 'moveTo'](a + Math.cos(an) * rr * 1.2, b + Math.sin(an) * rr * .8); } c.fill(); }
  c.lineCap = 'round';
  for (let i = 0; i < 11; i++) { c.strokeStyle = mix('#d6a67c', '#ffffff', green); c.globalAlpha = lerp(.42, .62, green); c.lineWidth = r * (.05 + q() * .1); const yy = y + (q() * 2 - 1) * r * .85, xx = x + (q() * 2 - 1) * r * .6, l = r * (.2 + q() * .5); c.beginPath(); c.moveTo(xx - l, yy); c.quadraticCurveTo(xx, yy - r * .1, xx + l, yy + r * .06); c.stroke(); }
  c.globalAlpha = 1;
  if (green < .6) { // the wound where it hit, still glowing
    const m = c.createRadialGradient(x - r * .25, y + r * .2, 0, x - r * .25, y + r * .2, r * .42); m.addColorStop(0, `rgba(255,190,110,${.95 - green})`); m.addColorStop(.35, `rgba(226,74,30,${.75 - green})`); m.addColorStop(1, 'rgba(120,30,20,0)'); disc(c, x - r * .25, y + r * .2, r * .42, m);
  }
  if (t !== undefined && green < .5 && !calm) { const k = Math.floor(t * 2.2), z = seeded(k * 97 + 5); z(); if (z() < .35 && t * 2.2 % 1 < .3) { const a = x + (z() - .5) * r, b = y + (z() - .5) * r; c.strokeStyle = '#fff3d8'; c.lineWidth = r * .02; c.beginPath(); c.moveTo(a, b); for (let i = 0; i < 4; i++) c.lineTo(a + (z() - .4) * r * .3, b + (i + 1) * r * .06); c.stroke(); } }
  const sh = c.createRadialGradient(x - r * .5, y - r * .45, r * .3, x - r * .1, y - r * .1, r * 1.25); sh.addColorStop(0, 'rgba(10,8,14,0)'); sh.addColorStop(.6, 'rgba(10,8,14,.15)'); sh.addColorStop(1, 'rgba(10,8,14,.88)'); c.fillStyle = sh; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

function moonGround(c, y) {
  const r = seeded(12), wob = (s, a, n, base) => { const q = seeded(s), pts = [[0, H]]; for (let i = 0; i <= n; i++) pts.push([i / n * W, base - q() * a]); pts.push([W, H]); return pts; };
  c.beginPath(); // far mountains, soft shapes
  for (const [s, a, n, b, t0, t1] of [[3, 58 * U, 7, y - 12 * U, '#8d8478', '#6b6259'], [9, 30 * U, 6, y - 2 * U, '#aaa092', '#847a6e']]) {
    const p = wob(s, a, n, b); c.beginPath(); c.moveTo(0, H); c.lineTo(0, p[1][1]); for (let i = 1; i < p.length - 2; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; c.quadraticCurveTo(p[i][0], p[i][1], mx, my); } c.lineTo(W, p[p.length - 2][1]); c.lineTo(W, H); c.closePath(); c.fillStyle = grad(c, 0, y - a, W, y, t0, t1); c.fill();
  }
  c.fillStyle = grad(c, 0, y, 0, H, '#d6cdbc', '#b5aa98', '#8d8172'); c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); c.quadraticCurveTo(W * .3, y - 9 * U, W * .55, y); c.quadraticCurveTo(W * .8, y + 8 * U, W, y - 5 * U); c.lineTo(W, H); c.fill();
  for (let i = 0; i < 26; i++) { const t = r(), cy = lerp(y + 12 * U, H, t * t * .95 + .03), w = lerp(5, 34, t) * U * (.5 + r()), cx = r() * W; c.globalAlpha = .75; c.fillStyle = '#7d7265'; c.beginPath(); c.ellipse(cx, cy, w, w * .3, 0, 0, 7); c.fill(); c.fillStyle = '#e8e0cf'; c.beginPath(); c.ellipse(cx + w * .1, cy + w * .06, w * .9, w * .24, 0, 0, 7); c.fill(); c.fillStyle = '#a89d8c'; c.beginPath(); c.ellipse(cx + w * .02, cy + w * .02, w * .82, w * .19, 0, 0, 7); c.fill(); }
  c.globalAlpha = .35; for (let i = 0; i < 220; i++) { const t = r(); c.fillStyle = r() < .5 ? '#6f6558' : '#f4ecdb'; c.fillRect(r() * W, lerp(y + 8 * U, H, t), (1 + t * 2) * U, U); } c.globalAlpha = 1;
}
const shade = (c, x, y, w, h = 7) => { c.fillStyle = 'rgba(58,46,40,.5)'; c.beginPath(); c.ellipse(x + w * .32, y, w * .72, h * U, 0, 0, 7); c.fill(); };

function dome(c, x, y, r, green, lit) {
  shade(c, x, y, r * 1.25, r * .2 / U);
  c.fillStyle = grad(c, x - r, 0, x + r, 0, '#ece7db', '#847b70'); c.beginPath(); c.roundRect(x - r * 1.06, y - r * .2, r * 2.12, r * .3, 3 * U); c.fill();
  c.save(); c.beginPath(); c.arc(x, y - r * .18, r, Math.PI, 0); c.closePath(); c.clip();
  c.fillStyle = grad(c, x - r, y - r, x + r, y, '#bfe3dc', '#4d8d8a', '#234a50'); c.fillRect(x - r, y - r * 1.2, r * 2, r * 1.2);
  const q = seeded(Math.round(r * 7 + x)); for (let i = 0; i < 9; i++) { const px = x + (q() * 2 - 1) * r * .8, s = r * (.13 + q() * .16); disc(c, px, y - r * .26, s, green ? ['#3f7d3e', '#5a9a48', '#2f6338'][i % 3] : ['#d8c49a', '#c9793f', '#ece2cc'][i % 3]); }
  if (!green) for (let i = 0; i < 7; i++) { const h = r * (.2 + q() * .42), bx = x - r * .8 + i * r * .24; c.fillStyle = i % 2 ? '#6d5a52' : '#8a7264'; c.fillRect(bx, y - r * .18 - h, r * .19, h); c.fillStyle = lit ? '#ffd888' : '#4a3f3c'; for (let k = 0; k < 3; k++) c.fillRect(bx + r * .05, y - r * .18 - h + r * (.05 + k * .12), r * .08, r * .05); }
  c.restore();
  c.strokeStyle = 'rgba(238,250,246,.6)'; c.lineWidth = Math.max(1, r * .025); for (const k of [-.6, 0, .6]) { c.beginPath(); c.ellipse(x, y - r * .18, r * Math.abs(k) || .1, r, 0, Math.PI * (k < 0 ? 1 : 1.5), Math.PI * (k < 0 ? 1.5 : 2)); c.stroke(); }
  c.beginPath(); c.arc(x, y - r * .18, r, Math.PI, 0); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r * .07; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * .18, r * .84, Math.PI * 1.12, Math.PI * 1.36); c.stroke();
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
const PCOL = { mercury: ['#c9b5a2', 5], venus: ['#ecca86', 8], earth: ['#a8704e', 9], mars: ['#d9603a', 7], jupiter: ['#d8a878', 17], saturn: ['#e3c68c', 14], uranus: ['#9fd0cf', 11], neptune: ['#5f86c4', 11], pluto: ['#d2b795', 5] };
function planet(c, x, y, r, col) { c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = col; c.fillRect(x - r, y - r, r * 2, r * 2); c.fillStyle = 'rgba(255,245,225,.25)'; c.fillRect(x - r, y - r * .5, r * 2, r * .22); c.fillRect(x - r, y + r * .2, r * 2, r * .14); const ang = Math.atan2(y - MH / 2, x - W / 2); disc(c, x + Math.cos(ang) * r * .75, y + Math.sin(ang) * r * .75, r, 'rgba(16,10,16,.55)'); c.restore(); }
function drawMap() {
  spots = []; MH = sel && innerWidth < 860 ? H * .48 : H;
  back(`map${W}x${H}z${zoom}m${MH}`, c => {
    c.fillStyle = '#17242b'; c.fillRect(0, 0, W, H); const q = c.createRadialGradient(W / 2, MH / 2, 0, W / 2, MH / 2, W * .75); q.addColorStop(0, '#4f4438'); q.addColorStop(.35, '#26343a'); q.addColorStop(1, '#111a20'); c.fillStyle = q; c.fillRect(0, 0, W, H); stars(c, H, 19, 160);
    for (const o in ORBITS) { if (o === 'belt') { const r = seeded(77), R = scaleR(2.7); for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = R * (.93 + r() * .14); c.globalAlpha = .3 + r() * .6; c.fillStyle = '#c4aa88'; const s = 1 + r() * 1.4; c.fillRect(W / 2 + Math.cos(a) * d, MH / 2 + Math.sin(a) * d * .96, s, s); } c.globalAlpha = 1; continue; }
      c.strokeStyle = 'rgba(236,224,200,.2)'; c.lineWidth = 1; c.beginPath(); c.ellipse(W / 2, MH / 2, scaleR(ORBITS[o][0]), scaleR(ORBITS[o][0]) * .96, 0, 0, 7); c.stroke(); }
  });
  const s0 = zoom ? 6 : 13; disc(g, W / 2, MH / 2, s0 * 2.1, 'rgba(255,206,120,.18)'); disc(g, W / 2, MH / 2, s0 * 1.5, 'rgba(255,214,140,.3)'); disc(g, W / 2, MH / 2, s0, '#fff0c4');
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
      const [col, r0] = PCOL[o], r = r0 * (zoom ? .72 : 1.05) * Math.max(1, U * .95); if (o === 'earth') { earth(g, p.x, p.y, r, S.green); disc(g, p.x + r + 6, p.y - 5, 3.4, '#e8e0cf'); } else planet(g, p.x, p.y, r, col);
      if (o === 'saturn') { g.strokeStyle = '#efdcae'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(p.x, p.y, r * 1.8, r * .55, -.35, 0, 7); g.stroke(); }
      if (mine.length) { g.strokeStyle = mine.some(w => S.col[w].sick) ? '#ffdf5a' : '#ff7a45'; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, r + 6, 0, 7); g.stroke(); }
      if (ws.some(w => S.sites[w])) { disc(g, p.x + r + 3, p.y - r - 1, 8, '#ffe08a'); g.fillStyle = '#221d1c'; g.font = '700 13px Saira,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', p.x + r + 3, p.y - r - .5); }
      if (sel === o) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, r + 10, 0, 7); g.stroke(); }
      if (!(zoom && ['mercury', 'venus'].includes(o))) lab(o, p.x, p.y + r + 5);
    } else lab(o, p.x, p.y);
    function lab(o, x, y) { const t = zoom && o === 'earth' ? 'Earth' : PLN[o]; if (zoom && (o === 'mars' || o === 'belt')) return; g.font = '600 13px "Saira Condensed",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'top'; const w = g.measureText(t).width / 2 + 3, xx = clamp(x, w, W - w); if (put.some(q => Math.abs(q[0] - xx) < q[2] + w && Math.abs(q[1] - y) < 15)) y -= 2 * (y - p.y) + 13; put.push([xx, y, w]); g.lineWidth = 3; g.strokeStyle = 'rgba(17,24,28,.9)'; g.strokeText(t, xx, y); g.fillStyle = '#f0e8d8'; g.fillText(t, xx, y); }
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
function raider(c, x, y, s, big, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s / 10, s / 10);
  poly(c, [[-3, 0], [-19, -7], [-13, 4], [-4, 5]], '#8e2f1e'); poly(c, [[3, 0], [19, -7], [13, 4], [4, 5]], '#5d1c17'); poly(c, [[-19, -7], [-16, -13], [-13, 4]], '#e0653a'); poly(c, [[19, -7], [16, -13], [13, 4]], '#9c3a26');
  poly(c, [[0, -8], [6, 0], [3, 8], [-3, 8], [-6, 0]], grad(c, -6, 0, 6, 0, '#f08a55', '#a83a22', '#5d1c17')); disc(c, 0, 0, 2.6, '#ffe7a0'); disc(c, 0, 0, 1.3, '#2a1416'); disc(c, -8, 1.5, 1.7, '#ffb46a'); disc(c, 8, 1.5, 1.7, '#ffb46a');
  if (big) { poly(c, [[-6, -8], [0, -15], [6, -8]], '#c9a13c'); c.strokeStyle = '#c9a13c'; c.lineWidth = 1.2; c.strokeRect(-3, 8, 6, 3); } c.restore();
}
function drawRaid() {
  const j = calm ? 0 : R.shake * 9; g.save(); g.translate(rnd(-j, j), rnd(-j, j));
  back(`raid${W}x${H}${R.mars}${S.arms.gun}`, c => {
    c.fillStyle = R.mars ? grad(c, 0, 0, 0, H, '#1b0f14', '#6e2a20', '#c9683c') : grad(c, 0, 0, 0, H * .8, '#0f0c12', '#33201f'); c.fillRect(0, 0, W, H); stars(c, H * (R.mars ? .4 : .75), 5, 170);
    if (R.mars) { const q = seeded(4); for (let k = 0; k < 3; k++) { c.fillStyle = ['#a14a2c', '#7d3422', '#4e2019'][k]; c.beginPath(); c.moveTo(0, H); const b = H * (.68 + k * .1); for (let i = 0; i <= 8; i++) { const y = b - q() * H * .09; c.lineTo(i / 8 * W - W * .05, y); c.lineTo(i / 8 * W + W * .05, y); } c.lineTo(W, H); c.fill(); } }
    else { earth(c, W * .22, H * .2, Math.min(W, H) * .12, S.green); const y = H * .82; moonGround(c, y); const e = era();
      for (const [i, x] of [.36, .64, .3, .7].entries()) if (i < Math.min(4, have('dome'))) dome(c, W * x, y + 8 * U, (17 - i * 2) * U, 1, 1); dome(c, W * .5, y + 14 * U, (30 + e * 4) * U, 0, 1); for (let i = 0; i < S.arms.gun; i++) KIT.gun(c, W * (.06 + .88 * ((i * .37 + .22) % 1)), y + 4 * U, U * .7, S.tech.plasma); }
  });
  for (const f of [...R.foes].sort((a, b) => b.z - a.z)) { const p = proj(f); if (f.z > .55) { disc(g, p.x, p.y, 1.5 + (1 - f.z) * 3, '#ffb46a'); } raider(g, p.x, p.y, Math.max(4, p.s), f.big, Math.sin(R.t * f.w + f.p) * .4); if (f.big && f.z < .8) { g.fillStyle = '#2a1416'; g.fillRect(p.x - 18, p.y - p.s * 1.9, 36, 4); g.fillStyle = '#ffd27a'; g.fillRect(p.x - 18, p.y - p.s * 1.9, 36 * f.hp / 4, 4); } }
  for (const e of R.fx) { const k = e.t / e.l;
    if (e.k === 'shot' || e.k === 'auto') { const a = clamp(k * 1.4, 0, 1), b = clamp(k * 1.4 - .5, 0, 1); g.strokeStyle = R.hot ? '#9ff2ea' : e.k === 'shot' ? '#fff0c4' : '#ffb46a'; g.lineWidth = e.k === 'shot' ? 3.5 : 2; g.beginPath(); g.moveTo(lerp(e.x0, e.x, b), lerp(e.y0, e.y, b)); g.lineTo(lerp(e.x0, e.x, a), lerp(e.y0, e.y, a)); g.stroke(); }
    else if (e.k === 'laser') { g.globalAlpha = 1 - k; g.strokeStyle = '#8fe0d8'; g.lineWidth = 7 * (1 - k); g.beginPath(); g.moveTo(e.x0, e.y0); g.lineTo(e.x, e.y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    else if (e.k === 'wing') { const x = lerp(e.x0, e.x + (e.x - e.x0) * .8, k), y = lerp(e.y0, e.y, k); g.save(); g.translate(x, y); g.rotate(e.x > e.x0 ? 1.4 : -1.4); ship(g, 'fighter', 0, 0, 1.2 * U); g.restore(); }
    else if (e.k === 'spark') disc(g, e.x, e.y, e.s * (1 - k), '#fff0c4');
    else { g.globalAlpha = 1 - k; disc(g, e.x, e.y, e.s * (1 + k * 2.2), '#ff9a4a'); disc(g, e.x, e.y, e.s * (.8 + k), '#fff0c4'); for (const [a, v] of e.p) { const d = e.s * v * k * 5; g.fillStyle = '#f08a55'; g.fillRect(e.x + Math.cos(a) * d - 2, e.y + Math.sin(a) * d - 2, 4, 4); } g.globalAlpha = 1; } }
  if (R.wall && !R.mars) { R.flash = Math.max(0, (R.flash || 0) - .03); shell(g, W / 2, H * .87, Math.min(W * .47, H * .4), R.through >= R.wall ? .18 : .5 + R.flash * 1.5); }
  // the player's two guns
  for (const sx of [.16, .84]) { const x = W * sx, y = H * .985, rec = R.fx.some(e => e.k === 'shot') ? 5 : 0; g.save(); g.translate(x, y + rec); g.rotate((.5 - sx) * .7); rr(g, -7 * U, -44 * U, 14 * U, 48 * U, 3 * U, grad(g, -7 * U, 0, 7 * U, 0, '#e6ddcb', '#6d625a')); g.fillStyle = R.jam ? '#ffcf5a' : '#d2401f'; g.fillRect(-7 * U, -44 * U, 14 * U, 6 * U); g.restore(); disc(g, x, y + 10 * U, 24 * U, '#4b423f'); }
  g.restore();
  // readouts
  const y = 12; rr(g, 10, y, W - 20, 34, 4, 'rgba(34,29,28,.88)'); g.font = '600 16px "Saira Condensed",sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#f0e8d8'; g.textAlign = 'left'; g.fillText(`${R.n - R.killed - (R.mars ? 0 : R.through)} left`, 20, y + 18); g.textAlign = 'right'; g.fillText(R.mars ? `Interceptors ${Math.max(0, R.lives)}` : R.wall && R.through < R.wall ? `Shield ${Math.round(R.wall - R.through)}` : `Got through ${R.through}`, W - 20, y + 18);
  const bw = W - 230; g.fillStyle = '#55493f'; g.fillRect(100, y + 13, bw, 9); g.fillStyle = R.jam ? '#ffcf5a' : '#d2401f'; g.fillRect(100, y + 13, bw * Math.min(1, R.heat / 100), 9);
  if (R.jam) tag('Guns overheated', W / 2, H * .84, 1); else if (R.t < 4) tag('Tap the raiders to shoot', W / 2, H * .72, 1); else if (R.end) tag(R.mars && R.lives <= 0 ? 'Fall back' : 'All clear', W / 2, H * .45, 1);
}
