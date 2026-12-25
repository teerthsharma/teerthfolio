// The swordsman in pieces, VANE's foe side. charge (4.90-6.72) and boxed (13.25-14.40) paint the whole picture at film time t and
// return the look for F.end. foeHit (6.72-7.35) and foeBehind (8.55-9.40) are his layer only, laid over a shot already painted.
// charge needs Hall.load from vane-set.js, boxed needs Out.load from vane-set-3.js; boxed sets F.jolt itself.
import { EMBER, INK, PALE, TEAL, gi, head, oval, placed, profile, sharp, sideGi } from "./vane-foe-close-2.js";
import * as Out from "./vane-set-3.js";
import * as Hall from "./vane-set.js";
import { limb } from "./vane-man-close.js";
import { closeUp, portrait } from "./vane.js";
import { camera } from "../film.js";
import { glsl } from "../gl.js";
import { hash, twos } from "../fx.js";
import { mix } from "../painter.js";

// his own warm fur on bare human hands, and the linen wound round them
const SKIN = "#8a5a48", SKIN_LIT = "#c89670", SKIN_DK = "#4a2430", LINEN = "#c6b29c", LINEN_DK = "#6e5456";
const BARE = { base: SKIN, tip: "#96624e", dark: SKIN_DK, core: "#2a121a", lit: SKIN_LIT, spec: "#f0d0ac", rim: "#ff7a2e", soft: true };
const frame = (t, t0) => Math.floor((t - t0) * 24 + 1e-6);
const full = (P, col, o = {}) => P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col, wob: 0, ...o });
const glow = (P, x, y, rx, ry, col, a1 = 0.9) => P.fill(oval(x, y, rx, ry, 28), { col, add: 1, soft: Math.min(rx, ry) * 0.7, a1, wob: 0 });

// embers close to the lens and drifting glass dust: the near plane
function motes(P, t, k = 1, n = 26) {
  for (let i = 0; i < n; i++) {
    const x = (hash(i + 1) * 1360 + t * (hash(i + 7) - 0.5) * 120 + 1360) % 1360 - 40, y = 760 - ((hash(i + 9) * 800 + t * (60 + 110 * hash(i + 4))) % 800), r = (1.6 + 4.4 * hash(i + 13) ** 2) * k, warm = i % 3;
    P.fill(oval(x, y, r * 2.4, r * 2.4, 8), { col: warm ? [0.5, 0.17, 0.02] : [0.05, 0.4, 0.38], add: 1, soft: r * 2.6, a1: 0.7, wob: 0 });
    P.line([[x - (hash(i + 7) - 0.5) * 22 * k, y + r * 4], [x, y]], [0, r * 1.3], warm ? [1.8, 0.8, 0.2] : [0.7, 1.7, 1.6], { wob: 0 });
  }
}
// streaks driving in toward (x, y), a fresh drawing on twos
function rays(P, [x, y], { n = 46, near = 330, seed = 0, w = 1, cols = ["#ff7a2e", "#16565c", "#0b2a33"] } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i + 0.7 * hash(i + seed)) * (6.2832 / n), r = near * (0.85 + 0.8 * hash(i * 3 + seed)), h = (0.004 + 0.016 * hash(i + 11 + seed) ** 2) * w;
    const q = (d, da) => [x + d * Math.cos(a + da), y + d * Math.sin(a + da) * 0.8, 1];
    P.fill([q(r, 0), q(1800, -h), q(1800, h)], { col: cols[i % 7 === 0 ? 0 : i % 3 === 0 ? 1 : 2], wob: 0 });
  }
}

// ---- the katana: one long straight single edge, one eight-cornered guard, a hilt bound in crossed cord ----------------------------
export function katana(P, { x, y, a = 0, s = 1, len = 760, hilt = 330, rim = EMBER, dark = false }) {
  const c = Math.cos(a), n = Math.sin(a), at = (u, v, k) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, k];
  P.line([at(-hilt, 0), at(0, 0)], [62 * s, 66 * s], INK, { wob: 0 });
  P.line([at(-hilt + 8, -2), at(-4, -2)], [48 * s, 52 * s], "#1f2038", { wob: 0 });
  for (let u = -hilt + 28; u < -46; u += 46) {
    const d = [at(u - 17, 0, 1), at(u, -20, 1), at(u + 17, 0, 1), at(u, 20, 1)];
    P.fill(d, { col: "#8f93ad", col2: "#3c3f5c", grad: [...at(u, -18).slice(0, 2), ...at(u, 16).slice(0, 2)], ink: INK, inkW: 3.4 * s, wob: 0 });
    P.line([at(u - 6, 0), at(u + 6, 0)], [0, 5 * s, 0], "#d6c48a", { wob: 0 });
  }
  P.fill(sharp([at(-hilt - 26, -26), at(-hilt + 10, -36), at(-hilt + 10, 36), at(-hilt - 26, 26)]), { col: "#8d7a4e", col2: "#3a2f1c", grad: [...at(-hilt, -30).slice(0, 2), ...at(-hilt, 30).slice(0, 2)], ink: INK, inkW: 4.4 * s, wob: 0 });
  // the blade: back above, edge below, a clipped point
  const body = sharp([at(14, -27), at(len * 0.6, -25), at(len - 66, -22), at(len, -16), at(len - 42, 12), at(len - 96, 24), at(len * 0.6, 27), at(14, 29)]);
  P.fill(body, { col: dark ? "#0a0b14" : "#c3cade", col2: dark ? "#1b1d30" : "#f6f8ff", grad: [...at(len * 0.5, -10).slice(0, 2), ...at(len * 0.5, 16).slice(0, 2)], hard: 0.9, ink: INK, inkW: 5 * s, wob: 0 });
  if (!dark) {
    P.fill(sharp([at(14, -27), at(len * 0.6, -25), at(len - 66, -22), at(len, -16), at(len - 90, -6), at(14, -7)]), { col: "#6d7595", col2: "#3b4263", grad: [...at(80, -16).slice(0, 2), ...at(len - 80, -16).slice(0, 2)], wob: 0 });
    P.line([at(16, -7), at(len - 90, -6), at(len - 4, -15)], [3.4 * s, 3 * s, 0], INK, { wob: 0 });
    P.line(Array.from({ length: 40 }, (_, i) => at(20 + (i / 39) * (len - 130), 11 + 3.6 * Math.sin(i * 1.7) + 1.6 * Math.sin(i * 0.63))), [1 * s, 3.4 * s, 3 * s, 0], "#ffffff", { wob: 0 });
    P.line([at(30, -19), at(len * 0.45, -18)], [0, 5 * s, 0], "#aeb6d4", { wob: 0 });
    P.line([at(16, -29), at(len * 0.6, -28), at(len - 66, -24)], [3 * s, 3 * s, 0], rim, { wob: 0 });
  }
  P.line([at(16, 29), at(len * 0.6, 27), at(len - 96, 24), at(len - 42, 12), at(len, -16)], [2 * s, 4.4 * s, 3.4 * s, 0], [1.9, 2.2, 2.3], { wob: 0 });
  // the collar of the blade and the guard
  P.fill(sharp([at(2, -32), at(46, -28), at(46, 30), at(2, 34)]), { col: "#e0c884", col2: "#6c5630", grad: [...at(20, -30).slice(0, 2), ...at(20, 34).slice(0, 2)], ink: INK, inkW: 3.4 * s, wob: 0 });
  const guard = sharp([at(-16, -82), at(8, -96), at(22, -74), at(22, 74), at(8, 96), at(-16, 82), at(-24, 40), at(-24, -40)]);
  P.fill(guard, { col: "#4d5e74", col2: "#141c2c", grad: [...at(0, -80).slice(0, 2), ...at(0, 80).slice(0, 2)], ink: INK, inkW: 6 * s, rim, rimW: 7 * s, rimDir: [-0.7, -0.7], wob: 0 });
  P.line([at(6, -88), at(17, -70), at(17, 70), at(7, 86)], [2 * s, 6 * s, 6 * s, 0], "#c9f4ee", { wob: 0 });
  for (const v of [-52, 52]) P.fill(oval(...at(-4, v), 6 * s, 12 * s, 10), { col: INK, wob: 0 });
}
// ---- his fist round that grip. (x, y) on the axis of the hilt, a its angle; open 0 shut, 1 the fingers still coming round --------
export function fist(P, { x, y, a = 0, s = 1, open = 0, elbow, rim = EMBER, cuffless }) {
  const c = Math.cos(a), n = Math.sin(a), at = (u, v, k) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, k];
  const lift = 110 * open, ink = { ink: INK, inkW: 5 * s, inkV: 0.9, wob: 0.3 };
  if (elbow) {
    // the bare forearm, two turns of cloth at the wrist, then the black sleeve gathered at the elbow
    const w = at(-20, 62 - lift), [ex, ey] = elbow, dx = ex - w[0], dy = ey - w[1], l = Math.hypot(dx, dy), px = -dy / l, py = dx / l, pt = (k, q) => [w[0] + dx * k + px * q * s, w[1] + dy * k + py * q * s];
    const arm = [pt(-0.06, 50), pt(0.4, 72), pt(1, 92), pt(1.04, -92), pt(0.4, -64), pt(-0.06, -46)];
    P.fill(arm, { col: SKIN, col2: SKIN_DK, grad: [...pt(0.4, -40), ...pt(0.4, 84)], hard: 0.5, tex: 0.25, rim, rimW: 9 * s, rimDir: [-0.8, -0.5], ...ink });
    P.line([pt(0.06, -30), pt(0.24, -40), pt(0.42, -36)], [0, 9 * s, 0], SKIN_LIT, { clip: arm });
    for (const [k, t] of [[0.04, 0.06], [0.15, -0.05]]) {
      const q = [pt(k - t, 96), pt(k + 0.015, 0), pt(k + t, -96)];
      P.line(q, [26 * s, 30 * s, 26 * s], INK, { clip: arm });
      P.line(q, [18 * s, 22 * s, 18 * s], LINEN, { clip: arm });
      P.line(q.map(([x, y]) => [x + 3, y + 5]), [3 * s, 4 * s, 3 * s], LINEN_DK, { clip: arm });
    }
    const cuff = sharp([pt(0.42, 104), pt(0.54, 62), pt(0.44, 36), pt(0.57, 6), pt(0.46, -30), pt(0.58, -58), pt(0.48, -98), pt(1.6, -176), pt(1.6, 176)]);
    if (!cuffless) P.fill(cuff, { col: "#2e2a40", col2: "#0e0c18", grad: [...pt(0.5, 0), ...pt(1.2, 0)], tex: 0.3, rim: TEAL, rimW: 8 * s, rimDir: [0.6, -0.8], ...ink });
  }
  P.with((px, py) => [px - n * -lift * s, py - c * lift * s, 1], () => {
    const o = open * 30, q = (u, v, k) => at(u, v, k);
    // the whole fist in one outline: four knuckles over the grip, the heel of the hand down into the wrist
    const hand = [q(-74, -30), q(-66, -56), q(-48, -70), q(-30, -58, 1), q(-12, -76), q(8, -60, 1), q(27, -78), q(47, -62, 1), q(65, -74), q(82, -56), q(88, -22), q(80, 6 + o), q(58, 20 + o), q(40, 46), q(14, 66), q(-44, 62), q(-72, 38), q(-84, 4)];
    P.fill(hand, { col: SKIN, col2: SKIN_DK, grad: [...at(0, -30).slice(0, 2), ...at(14, 64).slice(0, 2)], hard: 0.45, tex: 0.25, rim, rimW: 7 * s, rimDir: [-0.8, -0.5], ...ink });
    for (const [u, v] of [[-50, -52], [-11, -58], [29, -60], [66, -56]]) P.line([q(u - 9, v + 20), q(u - 7, v), q(u + 4, v - 7)], [0, 11 * s, 0], SKIN_LIT, { clip: hand });
    // the fingers parted by a single line each, a crease at the joint, the tips turned under with their nails
    for (const [u, v] of [[-30, -58], [8, -60], [47, -62]]) P.line([q(u, v), q(u + 6, v + 32), q(u + 4, v + 64 + o)], [3.4 * s, 4.6 * s, 2 * s], INK, { clip: hand, wob: 0 });
    for (const [u, v] of [[-52, -30], [-12, -34], [27, -36], [64, -32]]) P.line([q(u - 10, v), q(u + 2, v + 4), q(u + 13, v - 1)], [0, 2.6 * s, 0], INK, { clip: hand, wob: 0 });
    for (const [u, v] of [[-50, -4], [-9, -6], [30, -8], [66, -12]]) {
      P.line([q(u - 15, v + o), q(u, v + 12 + o), q(u + 15, v + o)], [1.5 * s, 4 * s, 1.5 * s], INK, { clip: hand, wob: 0 });
      P.fill([q(u - 7, v - 5 + o), q(u + 6, v - 6 + o), q(u + 6, v + 3 + o), q(u - 1, v + 6 + o), q(u - 8, v + 3 + o)], { col: "#d8a98c", ink: INK, inkW: 1.6 * s, wob: 0 });
    }
    // the thumb laid across the tips toward the guard
    const t = open * 60;
    const thumb = limb(P, [[-66, 40, 52], [-34, 20 + t, 40], [2, 14 + t, 34], [34, 10 + t, 29], [56, 6 + t, 21]].map(([u, v, w]) => [...at(u, v).slice(0, 2), w * s]), { c: BARE, ink: 4.4 * s, rimW: 1.2, root: 0.5, light: [-0.2, -1] });
    P.line([q(-6, 0 + t), q(-2, 14 + t), q(-6, 26 + t)], [0, 2.6 * s, 0], INK, { clip: thumb, wob: 0 });
    P.fill([q(36, 1 + t), q(52, 0 + t), q(55, 8 + t), q(38, 10 + t)], { col: "#d8a98c", ink: INK, inkW: 1.6 * s, wob: 0 });
    P.line([q(-66, 52), q(-20, 56), q(14, 46)], [0, 2.6 * s, 0], INK, { clip: hand, wob: 0 });
  });
}

// his open hand against glass, fingers up. (x, y) the middle of the palm; press 0 coming, 1 touching, 2 flat
export function palm(P, { x, y, s = 1, press = 2, rim = EMBER, bare }) {
  const k = [1.16, 0.97, 1][press], spread = [0.55, 0.85, 1][press];
  P.with((u, v) => [x + u * s * k, y + v * s * k + [46, 8, 0][press], s * k], () => {
    const ink = { ink: INK, inkW: 5, inkV: 0.9, wob: 0.3 };
    const arm = [[-52, 96], [62, 100], [118, 300], [190, 470], [-20, 500], [-58, 280]];
    if (!bare) P.fill(arm, { col: LINEN, col2: LINEN_DK, grad: [-60, 250, 150, 300], tex: 0.25, rim, rimW: 11, rimDir: [-0.8, -0.3], ...ink });
    for (let i = 0; i < 9 && !bare; i++) { const v = 128 + i * 42; P.line([[-90, v - 6], [30 + i * 9, v + 28], [220, v - 26]], [2, 10, 2], INK, { clip: arm }); P.line([[-70, v - 18], [28 + i * 9, v + 12]], [0, 5], "#e4e8f2", { clip: arm, a1: 0.85 }); }
    const hand = [[-60, 106, 1], [-84, 34], [-80, -40], [-30, -58], [40, -58], [80, -40], [82, 40], [62, 104, 1]];
    limb(P, [[-40, 80, 74], [-84, 46, 52], [-118, 12, 42], [-146 * spread - 4, -16, 38], [-160 * spread - 8, -46, 29]], { c: BARE, ink: 5, rimW: 1.5, joints: [0.55], light: [-0.6, -0.8], root: 0.22 });
    P.fill(hand, { col: SKIN, col2: SKIN_DK, grad: [-20, 0, 70, 110], rim, rimW: 8, rimDir: [-0.9, -0.2], ...ink });
    for (const [bx, len, lean, w] of [[-58, 118, -0.3, 19], [-18, 148, -0.09, 21], [24, 142, 0.08, 21], [63, 108, 0.27, 18]]) {
      const a = lean * spread * 1.15, sa = Math.sin(a), ca = Math.cos(a), at = (u, v, wd) => [bx + u * ca + v * sa, -36 + u * sa - v * ca, wd];
      limb(P, [at(0, -22, w * 2.2), at(0, len * 0.42, w * 1.85), at(0, len * 0.56, w * 1.9), at(0, len * 0.78, w * 1.65), at(0, len - 8, w * 1.5)], { c: BARE, ink: 5, rimW: 1.4, joints: [0.3, 0.68], light: [-0.6, -0.8], root: 0.2 });
    }
    P.fill([[-52, 66], [-60, 10], [-30, -8], [2, 30], [-6, 82], [-34, 92]], { col: SKIN_LIT, a1: 0.75, clip: hand, wob: 0.3 });
    P.line([[-46, 92], [-48, 42], [-20, 2], [34, -14]], [0, 4.6, 3, 0], INK, { clip: hand });
    P.line([[-72, -4], [-20, -6], [40, -24], [76, -20]], [0, 4, 3, 0], INK, { clip: hand });
    P.line([[-6, 90], [10, 40], [46, 10]], [0, 2.6, 0], INK, { clip: hand, a1: 0.7 });
    for (let i = 0; i < 8; i++) P.line([[30 + i * 4, 92 - i * 9], [56 + i * 3, 78 - i * 10]], [0, 3, 0], INK, { clip: hand });
    for (const [v, wd] of [[104, 24], [130, 12]]) { P.line([[-74, v - 10], [0, v + 8], [86, v - 14]], [wd + 8, wd + 10, wd + 8], INK, { wob: 0 }); P.line([[-72, v - 10], [0, v + 8], [84, v - 14]], [wd, wd + 2, wd], LINEN, { wob: 0 }); }
  });
}

// ---- the foot: it comes down and the floor gives way under it ----------------------------------------------------------------------
function floor(P, k) {
  glow(P, 660, 590, 560, 190, [0.05, 0.24, 0.26], 0.7);
  glow(P, 660, 620, 380 * k, 110 * k, [1.0, 0.36, 0.05], 0.75 * k);
  P.line([[-80, 668], [420, 652], [900, 660], [1360, 640]], [2, 3, 3, 2], "#2f7f82", { wob: 0.4 });
}
function cracks(P, g, x, y) {
  if (g <= 0) return;
  P.fill(oval(x, y, 250 * g, 40 * g), { col: "#010307", a1: 0.9, soft: 10, wob: 0 });
  for (let i = 0; i < 10; i++) {
    const a = i * 0.6283 + 0.3 * hash(i + 3), L = (360 + 420 * hash(i + 8)) * g, co = Math.cos(a), si = Math.sin(a) * 0.34;
    const q = [[x, y, 1]];
    for (let j = 1; j <= 4; j++) q.push([x + co * L * j / 4 + 46 * (hash(i * 5 + j) - 0.5), y + si * L * j / 4 + 26 * (hash(i * 7 + j) - 0.5), 1]);
    P.line(q, [34 * g, 22 * g, 14, 8, 0], INK, { wob: 0.4 });
    P.line(q, [17 * g, 10 * g, 5, 2, 0], [2.4, 0.8, 0.12], { wob: 0.4 });
    P.line(q, [6 * g, 3.4 * g, 2, 0, 0], [2.8, 2.2, 1.2], { wob: 0.4 });
    P.line(q.map(([u, v]) => [u, v - 12, 1]), [6 * g, 4 * g, 2.4, 1, 0], "#6ff0e2", { wob: 0.4 });
    if (i % 2) P.line([q[2], [q[2][0] + 90 * Math.cos(a + 0.9), q[2][1] + 40 * Math.sin(a + 0.9), 1]], [8, 0], INK, { wob: 0.4 });
  }
}
function slabs(P, age, x, y) {
  for (let i = 0; i < 16; i++) {
    const a = -0.2 - 2.75 * hash(i + 31), v = 300 + 760 * hash(i + 32), X = x + Math.cos(a) * v * (age + 0.05) * 1.5, Y = y + Math.sin(a) * v * (age + 0.03) + 900 * age * age, r = (13 + 36 * hash(i + 33) ** 2) * (1 - age), th = age * 10 * (hash(i) - 0.5) + i;
    const q = [0, 1.7, 2.9, 4.4].map((o, j) => [X + r * (1 + 0.3 * hash(i + j)) * Math.cos(th + o), Y + r * 0.8 * Math.sin(th + o), 1]);
    P.fill(q, { col: "#1b5a62", col2: "#062027", grad: [X, Y - r, X, Y + r], ink: INK, inkW: 4, rim: EMBER, rimW: 7, rimDir: [0, 1], wob: 0 });
    P.line([q[2], q[3], q[0]], [0, 3.4, 0], TEAL, { wob: 0 });
  }
}
function dust(P, age, x, y, side) {
  if (age < 0) return;
  const g = Math.min(1, 0.5 + age * 3.4);
  [[30, 46], [96, 62], [176, 44], [242, 26], [300, 13]].forEach(([u, r], i) => {
    const cx = x + side * (u + 340 * age) * g, rr = r * g * (1 - age * 1.2), cy = y - rr * 0.55 - 70 * age * (i % 2 ? 1 : 0.4);
    // one outline over four overlapping rounds, so it never crosses itself
    const lobes = [[-1.05, 0.05, 0.6], [-0.4, -0.32, 0.82], [0.4, -0.22, 0.72], [1.08, 0.1, 0.5]], base = cy + rr * 0.55;
    const q = Array.from({ length: 29 }, (_, j) => { const u = -1.65 + (j / 28) * 3.26; return [cx + u * rr, Math.min(base, ...lobes.map(([lx, ly, lr]) => (Math.abs(u - lx) < lr ? cy + (ly - Math.sqrt(lr * lr - (u - lx) ** 2)) * rr : base))), j === 0 || j === 28 ? 1 : 0]; });
    P.fill(q, { col: "#8fbcbc", col2: "#1f4650", grad: [cx, cy - rr * 0.7, cx, cy + rr * 0.2], hard: 0.8, ink: INK, inkW: 3, a1: 0.94 - age * 2, wob: 1.6 });
  });
}
// the tabi boot, split at the toe, toes to the screen left; the wrapped shin above and the wide trouser over it
function boot(P, { dx = 0, dy = 0, sq = 0, tilt = 0 }) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  P.with((x, y) => { const u = x - 650, v = (y - 622) * (1 - sq); return [650 + dx + (u * c - v * s) * (1 + sq * 0.6), 622 + dy + u * s + v * c, 1]; }, () => {
    const ink = { ink: INK, inkW: 8, inkV: 0.9, wob: 0.3 };
    const wrap = [[668, 384], [852, 372], [838, 430], [820, 530], [668, 522], [662, 450]];
    P.fill(wrap, { col: "#b29a84", col2: "#4a3440", grad: [650, 400, 860, 440], hard: 0.45, tex: 0.3, rim: EMBER, rimW: 12, rimDir: [-0.9, 0.3], ...ink });
    for (const q of [[[640, 392], [750, 444], [880, 488]], [[640, 486], [752, 452], [880, 396]]]) {
      P.line(q, [20, 24, 20], INK, { clip: wrap });
      P.line(q, [10, 13, 10], "#d8c6ae", { clip: wrap });
    }
    const hem = [[640, 180], [700, 100], [690, -90, 1], [990, -90, 1], [928, 120], [916, 260], [858, 396, 1], [806, 372], [760, 404], [712, 378], [654, 394, 1], [606, 300], [600, 230]];
    P.fill(hem, { col: "#2e2a40", col2: "#0d0b16", grad: [640, 120, 900, 300], hard: 0.4, tex: 0.3, rim: TEAL, rimW: 12, rimDir: [0.8, 0.5], ...ink });
    for (const q of [[[730, -60], [682, 150], [690, 366]], [[830, -40], [786, 170], [760, 390]], [[930, 20], [884, 210], [830, 376]]]) { P.line(q, [4, 20, 2], INK, { clip: hem }); P.line(q.map(([x, y]) => [x + 18, y]), [0, 9, 0], "#4a4568", { clip: hem }); }
    P.line([[610, 300], [720, 356], [870, 330]], [2, 12, 2], INK, { clip: hem });
    const shoe = [[668, 494, 1], [820, 492, 1], [862, 556], [856, 620], [812, 652], [640, 660], [520, 668], [410, 668], [346, 652], [330, 620], [358, 592], [430, 584], [520, 566], [606, 540]];
    P.fill(shoe, { col: "#2b2742", col2: "#100d1d", grad: [600, 520, 610, 660], tex: 0.3, rim: TEAL, rimW: 15, rimDir: [0.2, -1], ...ink });
    P.fill(sharp([[690, 480], [880, 500], [880, 680], [720, 680], [760, 580]]), { col: INK, a1: 0.7, clip: shoe });
    P.fill([[420, 590], [520, 574], [610, 548], [660, 520], [690, 540], [610, 590], [500, 606], [424, 606]], { col: "#5a5480", clip: shoe });
    // the split of the toe, the ankle's ties and the sole
    P.line([[334, 624], [392, 618], [452, 628], [480, 650]], [4, 12, 8, 2], INK, { clip: shoe });
    P.fill([[320, 636, 1], [520, 648], [700, 640], [876, 604, 1], [876, 690, 1], [320, 690, 1]], { col: "#7e7a96", col2: "#3a3652", grad: [400, 640, 420, 672], clip: shoe });
    P.line([[324, 634], [420, 648], [560, 650], [720, 638], [866, 606]], [4, 8, 8, 8, 4], INK, { clip: shoe });
    for (let i = 0; i < 20; i++) P.line([[356 + i * 25, 650], [350 + i * 25, 668]], [3.4, 2], INK, { clip: shoe });
    for (const q of [[[648, 512], [740, 536], [846, 510]], [[636, 532], [736, 562], [856, 540]]]) { P.line(q, [18, 22, 14], INK); P.line(q, [8, 11, 6], PALE); }
    P.line([[742, 540], [704, 584], [726, 604]], [11, 9, 2], INK);
    P.line([[742, 540], [704, 584], [726, 604]], [5, 4, 0], PALE);
  });
}
function foot(F, t, f) {
  const d = twos(t), down = f >= 2, age = Math.max(0, f - 2) / 24;
  const cam = { x: 626, y: 420, zoom: 1.2 + 0.006 * f };
  // the hall's own polished floor, seen from ankle height
  Hall.hall(F, t, { view: { eye: [0.3, 0.62, 4.6], to: [0, 0.34, 0], fov: 34 }, etch: 0, soft: 2.2, dim: 1.2 });
  F.cels((P) => { floor(P, down ? Math.max(0.55, 1 - age * 1.6) : 0.1); if (down) { cracks(P, Math.min(1, 0.6 + age * 3), 610, 640); dust(P, age, 470, 650, -1); dust(P, age, 760, 640, 1); } else P.fill(oval(610, 650, 260, 34), { col: "#000206", a1: 0.7, soft: 24, wob: 0 }); }, cam);
  const pose = f === 0 ? { dx: 120, dy: -250, tilt: 0.3 } : f === 1 ? { dx: 40, dy: -90, tilt: 0.16 } : f < 4 ? { sq: 0.09, dy: 8 } : f < 6 ? { sq: -0.025, dy: -4 } : {};
  F.cels((P) => {
    if (f < 2) for (let i = 0; i < 22; i++) { const x = 380 + 560 * hash(i) + (f ? 30 : 110), y = 520 - 300 * hash(i + 3) - (f ? 60 : 210); P.line([[x, y], [x + 90 + 60 * hash(i + 5), y - 190 - 200 * hash(i + 8)]], [3 + 9 * hash(i + 2), 0], i % 3 ? "#63b4b8" : [1.6, 2, 2], { wob: 0 }); }
    boot(P, pose);
  }, cam);
  F.cels((P) => {
    if (down) slabs(P, age, 610, 640);
    if (f === 2 || f === 3) rays(P, [610, 620], { n: 30, near: 640, seed: f, cols: ["#ffd0a0", "#eafffb", "#eafffb"], w: 0.6 });
    motes(P, d);
  }, cam);
  return { bloom: 0.6, vig: 0.5, flash: f === 2 ? 0.1 : 0 };
}

// ---- the fists close on the grip ------------------------------------------------------------------------------------------------
function hands(F, t, f) {
  const d = twos(t), open = [1, 0.85, 0.45, 0, 0, 0, 0][f], shut = f >= 3;
  const a = -0.3, G = [850, 268], on = (u) => [G[0] - Math.cos(a) * u, G[1] - Math.sin(a) * u];
  const jolt = f === 3 ? 10 : f === 4 ? -4 : 0, creep = 1 + 0.008 * f;
  F.cels((P) => {
    full(P, "#030b12");
    glow(P, 880, 200, 620, 460, [0.04, 0.3, 0.32]);
    glow(P, 130, 700, 560, 380, [0.45, 0.12, 0.02]);
    rays(P, [560, 420], { n: 40, near: 420, seed: 5, cols: ["#c4501c", "#144a52", "#09232c"] });
  });
  const cam = { x: 700, y: 356 - jolt, zoom: 1.24 * creep };
  F.cels((P) => {
    // the chest behind the hands, a black mass with the lapel's pale piping
    P.fill([[-80, 120], [200, 60], [420, 180], [520, 480], [480, 800], [-80, 800, 1]], { col: "#1d1a2e", col2: "#08070f", grad: [200, 100, 300, 700], ink: INK, inkW: 8, rim: EMBER, rimW: 14, rimDir: [0.8, -0.6], wob: 0.3 });
    P.line([[60, 80], [250, 300], [330, 560], [350, 800]], [40, 56, 52, 46], INK);
    P.line([[60, 80], [250, 300], [330, 560], [350, 800]], [18, 28, 26, 22], PALE);
    P.line([[100, 70], [296, 290], [378, 556], [400, 800]], [3, 7, 7, 4], "#4a4568");
    const [x1, y1] = on(130), [x2, y2] = on(350);
    katana(P, { x: G[0], y: G[1], a, s: 1.12, len: 900, hilt: 420 });
    fist(P, { x: x1, y: y1, a, s: 1.3, open, elbow: [x1 + 240, 920] });
    fist(P, { x: x2, y: y2, a, s: 1.45, open: open * 0.8, elbow: [x2 - 220, 930] });
  }, cam);
  F.cels((P) => {
    if (f === 3) for (const u of [130, 350]) { const [x, y] = on(u); for (let i = 0; i < 16; i++) { const w = i * 0.3927 + hash(i + u), r = 190 + 40 * hash(i); P.line([[x + r * Math.cos(w), y + r * Math.sin(w)], [x + (r + 60 + 70 * hash(i + 2)) * Math.cos(w), y + (r + 60 + 70 * hash(i + 2)) * Math.sin(w)]], [9, 0], i % 2 ? "#eafffb" : "#ffb070", { wob: 0 }); } }
    if (shut) Hall.thrown(P, (f - 3) / 24 + 0.04, ...on(240), { n: 10, speed: 500, r: 0.6, seed: 4 });
    motes(P, d, 1.3);
  }, cam);
  return { bloom: 0.5, vig: 0.52 };
}

// ---- his face coming at the lens, three sizes -----------------------------------------------------------------------------------
const SIZES = [{ x: 600, y: 300, k: 0.6, roll: -0.09 }, { x: 668, y: 322, k: 1.04, roll: 0.07 }, { x: 636, y: 236, k: 2.04, roll: -0.04 }];
function face(F, t, i, f) {
  const d = twos(t), z = SIZES[i], grow = 1 + 0.018 * f, nth = Math.floor(f / 2);
  F.cels((P) => {
    full(P, "#04101a");
    glow(P, z.x, z.y, 620, 440, [0.05, 0.36, 0.38]);
    glow(P, z.x - 560, z.y + 260, 520, 420, [0.6, 0.15, 0.02]);
    rays(P, [z.x, z.y + 20], { n: 72, near: 250 + 210 * i, seed: i * 17 + nth, w: 0.8 + 0.3 * i });
  });
  F.cels((P) => placed(P, { x: z.x, y: z.y, k: z.k * grow, roll: z.roll }, (Q) => {
    if (i === 0) katana(Q, { x: -310, y: 330, a: -2.02, s: 0.95, len: 720, hilt: 300 });
    gi(Q);
    head(Q, { t: d, fly: 1, mouth: "set", anger: i === 2 ? 1.9 : 1.6, open: i === 2 ? 0.98 : 0.84 });
    if (i === 0) { fist(Q, { x: -262, y: 424, a: -2.02, s: 0.86, elbow: [-520, 640] }); fist(Q, { x: -198, y: 552, a: -2.02, s: 0.92, elbow: [180, 760] }); }
  }));
  F.cels((P) => {
    for (let j = 0; j < 14; j++) { const a = (j + hash(j + nth)) * 0.4488, r = 520 + 160 * hash(j + i), co = Math.cos(a), si = Math.sin(a) * 0.7; P.line([[z.x + co * r, z.y + si * r], [z.x + co * (r + 320), z.y + si * (r + 320)]], [0, 4 + 8 * hash(j), 0], j % 3 ? "#8fe8e0" : "#ffb070", { wob: 0 }); }
    motes(P, d * 2, 1 + 0.4 * i);
  });
  return { bloom: 0.55, vig: 0.55, zoomBlur: f === 0 ? 0.035 : 0 };
}

// ---- the blade lifting across the clock's light: one black shape with one white edge ---------------------------------------------
function lift(F, t, f) {
  Hall.hall(F, t, { view: Hall.seatView(1.3), etch: 0, soft: 2.6, dim: 1.15 });
  const a = [-0.2, -0.46, -0.6, -0.625][f], G = [[330, 700], [318, 640], [312, 612], [310, 606]][f];
  F.cels((P) => {
    glow(P, 640, 190, 520, 380, [0.06, 0.4, 0.38], 0.85);
    P.fill([[-80, -80, 1], [360, -80], [130, 200], [200, 800], [-80, 800, 1]], { col: "#010408", a1: 0.9, soft: 60, wob: 0 });
    if (f === 1) P.fill([[G[0], G[1], 1], [G[0] + 1100 * Math.cos(-0.2), G[1] + 1100 * Math.sin(-0.2)], [G[0] + 1120 * Math.cos(-0.33), G[1] + 1120 * Math.sin(-0.33)], [G[0] + 1100 * Math.cos(a), G[1] + 1100 * Math.sin(a), 1]], { col: "#c8fff6", a1: 0.3, soft: 14, wob: 0.4 });
    katana(P, { x: G[0], y: G[1], a, s: 1.3, len: 840, hilt: 340, dark: true });
    const u = (d) => [G[0] - Math.cos(a) * d, G[1] - Math.sin(a) * d];
    for (const [d, k] of [[110, 1.25], [330, 1.4]]) { const [x, y] = u(d); fist(P, { x, y, a, s: k, elbow: [x - 120 + d * 0.3, 1000] }); }
    P.fill([[-80, 420], [250, 520], [620, 800], [-80, 800, 1]], { col: "#010308", a1: 0.72, soft: 40, wob: 0 });
  });
  F.cels((P) => {
    const tip = [G[0] + Math.cos(a) * 1070, G[1] + Math.sin(a) * 1070], mid = [G[0] + Math.cos(a) * 640, G[1] + Math.sin(a) * 640 + 32];
    if (f >= 2) {
      const k = f === 2 ? 1 : 0.55, [x, y] = mid;
      P.line([[x - 240 * k, y], [x + 240 * k, y]], [0, 9 * k, 0], [2.4, 2.8, 2.8], { wob: 0 });
      P.line([[x, y - 120 * k], [x, y + 120 * k]], [0, 7 * k, 0], [2.4, 2.8, 2.8], { wob: 0 });
      glow(P, x, y, 90 * k, 90 * k, [0.6, 1.3, 1.2]);
    } else glow(P, ...tip, 40, 40, [0.5, 1, 1]);
    motes(P, twos(t));
  });
  return { bloom: 0.75, vig: 0.55 };
}

// ---- Vane's eye, the same both times --------------------------------------------------------------------------------------------
function vaneEye(F) {
  F.cels((P) => full(P, "#02060c"));
  F.cels((P) => closeUp(P, { t: 0.4, lid: 0.8, brow: -3, look: [0, 2] }), { x: 470, y: 352, zoom: 1.75 });
  F.cels((P) => motes(P, 4.2, 1.2, 14));
  return { bloom: 0.45, vig: 0.6 };
}

// ---- one smear: the whole man and the whole swing in a single drawing -----------------------------------------------------------
function smear(F, t) {
  F.cels((P) => {
    full(P, "#04101a");
    glow(P, 1000, 420, 700, 500, [0.06, 0.42, 0.42]);
    for (let i = 0; i < 44; i++) { const y = -60 + 840 * hash(i), x = -100 + 900 * hash(i + 3); P.line([[x, y - 220], [x + 700 + 500 * hash(i + 5), y + 120]], [0, 4 + 22 * hash(i + 2) ** 2, 0], i % 5 ? (i % 2 ? "#14505a" : "#0a2a34") : "#e0561c", { wob: 0 }); }
  });
  const pull = (x, y) => { const u = x * 0.9 + y * 0.44, back = u < -90 ? (u + 90) * 2.1 : u > 120 ? (u - 120) * 0.35 : 0; return [x + back * 0.9, y + back * 0.44, 1]; };
  F.cels((P) => [[-250, -120, "#0e3b46"], [-130, -62, "#a8401a"]].forEach(([dx, dy, col]) => placed(P, { x: 640 + dx, y: 360 + dy, k: 1.02, roll: 0.2 }, (Q) => Q.with(pull, () => head({ light: Q.light, with: (g, h) => Q.with(g, h), fill: (p, o = {}) => !(o.add || o.soft || o.clip || o.a1 === 0) && Q.fill(p, { col, wob: 1 }), line: (p, w, c, o) => !o?.clip && Q.line(p, w, col, o) }, { fly: 1.6 })))));
  F.cels((P) => placed(P, { x: 660, y: 370, k: 1.08, roll: 0.2 }, (Q) => Q.with(pull, () => { gi(Q); head(Q, { t: twos(t), fly: 1.6, mouth: "set", anger: 1.4 }); })));
  F.cels((P) => {
    const n = 19, at = (i, r) => { const a = mix(-2.7, 0.55, i / (n - 1)); return [560 + r * Math.cos(a) * 1.25, 640 + r * Math.sin(a)]; }, is = Array.from({ length: n }, (_, i) => i);
    const w = (i) => 190 * (i / (n - 1)) ** 1.6 * (i < n - 1 ? 1 : 0.15);
    P.fill([...is.map((i) => at(i, 610)), ...is.map((i) => at(i, 610 - w(i))).reverse()], { col: "#5fd8cc", col2: "#ffffff", grad: [200, 200, 1150, 640], ink: INK, inkW: 6, wob: 0.5 });
    for (const [r, k] of [[642, 7], [392, 9], [350, 5]]) P.line(is.slice(4, 17).map((i) => at(i, r)), [0, k, 0], "#eafffb", { wob: 0.3 });
    motes(P, twos(t) * 2, 1.4);
  });
  return { bloom: 0.6, vig: 0.45, zoomBlur: 0.02 };
}

// frames from 4.90: foot 0, fists 9, eye 16, face 22 25 28, blade 32, eye 36, smear 42
export function charge(F, t) {
  const f = frame(t, 4.9);
  if (f < 9) return foot(F, t, Math.max(0, f));
  if (f < 16) return hands(F, t, f - 9);
  if (f < 22) return vaneEye(F);
  if (f < 25) return face(F, t, 0, f - 22);
  if (f < 28) return face(F, t, 1, f - 25);
  if (f < 32) return face(F, t, 2, f - 28);
  if (f < 36) return lift(F, t, f - 32);
  if (f < 42) return vaneEye(F);
  return smear(F, t);
}

// ---- 6.72-7.35, his side of the profile two-shot: head, shoulders, two arms on the grip, the point dead still ------------------------
// where: tip [x, y] where the point stands (two fingers under the jaw, touching nothing), lunge 0..1 once nothing holds it,
// k about the tip, cam for F.cels
export const TIP = [896, 540];
export function foeHit(F, t, where = {}) {
  const f = frame(t, 6.72), { tip = TIP, k = 1, lunge = 0, cam } = where;
  // the body piling in behind fists that cannot go on; then the arms shake, on ones, and never quite stop
  const push = [[-70, 34], [-52, 26], [-36, 18], [-22, 10], [-10, 4], [14, -6], [-9, 5], [5, -2]][f] ?? [0, 0];
  const amp = f < 7 ? 0 : Math.max(3.4, 11 * Math.exp(-(f - 7) / 9)), s = f % 2 ? 1 : -1, jx = amp * s * (0.5 + 0.5 * hash(f)), jy = -amp * s * (0.6 + 0.6 * hash(f + 7));
  const d = twos(t), a0 = -0.12, G = [TIP[0] - 496 + push[0] + jx, TIP[1] + 50 + push[1] + jy], len = Math.hypot(TIP[0] - G[0], TIP[1] - G[1]), a = Math.atan2(TIP[1] - G[1], TIP[0] - G[0]) + 0.07 * lunge;
  const on = (u) => [G[0] - Math.cos(a) * u, G[1] - Math.sin(a) * u];
  F.cels((P) => P.with((x, y) => [tip[0] + (x - TIP[0]) * k, tip[1] + (y - TIP[1]) * k, k], () => {
    const body = { x: 250 + push[0] * 1.2 + jx * 0.14, y: 262 + push[1] * 0.7 + 44 * lunge, k: 0.98, roll: a - a0 + 0.02 };
    const ride = ([x, y], n = 1) => [x + push[0] * n + jx * 0.4, y + push[1] * n * 0.6 + jy * 0.4 + 44 * lunge];
    placed(P, body, (Q) => { sideGi(Q); profile(Q, { t: d, fly: f < 5 ? 1 : f < 9 ? 0.5 : 0.12, open: f < 7 ? 0.8 : 0.96 }); });
    katana(P, { x: G[0], y: G[1], a, s: 0.82, len: len / 0.82, hilt: 290 });
    // each arm comes up to the grip from its elbow, and the sleeve over the elbow runs back to the shoulder; the far one first
    for (const [u, k_, sh, el] of [[66, 0.62, [384, 600], [480, 716]], [222, 0.7, [40, 556], [68, 724]]]) {
      const [x, y] = on(u), e = ride(el, 0.4), h = ride(sh);
      fist(P, { x, y, a, s: k_, elbow: e, cuffless: true });
      limb(P, [[h[0], h[1], 112 * k_], [mix(h[0], e[0], 0.5) + (el[0] > sh[0] ? 22 : -22), mix(h[1], e[1], 0.5), 122 * k_], [e[0], e[1], 116 * k_], [mix(e[0], x, 0.18), mix(e[1], y, 0.18), 100 * k_]], { c: ARM, ink: 6, seam: false, root: 0.4, rimW: 1.4 });
    }
  }), cam);
}

// ---- 8.55-9.40, his face huge and alone; the irises go to the corner ----------------------------------------------------------------
// where: x, y the point between his eyes, k the size, cam for F.cels. Lay it over the night and over whatever stands behind him
export function foeBehind(F, t, where = {}) {
  const f = frame(t, where.t0 ?? 8.93), { x = 366, y = 372, k = 1.3, cam } = where, d = twos(t), n = Math.floor(f / 2);
  // his pupils slide to the corner over four drawings
  const slid = Math.min(4, Math.max(0, n - 2)) / 4, look = [15 * slid, -7 * slid], seen = n >= 5;
  F.cels((P) => placed(P, { x: x - (seen ? 6 : 0), y: y + 2 * Math.sin(d * 5) + (seen ? 4 : 0), k }, (Q) => {
    gi(Q, { rim: "#ff3418" });
    head(Q, { t: d, look, yaw: n < 4 ? 0.05 : 0.11, open: seen ? 1.18 : 0.8, anger: seen ? 1.1 : 1.7, fly: 0.1 });
  }), cam);
  F.cels((P) => motes(P, d * 0.5, 1, 16), cam);
}

// ---- 13.25-14.40, the box of panes ------------------------------------------------------------------------------------------------
const PANE = glsl`#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec4 uQa, uQb, uAt, uTint; uniform float uGhost; in vec2 vUv; out vec4 o;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720), Q[4] = vec2[4](uQa.xy, uQa.zw, uQb.xy, uQb.zw);
  float d = -1e4;
  for (int i = 0; i < 4; i++) { vec2 a = Q[i], e = Q[(i + 1) % 4] - a; d = max(d, dot(p - a, normalize(vec2(e.y, -e.x)))); }
  if (d > 0.) discard;
  vec2 q = uAt.zw + (p - uAt.xy) / uTint.w;
  vec3 c = texture(uTex, clamp(vec2(q.x / 1280., 1. - q.y / 720.), 0., 1.)).rgb * uTint.rgb;
  o = vec4(c * uGhost * smoothstep(2., 50., -d), 0.);
}`;
function likeness(F, i, ground, draw) {
  const target = ((F.foeLikeness ??= [])[i] ??= F.g.target(F.paint.w, F.paint.h));
  F.g.clear(target, [0, 0, 0, 1]);
  F.P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: ground[0], col2: ground[1], grad: [640, 0, 640, 720], wob: 0 });
  draw(F.P);
  F.P.flush(target, camera({}));
  return target;
}
// quad clockwise; the point src of the picture stands at the pane's middle, scale times its size, added as light
function slab(F, tex, quad, { src = [640, 360], scale = 1, tint = [1, 1, 1], ghost = 1 } = {}) {
  F.air.FOE_PANE ??= F.g.pass(PANE);
  const q = quad.map(([x, y]) => [x + F.jolt[0], y + F.jolt[1]]), c = [0, 1].map((j) => q.reduce((v, p) => v + p[j], 0) / 4);
  F.g.draw(F.air.FOE_PANE, F.paint, { uTex: tex.tex, uQa: [...q[0], ...q[1]], uQb: [...q[2], ...q[3]], uAt: [...c, ...src], uTint: [...tint, scale], uGhost: ghost }, "over");
}
// a pane arriving: white for a frame, hard lines torn off its edges
function slam(P, q, k) {
  if (k < 0 || k > 2) return;
  const m = [0, 1].map((j) => q.reduce((v, p) => v + p[j], 0) / 4), e = q.map(([x, y]) => [x, y, 1]);
  P.fill(e, { col: [0.8, 1.2, 1.15], add: 1, a1: [0.3, 0.1, 0.03][k], wob: 0 });
  P.line([...e, e[0]], Array(5).fill([14, 8, 3][k]), [1.6, 2.1, 2], { wob: 0 });
  for (let i = 0; i < 22; i++) {
    const n = i % 4, u = hash(i + 3 + m[0]), [ax, ay] = q[n], [bx, by] = q[(n + 1) % 4], x = ax + (bx - ax) * u, y = ay + (by - ay) * u, dx = x - m[0], dy = y - m[1], l = Math.hypot(dx, dy) || 1, g = 50 + 110 * hash(i) + 40 * k;
    P.line([[x + (dx / l) * 10, y + (dy / l) * 10], [x + (dx / l) * g, y + (dy / l) * g]], [12 - 3.6 * k, 0], i % 3 ? "#eafffb" : "#63b4b8", { wob: 0 });
  }
}
// thick sheets of glass in the order they arrive, left, right, top, then the front one. edge: the side that shows its thickness
const WALLS = [
  { q: [[-60, -60], [190, 40], [190, 690], [-60, 790]], edge: [1, 2], from: [-420, 0], at: 6, side: [44, 6] },
  { q: [[1140, 40], [1340, -60], [1340, 790], [1140, 690]], edge: [3, 0], from: [420, 0], at: 11, side: [-44, 6] },
  { q: [[-60, -80], [1340, -80], [1340, 56], [-60, 56]], edge: [2, 3], from: [0, -240], at: 16, side: [0, 36] },
  { q: [[22, 16], [1260, 8], [1266, 706], [16, 714]], edge: [0, 1], from: [0, 0], at: 23, side: [10, 20] },
];
// one drawing on its way, two drawings past its mark, then still
const come = (p, g) => {
  if (g < p.at - 2) return null;
  const k = g < p.at ? 0.45 : g < p.at + 2 ? -0.06 : g < p.at + 4 ? -0.025 : 0, front = !p.from[0] && !p.from[1];
  return p.q.map(([x, y]) => (front ? [640 + (x - 640) * (1 + k), 360 + (y - 360) * (1 + k)] : [x + p.from[0] * k, y + p.from[1] * k]));
};
function sheet(P, q, { edge: [i, j], side: [dx, dy] }) {
  const e = q.map(([x, y]) => [x, y, 1]), [ax, ay] = q[i], [bx, by] = q[j];
  P.fill(e, { col: "#2a9aa0", a1: 0.15, wob: 0 });
  const xs = q.map((p) => p[0]), x0 = Math.min(...xs), w = Math.max(...xs) - x0;
  for (const [u, wd, a1] of [[0.22, 40, 0.11], [0.34, 9, 0.22], [0.8, 56, 0.07]]) P.line([[x0 + w * u + 200, -20], [x0 + w * u - 100, 740]], [wd, wd * 0.6], [0.6, 1.2, 1.2], { a1, clip: e, wob: 0 });
  P.fill([[ax, ay, 1], [bx, by, 1], [bx + dx, by + dy, 1], [ax + dx, ay + dy, 1]], { col: "#3fa6a4", col2: "#06303a", grad: [ax, ay, ax + dx, ay + dy], hard: 0.5, ink: INK, inkW: 5, wob: 0 });
  P.line([[ax, ay], [bx, by]], [4, 6], [0.9, 1.8, 1.7], { wob: 0 });
}
// dust thrown off the foot of a sheet as it lands
function thud(P, q, k) {
  if (k < 0 || k > 5) return;
  for (const [x, y] of q.filter(([, y]) => y > 500)) for (let i = 0; i < 7; i++) {
    const s = x < 640 ? -1 : 1, r = 12 + 7 * k + 20 * hash(i + x);
    P.fill(oval(x + s * (hash(i + 2) * 40 + k * 16 * hash(i + 5)) - s * 20, y - 30 * hash(i + 9) - k * 7, r, r * 0.6, 12), { col: "#9fc7c4", a1: 0.3 * (1 - k / 6), soft: r * 0.5, wob: 0 });
  }
}
// the palm flat on the glass from inside: pale where the pads are squeezed, fog round them, a crack from the heel
function pressed(P, x, y, s, k) {
  const pale = (px, py, rx, ry, a1) => P.fill(oval(px, py, rx, ry, 16), { col: [0.55, 0.8, 0.8], add: 1, soft: 5, a1, wob: 0 });
  const fog = Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832, r = s * (190 + 20 * hash(i % 24)); return [x + r * 0.86 * Math.cos(a), y - 26 + r * Math.sin(a)]; });
  P.line(fog, Array(25).fill(48), [0.32, 0.52, 0.54], { add: 1, soft: 30, a1: Math.min(1, 0.45 * k), wob: 0 });
  if (k >= 1) for (const [u, v, r] of [[-130, -40, 70], [116, -96, 58], [96, 104, 64], [-96, 122, 52]]) P.fill(oval(x + u * s, y + v * s, r, r * 0.8, 18), { col: [0.3, 0.5, 0.52], add: 1, soft: r * 0.7, a1: 0.5, wob: 0 });
  for (const [bx, len, lean] of [[-58, 118, -0.3], [-18, 148, -0.09], [24, 142, 0.08], [63, 108, 0.27]]) { const a = lean * 1.15, v = len * 0.84; pale(x + (bx + v * Math.sin(a)) * s, y + (-36 - v * Math.cos(a)) * s, 14 * s, 20 * s, 0.5); }
  pale(x - 34 * s, y + 46 * s, 30 * s, 36 * s, 0.34);
  pale(x + 44 * s, y + 52 * s, 24 * s, 34 * s, 0.34);
  if (k < 1) return;
  const hx = x + 10 * s, hy = y + 74 * s;
  for (let i = 0; i < 7; i++) {
    let a = i * 0.93 + 0.5, px = hx, py = hy;
    const q = [[px, py, 1]], len = (60 + 130 * hash(i + 4)) * Math.min(1, k * 0.6);
    for (let j = 0; j < 3; j++) { a += 0.8 * (hash(i * 3 + j) - 0.5); px += Math.cos(a) * len * 0.5; py += Math.sin(a) * len * 0.5; q.push([px, py, 1]); }
    P.line(q.map(([u, v]) => [u + 3, v + 3, 1]), [6, 3, 2, 0], "#021016", { a1: 0.7, wob: 0 });
    P.line(q, [6, 3.6, 2, 0], [1.4, 1.9, 1.85], { wob: 0 });
  }
}
const ARM = { base: "#3a3452", tip: "#2e2a44", dark: "#1a1630", core: "#0c0a16", lit: "#584f78", spec: "#7a7298", rim: "#ff5a2a" };
const GI = { base: "#2e2a40", tip: "#232036", dark: "#161326", core: "#0a0812", lit: "#4a4564", spec: "#6c688a", rim: "#ff3418" };
export function boxed(F, t) {
  const g = frame(t, 13.417), d = twos(t);
  const beat = WALLS.map((w) => w.at).find((b) => g >= b && g < b + 4), a = beat === undefined ? 0 : (beat > 16 ? 22 : 16) * [1, 0.6, 0.3, 0.12][g - beat];
  F.jolt = [a * (hash(g + 3) * 2 - 1), a * (hash(g + 91) * 2 - 1)];
  const cam = { x: 640 - F.jolt[0], y: 360 - F.jolt[1], zoom: 1.01 + 0.0015 * g }, press = Math.min(2, Math.floor(g / 2)), [x, y] = [1000, 476], sz = 1.12;
  const vane = likeness(F, 2, ["#000000", "#000000"], (P) => portrait(P, { t: 0.4, hand: false, lid: 0.78, smirk: 0.55, look: [2, 1] }));
  Out.harbour(F, t, { view: Out.harbourView(0.4), open: 1.5, el: 0.42, slope: -0.1 });
  // him, large: his eyes follow each sheet as it lands, and stay on the man in the last one
  const look = g >= 27 ? [-13, -1] : g >= 16 ? [3, -10] : g >= 11 ? [12, 0] : g >= 6 ? [-12, 0] : [6, 1];
  F.cels((P) => {
    glow(P, 1060, 150, 300, 300, [0.1, 0.4, 0.4], 0.5);
    P.fill(oval(1062, 160, 118, 118, 40), { col: "#d8faf1", col2: "#6fb4b0", grad: [1110, 90, 1000, 240], hard: 0.6, wob: 0 });
    placed(P, { x: 590, y: 306, k: 1.36 }, (Q) => { gi(Q); head(Q, { t: d, open: 1.22, anger: 0.9, look, iris: g >= 27 ? 0.55 : 0.8 }); });
  }, cam);
  F.cels((P) => {
    limb(P, [[900, 800, 190], [1120, 716, 142], [1044, 642, 118], [x + 2, y + 128 * sz, 100]], { c: GI, ink: 6, seam: false, root: 0 });
    palm(P, { x, y, s: sz, press, bare: true });
  }, cam);
  // his breath on the glass, swelling and thinning, and the fog round the pressed hand
  F.cels((P) => {
    const puff = 0.75 + 0.25 * Math.sin(d * 7);
    for (const [u, v, rx, ry, a1] of [[596, 560, 190, 72, 0.34], [506, 590, 96, 54, 0.24], [694, 576, 110, 48, 0.2]]) P.fill(oval(u, v, rx * puff, ry * puff, 24), { col: [0.55, 0.76, 0.78], add: 1, soft: ry * 0.8, a1: a1 * Math.min(1, g / 6), wob: 0 });
    if (press === 2) pressed(P, x, y, sz, 0.9);
  }, cam);
  const walls = WALLS.map((w) => [w, come(w, g)]).filter(([, q]) => q);
  for (const [w, q] of walls) F.cels((P) => sheet(P, q, w), cam);
  // for a moment the last sheet holds Vane, faint, beside him
  if (g >= 27) slab(F, vane, walls[walls.length - 1][1], { src: [1492, 318], scale: 0.62, ghost: [0.22, 0.34, 0.45][Math.min(2, Math.floor((g - 27) / 2))], tint: [0.75, 1, 1] });
  F.cels((P) => {
    for (const [w, q] of walls) { slam(P, q, g - w.at); thud(P, q, g - w.at); }
    motes(P, d);
  });
  return { bloom: 0.5, vig: 0.48, flash: g === 23 ? 0.07 : 0, zoomBlur: walls.some(([w]) => g === w.at - 1) ? 0.025 : 0 };
}
