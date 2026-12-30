// 6, close and low: he walks up the falling pieces as if they were a stair. The seal from the collar down, long black coat, a cape that
// ends in a tail, hind flippers on broken black glass; then from below and close, coming up against the window that grows to plain light.
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";
import { fluke } from "./demon-king-seal-shot3.js";

export const DUR = 1.1;
const SKY = [860, 40];

// a slab of the broken wall: top face, broken side, cracks. age < 0: waiting; >= 0: trodden on, flaring and burning away
function step(P, x, y, w, age, seed) {
  const burn = ramp(0.16, 0.75, age), k = 1 - 0.55 * burn, drop = 90 * burn * burn, n = 11;
  const top = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832 + 0.25 * hash(i + seed), r = 0.74 + 0.36 * hash(i * 3 + seed); return [x + w * k * r * Math.cos(a), y + drop + w * k * r * 0.3 * Math.sin(a), 1]; });
  const th = w * 0.2 * k, under = top.slice(0, 6).map(([a, b], i) => [mix(a, x, 0.12), b + th * (0.7 + 1.1 * hash(i + seed + 5)), 1]);
  const lit = age >= 0 ? Math.exp(-age * 3.5) : 0, hot = age >= 0 ? 1 - 0.55 * burn : 0;
  if (age >= 0) P.fill(oval(x, y + drop + 8, w * (1.25 + 0.5 * lit), w * (0.5 + 0.25 * lit)), { col: [0.6 * hot, 0.22 * hot, 1.7 * hot], add: 1, soft: w * 0.3, a1: 0.45 + 0.55 * lit, wob: 0 });
  P.fill([...top.slice(0, 6), ...under.slice().reverse()], { col: "#1a0a34", col2: "#05020c", grad: [x - w * 0.6, y, x + w * 0.4, y + th * 2], hard: 0.75, ink: INK, inkW: 4, rim: "#6a2ca8", rimW: 9, rimDir: [-0.3, 0.9], wob: 0 });
  for (const i of [1, 3, 5]) P.line([top[i], under[i]], [4 * k, 0], [0.55, 0.28, 1.2], { wob: 2 });
  P.fill(top, { col: "#0a0418", col2: age >= 0 ? "#3c1a86" : "#5a1030", grad: [x - w * 0.5, y + drop + w * 0.2, x + w * 0.5, y + drop - w * 0.3], hard: 0.55, wob: 0 });
  // the sky caught in the glass, and the breaks in it
  P.fill([[x - w * 0.5, y + drop + w * 0.14], [x + w * 0.12, y + drop - w * 0.3], [x + w * 0.4, y + drop - w * 0.3], [x - w * 0.22, y + drop + w * 0.2]], { col: "#e8506a", a1: 0.28 * (1 - burn), soft: 3, clip: top, wob: 0 });
  P.line([[x + w * 0.18, y + drop - w * 0.34], [x + w * 0.05, y + drop - w * 0.04], [x + w * 0.3, y + drop + w * 0.1], [x + w * 0.24, y + drop + w * 0.34]], [3, 2.4, 1.6, 0], [1.2, 0.8, 2.4], { clip: top, wob: 3, a1: 0.9 });
  P.line([[x - w * 0.55, y + drop - w * 0.2], [x - w * 0.24, y + drop - w * 0.01], [x - w * 0.34, y + drop + w * 0.3]], [2.6, 1.8, 0], [0.8, 0.4, 1.7], { clip: top, wob: 3 });
  const edge = [...top, top[0]];
  if (age >= 0) {
    P.line(edge, Array(n + 1).fill(16 * hot), [1.1, 0.4, 2.8], { add: 1, soft: 9, a1: 0.8 * hot, wob: 6 });
    P.line(edge, Array(n + 1).fill(mix(5, 10, lit) * hot), [2.7 * hot, 2.2 * hot, 3.2], { wob: 3 + 9 * burn });
    for (let i = 0; i < 40; i++) {
      const u = hash(i + seed), a = age * (0.5 + hash(i + seed + 9)) - 0.08 * hash(i + 3), px = x + (u * 2 - 1) * w * 1.05 + 30 * Math.sin(i + a * 6), py = y + drop + (hash(i + 7) - 0.5) * w * 0.3 - 40 * hash(i) - 300 * a, r = 4 + 7 * hash(i + 2) ** 2;
      if (a > 0 && a < 0.75) P.fill([[px, py - r * 2.2, 1], [px + r, py, 1], [px, py + r, 1], [px - r * 0.7, py - r * 0.3, 1]], { col: i % 3 ? [1.5, 0.6, 3] : [3, 2.6, 3.2], a1: 1 - a / 0.75, wob: 0 });
    }
    // the footfall: a ring that runs out flat across the air
    if (age < 0.28) { const R = w * (0.8 + 4 * age); P.line(oval(x, y, R, R * 0.3, 48).concat([[x + R, y]]), Array(49).fill(9 * (1 - age / 0.28)), [2.2, 1.6, 3.1], { add: 0.6, soft: 2, a1: 1 - age / 0.28, wob: 0 }); }
  } else {
    P.line(edge, Array(n + 1).fill(3.4), [0.85, 0.3, 1.2], { wob: 0 });
    P.line([top[6], top[7], top[8], top[9]], [0, 4.6, 4, 0], [1.9, 0.7, 0.9], { wob: 0 });
  }
}

// one hind flipper, heel at (x, y - 120), webbed toes fanned down to y; glow: the step's light from under it
function flipper(P, x, y, s, ang, glow = 0, far = false) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, at = (u, v, q) => [x + u * c - v * n, y + u * n + v * c, ...(q ? [q] : [])], poly = (a) => a.map((p) => at(...p));
  const shape = poly([[-60, -240], [-70, -170], [-96, -96], [-160, 18], [-142, 44], [-110, 30, 1], [-86, 40], [-62, 8, 1], [-34, 22], [-10, -4, 1], [6, 8], [24, -6, 1], [46, 22], [68, 6, 1], [96, 42], [122, 28, 1], [150, 44], [166, 14], [152, -96], [160, -170], [150, -240]]);
  // the near one has no top edge: it comes out of the belly; the far one is solid grey behind it, lit by violet
  const open = far ? {} : { clip: poly([[-240, -196, 1], [240, -196, 1], [240, 220, 1], [-240, 220, 1]]), clipSoft: 80 * s };
  P.fill(shape, { col: far ? "#77718c" : "#a9a3b8", col2: far ? "#3a3458" : "#4b4466", grad: [...at(-50, -120), ...at(70, 0)], hard: 0.7, jag: 14, tex: 0.34, ink: INK, inkW: 6, rim: far ? "#a878ff" : "#ff8a6a", rimW: 16, rimDir: [1, -0.12], ...open });
  if (far) P.fill(poly([[-90, -150], [20, -164], [130, -150], [110, -108], [20, -94], [-80, -106]]), { col: "#2a2244", a1: 0.45, soft: 34 * s, wob: 0 });
  for (let i = 0; i < 30; i++) { const u = -56 + 196 * hash(i + 91), v = -226 + 104 * hash(i + 92); if (!far) P.line(poly([[u, v], [u + 4, v + 16], [u + 4, v + 34]]), [0, 4.4 * s, 0], i % 3 === 0 ? "#fff6e8" : i % 3 === 1 ? "#6f648a" : "#a9a3b8", { a1: 0.8 }); }
  if (glow > 0) P.fill(shape, { col: [0.5, 0.2, 1.4], add: 1, a1: 0.55 * glow, clip: poly([[-160, -40], [-60, -14], [20, -4], [100, -22], [160, -50], [160, 70], [-160, 70]]), clipSoft: 24, wob: 0 });
  // five digits: a ridge of light and a shadow each, and a small claw at the tip
  for (const [a, b, d, e] of [[-24, -126, 24, 8], [-10, -74, 8, 6], [4, -8, -30, 6], [18, 68, 6, 6], [28, 130, 26, 8]]) {
    P.line(poly([[a, -112], [(a + b) / 2 - 4, -50], [b, d]]), [0, 8 * s, 3 * s], "#2a2340", { a1: 0.75, clip: shape });
    P.line(poly([[a + 10, -106], [(a + b) / 2 + 10, -48], [b + 9, d]]), [0, 5 * s, 0], "#d6d0e0", { a1: far ? 0.25 : 0.7, clip: shape });
    if (Math.abs(b) > 60) P.line(poly([[b - 2, d + e - 4], [b, d + e + 6], [b + 4, d + e + 14]]), [6 * s, 4 * s, 0], INK);
  }
}
// gold and white binding along an edge of the coat
function trim(P, q, w) { const W = [w * 0.5, w, w, w * 0.5]; P.line(q, W.map((v) => v + 7), INK, { wob: 0 }); P.line(q, W, "#f4f1fb", { wob: 0 }); P.line(q, W.map((v) => v * 0.36), "#e8a830", { wob: 0 }); }
// the cape, pinned at the shoulders above the frame, streaming back down the stair; its end is a seal's tail
function cape(P, x, y, t) {
  const w = (u, v, far = 1, q) => [x + u + 14 * far * Math.sin(t * 9 - u * 0.012 + v * 0.01), y + v + 30 * far * Math.sin(t * 7.5 + u * 0.016), ...(q ? [q] : [])];
  const q = [w(-60, -620, 0), w(-250, -480, 0.3), w(-350, -300, 0.6), w(-370, -150, 0.8), w(-396, -52, 1), w(-420, -10), w(-520, -96, 1.3, 1), w(-494, 4, 1.1), w(-548, 108, 1.3, 1), w(-442, 60, 1), w(-380, 74), w(-300, 166, 0.9, 1), w(-240, 80, 0.8), w(-170, 168, 0.9, 1), w(-100, 40, 0.6), w(-40, 110, 0.5, 1), w(20, -100, 0.2), w(150, -180, 0.2), w(270, -70, 0.6), w(390, -150, 0.9, 1), w(280, -290, 0.4), w(200, -620, 0)];
  P.fill(q, { col: "#5a2aa6", col2: "#0e0626", grad: [...w(-420, -120), ...w(60, -300)], hard: 0.45, ink: INK, inkW: 5, rim: "#ff6a5a", rimW: 14, rimDir: [-0.3, -0.95] });
  for (const f of [[[-120, -560], [-250, -300], [-300, -60], [-330, 120]], [[-90, -500], [-170, -240], [-180, 0], [-190, 130]], [[140, -520], [200, -320], [320, -180]]]) {
    P.line(f.map(([u, v]) => w(u, v, 0.6)), [10, 46, 30, 0], "#0a0420", { clip: q, a1: 0.9 });
    P.line(f.map(([u, v]) => w(u + 34, v + 6, 0.6)), [0, 12, 8, 0], "#9a68f0", { clip: q, a1: 0.85 });
  }
  // the tail's two flukes and their ribs
  P.fill([w(-420, -10), w(-520, -96, 1.3, 1), w(-494, 4, 1.1), w(-548, 108, 1.3, 1), w(-442, 60), w(-380, 20)], { col: "#8a52e8", col2: "#3a1878", grad: [...w(-520, 0), ...w(-390, 20)], hard: 0.4, clip: q });
  for (const f of [[[-400, 18], [-460, -20], [-512, -80]], [[-400, 26], [-470, 40], [-538, 98]], [[-398, 22], [-450, 14], [-488, 4]]]) { P.line(f.map(([u, v]) => w(u, v, 1.1)), [14, 8, 0], "#12062c", { clip: q }); P.line(f.map(([u, v]) => w(u, v - 9, 1.1)), [6, 4, 0], "#d0b0ff", { clip: q }); }
  trim(P, q.slice(1, 6), 13); trim(P, q.slice(5, 11), 13);
}
// the seal from the chest down, seen a little from the side: the long coat closed to a sash and open under it over a round cream belly
function figure(P, x, y, t, lift) {
  const at = (u, v, q) => [x + u, y + v, ...(q ? [q] : [])], s = (a) => a.map((p) => at(...p));
  const sway = 16 * Math.sin(t * 8), fly = (u, v, q) => at(u + sway * ramp(-200, 120, v), v - lift * 26 * ramp(-100, 120, v), q);
  const body = s([[-170, -620], [-196, -320], [-182, -130], [-156, 30], [-94, 100], [0, 82], [96, 104], [160, 36], [186, -110], [196, -320], [166, -620]]);
  P.fill(body, { col: "#aaa3b8", col2: "#453e60", grad: [...at(-60, -100), ...at(150, 20)], hard: 0.65, jag: 18, tex: 0.36, ink: INK, inkW: 6, rim: "#ff8a6a", rimW: 16, rimDir: [0.8, -0.4] });
  const belly = s([[-20, -330], [-66, -170], [-68, -30], [-28, 42], [36, 40], [86, -20], [92, -160], [40, -330]]);
  P.fill(belly, { col: "#efe2d0", col2: "#a7929f", grad: [...at(-10, -90), ...at(100, -10)], hard: 0.35, jag: 30, tex: 0.3, clip: body });
  P.fill(s([[-150, -330], [150, -330], [130, -170], [20, -224], [-110, -160]]), { col: "#2a2244", a1: 0.55, soft: 24, clip: body });
  for (let i = 0; i < 44; i++) { const u = -140 + 290 * hash(i + 71), v = -170 + 250 * hash(i + 72); P.line(s([[u, v], [u + 5, v + 13], [u + 6, v + 26]]), [0, 3.6, 0], i % 2 ? "#6f648a" : "#fff6e8", { clip: body, a1: 0.65 }); }
  // the coat: two long panels that meet at the sash and part below it, with their tails
  const left = [at(-8, -640), at(4, -440), at(-4, -282), at(-72, -160), at(-112, -40), fly(-130, 60), fly(-158, 146, 1), fly(-216, 86), fly(-312, 168, 1), fly(-276, 20), at(-228, -130), at(-208, -320), at(-196, -640)];
  const right = [at(-8, -640), at(22, -440), at(16, -282), at(104, -180), at(146, -60), fly(146, 58, 1), fly(216, 30), fly(296, 106, 1), fly(256, -40), at(224, -150), at(228, -320), at(196, -640)];
  for (const [i, q] of [left, right].entries()) P.fill(q, { col: i ? "#231c3c" : "#181329", col2: "#040208", grad: [...at(i ? 70 : -190, -360), ...at(i ? 230 : -40, -90)], hard: 0.6, tex: 0.14, jag: 8, ink: INK, inkW: 6, rim: i ? "#ff6a5a" : "#c9b6ff", rimW: 13, rimDir: i ? [0.9, -0.3] : [-0.9, -0.2] });
  for (const f of [[[-130, -560], [-150, -430], [-120, -300]], [[-130, -230], [-190, -80], [-254, 100]], [[-176, -200], [-214, -100], [-222, 40]]]) P.line([at(...f[0]), at(...f[1]), fly(...f[2])], [0, 16, 3], "#4a2e8c", { clip: left });
  for (const f of [[[110, -560], [150, -440], [120, -310]], [[140, -190], [196, -90], [246, 50]]]) P.line([at(...f[0]), at(...f[1]), fly(...f[2])], [0, 14, 2], "#4a2e8c", { clip: right });
  trim(P, left.slice(0, 3), 20); trim(P, left.slice(2, 7), 20); trim(P, [left[6], left[7], left[8]], 14); trim(P, right.slice(1, 3), 20); trim(P, right.slice(2, 6), 20); trim(P, right.slice(5, 8), 14);
  // the sash, its cords, and the film's own sign on the clasp
  const sash = s([[-210, -318], [-60, -288], [90, -292], [224, -330], [226, -262], [90, -228], [-64, -224], [-214, -252]]);
  P.fill(sash, { col: "#33206a", col2: "#0e0826", grad: [...at(-60, -300), ...at(60, -220)], hard: 0.7, ink: INK, inkW: 6, rim: "#d8c6ff", rimW: 8, rimDir: [-0.3, -1] });
  for (const q of [sash.slice(0, 4), sash.slice(4).reverse()]) { P.line(q, [13, 13], INK, { wob: 0 }); P.line(q, [7, 7], "#f4c454", { wob: 0 }); }
  P.fill(oval(x + 6, y - 260, 38, 38, 24), { col: "#ffe08a", col2: "#a8701c", grad: [...at(-20, -290), ...at(34, -230)], hard: 0.75, ink: INK, inkW: 5 });
  H.sign(P, x + 6, y - 260, 33, 0, { fat: 1.45 });
  // the near fore flipper hanging at his side out of a gold cuff: he does nothing with it
  const sleeve = s([[180, -540], [250, -490], [292, -330], [292, -232], [208, -218], [196, -360]]);
  P.fill(sleeve, { col: "#2a2248", col2: "#07040e", grad: [...at(190, -380), ...at(290, -300)], hard: 0.6, ink: INK, inkW: 6, rim: "#ff6a5a", rimW: 13, rimDir: [0.9, -0.3] });
  const paw = s([[218, -234], [284, -246], [318, -160], [352, -72], [332, -52, 1], [322, -72], [308, -34], [288, -40, 1], [282, -66], [260, -40], [242, -54, 1], [232, -112], [214, -176]]);
  P.fill(paw, { col: "#a9a3b8", col2: "#4b4466", grad: [...at(236, -170), ...at(332, -90)], hard: 0.7, jag: 10, tex: 0.3, ink: INK, inkW: 5.5, rim: "#ff8a6a", rimW: 11, rimDir: [0.9, -0.2] });
  for (const f of [[[258, -156], [294, -100], [320, -70]], [[244, -144], [268, -94], [286, -60]]]) P.line(s(f), [0, 6, 2], "#2a2340", { a1: 0.75 });
  trim(P, s([[206, -222], [250, -240], [294, -234]]), 18);
}
const CUT = 0.54;
// the warm arched window of the way out, w its half width; far off it has its frame, up close it is nothing but light
function arch(P, x, y, w, plain) {
  const h = 1.5 * w, col = [mix(2.5, 1.1, plain), mix(1.75, 1.04, plain), mix(0.85, 1.2, plain)];
  P.fill(oval(x, y, w * 1.7 + 30, h * 1.3 + 30), { col: [0.75 * (1 - plain) + 0.3, 0.3 + 0.2 * plain, 0.08 + 0.5 * plain], add: 1, soft: 30 + w * 0.6, a1: 0.7, wob: 0 });
  P.fill([[x - w, y + h * 1.4, 1], [x - w, y - h * 0.2], [x - w * 0.72, y - h * 0.74], [x, y - h, 1], [x + w * 0.72, y - h * 0.74], [x + w, y - h * 0.2], [x + w, y + h * 1.4, 1]], { col, col2: [mix(1.4, 1.06, plain), mix(0.62, 0.94, plain), mix(0.18, 1.14, plain)], grad: [x, y - h, x, y + h * 1.4], hard: 0.1, wob: 0 });
  const bar = 1 - ramp(90, 260, w);
  if (bar > 0) for (const q of [[[x, y - h], [x, y + h * 1.4]], [[x - w, y], [x + w, y]]]) P.line(q, [w * 0.09, w * 0.09], "#3a1430", { a1: bar, wob: 0 });
}
// him against the light: every paint sunk toward the night, the glows left alone
function dim(P) {
  const d = (c) => (c === undefined || (Array.isArray(c) && Math.max(...c) > 1) ? c : mixc(c, "#06020e", 0.78));
  const D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, f.add ? f : { ...f, col: d(f.col ?? "#000000"), col2: d(f.col2), ink: d(f.ink), rim: d(f.rim) });
  D.line = (q, w, c, f = {}) => P.line(q, w, f.add ? c : d(c), f);
  return D;
}
// from below: head and collar climb up and to the left, out of the way of the window that opens to plain light
function low(F, t) {
  const age = t - CUT, k = ramp(CUT, DUR - 1 / 24, t), end = ramp(0.68, 1, k), in_ = smooth(0.68, 1, k);
  const wx = mix(1035, 640, in_), wy = mix(262, 330, in_), w = mix(24, 128, ramp(0, 0.75, k) ** 1.2) + 660 * end * end;
  K.cloud(F, 8 + t, wx, wy - 90, mix(200, 380, k), { x: 640, y: 360, zoom: 1.04 + 0.05 * k });
  F.cels((P) => {
    P.fill(K.SHEET, { col: "#0a0220", a1: 0.45 * (1 - end), wob: 0 });
    arch(P, wx, wy, w, smooth(0.6, 1, k));
    H.flakes(P, 8 + t * 4);
  });
  const x = mix(590, 360, k), y = mix(590, 318, 1 - (1 - k) ** 1.7);
  F.cels((P) => {
    P.fill(oval(x + 50, y, 430, 340), { col: [mix(0.3, 0.6, k), 0.14, 0.1], add: 1, soft: 200, a1: 0.8, wob: 0 });
    const o = { t: 2 + 2 * twos(t, 24), yaw: -0.55, pitch: -0.2, roll: 0.1, look: [-6, 7], open: 0.85, glow: 0.8, lamp: P };
    K.scaled(P, [x, y], 1.25, [640, 250], () => P.with((u, v) => [u + 0.1 * (v - 420), v - 0.1 * (u - 640)], () => H.lowBust(dim(P), o)));
    // the tail stays low at the left, in front of the coat
    fluke(P, mix(150, 116, k), mix(584, 548, k), 0.55, -0.35 + 0.12 * Math.sin(age * 7), 3, ["#4a2494", "#1c0c46"]);
  }, { x: 640, y: 360, zoom: 1 + 0.05 * k, roll: -0.03 });
  F.cels((P) => H.flakes(P, 8 + t * 7, true));
  return { ...K.LOOK, bloom: 0.55, knee: 1.05, vig: 0.48 * (1 - k), zoomBlur: 0.05 * Math.max(0, 1 - age * 12) };
}
export function shot6(F, t) {
  if (t >= CUT - 1e-6) return low(F, t);
  const T = twos(t, 24), rise = smooth(0.05, DUR, t);
  const cam = { x: mix(610, 668, rise), y: mix(398, 306, rise), zoom: 1.04 + 0.02 * rise, roll: -0.05 + 0.016 * rise };
  const jolt = (t0) => (T >= t0 ? Math.exp(-(T - t0) * 14) * Math.sin((T - t0) * 40) : 0);
  K.cloud(F, 8 + t, SKY[0], SKY[1], mix(160, 360, rise), cam);
  // far off and small: the rest of the wall, turning as it falls
  F.cels((P) => {
    for (let i = 0; i < 26; i++) {
      const x = 1280 * hash(i + 501), y = ((900 * hash(i + 502) + t * (90 + 160 * hash(i + 503))) % 900) - 90, s = 6 + 26 * hash(i + 504) ** 3, a = 6.28 * hash(i) + t * 3 * (hash(i + 505) - 0.5), at = (q, r) => [x + s * r * Math.cos(a + q), y + s * r * Math.sin(a + q) * 0.6, 1];
      P.fill([at(0, 1.6), at(1.9, 0.6), at(3.5, 1.2), at(5, 0.5)], { col: "#14041c", col2: "#4a0c30", grad: [x - s, y - s, x + s, y + s], hard: 0.7, wob: 0 });
      P.line([at(0, 1.6), at(1.9, 0.6)], [0, 2.4, 0], [1.8, 0.6, 1.1], { wob: 0 });
    }
    step(P, 1012, 374, 138, -1, 3); step(P, 1176, 262, 72, -1, 23); step(P, 1106, 150, 38, -1, 31);
  }, cam);
  F.cels((P) => H.flakes(P, 8 + t * 4), cam);
  // where he is: down on the left step, then carried up onto the right one
  const land = outCubic(ramp(0, 0.18, T)), up = smooth(0.42, 0.82, T), go = smooth(0.82, DUR + 0.1, T);
  const x = mix(468, 660, up) + 60 * go, y = mix(mix(316, 366, land), 274, up) + 18 * jolt(0.18) + 20 * jolt(0.68) - 36 * go;
  const a = 1 - land, b = 1 - outCubic(ramp(0.4, 0.68, T)), off = smooth(0.82, 1.1, T);
  // he leans into the climb
  const px = x, py = y + 80, co = 0.86 * Math.cos(0.13), si = 0.86 * Math.sin(0.13), lean = (u, v) => [px + (u - px) * co - (v - py) * si, py + (u - px) * si + (v - py) * co, 0.86];
  F.cels((P) => {
    P.with(lean, () => cape(P, x, y, T));
    step(P, 748, 488, 196, T - 0.68, 57);
    step(P, 420, 580, 224, T - 0.18, 11);
    if (T <= 0.4) flipper(P, x + 130, y + 150, 0.62, -0.34, 0, true);
    if (T > 0.4) flipper(P, 738 - 170 * b, 478 - 80 * b - 56 * Math.sin(Math.PI * (1 - b)), 0.76, -0.2 + 0.5 * b, T >= 0.68 ? Math.exp(-(T - 0.68) * 4) : 0);
    P.with(lean, () => figure(P, x, y, T, Math.max(a, up * (1 - up) * 4, off)));
    const flare = Math.max(T >= 0.18 ? Math.exp(-(T - 0.18) * 3.5) : 0, T >= 0.68 ? Math.exp(-(T - 0.68) * 3.5) : 0);
    P.fill(oval(x + (T >= 0.68 ? 60 : -40), y + 130, 190, 120), { col: [0.34, 0.1, 0.95], add: 1, soft: 90, a1: 0.8 * flare, wob: 0 });
    flipper(P, 408 - 80 * a + 190 * off, 570 - 70 * a - 190 * off, 0.78, 0.2 + 0.3 * a - 0.5 * off, T >= 0.18 && !off ? Math.exp(-(T - 0.18) * 3) : 0);
  }, cam);
  F.cels((P) => H.flakes(P, 8 + t * 7, true));
  return { ...K.LOOK, bloom: 0.55, knee: 1.05, vig: 0.44, zoomBlur: 0.02 * Math.max(0, 1 - Math.abs(T - 0.18) * 16) + 0.025 * Math.max(0, 1 - Math.abs(T - 0.68) * 16) };
}
