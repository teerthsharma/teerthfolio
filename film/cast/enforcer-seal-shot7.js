// 7, the biggest hit: the gun speaks, the false world swells like a blown bubble and bursts, and the rain stands still for a second.
import { LOOK, rain, redKey, RED } from "./enforcer-seal-kit.js";
import { screen, SCREEN } from "./enforcer-seal-enemy.js";
import { bust, gun, head, oval, TEAL, verdict } from "./enforcer-seal.js";
import { bead, bill, place } from "./enforcer-seal-shot4.js";
import { hash } from "./seal-head.js";
import { burst, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

// HELD: from here every drop, shard and ring is still; only the smoke and the push move until FALL
const HIT = 0.5, POP = 0.84, HELD = 1.0, FALL = 1.9, AT = [870, 300];
export const HITS = [[HIT, 46, 0.2], [POP, 26]];
export const STRIKES = [{ t: HIT, x: 884, y: 314, k: 1.0, col: "#d8fffa", ink: "#04121a", flat: 2, cut: 0.4, lines: 0 }];

// the screen carried to the right of the street and blown like a bubble, s 0..1: its square frame goes round, its middle comes at the
// lens to twice the size, and whatever stands up in it (the pillar, the penguins) is fattest half way up
const swollen = (s) => (x, y) => {
  const u = (x - 652) / 455, v = (y - 340) / 300, r = Math.hypot(u, v) || 1e-6, m = Math.max(Math.abs(u), Math.abs(v));
  const round = mix(r, 1.12 * m, 0.92 * s), grow = 1 + s * (0.36 + 0.7 * Math.max(0, 1 - (round * round) / 1.4)), fat = 1 + 0.42 * s * Math.max(0, 1 - v * v);
  return [995 - 45 * s + (u / r) * round * 455 * grow * fat * mix(1, 0.86, s), 328 + 6 * s + (v / r) * round * 300 * grow * mix(1, 0.92, s), grow];
};
const full = swollen(1);
const lands = (x, y) => bill(...full(x, y).slice(0, 2));
// the swell: six frames up to the burst
const BLOW = 0.58;
const swellAt = (t) => 0.05 * smooth(0.2, HIT, t) + 0.95 * ramp(BLOW, POP - 0.03, t) ** 1.7;

// every drop remembers what it was in the picture: pillar, penguins, frame, sky
const GLASS = [];
const put = (x, y, col) => { const i = GLASS.length, [X, Y] = lands(x, y); GLASS.push({ x: X, y: Y, col, i }); };
for (let i = 0; i < 46; i++) put(548 + 208 * hash(i + 1), 50 + 520 * hash(i + 90), [0.85, 1.25, 1.25]);
for (const [cx, n] of [[430, 1], [874, 2]]) for (let i = 0; i < 44; i++) {
  const a = hash(i + n * 300) * 6.2832, q = Math.sqrt(hash(i + n * 400)), u = q * Math.cos(a), v = q * Math.sin(a);
  put(cx + 112 * u, 376 + 186 * v, Math.abs(u) < 0.55 && v > -0.3 ? [1.25, 1.35, 1.35] : [0.1, 0.55, 0.75]);
}
for (const cx of [430, 874]) for (let i = 0; i < 6; i++) put(cx - 30 + 12 * i, 290 + 8 * hash(i), [1.9, 1.05, 0.25]);
for (let i = 0; i < 64; i++) { const k = (i / 64) * 4, e = Math.floor(k), a = SCREEN[e], b = SCREEN[(e + 1) % 4]; put(mix(a[0], b[0], k - e), mix(a[1], b[1], k - e), [0.5, 1.8, 1.7]); }
for (let i = 0; i < 80; i++) put(220 + 850 * hash(i + 11), 80 + 520 * hash(i + 23), i % 3 ? [0.2, 0.9, 1] : [1.1, 0.45, 0.5]);

// a round drop hanging still
function orb(P, x, y, r, col, a) {
  if (r > 4.5) P.fill(oval(x, y, r * 2.1), { col, add: 1, soft: r * 1.5, a1: 0.08 * a, wob: 0 });
  P.fill(oval(x, y, r), { col: mixc(col, "#03161c", 0.66), col2: col, grad: [x - r * 0.5, y - r * 0.8, x + r * 0.4, y + r * 0.8], hard: 0.3, ink: "#bffff4", inkW: r > 6 ? 1.6 : 0, a1: a, wob: 0 });
  P.fill(oval(x - r * 0.34, y - r * 0.38, r * 0.3, r * 0.22), { col: [2.4, 2.6, 2.6], a1: a, wob: 0 });
  if (r > 7) P.line([[x - r * 0.5, y + r * 0.5], [x, y + r * 0.72], [x + r * 0.55, y + r * 0.45]], [0, r * 0.18, 0], "#eafffb", { a1: a * 0.8, wob: 0 });
}
// they hang, then all of them go in the same frame
const fallen = (t) => (t < FALL - 1e-6 ? 0 : t - FALL + 1 / 24);
const drop_ = (P, x, y, r, col, a, t, z) => { const f = fallen(t); if (f) bead(P, x, y + 180 * (0.5 + z) + 5200 * f * f * (0.5 + z), r, col, a, 3.5); else orb(P, x, y, r, col, a); };

function drops(P, t, near) {
  const age = Math.min(t, HELD) - POP, u = outCubic(ramp(0, HELD - POP, age));
  for (const { x, y, col, i } of GLASS) {
    const z = hash(i + 7);
    if ((i % 11 === 0) !== near) continue;
    const dx = x - AT[0], dy = y - AT[1], L = Math.hypot(dx, dy) || 1, go = (near ? 150 : 35) + (near ? 260 : 270) * hash(i + 2) ** 1.5;
    const px = x + (dx / L) * go * u * 1.2, py = y + (dy / L) * go * u * 0.72 - 34 * u * hash(i + 4);
    const now = mixc(col, i % 9 === 0 ? [2.1, 1.15, 0.35] : [0.45, 1.45, 1.4], smooth(0, 0.14, age) * 0.86), r = near ? 14 + 16 * z : 3 + 11 * z ** 2.4;
    if (near && u > 0.9 && px < 520 && py > 90 && py < 460) continue; // none hangs over his face
    const fly = 1 - ramp(0, 0.13, age);
    if (fly > 0) P.line([[px - (dx / L) * 150 * fly, py - (dy / L) * 110 * fly], [px, py]], [0, r * 1.15], mixc(now, [0.8, 1.6, 1.55], 0.55), { wob: 0 });
    drop_(P, px, py, r, now, near ? 0.82 : 0.55 + 0.45 * z, t, z);
  }
}
// the rain that was falling, stopped where it was: small and dim far off, larger nearer
function hung(P, t) {
  for (const [n, r0, r1, a, seed] of [[150, 1.6, 2.2, 0.5, 3], [44, 4.5, 4, 0.8, 9]]) for (let i = 0; i < n; i++) {
    const x = 40 + 1220 * hash(i + seed), y = 60 + 600 * hash(i + seed * 31);
    if (x < 530 && y > 100 && y < 470 && n < 100) continue;
    drop_(P, x, y, r0 + r1 * hash(i + seed * 7), [0.55, 1.25, 1.3], a, t, hash(i));
  }
}
// one drop by the lens, out of focus, and he upside down in it
function lensDrop(P, t) {
  const f = fallen(t), X = 1076, Y = 466 + (f ? 160 + 5200 * f * f : 0), R = 138, k = 0.48;
  P.fill(oval(X, Y, R * 1.08, R * 1.08, 40), { col: [0.1, 0.55, 0.55], add: 1, soft: 30, a1: 0.45, wob: 0 });
  P.fill(oval(X, Y, R, R, 48), { col: "#0d4a54", col2: "#8fe4dc", grad: [X, Y - R, X, Y + R], hard: 0.1, a1: 0.93, soft: 7, wob: 0 });
  // only his head and hair, upside down, squeezed round the drop's edge and a little out of focus
  const D = Object.create(P);
  const lift = (c) => c && mixc(c, "#aef0ea", 0.14);
  D.fill = (q, o = {}) => P.fill(q, { ...o, col: lift(o.col), col2: lift(o.col2), soft: 2.6 + (o.soft ?? 0) * k, inkW: 0, tex: 0, wob: 0 });
  D.line = (q, w, col, o = {}) => P.line(q, w, col, { ...o, soft: 2.4 });
  P.with((x, y) => {
    const u = (x - 640) * k, v = -(y - 232) * k, r = Math.hypot(u, v) || 1e-6, m = R * 0.93 * Math.sin(Math.min(1, r / (R * 1.22)) * 1.5708);
    return [X + (u / r) * m, Y + (v / r) * m, k];
  }, () => head(D, { t: POP, open: 0.85, gunLit: false }));
  const ring = oval(X, Y, R - 4, R - 4, 48);
  P.line([...ring, ring[0]], [5, 5], "#d8fff8", { a1: 0.75, soft: 3, wob: 0 });
  P.line([[X - R * 0.72, Y - R * 0.2], [X - R * 0.52, Y - R * 0.58], [X - R * 0.12, Y - R * 0.76]], [0, 17, 0], "#ffffff", { soft: 3, wob: 0 });
  P.fill(oval(X + R * 0.5, Y + R * 0.52, 15, 9, 20, -0.7), { col: [2, 2.3, 2.3], soft: 4, wob: 0 });
}
// what makes it a bubble: a skin round the swollen screen with one curved highlight, stretched to nearly nothing in the last frame
function skin(P, b, thin) {
  const at = (q, k) => { const [x, y] = swollen(b)(652 + 470 * k * Math.cos(q), 340 + 312 * k * Math.sin(q)); return bill(x, y).slice(0, 2); };
  const arc = (a0, a1, k, n = 24) => Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n, k));
  const a = smooth(0.04, 0.4, b) * (1 - 0.85 * thin), ring = arc(0, 6.2832, 1, 64).slice(0, -1);
  P.fill(ring, { col: "#ffd9de", a1: 0.1 * a, add: 0.6, wob: 0 });
  P.line([...ring, ring[0]], [11 - 8 * thin, 11 - 8 * thin], "#ffc4ca", { a1: 0.8 * a, soft: 2, wob: 0 });
  P.line(arc(3.5, 4.55, 0.86), [0, 34 * (1 - 0.7 * thin), 0], "#ffffff", { a1: 0.9 * a, soft: 3, wob: 0 });
}

function shards(P, t) {
  const age = Math.min(t, HELD) - POP, gone = age / (HELD - POP); if (gone >= 1) return;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.2832 + hash(i), go = 120 + 640 * outCubic(age * 5) * (0.55 + hash(i + 5)), x = AT[0] + Math.cos(a) * go, y = AT[1] + Math.sin(a) * go * 0.7, s = (26 + 56 * hash(i + 3)) * (1 - gone), th = a + age * 30 * (hash(i + 9) - 0.5);
    const q = [0, 1.9, 3.5, 4.6].map((o, k) => [x + s * (k % 2 ? 0.45 : 1.2) * Math.cos(th + o), y + s * (k % 2 ? 0.45 : 1.2) * Math.sin(th + o), 1]);
    P.fill(q, { col: i % 3 ? "#1b2630" : "#4a1420", col2: "#05080c", grad: [x - s, y - s, x + s, y + s], hard: 0.6, ink: "#8ffff0", inkW: 3.2 });
  }
}

function camOf(t) {
  const open = smooth(0, 0.34, t), punch = smooth(HIT - 0.04, HIT + 0.02, t), drift = smooth(POP, 2.0, t), charge = ramp(0.02, HIT, t);
  return { x: mix(mix(560, 640, open), 606, drift), y: mix(mix(392, 352, open), 344, drift), zoom: mix(1.26, 1.02 + 0.015 * charge, open) + 0.05 * punch + 0.09 * drift, roll: mix(-0.07, -0.035, open) + 0.045 * drift };
}
// the word stays where it was and as it was
const word = (P, t, col, ink) => P.with(bill, () => P.with((x, y) => [x + 343, y - 8, 1], () => verdict(P, { x: 652, y: 366, rx: 430, ry: 248, word: "VIOLATION", h: 46, w: 12, t, col, ink })));
// drawn again over the impact frames, in their two inks
export const stamp = (F, t) => F.cels((P) => word(P, t, "#d8fffa", "#ffffff"), camOf(t));

export function shot7(F, t) {
  const popped = t >= POP, still = popped && t < FALL, held = Math.min(t, HELD), drift = smooth(POP, 2.0, t), charge = ramp(0.02, HIT, t);
  const cam = camOf(t);
  const kick = t < HIT ? 0 : Math.exp(-(held - HIT) * 6);
  const b = swellAt(t), thin = ramp(POP - 0.07, POP - 0.045, t);
  const red = popped ? 1 - smooth(POP, POP + 0.3, t) : 1;
  const T = still ? POP : t;
  place(F, T, { cam, red, gone: popped, wet: popped ? 0 : 1, toys: [[430, 1], [874, -1]], split: 1, tear: 1, warp: swollen(b) });
  const key = (P) => redKey(P, red);

  // the angle of the barrel, the muzzle and the line of the shot
  const x0 = 436 - 74 * kick, y0 = 506 + 10 * kick, ang = 2.0 + 0.16 * kick + 0.012 * Math.sin(t * 70) * charge * (t < HIT ? 1 : 0), S = 0.92;
  const d = [Math.sin(ang), Math.cos(ang)], n = [-d[1], d[0]], M = [x0 + 206 * S * d[0], y0 + 206 * S * d[1]];
  const along = (k, side = 0) => [M[0] + d[0] * k + n[0] * side, M[1] + d[1] * k + n[1] * side];

  if (popped) F.cels((P) => {
    const age = t - POP;
    P.fill(oval(AT[0], AT[1], 420, 330), { col: [0.2, 0.75, 0.72], add: 1, soft: 300, a1: 0.14 + 0.6 * Math.exp(-age * 6), wob: 0 });
    for (const [lag, k] of [[0, 1], [0.07, 0.6]]) { const u = ramp(lag * 0.3, lag * 0.3 + 0.13, age); if (u > 0 && u < 1) { const R = 90 + 820 * outCubic(u), w = 30 * k * (1 - u); for (let j = 0; j < 9; j++) { const a0 = j * 0.698 + hash(j + k * 9), span = 0.3 + 0.35 * hash(j + 4); P.line([0, 0.25, 0.5, 0.75, 1].map((q) => [AT[0] + R * Math.cos(a0 + q * span), AT[1] + R * 0.72 * Math.sin(a0 + q * span)]), [0, w * (0.4 + hash(j + 2)), 0], "#dcfff8", { wob: 0 }); } } }
    shards(P, t);
    hung(P, t);
    drops(P, t, false);
    burst(P, (held - POP) * 6, AT[0], AT[1], 46, 1300, "#e6fffc", 41);
  }, cam);

  // him, on the left, the arm out: lit from the muzzle
  const bx = 232 - 30 * kick - 16 * drift, B = (x, y) => [bx + (x - 640) * 0.9, 322 + (y - 300) * 0.9, 0.9];
  const roll = 0.03 - 0.1 * kick, yaw = 0.42, pitch = -0.06 - 0.05 * kick + 0.03 * drift;
  const lit = popped ? 0.6 + 0.4 * Math.exp(-(held - POP) * 5) : charge * charge * 0.8 + (t >= HIT ? 0.2 : 0);
  // the muzzle's light on the cheek and jaw of that side, under the locks
  const onFace = (Q) => {
    const rim = [[776, 246], [774, 300], [760, 338], [734, 368]];
    Q.line(rim, [0, 15, 13, 0], "#c8fff6", { a1: lit, z: 40 });
    Q.line(rim, [0, 44, 40, 0], TEAL, { add: 1, soft: 24, a1: 0.4 * lit, wob: 0 });
  };
  F.cels((cold) => { const P = key(cold); P.with(B, () => {
    bust(P, { t: T, prop: false, sight: null, yaw, pitch, roll, open: 0.92 - 0.1 * charge + 0.12 * kick, look: [8, -1], gunLit: false, lit: onFace });
    P.line([[730, 388], [794, 426], [914, 470], [1022, 522], [1088, 604], [1112, 720]], [0, 12, 14, 12, 9, 0], "#c8fff6", { a1: lit });
  }); }, cam);

  F.cels((P) => {
    const Q = key(P);
    Q.with((x, y) => [x, 2 * y0 - y, 1], () => gun(Q, x0, y0, { t: T, s: S, ang, open: 0.75 + 0.75 * outCubic(charge) + 0.3 * kick, ring: 0, big: false, core: P }));
  }, cam);
  // the swelling screen comes forward over the gun; the shot itself is painted on top of it
  if (!popped) F.cels((P) => {
    if (t >= BLOW) P.with(bill, () => P.with(swollen(b), () => screen(redKey(P, red), t, { toys: [[430, 1], [874, -1]], red, split: 1, tear: 0.35 })));
    skin(P, b, thin);
  }, cam);
  F.cels((P) => {
    const Q = key(P);
    const gone = ramp(HIT, HIT + 0.22, t);
    if (t > 0.04 && gone < 1) for (let k = 0; k < 3; k++) {
      const far = (50 + 74 * k) * (1.3 - 0.3 * outCubic(charge)) + 560 * outCubic(gone) * (1 + 0.3 * k), R = (132 - 30 * k) * outCubic(ramp(0.04 + 0.07 * k, 0.24 + 0.07 * k, t)) * (1 + 1.3 * gone), c = along(far), a1 = 1 - gone;
      const at = (a, e = 0) => [c[0] + n[0] * (R + e) * Math.cos(a) + d[0] * (R + e) * 0.34 * Math.sin(a), c[1] + n[1] * (R + e) * Math.cos(a) + d[1] * (R + e) * 0.34 * Math.sin(a)];
      const spin = t * (k % 2 ? -3 : 2.4) * (1 + charge), arc = (a0, a2, e = 0) => Array.from({ length: 17 }, (_, j) => at(a0 + ((a2 - a0) * j) / 16, e));
      const H = t < HIT ? Q : P;
      for (let j = 0; j < 3; j++) { const q = arc(spin + j * 2.0944, spin + j * 2.0944 + 1.75); H.line(q, [22, 22], TEAL, { add: 1, soft: 14, a1: 0.22 * a1, wob: 0 }); H.line(q, [7, 7], TEAL, { a1, wob: 0 }); H.line(q, [2.4, 2.4], "#eafffa", { a1, wob: 0 }); }
      for (let j = 0; j < 24; j++) { const a = -spin + (j / 24) * 6.2832; H.line([at(a, 9), at(a, j % 4 ? 17 : 27)], [3.4, 3.4], "#dcfff8", { a1: 0.85 * a1, wob: 0 }); }
    }
    if (t < HIT) {
      for (let i = 0; i < 34; i++) { const u = (t * (2.2 + hash(i)) + hash(i + 40)) % 1, a = hash(i + 3) * 6.2832, r = 24 + 330 * (1 - u), c = Math.cos(a), s = Math.sin(a); P.line([[M[0] + c * (r + 90 * (1 - u)), M[1] + s * (r + 90 * (1 - u))], [M[0] + c * r, M[1] + s * r]], [0, 7 * charge], "#c8fff6", { a1: charge, wob: 0 }); }
      const R = 10 + 46 * charge * charge + 4 * Math.sin(t * 90) * charge;
      P.fill(oval(M[0], M[1], R * 2.6), { col: [0.2, 0.9, 0.85], add: 1, soft: R * 2, a1: 0.6 * charge, wob: 0 });
      P.fill(oval(M[0], M[1], R), { col: [2.4, 3, 2.9], soft: R * 0.35, wob: 0 });
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.3, L = R * 3.2 * charge; P.line([[M[0] - L * Math.cos(a), M[1] - L * Math.sin(a)], [M[0], M[1]], [M[0] + L * Math.cos(a), M[1] + L * Math.sin(a)]], [0, 7 * charge, 0], "#eafffa", { wob: 0 }); }
    } else if (t < POP + 0.1) {
      const w = (1 - ramp(HIT + 0.05, HIT + 0.2, t)) * (1 + 0.1 * Math.sin(t * 150)), L = Math.hypot(AT[0] - M[0], AT[1] - M[1]), f = Math.floor(t * 24);
      const cone = (from, to, jag, k) => [...[1, -1].flatMap((m) => Array.from({ length: 9 }, (_, i) => { const u = m > 0 ? i / 8 : 1 - i / 8, h = mix(from, to, u ** 0.8) * w + jag * w * (hash(i * 3 + f * 7 + m + k) - 0.3) * (u > 0 && u < 1 ? 1 : 0); return [...along(u * L, m * h), 1]; }))];
      const star = (R, k, spikes = 13) => Array.from({ length: spikes * 2 }, (_, i) => { const a = (i / (spikes * 2)) * 6.2832 + f * 0.7 + k, q = R * w * (i % 2 ? 0.34 : 0.7 + 0.75 * hash(i + f * 5 + k)); return [AT[0] + q * Math.cos(a), AT[1] + q * Math.sin(a) * 0.82, 1]; });
      P.fill(cone(26, 96, 40, 1), { col: [0.08, 0.8, 0.85], add: 0.75, soft: 30, a1: 0.85, wob: 0 });
      P.fill(cone(17, 58, 26, 2), { col: [0.3, 1.7, 1.6], wob: 0 });
      P.fill(cone(9, 30, 12, 3), { col: [2.8, 3, 3], wob: 0 });
      for (const m of [-1, 1]) P.line(Array.from({ length: 24 }, (_, i) => along((L * i) / 23, m * (20 + 66 * (i / 23)) * w * Math.sin(i * 0.8 - t * 46 + m))), [2, 8 * w, 2], "#dcfff8", { wob: 0 });
      for (let k = 0; k < 3; k++) { const u = ((t - HIT) * 3.4 + k / 3) % 1, c = along(u * L * 0.86), R = (44 + 90 * u) * w, o = Array.from({ length: 28 }, (_, i) => { const a = (i / 27) * 6.2832; return [c[0] + n[0] * R * Math.cos(a) + d[0] * R * 0.3 * Math.sin(a), c[1] + n[1] * R * Math.cos(a) + d[1] * R * 0.3 * Math.sin(a)]; }); P.line(o, [8 * w, 8 * w], TEAL, { a1: 1 - 0.7 * u, wob: 0 }); }
      P.fill(star(104, 0), { col: [0.3, 1.6, 1.55], wob: 0 });
      P.fill(star(64, 2.1), { col: [2.8, 3, 3], wob: 0 });
      const fl = (R) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832 + f, q = R * w * (i % 2 ? 0.42 : 1 + 0.6 * hash(i + f)); return [M[0] + q * Math.cos(a), M[1] + q * Math.sin(a), 1]; });
      P.fill(fl(62 + 40 * kick), { col: [0.3, 1.7, 1.6], wob: 0 });
      P.fill(fl(36 + 24 * kick), { col: [2.8, 3, 3], wob: 0 });
      burst(P, t - HIT, M[0], M[1], 22, 620, "#c8fff6", 9);
    } else {
      const s = ramp(POP + 0.12, 1.5, t);
      P.line(Array.from({ length: 16 }, (_, i) => [M[0] + Math.sin(i * 0.62 + 2.4 * (t - POP)) * (4 + 2.6 * i) * s + 2 * i, M[1] - 6 - 15 * i * s]), [3, 13, 9, 0], "#b8e8e2", { a1: 0.6, soft: 3, wob: 0 });
      P.fill(oval(M[0], M[1], 34), { col: [0.6, 2, 1.8], add: 1, soft: 26, a1: 0.9 - 0.5 * s, wob: 0 });
    }
  }, cam);

  if (popped) F.cels((P) => { drops(P, t, true); lensDrop(P, t); }, { x: mix(640, 600, drift), y: mix(360, 348, drift), zoom: 1 + 0.12 * drift });
  else F.cels((P) => rain(key(P), t, 100, 0.42), cam);
  // its cracks in the last two frames, the word left unbent
  if (!popped) F.cels((P) => {
    const grow = ramp(POP - 0.095, POP, t);
    if (grow > 0) for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 6.2832 + hash(i) * 0.4, q = [AT, ...[1, 2, 3, 4].map((k) => { const r = k * (62 + 40 * hash(i * 7 + k)) * grow, w = a + (hash(i * 5 + k) - 0.5) * 0.5; return [AT[0] + Math.cos(w) * r, AT[1] + Math.sin(w) * r * 0.74, 1]; })];
      P.line(q, [26 * grow, 12, 0], TEAL, { add: 1, soft: 10, a1: 0.8, wob: 0 });
      P.line(q, [13 * grow, 5, 0], [2.4, 2.8, 2.8], { wob: 0 });
    }
    if (grow > 0) P.fill(oval(AT[0], AT[1], 30 + 130 * grow), { col: [0.5, 1.3, 1.25], add: 1, soft: 30 + 110 * grow, a1: 0.25 + 0.55 * grow * grow, wob: 0 });
    word(P, t, RED, "#ffd0ca");
  }, cam);
  const flash = popped ? 0.26 * Math.exp(-(t - POP) * 14) : 0;
  return { ...LOOK, sat: 1.14, bloom: popped ? 0.55 : 0.5 + 0.35 * charge, knee: 0.95, vig: 0.45 + (popped ? 0 : 0.25 * charge), fringe: 0.0022 + (popped ? 0.003 : 0.005) * kick, flash, flashC: [0.85, 1, 0.98] };
}
