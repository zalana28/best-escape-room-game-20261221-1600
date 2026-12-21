// Puzzle rules for The Night Archivist's Study: the three locks, the clue
// chain that opens them, the inventory items, and the staged hints.
// Pure data + pure functions — main.js owns the mutable game state.

// The clue hidden in plain sight: the wall clock stopped at 8:17 and the
// painting over the desk holds four crescent moons. The desk note tells the
// player the order to read them in, so the keypad code is worked out, never
// guessed: hour, minute, moons -> 8 17 4.
export const CLOCK_TIME = { hour: 8, minute: 17 };
export const PAINTING_MOONS = 4;
export const KEYPAD_CODE = "8174";

// The rotary dial on the door. Its combination is on the torn note hidden in
// the niche behind the painting, so the painting must be read twice: once
// for the moons, once for what it conceals.
export const DIAL_COMBINATION = [12, 7, 19];
export const DIAL_MAX = 39;

export const LOCKS = [
  { id: "brass", numeral: "I", name: "Brass deadbolt", short: "BRASS KEY",
    how: "A heavy brass keyhole. The key is somewhere in this room." },
  { id: "keypad", numeral: "II", name: "Keypad bolt", short: "KEYPAD",
    how: "Four digits. The room itself remembers them." },
  { id: "dial", numeral: "III", name: "Rotary dial bolt", short: "DIAL",
    how: "Three marks on a numbered dial, entered in order." },
];

export const ITEMS = {
  screwdriver: { name: "Screwdriver", icon: "🪛",
    blurb: "A flat-head screwdriver from the desk drawer. Something in here is screwed shut." },
  brassKey: { name: "Brass key", icon: "🗝️",
    blurb: "Heavy, warm from the vent. It fits Lock I, the brass deadbolt." },
  tornNote: { name: "Torn note", icon: "📜",
    blurb: "Hidden behind the painting. It reads: “Dial — twelve, seven, nineteen.”" },
  magnifier: { name: "Magnifier", icon: "🔍",
    blurb: "The archivist's magnifying glass. The small print in this room rewards a closer look." },
};

// Hints unlock only once the room has stalled (see main.js) and then advance
// one stage per request, always pointing at the earliest unsolved step.
export function nextHint(state) {
  if (!state.items.screwdriver) return "Start with the desk. Archivists keep tools where they work — try the drawer.";
  if (!state.items.brassKey) return "The vent low on the left wall is held by four screws. Your screwdriver fits them.";
  if (!state.locks.brass) return "You hold the brass key. Click the door and use it on Lock I.";
  if (!state.locks.keypad) return "The desk note says: “the hour the clock stopped, its minute, then the moons.” Look at the clock, then count the crescents in the painting.";
  if (!state.items.tornNote) return "The painting gave you the moons. What else is a painting for, in a room like this? Slide it aside.";
  if (!state.locks.dial) return "Read the torn note, then turn the door's dial to each mark in order and press SET MARK after each one.";
  return "All three locks are open. Click the door handle and walk out.";
}

export function createState() {
  return {
    items: { screwdriver: false, brassKey: false, tornNote: false, magnifier: false },
    locks: { brass: false, keypad: false, dial: false },
    seen: { deskNote: false, clock: false, painting: false, niche: false, vent: false },
    moves: 0,
    hintsUsed: 0,
    startedAt: Date.now(),
    escaped: false,
    frozenSeconds: null, // set by ?shot= states so screenshots are deterministic
  };
}

export function openLockCount(state) {
  return LOCKS.filter((lock) => state.locks[lock.id]).length;
}

export function allLocksOpen(state) {
  return openLockCount(state) === LOCKS.length;
}
