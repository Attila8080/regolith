// Regolith: every tree in the game, of five kinds.
//   Research  studied in the lab: energy, industry, flight, defence and life
//   Story     opened by milestones, with the biggest choices and the three endings
//   Practice  grows by doing: gunnery, mining, piloting and building
//   Command   points from finished requests, spent by you
//   Skills    points from promotions, spent on each officer
// Any layer can be a choice (fork): taking one option closes the others for the rest of the game.
const TREES = {
  energy: { n: 'Energy', col: '#c98a1c', d: 'Power for everything else' }, industry: { n: 'Industry', col: '#cf6a34', d: 'Dig, build and study faster' }, flight: { n: 'Flight', col: '#2f7f94', d: 'Reach other worlds' },
  defence: { n: 'Defence', col: '#b13a22', d: 'Live through the raids' }, life: { n: 'Life', col: '#4f8f5a', d: 'More people, happier people' }, story: { n: 'Story', col: '#6d5a7a', d: 'Milestones open these steps, and the biggest choices are here' }
};
const LAB = ['energy', 'industry', 'flight', 'defence', 'life'];

// What a step can change. n is the size of the change, already in the units it is shown in.
const pc = v => Math.round(Math.abs(v) * 100) + '%', faster = w => v => `${w} ${pc(v)} ${v > 0 ? 'faster' : 'slower'}`;
const STATS = {
  power: v => `+${v} power`, life: v => `Air and heat take ${pc(v)} less power`, mine: faster('Mine'), lab: faster('Lab'), build: faster('Workshop'), guard: v => `Defences fire ${pc(v)} faster`,
  speed: v => `Ships ${pc(v)} faster`, hold: v => `Cargo ships carry ${pc(v)} more`, fuel: v => `Flights use ${pc(v)} less hydrogen`, price: v => `Everything costs ${pc(v)} less`, store: v => `The store holds ${v} more of each`,
  pop: v => `Room for ${v} more people`, grow: v => `The base grows ${pc(v)} faster`, hope: v => `Morale settles ${Math.abs(v)} ${v > 0 ? 'higher' : 'lower'}`, colony: v => `Colonies dig ${pc(v)} more`, earth: v => `Earth clears ${pc(v)} faster`,
  heat: v => `Your own guns run ${pc(v)} cooler`, soft: v => `Raiders who get through do ${pc(v)} less harm`, raid: v => `Raids are ${pc(v)} smaller`, delay: v => `Raids come ${pc(v)} later`, wall: v => `Stops ${v} more raiders in every raid`, wreck: v => `Wrecks give ${pc(v)} more metal`,
  learn: v => `Officers learn ${pc(v)} faster`, heal: v => `Officers heal ${pc(v)} faster`, odds: v => `Away trips have ${pc(v)} better odds`, crew: v => `Room for ${v} more officer${v > 1 ? 's' : ''}`, pay: v => `Requests pay ${pc(v)} more`,
  rare: v => `Finds ${v > 1 ? 'some' : 'a little'} silver, chromium and uranium every day`
};
const fxText = f => Object.keys(f || {}).map(k => STATS[k](f[k])).join('. ');

// Research. at: column and layer. fork: the choice it belongs to. req: what comes first; 'any:x' means whichever option you took in choice x.
// need: how many technologies you must know in other trees. last: ends a chapter, and must also be built. p: the picture it borrows.
const FORKS = {
  power: 'The heart of the base', drive: 'What the extra power is for', star: 'Where the light goes', works: 'How you make things', shift: 'How you work', gold: 'What you do with plenty', port: 'How ships leave', crewed: 'Who flies', way: 'The long road',
  stance: 'Fortress or fleet', gunner: 'How you fight', after: 'What defence is for', people: 'Who your people are', faith: 'What holds you together', memory: 'What you keep', mars: 'What to do about Mars', end: 'How the story ends'
};
const TOPICS = {
  solar2: { t: 'energy', at: [1, 0], n: 'Mark II solar array', d: 'Nearly doubles the power you have to share out.' },
  cells: { t: 'energy', at: [0, 1], n: 'Battery banks', m: .9, req: ['solar2'], d: 'Eight more power, and damaged arrays mend three times faster.' },
  solar3: { t: 'energy', at: [2, 1], n: 'Mark III solar array', m: 1.8, req: ['solar2'], d: 'Thin copper film. A big step up in power.' },
  helium: { t: 'energy', at: [0, 2], n: 'Helium reactor', m: 1.4, req: ['cells'], d: 'Burns helium baked out of moon dust: 25 more power.' },
  solar4: { t: 'energy', at: [2, 2], n: 'Orbital mirrors', m: 2, req: ['solar3'], when: () => rareSeen('Ag'), why: 'Needs a source of silver', d: 'Silver mirrors that keep the base in sunlight all month.' },
  fusion: { t: 'energy', at: [0, 4], n: 'Fusion heart', m: 1.5, fork: 'power', req: ['grid', 'helium'], need: { industry: 2 }, last: 1, d: 'A small star in a ring of magnets. Ninety more power, safe and steady.' },

  mine: { t: 'industry', at: [0, 0], n: 'Deep mining', m: 1.2, d: 'Lets you dig the Moon’s mine deeper. Each level brings up 40% more.' },
  lab: { t: 'industry', at: [2, 0], n: 'Better instruments', m: 1.5, d: 'Lets you expand the lab. Each level researches 35% faster.' },
  robots: { t: 'industry', at: [0, 1], n: 'Mining robots', m: 1.1, req: ['mine'], d: 'They never sleep. The mine brings up 25% more.' },
  smelter: { t: 'industry', at: [1, 1], n: 'Solar smelter', m: 1.5, req: ['mine'], d: 'Less waste: everything costs 10% less.' },
  arm: { t: 'industry', at: [2, 1], n: 'Assembly arms', m: 1.6, req: ['lab'], d: 'The workshop is 30% faster.' },
  foundry: { t: 'industry', at: [0, 4], n: 'Nano foundry', m: 1.5, fork: 'works', req: ['cast'], need: { energy: 3 }, last: 1, d: 'Builds atom by atom. Two jobs at once, and everything costs another 15% less.' },

  probe: { t: 'flight', at: [1, 0], n: 'Scout probe', m: .7, d: 'Flies to a world and reports what is there.' },
  hopper: { t: 'flight', at: [0, 1], n: 'Rock hopper', m: 1.1, req: ['probe'], d: 'A mining ship for the asteroid belt. Your only early source of copper and carbon.' },
  ion: { t: 'flight', at: [2, 1], n: 'Ion engines', m: 1.7, req: ['probe'], d: 'A thin blue flame that never goes out. Every ship is 25% faster.' },
  seed: { t: 'flight', at: [0, 2], n: 'Seedship', m: 1.1, req: ['hopper'], when: () => Object.keys(S.known).some(k => !WORLDS[k].no), why: 'Needs a probe report from a world you could live on', d: 'Carries 30 settlers on a one-way trip to found a colony.' },
  skiff: { t: 'flight', at: [1, 2], n: 'Skiff', m: .8, req: ['hopper'], when: () => S.founded, why: 'Needs a colony', d: 'A small, quick cargo ship. Holds 40.' },
  hauler: { t: 'flight', at: [1, 3], n: 'Hauler', m: 1.4, req: ['skiff'], d: 'A big, slow cargo ship. Holds 160.' },
  driver: { t: 'flight', at: [0, 4], n: 'Mass driver', m: 1.5, fork: 'port', req: ['hauler', 'ion'], need: { industry: 3 }, last: 1, d: 'A two-kilometre rail that throws ships into space. Launches use no hydrogen, and every ship is 30% faster.' },

  gun: { t: 'defence', at: [0, 0], n: 'Rail gun', m: .7, d: 'A gun on the crater rim. It fires by itself during a raid.' },
  radar: { t: 'defence', at: [2, 0], n: 'Deep radar', m: 1.1, d: 'Shows the size of the next raid and the day it lands, and guns aim 10% better.' },
  fighter: { t: 'defence', at: [1, 1], n: 'Interceptor', m: 1.1, req: ['gun'], when: () => S.war, why: 'No need for these in peacetime', d: 'A small fighter. It meets raiders before they reach the base, and later it can attack Mars.' },
  plasma: { t: 'defence', at: [0, 2], n: 'Plasma barrels', m: 1.5, req: ['gun', 'radar'], d: 'Every rail gun fires 40% faster, and your own guns run cooler.' },
  laser: { t: 'defence', at: [2, 2], n: 'Orbital laser', m: 1.8, req: ['radar'], when: () => rareSeen('U'), why: 'Needs a source of uranium', d: 'The best gun there is. Hits hard and never misses.' },
  shield: { t: 'defence', at: [0, 4], n: 'Fortress: shield dome', m: 1.5, fork: 'stance', req: ['drill', 'plasma'], need: { energy: 3 }, last: 1, d: 'A skin of light over the whole base. In every raid it stops the first five ships that get through.' },

  dome: { t: 'life', at: [1, 0], n: 'Greenhouse dome', m: 1.1, d: 'Room for 60 more people. You need people to found colonies.' },
  hydro: { t: 'life', at: [0, 1], n: 'Water farms', m: 1, req: ['dome'], d: 'Fresh food all year. The base grows 60% faster, and morale settles 3 higher.' },
  clinic: { t: 'life', at: [2, 1], n: 'Clinic', m: 1.2, req: ['dome'], d: 'Officers heal twice as fast, and a third fewer people die in raids.' },
  gene: { t: 'life', at: [0, 2], n: 'Moon-bred crops', m: 1.4, req: ['hydro'], d: 'Plants that love bad soil. Every colony produces 25% more.' },
  vaccine: { t: 'life', at: [2, 2], n: 'Vaccine', m: .6, hide: () => !S.plagueSeen, d: 'Stops the fever that is spreading through the colonies.' },
  garden: { t: 'life', at: [1, 9], n: 'Living dome', m: 1.3, req: ['bees'], need: { flight: 3 }, last: 1, d: 'A forest under glass. Room for 120 more people, morale settles 8 higher, and Earth clears a third faster.' }
};
// The deeper layers. Each row: key, column, layer, name, a line about it, what it changes, what comes first, the picture, and anything else.
const more = (t, l) => l.forEach(([k, c, r, n, d, fx, req, p, o]) => { TOPICS[k] = { t, at: [c, r], n, d, fx, req, p, ...o }; });
more('energy', [
  ['grid', 1, 3, 'Smart grid', 'Lamps that know when a room is empty', { life: .2, power: 5 }, ['cells', 'solar3'], 'cells'],
  ['anti', 1, 4, 'Antimatter core', 'Enormous power from a speck you must never touch. Now and then it slips', { power: 130 }, ['grid'], 0, { fork: 'power', need: { industry: 3 }, last: 1, m: 1.7, risk: 'It can break loose and hurt the base' }],
  ['ring', 2, 4, 'Ring of mirrors', 'A bright hoop around the Moon that runs for free', { power: 100 }, ['grid', 'solar4'], 0, { fork: 'power', last: 1, m: 1.5, risk: 'Every raider who gets through also breaks mirrors' }],
  ['super', 0, 5, 'Cold wires', 'Nothing is lost on the way', { power: 20 }, ['any:power'], 'cells'],
  ['warm', 2, 5, 'Warm walls', 'The rock itself keeps the heat', { life: .2 }, ['any:power'], 'dome'],
  ['beam', 1, 6, 'Beamed power', 'Light sent to the colonies in the dark', { colony: .15, power: 10 }, ['super', 'warm'], 'solar4'],
  ['surge', 0, 7, 'Overdrive', 'Everything runs hot, people included', { mine: .12, build: .12, lab: .12, hope: -5 }, ['beam'], 'helium', { fork: 'drive' }],
  ['hearth', 2, 7, 'Warm rooms', 'A lamp in every window', { hope: 7, grow: .3 }, ['beam'], 'main', { fork: 'drive' }],
  ['storm', 1, 8, 'Storm cells', 'Solar storms become a good day', { power: 25, soft: .1 }, ['any:drive'], 'cells'],
  ['cathedral', 1, 9, 'Power cathedral', 'Three reactors under one roof, and it sings', { power: 50 }, ['storm'], 0, { last: 1, need: { industry: 5 } }],
  ['frost', 0, 10, 'Frost engines', 'Work done by cold instead of heat', { power: 20, fuel: .15 }, ['cathedral'], 'helium'],
  ['drift', 2, 10, 'Drifting sails', 'Panels as thin as breath', { power: 20, lab: .08 }, ['cathedral'], 'solar3'],
  ['hum', 1, 11, 'The hum', 'Power drawn from empty space, a little at a time', { power: 20 }, ['frost', 'drift'], 'anti'],
  ['bank', 0, 12, 'Lightning wall', 'The light guards you', { guard: .25, wall: 2 }, ['hum'], 'shield', { fork: 'star' }],
  ['lens', 1, 12, 'Sun lens', 'The light digs for you', { mine: .3 }, ['hum'], 'solar4', { fork: 'star' }],
  ['gift', 2, 12, 'Free light', 'The light belongs to everyone', { hope: 8, colony: .15 }, ['hum'], 'main', { fork: 'star' }],
  ['calm', 1, 13, 'Tame lightning', 'It comes when it is called', { build: .15, lab: .15 }, ['any:star'], 'fusion'],
  ['sunseed', 1, 14, 'Bottled sun', 'A star you can walk around', { power: 100 }, ['calm'], 0, { last: 1, need: { industry: 8 } }]
]);
more('industry', [
  ['belts', 0, 2, 'Moving roads', 'Ore that carries itself home', { mine: .12, store: 100 }, ['robots'], 'mine'],
  ['tools', 2, 2, 'Better tools', 'Made here, for these hands', { build: .12 }, ['arm'], 'arm'],
  ['cast', 1, 3, 'Basalt casting', 'Moon rock, poured like honey', { price: .06 }, ['smelter', 'belts', 'tools'], 'smelter'],
  ['printer', 1, 4, 'Print hall', 'One big job at a time, at frightening speed', { build: .45 }, ['cast'], 0, { fork: 'works', need: { energy: 3 }, last: 1, m: 1.5 }],
  ['bore', 2, 4, 'Great bore', 'A drill the size of a street', { mine: .45, store: 200 }, ['cast'], 0, { fork: 'works', need: { energy: 3 }, last: 1, m: 1.5 }],
  ['scan', 0, 5, 'Rock hearing', 'Listen first, then dig', { mine: .12 }, ['any:works'], 'mine'],
  ['night', 2, 5, 'Night classes', 'Everyone learns a second trade', { lab: .15, learn: .25 }, ['any:works'], 'lab'],
  ['again', 1, 6, 'Nothing wasted', 'Yesterday’s ship is tomorrow’s door', { price: .07 }, ['scan', 'night'], 'smelter'],
  ['clock', 0, 7, 'Round the clock', 'The lights never go off', { build: .2, mine: .2, hope: -6 }, ['again'], 'shop', { fork: 'shift' }],
  ['guild', 2, 7, 'Craft guilds', 'Slow hands and proud ones', { hope: 6, build: .08 }, ['again'], 'arm', { fork: 'shift' }],
  ['mind', 1, 8, 'Thinking machine', 'It asks better questions than you do', { lab: .22 }, ['any:shift'], 'lab'],
  ['skyworks', 1, 9, 'Skyworks', 'A workshop in orbit, where nothing weighs anything', { build: .25, price: .05 }, ['mind'], 0, { last: 1, need: { flight: 5 } }],
  ['alloy', 0, 10, 'Living metal', 'It heals when you are not looking', { soft: .12, price: .04 }, ['skyworks'], 'foundry'],
  ['sieve', 2, 10, 'Atom sieve', 'Shake the Moon hard enough and rare things fall out', { rare: 1 }, ['skyworks'], 'smelter'],
  ['builders', 1, 11, 'Builder swarm', 'Ten thousand small workers', { build: .15, mine: .15 }, ['alloy', 'sieve'], 'robots'],
  ['vaultg', 0, 12, 'Great vault', 'Keep it', { store: 500, price: .05 }, ['builders'], 'bore', { fork: 'gold' }],
  ['open', 1, 12, 'Open workshop', 'Share it', { hope: 8, pay: .5 }, ['builders'], 'shop', { fork: 'gold' }],
  ['black', 2, 12, 'Black lab', 'Ask what nobody should', { lab: .3, hope: -6 }, ['builders'], 'lab', { fork: 'gold' }],
  ['perfect', 1, 13, 'Perfect plans', 'Measured once', { price: .08 }, ['any:gold'], 'printer'],
  ['forge', 1, 14, 'World forge', 'If you can draw it, you can have it', { build: .35, price: .1 }, ['perfect'], 0, { last: 1, need: { energy: 8 } }]
]);
more('flight', [
  ['tanks', 2, 2, 'Frozen fuel', 'Half the tank, twice the trip', { fuel: .2 }, ['ion'], 'ion'],
  ['charts', 2, 3, 'Star charts', 'Drawn by hand, corrected in ink', { speed: .1, odds: .05 }, ['tanks'], 'probe'],
  ['beacon', 1, 4, 'Beacon road', 'A chain of lamps between the worlds, for big slow convoys', { hold: .8, speed: .15 }, ['hauler', 'charts'], 0, { fork: 'port', need: { industry: 3 }, last: 1, m: 1.5 }],
  ['sail', 2, 4, 'Sail yard', 'Ships that ride on light', { speed: .6 }, ['hauler', 'charts'], 0, { fork: 'port', need: { energy: 3 }, last: 1, m: 1.5 }],
  ['dock', 0, 5, 'Quick docks', 'Unloaded before the engine cools', { hold: .25 }, ['any:port'], 'hauler'],
  ['cabin', 2, 5, 'Cabin gardens', 'Something green on a long trip', { odds: .08, heal: .3 }, ['any:port'], 'skiff'],
  ['sling', 1, 6, 'Slingshots', 'Let the planets do the work', { speed: .12, fuel: .15 }, ['dock', 'cabin'], 'skiff'],
  ['empty', 0, 7, 'Empty ships', 'No crew, no beds, no waiting', { speed: .2, hold: .25, hope: -3 }, ['sling'], 'probe', { fork: 'crewed' }],
  ['family', 2, 7, 'Family ships', 'Home is where the ship is', { hope: 5, colony: .12, grow: .2 }, ['sling'], 'seed', { fork: 'crewed' }],
  ['deepnet', 1, 8, 'Deep network', 'Every ship knows where every other one is', { speed: .1, colony: .1 }, ['any:crewed'], 'radar'],
  ['port2', 1, 9, 'Orbital port', 'A city that ships fly to', { hold: .4, speed: .2 }, ['deepnet'], 0, { last: 1, need: { industry: 5 } }],
  ['scoop', 0, 10, 'Star scoop', 'Fuel picked up on the way', { fuel: .25, speed: .1 }, ['port2'], 'ion'],
  ['ear', 2, 10, 'Deep ear', 'You start to hear things from very far away', { lab: .15 }, ['port2'], 'radar'],
  ['sleep', 1, 11, 'Long sleep', 'Close your eyes at Mars, open them at Pluto', { odds: .1, pop: 40 }, ['scoop', 'ear'], 'gene'],
  ['fold', 0, 12, 'Folded sails', 'The fast road', { speed: .4 }, ['sleep'], 'sail', { fork: 'way' }],
  ['giant', 1, 12, 'Giant holds', 'The rich road', { hold: .9 }, ['sleep'], 'hauler', { fork: 'way' }],
  ['songs', 2, 12, 'Harbour songs', 'The road home', { hope: 9 }, ['sleep'], 'skiff', { fork: 'way' }],
  ['torch', 1, 13, 'Torch drive', 'Bright enough to read by, from Earth', { speed: .3 }, ['any:way'], 'ion'],
  ['comet', 1, 14, 'Comet engine', 'You do not fly to other worlds now. You visit', { speed: .6, colony: .2 }, ['torch'], 0, { last: 1, need: { energy: 8 } }]
]);
more('defence', [
  ['bunk', 0, 1, 'Bunkers', 'Deep, dull and safe', { soft: .15 }, ['gun'], 'mine'],
  ['drill', 1, 3, 'Raid drills', 'Everyone knows where to stand', { guard: .12 }, ['fighter', 'bunk'], 'gun'],
  ['hangar', 2, 4, 'Fleet: strike hangar', 'You meet them out there. Interceptors hit twice as hard, and you can have 36', { raid: .2 }, ['drill', 'fighter'], 0, { fork: 'stance', need: { flight: 3 }, last: 1, m: 1.5 }],
  ['spot', 0, 5, 'Spotters', 'Eyes on every ridge', { guard: .1, odds: .04 }, ['any:stance'], 'radar'],
  ['plate', 2, 5, 'Layered plate', 'The first layer is meant to break', { soft: .12 }, ['any:stance'], 'citadel'],
  ['share', 1, 6, 'Shared aim', 'Every gun sees what one gun sees', { guard: .14 }, ['spot', 'plate'], 'laser'],
  ['scatter', 0, 7, 'Storm guns', 'Fill the sky', { guard: .28 }, ['share'], 'plasma', { fork: 'gunner' }],
  ['snipe', 1, 7, 'Long guns', 'Fewer of them arrive', { raid: .14 }, ['share'], 'gun', { fork: 'gunner' }],
  ['decoy', 2, 7, 'Paper moon', 'They bomb the wrong crater', { delay: .3 }, ['share'], 'dome', { fork: 'gunner' }],
  ['patch', 1, 8, 'Mending robots', 'Out before the dust lands', { soft: .12, build: .06 }, ['any:gunner'], 'robots'],
  ['citadel', 1, 9, 'Citadel', 'It has never been asked twice', { wall: 3, guard: .2, hope: 3 }, ['patch'], 0, { last: 1, need: { industry: 5 } }],
  ['flak', 0, 10, 'Glass rain', 'A curtain nobody flies through', { guard: .14 }, ['citadel'], 'plasma'],
  ['ghost', 2, 10, 'Ghost signals', 'They hear a fleet that is not there', { raid: .1 }, ['citadel'], 'radar'],
  ['oath', 1, 11, 'Old soldiers', 'They teach now', { learn: .5, lab: .06 }, ['flak', 'ghost'], 'fighter'],
  ['sword', 0, 12, 'The sword', 'To win', { guard: .45 }, ['oath'], 'laser', { fork: 'after' }],
  ['walls', 1, 12, 'The wall', 'To last', { wall: 5 }, ['oath'], 'citadel', { fork: 'after' }],
  ['hush', 2, 12, 'The quiet', 'So that nobody has to', { delay: .3, hope: 8 }, ['oath'], 'main', { fork: 'after' }],
  ['edge', 1, 13, 'Cold barrels', 'They never overheat again', { heat: .4, guard: .1 }, ['any:after'], 'plasma'],
  ['aegis', 1, 14, 'Golden aegis', 'A second sky, and nothing comes through it', { wall: 9, soft: .3, hope: 6 }, ['edge'], 0, { last: 1, need: { energy: 8 } }]
]);
more('life', [
  ['choir', 1, 2, 'Choir hall', 'The echo is terrible. Nobody minds', { hope: 4 }, ['hydro', 'clinic'], 'main'],
  ['soil', 1, 3, 'Living soil', 'Dust, worms and patience', { pop: 40, grow: .2 }, ['choir', 'gene'], 'hydro'],
  ['hands', 0, 4, 'Robot hands', 'Machines do the work, and some of the talking', { mine: .22, build: .22, hope: -4 }, ['soil'], 0, { fork: 'people', need: { industry: 3 }, last: 1, m: 1.4 }],
  ['doors', 1, 4, 'Open doors', 'Everyone still out there is welcome', { pop: 110, hope: 6, crew: 2 }, ['soil'], 0, { fork: 'people', need: { flight: 3 }, last: 1, m: 1.4 }],
  ['cradle', 2, 4, 'The new children', 'Born for other worlds. They can settle Venus, where nobody else can live', { colony: .3 }, ['soil', 'clinic'], 0, { fork: 'people', need: { energy: 3 }, last: 1, m: 1.4 }],
  ['tea', 0, 5, 'Tea at four', 'It fixes more than you would think', { hope: 4 }, ['any:people'], 'hydro'],
  ['ball', 2, 5, 'Moon ball', 'The jumps are nine metres high', { hope: 3, heal: .3 }, ['any:people'], 'dome'],
  ['bankl', 1, 6, 'Seed bank', 'Four thousand jars, each one labelled', { earth: .2, grow: .2 }, ['tea', 'ball'], 'gene'],
  ['scholar', 0, 7, 'Every child a scholar', 'What holds you together is asking why', { lab: .22 }, ['bankl'], 'lab', { fork: 'faith' }],
  ['music', 1, 7, 'House of songs', 'What holds you together is a tune', { hope: 9 }, ['bankl'], 'main', { fork: 'faith' }],
  ['long', 2, 7, 'Long lives', 'What holds you together is each other', { pop: 60, heal: .5 }, ['bankl'], 'clinic', { fork: 'faith' }],
  ['bees', 1, 8, 'Bees', 'They took to low gravity at once', { colony: .15, grow: .2 }, ['any:faith'], 'hydro'],
  ['wild', 0, 10, 'Wild corridor', 'One tunnel nobody tidies', { hope: 5 }, ['garden'], 'garden'],
  ['mend', 2, 10, 'Mending vats', 'New lungs in a week', { soft: .15, heal: .5 }, ['garden'], 'vaccine'],
  ['rain', 1, 11, 'Indoor rain', 'Tuesdays, after supper', { pop: 60, hope: 3 }, ['wild', 'mend'], 'hydro'],
  ['archive', 0, 12, 'Archive of Earth', 'You keep the old world', { earth: .3, lab: .12 }, ['rain'], 'lab', { fork: 'memory' }],
  ['calendar', 2, 12, 'The new calendar', 'You keep only what comes next', { hope: 6, colony: .2 }, ['rain'], 'doors', { fork: 'memory' }],
  ['grove', 1, 13, 'Crater groves', 'Birches, forty metres tall', { pop: 80 }, ['any:memory'], 'garden'],
  ['eden', 1, 14, 'Moon forest', 'You can get lost in it. People do, on purpose', { pop: 150, hope: 10 }, ['grove'], 0, { last: 1, need: { energy: 8 } }]
]);
// The story. auto: happens by itself when it is true. act: a decision you make on the spot. The rest are studied like any other technology.
const won = () => S.mars !== 'theirs';
more('story', [
  ['m_ship', 1, 0, 'First ship', 'Something you built is flying', { build: .05 }, [], 'probe', { auto: () => S.flown > 0, why: 'Send a ship anywhere' }],
  ['m_map', 0, 1, 'A bigger map', 'The sky has places in it now', { speed: .05 }, [], 'radar', { auto: () => Object.keys(S.known).length >= 4, why: 'Explore three worlds' }],
  ['m_col', 2, 1, 'First colony', 'Two lights in the dark. They start to trade', { pay: .25 }, [], 'seed', { auto: () => S.founded >= 1, why: 'Found a colony' }],
  ['m_raid', 0, 2, 'First blood', 'You are still here', { guard: .08 }, [], 'gun', { auto: () => S.war && S.raids >= 1 && !S.raid, why: 'Live through a raid' }],
  ['m_town', 2, 2, 'A proper town', 'Somebody has opened a bakery', { hope: 4 }, [], 'main', { auto: () => S.pop >= 180, why: 'Reach 180 people on the Moon' }],
  ['m_council', 1, 3, 'Colony council', 'Three worlds, one very long table', { colony: .15, hope: 2 }, [], 'doors', { auto: () => S.founded >= 3, why: 'Found three colonies' }],
  ['conquer', 0, 4, 'Conquer Mars', 'Build a carrier, break their fleet and take what they know. The most powerful technology, and the hardest fight', null, [], 'carrier', { fork: 'mars', act: 1, when: () => S.raids >= 3, why: 'Live through three raids first' }],
  ['peace', 1, 4, 'Make peace', 'Send an envoy and win their trust, with gifts and with raids that hurt nobody. You gain a friend', null, [], 'envoy', { fork: 'mars', act: 1, when: () => S.raids >= 3, why: 'Live through three raids first' }],
  ['sealoff', 2, 4, 'Seal them off', 'Fill the road from Mars with mines. The raids stop for good, but everything they know is lost, and healing Earth will be harder', null, [], 'mines', { fork: 'mars', act: 1, when: () => S.raids >= 3, why: 'Live through three raids first' }],
  ['carrier', 0, 5, 'Carrier', 'Takes 12 interceptors to Mars', null, ['conquer', 'fighter', 'hauler'], 0, { m: 1.9, need: { defence: 6 } }],
  ['envoy', 1, 5, 'The envoy', 'Somebody brave, with a box of tea. Trust grows a little every day, and faster with gifts', null, ['peace'], 0, { m: 1.9, need: { life: 6 } }],
  ['mines', 2, 5, 'The minefield', 'Nine thousand small, patient machines', null, ['sealoff', 'gun'], 0, { m: 1.9, need: { industry: 6 } }],
  ['m_spoils', 0, 6, 'Martian engines', 'Taken from their shipyards', { speed: .25, power: 30, guard: .15 }, [], 'carrier', { auto: () => S.mars === 'ours', why: 'Take Mars', opt: 'conquer' }],
  ['m_friend', 1, 6, 'Martian friends', 'Their teachers arrive with crates of books', { lab: .2, hope: 6, pay: .5 }, [], 'envoy', { auto: () => S.mars === 'friend', why: 'Win their trust', opt: 'peace' }],
  ['m_quiet', 2, 6, 'The long quiet', 'People sleep through the night', { hope: 8, build: .2, rare: 2 }, [], 'mines', { auto: () => S.mars === 'sealed', why: 'Finish the minefield', opt: 'sealoff' }],
  ['m_city', 0, 7, 'A real city', 'You passed somebody today and did not know their name', { lab: .08, build: .08 }, [], 'main', { auto: () => S.pop >= 260, why: 'Reach 260 people on the Moon' }],
  ['m_league', 2, 7, 'League of worlds', 'Five flags, and an argument about the sixth', { pay: .5, colony: .15 }, [], 'port2', { auto: () => S.founded >= 5, why: 'Found five colonies' }],
  ['heal', 0, 8, 'Heal Earth', 'Clear the sky, then take everyone home', null, [], 'terra', { fork: 'end', act: 1, when: won, why: 'Settle things with Mars first' }],
  ['stars', 1, 8, 'Leave for the stars', 'Build one enormous ship, and go where nobody has been', null, [], 'starship', { fork: 'end', act: 1, when: won, why: 'Settle things with Mars first' }],
  ['stay', 2, 8, 'Make the Moon home', 'Put a sky over the crater. This is where you live now', null, [], 'sky', { fork: 'end', act: 1, when: won, why: 'Settle things with Mars first' }],
  ['terra', 0, 9, 'Terraforming', 'The way to clear Earth’s sky', null, ['heal'], 0, { m: 2.4, need: { life: 8, energy: 6 } }],
  ['starship', 1, 9, 'Starship', 'Two hundred metres long, and built to be a village', null, ['stars'], 0, { m: 2.4, need: { flight: 10, energy: 6 } }],
  ['sky', 2, 9, 'A sky for the Moon', 'A dome so wide that it has weather', null, ['stay'], 0, { m: 2.4, need: { life: 9, industry: 7 } }],
  ['m_green', 0, 10, 'First forests', 'You can see the green from here', { hope: 6 }, [], 'garden', { auto: () => S.green >= .4, why: 'Clear nearly half of Earth’s sky', opt: 'heal' }],
  ['m_keel', 1, 10, 'She has a name', 'They voted. It is a silly name', { hope: 6 }, [], 'starship', { auto: () => have('starship'), why: 'Build the starship', opt: 'stars' }],
  ['m_blue', 2, 10, 'The first blue morning', 'Everyone came outside to look', { hope: 6, pop: 120 }, [], 'sky', { auto: () => have('sky'), why: 'Build the sky', opt: 'stay' }],
  ['ark', 0, 11, 'Ark', 'Carries people home', null, ['m_green', 'seed'], 0, { m: .9 }],
  ['depart', 1, 11, 'Cast off', 'Say goodbye to the Moon', null, ['m_keel'], 'starship', { act: 1, end: 'stars', when: () => S.pop >= 200 && S.stock.H >= 200, why: 'Needs 200 people and 200 hydrogen' }],
  ['found', 2, 11, 'Founding day', 'Give the place a name', null, ['m_blue'], 'sky', { act: 1, end: 'home', when: () => S.pop >= 300 && S.hope >= 60, why: 'Needs 300 people and morale of 60' }]
]);
const LAYER = [85, 170, 260, 340, 540, 900, 1150, 1450, 1800, 2600, 3600, 4400, 5400, 6500, 8500], STORY = { carrier: 1050, envoy: 950, mines: 1050, terra: 1500, starship: 1500, sky: 1500, ark: 500 };
for (const k in TOPICS) { const t = TOPICS[k]; if (t.fx) t.d = `${t.d}. ${fxText(t.fx)}.${t.risk ? ` ${t.risk}.` : ''}`; else if (!/[.]$/.test(t.d)) t.d += '.'; t.c = t.auto || t.act ? 0 : STORY[k] || Math.round(LAYER[t.at[1]] * (t.m || 1) / 10) * 10; }
const studied = k => TOPICS[k] && !TOPICS[k].auto && !TOPICS[k].act, inTree = t => Object.keys(TOPICS).filter(k => TOPICS[k].t === t), level = t => inTree(t).filter(k => S.tech[k]).length;
const techs = () => Object.keys(S.tech).filter(studied).length;
const forkOf = f => Object.keys(TOPICS).filter(k => TOPICS[k].fork === f), taken = f => S.pick[f] || forkOf(f).find(k => S.tech[k]);
const shutOut = k => { const t = TOPICS[k], f = t.fork, o = f && taken(f); if (o && o !== k) return o; const p = t.opt && taken(TOPICS[t.opt].fork); if (p && p !== t.opt) return p; if (!t.fork) for (const r of t.req || []) if (TOPICS[r] && (TOPICS[r].act || TOPICS[r].opt)) { const x = shutOut(r); if (x) return x; } return ''; };
const costOf = k => Math.round(TOPICS[k].c * (k === 'terra' && S.mars === 'sealed' ? 1.5 : 1));
// Chapters: three to a tree, each ended by something you build.
const standing = k => have(k) + (S.arms[k] || 0) > 0;
const chapters = t => [4, 9, 14].filter(r => inTree(t).some(k => TOPICS[k].last && TOPICS[k].at[1] === r && standing(k))).length;
const mastered = t => LAB.includes(t) && inTree(t).some(k => TOPICS[k].last && TOPICS[k].at[1] === 14 && standing(k));
const nextLast = t => { const n = [4, 9, 14].find(r => !inTree(t).some(k => TOPICS[k].last && TOPICS[k].at[1] === r && standing(k))); return n === undefined ? [] : inTree(t).filter(k => TOPICS[k].last && TOPICS[k].at[1] === n && !shutOut(k)); };
const ERAS = ['Outpost', 'Settlement', 'Colony', 'City', 'Capital'], ERA_AT = [0, 6, 14, 26, 40];
const era = () => { const n = techs(); let e = 0; while (e < 4 && n >= ERA_AT[e + 1]) e++; return e; };

// Practice. Each step needs so much of the thing itself. Every third step is a choice.
const S1 = (n, d, fx) => ({ n, d, fx });
const TRACKS = {
  gun: { n: 'Gunnery', col: '#b13a22', unit: 'raiders shot down', p: 'gun', now: () => S.shot, at: [4, 10, 18, 28, 40, 55, 75, 100, 130], steps: [
    S1('Steady hands', 'Nobody shouts any more', { guard: .06 }), S1('Quick loaders', 'Eleven seconds, down from thirty', { heat: .15 }), [S1('Chain shots', 'Through one and into the next', { guard: .14 }), S1('Careful aim', 'Hit what matters', { raid: .06, soft: .08 })],
    S1('Night eyes', 'They see the engines first', { guard: .06 }), S1('Old hands', 'The new ones copy them', { learn: .15 }), [S1('Moth, the ace', 'Nobody knows the real name. Nobody has seen a miss', { guard: .18 }), S1('Rescue crews', 'They run towards it', { soft: .22 }), S1('Wreckers', 'Every wreck is a gift', { wreck: 1 })],
    S1('Iron nerves', 'Somebody was knitting', { hope: 3 }), S1('One shot, one ship', 'It is written on the wall', { guard: .1 }), [S1('The legend', 'They tell it on Mars, too', { guard: .35 }), S1('The warning', 'Some of them turn round', { raid: .15, delay: .15 })]] },
  dig: { n: 'Mining', col: '#cf6a34', unit: 'tonnes dug', p: 'mine', now: () => S.dug || 0, at: [200, 600, 1500, 4000, 10000, 24000, 50000, 90000, 150000], steps: [
    S1('Rich seams', 'You learn where to look', { mine: .06 }), S1('Safe props', 'Everyone comes back up', { hope: 2 }), [S1('Deep caverns', 'Big enough to live in', { pop: 50 }), S1('Wide galleries', 'Big enough to drive in', { mine: .15 })],
    S1('Good maps', 'No tunnel is dug twice', { store: 80 }), S1('Night drills', 'The rock is softer when it is cold', { mine: .08 }), [S1('A buried ship', 'Not yours. Not anyone’s', { build: .16 }), S1('A buried library', 'The shelves are the wrong height', { lab: .16 }), S1('A buried garden', 'Stone flowers, thousands of them', { hope: 7 })],
    S1('Clean ore', 'Half the slag', { price: .04 }), S1('The long face', 'Four kilometres, dead straight', { mine: .1 }), [S1('The Moon’s heart', 'It is still warm', { power: 45 }), S1('The old road', 'Somebody built it, and it goes somewhere', { speed: .3 })]] },
  fly: { n: 'Piloting', col: '#2f7f94', unit: 'flights landed', p: 'skiff', now: () => S.flown || 0, at: [4, 12, 28, 55, 95, 150, 230, 330, 450], steps: [
    S1('Soft landings', 'The coffee stays in the cup', { speed: .04 }), S1('Light fingers', 'Less throttle, same trip', { fuel: .1 }), [S1('Short cuts', 'Through the belt, not over it', { speed: .13 }), S1('Full holds', 'There is always room for one more crate', { hold: .22 })],
    S1('Good stories', 'Half of them are true', { odds: .06 }), S1('Second nature', 'They fly it asleep', { speed: .05 }), [S1('Slingers', 'Round the back of Jupiter and home for tea', { speed: .17 }), S1('Convoys', 'Six ships, one engine burning', { hold: .35 }), S1('Rescue pilots', 'Nobody gets left', { hope: 5, heal: .4 })],
    S1('Cold coasting', 'Engines off until Saturn', { fuel: .15 }), S1('Star sense', 'No charts needed', { speed: .08 }), [S1('Grey pilots', 'They have been everywhere, and they teach', { odds: .2, learn: .3 }), S1('Every port a home', 'Somebody waves on every world', { colony: .28 })]] },
  make: { n: 'Building', col: '#8a6a3f', unit: 'things built', p: 'shop', now: () => S.made || 0, at: [3, 7, 13, 20, 28, 37, 48, 60, 75], steps: [
    S1('Tidy benches', 'A place for every spanner', { build: .05 }), S1('Straight cuts', 'Less on the floor', { price: .03 }), [S1('Fast work', 'Good enough, today', { build: .14 }), S1('Fine work', 'Perfect, on Thursday', { price: .06 })],
    S1('Thick doors', 'Somebody finally tested one', { soft: .06 }), S1('Two shifts', 'The bench never goes cold', { build: .07 }), [S1('A master builder', 'Points at things, and they are built', { build: .2 }), S1('Beautiful things', 'It did not need to be this lovely', { hope: 7 }), S1('Spare rooms', 'You can always use one', { pop: 60 })],
    S1('No waste', 'The bins are empty', { price: .04 }), S1('Sure hands', 'Measured by eye', { build: .08 }), [S1('Never build twice', 'It lasts', { price: .12 }), S1('The monument', 'It does nothing at all', { hope: 13 })]] }
};
const stepOf = (t, i) => { const s = TRACKS[t].steps[i]; return Array.isArray(s) ? (S.prac[t][i] >= 0 ? s[S.prac[t][i]] : null) : s; };
const reached = t => TRACKS[t].at.filter(a => TRACKS[t].now() >= a).length;

// Command points: one for every request you finish. Each branch is seven steps deep, and the fourth is a choice.
const CMDCOST = [1, 1, 2, 2, 3, 3, 4];
const BRANCH = {
  lead: { n: 'Leadership', col: '#d2401f', steps: [S1('Known by name', 'Theirs, not yours', { hope: 3 }), S1('Walk the floors', 'You turn up, every day', { build: .06, mine: .06 }), S1('Good teachers', 'You pick the patient ones', { learn: .3 }), [S1('Lead from the front', 'You take the first watch', { guard: .18 }), S1('Listen first', 'It takes longer. It lasts longer', { hope: 7 })], S1('Another chair', 'The table was too small anyway', { crew: 1, hope: 2 }), S1('Everyone pulls', 'You no longer have to ask', { mine: .1, lab: .1, build: .1 }), S1('One crew', 'They would do it without you now', { hope: 9, learn: .5 })] },
  trade: { n: 'Trade', col: '#c98a1c', steps: [S1('Fair prices', 'You write them on the wall', { price: .04 }), S1('Good credit', 'People remember who paid', { pay: .3 }), S1('Deep shelves', 'Buy when it is cheap', { store: 120 }), [S1('Free ports', 'Nobody pays to land', { colony: .22 }), S1('Company ships', 'Everybody pays to land', { hold: .45 })], S1('A quiet supplier', 'Do not ask where from', { rare: 1 }), S1('Bulk orders', 'The price is on the back', { price: .08 }), S1('The exchange', 'Every world’s prices are set here', { pay: 1, price: .05 })] },
  secret: { n: 'Secrecy', col: '#6d5a7a', steps: [S1('Quiet lamps', 'You go dark at night', { delay: .08 }), S1('False names', 'On paper, there is no gun crew', { raid: .05 }), S1('Friends in odd places', 'They owe you', { odds: .1 }), [S1('Spies on Mars', 'You know what they had for breakfast', { raid: .14 }), S1('False trails', 'They are looking on the far side', { delay: .22 })], S1('Borrowed notes', 'You will give them back', { lab: .14 }), S1('Hidden rooms', 'Not on any plan', { soft: .18, pop: 30 }), S1('The unseen base', 'They fly straight over it', { raid: .22 })] }
};
const spent = () => Object.keys(BRANCH).reduce((a, b) => a + S.cmdt[b].reduce((x, _, i) => x + CMDCOST[i], 0), 0), points = () => S.done + (S.extra || 0) - spent();
function buyCmd(b, o = 0) { const i = S.cmdt[b].length; if (i > 6 || points() < CMDCOST[i]) return false; S.cmdt[b].push(o); dirty(); fx.on('tech'); return true; }

// Officer skills: a point for every promotion. They count while the officer is at a post and well.
const SKILLS = {
  guard: [['Sharpshooter', S1('Cold eye', '', { guard: .05 }), S1('Two at once', '', { guard: .06 }), S1('Engine shots', '', { raid: .05 }), S1('Patient', '', { guard: .08 }), S1('Never misses', '', { guard: .14 })], ['Drill sergeant', S1('Loud voice', '', { soft: .06 }), S1('Early mornings', '', { learn: .15 }), S1('Fire drills', '', { soft: .1 }), S1('Proud unit', '', { hope: 4 }), S1('Everyone home', '', { soft: .18 })]],
  mining: [['Prospector', S1('Good nose', '', { mine: .05 }), S1('Reads the rock', '', { mine: .06 }), S1('Old maps', '', { store: 60 }), S1('Lucky pick', '', { mine: .08 }), S1('Finds the rare', '', { rare: 1 })], ['Foreman', S1('Fair shifts', '', { hope: 2 }), S1('Big trucks', '', { mine: .05 }), S1('Wide roads', '', { colony: .08 }), S1('Clean yard', '', { price: .04 }), S1('No accidents', '', { hope: 6 })]],
  build: [['Inventor', S1('Odd sketches', '', { build: .05 }), S1('Spare parts', '', { price: .03 }), S1('Odder sketches', '', { lab: .06 }), S1('Works first time', '', { build: .1 }), S1('One of a kind', '', { power: 25 })], ['Shipwright', S1('Good welds', '', { hold: .08 }), S1('Light frames', '', { speed: .06 }), S1('Tuned engines', '', { fuel: .1 }), S1('Big yards', '', { build: .1 }), S1('Fast ships', '', { speed: .15 })]],
  lab: [['Thinker', S1('Long walks', '', { lab: .05 }), S1('Good questions', '', { lab: .06 }), S1('Late nights', '', { lab: .06 }), S1('Big idea', '', { lab: .08 }), S1('Genius', '', { lab: .14 })], ['Healer', S1('Kind word', '', { heal: .25 }), S1('Clean hands', '', { grow: .15 }), S1('House calls', '', { hope: 3 }), S1('Steady stitches', '', { soft: .08 }), S1('Saves everyone', '', { pop: 50 })]]
};
const skillPts = c => c.rk - (c.sk ? c.sk[0] + c.sk[1] : 0);
function buySkill(c, b) { c.sk = c.sk || [0, 0]; if (skillPts(c) < 1 || c.sk[b] >= 5) return; c.sk[b]++; dirty(); fx.on('tech'); }

// Adding it all up. The totals are worked out again on every tick, and after any change.
let MODS = null; const dirty = () => { MODS = null; };
function addUp() {
  const m = {}, add = f => { for (const k in f) m[k] = (m[k] || 0) + f[k]; };
  for (const k in S.tech) { const t = TOPICS[k]; if (t && t.fx && (!ITEMS[k] || standing(k))) add(t.fx); }
  for (const t in TRACKS) for (let i = 0; i < S.prac[t].length; i++) { const s = stepOf(t, i); if (s) add(s.fx); }
  for (const b in BRANCH) S.cmdt[b].forEach((o, i) => { const s = BRANCH[b].steps[i]; add((Array.isArray(s) ? s[o] : s).fx); });
  for (const c of S.crew) if (c.sk && c.post && fit(c)) c.sk.forEach((n, b) => { for (let i = 0; i < n; i++) add(SKILLS[c.job][b][i + 1].fx); });
  for (const [k, top] of [['price', .55], ['fuel', .8], ['soft', .8], ['raid', .55], ['life', .7], ['heat', .75]]) if (m[k] > top) m[k] = top;
  return MODS = m;
}
const mod = k => (MODS || addUp())[k] || 0;
const wallOf = () => 5 * (S.arms.shield || 0) + mod('wall');
const maxOf = k => k === 'fighter' && have('hangar') ? 36 : ITEMS[k].max;

// --- Research: what is open, what is in the way, and the plan
function reqBlock(r) { if (r.startsWith('any:')) { const f = r.slice(4), o = taken(f); return o && S.tech[o] ? '' : o ? `Needs ${TOPICS[o].n.toLowerCase()}` : `Needs a choice: ${FORKS[f].toLowerCase()}`; } return S.tech[r] ? '' : `Needs ${TOPICS[r].n.toLowerCase()}`; }
function topicBlock(k) {
  const t = TOPICS[k]; if (S.tech[k]) return 'Done';
  const o = shutOut(k); if (o) return `Closed, because you chose ${TOPICS[o].n.toLowerCase()}`;
  for (const r of t.req || []) { const b = reqBlock(r); if (b) return b; }
  for (const n in t.need || {}) if (level(n) < t.need[n]) return `Needs ${t.need[n]} ${TREES[n].n} technologies (you have ${level(n)})`;
  if (t.auto) return t.why; return t.when && !t.when() ? t.why : '';
}
const canStudy = k => studied(k) && !topicBlock(k) && !(TOPICS[k].hide && TOPICS[k].hide());
// The plan: technologies to work through in order. Asking for a distant one adds everything on the way to it, except choices, which stay yours.
function plan(k, seen = {}) {
  if (S.tech[k] || S.topic === k || S.plan.includes(k) || seen[k] || shutOut(k) || !studied(k)) return; seen[k] = 1; const t = TOPICS[k];
  if (t.fork) S.plan = S.plan.filter(o => TOPICS[o].fork !== t.fork);
  (t.req || []).forEach(r => { if (!r.startsWith('any:')) plan(r, seen); else { const o = taken(r.slice(4)) || S.plan.find(q => TOPICS[q].fork === r.slice(4)); if (o) plan(o, seen); else forkOf(r.slice(4)).slice(0, 1).forEach(q => (TOPICS[q].req || []).slice(0, 1).forEach(z => plan(z, seen))); } });
  for (const n in t.need || {}) { const known = () => inTree(n).filter(q => S.tech[q] || q === S.topic || S.plan.includes(q)).length; for (const q of inTree(n).filter(q => q !== k && studied(q) && !TOPICS[q].last && !TOPICS[q].fork && !TOPICS[q].hide && !(TOPICS[q].when && !TOPICS[q].when())).sort((a, b) => TOPICS[a].at[1] - TOPICS[b].at[1] || TOPICS[a].c - TOPICS[b].c)) if (known() < t.need[n]) plan(q, seen); }
  S.plan.push(k);
}
function startTopic(k) { S.topic = k; S.plan = S.plan.filter(o => o !== k); const f = TOPICS[k].fork; if (f) { S.pick[f] = k; S.plan = S.plan.filter(o => !shutOut(o)); } }
function nextTopic() { if (S.topic) return; S.plan = S.plan.filter(k => !S.tech[k]); const k = S.plan.find(k => !topicBlock(k)); if (k) startTopic(k); }
function studyNow(k) { if (!canStudy(k)) return; if (S.topic && S.topic !== k) S.plan.unshift(S.topic); startTopic(k); }
function learnTopic(k) { S.tech[k] = 1; dirty(); }
// A decision in the story tree, made on the spot.
function decide(k) {
  const t = TOPICS[k]; if (!t.act || topicBlock(k)) return; learnTopic(k); if (t.fork) S.pick[t.fork] = k; fx.on('tech', k);
  if (t.end) { S.over = { win: 1, end: t.end }; fx.on('win'); return; }
  if (k === 'conquer' || k === 'sealoff' || k === 'peace') { S.trust = S.trust || 0; }
  cheer(3); news({ conquer: 'You have chosen war. Learn to build a carrier.', peace: 'You have chosen peace. Someone will have to go and say so.', sealoff: 'You have chosen a wall. It will take a great many mines.', heal: 'You are going home. First, Earth has to be able to hold you.', stars: 'You are leaving. It will take the biggest ship anyone has ever built.', stay: 'You are staying. The Moon will need a sky.' }[k], 1, 'good', k);
}
const GIFT = { Ti: 45, Al: 45, Cu: 15 };
function gift() { if (!S.tech.envoy || won() || !can(GIFT)) return; pay(GIFT); S.trust = Math.min(100, S.trust + 13); fx.on('built'); stepTrust(0); }
function stepTrust(d) { if (!S.tech.envoy || won()) return; S.trust = Math.min(100, (S.trust || 0) + .4 * d); if (S.trust >= 100) marsEnd('friend'); }
function marsEnd(how) {
  S.mars = how; S.marsAt = S.day; dirty();
  if (how === 'sealed') { S.last = 2; S.nextRaid = 0; gain('Cr', 80); gain('Ag', 50); gain('U', 50); news('The last mine is in place. Six raiders try the road and none get through. The rest turn round and go home, and there will be no more raids. The wrecks were carrying 80 chromium, 50 silver and 50 uranium.', 1, 'good', 'mines'); }
  else { S.known.mars = 1; S.last = 1; S.nextRaid = S.day + 45; if (how === 'friend') S.col.mars = { pop: 30, stock: {}, since: S.day, sick: 0, immune: 1 }, news('Mars has signed, and your ships can now trade there. Their old admiral has not, and has stolen what is left of the fleet. Expect one last raid, a big one.', 1, 'good', 'envoy'); }
  fx.on('win');
}
function stepStory(d) {
  for (const k of inTree('story')) if (TOPICS[k].auto && !S.tech[k] && !shutOut(k) && TOPICS[k].auto()) { learnTopic(k); cheer(3); news(`${TOPICS[k].n}. ${TOPICS[k].d}`, 1, 'good', k); fx.on('tech', k); }
  for (const t in TRACKS) while (S.prac[t].length < reached(t)) { const i = S.prac[t].length, s = TRACKS[t].steps[i]; S.prac[t].push(Array.isArray(s) ? -1 : 0); dirty(); if (Array.isArray(s)) S.evq.push({ id: 'skill', t, i }); else news(`${TRACKS[t].n}: ${s.n.toLowerCase()}. ${fxText(s.fx)}.`, 0, 'good'); }
  if (mod('rare')) for (const e in RARE) gain(e, .07 * mod('rare') * d);
  stepTrust(d);
  if (have('anti') && S.day > (S.slip || 0)) { if (S.slip) S.evq.push({ id: 'breach' }); S.slip = S.day + rnd(70, 150); }
}
function treesStart() { S.pick = {}; S.prac = { gun: [], dig: [], fly: [], make: [] }; S.cmdt = { lead: [], trade: [], secret: [] }; S.trust = 0; S.extra = 0; S.dug = 0; S.flown = 0; dirty(); }
