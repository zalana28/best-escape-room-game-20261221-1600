// Procedural canvas art for The Night Archivist's Study: one lamplit room in
// a single frame — bookshelf, moonlit window, stopped clock, the painting of
// four moons, the desk, the vent, and the door with its three locks.
// Everything is drawn with gradients and shapes; there are no image files.

import { CLOCK_TIME } from "./puzzle-state.js";

const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fillRect(ctx, x, y, w, h, color) { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); }
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}
function shadow(ctx, x, y, rx, ry, alpha = 0.35) { ellipse(ctx, x, y, rx, ry, `rgba(0,0,0,${alpha})`); }

// Deterministic pseudo-random from a seed, so the books never reshuffle.
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 540);
  wall.addColorStop(0, "#24343e"); wall.addColorStop(0.55, "#1d2c36"); wall.addColorStop(1, "#16222b");
  fillRect(ctx, 0, 0, W, 545, wall);
  // faint damask diamonds on the wallpaper
  ctx.fillStyle = "rgba(255,217,138,0.05)";
  for (let y = 36; y < 430; y += 46)
    for (let x = 24 + ((y / 46) % 2) * 23; x < W; x += 46) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
    }
  // ceiling beams
  fillRect(ctx, 0, 0, W, 26, "#10161d");
  for (const x of [150, 470, 790, 1110]) fillRect(ctx, x, 0, 34, 44, "#0c1118");
  // wainscot + skirting
  fillRect(ctx, 0, 438, W, 8, "#3a2c1e");
  fillRect(ctx, 0, 446, W, 99, "#22303a");
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 2;
  for (let x = 40; x < W; x += 128) { ctx.strokeRect(x, 458, 104, 72); }
  fillRect(ctx, 0, 534, W, 12, "#2e2115");
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 545, 0, H);
  floor.addColorStop(0, "#4a3520"); floor.addColorStop(1, "#2c1e11");
  fillRect(ctx, 0, 545, W, H - 545, floor);
  ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 2;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 62, 545); ctx.lineTo(640 + i * 150, H); ctx.stroke();
  }
  for (const [y, a] of [[572, .25], [604, .3], [644, .35], [692, .4]]) {
    ctx.strokeStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // moonlight pool spilling from the window
  const pool = ctx.createRadialGradient(430, 610, 30, 430, 610, 330);
  pool.addColorStop(0, "rgba(168,199,255,0.20)"); pool.addColorStop(1, "rgba(168,199,255,0)");
  ctx.fillStyle = pool; ctx.fillRect(80, 470, 720, 250);
}

function drawRug(ctx) {
  shadow(ctx, 615, 626, 330, 58, 0.4);
  ellipse(ctx, 615, 618, 322, 56, "#5d2233");
  ellipse(ctx, 615, 618, 296, 48, "#74304a");
  ellipse(ctx, 615, 618, 252, 38, "#5d2233");
  ctx.strokeStyle = "rgba(255,205,130,0.55)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(615, 618, 274, 43, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(255,205,130,0.5)";
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ctx.save();
    ctx.translate(615 + Math.cos(a) * 274, 618 + Math.sin(a) * 43);
    ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore();
  }
}

const BOOK_COLORS = ["#7a2d2d", "#2d5a7a", "#3f6b3a", "#8a6d2f", "#5b3a7a", "#93502e", "#2e6b6b", "#6b2d4a"];
function drawBookshelf(ctx) {
  shadow(ctx, 126, 548, 118, 16, 0.45);
  fillRect(ctx, 26, 92, 202, 452, "#2e2115");
  fillRect(ctx, 34, 100, 186, 436, "#1c1409");
  const rand = seeded(4177);
  for (let shelf = 0; shelf < 5; shelf++) {
    const top = 108 + shelf * 86;
    let x = 42;
    while (x < 196) {
      const bw = 13 + rand() * 13, bh = 52 + rand() * 20;
      const color = BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)];
      fillRect(ctx, x, top + 72 - bh, bw, bh, color);
      fillRect(ctx, x, top + 72 - bh, bw, 5, "rgba(255,220,150,0.5)");
      fillRect(ctx, x + 2, top + 72 - bh + 12, bw - 4, 3, "rgba(255,220,150,0.35)");
      if (rand() < 0.08) { // one leaning book per shelf or so
        ctx.save(); ctx.translate(x + bw, top + 72); ctx.rotate(0.16);
        fillRect(ctx, 0, -bh, bw, bh, color); ctx.restore();
        x += bw + 12;
      } else x += bw + 2.5;
    }
    fillRect(ctx, 34, top + 72, 186, 9, "#3d2c19");
    fillRect(ctx, 34, top + 72, 186, 2, "#5a4226");
  }
  // a small hourglass and a candle jar on the second shelf's end
  ellipse(ctx, 202, 196, 10, 4, "#c9a24d");
  ctx.fillStyle = "rgba(190,225,255,0.75)";
  ctx.beginPath(); ctx.moveTo(194, 196); ctx.lineTo(210, 196); ctx.lineTo(202, 212); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(194, 228); ctx.lineTo(210, 228); ctx.lineTo(202, 212); ctx.closePath(); ctx.fill();
  ellipse(ctx, 202, 230, 10, 4, "#c9a24d");
  fillRect(ctx, 26, 92, 202, 10, "#453218");
  // brass plaque
  rr(ctx, 78, 512, 98, 22, 5); ctx.fillStyle = "#8a6d2f"; ctx.fill();
  ctx.fillStyle = "#2c1e08"; ctx.font = "bold 12px Georgia"; ctx.textAlign = "center";
  ctx.fillText("THE ARCHIVE", 127, 527);
}

function drawWindow(ctx, t) {
  const x = 262, y = 104, w = 138, h = 258;
  // glow
  const glow = ctx.createRadialGradient(x + w / 2, y + 110, 20, x + w / 2, y + 110, 240);
  glow.addColorStop(0, "rgba(168,199,255,0.30)"); glow.addColorStop(1, "rgba(168,199,255,0)");
  ctx.fillStyle = glow; ctx.fillRect(x - 110, y - 60, w + 220, h + 160);
  // arched frame
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 66);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 66);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0d1b33"); sky.addColorStop(1, "#27436e");
  ctx.fillStyle = sky; ctx.fill();
  ctx.save(); ctx.clip();
  const rand = seeded(99);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 46; i++) {
    const sx = x + rand() * w, sy = y + rand() * (h - 40), r = rand() * 1.6 + 0.4;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + i));
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the moon, high in the arch
  ellipse(ctx, x + 92, y + 66, 27, 27, "#f4ead0");
  ellipse(ctx, x + 82, y + 58, 23, 23, "#0e1e38");
  ellipse(ctx, x + 98, y + 76, 4, 4, "rgba(190,175,140,0.7)");
  // rooftops silhouette
  ctx.fillStyle = "#0a1424";
  ctx.beginPath(); ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 44); ctx.lineTo(x + 34, y + h - 66); ctx.lineTo(x + 62, y + h - 44);
  ctx.lineTo(x + 96, y + h - 58); ctx.lineTo(x + w, y + h - 40); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  for (const [wx, wy] of [[18, -34], [48, -26], [104, -30], [122, -18]])
    fillRect(ctx, x + wx, y + h + wy, 6, 8, "#ffd98a");
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = "#3d2c19"; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 66);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w, y + 66);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 14); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + 150); ctx.lineTo(x + w - 4, y + 150); ctx.stroke();
  fillRect(ctx, x - 10, y + h, w + 20, 12, "#453218");
  // curtains
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6, dir = side ? -1 : 1;
    ctx.fillStyle = "#4a2438";
    ctx.beginPath();
    ctx.moveTo(cx, y + 30);
    ctx.quadraticCurveTo(cx + dir * 34, y + 130, cx + dir * 16, y + h - 6);
    ctx.lineTo(cx - dir * 4, y + h - 6);
    ctx.quadraticCurveTo(cx + dir * 8, y + 130, cx - dir * 6, y + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,205,130,0.35)"; ctx.lineWidth = 2; ctx.stroke();
  }
}

function drawVent(ctx, state) {
  const x = 272, y = 452, w = 92, h = 64;
  rr(ctx, x, y, w, h, 7); ctx.fillStyle = "#39434c"; ctx.fill();
  ctx.strokeStyle = "#141a20"; ctx.lineWidth = 3; ctx.stroke();
  if (state.seen.vent && state.items.brassKey) {
    fillRect(ctx, x + 8, y + 8, w - 16, h - 16, "#0a0d11");
    ctx.fillStyle = "#7d8a96"; ctx.font = "12px Georgia"; ctx.textAlign = "center";
    ctx.fillText("empty now", x + w / 2, y + h / 2 + 4);
    // the removed cover leans against the wall
    ctx.save(); ctx.translate(x + w + 16, y + h); ctx.rotate(0.5);
    rr(ctx, -4, -52, 44, 52, 5); ctx.fillStyle = "#46525c"; ctx.fill();
    ctx.strokeStyle = "#141a20"; ctx.stroke(); ctx.restore();
  } else {
    for (let i = 0; i < 5; i++) {
      fillRect(ctx, x + 10, y + 11 + i * 11, w - 20, 6, "#141a20");
      fillRect(ctx, x + 10, y + 11 + i * 11, w - 20, 2, "#5a6874");
    }
    for (const [sx, sy] of [[9, 9], [w - 9, 9], [9, h - 9], [w - 9, h - 9]]) {
      ellipse(ctx, x + sx, y + sy, 4.5, 4.5, "#aeb9c2");
      ctx.strokeStyle = "#39434c"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x + sx - 3, y + sy); ctx.lineTo(x + sx + 3, y + sy); ctx.stroke();
    }
  }
  ctx.fillStyle = "rgba(230,220,195,0.75)"; ctx.font = "11px Georgia"; ctx.textAlign = "center";
  ctx.fillText("VENT", x + w / 2, y + h + 16);
}

function drawClock(ctx) {
  const cx = 508, cy = 176, r = 56;
  shadow(ctx, cx + 6, cy + 10, r, r * 0.92, 0.4);
  ellipse(ctx, cx, cy, r + 7, r + 7, "#3d2c19");
  ellipse(ctx, cx, cy, r + 2, r + 2, "#c9a24d");
  ellipse(ctx, cx, cy, r - 4, r - 4, "#f1e5c8");
  ctx.fillStyle = "#3a2c18"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.font = n % 3 === 0 ? "bold 17px Georgia" : "13px Georgia";
    ctx.fillText(String(n), cx + Math.cos(a) * (r - 17), cy + Math.sin(a) * (r - 17));
  }
  const hourA = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = CLOCK_TIME.minute / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#2c1e08"; ctx.lineCap = "round";
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 30, cy + Math.sin(hourA) * 30); ctx.stroke();
  ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 43, cy + Math.sin(minA) * 43); ctx.stroke();
  ellipse(ctx, cx, cy, 5.5, 5.5, "#7a2d12");
  ctx.textBaseline = "alphabetic";
}

function crescent(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
  ellipse(ctx, x + r * 0.45, y - r * 0.22, r * 0.82, r * 0.82, "#1b2a4a");
}

function drawPainting(ctx, state) {
  const x = 604, y = 104, w = 214, h = 176;
  // the niche behind it, revealed once the painting slides
  if (state.seen.niche) {
    rr(ctx, x + 34, y + 26, 118, 122, 6); ctx.fillStyle = "#0d0a07"; ctx.fill();
    ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.stroke();
    if (!state.items.tornNote) {
      ctx.save(); ctx.translate(x + 92, y + 88); ctx.rotate(-0.14);
      fillRect(ctx, -30, -38, 60, 76, "#f7e8bd");
      ctx.fillStyle = "#7a5a30";
      for (let i = 0; i < 5; i++) fillRect(ctx, -22, -26 + i * 13, 44 - (i % 2) * 12, 3, "#9a7a48");
      ctx.restore();
    }
  }
  const slide = state.seen.niche ? 128 : 0;
  shadow(ctx, x + slide + w / 2, y + h + 12, w / 2, 12, 0.4);
  rr(ctx, x + slide, y, w, h, 6); ctx.fillStyle = "#8a6d2f"; ctx.fill();
  rr(ctx, x + slide + 7, y + 7, w - 14, h - 14, 4); ctx.fillStyle = "#5a4226"; ctx.fill();
  const px = x + slide + 15, py = y + 15, pw = w - 30, ph = h - 30;
  const sky = ctx.createLinearGradient(0, py, 0, py + ph);
  sky.addColorStop(0, "#16264a"); sky.addColorStop(0.7, "#1b2a4a"); sky.addColorStop(1, "#2c3a5e");
  fillRect(ctx, px, py, pw, ph, sky);
  const rand = seeded(7);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.arc(px + rand() * pw, py + rand() * ph * 0.6, 1.1, 0, 7); ctx.fill(); }
  // four crescent moons in an arc — the second half of the keypad clue
  crescent(ctx, px + 34, py + 58, 15, "#f4ead0");
  crescent(ctx, px + 76, py + 36, 17, "#f7efd8");
  crescent(ctx, px + 120, py + 36, 17, "#f4ead0");
  crescent(ctx, px + 160, py + 58, 15, "#f7efd8");
  // hills + a tiny tower with one lit window
  ctx.fillStyle = "#12203a";
  ctx.beginPath(); ctx.moveTo(px, py + ph);
  ctx.quadraticCurveTo(px + 55, py + ph - 58, px + 105, py + ph - 30);
  ctx.quadraticCurveTo(px + 150, py + ph - 52, px + pw, py + ph - 26);
  ctx.lineTo(px + pw, py + ph); ctx.closePath(); ctx.fill();
  fillRect(ctx, px + 88, py + ph - 74, 17, 46, "#0d1830");
  ctx.beginPath(); ctx.moveTo(px + 84, py + ph - 74); ctx.lineTo(px + 96, py + ph - 92);
  ctx.lineTo(px + 109, py + ph - 74); ctx.closePath(); ctx.fillStyle = "#0d1830"; ctx.fill();
  fillRect(ctx, px + 93, py + ph - 62, 7, 10, "#ffd98a");
  // brass title plate
  rr(ctx, x + slide + w / 2 - 96, y + h + 6, 192, 21, 5); ctx.fillStyle = "#8a6d2f"; ctx.fill();
  ctx.fillStyle = "#2c1e08"; ctx.font = "bold 11.5px Georgia"; ctx.textAlign = "center";
  ctx.fillText("“FOUR MOONS”", x + slide + w / 2, y + h + 20);
}

function drawDesk(ctx, state, t) {
  const flicker = 0.92 + 0.08 * Math.sin(t / 130) * Math.sin(t / 47);
  // lamp glow first, so it washes the wall and desk
  const glow = ctx.createRadialGradient(452, 352, 10, 452, 352, 300 * flicker);
  glow.addColorStop(0, "rgba(255,196,86,0.42)"); glow.addColorStop(1, "rgba(255,196,86,0)");
  ctx.fillStyle = glow; ctx.fillRect(140, 60, 640, 560);
  shadow(ctx, 620, 566, 250, 22, 0.5);
  // desk body + legs
  fillRect(ctx, 402, 428, 436, 108, "#3a2817");
  fillRect(ctx, 402, 428, 436, 10, "#54391f");
  for (const lx of [418, 800]) fillRect(ctx, lx, 536, 20, 34, "#2c1e11");
  // drawer bank (left) — the top drawer holds the screwdriver
  for (let i = 0; i < 3; i++) {
    const dy = 446 + i * 30;
    const open = i === 0 && state.items.screwdriver;
    rr(ctx, 416, dy, 150, 25, 4);
    ctx.fillStyle = open ? "#120c06" : "#46301b"; ctx.fill();
    ctx.strokeStyle = "#241708"; ctx.lineWidth = 2; ctx.stroke();
    if (!open) ellipse(ctx, 491, dy + 12, 13, 4.5, "#c9a24d");
    else { fillRect(ctx, 416, dy + 20, 150, 12, "#5a4226"); }
  }
  // cupboard door (right)
  rr(ctx, 688, 446, 134, 80, 5); ctx.fillStyle = "#42301c"; ctx.fill();
  ctx.strokeStyle = "#241708"; ctx.stroke();
  ellipse(ctx, 700, 486, 5, 5, "#c9a24d");
  // kneehole shadow + chair back in front
  fillRect(ctx, 578, 446, 100, 90, "#1d1309");
  rr(ctx, 592, 452, 74, 96, 16); ctx.fillStyle = "#2e2115"; ctx.fill();
  rr(ctx, 602, 462, 54, 62, 12); ctx.fillStyle = "#4a2438"; ctx.fill();
  ctx.strokeStyle = "rgba(255,205,130,0.4)"; ctx.lineWidth = 2; ctx.stroke();
  // desktop
  const top = ctx.createLinearGradient(0, 404, 0, 432);
  top.addColorStop(0, "#6b4a28"); top.addColorStop(1, "#4a3219");
  rr(ctx, 388, 404, 464, 27, 7); ctx.fillStyle = top; ctx.fill();
  fillRect(ctx, 388, 404, 464, 4, "rgba(255,220,150,0.35)");
  // lamp
  ctx.strokeStyle = "#1c1c22"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(452, 404); ctx.quadraticCurveTo(438, 356, 458, 330); ctx.stroke();
  ellipse(ctx, 452, 406, 26, 7, "#1c1c22");
  ctx.beginPath(); ctx.moveTo(428, 338); ctx.lineTo(452, 302); ctx.lineTo(486, 326);
  ctx.lineTo(466, 352); ctx.closePath(); ctx.fillStyle = "#1f5c46"; ctx.fill();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 2.5; ctx.stroke();
  ellipse(ctx, 458, 342, 13 * flicker, 9 * flicker, "#ffe6a8");
  // papers, an open ledger, inkwell + quill
  ctx.save(); ctx.translate(548, 408); ctx.rotate(-0.05);
  fillRect(ctx, -62, -8, 124, 17, "#e9dcbc");
  fillRect(ctx, -62, -8, 3, 17, "#c9b98f");
  ctx.fillStyle = "#8a7a58";
  for (let i = 0; i < 3; i++) { fillRect(ctx, -54, -4 + i * 5, 46, 2, "#9a8a68"); fillRect(ctx, 8, -4 + i * 5, 46, 2, "#9a8a68"); }
  ctx.restore();
  ellipse(ctx, 648, 404, 13, 8, "#14161f");
  ctx.strokeStyle = "#e9dcbc"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(648, 400); ctx.quadraticCurveTo(668, 372, 686, 366); ctx.stroke();
  ctx.fillStyle = "rgba(240,240,255,0.9)";
  ctx.beginPath(); ctx.moveTo(686, 366); ctx.quadraticCurveTo(668, 364, 658, 382);
  ctx.quadraticCurveTo(674, 384, 686, 366); ctx.fill();
  // the archivist's note — the order to read the clue in
  ctx.save(); ctx.translate(724, 390); ctx.rotate(0.09);
  fillRect(ctx, -44, -26, 88, 52, "#f7e8bd");
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 1.5; ctx.strokeRect(-44, -26, 88, 52);
  ctx.fillStyle = "#4a3418"; ctx.font = "italic bold 12.5px Georgia"; ctx.textAlign = "center";
  ctx.fillText("hour · minute", 0, -6);
  ctx.fillText("then the moons", 0, 12);
  ctx.restore();
  // stacked books + teacup + magnifier on the right of the desk
  const stack = [["#7a2d2d", 0], ["#2d5a7a", 13], ["#3f6b3a", 25]];
  for (const [color, dy] of stack) {
    rr(ctx, 776, 392 - dy, 62, 13, 3); ctx.fillStyle = color; ctx.fill();
    fillRect(ctx, 776, 392 - dy, 8, 13, "rgba(255,220,150,0.45)");
  }
  ellipse(ctx, 706, 410, 15, 5, "#d8cfb8");
  rr(ctx, 694, 394, 24, 15, 5); ctx.fillStyle = "#e9e2d0"; ctx.fill();
  ctx.strokeStyle = "#c9b98f"; ctx.beginPath(); ctx.arc(720, 401, 6, -1.2, 1.2); ctx.stroke();
  if (!state.items.magnifier) {
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(506, 396, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(190,225,255,0.28)";
    ctx.beginPath(); ctx.arc(506, 396, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(515, 406); ctx.lineTo(530, 418); ctx.stroke();
  }
}

function drawPlantAndGlobe(ctx) {
  // potted fern between desk and door
  shadow(ctx, 892, 560, 44, 12, 0.45);
  ctx.fillStyle = "#7a3a22";
  ctx.beginPath(); ctx.moveTo(862, 502); ctx.lineTo(922, 502); ctx.lineTo(912, 556);
  ctx.lineTo(872, 556); ctx.closePath(); ctx.fill();
  fillRect(ctx, 858, 492, 68, 14, "#93502e");
  ctx.strokeStyle = "#2e6b3a"; ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34, len = 66 + (i % 3) * 18;
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(892, 494);
    ctx.quadraticCurveTo(892 + Math.cos(a) * len * 0.6, 494 + Math.sin(a) * len * 0.75,
      892 + Math.cos(a) * len, 494 + Math.sin(a) * len + 26);
    ctx.stroke();
  }
}

function drawCat(ctx, t) {
  ctx.save(); ctx.translate(0, -16);
  const breathe = Math.sin(t / 700) * 1.6;
  shadow(ctx, 470, 640, 74, 15, 0.4);
  ellipse(ctx, 470, 624 + breathe * 0.3, 62, 24 + breathe, "#55525f");
  ellipse(ctx, 470, 618 + breathe * 0.3, 46, 18 + breathe, "#686472");
  // curled tail
  ctx.strokeStyle = "#55525f"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(470, 622, 56, 0.25, 2.5); ctx.stroke();
  ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(470, 622, 56, 2.28, 2.5); ctx.stroke();
  // head resting on paws, ears, closed eye
  ellipse(ctx, 524, 620, 25, 20, "#686472");
  for (const dx of [-14, 12]) {
    ctx.fillStyle = "#686472";
    ctx.beginPath(); ctx.moveTo(524 + dx - 8, 606); ctx.lineTo(524 + dx, 588);
    ctx.lineTo(524 + dx + 9, 605); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a6b";
    ctx.beginPath(); ctx.moveTo(524 + dx - 4, 604); ctx.lineTo(524 + dx, 594);
    ctx.lineTo(524 + dx + 5, 603); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#22202a"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(532, 618, 6, 0.25, Math.PI - 0.25); ctx.stroke();
  ellipse(ctx, 546, 626, 3.4, 2.6, "#c98a9a");
  ctx.fillStyle = "rgba(240,235,255,0.85)"; ctx.font = "italic 15px Georgia"; ctx.textAlign = "left";
  const z = (t / 1400) % 1;
  ctx.globalAlpha = 1 - z;
  ctx.fillText("z", 552 + z * 14, 600 - z * 26);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function lockPlate(ctx, x, y, label, open, drawGlyph) {
  rr(ctx, x, y, 86, 64, 10);
  const grad = ctx.createLinearGradient(x, y, x, y + 64);
  grad.addColorStop(0, "#4a3d2a"); grad.addColorStop(1, "#2c2114");
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = open ? "#57d977" : "#c9a24d"; ctx.lineWidth = 2.6; ctx.stroke();
  drawGlyph(x + 43, y + 26);
  ctx.fillStyle = open ? "#b9f4c9" : "#ffd98a";
  ctx.font = "bold 12.5px Georgia"; ctx.textAlign = "center";
  ctx.fillText(label, x + 43, y + 55);
  ellipse(ctx, x + 76, y + 11, 5.5, 5.5, open ? "#57d977" : "#e4572e");
}

function drawDoor(ctx, state) {
  const x = 944, y = 96, w = 244, h = 452;
  shadow(ctx, x + w / 2, y + h + 8, w / 2 + 8, 15, 0.5);
  // frame
  fillRect(ctx, x - 14, y - 14, w + 28, h + 14, "#241708");
  fillRect(ctx, x - 14, y - 14, w + 28, 10, "#453218");
  if (state.escaped) {
    // open doorway: warm light beyond
    const light = ctx.createLinearGradient(x, y, x + w, y + h);
    light.addColorStop(0, "#ffe9b8"); light.addColorStop(1, "#e8a84d");
    fillRect(ctx, x, y, w, h, light);
    // dawn outside: low sun, rooftops, and light spilling across the floor
    ellipse(ctx, x + w / 2, y + 150, 40, 40, "rgba(255,250,230,0.95)");
    ctx.fillStyle = "rgba(122,74,22,0.65)";
    ctx.beginPath(); ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h - 92); ctx.lineTo(x + 52, y + h - 128); ctx.lineTo(x + 96, y + h - 92);
    ctx.lineTo(x + 150, y + h - 116); ctx.lineTo(x + w, y + h - 84); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // the door itself, swung toward the viewer
    ctx.fillStyle = "#4a3219";
    ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w + 58, y + 42);
    ctx.lineTo(x + w + 58, y + h - 10); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#241708"; ctx.lineWidth = 3; ctx.stroke();
  } else {
    const wood = ctx.createLinearGradient(x, 0, x + w, 0);
    wood.addColorStop(0, "#54391f"); wood.addColorStop(0.5, "#664628"); wood.addColorStop(1, "#4a3219");
    fillRect(ctx, x, y, w, h, wood);
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * (w / 5), y); ctx.lineTo(x + i * (w / 5), y + h); ctx.stroke();
    }
    // recessed panels
    for (const py of [y + 22, y + 238]) {
      rr(ctx, x + 24, py, w - 48, 186, 8);
      ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 4; ctx.stroke();
      rr(ctx, x + 34, py + 10, w - 68, 166, 6);
      ctx.strokeStyle = "rgba(255,220,150,0.22)"; ctx.lineWidth = 2; ctx.stroke();
    }
    // handle
    ellipse(ctx, x + w - 34, y + 252, 15, 15, "#8a6d2f");
    ellipse(ctx, x + w - 34, y + 252, 8, 8, "#c9a24d");
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + w - 34, y + 252); ctx.lineTo(x + w - 74, y + 252); ctx.stroke();
  }
  // the three locks, stacked down the door's left edge (gone once it swings open)
  if (state.escaped) return;
  const lx = x + 16;
  lockPlate(ctx, lx, y + 34, "I · BRASS", state.locks.brass, (cx, cy) => {
    ellipse(ctx, cx, cy - 4, 9, 9, "#ffd98a");
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.moveTo(cx - 5, cy + 2); ctx.lineTo(cx + 5, cy + 2);
    ctx.lineTo(cx + 8, cy + 15); ctx.lineTo(cx - 8, cy + 15); ctx.closePath(); ctx.fill();
  });
  lockPlate(ctx, lx, y + 176, "II · KEYPAD", state.locks.keypad, (cx, cy) => {
    rr(ctx, cx - 19, cy - 17, 38, 34, 5); ctx.fillStyle = "#141a20"; ctx.fill();
    ctx.strokeStyle = "#7dffa8"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = "#7dffa8";
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
      ctx.fillRect(cx - 13 + c * 10, cy - 11 + r * 10, 6, 6);
  });
  lockPlate(ctx, lx, y + 318, "III · DIAL", state.locks.dial, (cx, cy) => {
    ellipse(ctx, cx, cy, 19, 19, "#33264f");
    ctx.strokeStyle = "#c9a24d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13);
      ctx.lineTo(cx + Math.cos(a) * 17.5, cy + Math.sin(a) * 17.5);
      ctx.stroke();
    }
    ellipse(ctx, cx, cy, 4.5, 4.5, "#ffd98a");
  });
}

export function drawRoom(ctx, state, t = 0) {
  ctx.clearRect(0, 0, W, H);
  drawWallsAndFloor(ctx);
  drawRug(ctx);
  drawWindow(ctx, t);
  drawBookshelf(ctx);
  drawVent(ctx, state);
  drawClock(ctx);
  drawPainting(ctx, state);
  drawDesk(ctx, state, t);
  drawPlantAndGlobe(ctx);
  drawDoor(ctx, state);
  drawCat(ctx, t);
  // vignette
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 360, 860);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}
