// The Night Archivist's Study — game flow: hotspots over the painted room,
// inventory, the three-lock puzzle chain, timer, staged hints, keyboard
// play, and the deterministic ?shot= states used for screenshots.

import { drawRoom } from "./room-art.js";
import { sfx } from "./audio.js";
import {
  DIAL_COMBINATION, ITEMS, KEYPAD_CODE, LOCKS, allLocksOpen, createState, nextHint, openLockCount,
} from "./puzzle-state.js";
import { showDialPanel, showDoorPanel, showKeypadPanel, showReadingPanel, showWinPanel } from "./panels.js";

const stage = document.getElementById("stage");
const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const messageEl = document.getElementById("message");
const inventoryEl = document.getElementById("inventory");
const lockStatusEl = document.getElementById("lock-status");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");
const hintBtn = document.getElementById("hint-btn");
const panel = document.getElementById("panel");
const hotspotsEl = document.getElementById("hotspots");

let state = createState();
let openPanelKind = null;   // "door" | "keypad" | "dial" | "reading" | "win" | null
let panelKeys = null;       // keyboard hooks returned by keypad/dial panels

// ---------- scaling: the stage is authored at 1280x720 ----------
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginLeft = `${Math.max(0, (window.innerWidth - 1280 * scale) / 2)}px`;
  stage.style.marginTop = `${Math.max(0, (window.innerHeight - 720 * scale) / 2)}px`;
}
window.addEventListener("resize", fitStage);
fitStage();

// ---------- helpers ----------
function say(html) { messageEl.innerHTML = html; }
function countMove() {
  state.moves += 1;
  movesEl.textContent = `${state.moves} move${state.moves === 1 ? "" : "s"}`;
  refreshHintButton();
}
function elapsedSeconds() {
  if (state.frozenSeconds !== null) return state.frozenSeconds;
  return Math.floor((Date.now() - state.startedAt) / 1000);
}
function formatTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
setInterval(() => { timerEl.textContent = formatTime(elapsedSeconds()); }, 250);

function renderLockStatus() {
  lockStatusEl.innerHTML = "";
  for (const lock of LOCKS) {
    const chip = document.createElement("div");
    chip.className = "lock-chip" + (state.locks[lock.id] ? " open" : "");
    chip.innerHTML = `<span class="dot"></span>${lock.numeral} ${lock.short}${state.locks[lock.id] ? " ✓" : ""}`;
    lockStatusEl.append(chip);
  }
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  const owned = Object.keys(ITEMS).filter((id) => state.items[id]);
  for (let i = 0; i < 4; i++) {
    const slot = document.createElement("button");
    const id = owned[i];
    if (id) {
      slot.className = "slot filled";
      slot.innerHTML = `<span class="icon">${ITEMS[id].icon}</span>${ITEMS[id].name}`;
      slot.title = ITEMS[id].name;
      slot.addEventListener("click", () => examineItem(id));
    } else {
      slot.className = "slot";
      slot.innerHTML = `<span class="icon">·</span>empty`;
      slot.disabled = true;
    }
    inventoryEl.append(slot);
  }
}

function refresh() { renderLockStatus(); renderInventory(); refreshHintButton(); }

function examineItem(id) {
  sfx.click();
  const extra = id === "tornNote"
    ? "“<b>Dial — twelve, seven, nineteen.</b>”"
    : id === "brassKey" ? "Click the door, then <b>Use key</b> on Lock I." : null;
  openReading({
    title: `${ITEMS[id].icon} ${ITEMS[id].name}`,
    body: [ITEMS[id].blurb],
    note: extra,
  });
}

function gainItem(id, message) {
  state.items[id] = true;
  sfx.pickup();
  say(message);
  refresh();
}

// ---------- panels ----------
function closePanel() {
  panel.hidden = true;
  openPanelKind = null;
  panelKeys = null;
}
function openReading(opts) {
  openPanelKind = "reading";
  panelKeys = null;
  showReadingPanel(panel, opts, closePanel);
}
function openDoor() {
  openPanelKind = "door";
  panelKeys = null;
  showDoorPanel(panel, state, {
    close: closePanel,
    openLock: (id) => {
      if (id === "brass") useBrassKey();
      else if (id === "keypad") openKeypad();
      else openDial();
    },
    escape: escapeRoom,
  });
}
function openKeypad(initialEntry = "") {
  openPanelKind = "keypad";
  panelKeys = showKeypadPanel(panel, state, {
    close: closePanel,
    beep: () => sfx.keypadBeep(),
    initialEntry,
    submit: (entry) => {
      countMove();
      if (entry === KEYPAD_CODE) {
        state.locks.keypad = true;
        sfx.unlock();
        say("<b>Lock II opens</b> with a deep electronic clunk. The clock, the moons — the room remembered for you.");
        refresh();
        setTimeout(openDoor, 650);
        return true;
      }
      sfx.denied();
      say("The keypad buzzes red. Wrong four digits — the clue is in plain sight, somewhere in this room.");
      return false;
    },
  });
}
function openDial(initial = {}) {
  openPanelKind = "dial";
  panelKeys = showDialPanel(panel, state, {
    close: closePanel,
    tick: () => sfx.dialTick(),
    setMark: () => sfx.dialSet(),
    initialValue: initial.value ?? 0,
    initialMarks: initial.marks || [],
    submit: (marks) => {
      countMove();
      if (marks.every((mark, i) => mark === DIAL_COMBINATION[i])) {
        state.locks.dial = true;
        sfx.unlock();
        say("<b>Lock III opens.</b> Twelve, seven, nineteen — the dial settles and the bolt draws back.");
        refresh();
        setTimeout(openDoor, 650);
        return true;
      }
      sfx.denied();
      say("The dial spins free and resets. Those three marks were not the combination.");
      return false;
    },
  });
}

function useBrassKey() {
  countMove();
  if (!state.items.brassKey) {
    sfx.denied();
    say("Lock I wants a heavy <b>brass key</b>. You don't have one — yet. Something in this room is screwed shut.");
    return;
  }
  state.locks.brass = true;
  sfx.unlock();
  say("<b>Lock I opens.</b> The brass key turns like it was oiled yesterday. Two locks to go.");
  refresh();
  openDoor();
  if (allLocksOpen(state)) say("<b>All three locks are open.</b> Turn the handle and walk out.");
}

function escapeRoom() {
  if (!allLocksOpen(state)) return;
  state.escaped = true;
  state.frozenSeconds = elapsedSeconds();
  sfx.creak();
  setTimeout(() => sfx.escape(), 350);
  say("<b>You escaped the Night Archivist's Study.</b>");
  refresh();
  openPanelKind = "win";
  showWinPanel(panel, {
    time: formatTime(state.frozenSeconds),
    moves: state.moves,
    hints: state.hintsUsed,
  }, restart);
}

// ---------- room interactions ----------
const interactions = {
  bookshelf() {
    countMove(); sfx.click();
    openReading({
      title: "📚 The archive shelves",
      body: [
        "Five shelves of ledgers, atlases and almanacs, every spine labelled by year. One shelf is all moon charts — the archivist clearly had a theme.",
        state.items.magnifier
          ? "Through the magnifier, a pencilled margin note: “<i>she counts moons the way others count sheep.</i>”"
          : "The smallest labels are too fine to read from here. A magnifier would help.",
      ],
    });
    say("Five shelves of the archivist's life's work. Beautiful — and, so far, not a key.");
  },
  window() {
    countMove(); sfx.click();
    openReading({
      title: "🌙 The window",
      body: [
        "A real moon over real rooftops, and a drop that would end the evening badly. The latch is painted shut anyway.",
        "Whatever opens this room, it opens from the inside — the door, and its three locks.",
      ],
    });
    say("Painted shut, and three floors up. The door is the way out.");
  },
  clock() {
    countMove(); sfx.click();
    state.seen.clock = true;
    openReading({
      title: "🕗 The stopped clock",
      body: ["The hands froze at <b>8:17</b> — hour hand just past eight, minute hand on the seventeen. No ticking. It stopped, or it was stopped, at exactly that moment."],
      note: state.seen.deskNote ? "Desk note: “<b>hour · minute · then the moons</b>.”" : null,
    });
    say("The clock stopped at <b>8:17</b>. In a locked room, a stopped clock is never just a stopped clock.");
  },
  painting() {
    countMove(); sfx.click();
    if (!state.seen.painting) {
      state.seen.painting = true;
      openReading({
        title: "🖼️ “Four Moons Over the Archive”",
        body: [
          "Four crescent moons arc over a tiny tower with one lit window. It is signed, dated — and hung very slightly crooked.",
          "Four moons. The desk note mentioned moons…",
        ],
        buttons: [["Slide the painting aside", () => revealNiche(), true]],
      });
      say("<b>Four crescent moons</b> over a tower. And the frame sits crooked, as if it moves.");
    } else if (!state.seen.niche) {
      revealNiche();
    } else if (!state.items.tornNote) {
      takeNote();
    } else {
      openReading({
        title: "🖼️ The niche behind the painting",
        body: ["Empty now, except for dust in the shape of a folded note. The painting hangs crooked beside it."],
      });
      say("The niche is empty. Its note is in your inventory.");
    }
  },
  desk() {
    countMove();
    if (!state.items.screwdriver) {
      sfx.drawer();
      state.seen.deskNote = true;
      gainItem("screwdriver",
        "The top drawer slides open: a <b>screwdriver</b>, and the archivist's note — “<b>hour · minute · then the moons</b>.”");
      openReading({
        title: "🗄️ The desk drawer",
        body: ["Inside: a flat-head screwdriver, a spare candle, and a note in a careful hand."],
        note: "“<b>hour · minute · then the moons</b>”",
      });
    } else {
      sfx.click();
      state.seen.deskNote = true;
      openReading({
        title: "🗄️ The desk",
        body: [
          "Ledger, inkwell, a cooling cup of tea, and the note you have already read.",
          state.items.magnifier ? "" : "The magnifying glass by the lamp might be worth taking — click it directly.",
        ].filter(Boolean),
        note: "“<b>hour · minute · then the moons</b>”",
      });
      say("The desk note again: “<b>hour · minute · then the moons</b>.”");
    }
  },
  magnifier() {
    if (state.items.magnifier) return;
    countMove();
    gainItem("magnifier", "You take the <b>magnifier</b>. Small print, beware.");
  },
  vent() {
    countMove();
    if (state.items.brassKey) {
      sfx.click();
      say("The vent gapes empty. Its cover leans against the wall where you left it.");
      return;
    }
    if (!state.items.screwdriver) {
      sfx.click();
      openReading({
        title: "🔩 The vent",
        body: ["A steel vent cover, held by four flat-head screws. Something glints behind the slats — something brass."],
      });
      say("Four screws, and a brass glint behind the slats. You need a <b>screwdriver</b>.");
      return;
    }
    state.seen.vent = true;
    sfx.screws();
    setTimeout(() => gainItem("brassKey",
      "Four screws out, cover off — and taped inside the vent, a heavy <b>brass key</b>. Lock I, presumably."), 480);
    say("The screws turn easily. Behind the cover…");
  },
  door() {
    countMove(); sfx.click();
    if (state.escaped) return;
    openDoor();
    const open = openLockCount(state);
    say(open === 3
      ? "<b>All three locks are open.</b> Turn the handle and walk out."
      : `Three locks: <b>${open} of 3 open</b>. Brass key, keypad, dial — each answers to a different part of the room.`);
  },
  cat() {
    countMove(); sfx.catPurr();
    say("The archivist's cat opens one eye, judges you, and goes back to sleep. It has never once worried about locks.");
  },
  plant() {
    countMove(); sfx.click();
    say("A fern, thriving. Under the pot: a saucer, some soil, and no key. You checked. Thoroughly.");
  },
};

function revealNiche() {
  state.seen.niche = true;
  sfx.creak();
  openReading({
    title: "🖼️ Behind the painting",
    body: ["The painting slides aside on a hidden rail. Behind it: a shallow niche, and inside the niche, a folded <b>torn note</b>."],
    buttons: [["Take the torn note", () => takeNote(), true]],
  });
  say("A niche behind the painting — and a <b>torn note</b> inside it.");
}
function takeNote() {
  if (state.items.tornNote) return;
  gainItem("tornNote", "The torn note reads: “<b>Dial — twelve, seven, nineteen.</b>” Lock III just got much easier.");
  openReading({
    title: "📜 The torn note",
    body: ["Torn from a ledger page, folded twice, hidden behind four painted moons."],
    note: "“<b>Dial — twelve, seven, nineteen.</b>”",
  });
}

// Hotspot rectangles, matched to room-art.js coordinates.
const HOTSPOTS = [
  ["bookshelf", "Bookshelf", 26, 92, 202, 452],
  ["window", "Window", 262, 96, 138, 276],
  ["vent", "Vent", 264, 444, 108, 88],
  ["clock", "Stopped clock", 444, 112, 128, 128],
  ["painting", "Painting — four moons", 598, 98, 226, 214],
  ["magnifier", "Magnifier", 488, 378, 46, 44],
  ["desk", "Desk & drawer", 388, 404, 464, 150],
  ["plant", "Fern", 852, 408, 84, 152],
  ["door", "Door — three locks", 930, 82, 272, 470],
  ["cat", "Sleeping cat", 398, 582, 162, 66],
];
for (const [id, label, x, y, w, h] of HOTSPOTS) {
  const btn = document.createElement("button");
  btn.className = "hotspot";
  btn.dataset.hotspot = id;
  btn.setAttribute("aria-label", label);
  btn.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  btn.innerHTML = `<span class="tag">${label}</span>`;
  btn.addEventListener("click", () => interactions[id]());
  hotspotsEl.append(btn);
}

// ---------- hint + restart ----------
// A hint is offered only once the room has stalled: 30 seconds in, or after
// six moves — whichever comes first. Then one stage per press.
function hintUnlocked() {
  return elapsedSeconds() >= 30 || state.moves >= 6;
}
function refreshHintButton() {
  const unlocked = hintUnlocked();
  hintBtn.disabled = !unlocked || state.escaped;
  hintBtn.textContent = unlocked ? "Hint (H)" : `Hint in ${Math.max(0, 30 - elapsedSeconds())}s`;
}
setInterval(refreshHintButton, 1000);
hintBtn.addEventListener("click", () => {
  if (!hintUnlocked()) return;
  state.hintsUsed += 1;
  sfx.click();
  say(`💡 ${nextHint(state)}`);
});
function restart() {
  state = createState();
  closePanel();
  say("The door clicks shut behind you. <b>Three locks</b> — brass, keypad, dial. The lamp is lit, the cat is asleep, and somewhere in this room are three answers.");
  refresh();
}
document.getElementById("restart-btn").addEventListener("click", restart);

// ---------- keyboard ----------
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { closePanel(); return; }
  if (openPanelKind === "keypad" && panelKeys) {
    if (/^[0-9]$/.test(event.key)) { panelKeys.pressDigit(event.key); return; }
  }
  if (openPanelKind === "dial" && panelKeys) {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") { panelKeys.turn(-1); event.preventDefault(); return; }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") { panelKeys.turn(1); event.preventDefault(); return; }
    if (event.key === "Enter") { panelKeys.setMark(); return; }
  }
  if (event.key === "h" || event.key === "H") hintBtn.click();
  if (event.key === "r" || event.key === "R") restart();
});

// ---------- render loop (lamp flicker, cat, stars) ----------
function frame(t) {
  drawRoom(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- deterministic screenshot states (?shot=…) ----------
// Harmless in normal play: without the parameter the game starts fresh.
function applyShot(name) {
  if (name === "start") {
    state.frozenSeconds = 0;
    say("The door clicks shut behind you. <b>Three locks</b> — brass, keypad, dial. The lamp is lit, the cat is asleep, and somewhere in this room are three answers.");
  } else if (name === "keypad") {
    state.items.screwdriver = true;
    state.items.brassKey = true;
    state.items.magnifier = true;
    state.seen.deskNote = true; state.seen.clock = true; state.seen.painting = true; state.seen.vent = true;
    state.locks.brass = true;
    state.moves = 9; state.frozenSeconds = 142;
    say("Lock I is open. The keypad wants four digits — <b>the clock stopped at 8:17</b>, and the painting holds the rest.");
    openKeypad("817");
  } else if (name === "dial") {
    state.items.screwdriver = true;
    state.items.brassKey = true;
    state.items.tornNote = true;
    state.items.magnifier = true;
    state.seen.deskNote = true; state.seen.clock = true;
    state.seen.painting = true; state.seen.niche = true; state.seen.vent = true;
    state.locks.brass = true; state.locks.keypad = true;
    state.moves = 16; state.frozenSeconds = 264;
    say("Two locks open. The torn note from behind the painting gives the dial: <b>twelve, seven, nineteen</b>.");
    openDial({ value: 19, marks: [12, 7] });
  } else if (name === "win") {
    state.items.screwdriver = true;
    state.items.brassKey = true;
    state.items.tornNote = true;
    state.items.magnifier = true;
    state.seen.deskNote = true; state.seen.clock = true;
    state.seen.painting = true; state.seen.niche = true; state.seen.vent = true;
    state.locks.brass = true; state.locks.keypad = true; state.locks.dial = true;
    state.moves = 21; state.frozenSeconds = 347;
    state.escaped = true;
    say("<b>You escaped the Night Archivist's Study.</b>");
    openPanelKind = "win";
    showWinPanel(panel, { time: formatTime(347), moves: 21, hints: 0 }, restart);
  }
  movesEl.textContent = `${state.moves} moves`;
  timerEl.textContent = formatTime(elapsedSeconds());
  refresh();
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) applyShot(shot);
else {
  say("The door clicks shut behind you. <b>Three locks</b> — brass, keypad, dial. The lamp is lit, the cat is asleep, and somewhere in this room are three answers.");
  refresh();
}

// Exposed for the headless playthrough test; harmless in the browser.
window.__escapeRoom = { getState: () => state, interactions, openDoor, openKeypad, openDial, escapeRoom };
