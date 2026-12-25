// Regolith: what is waiting on the player. No drawing or DOM here.
// Each entry has a key that changes when it becomes a new thing to deal with, the tab it belongs to,
// a line of text and where a tap should lead. 'soft' ones only mark the tab. The rest stop the clock once.
const canGo = s => free(s) && !s.run && !s.dig && !s.wait && Object.keys(WORLDS).some(w => !sendBlock(s, w) && !(s.t === 'probe' && w === 'moon'));
function todo() {
  if (!S || S.over) return [];
  const l = [], add = (key, tab, t, to = tab, soft = 0) => l.push({ key, tab, t, to, soft }), cap = s => s[0].toUpperCase() + s.slice(1);
  if (S.low) add('low' + S.low, 'people', 'People want you gone. Lift morale above 25.');
  if (S.war && S.last !== 2 && S.nextRaid - S.day < 8) {
    if (!S.arms.gun && !S.arms.fighter && !S.arms.laser) add('bare' + S.raids, S.tech.gun || S.tech.fighter ? 'build' : 'lab', 'Raiders are close, and you have no defences.');
    else if (guardRatio() < 1) add('dim' + S.raids, 'power', 'Raiders are close, and your guns are short of power.');
  }
  const sick = alive().filter(k => S.col[k].sick);
  if (sick.length && !S.tech.vaccine && S.topic !== 'vaccine' && !S.plan.includes('vaccine')) add('sick' + S.plague, 'lab', `There is fever on ${WORLDS[sick[0]].n}. Research a vaccine.`, 'tech:vaccine');
  else if (sick.length && S.tech.vaccine && !S.vacc && !count('vaccine') && !S.ships.some(s => s.vacc)) add('dose' + S.plague, 'build', `There is fever on ${WORLDS[sick[0]].n}. Make vaccine doses.`);
  const forks = {}; for (const k of inTree('story')) { const X = TOPICS[k]; if (X.act && !topicBlock(k) && !forks[X.fork || k]) { forks[X.fork || k] = 1; add('act' + (X.fork || k), 'lab', X.fork ? `Time to decide: ${low1(FORKS[X.fork])}.` : `Ready when you are: ${X.n.toLowerCase()}.`, 'story'); } }
  if (!S.topic && Object.keys(TOPICS).some(canStudy)) { const f = S.plan.flatMap(k => TOPICS[k].req || []).find(r => r.startsWith('any:') && !taken(r.slice(4)) && forkOf(r.slice(4)).some(canStudy)); add('lab' + techs(), 'lab', f ? `Your plan is waiting for a choice: ${low1(FORKS[f.slice(4)])}.` : 'The lab is idle. Choose what to study.', f ? 'tech:' + forkOf(f.slice(4)).find(canStudy) : 'lab'); }
  else if (S.topic && !S.alloc.lab) add('dark' + techs(), 'power', 'The lab has no power.');
  for (const t in S.prac) S.prac[t].forEach((v, i) => { if (v === -1 && !S.evq.some(e => e.id === 'skill' && e.t === t && e.i === i)) add(`prac${t}${i}`, 'lab', `Choose a skill in ${TRACKS[t].n.toLowerCase()}.`, 'practice:' + t); });
  const p = points(), b = Object.keys(BRANCH).filter(k => S.cmdt[k].length < 7 && p >= CMDCOST[S.cmdt[k].length]); if (b.length) add('cmd' + (S.done + (S.extra || 0)), 'lab', `You have ${p} command point${p === 1 ? '' : 's'} to spend.`, 'command:' + b[0]);
  for (const s of S.ships) if (canGo(s)) add(`ship${s.id}:${s.arr || 0}`, 'fleet', `${cap(ITEMS[s.t].n.toLowerCase())}${s.at === 'moon' ? '' : ` at ${WORLDS[s.at].n}`} is waiting for orders.`, 'ship:' + s.id);
  for (const c of S.crew) if (!c.away && skillPts(c) > 0 && c.sk && c.sk.some(n => n < 5)) add(`sk${c.id}:${c.rk}`, 'people', `${c.name} has a skill point to spend.`, 'man:' + c.id);
  if (S.queue.length && !S.alloc.build) add('still' + (S.made || 0), 'power', 'The workshop has no power.');
  else if (!S.queue.length && Object.keys(ITEMS).some(k => S.tech[k] && (k !== 'vaccine' || sick.length) && !itemBlock(k))) add('shop' + (S.made || 0), 'build', 'The workshop is idle, and you can afford to build.');
  const lazy = S.crew.find(c => !c.post && fit(c)); if (lazy && Object.keys(POSTS).some(j => !S.crew.some(c => c.post === j))) add('post' + lazy.id, 'people', `${lazy.name} has no post.`, 'man:' + lazy.id, 1);
  if (sparePower() >= 10) add('spare', 'power', `${sparePower()} power is going spare.`, 'power', 1);
  if (Object.keys(DECREES).some(k => !lawBlock(k))) add('law', 'people', 'You can sign a decree.', 'people', 1);
  const odd = Object.keys(S.sites)[0]; if (odd && S.crew.some(fit) && !S.trips.length) add('site' + odd, 'map', `There is something strange on ${WORLDS[odd].n}.`, 'people', 1);
  return l;
}
// Things the player has seen and chosen to leave are remembered, so they only stop the clock once.
const pressing = (l = todo()) => l.filter(n => !n.soft && !(S.ack || []).includes(n.key));
const leaveIt = () => { S.ack = todo().filter(n => !n.soft).map(n => n.key).concat(S.ack || []).filter((k, i, a) => a.indexOf(k) === i).slice(0, 60); };

// How far through the game the player is, from the first morning to the ending they pick. Each stage has a
// share of the bar and fills by its own measure. The bar never slips back.
function wayTo(k, seen = {}) { if (!seen[k]) { seen[k] = 1; for (const r of TOPICS[k].req || []) wayTo(r.startsWith('any:') ? taken(r.slice(4)) || forkOf(r.slice(4))[0] : r, seen); } return seen; }
const known1 = k => { const l = Object.keys(wayTo(k)); return l.filter(o => S.tech[o]).length / l.length; };
const STAGES = [
  ['Find your feet', 12, 'Research your first 12 technologies', () => techs() / 12],
  ['Look outward', 10, 'Explore four other worlds', () => (Object.keys(S.known).length - 1) / 4],
  ['Settle', 16, 'Found three colonies', () => S.founded / 3],
  ['Grow', 16, 'Learn 36 technologies', () => techs() / 36],
  ['Settle with Mars', 23, 'Conquer Mars, make peace, or seal it off', () => { if (won()) return 1; const p = S.pick.mars, k = { conquer: 'carrier', peace: 'envoy', sealoff: 'mines' }[p]; if (!p) return 0; return .1 + .5 * known1(k) + (S.tech[k] ? p === 'peace' ? S.trust / 100 * .35 : count(k) ? .2 : 0 : 0); }],
  ['Your ending', 23, 'Heal Earth, leave for the stars, or make the Moon home', () => { if (S.over && S.over.win) return 1; const p = S.pick.end, k = { heal: 'terra', stars: 'starship', stay: 'sky' }[p]; if (!p) return 0; return .05 + .45 * known1(k) + (p === 'heal' ? (S.terra ? .1 + S.green * .25 : 0) + (count('ark') ? .1 : 0) : have(k) ? .3 : count(k) ? .1 : 0); }]
];
function journey() {
  const l = STAGES.map(([n, w, d, f]) => [n, w, d, clamp(f(), 0, 1)]), sum = l.reduce((a, s) => a + s[1] * s[3], 0), done = S.over && S.over.win;
  S.far = done ? 100 : Math.min(99, Math.max(S.far || 0, Math.floor(sum + 1e-6))); return { pc: S.far, l, now: l.find(s => s[3] < 1) || l[5] };
}
