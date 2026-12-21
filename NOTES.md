# Notes — The Night Archivist's Study

Entry for make.fun `best-escape-room-game-20261221-1600`
("Make the best escape room game").

## Design intent

- **One room, one frame.** The whole study is always on screen: bookshelf,
  moonlit window, stopped clock, the four-moons painting, desk, vent, fern,
  sleeping cat, and the door with its three labelled locks. Close-up panels
  (keypad, dial, door) open over the room without ever leaving it, so every
  screenshot shows the room, the locks and the inventory at once.
- **Three locks, three kinds of thinking.** Lock I is a found-object chain
  (desk drawer → screwdriver → vent → brass key). Lock II is a clue hidden
  in plain sight (clock stopped at 8:17 + four painted moons, read in the
  order the desk note gives: 8174). Lock III is a concealed note (slide the
  painting → niche → torn note → dial 12-7-19). The painting is read twice,
  for two different locks — the room's parts answer each other.
- **Feedback with weight.** Hover highlights with name tags, a message line
  that narrates every discovery, lock chips in the HUD turning green,
  inventory slots filling, synthesised clicks / keypad beeps / dial ratchet /
  unlock chimes, a shaking keypad on a wrong code.
- **Hint only once stalled.** The hint button stays locked for the first
  30 seconds or six moves, then gives one staged hint per press, always for
  the earliest unsolved step.
- **Original everything.** Art is procedural canvas painting (gradients and
  shapes, no images), sound is a WebAudio synth (no audio files), names and
  story are invented for this entry. No libraries, no network requests.

## Screenshot states

`game/index.html?shot=start|keypad|dial|win` sets deterministic states
(frozen timer/moves) for the four screenshots in `screenshots/`, taken as
real 1280×720 browser renders. Without the parameter the game starts fresh.

## Files

See the Layout section of README.md. `vendor/makefun-game.ts` is the kit's
copy, unchanged; `main.ts` copies `game/` + `screenshots/` to the output
directory (`/output`, or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
with `buildDossier`.
