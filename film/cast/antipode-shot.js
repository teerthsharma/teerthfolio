// What the film needs beyond the character: the painted port in depth, the back of Antipode, and the light the change is made of.
import { mix, scale } from "../painter.js";
import { hash } from "./seal-head.js";
import { head } from "./antipode.js";
import { container, crane } from "./antipode-port.js";
import { arrow, ellipse, ORANGE, BONE } from "./antipode-wind.js";

const INK = "#0b0708", TAU = Math.PI * 2;
const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];

// the same drawing as flat light: what a body is while it changes
export const lit = (P, col, a = 1, grow = 0, edge = col) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => { if (!o.add && !o.soft) P.fill(q, { z: o.z, col, a1: a, wob: 0, clip: o.clip, clipZ: o.clipZ, cut: o.cut, ink: edge, inkA: a, inkW: grow }); },
  line: (q, w, c, o = {}) => { if (!o.add && !o.soft) P.line(q, (Array.isArray(w) ? w : [0, w, 0]).map((v) => (v && !o.clip ? v + grow : v)), col, { z: o.z, a1: a, wob: 0, clip: o.clip, clipZ: o.clipZ }); },
});

// one stack of containers: far things stay four strokes each
export function stacks(P, { y = 560, x0 = -100, x1 = 1380, w = 110, h = 38, seed = 0, haze = 1, max = 5 } = {}) {
  for (let i = 0, x = x0; x < x1; i++, x += w + 6) {
    const n = 1 + Math.floor(max * hash(i * 7 + seed) * hash(i + seed + 3) * 1.6);
    for (let j = 0; j < n; j++) {
      const k = hash(i * 13 + j * 5 + seed), Y = y - j * h, X = x + 8 * (hash(i + j * 9 + seed) - 0.5);
      const col = scale(k > 0.72 ? "#3a4154" : k > 0.5 ? "#7d7b78" : k > 0.25 ? "#141720" : "#222735", haze);
      const q = box(X, Y - h + 2, X + w, Y);
      P.fill(q, { col, ink: INK, inkW: 1.6, wob: 0.3, rim: scale("#8d93a6", haze), rimW: 3, rimDir: [-0.6, -0.8] });
      for (let r = 1; r < 6; r++) P.line([[X + (r * w) / 6, Y - h + 6], [X + (r * w) / 6, Y - 4]], [2, 3.4, 2], scale(col, 0.5), { wob: 0 });
      if (k > 0.6) P.line([[X + w * 0.3, Y - h / 2], [X + w * 0.68, Y - h / 2]], [3, 3], scale("#efe6d2", haze * 0.7), { wob: 0 });
    }
  }
}
// a floodlight mast and the cone it throws through the rain
export function mast(P, x, y, h, t = 0) {
  const top = y - h, f = 0.85 + 0.15 * Math.sin(t * 23 + x) * Math.sin(t * 7.3);
  P.fill([[x - 14, top + 12, 1], [x + 14, top + 12, 1], [x + 190, y, 1], [x - 190, y, 1]], { col: [0.75, 0.68, 0.55], add: 1, a1: 0.1 * f, soft: 40, wob: 0 });
  P.line([[x, y], [x, top]], [10, 5], INK);
  for (let i = 0; i < 9; i++) P.line([[x - 7, y - (i * h) / 9], [x + 7, y - ((i + 1) * h) / 9]], [2, 2], INK, { wob: 0 });
  P.fill(box(x - 34, top - 10, x + 34, top + 12), { col: "#1a1010", ink: INK, inkW: 3 });
  for (let i = -2; i <= 2; i++) P.fill(ellipse(x + i * 12, top + 1, 4.6), { col: [3.2 * f, 1.7 * f, 0.4], wob: 0 });
  P.fill(ellipse(x, top, 90, 40), { col: [1, 0.62, 0.25], add: 1, a1: 0.22 * f, soft: 60, wob: 0 });
}
// the ship at the quay: hull, bridge, boxes on deck
export function ship(P, x, y, k = 1) {
  P.with((u, v) => [x + u * k, y + v * k, k], () => {
    stacks(P, { y: -58, x0: -270, x1: 190, w: 62, h: 21, seed: 91, haze: 0.45, max: 4 });
    P.fill([[-340, -66, 1], [300, -56, 1], [372, -92, 1], [318, 4, 1], [-300, 6, 1]], { col: "#0c0d13", ink: INK, inkW: 2.4, rim: "#a59e8e", rimW: 3, rimDir: [-0.3, -0.95] });
    P.fill(box(212, -168, 288, -62), { col: "#242936", ink: INK, inkW: 2, rim: "#a59e8e", rimW: 3 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if (hash(i * 3 + j * 17) > 0.35) P.fill(box(218 + i * 11, -158 + j * 20, 225 + i * 11, -150 + j * 20), { col: [1.8, 0.9, 0.25], wob: 0 });
    P.line([[-340, -30], [330, -24]], [3, 3], "#6c6a66");
  });
}
// the quay at night, three depths: ship and far cranes, a wall of stacks, the near gantries and masts
export function quay(P, { t = 0, lean = 0, near = true } = {}) {
  const sway = lean + 0.012 * Math.sin(t * 2.3);
  // the far shore, paler in the rain, and the harbour water in front of it
  for (let i = 0; i < 9; i++) crane(P, { x: 40 + 150 * i + 60 * hash(i), y: 478, h: 92 + 40 * hash(i + 2), lean: sway * 1.4, col: "#2b303f", rim: "#8d93a6", boom: i % 2 ? 1 : -1 });
  stacks(P, { y: 484, seed: 29, haze: 0.62, w: 44, h: 11, max: 4 });
  const sea = box(-200, 478, 1480, 590);
  P.fill(sea, { col: "#777a84", col2: "#05070d", grad: [640, 474, 640, 556], ink: INK, inkW: 2 });
  for (let i = 0; i < 22; i++) { const x = -160 + 1600 * hash(i + 31), y = 496 + 88 * hash(i + 41) + 3 * Math.sin(t * 3 + i), L = 60 + 130 * hash(i + 2); P.fill([[x, y, 1], [x + L * 0.5, y - 5 - 14 * hash(i)], [x + L, y, 1], [x + L * 0.55, y - 2]], { clip: sea, col: "#05060b", a1: 0.9, wob: 0 }); }
  for (const [x, col] of [[70, "#ff9a30"], [330, "#d9cfb8"], [640, "#ff9a30"], [905, "#d9cfb8"], [1215, "#ff9a30"]]) for (let j = 0; j < 9; j++) { const y = 488 + 11 * j, w = (10 + 3.4 * j) * (0.6 + 0.6 * hash(x + j)), dx = 9 * Math.sin(t * 5 + j * 1.9 + x); P.line([[x + dx - w, y], [x + dx + w, y]], [0, 4.4, 0], col, { clip: sea, a1: 0.95 - j * 0.07, wob: 0 }); }
  for (let i = 0; i < 46; i++) { const x = -100 + 1480 * hash(i + 7), y = 486 + 68 * hash(i + 3) + 1.5 * Math.sin(t * 4 + i), L = 10 + 40 * hash(i) * ((y - 470) / 70); P.line([[x, y], [x + L, y]], [0, 1.2 + (y - 486) * 0.03, 0], i % 3 ? "#8d93a6" : "#fff3da", { clip: sea, wob: 0 }); }
  // spray thrown up where the swell hits the quay
  for (let i = 0; i < 9; i++) { const x = 40 + 150 * i + 50 * hash(i + 5), u = (t * 0.9 + hash(i + 9)) % 1; for (let j = -2; j <= 2; j++) P.line([[x + j * 7, 590 - 14 * u], [x + j * (10 + 26 * u), 590 - (52 - 7 * j * j) * Math.sin(Math.PI * u)]], [5, 0], "#e6e0d0", { a1: 0.8 * (1 - u), wob: 0 }); }
  ship(P, 420, 520, 0.9);
  // rain haze between the far water and the near steel
  P.fill(box(-300, 410, 1580, 540), { col: "#8a8290", a1: 0.2, soft: 80, wob: 0 });
  for (const [x, h, b] of [[120, 250, 1], [560, 210, -1], [860, 270, 1], [1180, 230, -1]]) crane(P, { x, y: 520, h, lean: sway * 0.8, col: "#0e1119", rim: "#6d7488", boom: b });
  stacks(P, { y: 556, x1: 250, seed: 5, haze: 0.5, w: 96, h: 30 });
  stacks(P, { y: 556, x0: 920, seed: 17, haze: 0.5, w: 96, h: 30 });
  if (!near) return;
  stacks(P, { y: 594, x0: -120, x1: 300, seed: 41, haze: 0.85, w: 128, h: 46, max: 6 });
  stacks(P, { y: 594, x0: 990, x1: 1400, seed: 63, haze: 0.85, w: 128, h: 46, max: 6 });
  crane(P, { x: 250, y: 600, h: 500, lean: sway, boom: 1, col: "#090b11", rim: "#b9b1a0" });
  crane(P, { x: 1060, y: 604, h: 440, lean: sway * 1.8, boom: -1, col: "#090b11", rim: "#b9b1a0" });
  mast(P, 70, 610, 470, t); mast(P, 1215, 620, 420, t);
  // rain breaking on the near boxes and bollards
  for (let i = 0; i < 26; i++) { const x = -60 + 1400 * hash(i + 71), y = 596 + 50 * hash(i + 73), u = (t * 3 + hash(i + 77)) % 1; for (const j of [-1, 0, 1]) P.line([[x + j * 4 * u, y], [x + j * (5 + 15 * u), y - (15 - 5 * j * j) * Math.sin(Math.PI * u)]], [3, 0], "#d9d2c4", { a1: 0.8 * (1 - u), wob: 0 }); }
  for (let i = 0; i < 7; i++) { const x = 60 + 195 * i; P.fill([[x - 16, 640, 1], [x - 12, 616], [x - 22, 606], [x, 596], [x + 22, 606], [x + 12, 616], [x + 16, 640, 1]], { col: "#0b0c12", ink: INK, inkW: 2.4, rim: "#ff8a1f", rimW: 4, rimDir: [-0.5, -0.86] }); }
}

// a ship's side close up, for the shot over his shoulder: its rail, ports and the sea it rides
export function hull(P, t = 0) {
  const h = 6 * Math.sin(t * 2.1);
  P.with((u, v) => [u, v + h], () => {
    for (let i = 0; i < 5; i++) crane(P, { x: 420 + 200 * i + 60 * hash(i + 4), y: 520, h: 130 + 60 * hash(i), lean: 0.02 * Math.sin(t * 2 + i), col: "#232938", rim: "#8d93a6", boom: i % 2 ? 1 : -1 });
    const side = [[-260, 448, 1], [200, 476], [620, 520], [900, 512], [1150, 444], [1420, 396, 1], [1240, 800, 1], [-260, 800, 1]];
    P.fill(side, { col: "#1b1e29", col2: "#07080d", grad: [640, 470, 640, 720], ink: INK, inkW: 6, rim: "#b9b1a0", rimW: 9, rimDir: [-0.2, -0.98], tex: 0.3 });
    const on = { clip: side };
    P.fill([[-260, 640], [640, 664], [1420, 560], [1420, 800], [-260, 800]], { col: "#4a170c", ...on });
    P.line([[-260, 640], [640, 664], [1420, 560]], [7, 7, 7], "#c9bca8", on);
    for (let i = 0; i < 15; i++) { const x = -150 + 108 * i + 20 * hash(i); P.line([[x, 470], [x - 8, 800]], [3, 3], "#06070b", { ...on, wob: 0 }); P.line([[x + 36, 530 + 30 * hash(i + 1)], [x + 34, 620 + 60 * hash(i + 2)]], [7, 0], "#7a2f10", { ...on, a1: 0.8 }); }
    for (let i = 0; i < 10; i++) { const x = -40 + 126 * i, y = 560 + 24 * Math.sin((i / 10) * Math.PI) - (i > 7 ? (i - 7) * 26 : 0); P.fill(ellipse(x, y, 19), { col: "#8a857c", ink: INK, inkW: 4 }); P.fill(ellipse(x, y, 11), { col: hash(i + 6) > 0.4 ? [2.2, 1.1, 0.3] : "#0b0d14", wob: 0 }); }
    const rail = [[-260, 410], [200, 440], [620, 484], [900, 476], [1150, 408], [1420, 358]];
    for (let i = 0; i < 22; i++) { const x = -220 + 76 * i, y = x < 200 ? 452 + x * 0.065 : x < 620 ? 465 + (x - 200) * 0.105 : x < 900 ? 514 : 514 - (x - 900) * 0.27; P.line([[x, y], [x, y - 40]], [6, 5], "#0b0c12", { wob: 0 }); }
    P.line(rail, rail.map(() => 8), "#0b0c12"); P.line(rail.map(([x, y]) => [x, y - 3]), rail.map(() => 2.5), "#b9b1a0");
  });
}
// looking up from under a portal crane: two legs closing overhead, the braces between, the wet deck
export function under(P, t = 0) {
  const sw = 7 * Math.sin(t * 2.3);
  // the floodlit cloud behind the crane, so its steel reads as a black cut-out
  P.fill(ellipse(700, 330, 620, 300, 28), { col: [0.62, 0.55, 0.45], add: 1, a1: 0.2, soft: 190, wob: 0 });
  stacks(P, { y: 600, seed: 29, haze: 0.5, w: 58, h: 16, max: 5 });
  const deck = box(-200, 596, 1480, 800);
  P.fill(deck, { col: "#262a36", col2: "#05060a", grad: [640, 596, 640, 700], ink: INK, inkW: 3 });
  for (let i = 0; i < 26; i++) { const x = -100 + 1480 * hash(i + 17), y = 604 + 100 * hash(i + 23), L = 20 + 80 * hash(i); P.line([[x, y], [x + L, y]], [0, 3 + (y - 600) * 0.03, 0], i % 3 ? "#8d93a6" : "#ff9a30", { clip: deck, wob: 0 }); }
  const steel = { col: "#10141d", ink: INK, inkW: 4, rim: "#efe6d2", rimW: 12, rimDir: [-0.8, -0.6] };
  const legs = [[70, 330], [1210, 940]];
  for (let i = 0; i < 4; i++) { const u = i / 4, v = (i + 1) / 4, at = (k, s) => [mix(legs[k][0], legs[k][1], s) + sw * s, mix(800, -80, s)]; for (const k of [0, 1]) P.line([at(k, u), at(k, v)].map((q, j) => [q[0] + (k ? 90 : -90) * (1 - (j ? v : u) * 0.6), q[1]]), [10, 10], "#0d1017"); P.line([at(0, u), [at(0, v)[0] - 70 * (1 - v), at(0, v)[1]]], [9, 9], "#161a24"); P.line([at(1, u), [at(1, v)[0] + 70 * (1 - v), at(1, v)[1]]], [9, 9], "#161a24"); }
  for (const [x0, x1] of legs) P.fill([[x0 - 74, 800, 1], [x0 + 74, 800, 1], [x1 + sw + 30, -80, 1], [x1 + sw - 30, -80, 1]], steel);
  P.fill([[150, 76, 1], [1130, 76, 1], [1122, 132, 1], [158, 132, 1]].map(([x, y]) => [x + sw, y, 1]), steel);
  for (let i = 0; i < 12; i++) P.line([[180 + i * 78 + sw, 128], [219 + i * 78 + sw, 80], [258 + i * 78 + sw, 128]], [6, 6, 6], "#2b303f", { wob: 0 });
  for (const x of [260, 1020]) { P.fill(ellipse(x + sw, 146, 17, 12), { col: [3, 1.7, 0.5], wob: 0 }); P.fill([[x + sw - 12, 150, 1], [x + sw + 12, 150, 1], [x + 170, 620, 1], [x - 170, 620, 1]], { col: [0.75, 0.66, 0.5], add: 1, a1: 0.09, soft: 40, wob: 0 }); }
}

// arrows of the wind spiralling on a centre; flip reverses every one where it stands
export function swarm(P, { x = 640, y = 360, t = 0, n = 24, r0 = 640, r1 = 120, pull = 0.45, spin = 1, squash = 0.55, flip = 0, size = 1, a1 = 1, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), u = (hash(i + seed + 40) + t * pull * (0.6 + 0.8 * h)) % 1, r = mix(r0, r1, u), th = h * TAU + spin * (t * 1.9 + u * 2.6);
    const at = (a) => [x + r * Math.cos(a), y + r * squash * Math.sin(a)];
    const p = at(th), q = at(th + 0.02 * spin), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + flip, fade = a1 * Math.min(1, Math.sin(Math.PI * u) * 2);
    if (fade <= 0.02) continue;
    const s = size * (0.6 + 0.8 * hash(i + seed + 9)) * (0.7 + 0.5 * Math.sin(th) * squash + 0.2);
    P.line([at(th - 0.5 * spin), at(th - 0.25 * spin), p], [0, 3 * s, 2 * s], i % 3 ? ORANGE : BONE, { a1: 0.45 * fade, wob: 0 });
    arrow(P, { x: p[0], y: p[1], ang, len: 62 * s, w: 6.5 * s, col: i % 3 ? ORANGE : BONE, a1: fade, glow: 0.6 });
  }
}

// boxes the gale has lifted, tumbling round a centre, each wearing its arrow
export function flying(P, { x = 640, y = 260, t = 0, n = 7, r = 430, squash = 0.5, spin = 1, size = 1, out = 0, back = false } = {}) {
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU + spin * t * 0.7 + hash(i), R = r * (0.72 + 0.4 * hash(i + 4)) * (1 + out);
    const X = x + R * Math.cos(th), Y = y + R * squash * Math.sin(th), w = size * (70 + 60 * hash(i + 8)) * (1 + 0.25 * Math.sin(th));
    container(P, { x: X, y: Y, w, ang: 0.5 * Math.sin(th * 2 + i) + t * (hash(i + 2) - 0.5), back, col: i % 3 === 1 ? "#8c8273" : "#a8420f", dark: i % 3 === 1 ? "#3c3430" : "#3e160c", lit: i % 3 === 1 ? "#c9bca8" : "#d0651f" });
    arrow(P, { x: X - w * 0.1, y: Y - w * 0.34, ang: th + (spin * Math.PI) / 2 + (back ? Math.PI : 0), len: w * 0.55, w: w * 0.045, col: ORANGE, glow: 0.7 });
  }
}

// a lattice jib from its pivot out to its hook
export function jib(P, px, py, ang, len) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v) => [px + u * c - v * s, py + u * s + v * c];
  // rust steel inside black ink, so it stands off a black sky
  for (const [w, col] of [[9, INK], [0, "#b4520e"]]) {
    for (let i = 0; i < 11; i++) P.line([at((i / 11) * len, i % 2 ? 34 - i * 2 : i * 2 - 34), at(((i + 1) / 11) * len, i % 2 ? i * 2 - 32 : 32 - i * 2)], [7 + w, 7 + w], col, { wob: 0 });
    for (const v of [-26, 26]) P.line([at(0, v * 1.5), at(len, v * 0.4)], [15 + w, 10 + w], col, { wob: 0 });
  }
  P.line([at(0, -43), at(len, -14)], [4, 3], "#ffd9a0", { wob: 0 });
  P.fill([at(len - 6, -24), at(len + 40, -20), at(len + 46, 22), at(len - 6, 24)].map((q) => [...q, 1]), { col: "#e8791a", ink: INK, inkW: 4, rim: "#ffd9a0", rimW: 6, rimDir: [-0.5, -0.86] });
}

// Antipode from behind the right shoulder, facing into the storm: one solid figure of coat, neck, three-quarter head and hair
export function back(P, { t = 0, x = 0, y = 0 } = {}) {
  P.with((u, v) => [u + x, v + y], () => {
    const w = (i, a = 9) => [a * Math.sin(t * 6.1 + i * 1.7), a * 0.7 * Math.cos(t * 7.3 + i)];
    const T = (X, Y, i) => [X + w(i)[0], Y + w(i)[1], 1];
    // shoulder, upper arm and reaching arm are one outline
    const coat = [[-90, 760, 1], [-40, 580], [80, 496], [190, 458], [350, 452], [470, 474], [560, 462], [650, 432], [712, 414, 1], [738, 478, 1], [652, 522], [578, 578], [552, 630], [588, 694], [600, 760, 1]];
    P.fill(coat, { col: "#eee6d2", col2: "#a89886", grad: [470, 500, 120, 720], hard: 0.62, jag: 34, ink: INK, inkW: 6, rim: "#ff8a1f", rimW: 14, rimDir: [0.6, -0.8], tex: 0.25 });
    const on = { clip: coat };
    for (const q of [[[738, 478], [652, 522], [578, 578], [552, 630], [600, 760], [500, 760], [478, 640], [540, 560], [620, 512]], [[-90, 760], [-40, 580], [60, 520], [20, 620], [30, 760]]]) P.fill(q, { col: "#8a7a74", ...on });
    P.fill([[228, 556, 1], [302, 556, 1], [304, 648, 1], [358, 646, 1], [272, 756, 1], [178, 652, 1], [230, 650, 1]], { col: INK, ...on });
    P.fill([[470, 474], [560, 462], [650, 432], [712, 414], [640, 468], [556, 506], [470, 522], [392, 512]], { col: "#c9bca8", ...on });
    P.line([[110, 508], [210, 500], [330, 488], [430, 512], [478, 640]], [0, 5, 5, 5, 0], INK, on);
    for (const x of [500, 566]) P.line([[x - 14, 430, 1], [x + 30, 510, 1], [x + 2, 600, 1]], [16, 22, 16], INK, on);
    for (const q of [[[60, 540], [128, 620], [132, 750]], [[470, 494], [446, 570], [492, 660]], [[520, 500], [570, 510], [612, 480]], [[392, 560], [404, 650], [440, 720]]]) P.line(q, [0, 12, 3], INK, on);
    P.line([[456, 540], [560, 500], [710, 456]], [30, 24, 18], INK, on);
    // the same seal and the same hair as from the front, turned into the storm
    P.with((u, v) => [320 + (u - 640) * 1.06, 326 + (v - 250) * 1.06, 1.06], () => head(P, { t, expr: "power", wind: 2, yaw: 0.55, pitch: -0.04, roll: 0.05 }));
    // the two wings stand out of the collar band, which covers their roots
    for (const [q, col] of [[[[150, 476, 1], [104, 376, 1], [190, 432], [246, 500, 1]], "#eee6d2"], [[[330, 502, 1], [452, 390, 1], [428, 452], [406, 492, 1]], "#ab9a88"]]) P.fill(q, { col, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 8, rimDir: [0.5, -0.86] });
    const band = [[70, 540, 1], [138, 466], [176, 448], [268, 486], [390, 448], [466, 468, 1], [404, 508], [272, 546], [160, 530]];
    P.fill(band, { col: "#eee6d2", col2: "#ab9a88", grad: [150, 470, 400, 520], hard: 0.6, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 8, rimDir: [0.5, -0.86] });
    P.line([[146, 466], [268, 508], [398, 468]], [16, 20, 16], INK, { clip: band });
  });
}
