// Close-up panels for The Night Archivist's Study: the door's three locks,
// the keypad, the rotary dial, and the reading panels (note, painting, desk).
// Each builder fills the shared #panel element and wires its own buttons;
// main.js passes callbacks for anything that changes game state.

import { DIAL_MAX, LOCKS } from "./puzzle-state.js";

function el(tag, className, html) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

function shell(panel, title, onClose) {
  panel.hidden = false;
  panel.className = "";
  panel.innerHTML = "";
  const close = el("button", "", "✕");
  close.id = "panel-close";
  close.setAttribute("aria-label", "Close panel");
  close.addEventListener("click", onClose);
  panel.append(close, el("h2", "", title));
  return panel;
}

function actions(panel, buttons) {
  const row = el("div", "panel-actions");
  for (const [label, fn, primary] of buttons) {
    const btn = el("button", primary ? "panel-btn primary" : "panel-btn", label);
    btn.addEventListener("click", fn);
    row.append(btn);
  }
  panel.append(row);
  return row;
}

// The door close-up: all three locks, their state, and a way into each one.
export function showDoorPanel(panel, state, handlers) {
  shell(panel, "The door — three locks", handlers.close);
  panel.append(el("p", "", state.escaped
    ? "The doorway stands open. Night air, wet pavement, freedom."
    : "One door, three very different locks. Each one answers to a different part of the room."));
  for (const lock of LOCKS) {
    const open = state.locks[lock.id];
    const row = el("div", open ? "lock-row done" : "lock-row");
    row.append(
      el("span", "state", open ? "🔓" : "🔒"),
      el("div", "what", `<b>Lock ${lock.numeral} — ${lock.name}</b><span>${open ? "Open." : lock.how}</span>`),
    );
    if (!open) {
      const btn = el("button", "panel-btn", lock.id === "brass" ? "Use key" : lock.id === "keypad" ? "Keypad" : "Turn dial");
      btn.addEventListener("click", () => handlers.openLock(lock.id));
      row.append(btn);
    }
    panel.append(row);
  }
  const allOpen = LOCKS.every((lock) => state.locks[lock.id]);
  if (allOpen && !state.escaped) {
    actions(panel, [["Turn the handle and leave →", handlers.escape, true]]);
  }
}

// Lock II: four digits on a glowing keypad. Physical number keys work too
// (main.js forwards them while this panel is open).
export function showKeypadPanel(panel, state, handlers) {
  shell(panel, "Lock II — keypad bolt", handlers.close);
  panel.append(el("p", "", "Four digits. The archivist left the order on the desk — and the room keeps the numbers."));
  if (state.seen.deskNote) {
    panel.append(el("p", "clue-note", "Desk note: “<b>hour · minute · then the moons</b>” — the clock stopped at <b>8:17</b>; count the crescents in the painting."));
  } else {
    panel.append(el("p", "clue-note", "A scrap of tape under the keypad reads: “<b>the room remembers</b>.”"));
  }
  const display = el("div", "", "····");
  display.id = "keypad-display";
  panel.append(display);
  let entry = handlers.initialEntry || "";
  const render = () => { display.textContent = (entry + "····").slice(0, 4); };
  render();
  const press = (digit) => {
    if (entry.length >= 4) return;
    entry += digit;
    handlers.beep();
    render();
    if (entry.length === 4) {
      const ok = handlers.submit(entry);
      if (!ok) {
        display.classList.remove("shake");
        void display.offsetWidth;
        display.classList.add("shake");
        setTimeout(() => { entry = ""; render(); }, 420);
      }
    }
  };
  const grid = el("div", "keypad-grid");
  for (const key of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
    const btn = el("button", "", key);
    btn.addEventListener("click", () => {
      if (key === "C") { entry = ""; render(); handlers.beep(); }
      else if (key === "⌫") { entry = entry.slice(0, -1); render(); handlers.beep(); }
      else press(key);
    });
    grid.append(btn);
  }
  panel.append(grid);
  panel.append(el("p", "", "<small>Keyboard: type the digits, ⌫ deletes, Esc closes.</small>"));
  return { pressDigit: press };
}

// Lock III: a numbered rotary dial. Turn to a mark, SET MARK, repeat —
// the combination is three marks in order, from the torn note.
export function showDialPanel(panel, state, handlers) {
  shell(panel, "Lock III — rotary dial", handlers.close);
  panel.append(el("p", "", "A heavy dial, numbered 0–39. Three marks, in order, open it."));
  if (state.items.tornNote) {
    panel.append(el("p", "clue-note", "Torn note: “<b>Dial — twelve, seven, nineteen.</b>”"));
  } else {
    panel.append(el("p", "clue-note", "Scratches around the dial suggest someone turned it often — but the combination is written down somewhere."));
  }
  const wrap = el("div"); wrap.id = "dial-wrap";
  const dial = el("div"); dial.id = "dial";
  const pointer = el("div"); pointer.id = "dial-pointer";
  dial.append(pointer);
  const face = el("div"); face.id = "dial-face";
  const faceNumber = el("span", "", "0");
  face.append(faceNumber);
  dial.append(face);
  for (let n = 0; n < 40; n += 5) {
    const tick = el("span", "tick", String(n));
    const a = (n / 40) * Math.PI * 2 - Math.PI / 2;
    tick.style.transform = `translate(${Math.cos(a) * 72 - 7}px, ${Math.sin(a) * 72 - 8}px)`;
    dial.append(tick);
  }
  const side = el("div", "dial-side");
  const entered = el("div", "", "marks: —"); entered.id = "dial-entered";
  const btns = el("div", "dial-btns");
  const minus = el("button", "", "− turn");
  const plus = el("button", "", "turn +");
  btns.append(minus, plus);
  const setRow = el("div", "dial-btns");
  const setBtn = el("button", "", "SET MARK");
  const clearBtn = el("button", "", "clear");
  setRow.append(setBtn, clearBtn);
  side.append(entered, btns, setRow,
    el("p", "", "<small>Arrow keys turn the dial; Enter sets a mark.</small>"));
  wrap.append(dial, side);
  panel.append(wrap);

  let value = handlers.initialValue ?? 0;
  let marks = [...(handlers.initialMarks || [])];
  const render = () => {
    faceNumber.textContent = String(value);
    const angle = (value / 40) * 360;
    face.style.transform = `rotate(${angle}deg)`;
    faceNumber.style.transform = `rotate(${-angle}deg)`;
    entered.textContent = "marks: " + (marks.length ? marks.join(" → ") : "—");
  };
  const turn = (delta) => {
    value = (value + delta + DIAL_MAX + 1) % (DIAL_MAX + 1);
    handlers.tick();
    render();
  };
  minus.addEventListener("click", () => turn(-1));
  plus.addEventListener("click", () => turn(1));
  clearBtn.addEventListener("click", () => { marks = []; handlers.tick(); render(); });
  setBtn.addEventListener("click", () => {
    marks.push(value);
    handlers.setMark();
    render();
    if (marks.length === 3) {
      const ok = handlers.submit([...marks]);
      if (!ok) setTimeout(() => { marks = []; render(); }, 500);
    }
  });
  render();
  return { turn, setMark: () => setBtn.click() };
}

// A reading panel: desk note, painting, bookshelf, window, inventory items.
export function showReadingPanel(panel, { title, body, note, buttons }, onClose) {
  shell(panel, title, onClose);
  for (const paragraph of body || []) panel.append(el("p", "", paragraph));
  if (note) panel.append(el("p", "clue-note", note));
  if (buttons?.length) actions(panel, buttons);
}

export function showWinPanel(panel, { time, moves, hints }, onRestart) {
  shell(panel, "🌙 You escaped!", onRestart);
  panel.className = "win";
  panel.append(
    el("p", "", "The last bolt slides back. You step over the sleeping cat, out of the lamplit study, and into the cool night — the archive keeps its secrets, but it no longer keeps you."),
    el("p", "stats", `Escaped in <b>${time}</b> · ${moves} moves · ${hints} hint${hints === 1 ? "" : "s"}`),
  );
  actions(panel, [["Play again", onRestart, true]]);
}
