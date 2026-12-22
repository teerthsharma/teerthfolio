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
  line: (q, w, c, o = {}) => { if (!o.add && !o.soft) P.line(q, w, col, { z: o.z, a1: a, wob: 0, clip: o.clip, clipZ: o.clipZ }); },
});

// one stack of containers: far things stay four strokes each
export function stacks(P, { y = 560, x0 = -100, x1 = 1380, w = 110, h = 38, seed = 0, haze = 1, max = 5 } = {}) {
  for (let i = 0, x = x0; x < x1; i++, x += w + 6) {
    const n = 1 + Math.floor(max * hash(i * 7 + seed) * hash(i + seed + 3) * 1.6);
    for (let j = 0; j < n; j++) {
      const k = hash(i * 13 + j * 5 + seed), Y = y - j * h, X = x + 8 * (hash(i + j * 9 + seed) - 0.5);
      const col = scale(k > 0.72 ? "#a8420f" : k > 0.5 ? "#8c8273" : k > 0.25 ? "#2a1a18" : "#4a1c0e", haze);
      const q = box(X, Y - h + 2, X + w, Y);
      P.fill(q, { col, ink: INK, inkW: 1.6, wob: 0.3, rim: scale("#ff8a1f", haze), rimW: 3, rimDir: [-0.6, -0.8] });
      for (let r = 1; r < 6; r++) P.line([[X + (r * w) / 6, Y - h + 6], [X + (r * w) / 6, Y - 4]], [2, 3.4, 2], scale(col, 0.5), { wob: 0 });
      if (k > 0.6) P.line([[X + w * 0.3, Y - h / 2], [X + w * 0.68, Y - h / 2]], [3, 3], scale("#efe6d2", haze * 0.7), { wob: 0 });
    }
  }
}
// a floodlight mast and the cone it throws through the rain
export function mast(P, x, y, h, t = 0) {
  const top = y - h, f = 0.85 + 0.15 * Math.sin(t * 23 + x) * Math.sin(t * 7.3);
  P.fill([[x - 14, top + 12, 1], [x + 14, top + 12, 1], [x + 190, y, 1], [x - 190, y, 1]], { col: [1, 0.42, 0.05], add: 1, a1: 0.11 * f, soft: 40, wob: 0 });
  P.line([[x, y], [x, top]], [10, 5], INK);
  for (let i = 0; i < 9; i++) P.line([[x - 7, y - (i * h) / 9], [x + 7, y - ((i + 1) * h) / 9]], [2, 2], INK, { wob: 0 });
  P.fill(box(x - 34, top - 10, x + 34, top + 12), { col: "#1a1010", ink: INK, inkW: 3 });
  for (let i = -2; i <= 2; i++) P.fill(ellipse(x + i * 12, top + 1, 4.6), { col: [3.2 * f, 1.7 * f, 0.4], wob: 0 });
  P.fill(ellipse(x, top, 90, 40), { col: [1, 0.5, 0.08], add: 1, a1: 0.3 * f, soft: 60, wob: 0 });
}
// the ship at the quay: hull, bridge, boxes on deck
export function ship(P, x, y, k = 1) {
  P.with((u, v) => [x + u * k, y + v * k, k], () => {
    stacks(P, { y: -58, x0: -270, x1: 190, w: 62, h: 21, seed: 91, haze: 0.45, max: 4 });
    P.fill([[-340, -66, 1], [300, -56, 1], [372, -92, 1], [318, 4, 1], [-300, 6, 1]], { col: "#120a0c", ink: INK, inkW: 2.4, rim: "#b4520e", rimW: 3, rimDir: [-0.3, -0.95] });
    P.fill(box(212, -168, 288, -62), { col: "#2a2020", ink: INK, inkW: 2, rim: "#c25a10", rimW: 3 });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if (hash(i * 3 + j * 17) > 0.35) P.fill(box(218 + i * 11, -158 + j * 20, 225 + i * 11, -150 + j * 20), { col: [1.8, 0.9, 0.25], wob: 0 });
    P.line([[-340, -30], [330, -24]], [3, 3], "#6c2408");
  });
}
// the quay at night, three depths: ship and far cranes, a wall of stacks, the near gantries and masts
export function quay(P, { t = 0, lean = 0, near = true } = {}) {
  const sway = lean + 0.012 * Math.sin(t * 2.3);
  ship(P, 420, 520, 0.9);
  for (const [x, h, b] of [[120, 250, 1], [560, 210, -1], [860, 270, 1], [1180, 230, -1]]) crane(P, { x, y: 520, h, lean: sway * 0.6, col: "#1c0f10", rim: "#7a3408", boom: b });
  stacks(P, { y: 556, seed: 5, haze: 0.5, w: 96, h: 30 });
  if (!near) return;
  stacks(P, { y: 594, x0: -120, x1: 300, seed: 41, haze: 0.85, w: 128, h: 46, max: 6 });
  stacks(P, { y: 594, x0: 990, x1: 1400, seed: 63, haze: 0.85, w: 128, h: 46, max: 6 });
  crane(P, { x: 250, y: 600, h: 500, lean: sway, boom: 1 });
  crane(P, { x: 1060, y: 604, h: 440, lean: sway * 1.8, boom: -1 });
  mast(P, 70, 610, 470, t); mast(P, 1215, 620, 420, t);
  for (let i = 0; i < 7; i++) { const x = 60 + 195 * i; P.fill([[x - 16, 640, 1], [x - 12, 616], [x - 22, 606], [x, 596], [x + 22, 606], [x + 12, 616], [x + 16, 640, 1]], { col: "#160c0c", ink: INK, inkW: 2.4, rim: "#ff8a1f", rimW: 4, rimDir: [-0.5, -0.86] }); }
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

// Antipode from behind the right shoulder, facing into the storm: hair, collar, the arrow down the coat's back
export function back(P, { t = 0, x = 0, y = 0 } = {}) {
  P.with((u, v) => [u + x, v + y], () => {
    const w = (i, a = 9) => [a * Math.sin(t * 6.1 + i * 1.7), a * 0.7 * Math.cos(t * 7.3 + i)];
    const T = (X, Y, i) => [X + w(i)[0], Y + w(i)[1], 1];
    const coat = [[-90, 760, 1], [-40, 580], [80, 500], [200, 462], [330, 466], [452, 502], [520, 590], [574, 760, 1]];
    P.fill(coat, { col: "#cfc6b4", col2: "#6c5a57", grad: [470, 520, 60, 700], hard: 0.6, jag: 34, ink: INK, inkW: 6, rim: "#ff8a1f", rimW: 16, rimDir: [0.85, -0.5], tex: 0.25 });
    const on = { clip: coat };
    P.fill([[222, 500, 1], [296, 500, 1], [298, 620, 1], [352, 618, 1], [266, 748, 1], [172, 624, 1], [224, 622, 1]], { col: INK, ...on });
    for (const q of [[[40, 560], [120, 640], [130, 760]], [[440, 540], [390, 640], [420, 760]]]) P.line(q, [0, 12, 3], INK, on);
    // the arm that reaches out
    const arm = [[430, 520, 1], [520, 470], [640, 440], [712, 414, 1], [738, 478, 1], [650, 520], [556, 580], [480, 640, 1]];
    P.fill(arm, { col: "#eee6d2", col2: "#ab9a88", grad: [560, 430, 600, 560], hard: 0.8, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 10, rimDir: [0.3, -0.95] });
    P.line([[470, 566], [580, 508], [690, 462]], [34, 28, 20], INK, { clip: arm });
    // the collar's wings
    for (const [q, col] of [[[[96, 392, 1], [170, 470], [260, 492], [262, 540, 1], [150, 530], [92, 470]], "#eee6d2"], [[[454, 392, 1], [392, 468], [300, 492], [302, 540, 1], [404, 530], [462, 468]], "#ab9a88"]]) P.fill(q, { col, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 8, rimDir: [0.5, -0.86] });
    // one cheek of grey fur and an ear, on the side the face is turned to
    P.fill([[372, 270], [420, 286], [446, 330], [432, 356], [454, 372], [420, 392], [428, 424], [380, 444], [340, 420]], { col: "#807a7f", col2: "#585259", grad: [440, 320, 350, 420], ink: INK, inkW: 4, rim: "#ff8a1f", rimW: 10, rimDir: [0.9, -0.3], tex: 0.3 });
    for (let i = 0; i < 5; i++) P.line([[436, 344 + i * 9], [496, 334 + i * 15 + w(i, 4)[1]], [548, 340 + i * 22]], [2.4, 1.6, 0], "#eee7e2", { a1: 0.9 });
    // the hair, combed back toward us and torn off to the left by the wind
    const mane = [[380, 214], [412, 262], [396, 318], T(420, 372, 1), [356, 352], [352, 420], T(330, 488, 2), [280, 430], T(214, 494, 3), [200, 416], T(84, 448, 4), [142, 372], T(-24, 344, 5), [112, 298], T(6, 190, 6), [156, 210], T(108, 82, 7), [228, 144], T(266, 40, 8), [318, 130], T(404, 88, 9), [386, 166], T(474, 168, 10)];
    P.fill(mane, { col: "#100c12", col2: "#2b222c", grad: [220, 420, 360, 150], hard: 0.45, jag: 40, ink: INK, inkW: 5, rim: "#ff8a1f", rimW: 14, rimDir: [0.8, -0.6] });
    const c = { clip: mane };
    [[[370, 180], [220, 220], [60, 200]], [[380, 230], [240, 270], [40, 336]], [[370, 290], [260, 340], [120, 430]], [[350, 330], [300, 400], [230, 468]], [[340, 160], [260, 110], [150, 108]], [[390, 200], [330, 130], [270, 70]], [[330, 260], [190, 300], [70, 380]]].forEach((q, i) => {
      P.line(q, [0, 13, 0], i % 2 ? "#453643" : "#80686e", c);
      P.line(q.map(([X, Y]) => [X + 8, Y + 20]), [0, 6, 0], INK, c);
    });
  });
}
