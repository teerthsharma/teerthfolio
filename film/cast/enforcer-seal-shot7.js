// 7, the biggest hit: the gun speaks, the false world swells and bursts into drops of light, and the rain stands still for a second.
import { LOOK, rain, RED } from "./enforcer-seal-kit.js";
import { SCREEN } from "./enforcer-seal-enemy.js";
import { bust, gun, oval, TEAL, verdict } from "./enforcer-seal.js";
import { bead, bill, place } from "./enforcer-seal-shot4.js";
import { hash, turn } from "./seal-head.js";
import { burst, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

const HIT = 0.5, POP = 0.82, FALL = 1.84, AT = [870, 300];
export const HITS = [[HIT, 46, 0.2], [POP, 26]];
export const STRIKES = [{ t: HIT, x: 884, y: 314, k: 1.0, col: "#d8fffa", ink: "#04121a", flat: 2, cut: 0.4, lines: 0 }];

// the screen carried to the right of the street, and blown up like a lens from its middle
const swollen = (b) => (x, y) => { const dx = x - 652, dy = y - 340, k = 1 + b * (0.74 * Math.exp(-(dx * dx + dy * dy) / 80000) + 0.1); return [995 + dx * k, 328 + dy * k, k]; };
const full = swollen(1);
const lands = (x, y) => bill(...full(x, y).slice(0, 2));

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

function drops(P, t, near) {
  const age = t - POP, u = outCubic(ramp(0, 0.5, age)), creep = Math.max(0, age - 0.2), fall = Math.max(0, t - FALL);
  for (const { x, y, col, i } of GLASS) {
    const z = hash(i + 7);
    if ((i % 11 === 0) !== near) continue;
    const dx = x - AT[0], dy = y - AT[1], L = Math.hypot(dx, dy) || 1, go = (near ? 150 : 35) + (near ? 260 : 270) * hash(i + 2) ** 1.5;
    const px = x + (dx / L) * go * u * 1.2 + dx * 0.05 * creep, py = y + (dy / L) * go * u * 0.72 - 34 * u * hash(i + 4) + dy * 0.05 * creep - 7 * creep + 3400 * fall * fall * (0.5 + z);
    const now = mixc(col, i % 9 === 0 ? [2.1, 1.15, 0.35] : [0.45, 1.45, 1.4], smooth(0, 0.2, age) * 0.86), r = near ? 14 + 18 * z : 3 + 11 * z ** 2.4;
    if (near && age > 0.2 && px < 500 && py > 110 && py < 440) continue; // none hangs over his face
    const fly = 1 - ramp(0, 0.2, age);
    if (fly > 0) P.line([[px - (dx / L) * 170 * fly, py - (dy / L) * 125 * fly], [px, py]], [0, r * 1.15], mixc(now, [0.8, 1.6, 1.55], 0.55), { wob: 0 });
    bead(P, px, py, r, now, near ? 0.8 : 0.55 + 0.45 * z, fall * 11);
    if (i % 13 === 5 && age > 0.12) { const s = r * 3.4 * (0.7 + 0.3 * Math.sin(i + t * 9)); P.line([[px - s, py], [px + s, py]], [0, 2.4, 0], "#ffffff", { wob: 0 }); P.line([[px, py - s], [px, py + s]], [0, 2.4, 0], "#ffffff", { wob: 0 }); }
  }
}

function shards(P, t) {
  const age = t - POP; if (age > 0.55) return;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.2832 + hash(i), go = 120 + 640 * outCubic(age * 1.7) * (0.55 + hash(i + 5)), x = AT[0] + Math.cos(a) * go, y = AT[1] + Math.sin(a) * go * 0.7 + 180 * age * age, s = (26 + 56 * hash(i + 3)) * (1 - age / 0.55), th = a + age * 14 * (hash(i + 9) - 0.5);
    const q = [0, 1.9, 3.5, 4.6].map((o, k) => [x + s * (k % 2 ? 0.45 : 1.2) * Math.cos(th + o), y + s * (k % 2 ? 0.45 : 1.2) * Math.sin(th + o), 1]);
    P.fill(q, { col: i % 3 ? "#1b2630" : "#4a1420", col2: "#05080c", grad: [x - s, y - s, x + s, y + s], hard: 0.6, ink: "#8ffff0", inkW: 3.2 });
  }
}

export function shot7(F, t) {
  const popped = t >= POP, still = popped && t < FALL, drift = smooth(POP, 2.0, t), charge = ramp(0.02, HIT, t);
  const open = smooth(0, 0.34, t), punch = smooth(HIT - 0.04, HIT + 0.02, t);
  const cam = { x: mix(mix(560, 640, open), 606, drift), y: mix(mix(392, 352, open), 344, drift), zoom: mix(1.26, 1.02 + 0.015 * charge, open) + 0.05 * punch + 0.09 * drift, roll: mix(-0.07, -0.035, open) + 0.045 * drift };
  const kick = t < HIT ? 0 : Math.exp(-(t - HIT) * 6);
  const b = 0.12 * smooth(0.2, HIT, t) + 0.28 * outCubic(ramp(HIT, HIT + 0.09, t)) + 0.6 * inCubic(ramp(HIT + 0.08, POP, t));
  const red = popped ? 1 - smooth(POP, POP + 0.3, t) : 1;
  const T = still ? POP : t;
  place(F, T, { cam, red, gone: popped, toys: [[430, 1], [874, -1]], split: 1, tear: 1, warp: swollen(b), extra: (P) => {
    verdict(P, { x: 652, y: 326, rx: 430, ry: 268, word: "VIOLATION", h: 46, w: 12, t, col: RED, ink: "#ffd0ca" });
  } });

  // the angle of the barrel, the muzzle and the line of the shot
  const x0 = 436 - 74 * kick, y0 = 506 + 10 * kick, ang = 2.0 + 0.16 * kick + 0.012 * Math.sin(t * 70) * charge * (t < HIT ? 1 : 0), S = 0.92;
  const d = [Math.sin(ang), Math.cos(ang)], n = [-d[1], d[0]], M = [x0 + 206 * S * d[0], y0 + 206 * S * d[1]];
  const along = (k, side = 0) => [M[0] + d[0] * k + n[0] * side, M[1] + d[1] * k + n[1] * side];

  if (!popped) F.cels((P) => {
    const grow = ramp(HIT + 0.04, POP, t);
    if (grow > 0) for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 6.2832 + hash(i) * 0.4, q = [AT, ...[1, 2, 3, 4].map((k) => { const r = k * (62 + 40 * hash(i * 7 + k)) * outCubic(grow), w = a + (hash(i * 5 + k) - 0.5) * 0.5; return [AT[0] + Math.cos(w) * r, AT[1] + Math.sin(w) * r * 0.74, 1]; })];
      P.line(q, [26 * grow, 12, 0], TEAL, { add: 1, soft: 10, a1: 0.8, wob: 0 });
      P.line(q, [13 * grow, 5, 0], [2.4, 2.8, 2.8], { wob: 0 });
    }
    if (grow > 0) P.fill(oval(AT[0], AT[1], 30 + 130 * grow), { col: [0.5, 1.3, 1.25], add: 1, soft: 30 + 110 * grow, a1: 0.25 + 0.55 * grow * grow, wob: 0 });
  }, cam);
  if (popped) F.cels((P) => {
    const age = t - POP;
    P.fill(oval(AT[0], AT[1], 420, 330), { col: [0.2, 0.75, 0.72], add: 1, soft: 300, a1: 0.14 + 0.6 * Math.exp(-age * 6), wob: 0 });
    for (const [lag, k] of [[0, 1], [0.07, 0.6]]) { const u = ramp(lag, lag + 0.55, age); if (u > 0 && u < 1) { const R = 90 + 820 * outCubic(u), w = 30 * k * (1 - u); for (let j = 0; j < 9; j++) { const a0 = j * 0.698 + hash(j + k * 9), span = 0.3 + 0.35 * hash(j + 4); P.line([0, 0.25, 0.5, 0.75, 1].map((q) => [AT[0] + R * Math.cos(a0 + q * span), AT[1] + R * 0.72 * Math.sin(a0 + q * span)]), [0, w * (0.4 + hash(j + 2)), 0], "#dcfff8", { wob: 0 }); } } }
    shards(P, t);
    drops(P, t, false);
    burst(P, age, AT[0], AT[1], 46, 1300, "#e6fffc", 41);
  }, cam);

  // him, on the left, the arm out: lit from the muzzle
  const bx = 232 - 30 * kick - 16 * drift, B = (x, y) => [bx + (x - 640) * 0.9, 322 + (y - 300) * 0.9, 0.9];
  const roll = 0.03 - 0.1 * kick, yaw = 0.42, pitch = -0.06 - 0.05 * kick + 0.03 * drift, hold = turn({ yaw, pitch, roll });
  const lit = popped ? 0.6 + 0.4 * Math.exp(-(t - POP) * 5) : charge * charge * 0.8 + (t >= HIT ? 0.2 : 0);
  F.cels((P) => P.with(B, () => {
    bust(P, { t: T, prop: false, sight: null, yaw, pitch, roll, open: 0.92 - 0.1 * charge + 0.12 * kick, look: [8, -1] });
    const rim = [[760, 140], [782, 226], [774, 306], [736, 366]].map(([x, y]) => hold(x, y, 10));
    P.line(rim, [0, 17, 17, 0], "#c8fff6", { a1: lit, z: 40 });
    P.line(rim, [0, 56, 56, 0], TEAL, { add: 1, soft: 30, a1: 0.45 * lit, wob: 0 });
    P.line([[730, 388], [794, 426], [914, 470], [1022, 522], [1088, 604], [1112, 720]], [0, 12, 14, 12, 9, 0], "#c8fff6", { a1: lit });
  }), cam);

  F.cels((P) => {
    P.with((x, y) => [x, 2 * y0 - y, 1], () => gun(P, x0, y0, { t: T, s: S, ang, open: 0.75 + 0.75 * outCubic(charge) + 0.3 * kick, ring: 0, big: false }));
    const gone = ramp(HIT, HIT + 0.22, t);
    if (t > 0.04 && gone < 1) for (let k = 0; k < 3; k++) {
      const far = (50 + 74 * k) * (1.3 - 0.3 * outCubic(charge)) + 560 * outCubic(gone) * (1 + 0.3 * k), R = (132 - 30 * k) * outCubic(ramp(0.04 + 0.07 * k, 0.24 + 0.07 * k, t)) * (1 + 1.3 * gone), c = along(far), a1 = 1 - gone;
      const at = (a, e = 0) => [c[0] + n[0] * (R + e) * Math.cos(a) + d[0] * (R + e) * 0.34 * Math.sin(a), c[1] + n[1] * (R + e) * Math.cos(a) + d[1] * (R + e) * 0.34 * Math.sin(a)];
      const spin = t * (k % 2 ? -3 : 2.4) * (1 + charge), arc = (a0, a2, e = 0) => Array.from({ length: 17 }, (_, j) => at(a0 + ((a2 - a0) * j) / 16, e));
      for (let j = 0; j < 3; j++) { const q = arc(spin + j * 2.0944, spin + j * 2.0944 + 1.75); P.line(q, [22, 22], TEAL, { add: 1, soft: 14, a1: 0.22 * a1, wob: 0 }); P.line(q, [7, 7], TEAL, { a1, wob: 0 }); P.line(q, [2.4, 2.4], "#eafffa", { a1, wob: 0 }); }
      for (let j = 0; j < 24; j++) { const a = -spin + (j / 24) * 6.2832; P.line([at(a, 9), at(a, j % 4 ? 17 : 27)], [3.4, 3.4], "#dcfff8", { a1: 0.85 * a1, wob: 0 }); }
    }
    if (t < HIT) {
      for (let i = 0; i < 34; i++) { const u = (t * (2.2 + hash(i)) + hash(i + 40)) % 1, a = hash(i + 3) * 6.2832, r = 24 + 330 * (1 - u), c = Math.cos(a), s = Math.sin(a); P.line([[M[0] + c * (r + 90 * (1 - u)), M[1] + s * (r + 90 * (1 - u))], [M[0] + c * r, M[1] + s * r]], [0, 7 * charge], "#c8fff6", { a1: charge, wob: 0 }); }
      const R = 10 + 46 * charge * charge + 4 * Math.sin(t * 90) * charge;
      P.fill(oval(M[0], M[1], R * 2.6), { col: [0.2, 0.9, 0.85], add: 1, soft: R * 2, a1: 0.6 * charge, wob: 0 });
      P.fill(oval(M[0], M[1], R), { col: [2.4, 3, 2.9], soft: R * 0.35, wob: 0 });
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.3, L = R * 3.2 * charge; P.line([[M[0] - L * Math.cos(a), M[1] - L * Math.sin(a)], [M[0], M[1]], [M[0] + L * Math.cos(a), M[1] + L * Math.sin(a)]], [0, 7 * charge, 0], "#eafffa", { wob: 0 }); }
    } else if (t < POP + 0.1) {
      const w = (1 - ramp(HIT + 0.24, POP + 0.1, t)) * (1 + 0.1 * Math.sin(t * 150)), L = Math.hypot(AT[0] - M[0], AT[1] - M[1]), f = Math.floor(t * 24);
      const cone = (from, to, jag, k) => [...[1, -1].flatMap((m) => Array.from({ length: 9 }, (_, i) => { const u = m > 0 ? i / 8 : 1 - i / 8, h = mix(from, to, u ** 0.8) * w + jag * w * (hash(i * 3 + f * 7 + m + k) - 0.3) * (u > 0 && u < 1 ? 1 : 0); return [...along(u * L, m * h), 1]; }))];
      const star = (R, k, spikes = 13) => Array.from({ length: spikes * 2 }, (_, i) => { const a = (i / (spikes * 2)) * 6.2832 + f * 0.7 + k, q = R * w * (i % 2 ? 0.34 : 0.7 + 0.75 * hash(i + f * 5 + k)); return [AT[0] + q * Math.cos(a), AT[1] + q * Math.sin(a) * 0.82, 1]; });
      P.fill(cone(26, 96, 40, 1), { col: [0.08, 0.8, 0.85], add: 0.75, soft: 30, a1: 0.85, wob: 0 });
      P.fill(cone(17, 58, 26, 2), { col: [0.3, 1.7, 1.6], wob: 0 });
      P.fill(cone(9, 30, 12, 3), { col: [2.8, 3, 3], wob: 0 });
      for (const m of [-1, 1]) P.line(Array.from({ length: 24 }, (_, i) => along((L * i) / 23, m * (20 + 66 * (i / 23)) * w * Math.sin(i * 0.8 - t * 46 + m))), [2, 8 * w, 2], "#dcfff8", { wob: 0 });
      for (let k = 0; k < 3; k++) { const u = ((t - HIT) * 3.4 + k / 3) % 1, c = along(u * L * 0.86), R = (44 + 90 * u) * w, o = Array.from({ length: 28 }, (_, i) => { const a = (i / 27) * 6.2832; return [c[0] + n[0] * R * Math.cos(a) + d[0] * R * 0.3 * Math.sin(a), c[1] + n[1] * R * Math.cos(a) + d[1] * R * 0.3 * Math.sin(a)]; }); P.line(o, [8 * w, 8 * w], TEAL, { a1: 1 - 0.7 * u, wob: 0 }); }
      P.fill(star(150, 0), { col: [0.3, 1.6, 1.55], wob: 0 });
      P.fill(star(92, 2.1), { col: [2.8, 3, 3], wob: 0 });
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

  if (popped) {
    const stop = t < FALL, fade = smooth(FALL, 2.0, t);
    F.cels((P) => rain(P, t, 130, stop ? 0.95 : 0.7 - 0.25 * fade, { hold: stop ? POP : undefined }), cam);
    F.cels((P) => drops(P, t, true), { x: mix(640, 570, drift), y: mix(360, 340, drift), zoom: 1 + 0.2 * drift });
  } else F.cels((P) => rain(P, t, 100, 0.42), cam);
  const flash = popped ? 0.26 * Math.exp(-(t - POP) * 14) : 0;
  return { ...LOOK, sat: 1.14, bloom: popped ? 0.55 : 0.5 + 0.35 * charge, knee: 0.95, vig: 0.45 + (popped ? 0 : 0.25 * charge), fringe: 0.0022 + 0.012 * kick, flash, flashC: [0.85, 1, 0.98] };
}
