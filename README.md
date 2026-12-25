# Regolith

A strategy game about the last moonbase, in the spirit of Millennium 2.2 on the Amiga. It has its own name, art, text and code.

It is a plain web page with nothing to build. Open `index.html` through any web server, or turn on GitHub Pages for the main branch.

- `rules.js`: the game itself, with no drawing in it. Power, ships, raids and the clock.
- `trees.js`: all five kinds of tree. Research and story are in `TOPICS`, practice in `TRACKS`, command points in `BRANCH`, officer skills in `SKILLS`. Every bonus is a number in `STATS`.
- `events.js`, `people.js`: event cards, officers, morale, decrees, requests and mysteries.
- `needs.js`: what is waiting on the player (the badges, the list and the automatic pause) and how far through the game they are.
- `light.js`: mountains, ground, planets, and the light and shadow put on every building.
- `art.js`, `base.js`: everything else drawn. `KIT` in `base.js` has one picture for each technology.
- `ui.js`, `style.css`: panels, touch controls, sound and saving. Saves stay in the player's browser.
- `test/`: `node test/bot.js 40 1` plays 40 whole games to check the balance. The other tests need Playwright and Chrome, and `test/shot.js` holds their paths.
