// The men of the army drawn close: grown seals in iron, four different helmets, faces lost in their shadow except a glint and a
// roaring jaw. The front of the charge running at the lens, their heads close, and their feet pounding the plain.
import { at } from "../space.js";
import { mixc } from "../painter.js";
import { clamp, hash, outCubic, twos } from "../fx.js";
import { pen } from "./armoury-king-plate.js";

const ring = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);

const BASE = {
  ink: "#0a0408", deep: "#120914", iron: "#2b1e33", lit: "#54415f", glint: "#b09aa2", cloth: "#46101a", clothDeep: "#1a040c",
  hide: "#857880", hideL: "#b9a7a6", hideD: "#4c3e50", brow: "#2b1c2e", pad: "#d6c8c2", padD: "#8d7d8a", bone: "#e6dace", wood: "#2a1414", rim: "#ff8a2c",
};
// farther ranks sink into the red air, and the farthest are only shapes in it
const toneAt = (haze) => (haze <= 0 ? BASE : Object.fromEntries(Object.entries(BASE).map(([k, v]) => [k, haze < 0.55 ? mixc(v, "#4a0d14", haze) : mixc(k === "rim" ? "#9a2c14" : "#2e070c", "#5a1014", haze - 0.55)])));

// ---- a head: a grown seal under the iron. A broad skull lit from our right, a heavy muzzle pad, a roaring jaw on a thick neck ----
function face(P, c, mouth, t) {
  const o = { ink: c.ink, inkW: 3.8, rim: c.rim, rimW: 5, rimDir: [1, -0.25] }, d = mouth * 15;
  const neck = [[-42, 6], [42, 6], [48, 46], [52, 84, 1], [-52, 84, 1], [-48, 46]];
  P.fill(neck, { ...o, col: c.hideD });
  P.fill([[20, 30], [44, 14], [48, 46], [50, 82], [30, 82]], { col: c.hide, clip: neck });
  // the gorget closes over the throat, so the head sits down into the iron
  P.fill([[-66, 70, 1], [-34, 62], [0, 82], [34, 62], [66, 70, 1], [62, 100], [0, 116, 1], [-62, 100]], { ...o, col: c.iron, col2: c.lit, grad: [0, 90, 18, 86], hard: 0.95 });
  P.line([[-60, 90], [0, 106], [60, 90]], [3, 6, 3], c.ink);
  for (const x of [-46, -24, 24, 46]) P.fill(ring(x, 78 - Math.abs(x) * 0.1 + 4, 3, 3, 6), { col: c.glint, ink: c.ink, inkW: 1.2 });
  const skull = [[-48, -34], [-56, -6], [-54, 20], [-42, 44], [-22, 60 + d], [0, 66 + d], [22, 60 + d], [42, 44], [54, 20], [56, -6], [48, -34], [0, -46]];
  P.fill(skull, { ...o, col: c.hide });
  // one hard shadow shape for the far side of the head, a lit cheek plane on the near side, the brim's shade over the brow
  P.fill([[-66, -50], [-10, -50], [-12, -2], [-34, 14], [-30, 40], [-8, 72 + d], [-44, 66], [-66, 12]], { col: c.hideD, clip: skull });
  P.fill([[24, 4], [46, -4], [54, 14], [44, 38], [28, 46], [36, 22]], { col: c.hideL, clip: skull });
  P.fill([[-64, -50], [64, -50], [60, -14], [32, -13], [7, -17], [0, -7], [-7, -17], [-32, -13], [-60, -14]], { col: c.brow, clip: skull });
  for (const m of [-1, 1]) {
    P.fill(sharp([[m * 8, -5], [m * 33, -13], [m * 29, -3], [m * 13, 0]]), { col: m > 0 ? [2.6, 1.6, 0.4] : [1.5, 0.75, 0.2], ink: c.ink, inkW: 1.8 });
    P.fill(ring(m * 19, -5, 3.2, 3.6, 8), { col: c.ink });
    P.line([[m * 40, -19], [m * 20, -14], [m * 5, -6]], [0, 7, 3], c.ink);
  }
  if (mouth > 0.2) { // the roar: a red maw, the fangs, the lower jaw dropped
    const gape = [[-24, 30], [0, 27], [24, 30], [20, 44 + d], [0, 52 + d], [-20, 44 + d]];
    P.fill(gape, { col: "#3a0610", ink: c.ink, inkW: 3 });
    P.fill(ring(0, 50 + d, 14, 7), { col: "#a02c34", clip: gape });
    for (const m of [-1, 1]) {
      P.fill(sharp([[m * 19, 30], [m * 10, 29], [m * 13, 44]]), { col: c.bone, ink: c.ink, inkW: 1.2 });
      P.fill(sharp([[m * 14, 49 + d], [m * 7, 51 + d], [m * 10, 40 + d]]), { col: c.bone, ink: c.ink, inkW: 1 });
    }
  } else P.line([[-22, 36], [0, 32], [22, 36]], [0, 4, 0], c.ink);
  P.line([[-30, 38], [-18, 56 + d], [0, 62 + d], [18, 56 + d], [30, 38]], [0, 3, 4, 3, 0], c.ink);
  // the muzzle: two full pads, the near one lit, the nose set over them
  for (const m of [-1, 1]) {
    P.fill([[0, 8], [m * 18, 4], [m * 33, 13], [m * 33, 27], [m * 20, 37], [m * 3, 33], [0, 30]], { col: m > 0 ? c.pad : c.padD, ink: c.ink, inkW: 2.6 });
    for (const [x, y] of [[12, 17], [21, 15], [16, 25], [25, 23]]) P.fill(ring(m * x, y, 1.7, 1.7, 6), { col: c.ink });
    for (const [b, e] of [[[40, 26], [54, 44]], [[33, 36], [42, 60]], [[25, 42], [28, 66]]]) P.line([[m * 22, 22], [m * b[0], b[1]], [m * e[0], e[1] + 3 * Math.sin(t * 9 + m)]], [2.4, 1.5, 0], m > 0 ? "#f4e6de" : c.padD);
  }
  P.fill(sharp([[-13, -1], [0, -4], [13, -1], [8, 8], [0, 12], [-8, 8]]), { col: c.ink });
  P.line([[2, -1], [8, 0]], [2.6, 0], c.hideL);
  P.line([[0, 11], [0, 29]], [3, 1.6], c.ink);
}
// one eye narrowed under the iron, the other only a spark
const glints = (P, c, y, x = 17) => {
  P.line([[x + 10, y - 4], [x, y], [x - 8, y + 2]], [0, 5.6, 0], [2.8, 1.3, 0.25]);
  P.line([[-x - 4, y - 1], [-x + 4, y + 1]], [0, 2.4, 0], [1.2, 0.45, 0.1]);
};

export function head(P, c, v, mouth, t, loud = false) {
  const o = { ink: c.ink, inkW: 6, rim: c.rim, rimW: 6, rimDir: [0.85, -0.55], tex: 0.3 };
  const two = (q, extra) => P.fill(q, { ...o, col: c.iron, col2: c.lit, grad: [2, -40, 22, -44], hard: 0.95, ...extra });
  if (v !== 2) face(P, c, v === 1 && !loud ? mouth * 0.15 : mouth, t);
  if (v === 0) { // sallet: a dome with a tail, a visor down to the nose and one slit
    two([[-52, 16, 1], [-50, -30], [-34, -60], [0, -72], [34, -60], [52, -28], [54, 6], [80, 28, 1], [44, 12], [40, -8], [-40, -8], [-44, 14]]);
    two([[-46, -28, 1], [46, -28, 1], [44, -2], [20, 6], [0, 2, 1], [-20, 6], [-44, -2]], { rimW: 4, inkW: 3 });
    P.line([[-40, -16], [0, -13], [40, -16]], [3, 9, 3], "#07030a");
    glints(P, c, -15);
    P.line([[0, -70], [2, -40], [0, 0]], [2, 5, 3], c.glint);
  } else if (v === 1) { // kettle hat: a wide riveted brim over an open face
    P.line([[-50, -20], [-46, 12], [-22, 58]], [7, 6, 4], c.wood);
    P.line([[52, -20], [48, 12], [24, 58]], [7, 6, 4], c.wood);
    two([[-42, -32, 1], [-40, -56], [-23, -74], [0, -82], [23, -74], [40, -56], [42, -32, 1]]);
    P.line([[0, -80], [3, -58], [0, -36]], [2, 7, 3], c.glint);
    two([[-86, -14, 1], [-54, -36], [0, -44], [54, -36], [86, -14, 1], [54, -20], [0, -26], [-54, -20]], { grad: [6, -30, 30, -28] });
    for (const x of [-58, -30, 0, 30, 58]) P.fill(ring(x, -30 - 8 * Math.cos(x / 50), 3, 3, 6), { col: c.glint, ink: c.ink, inkW: 1.4 });
  } else if (v === 2) { // the closed helm: no face at all
    P.line([[4, -66], [34, -100], [74, -104], [100, -80]], [10, 20, 15, 0], c.ink);
    P.line([[6, -66], [34, -98], [72, -100], [96, -80]], [6, 14, 10, 0], c.cloth);
    two([[-40, 46, 1], [-50, -18], [-44, -54, 1], [-20, -68], [20, -68], [44, -54, 1], [50, -18], [40, 46, 1], [16, 58], [-16, 58]]);
    P.line([[-40, -16], [0, -14], [40, -16]], [4, 10, 4], "#07030a");
    P.line([[0, -14], [0, 32]], [8, 3], "#07030a");
    P.line([[0, -68], [2, -18]], [3, 5], c.glint);
    P.line([[-46, -26], [0, -24], [46, -26]], [2, 4, 2], c.glint);
    glints(P, c, -15, 18);
    for (let i = 0; i < 9; i++) P.fill(ring(12 + 8 * (i % 3), 8 + 10 * Math.floor(i / 3), 2.4, 2.4, 6), { col: "#07030a" });
  } else { // barbute: to the jaw, a T cut out of it
    two([[-50, 30, 1], [-52, -22], [-38, -56], [0, -74], [38, -56], [52, -22], [50, 30, 1], [32, 46], [24, 8], [20, -4], [-20, -4], [-24, 8], [-32, 46]]);
    P.fill([[-30, -22, 1], [30, -22, 1], [27, -3], [9, 2], [0, -1, 1], [-9, 2], [-27, -3]], { col: "#0c050c" });
    glints(P, c, -11, 14);
    P.line([[-32, -23], [0, -20], [32, -23]], [2, 6, 2], c.glint);
    P.line([[0, -74], [2, -46], [0, -24]], [2, 6, 2], c.glint);
  }
}

// a gauntlet closed round a haft: four knuckled fingers, the thumb wrapped over the first. a: the haft's lean
function fist(P, c, x, y, a) {
  const co = Math.cos(a), si = Math.sin(a), at = (q) => q.map(([u, v, k]) => [x + u * co - v * si, y + u * si + v * co, k]);
  const o = { ink: c.ink, inkW: 3.6, rim: c.rim, rimW: 3, rimDir: [0.85, -0.5] };
  P.fill(at([[-26, -20], [-8, -28], [6, -22], [8, 24], [-10, 30], [-28, 18]]), { ...o, col: c.deep, inkW: 5 });
  for (let i = 0; i < 4; i++) {
    const v = -24 + i * 13;
    P.fill(at([[-8, v, 1], [20, v - 1], [30, v + 5], [24, v + 12], [-8, v + 12, 1]]), { ...o, col: c.iron, col2: c.lit, grad: at([[0, v + 2]])[0].concat(at([[0, v + 7]])[0]), hard: 0.9 });
    P.line(at([[10, v + 1], [13, v + 6], [10, v + 11]]), [0, 2, 0], c.ink);
  }
  P.fill(at([[-22, -22], [-4, -34], [16, -30], [22, -20], [10, -18], [-4, -22], [-14, -8]]), { ...o, col: c.lit });
  P.line(at([[-22, -18], [-20, 18]]), [3, 3], c.glint, { a1: 0.5 });
}

// ---- a man, front on: about 430 units tall with his feet at 0 -------------------------------------------------------------------
// the four drawings of a stride: [knee, foot] of the leg on the left; the right is the drawing two later, mirrored
const STRIDE = [[[-50, -86], [-52, 4]], [[-36, -96], [-30, -4]], [[-44, -104], [-40, -74]], [[-56, -124], [-38, -52]]];
function leg(P, c, hipx, hipy, knee, foot) {
  const [kx, ky] = knee, [fx, fy] = foot, big = 1 + Math.max(0, fy) * 0.03 + (fy > -8 ? 0.14 : -0.06);
  const o = { ink: c.ink, inkW: 4.6, rim: c.rim, rimW: 5, rimDir: [0.85, -0.5], tex: 0.3 };
  P.line([[hipx, hipy], knee], [52, 38], c.ink);
  P.line([[hipx, hipy], knee], [42, 30], c.clothDeep);
  const dx = fx - kx, dy = fy - 24 - ky, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, g = (u, w) => [kx + dx * u + nx * w, ky + dy * u + ny * w, 1];
  P.fill([g(0, -19), g(0.45, -24 * big), g(1, -14 * big), g(1, 14 * big), g(0.45, 24 * big), g(0, 19)], { ...o, col: c.iron, col2: c.lit, grad: [kx - 4, ky, kx + 12, ky], hard: 0.95 });
  const w = 30 * big, boot = [[fx - w * 0.7, fy - 36, 1], [fx + w * 0.7, fy - 36, 1], [fx + w, fy - 8], [fx + w * 0.84, fy + 9], [fx, fy + 13], [fx - w * 0.84, fy + 9], [fx - w, fy - 8]];
  P.fill(boot, { ...o, col: c.deep, col2: c.iron, grad: [fx - 4, fy, fx + 12, fy], hard: 0.9 });
  P.line([[fx - w * 0.85, fy + 6], [fx, fy + 10], [fx + w * 0.85, fy + 6]], [3, 7, 3], c.ink);
  P.line([[fx - w * 0.75, fy - 16], [fx, fy - 11], [fx + w * 0.75, fy - 16]], [0, 4, 0], c.glint);
  P.fill(sharp([[kx - 27, ky - 4], [kx - 9, ky - 25], [kx + 10, ky - 25], [kx + 27, ky - 4], [kx + 9, ky + 19], [kx - 9, ky + 19]]), { ...o, col: c.iron, col2: c.lit, grad: [kx, ky - 8, kx + 8, ky], hard: 0.95 });
  P.line([[kx, ky - 22], [kx, ky + 16]], [2, 5], c.ink);
}

function weapon(P, c, arm, hand, lean = 0, m = 1) {
  const [hx, hy] = hand, Q = P, co = Math.cos(lean), si = Math.sin(lean), at = ([x, y, k]) => [hx + (x - hx) * co - (y - hy) * si, hy + (x - hx) * si + (y - hy) * co, k];
  if (lean) P = { fill: (p, o) => Q.fill(p.map(at), o), line: (p, w, col, o) => Q.line(p.map(at), w, col, o) };
  if (arm === "axe") {
    P.line([[hx + 30, hy + 90], [hx - 60, hy - 190]], [18, 17], c.ink); P.line([[hx + 30, hy + 90], [hx - 60, hy - 190]], [10, 9], c.wood);
    P.fill([[hx - 50, hy - 196, 1], [hx - 112, hy - 224], [hx - 128, hy - 170, 1], [hx - 118, hy - 112], [hx - 86, hy - 130], [hx - 34, hy - 148, 1]], { col: c.iron, col2: c.lit, grad: [hx - 100, hy - 180, hx - 94, hy - 176], hard: 0.96, ink: c.ink, inkW: 5, rim: c.rim, rimW: 6, rimDir: [-0.4, -0.9] });
    P.line([[hx - 124, hy - 174], [hx - 114, hy - 118]], [0, 4], c.glint);
  } else if (arm === "spear") {
    const tip = [hx - 96, hy - 250], tail = [hx + 46, hy + 118];
    P.line([tail, tip], [17, 15], c.ink); P.line([tail, tip], [9, 8], c.wood); P.line([[tail[0] + 3, tail[1] - 2], [tip[0] + 3, tip[1] - 2]], [2.4, 2.4], c.rim, { a1: 0.7 });
    const ux = -0.358, uy = -0.934, q = (a, b) => [tip[0] + ux * a - uy * b, tip[1] + uy * a + ux * b, 1];
    P.fill([q(92, 0), q(28, 22), q(-4, 9), q(-4, -9), q(28, -22)], { col: c.iron, col2: c.lit, grad: [...q(30, -6).slice(0, 2), ...q(30, 6).slice(0, 2)], hard: 0.97, ink: c.ink, inkW: 4, rim: c.rim, rimW: 6, rimDir: [0.85, -0.5] });
    P.line([q(2, 0), q(80, 0)], [4, 0], c.glint);
  } else { // pommel under the fist, grip through it, the crossguard over it, and only then the blade, leaning out from his head
    const ux = m * 0.32, uy = -0.947, q = (a, w) => [hx + ux * a - uy * w, hy + uy * a + ux * w, 1];
    P.line([q(-40, 0), q(34, 0)], [19, 19], c.ink); P.line([q(-38, 0), q(32, 0)], [11, 11], c.wood);
    for (const a of [-30, -16, 18]) P.line([q(a, -6), q(a + 6, 6)], [2.4, 2.4], c.glint, { a1: 0.6 });
    P.fill(Array.from({ length: 8 }, (_, i) => q(-48 + 13 * Math.cos(i * 0.785), 13 * Math.sin(i * 0.785))), { col: c.lit, ink: c.ink, inkW: 4, rim: c.rim, rimW: 4, rimDir: [0.85, -0.5] });
    const blade = [q(40, -16), q(210, -12), q(252, 0), q(210, 12), q(40, 16)];
    P.fill(blade, { col: c.lit, col2: c.iron, grad: [...q(100, -5).slice(0, 2), ...q(100, 5).slice(0, 2)], hard: 0.97, ink: c.ink, inkW: 4, rim: c.rim, rimW: 6, rimDir: [0.85, -0.5] });
    P.line([q(46, 0), q(205, 0)], [4, 1], c.ink);
    P.line([q(52, 7), q(212, 5)], [0, 2.6], "#ffe2c8");
    P.fill([q(30, -46), q(44, -40), q(46, 0), q(44, 40), q(30, 46), q(34, 0)], { col: c.iron, col2: c.lit, grad: [...q(34, 0).slice(0, 2), ...q(46, 0).slice(0, 2)], ink: c.ink, inkW: 4, rim: c.rim, rimW: 4, rimDir: [0.85, -0.5] });
  }
}

// s: sheet px per unit. v: helmet 0..3. arm: what the raised hand holds
export function man(P, x, y, s, { v = 0, stride = 0, tilt = 0, haze = 0, t = 0, mouth = 1, arm = "spear", legs = true, lean = 0 } = {}) {
  const c = toneAt(haze), Q = pen(P, s, 1), bob = stride % 2 ? -16 : 0, m0 = v % 2 ? -1 : 1;
  Q.with((a, b) => [x + a * s, y + b * s, s], () => {
    const o = { ink: c.ink, inkW: 4.6, rim: c.rim, rimW: 6, rimDir: [0.85, -0.55], tex: 0.3 };
    if (legs) for (const m of [-1, 1]) {
      const [k, f] = STRIDE[(stride + (m > 0 ? 2 : 0)) % 4];
      leg(Q, c, m * 32, -166 + bob, [-m * k[0], k[1]], [-m * f[0], f[1]]);
    }
    Q.with((a, b) => { const r = tilt * clamp((-b - 150) / 200, 0, 1); return [a * Math.cos(r) - (b + 170) * Math.sin(r), -170 + a * Math.sin(r) + (b + 170) * Math.cos(r) + bob, 1]; }, () => {
      Q.fill(sharp([[-58, -200], [58, -200], [78, -116], [52, -130], [40, -80], [18, -118], [0, -74], [-18, -122], [-44, -86], [-52, -130], [-76, -108]]), { ...o, col: c.clothDeep, col2: c.cloth, grad: [-6, -150, 20, -148], hard: 0.9 });
      // the arm holding the weapon goes up on one side, the other pumps low
      const hand = [m0 * 150, arm === "sword" ? -300 : -334], up = [[m0 * 100, -276], [m0 * 160, -262], hand], low = [[-m0 * 100, -276], [-m0 * 146, -214], [-m0 * 116, -170]];
      if (arm !== "none") weapon(Q, c, arm, hand, lean, m0);
      for (const p of [up, low]) {
        Q.line(p, [56, 44, 34], c.ink); Q.line(p, [45, 34, 26], c.iron); Q.line([p[1], p[2]], [34, 27], c.lit);
        Q.line([[p[1][0] - 12, p[1][1] + 4], [p[1][0] + 12, p[1][1] - 6]], [3, 7], c.ink);
        fist(Q, c, p[2][0], p[2][1], arm !== "none" && p === up ? lean + (arm === "sword" ? 0.33 * m0 : -0.36) : 0.9 * m0);
      }
      const chest = [[-100, -304], [-36, -320], [36, -320], [100, -304], [80, -238], [50, -194, 1], [0, -180], [-50, -194, 1], [-80, -238]];
      Q.fill(chest, { ...o, col: c.iron, col2: c.lit, grad: [0, -250, 22, -254], hard: 0.93 });
      Q.fill([[-100, -304], [-40, -318], [-22, -250], [-30, -184], [-60, -190], [-82, -240]], { col: c.deep, clip: chest });
      for (let i = 0; i < 7; i++) { const sx = -40 + 110 * hash(v * 9 + i), sy = -292 + 80 * hash(v * 7 + i + 3); Q.line([[sx, sy], [sx + 16 * hash(i + v) - 4, sy + 12]], [0, 2.4, 0], c.glint, { clip: chest }); }
      Q.line([[2, -316], [6, -248], [0, -184]], [2, 7, 3], c.ink);
      for (const y2 of [-234, -212]) Q.line([[-66, y2 - 6], [0, y2 + 8], [66, y2 - 6]], [3, 6, 3], c.ink, { clip: chest });
      Q.line([[-92, -298], [-40, -312], [0, -316]], [0, 3, 2], c.glint);
      for (const rx of [-62, -40, -18, 18, 40, 62]) Q.fill(ring(rx, -238 - Math.abs(rx) * -0.16 - 2, 3.4, 3.4, 6), { col: c.glint, ink: c.ink, inkW: 1.6 });
      Q.line([[-58, -196], [0, -183], [58, -196]], [15, 17, 15], c.ink); Q.line([[-54, -196], [0, -184], [54, -196]], [6, 7, 6], c.glint, { a1: 0.55 });
      Q.fill([[-40, -340], [40, -340], [58, -300], [0, -284], [-58, -300]], { col: c.deep, ink: c.ink, inkW: 4 });
      for (const m of [-1, 1]) for (const [dy, r] of [[26, 0.98], [0, 1.2]]) {
        const cx = m * 108, cy = -290 + dy;
        Q.fill([[cx - 40 * r, cy + 16], [cx - 36 * r, cy - 14], [cx + m * 4, cy - 34 * r], [cx + 36 * r, cy - 14], [cx + 40 * r, cy + 16, 1], [cx, cy + 6], [cx - 40 * r, cy + 16, 1]], { ...o, col: c.iron, col2: c.lit, grad: [cx, cy - 10, cx + 16, cy - 16], hard: 0.95 });
        if (!dy) Q.line([[cx - 26, cy - 8], [cx + m * 2, cy - 24], [cx + 18, cy - 17]], [0, 4.4, 0], c.glint);
      }
      const hx = m0 * 6, hy = -362 + (stride % 2 ? 4 : 0);
      Q.with((a, b) => [hx + (a * Math.cos(tilt) - b * Math.sin(tilt)) * 0.84, hy + 6 + (a * Math.sin(tilt) + b * Math.cos(tilt)) * 0.84, 1], () => head(Q, c, v, mouth, t + v));
    });
  });
}

// a clod of red earth thrown by a boot, age 0..1
export function kick(P, x, y, r, age, seed) {
  if (age < 0 || age > 1) return;
  for (let j = 0; j < 6; j++) {
    const m = j % 2 ? 1 : -1, R = r * (0.45 + 0.8 * outCubic(age)) * (0.6 + 0.7 * hash(seed + j)), X = x + m * r * (0.4 + 2.2 * age * hash(seed + j + 3)), Y = y - r * (0.25 + 1.3 * age * hash(seed + j + 9));
    P.fill(ring(X, Y, R, R * 0.7, 10), { col: "#c05c36", col2: "#3a0a0e", grad: [X, Y - R, X, Y + R * 0.7], a1: 0.8 * (1 - age), soft: R * 0.2, wob: R * 0.45 });
  }
  if (age < 0.55) for (let j = 0; j < 9; j++) {
    const a = -0.2 - 2.75 * hash(seed + j + 20), v = r * (1.6 + 2.6 * hash(seed + j + 30)) * age, X = x + Math.cos(a) * v * 1.4, Y = y + Math.sin(a) * v + r * 3 * age * age, q = r * (0.05 + 0.11 * hash(seed + j));
    P.fill(sharp([[X - q, Y], [X, Y - q * 0.9], [X + q * 1.1, Y + q * 0.2], [X, Y + q]]), { col: "#14040a", rim: "#e0621e", rimW: q * 0.4, rimDir: [0.6, -0.8] });
  }
}

// the front of the army in the world, running at the camera. from: where the front rank starts, since: when
export function chargers(P, view, t, { from = 34, speed = 10, since = 8.15, ranks = 3, gap = 3.2, wide = 8 } = {}) {
  const T = twos(t), run = Math.max(0, T - since) * speed, n = Math.floor(t * 12 + 1e-6), list = [];
  for (let r = 0; r < ranks; r++) for (let i = -wide; i <= wide; i++) {
    const h = hash(r * 31 + i * 7), h2 = hash(r * 17 + i * 13 + 3);
    list.push({ x: i * 1.35 + (r % 2) * 0.65 + (h - 0.5) * 0.6, z: from + r * gap + (h2 - 0.5) * 3.4 - run * (1 + 0.1 * (h - 0.5)), h, h2, r, i, id: r * 100 + i + 50 });
  }
  for (const m of list.sort((a, b) => b.z - a.z)) {
    const a = at(view, [m.x, 0, m.z]);
    if (a.z < 0.8 || a.x < -200 || a.x > 1480) continue;
    const s = (a.k * (1.65 + 0.75 * m.h2)) / 430, stride = (n + Math.floor(m.h * 4)) % 4;
    man(P, a.x, a.y, s, { v: (m.i + m.r * 2 + 64) % 4, stride, tilt: (m.h2 - 0.5) * 0.3, haze: m.r * 0.4, t: T, mouth: 0.6 + 0.4 * m.h, arm: m.h > 0.66 ? "sword" : m.h > 0.5 ? "axe" : "spear", lean: (hash(m.id) - 0.5) * 0.9 });
    if (m.r === 0) kick(P, a.x + (stride > 1 ? 56 : -56) * s, a.y, 50 * s, stride % 2 ? 0.62 : 0.24, m.id + stride);
  }
}

// a running leg seen three quarters on, toe leading left: six drawings of the stride [knee, ankle, the foot's turn]
const RUN = [[[-92, 146], [-178, 282], -0.3], [[-48, 156], [-34, 292], 0], [[22, 154], [72, 286], 0.45], [[48, 128], [156, 188], 1.25], [[-44, 118], [22, 214], 0.6], [[-118, 112], [-116, 236], -0.15]];
function runner(P, c, x, ground, k, n, lift, body) {
  const hip = [0, -296 - (n % 3 === 2 ? 22 : 0)], o = { ink: c.ink, inkW: 5, rim: c.rim, rimW: 6, rimDir: [0.7, -0.7], tex: 0.3 };
  P.with((u, v) => [x + u * k, ground + v * k, k], () => {
    for (const far of [1, 0]) {
      const [kn, an, turn] = RUN[(n + far * 3) % 6], K = [kn[0] + far * 40, hip[1] + kn[1]], A = [an[0] + far * 40, hip[1] + an[1]], H = [hip[0] + far * 40, hip[1]];
      const limb = (p, q, w0, w1, col, lit) => {
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, g = (t, w) => [p[0] + dx * t + nx * w, p[1] + dy * t + ny * w, 1];
        P.fill([g(0, -w0), g(0.45, -w0 * 1.08), g(1, -w1), g(1, w1), g(0.45, w0 * 1.08), g(0, w0)], { ...o, col });
        P.fill([g(0.04, w0 * 0.1), g(0.96, w1 * 0.1), g(0.96, w1 * 0.86), g(0.45, w0 * 0.9), g(0.04, w0 * 0.86)], { col: lit, a1: far ? 0.5 : 1 });
        for (const t of [0.34, 0.66]) P.line([g(t, -w0 * 0.9), g(t + 0.06, 0), g(t, w0 * 0.9)], [3, 7, 3], c.ink);
      };
      const iron = far ? c.deep : c.iron, lit = far ? c.iron : c.lit;
      limb(H, K, 44, 30, far ? c.deep : c.clothDeep, far ? c.iron : c.iron);
      limb(K, A, 30, 21, iron, lit);
      const cs = Math.cos(turn), sn = Math.sin(turn), at = (q) => q.map(([u, v, j]) => [A[0] + u * cs - v * sn, A[1] + u * sn + v * cs, j]);
      P.fill(at([[-20, -22, 1], [22, -20, 1], [30, 16], [26, 40, 1], [-70, 42, 1], [-78, 26], [-44, 8], [-24, -4]]), { ...o, col: iron });
      P.fill(at([[-70, 24], [-42, 10], [-22, -2], [-10, -16], [2, -16], [-12, 8], [-38, 22]]), { col: lit });
      P.line(at([[-78, 34], [-20, 40], [28, 38]]), [6, 11, 7], c.ink);
      if (turn > 0.5) P.fill(at([[-66, 42, 1], [22, 42, 1], [14, 52], [-60, 52]]), { col: c.deep, ink: c.ink, inkW: 4 });
      P.line(at([[-48, 14], [-36, 36]]), [5, 4], c.glint, { a1: 0.6 });
      P.fill([[K[0] - 34, K[1] - 2, 1], [K[0] - 8, K[1] - 30, 1], [K[0] + 24, K[1] - 14, 1], [K[0] + 22, K[1] + 16, 1], [K[0] - 8, K[1] + 26, 1]], { ...o, col: iron, col2: lit, grad: [K[0] - 6, K[1], K[0] + 8, K[1] - 8], hard: 0.9 });
      if (far) continue;
      // the tabard and hip plates streaming back off the front leg
      P.fill([[-52, hip[1] - 80, 1], [62, hip[1] - 80, 1], [120, hip[1] + 40, 1], [88, hip[1] + 30], [104 + 10 * (n % 2), hip[1] + 96, 1], [40, hip[1] + 46], [24, hip[1] + 92, 1], [-20, hip[1] + 40], [-58, hip[1] + 62, 1]], { ...o, col: c.clothDeep, col2: c.cloth, grad: [0, hip[1], 40, hip[1] + 6], hard: 0.9 });
      P.fill([[-60, hip[1] - 76], [66, hip[1] - 76], [74, hip[1] - 20, 1], [0, hip[1] - 4], [-66, hip[1] - 18, 1]], { ...o, col: c.iron, col2: c.lit, grad: [0, hip[1] - 40, 24, hip[1] - 40], hard: 0.95 });
    }
  });
  man(P, x - 12 * k, ground + hip[1] * k + 196 * k * 1.32, k * 1.32, { ...body, legs: false, stride: n % 2 });
  if (lift && (n % 3 === 0 || n % 3 === 1)) kick(P, x - (n % 3 ? 34 : 150) * k + (n >= 3 ? 40 * k : 0), ground + 4 * k, 46 * k, n % 3 ? 0.42 : 0.1, lift + n);
}
// their legs hammering the plain close to a low lens: three depths of runners driving left across it
export function feet(P, t, { ground = 430 } = {}) {
  const n = Math.floor(t * 12 + 1e-6), run = Math.max(0, twos(t) - 8.45);
  P.fill(sharp([[-60, ground], [1340, ground - 8], [1340, 800], [-60, 800]]), { col: "#4a0e16", col2: "#0a0104", grad: [640, ground, 640, 720], wob: 3, tex: 0.6 });
  for (const [x, y, k, off, haze, v] of [[60, 446, 0.5, 1, 0.7, 40], [250, 440, 0.48, 4, 0.7, 40], [470, 448, 0.52, 2, 0.7, 40], [690, 442, 0.48, 5, 0.7, 40], [900, 450, 0.5, 0, 0.7, 40], [1140, 440, 0.48, 3, 0.7, 40], [1320, 446, 0.5, 2, 0.7, 40], [210, 540, 0.95, 3, 0.4, 130], [760, 548, 1, 0, 0.4, 130], [1220, 536, 0.95, 4, 0.4, 130], [520, 690, 1.9, 1, 0, 420], [1190, 712, 2.05, 4, 0, 420]]) {
    runner(P, toneAt(haze), x - v * run, y, k, (n + off) % 6, haze < 0.5 ? off * 31 + 7 : 0, { v: (off + Math.floor(x / 97)) % 2, haze, t, tilt: -0.14, arm: off % 2 ? "sword" : "spear", lean: -0.3, mouth: 0.9 });
  }
}

// their heads lunging at the lens: hafts all on one charge angle behind every head, two ranks, and two men close
export function helmets(P, t, since = 9.1, grow = 1) {
  const n = Math.floor(t * 12 + 1e-6), run = Math.max(0, twos(t) - since), Q = pen(P, 1, 1);
  const row = (list, haze) => list.forEach(([x, y, s, off, v, tilt, arm]) => {
    const push = grow * (1 + run * (1 - haze) * 0.9), stride = (n + off) % 4;
    man(P, 640 + (x - 640) * push, 330 + (y - 330) * push + (stride % 2 ? -26 : 8) * s * push, s * push, { v, stride, tilt: tilt + (stride % 2 ? 0.05 : -0.05), haze, t, arm, legs: false, mouth: 0.75 + 0.25 * (stride % 2) });
  });
  const wall = (list, haze) => list.forEach(([x, y, s], i) => {
    const c = toneAt(haze), jog = ((n + i) % 3) * 9;
    Q.with((a, b) => [x + a * s, y + jog + b * s, s], () => weapon(Q, c, "spear", [0, 0]));
  });
  const air = (a) => P.fill(sharp([[-60, -40], [1340, -40], [1340, 760], [-60, 760]]), { col: "#8a1c12", a1: a, soft: 40, wob: 0 });
  wall([[150, 420, 1.1], [330, 470, 1.25], [520, 400, 1], [700, 450, 1.2], [880, 410, 1.05], [1090, 470, 1.3], [1280, 420, 1.1]], 0.55);
  row([[60, 690, 0.85, 0, 1, 0.1, "none"], [300, 660, 0.8, 2, 0, -0.08, "none"], [560, 640, 0.85, 1, 1, 0.05, "none"], [790, 655, 0.8, 3, 0, -0.1, "none"], [1010, 645, 0.85, 0, 1, 0.12, "none"], [1230, 690, 0.85, 2, 0, -0.04, "none"]], 0.62);
  air(0.2);
  wall([[260, 660, 2.1], [690, 600, 1.9], [1150, 640, 2.2]], 0.3);
  row([[650, 920, 1.25, 0, 1, 0.1, "none"], [1210, 960, 1.35, 2, 0, -0.06, "none"], [80, 950, 1.3, 1, 1, 0.14, "none"]], 0.3);
  air(0.1);
  row([[420, 1170, 2.05, 1, 1, 0.11, "sword"], [900, 1195, 2.15, 3, 0, -0.09, "sword"]], 0);
}
// one roaring face filling the frame
export function roar(P, t) {
  const n = Math.floor(t * 12 + 1e-6), c = toneAt(0), k = 4.9 + 0.3 * Math.max(0, twos(t) - 9.27) * 6, Q = pen(P, 1, 1);
  Q.with((a, b) => [650 + a * k, 290 + (n % 2) * 14 + b * k, k * 0.62], () => {
    Q.fill([[-130, 80, 1], [-60, 74], [0, 108], [60, 74], [130, 80, 1], [150, 200, 1], [-150, 200, 1]], { col: c.iron, col2: c.lit, grad: [0, 110, 20, 106], hard: 0.95, ink: c.ink, inkW: 3, rim: c.rim, rimW: 3, rimDir: [0.85, -0.55], tex: 0.3 });
    for (const x of [-100, -60, 60, 100]) Q.fill(ring(x, 104, 3.6, 3.6, 8), { col: c.glint, ink: c.ink, inkW: 1 });
    head(Q, c, 1, 1, t, true);
  });
}

// the host drawn up below the ridge, three depths of it, ragged: heights, arms and hafts all differ; red dust between
export function standing(P, t) {
  const n = Math.floor(t * 8 + 1e-6);
  for (const [r, y, s, gap, haze] of [[0, 532, 0.2, 38, 0.66], [1, 612, 0.31, 60, 0.42], [2, 784, 0.56, 112, 0.14]]) {
    for (let i = 0, x = 330 + r * 30; x < 1360; i++, x += gap) {
      const h = hash(r * 50 + i), h2 = hash(r * 23 + i * 7 + 4), lift = (n + i) % 4 === 0 ? 3 * s : 0;
      if (h2 < 0.08) continue; // a gap in the rank
      const arm = h > 0.82 ? "sword" : h > 0.68 ? "axe" : "spear", raised = h2 > 0.88 ? 90 * s : 0;
      man(P, x + (h - 0.5) * gap * 0.8, y + (hash(i + r * 9) - 0.5) * 58 * s + lift - raised * 0.2, s * (0.82 + 0.34 * h2), { v: Math.floor(h * 97 + i) % 4, stride: raised ? 2 : 1, tilt: (h - 0.5) * 0.34, haze, t, mouth: raised ? 1 : 0, legs: r === 0, arm, lean: (h2 - 0.5) * 0.8 });
    }
    for (let i = 0; i < 9; i++) {
      const x = ((i * 190 + 46 * r + t * (30 + 20 * r)) % 1500) - 80;
      P.fill(ring(x, y - 250 * s + 20 * hash(i + r), 60 + 120 * s, 16 + 26 * s, 14), { col: "#d2603a", a1: 0.26, soft: 16, wob: 9 });
    }
  }
}
