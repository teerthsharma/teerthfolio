// What the film needs beyond the character: the painted port in depth, the back of Antipode, and the light the change is made of.
import { mix, scale } from "../painter.js";
import { hash } from "./seal-head.js";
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
  P.fill(sea, { col: "#c4bca8", col2: "#0a0c13", grad: [640, 478, 640, 560], ink: INK, inkW: 2 });
  for (let i = 0; i < 46; i++) { const x = -100 + 1480 * hash(i + 7), y = 486 + 68 * hash(i + 3) + 1.5 * Math.sin(t * 4 + i), L = 16 + 70 * hash(i) * ((y - 470) / 70); P.line([[x, y], [x + L, y]], [0, 1.6 + (y - 486) * 0.05, 0], i % 3 ? "#cfc6b0" : "#fff3da", { clip: sea, wob: 0 }); }
  ship(P, 420, 520, 0.9);
  for (const [x, h, b] of [[120, 250, 1], [560, 210, -1], [860, 270, 1], [1180, 230, -1]]) crane(P, { x, y: 520, h, lean: sway * 0.8, col: "#0e1119", rim: "#6d7488", boom: b });
  stacks(P, { y: 556, x1: 250, seed: 5, haze: 0.5, w: 96, h: 30 });
  stacks(P, { y: 556, x0: 920, seed: 17, haze: 0.5, w: 96, h: 30 });
  if (!near) return;
  stacks(P, { y: 594, x0: -120, x1: 300, seed: 41, haze: 0.85, w: 128, h: 46, max: 6 });
  stacks(P, { y: 594, x0: 990, x1: 1400, seed: 63, haze: 0.85, w: 128, h: 46, max: 6 });
  crane(P, { x: 250, y: 600, h: 500, lean: sway, boom: 1, col: "#090b11", rim: "#b9b1a0" });
  crane(P, { x: 1060, y: 604, h: 440, lean: sway * 1.8, boom: -1, col: "#090b11", rim: "#b9b1a0" });
  mast(P, 70, 610, 470, t); mast(P, 1215, 620, 420, t);
  for (let i = 0; i < 7; i++) { const x = 60 + 195 * i; P.fill([[x - 16, 640, 1], [x - 12, 616], [x - 22, 606], [x, 596], [x + 22, 606], [x + 12, 616], [x + 16, 640, 1]], { col: "#0b0c12", ink: INK, inkW: 2.4, rim: "#ff8a1f", rimW: 4, rimDir: [-0.5, -0.86] }); }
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
    for (const q of [[[60, 540], [128, 620], [132, 750]], [[470, 494], [446, 570], [492, 660]], [[520, 500], [570, 510], [612, 480]], [[392, 560], [404, 650], [440, 720]]]) P.line(q, [0, 12, 3], INK, on);
    P.line([[456, 540], [560, 500], [710, 456]], [30, 24, 18], INK, on);
    // neck and round skull in one outline, a short muzzle past the far cheek
    const head = [[190, 480, 1], [164, 392], [162, 296], [204, 218], [288, 180], [378, 190], [436, 240], [460, 302], [470, 334], [500, 344], [514, 372], [504, 402], [472, 422], [424, 428], [390, 452], [372, 490, 1]];
    P.fill(head, { col: "#f3ebdc", col2: "#bda896", grad: [440, 300, 190, 440], hard: 0.85, ink: INK, inkW: 5.5, rim: "#ff8a1f", rimW: 12, rimDir: [0.9, -0.3], tex: 0.18 });
    const h = { clip: head };
    P.fill(ellipse(466, 378, 48, 40, 18), { col: "#f4ddb8", col2: "#d9b489", grad: [490, 360, 430, 410], hard: 0.85, ink: INK, inkW: 4 });
    P.fill(ellipse(496, 350, 21, 15), { col: "#2a232c", ink: INK, inkW: 3 });
    P.fill(ellipse(488, 345, 6, 4), { col: "#a9adbb", wob: 0 });
    const maw = [[506, 392, 1], [476, 398], [444, 394], [422, 380, 1], [436, 410], [464, 424], [490, 416]];
    P.fill(maw, { col: "#2a060d", col2: "#8c2030", grad: [460, 394, 460, 426], ink: INK, inkW: 4.5 });
    P.fill([[466, 397, 1], [481, 395, 1], [472, 413, 1]], { col: "#fffaf0", ink: INK, inkW: 2 });
    P.line([[418, 372], [422, 380], [434, 386]], [0, 4.5, 0], INK);
    P.line([[500, 368], [498, 380], [506, 390]], [3, 3, 1], INK);
    for (const [dx, dy] of [[448, 366], [462, 372], [446, 380], [478, 378], [462, 386]]) P.fill(ellipse(dx, dy, 3.2), { col: INK, wob: 0 });
    P.fill(ellipse(392, 364, 27, 14), { col: "#f2969c", a1: 0.75, soft: 5, ...h });
    // the same eye as the front face: tipped down to the nose, orange under an ink lid
    const eye = [[362, 290, 1], [388, 286], [416, 300], [436, 322], [446, 330, 1], [424, 334], [398, 326], [378, 312]];
    P.fill(eye, { col: "#ff5600", col2: "#ffc23a", grad: [400, 292, 410, 332], ink: INK, inkW: 5, wob: 0.3 });
    P.fill(ellipse(414, 314, 6, 12), { col: "#2a0602", clip: eye, wob: 0 });
    P.fill(ellipse(404, 305, 4.5), { col: "#fffaf0", wob: 0 });
    P.line(eye.slice(0, 5).map(([x, y]) => [x, y]), [3, 9, 7, 5, 2], INK);
    P.line([[356, 262], [398, 270], [444, 304]], [3, 16, 4], INK, h);
    for (let i = 0; i < 5; i++) P.line([[470, 366 + i * 7], [532, 360 + i * 14 + w(i, 4)[1]], [590, 370 + i * 22]], [3, 2, 0], "#fbf6ea", { a1: 0.95 });
    // the hair lies back over the skull and streams off behind it
    const mane = [[436, 262], [398, 206], [326, 168], [246, 174], [186, 212], [92, 252], T(-60, 300, 1), [70, 322], T(-30, 410, 2), [98, 392], T(40, 492, 3), [150, 440], [204, 448, 1], [226, 382], [256, 320], [310, 262], [372, 240]];
    P.fill(mane, { col: "#100c12", col2: "#2b222c", grad: [220, 420, 360, 170], hard: 0.45, jag: 30, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 12, rimDir: [0.4, -0.9] });
    const c = { clip: mane };
    [[[420, 248], [300, 186], [170, 240], [-20, 296]], [[396, 242], [290, 212], [180, 290], [0, 400]], [[340, 248], [256, 270], [190, 370], [70, 476]]].forEach((q, i) => {
      P.line(q, [0, 12, 7, 0], i % 2 ? "#453643" : "#80686e", c);
      P.line(q.map(([X, Y]) => [X + 10, Y + 24]), [0, 6, 4, 0], INK, c);
    });
    // the two wings stand out of the collar band, which covers their roots
    for (const [q, col] of [[[[150, 476, 1], [104, 376, 1], [190, 432], [246, 500, 1]], "#eee6d2"], [[[330, 502, 1], [452, 390, 1], [428, 452], [406, 492, 1]], "#ab9a88"]]) P.fill(q, { col, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 8, rimDir: [0.5, -0.86] });
    const band = [[150, 446], [268, 484], [390, 446], [410, 500], [272, 548], [136, 500]];
    P.fill(band, { col: "#eee6d2", col2: "#ab9a88", grad: [150, 470, 400, 520], hard: 0.6, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 8, rimDir: [0.5, -0.86] });
    P.line([[146, 466], [268, 508], [398, 468]], [16, 20, 16], INK, { clip: band });
  });
}
