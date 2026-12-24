// Regolith: decisions that land on the commander's desk. Each choice returns what happened.
const short = (e, v) => (S.stock[e] || 0) >= v ? '' : `Needs ${v} ${EL[e].toLowerCase()}`;
const EVENTS = {
  signal: { t: 'A voice from Earth', x: 'Four words, on a loop, from somewhere under the ash: “Still here. Please hurry.” It could be survivors. It could be a machine.',
    c: [{ l: 'Send supplies down', need: () => short('H', 20), d: '-20 hydrogen, -20 aluminium', go: () => { gain('H', -20); gain('Al', -20); S.pop += 14; return 'Fourteen people were in the shelter. They ride the empty supply rocket back up to you.'; } },
        { l: 'Answer, and promise', go: () => { S.promise = 1; return 'You tell them you are coming. After that, the loop changes: “We will wait.”'; } }] },
  tunnel: { t: 'An empty space in the rock', x: 'The mine has broken into a lava tube, big enough to park a fleet in. The ceiling is making small noises.',
    c: [{ l: 'Prop it up and use it', need: () => short('Fe', 30), d: '-30 iron, room for more people', go: () => { gain('Fe', -30); S.base.dome = have('dome') + 1; return 'Sixty beds, no windows, and the safest place on the Moon.'; } },
        { l: 'Dig through it quickly', odds: .55, ok: () => { gain('Ti', 60); gain('Si', 40); return 'The walls are thick with titanium. +60 titanium, +40 silicon.'; }, no: () => { S.pop -= 5; S.lost += 5; return 'The small noises become a loud one. Five miners do not come back.'; } }] },
  flare: { t: 'The Sun is angry', x: 'A solar storm will arrive in two hours. The arrays can be folded away, or left out to drink it in.',
    c: [{ l: 'Fold the arrays', d: 'Lose a little power for a while', go: () => { S.sun = Math.min(.5, S.sun + .08); return 'A dim, careful week. Nothing breaks.'; } },
        { l: 'Leave them out', odds: .5, ok: () => { for (const e of ['Fe', 'Al', 'Ti', 'Si']) gain(e, 25); return 'Double power for two days. The mine runs flat out.'; }, no: () => { S.sun = Math.min(.5, S.sun + .3); return 'One array burns through. It will take weeks to mend.'; } }] },
  defector: { t: 'A Martian asks for tea', when: () => S.war && S.mars !== 'ours', x: 'A lone Martian ship lands with its guns taped over. The pilot is grey-skinned, very tall, and tired of the war.',
    c: [{ l: 'Take them in', odds: .7, ok: () => { S.marsF = Math.max(12, S.marsF - 5); return 'They draw you a map of the Martian defences from memory. An attack on Mars would face 5 fewer ships.'; }, no: () => { S.hull -= 12; return 'It was a scout. By morning they are gone, and so is a piece of the main dome.'; } },
        { l: 'Keep the ship, send the pilot home', d: '+1 interceptor', go: () => { S.arms.fighter++; return 'They nod, as if they had expected it.'; } }] },
  baby: { t: 'The first one born here', x: 'A child has been born on the Moon, the first since the impact. Everyone wants to know what you will do.',
    c: [{ l: 'Give everyone the day off', go: () => { S.pop += 6; return 'Nothing gets built, and nobody minds. Several people announce news of their own.'; } },
        { l: 'Plant a tree in the dome', need: () => short('H', 10), d: '-10 hydrogen', go: () => { gain('H', -10); S.tree = 1; S.pop += 3; return 'An oak, ten centimetres tall. It has its own guard.'; } }] },
  salvage: { t: 'The old space station', x: 'A wrecked station from Earth is about to fall out of orbit. There is time to grab one thing.',
    c: [{ l: 'The computer core', d: 'Research', go: () => { if (S.topic) S.prog[S.topic] = (S.prog[S.topic] || 0) + 70; return S.topic ? 'It is full of notes. Your current research jumps ahead.' : 'It is full of notes, but the lab has nothing to use them on.'; } },
        { l: 'The wiring', d: '+45 copper', go: () => { gain('Cu', 45); return 'Forty kilometres of it, wound on a drum by hand.'; } },
        { l: 'The engines', d: '+12 platinum', go: () => { gain('Pt', 12); return 'The nozzles are lined with platinum.'; } }] },
  strike: { t: 'The workshop has stopped', when: () => S.day > 60, x: 'Sixteen-hour shifts, six weeks running. The workshop crew have sat down and will not get up.',
    c: [{ l: 'Give them a week off', go: () => { if (S.queue[0]) S.queue[0].left += 20; return 'They sleep for two days straight. Then they come back.'; } },
        { l: 'Pick up a wrench yourself', odds: .6, ok: () => { if (S.queue[0]) S.queue[0].left = Math.max(1, S.queue[0].left - 25); return 'You are terrible at it. They laugh, get up, and show you how.'; }, no: () => { S.hull -= 6; return 'You are terrible at it. There is now a hole in the workshop.'; } }] },
  comet: { t: 'A comet is passing', x: 'A small comet will pass close to the Moon. It is mostly ice, which means hydrogen.',
    c: [{ l: 'Catch it with nets', odds: .6, ok: () => { gain('H', 90); return '+90 hydrogen, and snowballs for everyone.'; }, no: () => { S.hull -= 10; gain('H', 25); return 'It arrives faster than planned. +25 hydrogen, most of it on the workshop floor.'; } },
        { l: 'Just watch it', go: () => { S.pop += 2; return 'It fills half the sky. For one night, nobody talks about Earth.'; } }] },
  changed: { t: 'They are not quite us', when: () => alive().some(k => WORLDS[k].thick), x: 'The settlers on Titan are changing. Their eyes are larger, and they no longer feel the cold. They say they have never felt better.',
    c: [{ l: 'Welcome it', go: () => { const c = S.col.titan; if (c) c.pop = Math.min(90, c.pop + 25); return 'They sing now, all of them together. The colony grows quickly.'; } },
        { l: 'Order treatment', need: () => short('C', 20), d: '-20 carbon', go: () => { gain('C', -20); return 'They take it politely. You suspect they pour it into the lake.'; } }] },
  trader: { t: 'A ship with no flag', when: () => S.day > 90, x: 'A smuggler lands without permission and opens the hold. “Rare metals,” they say. “Do not ask where from.”',
    c: [{ l: 'Buy silver', need: () => short('Cu', 30), d: '-30 copper, +20 silver', go: () => { gain('Cu', -30); gain('Ag', 20); return 'It is stamped with the mark of a Martian bank.'; } },
        { l: 'Buy chromium', need: () => short('Ti', 60), d: '-60 titanium, +20 chromium', go: () => { gain('Ti', -60); gain('Cr', 20); return 'It was somebody’s bumper once.'; } },
        { l: 'Buy uranium', need: () => short('Pt', 15), d: '-15 platinum, +15 uranium', go: () => { gain('Pt', -15); gain('U', 15); return 'The box is warm. You carry it at arm’s length.'; } },
        { l: 'Send them away', go: () => 'They shrug. “You will miss me,” they say, and you do, a little.' }] },
  mars: { hide: 1, t: 'Mars', get x() { const s = S.ships.find(o => o.id === S.ev.ship); return `The carrier is in position with ${s ? s.wing : 0} interceptors. The Martians have ${Math.round(S.marsF)} ships and guns between you and the capital.`; },
    c: [{ l: 'Attack', go: () => { S.raid = { n: Math.round(S.marsF), big: 5, at: 'mars', ship: S.ev.ship }; S.ev = null; fx.on('raid'); return ''; } },
        { l: 'Turn back', go: () => { const s = S.ships.find(o => o.id === S.ev.ship); if (s) send(s, 'moon'); return 'The carrier turns for home. They watch you go.'; } }] },
  free: { hide: 1, t: 'The colonies have written to you', x: 'One letter, signed by all of them. They helped to save Earth, and none of them mean to go back. They ask to govern themselves.',
    c: [{ l: 'Let them go as friends', d: 'You keep your ships and get a last gift', go: () => { alive().forEach(k => { S.col[k].free = 1; }); S.ships.forEach(s => { s.run = null; if (WORLDS[s.at] && s.at !== 'moon' && !s.to) send(s, 'moon'); }); for (const e of ['Fe', 'Ti', 'C']) gain(e, 90); return 'They send their thanks, and everything an ark needs: 90 each of iron, titanium and carbon.'; } },
        { l: 'Refuse', odds: .3, ok: () => 'They are angry, but they stay. For now, the minerals keep coming.', no: () => { let n = 0; alive().forEach(k => { S.col[k].free = 1; }); S.ships = S.ships.filter(s => { const g = s.at && s.at !== 'moon' && !s.to; if (g) n++; return !g; }); S.ships.forEach(s => s.run = null); return `They leave anyway, and close their ports. ${n ? `You lose the ${n} ships that were docked there.` : 'Luckily, none of your ships were docked there.'}`; } }] }
};
function choose(i) {
  const e = EVENTS[S.ev.id], c = e.c[i], ev = S.ev; if (ev.out || (c.need && c.need())) return;
  const good = c.odds ? Math.random() < c.odds : 2; const out = c.odds ? (good ? c.ok() : c.no()) : c.go();
  S.hull = Math.max(5, S.hull); if (S.ev) { ev.out = out; ev.good = +good; } fx.on('choice', +good);
}
