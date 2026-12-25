// Regolith: the rules. No drawing or DOM here, so the whole game can be played by a script in Node.
// Time is in days and moves in quarter-day ticks.
const TICK = .25;
const EL = { Fe: 'Iron', Al: 'Aluminium', Ti: 'Titanium', Si: 'Silicon', H: 'Hydrogen', C: 'Carbon', Cu: 'Copper', Pt: 'Platinum', Ag: 'Silver', Cr: 'Chromium', U: 'Uranium' };

// Real distances from the Sun (AU) and orbit lengths (days). Moons travel with their planet.
const ORBITS = { mercury: [.39, 88], venus: [.72, 225], earth: [1, 365], mars: [1.52, 687], belt: [2.7, 1620], jupiter: [5.2, 4333], saturn: [9.5, 10759], uranus: [19.2, 30687], neptune: [30, 60190], pluto: [39.5, 90560] };
const WORLDS = {
  mercury: { n: 'Mercury', o: 'mercury', col: '#a08c7c', min: { Fe: 3, Al: 1 }, air: 'None', d: 'Baked on one side, frozen on the other. A dome at the edge can live between the two.' },
  venus: { n: 'Venus', o: 'venus', col: '#dcb46a', no: 'Too hot for any dome', min: {}, air: 'Crushing acid', d: 'The probe sent back nine minutes of data, then melted.' },
  earth: { n: 'Earth', o: 'earth', col: '#7c5a48', no: 'Nothing can live there yet', min: {}, air: 'Dust and ash', d: 'Home. A brown sky from pole to pole, and lightning that never stops.' },
  moon: { n: 'The Moon', o: 'earth', col: '#c9c2b4', no: 'You live here', min: { Fe: 3, Al: 3, Ti: 2.4, Si: 3, H: 2.6 }, air: 'None', d: 'Your base, and the last people from Earth.' },
  mars: { n: 'Mars', o: 'mars', col: '#c4532f', no: 'Held by the Martians', min: { Fe: 3, Cr: 1.5, Si: 2 }, air: 'Thin', d: 'Settled a century ago. They changed to suit the planet, and stopped answering.' },
  belt: { n: 'Asteroid belt', o: 'belt', col: '#97836c', no: 'Only rock hoppers can work here', min: { C: 3, Cu: 3, Fe: 2, Pt: 1 }, air: 'None', d: 'A million loose rocks. Rock hoppers can pick up what the Moon does not have.' },
  io: { n: 'Io', o: 'jupiter', col: '#d8c24a', min: { Si: 2, Cu: 2 }, air: 'Sulphur traces', d: 'Volcanoes all the way to the horizon.' },
  europa: { n: 'Europa', o: 'jupiter', col: '#cfd8d6', min: { H: 4 }, air: 'Almost none', d: 'Smooth ice over a deep, dark sea.' },
  ganymede: { n: 'Ganymede', o: 'jupiter', col: '#9c9284', min: { Fe: 2, Ti: 2 }, air: 'Almost none', d: 'Bigger than Mercury, and solid ground.' },
  callisto: { n: 'Callisto', o: 'jupiter', col: '#7a6c60', min: { C: 2, H: 2 }, air: 'Almost none', d: 'The most cratered place there is. Quiet, and safe from radiation.' },
  titan: { n: 'Titan', o: 'saturn', col: '#d99a3c', min: { C: 3, H: 2 }, air: 'Thick and cold', thick: 1, d: 'Orange rain, orange lakes, and air you could almost breathe.' },
  rhea: { n: 'Rhea', o: 'saturn', col: '#d5d1c8', min: { H: 2, Si: 1 }, air: 'Almost none', d: 'Bright ice with a view of the rings.' },
  iapetus: { n: 'Iapetus', o: 'saturn', col: '#8b8378', min: { C: 2, Al: 1 }, air: 'None', d: 'One half is black, the other white.' },
  titania: { n: 'Titania', o: 'uranus', col: '#b3aaa4', min: { H: 1, Ti: 2 }, air: 'None', d: 'Canyons deeper than anything on Earth.' },
  oberon: { n: 'Oberon', o: 'uranus', col: '#94817a', min: { C: 1, Fe: 2 }, air: 'None', d: 'Dark red, with one mountain eleven kilometres high.' },
  triton: { n: 'Triton', o: 'neptune', col: '#d9b9b0', min: { H: 2, Pt: 1 }, air: 'Thin nitrogen', d: 'Pink ice, and geysers of black dust.' },
  pluto: { n: 'Pluto', o: 'pluto', col: '#d2b795', min: { C: 1, Pt: 2 }, air: 'Thin nitrogen', d: 'A plain of frozen nitrogen shaped like a heart.' }
};
// The three rare metals move to different worlds in every new game. They are never on the Moon or in the belt.
const RARE = { Cr: ['mercury', 'ganymede', 'callisto'], Ag: ['io', 'europa', 'rhea', 'iapetus'], U: ['titan', 'titania', 'oberon', 'triton'] };

// work: how much production it takes. max: how many you may ever have.
const ITEMS = {
  probe: { n: 'Scout probe', k: 'ship', work: 15, cost: { Al: 10, Si: 5, H: 5 }, sp: 2 },
  hopper: { n: 'Rock hopper', k: 'ship', work: 45, cost: { Al: 25, Ti: 25, Si: 10 }, sp: 1.25, hold: 70 },
  skiff: { n: 'Skiff', k: 'ship', work: 45, cost: { Ti: 25, Cu: 15, Al: 10 }, sp: 2.2, hold: 40 },
  hauler: { n: 'Hauler', k: 'ship', work: 90, cost: { Fe: 50, Ti: 40, Cu: 25, Pt: 5 }, sp: 1, hold: 160 },
  seed: { n: 'Seedship', k: 'ship', work: 80, cost: { Al: 40, Ti: 30, Cu: 20, C: 20 }, people: 30, sp: .9 },
  carrier: { n: 'Carrier', k: 'ship', work: 180, cost: { Fe: 120, Ti: 90, Cr: 40, Pt: 20 }, sp: 1.1, max: 2 },
  solar2: { n: 'Mark II solar array', k: 'base', work: 45, cost: { Si: 40, Al: 30 }, max: 1, mw: 30 },
  solar3: { n: 'Mark III solar array', k: 'base', work: 90, cost: { Si: 60, Cu: 40, Pt: 8 }, max: 1, mw: 50 },
  solar4: { n: 'Orbital mirrors', k: 'base', work: 140, cost: { Si: 80, Ag: 35, Pt: 15 }, max: 1, mw: 90 },
  mine: { n: 'Deeper mine', k: 'base', work: 50, cost: { Fe: 40, Ti: 20 }, max: 3 },
  lab: { n: 'Bigger lab', k: 'base', work: 55, cost: { Cu: 20, Si: 30 }, max: 3 },
  fusion: { n: 'Fusion heart', k: 'base', work: 190, cost: { Ti: 80, Cu: 60, Pt: 30, H: 120 }, max: 1 },
  foundry: { n: 'Nano foundry', k: 'base', work: 170, cost: { Fe: 150, Ti: 80, Cu: 60, C: 60 }, max: 1 },
  driver: { n: 'Mass driver', k: 'base', work: 190, cost: { Fe: 160, Al: 120, Cu: 80, Cr: 20 }, max: 1 },
  shield: { n: 'Shield dome', k: 'arms', work: 180, cost: { Ti: 90, Cu: 70, Pt: 30, Ag: 20 }, max: 1 },
  garden: { n: 'Living dome', k: 'base', work: 170, cost: { Al: 120, Si: 100, C: 80, H: 80 }, max: 1 },
  dome: { n: 'Greenhouse dome', k: 'base', work: 55, cost: { Al: 40, Si: 30, H: 15 }, max: 5 },
  gun: { n: 'Rail gun', k: 'arms', work: 28, cost: { Fe: 30, Ti: 10 }, max: 8 },
  fighter: { n: 'Interceptor', k: 'arms', work: 22, cost: { Al: 18, Ti: 10, H: 6 }, max: 24 },
  laser: { n: 'Orbital laser', k: 'arms', work: 100, cost: { U: 25, Pt: 12, Cu: 30 }, max: 4 },
  vaccine: { n: 'Vaccine doses', k: 'base', work: 20, cost: { C: 10, H: 10 } },
  anti: { n: 'Antimatter core', k: 'base', work: 190, cost: { Ti: 90, Cu: 70, Pt: 40, Cr: 15 }, max: 1 },
  ring: { n: 'Ring of mirrors', k: 'base', work: 190, cost: { Si: 160, Al: 120, Ag: 45, Pt: 15 }, max: 1 },
  cathedral: { n: 'Power cathedral', k: 'base', work: 230, cost: { Fe: 180, Ti: 120, Cu: 90, Pt: 40 }, max: 1 },
  sunseed: { n: 'Bottled sun', k: 'base', work: 320, cost: { Ti: 200, Cu: 140, Pt: 70, U: 40, H: 220 }, max: 1 },
  printer: { n: 'Print hall', k: 'base', work: 170, cost: { Al: 140, Si: 110, Cu: 70, C: 50 }, max: 1 },
  bore: { n: 'Great bore', k: 'base', work: 170, cost: { Fe: 190, Ti: 90, Cu: 50, Pt: 12 }, max: 1 },
  skyworks: { n: 'Skyworks', k: 'base', work: 230, cost: { Al: 180, Ti: 130, Cu: 90, C: 80 }, max: 1 },
  forge: { n: 'World forge', k: 'base', work: 320, cost: { Fe: 250, Ti: 180, Cu: 140, Cr: 50, C: 140 }, max: 1 },
  beacon: { n: 'Beacon road', k: 'base', work: 170, cost: { Al: 140, Si: 90, Cu: 80 }, max: 1 },
  sail: { n: 'Sail yard', k: 'base', work: 170, cost: { Al: 180, C: 80, Ag: 12 }, max: 1 },
  port2: { n: 'Orbital port', k: 'base', work: 230, cost: { Fe: 180, Al: 160, Cu: 90, Cr: 20 }, max: 1 },
  comet: { n: 'Comet engine', k: 'base', work: 320, cost: { Ti: 220, H: 240, Pt: 60, U: 35, C: 120 }, max: 1 },
  hangar: { n: 'Strike hangar', k: 'base', work: 170, cost: { Fe: 160, Al: 120, Cu: 60 }, max: 1 },
  citadel: { n: 'Citadel', k: 'base', work: 230, cost: { Fe: 260, Ti: 130, Cr: 25 }, max: 1 },
  aegis: { n: 'Golden aegis', k: 'base', work: 320, cost: { Ti: 180, Ag: 60, Pt: 70, U: 40, Cu: 130 }, max: 1 },
  hands: { n: 'Robot workforce', k: 'base', work: 160, cost: { Fe: 140, Cu: 70, Si: 90 }, max: 1 },
  doors: { n: 'Arrivals hall', k: 'base', work: 160, cost: { Al: 130, Si: 100, H: 60 }, max: 1 },
  cradle: { n: 'The cradle', k: 'base', work: 160, cost: { Al: 100, C: 80, H: 80, Pt: 10 }, max: 1 },
  eden: { n: 'Moon forest', k: 'base', work: 320, cost: { Al: 200, Si: 200, C: 180, H: 240 }, max: 1 },
  mines: { n: 'The minefield', k: 'base', work: 260, cost: { Fe: 240, Ti: 120, Cu: 70, Pt: 20 }, max: 1 },
  starship: { n: 'The starship', k: 'base', work: 460, cost: { Ti: 260, Cu: 170, Pt: 70, Cr: 50, U: 50, C: 160 }, max: 1 },
  sky: { n: 'A sky for the Moon', k: 'base', work: 460, cost: { Al: 270, Si: 280, C: 160, Ag: 50, Pt: 50, H: 220 }, max: 1 },
  terra: { n: 'Terraformer', k: 'ship', work: 260, cost: { U: 60, Cr: 60, Ag: 60, Pt: 30, H: 100 }, max: 1, sp: 1 },
  ark: { n: 'Ark', k: 'ship', work: 110, cost: { Fe: 80, Ti: 60, C: 60 }, max: 1, people: 60, sp: 1 }
};
const JOBS = { mining: 'Mine', build: 'Workshop', lab: 'Lab', guard: 'Defence' };

const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let S; // the saved game, plain JSON
const fx = { on() {} }; // the page listens here to stop the clock and play sounds

const have = k => S.base[k] || 0;
const store = () => 300 + 100 * have('mine') + mod('store');
const rareSeen = e => Object.keys(S.known).some(w => mins(w)[e]) || (S.stock[e] > 0);
const noLife = w => w === 'venus' && have('cradle') ? '' : WORLDS[w].no; // why nobody can settle there
const mins = w => ({ ...WORLDS[w].min, ...(w === 'venus' && have('cradle') ? { Ti: 2, Cr: 1.2, C: 2 } : {}), ...(S.rare[w] || {}) });
const alive = () => Object.keys(S.col).filter(w => !S.col[w].free);
const gain = (e, v) => { S.stock[e] = clamp((S.stock[e] || 0) + v, 0, store()); };
const can = c => Object.entries(c).every(([e, v]) => (S.stock[e] || 0) >= v);
const pay = c => { for (const e in c) S.stock[e] -= c[e]; };
// Bulletins. stop: bring the clock to a halt so the player sees it.
function news(t, stop, k = '', pic) { S.news.unshift({ d: Math.floor(S.day), t, k }); S.news.length = Math.min(60, S.news.length); fx.on('news', { t, stop, k, pic }); }

function newGame(opts) {
  S = { v: 1, uid: 1, day: 1, stock: { Fe: 60, Al: 60, Ti: 40, Si: 60, H: 45, C: 0, Cu: 0, Pt: 0, Ag: 0, Cr: 0, U: 0 }, pop: 100, hull: 100, base: {}, arms: { gun: 0, fighter: 0, laser: 0, shield: 0 },
    alloc: { mining: 14, build: 6, lab: 10, guard: 0 }, sun: 0, topic: null, prog: {}, tech: {}, queue: [], ships: [], known: { moon: 1 }, rare: {}, col: {}, phase: {}, news: [], ev: null, seen: [], nextEv: 26,
    war: 0, raids: 0, nextRaid: 0, raid: null, mars: 'theirs', marsF: 26, marsAt: 0, last: 0, plague: 0, plagueSeen: 0, vacc: 0, founded: 0, terra: 0, green: 0, asked: 0, lost: 0, shot: 0, over: null };
  peopleStart(opts); treesStart();
  for (const o in ORBITS) S.phase[o] = rnd(Math.PI * 2);
  for (const e in RARE) { const w = pick(RARE[e]); S.rare[w] = { ...(S.rare[w] || {}), [e]: 1.6 }; }
  useCommander();
  news(`Year 2200. The asteroid hit Earth nine days ago. There are ${Math.round(S.pop)} of you on the Moon, and nobody else is answering. Start by choosing something to research.`, 1);
  return S;
}

// --- Power
const maxPower = () => Math.round((40 + ['solar2', 'solar3', 'solar4'].reduce((a, k) => a + (have(k) ? ITEMS[k].mw : 0), 0) + (S.perks.magnet ? 15 : 0) + (S.gift || 0) + (S.tech.cells ? 8 : 0) + (S.tech.helium ? 25 : 0) + 90 * have('fusion') + mod('power') - (S.cmd === 'brandt' ? 6 : 0)) * (1 - S.sun));
const lifePower = () => Math.ceil(S.pop * .08 * (S.law.cool ? .5 : 1) * (1 - mod('life')));
const usedPower = () => lifePower() + Object.values(S.alloc).reduce((a, b) => a + b, 0);
const sparePower = () => maxPower() - usedPower();
function setPower(k, v) { S.alloc[k] = clamp(v, 0, S.alloc[k] + Math.max(0, sparePower())); }
function trimPower() { let over = -sparePower(); for (const k of ['guard', 'build', 'lab', 'mining']) if (over > 0) { const c = Math.min(over, S.alloc[k]); S.alloc[k] -= c; over -= c; } }
const guardNeed = () => S.arms.gun + 4 * S.arms.laser;
const guardRatio = () => guardNeed() ? clamp(S.alloc.guard / guardNeed(), .35, 1) : 1;
const labRate = () => S.alloc.lab * .5 * (1 + .35 * have('lab') + (S.gLab || 0) + mod('lab')) * work('lab');
const mineRate = () => S.alloc.mining * .5 * (1 + .4 * have('mine') + (S.tech.robots ? .25 : 0) + mod('mine')) * work('mining');
const buildRate = () => S.alloc.build * .5 * ((S.tech.arm ? 1.3 : 1) + mod('build')) * work('build');
const popCap = () => 120 + 60 * have('dome') + 120 * have('garden') + (S.perks.tall ? 50 : 0) + (S.cmd === 'adeyo' ? 30 : 0) + mod('pop');

// --- Where things are
function pos(w, day = S.day) { const [r, p] = ORBITS[WORLDS[w].o], a = S.phase[WORLDS[w].o] + day / p * Math.PI * 2; return { x: Math.cos(a) * r, y: Math.sin(a) * r, r, a }; }
const dist = (a, b) => { const p = pos(a), q = pos(b); return Math.hypot(p.x - q.x, p.y - q.y); };
const trip = (t, a, b) => Math.max(1, Math.round((3 + 8 * Math.sqrt(dist(a, b))) / ITEMS[t].sp / speedUp()));
const fuel = (a, b) => have('driver') && a === 'moon' ? 0 : Math.round((2 + 2 * Math.sqrt(dist(a, b))) * (S.perks.cold ? .5 : 1) * (1 - mod('fuel')));

// --- Production
const count = k => have(k) + (S.arms[k] || 0) + S.ships.filter(s => s.t === k).length + S.queue.filter(q => q.k === k).length;
function itemBlock(k) {
  const i = ITEMS[k];
  const mx = maxOf(k); if (mx && count(k) >= mx) return mx > 1 ? `You have all ${mx}` : 'Built';
  if (shutOut(k)) return 'You chose another way';
  if (i.people && S.pop < i.people + 40) return `Needs ${i.people + 40} people on the Moon`;
  const cost = price(i.cost), m = Object.keys(cost).filter(e => (S.stock[e] || 0) < cost[e]); if (m.length) return `Short of ${m.map(e => EL[e].toLowerCase()).join(', ')}`;
  return S.queue.length >= 5 ? 'The workshop queue is full' : '';
}
function order(k) { if (!S.tech[k] || itemBlock(k)) return; pay(price(ITEMS[k].cost)); if (ITEMS[k].people) S.pop -= ITEMS[k].people; S.queue.push({ k, left: ITEMS[k].work }); }
function cancel(i) { const q = S.queue[i]; if (!q) return; const c = price(ITEMS[q.k].cost); for (const e in c) gain(e, c[e]); if (ITEMS[q.k].people) S.pop += ITEMS[q.k].people; S.queue.splice(i, 1); }
function finish(k) {
  const i = ITEMS[k];
  if (k === 'solar2' && !S.burnt) { S.burnt = 1; S.queue.unshift({ k, left: 18 }); news('The Mark II array ran for eleven seconds, then caught fire. Nobody was hurt. The engineers know what went wrong and are rebuilding it.', 1, 'bad'); return; }
  S.made = (S.made || 0) + 1;
  if (k === 'vaccine') S.vacc++;
  else if (i.k === 'base') S.base[k] = have(k) + 1;
  else if (i.k === 'arms') S.arms[k]++;
  else S.ships.push({ id: S.uid++, t: k, no: S.uid, at: 'moon', to: null, cargo: {}, run: null });
  news(`${i.n} finished.${i.k === 'ship' ? ' It is on the pad, waiting for orders.' : k === 'vaccine' ? ' The next ship to a sick colony will take it.' : TOPICS[k].last ? mastered(TOPICS[k].t) ? ` You have mastered ${TREES[TOPICS[k].t].n.toLowerCase()}.` : ` That is chapter ${chapters(TOPICS[k].t)} of 3 in ${TREES[TOPICS[k].t].n.toLowerCase()}.` : ''}`, 1, 'good', k); if (TOPICS[k].last) cheer(8); fx.on('built', k); dirty(); if (k === 'mines') marsEnd('sealed');
}

// --- Ships
const free = s => s.at && !s.to;
const sum = c => Object.values(c).reduce((a, b) => a + b, 0);
function sendBlock(s, w) {
  const W = WORLDS[w], c = S.col[w];
  if (!free(s) || s.at === w) return 'Not possible';
  if (s.at === 'moon' && S.stock.H < fuel('moon', w)) return `Needs ${fuel('moon', w)} hydrogen for fuel`;
  if (w === 'moon') return '';
  switch (s.t) {
    case 'probe': return w === 'mars' && S.mars === 'theirs' ? 'They would shoot it down' : w === 'mars' && S.mars === 'sealed' ? 'The road is full of mines' : S.known[w] ? 'Already explored' : '';
    case 'hopper': return w === 'belt' ? '' : 'Only works in the belt';
    case 'seed': return noLife(w) ? noLife(w) : c ? 'Already settled' : S.known[w] ? '' : 'Send a probe first';
    case 'skiff': case 'hauler': return c && !c.free ? '' : 'No colony there';
    case 'carrier': return w === 'mars' && S.mars === 'theirs' ? (s.wing || S.arms.fighter >= 6 ? '' : 'Needs at least 6 interceptors') : 'Only sails against Mars';
    case 'terra': return w === 'earth' ? '' : 'Made for Earth';
    case 'ark': return w !== 'earth' ? 'Bound for Earth' : S.green >= 1 ? '' : 'The air is not ready yet';
  }
}
function send(s, w, run) {
  if (sendBlock(s, w)) return false;
  if (s.at === 'moon') {
    S.stock.H -= fuel('moon', w); s.vacc = 0;
    if (S.col[w] && S.col[w].sick && S.vacc) { S.vacc--; s.vacc = 1; }
    if (s.t === 'carrier') { s.wing = Math.min(12, S.arms.fighter); S.arms.fighter -= s.wing; }
  }
  s.run = run ? w : s.run && w === 'moon' ? s.run : null; s.from = s.at; s.to = w; s.dep = S.day; s.arr = S.day + trip(s.t, s.at, w); s.wait = 0;
  if (!S.war && w !== 'earth' && s.t !== 'probe') { S.war = 1; S.nextRaid = S.day + (S.cmd === 'vey' ? 27 : 42); news('A message from Mars, the first in years: “Everything beyond the Moon belongs to us. Call your ship back, or we will come for all of you.” Rail guns and interceptors would be wise.', 1, 'bad'); }
  return true;
}
const holdOf = s => ITEMS[s.t].hold * ((S.perks.holds ? 1.5 : 1) + mod('hold'));
function load(s, w) {
  const c = S.col[w]; if (!c) return;
  let room = holdOf(s) - sum(s.cargo);
  // Take what the Moon is shortest of first.
  for (const e of Object.keys(c.stock).sort((a, b) => (S.stock[a] || 0) - (S.stock[b] || 0))) { const v = Math.floor(Math.min(room, c.stock[e], Math.max(0, store() - (S.stock[e] || 0)))); if (v > 0) { c.stock[e] -= v; s.cargo[e] = (s.cargo[e] || 0) + v; room -= v; } }
}
function land(s) {
  const w = s.to; s.at = w; s.to = null; S.flown = (S.flown || 0) + 1; const W = WORLDS[w];
  if (w === 'moon') {
    const got = Object.entries(s.cargo).filter(([, v]) => v >= 1); for (const [e, v] of got) gain(e, v); s.cargo = {}; if (got.length) S.runs = (S.runs || 0) + 1;
    if (got.length && !s.told) news(`${ITEMS[s.t].n} home with ${got.map(([e, v]) => `${Math.round(v)} ${EL[e].toLowerCase()}`).join(', ')}.`, !s.run, 'good');
    if (s.t === 'carrier' && s.wing) { S.arms.fighter += s.wing; s.wing = 0; }
    if (s.run) { s.told = 1; if (sendBlock(s, s.run)) s.wait = 1; else send(s, s.run, 1); }
    return;
  }
  if (s.t === 'probe') {
    S.ships = S.ships.filter(o => o !== s); S.known[w] = 1;
    const m = Object.keys(mins(w)), r = m.filter(e => RARE[e]);
    news(`Probe at ${W.n}: ${W.d}${m.length ? ` It found ${m.map(e => EL[e].toLowerCase()).join(', ')}.` : ''}${r.length ? ' That is a rare one.' : ''}${findSite(w)}`, 1, r.length ? 'good' : ''); return;
  }
  if (s.t === 'hopper') { s.dig = S.day + 4; return; }
  if (s.t === 'seed') {
    S.ships = S.ships.filter(o => o !== s);
    if (S.col[w]) { S.pop += 30; return; }
    S.col[w] = { pop: 30, stock: {}, since: S.day, sick: 0 }; S.founded++; cheer(6); news(`Thirty people have landed on ${W.n}. The colony is digging. It needs a cargo ship to bring its minerals home.`, 1, 'good'); fx.on('colony'); return;
  }
  if (s.t === 'carrier') { S.ev = { id: 'mars', ship: s.id }; fx.on('event'); return; }
  if (s.t === 'terra') { S.ships = S.ships.filter(o => o !== s); S.terra = S.day; news('The terraformer is in Earth’s sky. The first clean rain should fall within days.', 1, 'good'); fx.on('terra'); return; }
  if (s.t === 'ark') { S.over = { win: 1 }; fx.on('win'); return; }
  const c = S.col[w];
  if (c) {
    if (s.vacc) { s.vacc = 0; c.sick = 0; c.immune = 1; news(`The vaccine reached ${W.n} in time. The fever is over there.`, 1, 'good'); }
    if (c.free) { news(`${W.n} no longer answers to the Moon. They have kept your ${ITEMS[s.t].n.toLowerCase()}.`, 1, 'bad'); S.ships = S.ships.filter(o => o !== s); return; }
    load(s, w);
    if (s.run || s.once) { s.once = 0; send(s, 'moon'); }
  } else { s.run = null; news(`Nobody met the ${ITEMS[s.t].n.toLowerCase()} on ${W.n}. It is coming home.`, 1, 'bad'); send(s, 'moon'); }
}
function stepShips() {
  for (const s of [...S.ships]) {
    if (s.to && S.day >= s.arr) land(s);
    else if (s.to && s.t === 'probe' && s.risk === undefined) s.risk = pos(s.to).r > 3 && Math.random() < .22 ? S.day + (s.arr - s.dep) * .45 : 0;
    else if (s.to && s.t === 'probe' && s.risk && S.day > s.risk) { S.ships = S.ships.filter(o => o !== s); news(`The probe to ${WORLDS[s.to].n} went quiet in the asteroid belt. You will have to send another.`, 1, 'bad'); }
    if (s.dig && S.day >= s.dig) {
      s.dig = 0; let room = holdOf(s); const m = WORLDS.belt.min, k = {}; for (const e in m) k[e] = m[e] * rnd(.6, 1.4); const t = sum(k);
      for (const e in k) s.cargo[e] = Math.round(room * k[e] / t); S.known.belt = 1; send(s, 'moon');
    }
    if (s.wait && s.at === 'moon' && !sendBlock(s, s.run)) send(s, s.run, 1);
  }
}

// --- Raids. The page plays them out as a shooting scene; auto() settles one without it.
function raidSize() { const m = LEVELS[S.lv].raid * (S.cmd === 'vey' ? .75 : 1) * (1 - mod('raid')); return Math.max(2, Math.round((S.last === 1 ? Math.min(70, 20 + S.raids * 7) : Math.min(75, 3 + S.raids * 6.2)) * m)); }
function startRaid() { const n = S.nextN || raidSize(); S.nextN = 0; S.raids++; S.raid = { n, big: S.last === 1 ? 6 : Math.floor(S.raids / 3), at: 'moon' }; news(S.last === 1 ? 'Every ship the Martians have left is coming, led by an admiral with nothing to lose.' : `Martian raiders are closing in: ${n} ships.`, 1, 'bad'); fx.on('raid'); }
function auto() {
  const r = S.raid, q = guardRatio() * work('guard'), tot = r.n;
  if (r.at === 'mars') { const s = S.ships.find(o => o.id === r.ship), k = Math.round(s.wing * rnd(1.1, 1.9)); return endRaid(Math.min(tot, k), tot - k <= 0 ? 0 : 1); }
  const k = Math.round((2 + S.arms.gun * .8 * q * (S.tech.plasma ? 1.4 : 1) + S.arms.fighter * (have('hangar') ? .9 : .5) + S.arms.laser * 2.2 * q) * rnd(.75, 1.15) * (S.tech.radar ? 1.1 : 1)); endRaid(Math.min(tot, k), Math.max(0, tot - k));
}
// killed: raiders shot down. through: raiders that dropped their bombs, or on Mars, whether the attack failed.
function endRaid(killed, through) {
  const r = S.raid; S.raid = null; S.shot += killed;
  const held = r.at !== 'mars' && wallOf() ? Math.min(wallOf(), through) : 0; through -= held;
  if (r.at === 'mars') {
    const s = S.ships.find(o => o.id === r.ship), lost = Math.min(s.wing, Math.round((through ? .8 : .45) * s.wing)); s.wing -= lost; S.marsF = Math.max(0, r.n - killed); s.at = 'mars';
    if (!through || S.marsF <= 0) {
      S.col.mars = { pop: 40, stock: {}, since: S.day, sick: 0, immune: 1 };
      news('Mars has surrendered. In a sealed vault you find what they never told anyone: working notes on how to clear a planet’s sky. Part of their fleet escaped, and it will be back.', 1, 'good', 'carrier'); marsEnd('ours');
    } else news(`The attack failed. ${lost} interceptors were lost and ${S.marsF} Martian ships are left. They rebuild slowly, so do not wait too long.`, 1, 'bad');
    s.at = 'mars'; s.to = null; send(s, 'moon'); return;
  }
  if (S.arms.fighter) { const l = Math.min(S.arms.fighter, Math.round(r.n * rnd(.04, .14))); S.arms.fighter -= l; r.fl = l; }
  const sc = Math.round(killed * 2.5 * ((S.perks.wreck ? 3 : 1) + mod('wreck'))); gain('Ti', sc); gain('Fe', sc);
  if (through > 0) {
    const real = through; if (S.perks.doors) through /= 2; through *= 1 - mod('soft'); cheer(-2 * through - 2);
    const c = Math.random() < .12 + real * .06 ? pick(S.crew.filter(o => !o.away)) : null, sad = c ? ' ' + harm(c, 'Killed in a raid') : '';
    const dead = Math.min(S.pop, Math.round(through * rnd(1, 2.4) * (S.tech.clinic ? .67 : 1))); S.pop -= dead; S.lost += dead; S.hull = Math.max(0, S.hull - through * 5); S.sun = Math.min(.5, S.sun + through * (have('ring') ? .06 : .025)); trimPower();
    for (const e in S.stock) S.stock[e] *= 1 - Math.min(.35, through * .02);
    news(`Raid over. ${killed} shot down and ${real} got through. ${dead} people died, and the solar arrays are damaged.${sad}`, 1, 'bad');
    if (S.hull <= 0 || S.pop < 10) { S.over = { win: 0, why: 'The domes could not take any more. The last lights on the Moon went out.' }; fx.on('lose'); }
  } else S.clean = (S.clean || 0) + 1, cheer(5), S.tech.envoy && !won() && (S.trust += 10), news(`Raid beaten off with no losses.${held ? ` The shield stopped ${held}.` : ''} The wreckage gave you ${sc} titanium and iron.`, 1, 'good');
  if (S.last === 1) { S.last = 2; news('The admiral is dead, and the war with Mars is over.', 1, 'good'); }
  else S.nextRaid = S.day + Math.max(26, 46 - S.raids * 2.5) * (S.law.radio ? .9 : 1) * (1 + mod('delay')) + rnd(8);
}

// --- One tick of the clock
function tick() {
  if (S.over || S.ev || S.raid) return;
  if (S.evq.length) { S.ev = S.evq.shift(); fx.on('event'); return; }
  const d = TICK; S.day += d; dirty();
  trimPower();
  const w = WORLDS.moon.min, tw = sum(w); for (const e in w) gain(e, mineRate() * w[e] / tw * d); S.dug = (S.dug || 0) + mineRate() * d;
  nextTopic();
  if (S.topic) { const k = S.topic; S.prog[k] = (S.prog[k] || 0) + labRate() * d; if (S.prog[k] >= costOf(k)) { learnTopic(k); S.topic = null; nextTopic(); news(`Research finished: ${TOPICS[k].n.toLowerCase()}.${ITEMS[k] ? ' The workshop can build it now.' : ` ${TOPICS[k].d}`}${S.topic ? ` Next: ${TOPICS[S.topic].n.toLowerCase()}.` : ''}`, 1, 'good', k); fx.on('tech', k); if (era() > (S.era || 0)) { S.era = era(); cheer(6); news(`Your base has grown. People no longer call it an ${S.era === 1 ? 'outpost' : 'accident'}. It is a ${ERAS[S.era].toLowerCase()} now.`, 1, 'good'); } } }
  for (const q of S.queue.slice(0, have('foundry') ? 2 : 1)) { q.left -= buildRate() * d; if (q.left <= 0) { S.queue = S.queue.filter(o => o !== q); finish(q.k); } }
  const cap = popCap(); if (S.pop < cap) S.pop = Math.min(cap, S.pop + S.pop * .004 * d * (S.perks.tall ? 2 : 1) * ((S.tech.hydro ? 1.6 : 1) + mod('grow')) * (S.law.study ? .5 : 1)); 
  S.sun = Math.max(0, S.sun - (S.tech.cells ? .018 : .006) * d); if (S.hull < 100 && S.stock.Fe > 5) { S.hull = Math.min(100, S.hull + .6 * d); S.stock.Fe -= .15 * d; }
  for (const k of alive()) {
    const c = S.col[k], m = mins(k), t = sum(m);
    if (c.sick) { c.pop -= .7 * d; if (c.pop < 5) { delete S.col[k]; S.lost += 30; news(`${WORLDS[k].n} has gone silent. The fever took the whole colony.`, 1, 'bad'); continue; } }
    else { c.pop = Math.min(90, c.pop + c.pop * .003 * d); for (const e in m) c.stock[e] = Math.min(250, (c.stock[e] || 0) + c.pop / 30 * 2.4 * (S.perks.veins ? 1.4 : 1) * ((S.tech.gene ? 1.25 : 1) + mod('colony')) * m[e] / t * d); }
  }
  stepShips();
  if (S.war && !won() && S.marsF < 26) S.marsF = Math.min(26, S.marsF + .05 * d);
  stepPlague(d); stepEarth(d); stepPeople(d); stepStory(d);
  if (S.over || S.ev) return;
  if (S.war && S.last !== 2 && S.day >= S.nextRaid) return startRaid();
  if (S.day >= S.nextEv) { S.nextEv = S.day + rnd(24, 40); const l = Object.keys(EVENTS).filter(k => !EVENTS[k].hide && !S.seen.includes(k) && (!EVENTS[k].when || EVENTS[k].when())); if (l.length) { const id = pick(l); S.seen.push(id); S.ev = { id }; fx.on('event'); } }
}
function stepPlague(d) {
  const a = alive().filter(k => k !== 'mars'), sick = a.filter(k => S.col[k].sick);
  if (!S.plagueSeen && a.length >= 2 && S.day > 200) { const k = pick(a); S.col[k].sick = 1; S.plagueSeen = 1; S.plague = S.day + 30; news(`A fever has broken out on ${WORLDS[k].n}. Work there has stopped. The lab thinks it can make a vaccine.`, 1, 'bad'); }
  else if (sick.length && S.day > S.plague) { S.plague = S.day + 30; const t = a.filter(k => !S.col[k].sick && !S.col[k].immune); if (t.length) { const k = pick(t); S.col[k].sick = 1; news(`The fever has spread to ${WORLDS[k].n}.`, 1, 'bad'); } }
}
function stepEarth(d) {
  if (!S.terra) return;
  const was = S.green; S.green = clamp((S.day - S.terra) / (70 / (1 + (S.sown || 0) + .33 * have('garden') + mod('earth'))), 0, 1);
  if (S.green > .2 && !S.asked && alive().length) { S.asked = 1; S.ev = { id: 'free' }; fx.on('event'); }
  if (was < .5 && S.green >= .5) news('There is blue on Earth again. Seeds that slept in the ash have started to grow.', 1, 'good');
  if (was < 1 && S.green >= 1) news('The air on Earth is safe to breathe. Build an ark and take your people home.', 1, 'good');
}

const low1 = s => s[0].toLowerCase() + s.slice(1);
// What to do next, in one line.
function goal() {
  const t = S.tech, sh = k => S.ships.filter(s => s.t === k), idle = S.ships.find(s => s.at === 'moon' && !s.to && !s.run && !(s.t === 'carrier' && won()) && !(s.t === 'ark' && S.green < 1));
  if (!S.topic && Object.keys(TOPICS).some(canStudy)) { const f = S.plan.flatMap(k => TOPICS[k].req || []).find(r => r.startsWith('any:') && !taken(r.slice(4)) && forkOf(r.slice(4)).some(canStudy)); return [f ? `Your plan is waiting for a choice: ${low1(FORKS[f.slice(4)])}.` : 'The lab is idle. Choose a technology to work on.', 'lab']; }
  if (alive().some(k => S.col[k].sick) && !t.vaccine && S.topic !== 'vaccine') return ['A colony is sick. Research the vaccine.', 'lab'];
  if (idle && !(idle.t === 'carrier' && S.arms.fighter < 6)) return [`Your ${ITEMS[idle.t].n.toLowerCase()} is waiting for orders.`, 'fleet'];
  const act = inTree('story').find(k => TOPICS[k].act && !topicBlock(k)); if (act) return [TOPICS[act].end ? `Everything is ready: ${TOPICS[act].n.toLowerCase()}.` : `Time to decide: ${low1(FORKS[TOPICS[act].fork])}.`, 'story'];
  for (const k of ['starship', 'sky', 'mines']) if (t[k] && !count(k)) return [`Gather the minerals and build ${ITEMS[k].n.replace(/^The/, 'the').replace(/^A /, 'a ')}.`, 'build'];
  const way = { conquer: 'carrier', peace: 'envoy', sealoff: 'mines', heal: 'terra', stars: 'starship', stay: 'sky' }, aim = [S.pick.end, won() ? 0 : S.pick.mars].map(k => way[k]).find(k => k && !t[k] && S.topic !== k && !S.plan.includes(k)); if (aim) return [`Plan the research for ${TOPICS[aim].n.replace(/^(The|A) /, m => m.toLowerCase()).replace(/^[A-Z]/, m => m.toLowerCase())}.`, 'story'];
  if (points() >= 4) return [`You have ${points()} command points to spend.`, 'command'];
  if (S.green >= 1) return [t.ark ? 'Build the ark.' : 'Research the ark.', t.ark ? 'build' : 'lab'];
  const lazy = S.crew.find(c => !c.post && fit(c)); if (lazy && Object.keys(POSTS).some(j => !S.crew.some(c => c.post === j))) return [`${lazy.name} has no post. Give them one.`, 'people'];
  const odd = Object.keys(S.sites)[0]; if (odd && S.crew.some(fit) && !S.trips.length) return [`Send an officer to ${SITES[S.sites[odd]].n} on ${WORLDS[odd].n}.`, 'people'];
  if (S.terra) return ['Earth is changing. Get ready for the ark.', 'build'];
  if (t.terra && !count('terra')) return ['Gather silver, chromium and uranium, then build the terraformer.', 'build'];
  if (t.probe && !count('probe') && Object.keys(S.known).length < 5) return ['Build probes and look for worlds to settle.', 'build'];
  if (t.hopper && !count('hopper')) return ['Build a rock hopper to fetch copper and carbon.', 'build'];
  if (t.seed && alive().length < 3 && !count('seed')) return ['Build a seedship and found a colony.', 'build'];
  const left = alive().find(k => sum(S.col[k].stock) > 120 && !S.ships.some(s => s.run === k || s.to === k || s.at === k)); if (left && count('skiff') + count('hauler')) return [`Nobody is collecting the minerals on ${WORLDS[left].n}.`, 'fleet'];
  if (S.founded && !count('skiff') && !count('hauler')) return [t.skiff ? 'Build a cargo ship for your colony.' : 'Research the skiff, to bring minerals home.', t.skiff ? 'build' : 'lab'];
  if (t.envoy && !won() && can(GIFT)) return ['Send Mars a gift, and win their trust.', 'story'];
  if (t.carrier && !won()) return [count('carrier') ? 'Build interceptors, then send the carrier to Mars.' : 'Build a carrier and end the raids.', 'build'];
  if (!S.queue.length) return ['The workshop is idle.', 'build'];
  return ['All stations busy. Let the days run.', 'home'];
}
