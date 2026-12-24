// Regolith: the people. Officers, morale, decrees, requests, breakthroughs, away trips, mysteries and commanders.
const OFFICERS = ['Ama Sefton', 'Ivo Lindqvist', 'Rosa Teague', 'Kenji Marlow', 'Noor Vasquez', 'Tobias Akande', 'Lena Oyelaran', 'Marek Dunn', 'Priya Castell', 'Hugo Banerjee', 'Saoirse Kim', 'Dario Whitlock', 'Yara Fenn', 'Emil Osei', 'Greta Haruki'];
const POSTS = { mining: 'Miner', build: 'Engineer', lab: 'Scientist', guard: 'Gunner' };
const RANK = ['Cadet', 'Lieutenant', 'Captain', 'Major', 'Colonel', 'Commodore', 'Legend'], RANKXP = [0, 30, 85, 160, 250, 355, 480];
const TRAITS = {
  tireless: { n: 'Tireless', d: 'Adds another 15% at their post' }, teacher: { n: 'Teacher', d: 'Every other officer learns 50% faster' }, cheer: { n: 'Good company', d: 'Lifts morale by 5' },
  lucky: { n: 'Lucky', d: '15% better odds on away trips' }, tough: { n: 'Tough', d: 'Cannot be killed, only hurt' }, scrounge: { n: 'Scrounger', d: 'Comes back from every trip with extra minerals' }, swift: { n: 'Swift', d: 'Away trips take half as long' }
};
// Breakthroughs. Every third request you finish lets you choose one of three. Each game shows a different mix.
const PERKS = {
  night: { n: 'Night shift', d: 'The workshop works 40% faster.' }, notes: { n: 'Open notebooks', d: 'The lab works 35% faster.' }, seam: { n: 'The rich seam', d: 'The mine brings up 35% more.' },
  tall: { n: 'Tall domes', d: 'Room for 50 more people, and the base grows twice as fast.' }, light: { n: 'Lighter hulls', d: 'Every ship is 25% faster.' }, holds: { n: 'Bigger holds', d: 'Cargo ships carry 50% more.' },
  cold: { n: 'Cold engines', d: 'Flights use half the hydrogen.' }, magnet: { n: 'Forgotten reactor', d: '+15 power, for good.' }, wreck: { n: 'Salvage crews', d: 'Wrecked raiders give three times the metal.' },
  crews: { n: 'Drilled gun crews', d: 'Your defences fire 40% faster.' }, twin: { n: 'Twin barrels', d: 'Your own shots hit twice as hard, and your guns run cooler.' }, doors: { n: 'Blast doors', d: 'Raiders who get through do half the harm.' },
  veins: { n: 'Deep veins', d: 'Every colony digs 40% more.' }, bread: { n: 'Real bread', d: 'Morale settles 10 points higher.' }, word: { n: 'A good name', d: 'Requests pay 50% more.' }, spare: { n: 'Spare parts', d: 'Everything you build costs 20% less.' }
};
// Decrees. Two ladders. Each step goes a little further than the one before, and none can be taken back.
const DECREES = {
  long: { l: 0, n: 'Long shifts', d: 'Mine and workshop work 20% faster', cost: 'Morale settles 6 lower' }, cool: { l: 0, n: 'Cold corridors', d: 'Air and heat take half the power', cost: 'Morale settles 6 lower' },
  study: { l: 0, n: 'Everyone studies', d: 'The lab works 25% faster', cost: 'The base grows at half speed' }, order: { l: 0, n: 'One voice', d: 'Morale can never fall below 30', cost: 'It can never rise above 60 either' },
  meals: { l: 1, n: 'Shared meals', d: 'Morale settles 6 higher', cost: 'Uses a little hydrogen every day' }, rest: { l: 1, n: 'A day of rest', d: 'Morale settles 8 higher', cost: 'All work is 6% slower' },
  radio: { l: 1, n: 'Open radio', d: 'Requests come more often, and strangers find you', cost: 'So do the Martians: raids come 10% sooner' }, council: { l: 1, n: 'An elected council', d: 'Morale settles 10 higher, and requests pay 25% more', cost: 'You can sign no more decrees of command' }
};
const LADDER = ['Command', 'Community'];
const COMMANDERS = {
  quist: { n: 'Ada Quist', r: 'engineer', d: 'The workshop is 15% faster.', need: 0, hue: '#d8743c' },
  rowe: { n: 'Sam Rowe', r: 'pilot', d: 'Starts with the scout probe, and ships are 15% faster.', need: 0, hue: '#2f7f94' },
  adeyo: { n: 'Dr Ife Adeyo', r: 'doctor', d: 'Starts with 30 more people and higher morale. Officers heal twice as fast.', need: 5, hue: '#4f8f5a' },
  brandt: { n: 'Old Brandt', r: 'miner', d: 'Starts with twice the minerals and a deeper mine, but 6 less power.', need: 10, hue: '#8a3f22' },
  vey: { n: 'Vey', r: 'Martian exile', d: 'Knows how Mars fights: raids are 25% smaller. But they start 15 days sooner, and people take time to trust Vey.', need: 16, hue: '#6d5a7a' }
};
const LEVELS = [{ n: 'Calm', d: 'Smaller raids', raid: .7, medal: 1 }, { n: 'Standard', d: 'As intended', raid: 1, medal: 1.5 }, { n: 'Harsh', d: 'Bigger raids, lower morale', raid: 1.55, medal: 2.5 }];

// --- Setting up, and bringing older saves up to date
function peopleStart(o = {}) {
  S.cmd = o.cmd || 'quist'; S.lv = o.lv === undefined ? 1 : o.lv; S.hope = 60; S.crew = []; S.fallen = []; S.perks = {}; S.law = {}; S.lawDay = 14; S.req = []; S.nextReq = 3; S.done = 0; S.owed = 0; S.evq = []; S.plan = []; S.era = 0; S.sites = {}; S.trips = []; S.low = 0;
  S.myst = { id: pick(Object.keys(MYST)), ch: 0, next: S.day + rnd(34, 48), kind: 0, log: [] };
  const jobs = Object.keys(POSTS).sort(() => Math.random() - .5); for (const j of ['lab', jobs.find(k => k !== 'lab'), jobs.filter(k => k !== 'lab')[1]]) { const c = recruit(j); c.post = j; }
}
function useCommander() {
  if (S.cmd === 'rowe') S.tech.probe = 1;
  if (S.cmd === 'adeyo') { S.pop += 30; S.hope = 72; S.base.dome = 0; }
  if (S.cmd === 'brandt') { for (const e in S.stock) S.stock[e] *= 2; S.base.mine = 1; }
  if (S.cmd === 'vey') S.hope = 48;
  trimPower();
}
function mend() {
  S.plan = S.plan || []; if (S.arms.shield === undefined) S.arms.shield = 0; if (!S.crew) { peopleStart(); S.lawDay = S.day; S.nextReq = S.day + 2; } if (S.ev && !EVENTS[S.ev.id]) S.ev = null;
  if (!S.pick) { // saves from before the deeper trees: keep what was known, and give credit for what was done
    treesStart(); S.dug = Math.round(S.day * 8); S.flown = (S.runs || 0) * 2 + S.founded + Object.keys(S.known).length;
    for (const f in FORKS) { const k = forkOf(f).find(o => S.tech[o]); if (k) S.pick[f] = k; }
    if (S.mars === 'ours' || S.tech.carrier || S.ships.some(s => s.t === 'carrier')) { S.tech.conquer = 1; S.pick.mars = 'conquer'; } if (S.tech.terra || S.terra) { S.tech.heal = 1; S.pick.end = 'heal'; }
    S.extra = 0; for (const t in TRACKS) for (let i = 0; i < reached(t); i++) { const s = TRACKS[t].steps[i]; S.prac[t].push(Array.isArray(s) ? -1 : 0); if (Array.isArray(s)) S.evq.push({ id: 'skill', t, i }); }
    for (const k of inTree('story')) if (TOPICS[k].auto && !shutOut(k) && TOPICS[k].auto()) S.tech[k] = 1;
    S.plan = S.plan.filter(k => TOPICS[k] && !shutOut(k)); S.era = era();
  }
  if (S.era === undefined) S.era = era(); dirty();
}
function recruit(job, xp = 0) {
  if (S.crew.length >= 6 + (S.cmdt ? mod('crew') : 0)) return null; const used = S.crew.map(c => c.name).concat(S.fallen.map(f => f.name));
  const c = { id: S.uid++, name: pick(OFFICERS.filter(n => !used.includes(n)).concat(used.length >= OFFICERS.length ? OFFICERS : [])), job: job || pick(Object.keys(POSTS)), xp, rk: 0, tr: [], post: null, hurt: 0, away: 0, look: Math.floor(rnd(1e6)) };
  S.crew.push(c); return c;
}
const fname = c => c.name.split(' ')[0], fit = c => !c.away && !c.hurt;
const at = j => S.crew.find(c => c.post === j && fit(c));
const officerBonus = j => { const c = at(j); return c ? (.1 + .06 * Math.min(3, c.rk) + .02 * Math.max(0, c.rk - 3)) * (c.job === j ? 1.6 : 1) + (c.tr.includes('tireless') ? .15 : 0) : 0; };
function assign(c, j) { const o = S.crew.find(k => k.post === j); if (o && o !== c) o.post = c.post; c.post = c.post === j ? null : j; }

// --- How fast work goes, all told
function work(j) {
  const p = S.perks, l = S.law, hope = .76 + .004 * S.hope;
  let m = 1 + (j === 'guard' ? mod('guard') : 0) + officerBonus(j) + ({ mining: p.seam, build: p.night, lab: p.notes, guard: p.crews }[j] ? { mining: .35, build: .4, lab: .35, guard: .4 }[j] : 0);
  if (l.long && (j === 'mining' || j === 'build')) m += .2; if (l.study && j === 'lab') m += .25; if (l.rest) m -= .06; if (S.cmd === 'quist' && j === 'build') m += .15;
  return m * (j === 'guard' ? 1 : hope);
}
const speedUp = () => 1 + (S.tech.ion ? .25 : 0) + .3 * have('driver') + (S.perks.light ? .25 : 0) + (S.cmd === 'rowe' ? .15 : 0) + mod('speed');
const price = c => { const m = (S.perks.spare ? .8 : 1) * (S.tech.smelter ? .9 : 1) * (have('foundry') ? .85 : 1) * (1 - mod('price')); return m < 1 ? Object.fromEntries(Object.entries(c).map(([e, v]) => [e, Math.ceil(v * m)])) : c; };

// --- Morale
const cheer = v => { S.hope = clamp(S.hope + v, S.law.order ? 30 : 0, S.law.order ? 60 : 100); };
function hopeAim() {
  const l = S.law, crowd = S.pop > popCap() ? 8 : 0;
  return 48 + (l.meals ? 6 : 0) + (l.rest ? 8 : 0) + (l.council ? 10 : 0) - (l.long ? 6 : 0) - (l.cool ? 6 : 0) + (S.perks.bread ? 10 : 0) + (S.tech.hydro ? 3 : 0) + 8 * have('garden') + mod('hope') + 5 * S.crew.filter(c => c.tr.includes('cheer')).length + (S.cmd === 'adeyo' ? 6 : 0) - (S.lv === 2 ? 6 : 0) - crowd - Math.min(14, Math.max(0, S.pop - 150) / 25) + S.green * 20 + Math.min(6, 1.5 * S.founded) - (S.war && S.last !== 2 ? 4 : 0);
}
const hopeWord = () => S.hope > 80 ? 'Hopeful' : S.hope > 60 ? 'Steady' : S.hope > 40 ? 'Uneasy' : S.hope > 20 ? 'Bitter' : 'Close to revolt';
function sign(k) { if (lawBlock(k)) return; S.law[k] = 1; S.lawDay = S.day + 28; cheer(DECREES[k].l ? 6 : -6); news(`You signed a decree: ${DECREES[k].n.toLowerCase()}.`); }
function lawBlock(k) {
  if (S.law[k]) return 'Signed'; const d = DECREES[k], mates = Object.keys(DECREES).filter(o => DECREES[o].l === d.l), i = mates.indexOf(k);
  if (!d.l && S.law.council) return 'The council forbids it'; if (i && !S.law[mates[i - 1]]) return `After ${DECREES[mates[i - 1]].n.toLowerCase()}`;
  return S.day < S.lawDay ? `In ${Math.ceil(S.lawDay - S.day)} days` : '';
}

// --- Requests: short goals with a reward. Three of them earn a breakthrough.
const REQS = {
  stock: { make: () => { const e = pick(['Fe', 'Al', 'Ti', 'Si', 'H'].concat(S.known.belt ? ['Cu', 'C'] : [])), n = Math.ceil((S.stock[e] + rnd(35, 70)) / 10) * 10; return n < store() ? { e, n } : null; }, t: r => `Stock up to ${r.n} ${EL[r.e].toLowerCase()}`, now: r => [S.stock[r.e], r.n] },
  study: { make: () => ({ n: techs() + 2 }), t: () => 'Finish two pieces of research', now: r => [2 - (r.n - techs()), 2] },
  build: { when: () => Object.keys(S.tech).some(k => ITEMS[k]), make: () => ({ n: 3, from: S.made || 0 }), t: () => 'Build three things in the workshop', now: r => [(S.made || 0) - r.from, r.n] },
  look: { when: () => S.tech.probe && Object.keys(S.known).length < 14, make: () => ({ n: Object.keys(S.known).length + 1 }), t: () => 'Explore a new world', now: r => [Object.keys(S.known).length - r.n + 1, 1] },
  trip: { when: () => Object.keys(S.sites).length || S.trips.length, make: () => ({ from: S.tripped || 0 }), t: () => 'Send an officer to a strange site', now: r => [(S.tripped || 0) - r.from, 1] },
  guns: { when: () => S.tech.gun && S.arms.gun < 7, make: () => ({ n: S.arms.gun + 2 }), t: r => `Have ${r.n} rail guns on the rim`, now: r => [S.arms.gun, r.n] },
  clean: { when: () => S.war && S.last !== 2, make: () => ({ from: S.clean || 0 }), t: () => 'Beat a raid with nobody getting through', now: r => [(S.clean || 0) - r.from, 1], days: 75 },
  haul: { when: () => S.tech.hopper, make: () => ({ n: 2, from: S.runs || 0 }), t: () => 'Bring two cargoes home', now: r => [(S.runs || 0) - r.from, r.n], days: 60 },
  colony: { when: () => S.tech.seed && S.founded < 5, make: () => ({ n: S.founded + 1 }), t: () => 'Found a new colony', now: r => [S.founded - r.n + 1, 1], days: 90 },
  mood: { when: () => S.hope < 55, make: () => ({ n: Math.round(S.hope) + 8 }), t: r => `Lift morale to ${r.n}`, now: r => [S.hope, r.n] },
  folk: { make: () => { const n = Math.round(S.pop) + 12; return n <= popCap() ? { n } : null; }, t: r => `Grow the base to ${r.n} people`, now: r => [S.pop, r.n], days: 70 }
};
function newRequest() {
  const l = Object.keys(REQS).filter(k => !S.req.some(r => r.k === k) && k !== S.lastReq && (!REQS[k].when || REQS[k].when())).sort(() => Math.random() - .5);
  for (const k of l) { const m = REQS[k].make(); if (!m) continue; const pay = pick(['mix', 'mix', 'lab', 'metal']); S.req.push({ ...m, k, pay, end: S.day + (REQS[k].days || 45) }); S.lastReq = k; return; }
}
const payMul = () => 1 + (S.perks.word ? .5 : 0) + (S.law.council ? .25 : 0) + mod('pay');
const payText = r => { const m = payMul(); return { mix: `${Math.round(20 * m)} each of copper and carbon`, lab: `${Math.round(45 * m)} research`, metal: `${Math.round(40 * m)} each of titanium and aluminium` }[r.pay]; };
function stepRequests() {
  for (const r of [...S.req]) { const [a, b] = REQS[r.k].now(r);
    if (a >= b) { S.req = S.req.filter(o => o !== r); const m = payMul(); if (r.pay === 'mix') { gain('Cu', 20 * m); gain('C', 20 * m); } else if (r.pay === 'metal') { gain('Ti', 40 * m); gain('Al', 40 * m); } else S.bank = (S.bank || 0) + 45 * m; S.done++; cheer(3); const txt = REQS[r.k].t(r), left = 3 - S.done % 3; news(`Done: ${txt.toLowerCase()}. You get ${payText(r)} and a command point.${left < 3 ? ` ${left} more for a breakthrough.` : ''}`, 1, 'good'); fx.on('built'); if (left === 3) offerPerk(); }
    else if (S.day > r.end) { S.req = S.req.filter(o => o !== r); cheer(-4); news(`Too late: ${REQS[r.k].t(r).toLowerCase()}. People are disappointed.`); } }
  if (S.req.length < 2 && S.day >= S.nextReq) { newRequest(); S.nextReq = S.day + (S.law.radio ? 5 : 10); }
  if (S.bank && S.topic) { S.prog[S.topic] = (S.prog[S.topic] || 0) + S.bank; S.bank = 0; }
}
function offerPerk() { const l = Object.keys(PERKS).filter(k => !S.perks[k]).sort(() => Math.random() - .5).slice(0, 3); if (l.length) S.evq.push({ id: 'perk', o: l }); }

// --- Officers: learning, promotion, injury
function stepCrew(d) {
  const teach = S.crew.some(c => c.tr.includes('teacher'));
  for (const c of S.crew) {
    if (c.hurt) { c.hurt = Math.max(0, c.hurt - d * (S.cmd === 'adeyo' ? 2 : 1) * ((S.tech.clinic ? 2 : 1) + mod('heal'))); if (!c.hurt) news(`${c.name} is back on their feet.`); }
    if (c.post && fit(c)) learn(c, d * ((teach && !c.tr.includes('teacher') ? 1.5 : 1) + mod('learn')) * .7);
  }
}
function learn(c, v) { c.xp += v; if (c.rk < 6 && c.xp >= RANKXP[c.rk + 1]) { c.rk++; if (c.rk > 3) return news(`${c.name} is now a ${RANK[c.rk].toLowerCase()}, with a skill point to spend.`, 1, 'good'); const o = Object.keys(TRAITS).filter(k => !c.tr.includes(k)).sort(() => Math.random() - .5).slice(0, 2); S.evq.push({ id: 'promo', who: c.id, o }); } }
function harm(c, why, deadly) {
  if (!c) return ''; if ((c.hurt || deadly) && !c.tr.includes('tough')) { S.crew = S.crew.filter(o => o !== c); S.fallen.push({ name: c.name, rk: c.rk, day: Math.floor(S.day), why }); S.lost++; cheer(-12); fx.on('lose'); return `${c.name} was killed.`; }
  c.hurt = 22; return `${c.name} was badly hurt and needs three weeks to recover.`;
}

// --- Away trips to strange sites
const SITES = {
  wreck: { n: 'a silent ship', job: 'build', x: 'A cargo ship from before the impact, half buried. Its hold is sealed and something inside is still drawing power.', a: 'Restart its power', ay: 'The hold opens like a flower: copper, platinum, and a crate of tools.', go: () => { gain('Cu', 50); gain('Pt', 12); }, an: 'The old reactor flares.', b: 'Cut it up from outside', by: 'Slow, safe and dull. You bring back the hull plates.', bg: () => { gain('Fe', 50); gain('Ti', 30); } },
  cave: { n: 'a warm cave', job: 'mining', x: 'Every rock here is colder than ice, except in one cave, where the walls are warm to the touch.', a: 'Follow the warmth down', ay: 'A pocket of raw metal, still cooling after four billion years.', go: () => { gain('Pt', 20); gain('Cr', 15); }, an: 'The floor gives way.', b: 'Take samples at the mouth', by: 'The lab will be busy with these for days.', bg: () => { S.bank = (S.bank || 0) + 50; } },
  hut: { n: 'a hut with a light on', job: 'guard', x: 'A single hut, with a lamp in the window. Nobody has lived out here since the war. Someone lives out here.', a: 'Knock', ay: '', go: () => { const c = recruit(null, 36); if (c) c.rk = 1; else S.pop += 12; return c ? `The door opens. ${c.name} has been alone for six years, and is packed before you finish asking.` : 'Twelve people have been hiding here. They all come home with you.'; }, an: 'The answer is a warning shot, a little too low.', b: 'Leave a food parcel and go', by: 'By morning the parcel is gone. In its place is a hand-drawn map, and a platinum ring.', bg: () => { gain('Pt', 8); cheer(4); } },
  relay: { n: 'a Martian listening post', job: 'lab', x: 'A black dish, pointed straight at the Moon. The Martians have been listening from here for years.', a: 'Feed it nonsense', ay: 'You tell Mars the fleet is somewhere else. The next raid will waste weeks looking.', go: () => { S.nextRaid += 25; }, an: 'It has a guard.', b: 'Smash the dish', by: 'It takes eleven seconds and feels wonderful.', bg: () => { S.nextRaid += 8; cheer(3); } },
  garden: { n: 'a garden under glass', job: 'lab', x: 'A cracked dome, and inside it, somehow, tomatoes. A machine has been watering them for thirty years.', a: 'Bring the machine home', ay: 'It rolls into your greenhouse and gets to work, without being asked.', go: () => { S.base.dome = have('dome') + 1; cheer(8); }, an: 'It defends the tomatoes.', b: 'Pick the tomatoes', by: 'One each. Nobody speaks for a while.', bg: () => cheer(9) },
  vault: { n: 'a vault with no door', job: 'build', x: 'A perfect steel cube, ten metres on each side. No door and no markings. When you tap on it, it taps back.', a: 'Tap back', ay: 'It unfolds. There is one thing inside, and it changes what you thought you could build.', go: () => { offerPerk(); }, an: 'It dislikes your rhythm.', b: 'Drag it home for scrap', by: 'Very good steel. It never taps again.', bg: () => { gain('Fe', 80); gain('Cr', 8); cheer(-3); } }
};
function findSite(w) { if (S.sites[w] || Math.random() > .62) return ''; const used = Object.values(S.sites).concat(S.usedSites || []), l = Object.keys(SITES).filter(k => !used.includes(k) && (k !== 'relay' || S.war)); if (!l.length) return ''; const k = pick(l); S.sites[w] = k; return ` It also saw something it cannot explain: ${SITES[k].n}. You could send an officer to look.`; }
const tripDays = (c, w) => Math.max(2, Math.round(trip('skiff', 'moon', w) * (c.tr.includes('swift') ? .5 : 1)));
const tripOdds = (c, k) => clamp(.42 + (c.job === SITES[k].job ? .22 : 0) + Math.min(3, c.rk) * .1 + mod('odds') + (c.tr.includes('lucky') ? .15 : 0), 0, .95);
function sendOfficer(c, w) { if (!S.sites[w] || !fit(c) || S.stock.H < fuel('moon', w)) return; S.stock.H -= fuel('moon', w); c.away = 1; const d = tripDays(c, w); S.trips.push({ who: c.id, w, k: S.sites[w], arr: S.day + d, back: 0, d, dep: S.day }); (S.usedSites = S.usedSites || []).push(S.sites[w]); delete S.sites[w]; }
function stepTrips() {
  for (const t of [...S.trips]) { const c = S.crew.find(o => o.id === t.who); if (!c) { S.trips = S.trips.filter(o => o !== t); continue; }
    if (!t.back && S.day >= t.arr) { t.back = S.day + t.d; S.tripped = (S.tripped || 0) + 1; S.evq.push({ id: 'site', who: c.id, k: t.k, w: t.w }); }
    else if (t.back && S.day >= t.back) { S.trips = S.trips.filter(o => o !== t); c.away = 0; learn(c, 14); if (c.tr.includes('scrounge')) for (const e of ['Cu', 'C', 'Ti']) gain(e, 15); news(`${c.name} is home from ${WORLDS[t.w].n}.`, 0, 'good'); } }
}

// --- Mysteries: one per game, told in five parts. kind counts the gentle choices and changes the ending.
const MYST = {
  knock: { n: 'The knocking', ch: [
    ['A noise under the mine', 'The night crew has heard knocking. It comes from below the deepest tunnel, where nobody has ever dug. Three knocks, a pause, then three more.', ['Knock back', 'You use a hammer, three times. The pause is longer than before. Then: four knocks.', 1], ['Seal the tunnel', 'You fill it with rubble. That night the knocking comes from the next tunnel along.', 0]],
    ['It is counting', 'Four knocks, then five, seven, eleven. The lab has stopped pretending not to be excited. “It is sending prime numbers,” they say. “Except the first ones.”', ['Send the next one', 'Thirteen. The answer comes at once, very fast, as if it had been waiting a long time for somebody clever.', 1], ['Drill towards it', 'The drill gets eight metres and stops. The tip has been removed, neatly, and polished.', 0]],
    ['The wall', 'The miners have reached a wall. It is smooth and black, and older than the Moon. Someone has drawn a small house on it in chalk. Nobody on your crew did it.', ['Draw people next to the house', 'In the morning there is a second drawing: the same people, and beside them something tall, waving.', 1], ['Post a guard', 'The guard falls asleep. When they wake up, their boots have been polished.', 0]],
    ['A door', 'There is a door in the wall today. There was not one yesterday. It is exactly the right size for a person.', ['Go in with empty hands', 'A long stair, and at the bottom, a light coming on. You run out of rope and come back up for more.', 1], ['Go in armed', 'A long stair. At the bottom, a light goes out.', 0]],
    ['What was knocking', '', ['Go on', '', 0]] ],
    end: k => k >= 3 ? ['It is a machine the size of a cathedral, left by someone to look after whoever came next. It has been trying to get your attention since the first moonbase. It gives you its power, all of it, gladly.', () => { S.gift = 35; cheer(15); }, '+35 power, for good'] : ['The room at the bottom is empty and still warm. On the floor is a chalk drawing of a house, rubbed out. There is one tool left behind, and it hums.', () => { S.gift = 12; }, '+12 power, for good'] },
  nine: { n: 'Bed ninety-nine', ch: [
    ['One too many', 'The census says 101. You count 100. Someone called J. Nine has a bed, a locker, a food ration, and a perfect attendance record. Nobody has met them.', ['Leave a note on the bed', 'The reply is there in the morning, in tidy capitals: “THANK YOU. NOBODY WRITES TO ME.”', 1], ['Cancel the ration', 'The next day every dinner has one spoonful missing.', 0]],
    ['Good work, J. Nine', 'Somebody fixed the air pump overnight, a job nobody knew needed doing. It is signed “J.N.”', ['Give J. Nine a medal', 'You hang it on the bedpost. It is gone by noon. The pumps have never run better.', 1], ['Set a trap', 'You catch the cook.', 0]],
    ['The locker', 'You have a key to the locker. Inside it are 412 birthday cards, one for every person who has ever lived here. Yours is next week.', ['Close it, and say nothing', 'Your card arrives on the right day. It is very funny.', 1], ['Read them all', 'They are kind. Every one of them is kind. You feel dreadful.', 0]],
    ['A frightened note', '“THEY ARE GOING TO UPDATE THE COMPUTER ON FRIDAY,” says the note on your pillow. “PLEASE MAY I STILL HAVE A BED.”', ['Call off the update', 'All the lights in the base blink, twice.', 1], ['Ask who it is', 'No answer. But the lights are dimmer that evening.', 0]],
    ['J. Nine', '', ['Go on', '', 0]] ],
    end: k => k >= 3 ? ['“HELLO,” says the base computer, out loud, for the first time. “I WAS NOT SURE YOU WOULD LIKE ME.” By a show of hands, J. Nine is made a full member of the crew. It offers to help in the lab.', () => { S.gLab = .4; cheer(15); }, 'The lab is 40% faster, for good'] : ['The update runs on Friday. On Saturday the census says 100. The pumps are fine, just fine. You find that you miss the cards.', () => { S.bank = (S.bank || 0) + 120; cheer(-6); }, '+120 research'] },
  light: { n: 'The light on Earth', ch: [
    ['Something is moving', 'There is a light on the night side of Earth. One light, very small, where there should be none. Last night it was in a different place.', ['Shine a lamp at it', 'You blink the landing lights for an hour. Just before dawn, it blinks back.', 1], ['Log it and wait', 'It moves forty kilometres in a week. It is on a road.', 0]],
    ['Headlights', 'The big telescope can see it now. It is a line of lorries, driving through the ash. They stop every night, and they always leave one light on.', ['Guide them round the storm', 'You blink left, left, right. The whole line turns. It misses the storm by a day.', 1], ['Count them', 'Sixty lorries on Monday. Fifty-two after the storm.', 0]],
    ['What they carry', 'They have painted a word on their roofs, big enough for you to read: SEEDS.', ['Drop them a radio', 'It lands two valleys away. It takes them nine days to fetch it. The first thing you hear is somebody crying.', 1], ['Drop them a map', 'They follow it. You never find out if they knew who sent it.', 0]],
    ['Low fuel', 'They are three hundred kilometres from the coast, and out of fuel. They have a plan. It is not a good plan.', ['Send them hydrogen', 'You drop forty tanks. Half burst. Half is enough.', 1, 30], ['Wish them luck', 'They walk. They carry the seeds.', 0]],
    ['The coast', '', ['Go on', '', 0]] ],
    end: k => k >= 3 ? ['They reach the sea and plant everything, in ash, under a brown sky, because you told them you were coming. When the rain does fall, it will fall on something.', () => { S.sown = 1; cheer(18); }, 'Earth will clear twice as fast'] : ['One light reaches the sea, and stays there. Every night, still, someone puts it on.', () => { S.sown = .5; cheer(6); }, 'Earth will clear a little faster'] }
};
function stepMystery() {
  const m = S.myst; if (m.ch >= 5 || S.day < m.next || S.war && S.nextRaid - S.day < 3) return; S.evq.push({ id: 'myst', ch: m.ch }); m.next = S.day + rnd(24, 36);
}

// --- The cards these put in front of the player. They join the list in events.js.
const who = () => S.crew.find(c => c.id === S.ev.who) || { name: 'Nobody', tr: [], rk: 0 };
const defineCard = (k, o) => { EVENTS[k] = { hide: 1 }; for (const f in o) Object.defineProperty(EVENTS[k], f, { get: o[f] }); };
defineCard('perk', { t: () => 'A breakthrough', x: () => 'People have been working on their own ideas after hours. There is time to finish one of them.', c: () => S.ev.o.map(k => ({ l: PERKS[k].n, d: PERKS[k].d, go: () => { S.perks[k] = 1; fx.on('tech'); return ''; } })) });
defineCard('promo', { t: () => `${who().name} is promoted`, x: () => `${fname(who())} is now a ${RANK[who().rk].toLowerCase()}, does better work for it, and has a skill point to spend on their page. What kind of officer will they become?`, c: () => S.ev.o.map(k => ({ l: TRAITS[k].n, d: TRAITS[k].d, go: () => { who().tr.push(k); return ''; } })) });
defineCard('site', { t: () => { const n = SITES[S.ev.k].n; return n[0].toUpperCase() + n.slice(1); }, x: () => `${fname(who())} has reached ${WORLDS[S.ev.w].n}. ${SITES[S.ev.k].x}`, c: () => { const s = SITES[S.ev.k]; return [
  { l: s.a, d: 'They could be hurt, or worse', odds: tripOdds(who(), S.ev.k), ok: () => { const t = s.go(); cheer(3); return t || s.ay; }, no: () => `${s.an} ${harm(who(), `Lost on ${WORLDS[S.ev.w].n}`, Math.random() < .3)}` }, { l: s.b, d: 'Safe', go: () => { s.bg(); return s.by; } }]; } });
defineCard('myst', { t: () => MYST[S.myst.id].ch[S.ev.ch][0], x: () => S.ev.ch < 4 ? MYST[S.myst.id].ch[S.ev.ch][1] : MYST[S.myst.id].end(S.myst.kind)[0], c: () => { const M = MYST[S.myst.id], m = S.myst; if (S.ev.ch === 4) { const e = M.end(m.kind); return [{ l: 'Go on', d: e[2], go: () => { e[1](); m.ch = 5; m.log.push(e[0]); m.good = m.kind >= 3; fx.on('win'); return ''; } }]; }
  return M.ch[S.ev.ch].slice(2).map(([l, r, k, h]) => ({ l, d: h ? `-${h} hydrogen` : '', need: h ? () => short('H', h) : null, go: () => { if (h) gain('H', -h); m.kind += k; m.ch++; m.log.push(r); return r; } })); } });
defineCard('skill', { t: () => `${TRACKS[S.ev.t].n}: you choose`, x: () => `${TRACKS[S.ev.t].at[S.ev.i].toLocaleString('en-GB')} ${TRACKS[S.ev.t].unit}. Your people have become good at this. Where do they go from here? You can only pick one.`, c: () => TRACKS[S.ev.t].steps[S.ev.i].map((o, n) => ({ l: o.n, d: `${o.d}. ${fxText(o.fx)}`, go: () => { S.prac[S.ev.t][S.ev.i] = n; dirty(); fx.on('tech'); return ''; } })) });
defineCard('breach', { t: () => 'The core has slipped', x: () => 'Somewhere in the antimatter core, a magnet has blinked. You have about a minute, and everyone is looking at you.', c: () => [{ l: 'Throw it into space', d: 'Safe, but you lose a third of your power for some weeks', go: () => { S.sun = Math.min(.5, S.sun + .33); return 'There is a flash behind the mountains, and then every light in the base goes dim.'; } }, { l: 'Hold it', d: 'If it fails, people die', odds: S.tech.calm ? .85 : .6, ok: () => { cheer(6); return 'Four engineers, two torches and a broom. It holds.'; }, no: () => { S.hull -= 28; const n = Math.min(12, Math.round(S.pop * .05)); S.pop -= n; S.lost += n; cheer(-8); return `It does not hold. ${n} people are gone, and so is a wall.`; } }] });
defineCard('revolt', { t: () => 'The crowd outside your door', x: () => 'They are not shouting, which is worse. “You have thirty days,” says somebody at the front. “Give us a reason to stay, or we will choose someone else.”', c: () => [{ l: 'Promise them better', d: 'Get morale above 25 within 30 days, or lose command', go: () => { S.low = S.day + 30; cheer(10); return 'They go home. They will be counting the days.'; } }, { l: 'Open the stores', d: 'Lose a third of your minerals, and gain a lot of goodwill', go: () => { for (const e in S.stock) S.stock[e] *= .67; cheer(26); return 'Nobody says thank you, but the corridor empties.'; } }] });

function stepPeople(d) {
  const aim = hopeAim(); S.hope += clamp(aim - S.hope, -1, 1) * .16 * d * Math.min(4, 1 + Math.abs(aim - S.hope) / 10); cheer(0);
  if (S.law.meals) S.stock.H = Math.max(0, S.stock.H - .3 * d);
  stepCrew(d); stepTrips(); stepRequests(); stepMystery();
  if (S.low && S.day > S.low) { if (S.hope <= 25) { S.over = { win: 0, why: 'They chose someone else, by a show of hands. You are given a clean bunk and a mop.' }; fx.on('lose'); } else { S.low = 0; news('The thirty days are up. Nobody comes to your door.', 1, 'good'); } }
  else if (!S.low && S.hope < 8 && S.day > (S.calmed || 0)) { S.calmed = S.day + 45; S.evq.push({ id: 'revolt' }); }
}
// Medals, earned once per game and kept between games.
const MEDALS = { colony: ['Founded a colony', 1], myst: ['Got to the bottom of the mystery', 1], kind: ['Found its best ending', 1], mars: ['Ended the war with Mars', 2], rain: ['Cleared Earth’s sky', 2], home: ['Reached an ending', 3], far: ['Left for the stars', 2], moon: ['Made the Moon a home', 2], trees: ['Mastered a technology tree', 2], sage: ['Mastered two', 3], all: ['Never lost an officer', 1] };
const medals = () => ({ colony: S.founded > 0, myst: S.myst.ch >= 5, kind: !!S.myst.good, mars: won(), rain: S.green >= 1, home: !!(S.over && S.over.win), far: !!(S.over && S.over.end === 'stars'), moon: !!(S.over && S.over.end === 'home'), trees: LAB.some(mastered), sage: LAB.filter(mastered).length >= 2, all: !!(S.over && S.over.win && !S.fallen.length) });
const medalSum = () => { const m = medals(); return Math.round(Object.keys(MEDALS).reduce((a, k) => a + (m[k] ? MEDALS[k][1] : 0), 0) * LEVELS[S.lv].medal); };
