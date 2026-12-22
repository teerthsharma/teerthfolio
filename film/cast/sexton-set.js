// The cathedral of doors: one perspective, so that a door is a real leaf on a real hinge and the camera can leave the axis.
// 29 side doors with 5 bolts each make the 145; the thirtieth, at the far end, is the one that stays open.
import { clamp, hash, outCubic } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { BRASS, INK, key } from "./sexton-keys.js";

export const W = 520, SP = 330, DW = 225, DH = 470, TOP = 900;
export const Z0 = 260, END = Z0 + 15 * SP + 260;
// [side, z] far to near: 15 on the left, 14 on the right
export const DOORS = [];
for (let i = 14; i >= 0; i--) for (const s of [-1, 1]) if (s < 0 || i < 14) DOORS.push({ s, i, z: Z0 + i * SP, n: DOORS.length });
export const BOLTS = 5, OPEN = 2.25;

export const view = ({ cx = 0, cy = 220, cz = -300, f = 560, vx = 640, vy = 430, yaw = 0 } = {}) => {
  const sn = Math.sin(yaw), co = Math.cos(yaw);
  const p = (X, Y, Z, c) => { const d = Math.max(40, (Z - cz) * co - (X - cx) * sn); return [vx + (f * ((X - cx) * co + (Z - cz) * sn)) / d, vy - (f * (Y - cy)) / d, c]; };
  const depth = (X, Z) => (Z - cz) * co - (X - cx) * sn;
  const zn = (X, m = 100) => cz + (m + (X - cx) * sn) / co;
  return Object.assign(p, { cx, cy, cz, f, vx, vy, depth, zn, k: (Z, X = cx) => f / Math.max(40, depth(X, Z)) });
};

const FOG = "#4a3766", SHUT = "#0d0620";
// a locked bay goes out, so that the eye is left with the one door that is needed
const tone = (col, h, dim) => mixc(mixc(col, FOG, h), SHUT, 0.74 * dim);
const hz = (p, z) => clamp((z - p.cz - 700) / 4600) * 0.86;
const ink = (p, z, w = 3.4, X = p.cx) => Math.max(0.5, Math.min(1.3, p.k(z, X) * 1.1) * w);
const arch = (g = 0) => [[-g, 0, 1], [-g, DH * 0.62], [DW * 0.14 - g * 0.8, DH * 0.86], [DW / 2, DH + g * 1.3, 1], [DW * 0.86 + g * 0.8, DH * 0.86], [DW + g, DH * 0.62], [DW + g, 0, 1]];

// the doorway's plane: u runs from the near jamb to the far one. splay turns it to face down the nave, toward the lens
export function jamb({ s, z }, splay = 0) {
  // a splayed doorway stands clear of the pier, or the pier hides its bolts
  const X = s * (W - 74 * clamp(splay * 2)), ex = -s * Math.sin(splay), ez = Math.cos(splay);
  return { X, ex, ez, nx: -s * Math.cos(splay), nz: -Math.sin(splay), at: (p, u, y, k) => p(X + ex * u, y, z + ez * u, k) };
}
export const boltY = (i) => DH * (0.11 + 0.135 * i);

// one doorway and its leaf. theta: 0 shut .. 1.9 wide open. bolts: 0..1 for the five, one after another
export function door(P, p, d, { theta = OPEN, bolts = 0, lit = 0, dim = 0, splay = 0 } = {}) {
  const { s, z } = d, J = jamb(d, splay), h = hz(p, z), X = J.X, near = p.depth(X, z);
  if (near < 110) return;
  const c = (col) => tone(col, h, dim), step = near > 1800 ? 12 : 4;
  const wpt = (u, y, k) => J.at(p, u, y, k);
  const wall = (g) => arch(g).map(([u, y, k]) => wpt(u, y, k));
  P.fill(wall(46), { step, col: c("#8b749f"), col2: c("#4d3c68"), grad: [...p(X, DH, z).slice(0, 2), ...p(X, 0, z).slice(0, 2)], ink: INK, inkW: ink(p, z, 3.4, X), rim: "#e6b25c", rimW: 9 * Math.min(1, p.k(z, X)), rimDir: [-s, -0.4], tex: 0.5 });
  P.fill(wall(20), { step, col: c("#3c2b55"), ink: INK, inkW: ink(p, z, 2.4, X) });
  P.fill(wall(0), { step, col: c("#05020a"), col2: c("#2a1248"), grad: [...wpt(DW / 2, DH * 0.7).slice(0, 2), ...wpt(DW / 2, 0).slice(0, 2)], ink: INK, inkW: ink(p, z, 2, X) });
  // bolts keep their own light in a dark bay, or the lock cannot be seen
  const cb = (col) => tone(col, h, dim * 0.35);
  // keepers on the near jamb, where the bolts go home
  if (near < 2600) for (let i = 0; i < BOLTS; i++) { const y = boltY(i); P.fill([wpt(-46, y - 25, 1), wpt(-4, y - 25, 1), wpt(-4, y + 25, 1), wpt(-46, y + 25, 1)], { step: 14, col: cb("#6a5a80"), col2: cb("#1e1430"), grad: [...wpt(-25, y + 25).slice(0, 2), ...wpt(-25, y - 25).slice(0, 2)], hard: 0.8, ink: INK, inkW: ink(p, z, 2.6, X) }); }
  // the leaf hangs from the far jamb
  const sn = Math.sin(theta), cs = Math.cos(theta), dx = -J.ex * cs + J.nx * sn, dz = -J.ez * cs + J.nz * sn;
  const leaf = (u, y, k, out = 0) => p(X + J.ex * DW + dx * u - dz * out * -s, y, z + J.ez * DW + dz * u + dx * out * -s, k);
  const q = arch(0).map(([u, y, k]) => leaf(u, y, k));
  const shut = theta < 0.6;
  // its thickness, down the free edge
  if (!shut && near < 3200) {
    const edge = [[DW, 0], [DW, DH * 0.62], [DW * 0.86, DH * 0.86], [DW / 2, DH]];
    P.fill([...edge.map(([u, y]) => [...leaf(u, y).slice(0, 2), 1]), ...edge.slice().reverse().map(([u, y]) => [...leaf(u, y, 1, 30).slice(0, 2), 1])], { step, col: c("#b58f9c"), col2: c("#5a3d58"), grad: [...leaf(DW, DH).slice(0, 2), ...leaf(DW, 0).slice(0, 2)], ink: INK, inkW: ink(p, z, 2.4, X) });
  }
  P.fill(q, { step, col: c(shut ? "#7a536c" : "#5e3f63"), col2: c("#2b1a37"), grad: [...leaf(DW / 2, DH).slice(0, 2), ...leaf(DW / 2, 0).slice(0, 2)], hard: 0.6, jag: 6, ink: INK, inkW: ink(p, z, 3.4, X), rim: lit > 0.05 ? "#ffd98a" : "#d79c4c", rimW: (6 + 8 * lit) * Math.min(1, p.k(z, X) + 0.2), rimDir: [-s, -0.2], tex: 0.6 });
  const small = Math.min(1.1, p.k(z, X));
  if (near < 3200) {
    for (const u of [0.26, 0.5, 0.74]) P.line([leaf(DW * u, 8), leaf(DW * u, DH * (u === 0.5 ? 0.97 : 0.8))], [ink(p, z, 2, X), ink(p, z, 2, X)], c("#1b0f25"));
    // iron strap hinges from the hanging side, and a row of studs under the point
    for (const v of [0.178, 0.718]) {
      const y = DH * v;
      P.fill([leaf(0, y - 17, 1), leaf(DW * 0.56, y - 9), leaf(DW * 0.68, y, 1), leaf(DW * 0.56, y + 9), leaf(0, y + 17, 1)], { step: 14, col: c("#4a3a62"), col2: c("#1b1029"), grad: [...leaf(0, y + 17).slice(0, 2), ...leaf(0, y - 17).slice(0, 2)], hard: 0.8, ink: INK, inkW: ink(p, z, 2.2, X), rim: "#c9a0e0", rimW: 3 * Math.min(1, p.k(z, X) + 0.2), rimDir: [0, -1] });
      for (const u of [0.12, 0.32, 0.52]) P.fill(dot(leaf(DW * u, y), 6 * small), { col: c("#e0ad55"), ink: INK, inkW: ink(p, z, 1.2, X) });
    }
    for (let i = 1; i < 6; i++) P.fill(dot(leaf((DW * i) / 6, DH * 0.79), 6 * small), { col: c("#d9a755"), ink: INK, inkW: ink(p, z, 1.2, X) });
    for (let i = 0; i < (theta < 2.6 ? BOLTS : 0); i++) {
      const y = boltY(i), g = outCubic(clamp(bolts * BOLTS - i)), L = DW * (0.3 + 0.48 * hash(d.n * 5 + i)), u1 = mix(DW * 0.84, DW + 34, g), u0 = u1 - L;
      const bar = (y0, y1, a = u0, b = u1) => [leaf(a, y0, 1), leaf(b, y0, 1), leaf(b, y1, 1), leaf(a, y1, 1)];
      P.fill(bar(y - 16, y + 16), { step: 14, col: cb(g > 0 ? "#f6cc70" : "#5a4c70"), col2: cb(g > 0 ? BRASS.dark : "#221833"), grad: [...leaf(u0, y + 16).slice(0, 2), ...leaf(u0, y - 16).slice(0, 2)], hard: 0.85, ink: INK, inkW: ink(p, z, 2.8, X) });
      if (near < 2600) {
        P.line([leaf(u0 + 10, y + 8), leaf(u1 - 10, y + 8)], [1, 5 * p.k(z, X), 1], cb(g > 0 ? "#fff0c0" : "#8d7ca8"));
        // the two staples it slides through, and its thumb knob
        for (const u of [0.34, 0.66]) P.fill(bar(y - 23, y + 23, DW * u - 10, DW * u + 10), { step: 14, col: cb("#3a2c50"), ink: INK, inkW: ink(p, z, 1.8, X) });
        P.fill(dot(leaf(u0 + L * 0.2, y + 24), 11 * small), { col: cb(g > 0 ? "#e0ad55" : "#4a3a62"), ink: INK, inkW: ink(p, z, 1.8, X) });
        // the socket on the jamb swallows the head of the bolt
        if (g > 0.9) P.fill([wpt(-58, y - 27, 1), wpt(-22, y - 27, 1), wpt(-22, y + 27, 1), wpt(-58, y + 27, 1)], { step: 14, col: cb("#8a76a8"), col2: cb("#2e2244"), grad: [...wpt(-40, y + 27).slice(0, 2), ...wpt(-40, y - 27).slice(0, 2)], hard: 0.8, ink: INK, inkW: ink(p, z, 2.4, X), rim: "#f2bd66", rimW: 4 * Math.min(1, p.k(z, X)), rimDir: [0, -1] });
      }
    }
    if (shut && bolts > 0.9) keyhole(P, ...leaf(DW * 0.5, DH * 0.87).slice(0, 2), 20 * p.k(z, X), lit);
  } else if (shut && bolts > 0) for (let i = 0; i < BOLTS; i++) P.line([leaf(DW * 0.4, boltY(i)), leaf(DW + 30, boltY(i))], [1.6, 1.6], c("#f2c468"));
}
const dot = ([x, y], r) => Array.from({ length: 8 }, (_, i) => [x + r * Math.cos(i * 0.785), y + r * Math.sin(i * 0.785)]);

function keyhole(P, x, y, r, lit) {
  P.fill(Array.from({ length: 10 }, (_, i) => [x + r * 2.2 * Math.cos(i / 1.59), y + r * 2.2 * Math.sin(i / 1.59)]), { col: [1.6, 0.95, 0.3], add: 1, soft: r * 2, a1: 0.04 + 0.4 * lit, wob: 0 });
  P.fill([[x - r * 0.4, y + r * 0.1, 1], [x - r, y - r * 0.7], [x, y - r * 1.5], [x + r, y - r * 0.7], [x + r * 0.4, y + r * 0.1, 1], [x + r * 0.8, y + r * 1.6, 1], [x - r * 0.8, y + r * 1.6, 1]], { col: [0.9 + 1.5 * lit, 0.66 + 1.2 * lit, 0.34 + 0.5 * lit], ink: INK, inkW: Math.min(2, r * 0.2), wob: 0 });
}

// the side wall behind a bay, coursed stone
function wallBay(P, p, i, dim) {
  const z = Z0 + i * SP - 55, z1 = z + SP;
  const h = hz(p, z);
  for (const s of [-1, 1]) {
    const c = (col) => tone(col, h, dim(i, s));
    const X = s * W, z0 = Math.max(z, p.zn(X));
    if (z1 <= z0) continue;
    P.fill([p(X, -10, z0, 1), p(X, TOP + 70, z0, 1), p(X, TOP + 70, z1, 1), p(X, -10, z1, 1)], { step: 14, col: c("#574373"), col2: c("#2c1f42"), grad: [...p(X, TOP, z0).slice(0, 2), ...p(X, 0, z0).slice(0, 2)], hard: 0.4, jag: 30, ink: INK, inkW: ink(p, z, 2), tex: 0.7 });
    if (z - p.cz < 1900) for (let k = 1; k < 9; k++) {
      const y = k * 105;
      P.line([p(X, y, z0), p(X, y, z1)], [ink(p, z, 2), ink(p, z, 2)], c("#1d1230"), { a1: 0.75 });
      for (let j = 0; j < 3; j++) { const u = z + 40 + j * 110 + (k % 2) * 55; if (u > z0) P.line([p(X, y, u), p(X, y - 105, u)], [ink(p, z, 1.6), ink(p, z, 1.6)], c("#1d1230"), { a1: 0.6 }); }
    }
  }
}

// pier, gallery and vault rib at bay i, both sides
function bay(P, p, i, dim) {
  const z = Z0 + i * SP - 55;
  const h = hz(p, z), mid = (dim(i, -1) + dim(i, 1)) / 2, step = z - p.cz > 1800 ? 14 : 5, iw = ink(p, z);
  for (const s of [-1, 1]) {
    if (p.depth(s * (W - 62), z) < 120) continue;
    const c = (col) => tone(col, h, dim(i, s));
    const X = s * W, F = s * (W - 62), q = (a, y0, y1, z0, z1) => [p(a, y0, z0, 1), p(a, y1, z0, 1), p(a, y1, z1, 1), p(a, y0, z1, 1)];
    // lancets over the door, lit from outside
    for (const [dz, y0, y1] of [[75, 590, 800], [185, 590, 800]]) {
      const lan = [p(X, y0, z + dz, 1), p(X, y1 - 60, z + dz), p(X, y1, z + dz + 40, 1), p(X, y1 - 60, z + dz + 80), p(X, y0, z + dz + 80, 1)];
      P.fill(lan, { step, col: c((i + (dz > 100)) % 3 ? "#8c5fc4" : "#d69a55"), col2: c("#35215a"), grad: [...p(X, y1, z + dz).slice(0, 2), ...p(X, y0, z + dz).slice(0, 2)], ink: INK, inkW: iw });
      if (z - p.cz < 2600) { P.line([p(X, y0, z + dz + 40), p(X, y1, z + dz + 40)], [iw, iw], INK); P.line([p(X, y0 + 90, z + dz), p(X, y0 + 90, z + dz + 80)], [iw, iw], INK); }
    }
    P.fill(q(s * (W - 26), 525, 560, z + 40, z + SP + 40), { step: 14, col: c("#a18ab2"), col2: c("#4b3a66"), grad: [...p(X, 560, z).slice(0, 2), ...p(X, 525, z).slice(0, 2)], hard: 0.8, ink: INK, inkW: iw });
    // the pier: side face in shade, front face in the lamp
    P.fill(q(F, -10, TOP, z, z + 80), { step, col: c("#43325d"), col2: c("#241937"), grad: [...p(F, TOP, z).slice(0, 2), ...p(F, 0, z).slice(0, 2)], ink: INK, inkW: iw });
    P.fill([p(X, -10, z, 1), p(X, TOP, z, 1), p(F, TOP, z, 1), p(F, -10, z, 1)], { step, col: c("#9a83ab"), col2: c("#4a3964"), grad: [...p(X, 760, z).slice(0, 2), ...p(X, 0, z).slice(0, 2)], hard: 0.5, jag: 10, ink: INK, inkW: iw, rim: "#e9b660", rimW: 10 * Math.min(1, p.k(z)), rimDir: [-s, 0], tex: 0.6 });
    for (const y of [40, 520, 820]) P.fill([p(s * (W + 8), y, z, 1), p(s * (W + 8), y + 30, z, 1), p(s * (W - 80), y + 30, z, 1), p(s * (W - 80), y, z, 1)], { step: 14, col: c("#b59cb8"), col2: c("#5b4670"), grad: [...p(X, y + 30, z).slice(0, 2), ...p(X, y, z).slice(0, 2)], hard: 0.8, ink: INK, inkW: iw * 0.8 });
    if (z - p.cz < 2600) P.line([p(s * (W - 30), 70, z), p(s * (W - 30), 510, z)], [iw * 0.7, iw * 0.7], c("#2a1c3c"));
  }
  const c = (col) => tone(col, h, mid);
  const rib = (lift) => [[-W + 62, TOP - 60], [-W * 0.72, TOP + 150], [-W * 0.34, TOP + 290], [0, TOP + 370, 1], [W * 0.34, TOP + 290], [W * 0.72, TOP + 150], [W - 62, TOP - 60]].map(([x, y, k]) => p(x, y + lift, z, k));
  if (p.depth(W, z) < 120 || p.depth(-W, z) < 120) return;
  const w = 34 * p.k(z) + 1;
  P.line(rib(0), [w, w * 0.8, w], c("#1d1230"), { step });
  P.line(rib(-18), [w * 0.3, w * 0.25, w * 0.3], c("#8a72a3"), { step });
}

function floor(P, p, t, dim) {
  const n = p.cz + 110, q = [p(-W - 60, 0, p.zn(-W - 60), 1), p(-W - 60, 0, END, 1), p(W + 60, 0, END, 1), p(W + 60, 0, p.zn(W + 60), 1)];
  P.fill(q, { col: "#2a1c40", col2: "#8a6a78", grad: [...p(0, 0, n + 200).slice(0, 2), ...p(0, 0, END).slice(0, 2)], ink: INK, inkW: 2, tex: 0.6 });
  // flagstones, then the brass runner down the middle
  for (let z = Math.ceil(n / 165) * 165; z < END; z += 165) if (p.depth(W, z) > 90 && p.depth(-W, z) > 90) P.line([p(-W, 0, z), p(W, 0, z)], [p.k(z) * 5 + 0.4, p.k(z) * 5 + 0.4], "#160d26", { a1: 0.8 });
  for (let x = -W + 80; x < W; x += 120) P.line([p(x, 0, p.zn(x)), p(x, 0, END)], [p.k(n + 300) * 4, 0.5], "#160d26", { a1: 0.6 });
  P.fill([p(-105, 0, p.zn(-105), 1), p(-105, 0, END, 1), p(105, 0, END, 1), p(105, 0, p.zn(105), 1)], { col: "#3a2150", col2: "#b98f6a", grad: [...p(0, 0, n + 300).slice(0, 2), ...p(0, 0, END).slice(0, 2)], a1: 0.85 });
  for (const x of [-118, 118]) P.line([p(x, 0, p.zn(x)), p(x, 0, END)], [9 * p.k(n + 200), 1], "#d9a755");
  // the light each doorway lays on the floor
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) { const z = Z0 + i * SP; if (p.depth(s * W, z) > 150 && p.depth(s * (W - 250), z) > 150) P.fill([p(s * W, 0, z, 1), p(s * (W - 230), 0, z + 30, 1), p(s * (W - 250), 0, z + DW + 40, 1), p(s * W, 0, z + DW, 1)], { col: "#7d48b8", a1: (0.2 + 0.05 * Math.sin(t * 2 + i * 2 + s)) * (1 - dim(i, s)), soft: 16 * p.k(z) }); }
}

// the far wall: the one door that is needed, its two leaves standing open. need: how brightly it burns; size: how great it is
function far(P, p, { need = 1, size = 1 } = {}) {
  const c = (col) => mixc(col, FOG, 0.45), S = size;
  P.fill([p(-W - 60, -10, END, 1), p(-W - 60, TOP + 700, END, 1), p(W + 60, TOP + 700, END, 1), p(W + 60, -10, END, 1)], { col: c(S > 1 ? mixc("#5a4478", SHUT, 0.8 * need) : "#5a4478"), col2: c(S > 1 ? mixc("#8e6c86", SHUT, 0.8 * need) : "#8e6c86"), grad: [...p(0, TOP + 300, END).slice(0, 2), ...p(0, 0, END).slice(0, 2)], ink: INK, inkW: 1.4 });
  const a = (g) => [[-200 - g, 0, 1], [-200 - g, 430], [-140 - g, 610], [0, 720 + g, 1], [140 + g, 610], [200 + g, 430], [200 + g, 0, 1]].map(([x, y, k]) => p(x * S, y * S, END - 2, k));
  const lit = (dull, gold) => dull.map((v, i) => mix(v, gold[i], need));
  P.fill(a(60), { col: c("#b99aa8"), ink: INK, inkW: 1.6 });
  if (S > 1) P.line(a(66), a(66).map(() => 3 + 3 * need), [2.2, 1.6, 0.7], { wob: 0 });
  P.fill(a(0), { col: lit([0.34, 0.2, 0.55], [1.5, 0.98, 0.42]), col2: lit([0.6, 0.4, 0.8], [2.0, 1.6, 0.9]), grad: [...p(0, 720 * S, END).slice(0, 2), ...p(0, 100, END).slice(0, 2)], ink: INK, inkW: 1.4 });
  P.fill(a(30), { col: [1.4, 0.9, 0.4], add: 1, soft: 26 + 20 * need, a1: 0.15 + 0.35 * need });
  // half open into the nave: dark leaves against the light, their edges catching it
  if (S > 1) for (const s of [-1, 1]) {
    const L = (u, y, k) => p(s * (200 - 76 * u) * S, y * S, END - 4 - 190 * u * S, k);
    const q = [L(0, 0, 1), L(0, 430), L(0.3, 600), L(1, 715, 1), L(1, 0, 1)];
    P.fill(q, { col: c("#6d4058"), col2: c("#24142f"), grad: [...L(1, 300).slice(0, 2), ...L(0, 300).slice(0, 2)], hard: 0.6, ink: INK, inkW: 2.4, rim: "#ffd98a", rimW: 3 + 5 * need, rimDir: [-s, 0] });
    for (const y of [130, 330, 520]) P.line([L(0.05, y), L(0.92, y)], [3, 3], c("#e0ad55"));
  }
  // a rose over it
  const up = S > 1 ? 1180 : 960, [rx, ry] = p(0, up, END), R = 210 * p.k(END);
  const ring = (r) => Array.from({ length: 25 }, (_, i) => [rx + r * Math.cos((i / 24) * 6.283), ry + r * Math.sin((i / 24) * 6.283)]);
  P.fill(ring(R), { col: "#d6955c", col2: "#6c3c96", grad: [rx, ry - R, rx, ry + R], ink: INK, inkW: 2 });
  for (let i = 0; i < 8; i++) P.line([[rx, ry], [rx + R * Math.cos(i * 0.785), ry + R * Math.sin(i * 0.785)]], [2, 2], INK);
  P.line(ring(R * 0.55), [2, 2], INK);
}

// the whole nave, far to near. state(d) gives each door's theta, bolts, lit; extra(d) draws what stands in it
export function nave(P, p, t, state = () => ({}), extra, dim = () => 0, end) {
  far(P, p, end);
  floor(P, p, t, dim);
  // two bays short of the first door, so that no lens sees past the end of the walls
  for (let i = 14; i >= -2; i--) {
    wallBay(P, p, i, dim);
    for (const d of DOORS) if (d.i === i) { const st = state(d); door(P, p, d, st); extra?.(d, st); }
    bay(P, p, i, dim);
  }
}

// a seal of brass light: two rings, a star of bars, keyholes between. squash lays it on the floor
export function seal(P, x, y, R, { rot = 0, a = 1, squash = 1, w = 1, teeth = 12 } = {}) {
  if (R < 4 || a <= 0.01) return;
  const at = (ang, r) => [x + r * Math.cos(ang), y + r * squash * Math.sin(ang)];
  const circle = (r) => Array.from({ length: 41 }, (_, i) => at((i / 40) * 6.283, r));
  const glow = (pts, wd) => { P.line(pts, [wd * 3.4, wd * 3.4], [1.5, 0.82, 0.24], { add: 1, soft: wd * 2, a1: 0.34 * a, wob: 0 }); P.line(pts, [wd, wd], [2.1, 1.55, 0.66], { a1: a, wob: 0 }); };
  glow(circle(R), 6 * w);
  glow(circle(R * 0.84), 2.6 * w);
  glow(circle(R * 0.5), 3.6 * w);
  for (let k = 0; k < 2; k++) glow(Array.from({ length: 4 }, (_, i) => [...at(rot + k * 1.047 + (i / 3) * 6.283, R * 0.84), 1]), 2.4 * w);
  for (let i = 0; i < teeth; i++) {
    const g = -rot * 1.4 + (i / teeth) * 6.283;
    glow([[...at(g, R), 1], [...at(g, R * 1.1), 1], [...at(g + 0.09, R * 1.1), 1], [...at(g + 0.09, R), 1]], 2.6 * w);
    const [hx, hy] = at(g + 3.14 / teeth, R * 0.92), r = R * 0.028;
    P.fill([[hx - r * 0.5, hy, 1], [hx - r, hy - r * squash], [hx, hy - r * 2 * squash], [hx + r, hy - r * squash], [hx + r * 0.5, hy, 1], [hx + r * 0.9, hy + r * 1.8 * squash, 1], [hx - r * 0.9, hy + r * 1.8 * squash, 1]], { col: [2.2, 1.7, 0.8], a1: a, wob: 0 });
  }
}

// keys wheeling round a point, on a tilted orbit
export function orbit(P, x, y, t, { n = 14, R = 200, squash = 0.32, len = 70, spin = 3, rise = 0, a = 1, mask = null } = {}) {
  for (let i = 0; i < n; i++) {
    const g = spin * t + (i / n) * 6.283, r = R * (0.75 + 0.45 * hash(i + 3)), Y = y + r * squash * Math.sin(g) - rise * hash(i + 9);
    if (a > 0.05 && !(mask && Math.hypot(x + r * Math.cos(g) - mask[0], Y - mask[1]) < mask[2])) key(P, [x + r * Math.cos(g), Y], g + 1.9, len * (0.7 + 0.6 * hash(i)) * a, { tip: i % 2 ? "bit" : "bow", base: i % 2 === 1, w: len * 0.11 * a, r: len * 0.2 * a, rim: "#ffdf96", mat: { lit: BRASS.lit, dark: BRASS.dark } });
  }
}
