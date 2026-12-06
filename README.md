# The Lighthouse Keeper's Last Night

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Idnafaa/point-and-click-game-2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Idnafaa/point-and-click-game-2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Entered in [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) on [make.fun](https://make.fun/).

An original point-and-click adventure in pure HTML/CSS/JS, offline from
static files under `game/`. You are Mira, the lighthouse keeper's
apprentice, alone on Gull Rock in a storm: the great lamp is dark and the
mail ship is due past the reef at midnight.

## The game

- 5 painted canvas scenes: Cottage, Jetty, Storeroom, Lighthouse Stairs, Lamp Room.
- A walking keeper with a hand lantern, glowing named hotspots, a dialogue
  bar, an inventory strip (click an item to take it in hand, then click a
  hotspot to use it; click an item twice to look at it), and a night clock
  that ticks toward midnight as you act.
- Puzzle chain: brass key + matchbox + dried fish (cottage) → the fish
  trades the jetty cat for the rope → brass key opens the storeroom → oil
  can + spare wick → fill the can at the jetty oil barrel → rope on the
  stair beam to swing the rotted gap → lamp room: wick in, oil in, strike
  a match → the lamp lights, the ship turns safe. Ending screen;
  finishable in about 5 minutes.
- Procedural WebAudio sounds (unlock, pour, meow, thunder, strike,
  fanfare); no external assets, no network requests. Lightning flashes
  over the outdoor scenes on a fixed pulse, so screenshots stay stable.
- 4 screenshots in `screenshots/`, real staged renders of the game's own
  code (`?shot=` scenes in shots.json), each under 256 KiB.

## Play it

```
node serve.ts        # then open http://localhost:8080
```

Keys: H hint, Esc put an item back, R restart. `?shot=cottage|jetty|
storeroom|stairs|lamp|end` stages a mid-game state for screenshots.

## Hand-in

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` into
`$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` there with the vendored
make.fun library:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Layout: `game/src/data.js` holds the world (items, scenes, dialogue,
hints) as plain data; `game/src/art.js` paints every scene; `game/src/
sound.js` synthesises every effect; `game/src/engine.js` is the Night
class that runs the game.
