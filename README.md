# The Night Archivist's Study

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zalana28/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zalana28/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

A complete escape-room game in a single lamplit frame. You are locked in the
Night Archivist's study — bookshelf, moonlit window, a clock that stopped at
8:17, a painting of four moons, a sleeping cat — and the only way out is a
door with **three very different locks**: a brass deadbolt, a four-digit
keypad, and a rotary dial. Every answer is hidden in plain sight somewhere
in the room; each part of the room answers another.

Everything is drawn procedurally on a canvas (no image files), every sound is
synthesised with WebAudio (no audio files), and the game runs fully offline
from its own static files.

## How to play

- **Mouse:** click anything that catches your eye — the desk, the vent, the
  clock, the painting, the door. Hovering names each hotspot. Found items
  collect in the **inventory** bar at the bottom; click an item to examine it.
- **Keyboard:** `H` for a hint, `R` to restart, `Esc` to close a panel.
  On the keypad, type the digits. On the dial, arrow keys turn it and
  `Enter` sets a mark. Tab reaches every hotspot.
- **Hints** unlock only once the room has stalled (30 seconds, or six moves),
  then advance one stage at a time, always pointing at the earliest unsolved
  step.
- The timer and move counter run from the moment the door clicks shut;
  escaping shows your time, moves and hints used.

## The puzzle chain (spoiler-light)

1. **Lock I — brass deadbolt.** Archivists keep tools where they work, and
   somebody screwed something shut in this room. Behind it glints something
   brass.
2. **Lock II — keypad.** The desk note gives the order to read the room in:
   *hour · minute · then the moons*. The stopped clock and the painting hold
   the numbers — the clue has been on the wall the whole time.
3. **Lock III — rotary dial.** The painting gave you the moons. What else is
   a painting for, in a room like this? Slide it.

Open all three, turn the handle, step over the cat.

## Run it

Play in a desktop browser by serving the static files:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` and writes the dossier,
Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page: HUD, hotspots, inventory bar, panels.
- `game/src/room-art.js` — the whole room, drawn procedurally on canvas.
- `game/src/puzzle-state.js` — locks, clue chain, items, staged hints.
- `game/src/panels.js` — close-ups: door locks, keypad, rotary dial.
- `game/src/audio.js` — WebAudio synth: clicks, ratchet, unlock chime.
- `game/src/main.js` — game flow, interactions, keyboard, screenshot states.
- `main.ts` + `vendor/makefun-game.ts` — the make.fun hand-in program.
- `screenshots/` — four real renders (`?shot=start|keypad|dial|win`).
