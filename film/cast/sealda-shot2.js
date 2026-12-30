// Shot 2, 2 to 4 s: a black shape against cold stars, breathing; a hilt comes up, stutters, and the red blade draws him grille first.
// At 3.35 s the low bust with frost jets. relit and below are how this artist's shots light and measure him.
import { mix, rgb, scale } from "../painter.js";
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { vader } from "./sealda-enemy.js";
import { beam, dust, hall, hash, lamp, LOOK, oval, RED } from "./sealda-kit.js";

export function relit(P, { col = (c) => c, rim = (c) => c, part = () => null }) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, { ...f, ...(f.col && { col: col(f.col) }), ...(f.col2 && { col2: col(f.col2) }), ...(f.rim && { rim: rim(f.rim) }), ...part(f) });
  D.line = (q, w, c, f = {}) => P.line(q, w, c === "#ff3a2e" ? rim(c) : col(c), f);
  return D;
}
// the enemy's own view from below, so that light laid on him lands on him
export const below = (x, y) => { const k = 0.8 + 0.34 * Math.max(0, Math.min(1, y / 720)); return [640 + (x - 640) * k, y < 360 ? y + 12 * (1 - y / 360) : y]; };

const puff = (P, x, y, r, col, a) => P.fill(oval(x, y, r, r * 0.7, 14), { col, a1: a, soft: r * 0.65, wob: 30 });
// the black flipper that brings the hilt up into the lens; press 0..1 is the thumb on the stud
function hand(P, x, y, press, on) {
  const lit = on ? "#ff5a44" : "#4f86c8";
  const arm = [[x + 30, y + 90], [x + 112, y + 134], [x + 250, y + 290], [x + 420, y + 390], [x + 140, y + 450], [x + 40, y + 310], [x - 34, y + 180]];
  P.fill(arm, { col: "#1c1828", col2: "#04030a", grad: [x + 20, y + 60, x + 220, y + 250], hard: 0.55, tex: 0.3, ink: INK, inkW: 9, rim: lit, rimW: 22, rimDir: [-0.5, -0.8] });
  const c = Math.cos(-1.33), n = Math.sin(-1.33), q = (u, v = 0) => [x + c * u - n * v, y + n * u + c * v];
  P.line([q(-330), q(0)], [112, 104], INK); P.line([q(-326), q(-6)], [90, 84], "#2a2735");
  P.line([q(-320, -24), q(-10, -22)], [0, 14, 12, 0], on ? "#ff8a74" : "#7aa8e0", { a1: 0.8 });
  for (let i = 0; i < 6; i++) P.line([q(-240 + 34 * i, -46), q(-226 + 34 * i, 46)], [13, 13], "#6a6478");
  P.line([q(-16, -62), q(-16, 62)], [34, 34], INK); P.line([q(-16, -54), q(-16, 54)], [20, 20], "#8a8496");
  for (let i = 0; i < 3; i++) {
    const v = 128 + 54 * i, a = [x - 0.24 * v - 52, y + 0.97 * v + 4];
    P.line([[x + 82, y + v + 34], [x + 10, y + v + 4], a], [58, 50, 34], INK);
    P.line([[x + 82, y + v + 34], [x + 10, y + v + 4], a], [44, 36, 22], "#1a1624");
    P.line([[x + 66, y + v + 14], [x + 10, y + v - 10], [a[0] + 4, a[1] - 10]], [0, 9, 0], lit);
  }
  const tip = [x + mix(36, 12, press), y + mix(56, 96, press)];
  P.line([[x + 96, y + 156], [x + 74, y + 80], tip], [62, 44, 30], INK); P.line([[x + 96, y + 156], [x + 74, y + 80], tip], [46, 32, 18], "#24202f");
  P.line([[x + 84, y + 134], [x + 68, y + 72], [tip[0] + 4, tip[1] - 8]], [0, 8, 0], lit);
}

function face(F, t) {
  const on = t >= 0.7, lit = ramp(0.7, 0.9, t), k = smooth(0, 0.7, t), snap = outCubic(ramp(0.7, 0.86, t));
  const cam = { x: mix(690, 712, k) + 6 * lit, y: mix(232, 254, k), zoom: on ? mix(2.22, 2.42, smooth(0.7, 1.35, t)) : mix(1.62, 2.16, k) - 0.08 * smooth(0.56, 0.69, t), roll: 0.05 };
  hall(F, 2 + t, { foe: lit, hor: 640, R: 360, win: [640, 200], cam });
  const dim = (c) => scale(c, 0.3), cold = () => "#5f9ade";
  F.cels((P) => {
    vader(on ? P : relit(P, { col: dim, rim: cold }), { t, saber: false, fog: false, halo: 0.8 * lit, breath: on ? 1 : 0 });
    // his breath in the dark: one long cold cloud out of each vent
    if (!on) for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const u = (i / 12 + t * 1.5) % 1; puff(P, 640 + s * (172 + 190 * u), 300 + 66 * u * u + 14 * (hash(i + s) - 0.5), 9 + 40 * u, "#86b4ea", 0.6 * (1 - u) * smooth(0, 0.3, t)); }
    for (const s of [-1, 1]) { const x = 640 + s * 80; P.line([[x - 30, 192], [x - 8, 172], [x + 22, 176]], [0, 3.4, 0], on ? [1.5, 0.25, 0.2] : [0.55, 0.9, 1.6], { add: 0.5, wob: 0 }); }
    const out = ramp(0.98, 1.35, t);
    if (out > 0) for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const u = (i / 14) * outCubic(out); puff(P, 640 + s * (170 + 170 * u), 300 + 80 * u * u + 20 * (hash(i + s) - 0.5), 12 + 54 * u, s > 0 ? "#ffb4a8" : "#c8a8c0", 0.95 * (1 - 0.7 * u) * (1 - 0.3 * out)); }
    dust(P, t, on ? [0.9, 0.25, 0.2] : [0.35, 0.55, 1.1], 40);
    if (on) P.fill(oval(822, 290, 74, 170), { col: [0.55, 0.02, 0.02], add: 1, soft: 90, a1: snap, wob: 0 });
  }, cam);
  if (on) lamp(F, t, [648, 300], mix(120, 340, smooth(0.74, 1.3, t)), 170, 0.95, [0.004, 0.001, 0.006], cam);
  // the hilt, in screen space, between him and the lens
  const up = outBack(ramp(0.16, 0.48, t)), x = mix(1110, 1020, up) + 5 * snap, y = mix(800, 440, up) + 22 * Math.sin(Math.PI * ramp(0.7, 0.95, t)), dir = [Math.cos(-1.33), Math.sin(-1.33)];
  if (t < 0.16) return;
  F.cels((P) => {
    const e = [x + 2, y - 4], at = (r) => [e[0] + dir[0] * r, e[1] + dir[1] * r];
    if (on) {
      const L = mix(60, 760, snap);
      P.line([at(0), at(L)], [280, 300], [0.5, 0.01, 0.01], { add: 1, soft: 140, a1: 0.6, wob: 0 });
      beam(P, at(0), at(L), RED, 40 + 46 * (1 - ramp(0.72, 0.9, t)));
      if (snap < 1) for (const s of [-1, 1]) P.line([at(0), [at(L)[0] + s * 130 * (1 - snap), at(L)[1] + 60]], [60, 0], [2.6, 0.2, 0.1], { add: 0.8, soft: 22, a1: 1 - snap, wob: 0 });
    }
    hand(P, x, y, smooth(0.54, 0.62, t), on);
    // two false starts: a stub of light that dies, sparks off the emitter
    const cough = t >= 0.62 && t < 0.7 ? (t < 0.66 ? 130 : 46) : 0;
    if (cough) { beam(P, at(0), at(cough), RED, 26); for (let i = 0; i < 18; i++) { const a = -1.33 + 2.6 * (hash(i + cough) - 0.5), r = 30 + 190 * hash(i + cough + 7); P.line([at(12), [e[0] + Math.cos(a) * r, e[1] + Math.sin(a) * r]], [0, 5, 0], [3, 1.2, 0.5], { wob: 0 }); } }
    if (t > 0.56) P.fill(oval(...at(8), 80, 80), { col: [1.3, 0.12, 0.06], add: 1, soft: 66, a1: smooth(0.56, 0.68, t), wob: 0 });
    const a = t - 0.7, R = 50 + 1900 * a;
    if (on && a < 0.17) for (let i = 0; i < 16; i++) { const g = i * 0.3927 + 0.3 * hash(i), r = R * (0.8 + 0.6 * hash(i + 3)); P.line([[e[0] + Math.cos(g) * r, e[1] + Math.sin(g) * r], [e[0] + Math.cos(g) * (r + 70 + 130 * hash(i + 5)), e[1] + Math.sin(g) * (r + 70 + 130 * hash(i + 5))]], [0, 13 * (1 - a / 0.17), 0], i % 2 ? [3, 2.2, 1.8] : [2.4, 0.25, 0.15], { wob: 0 }); }
  });
}

function bust(F, t) {
  const a = t - 1.35, push = smooth(1.35, 2.0, t), cam = { x: mix(704, 676, push), y: mix(318, 292, push), zoom: mix(1.24, 1.44, outCubic(a / 0.65)), roll: -0.08 };
  hall(F, 2 + t, { foe: 1, hor: 600, R: 360, win: [640, 200], cam });
  const k = 1 + 0.12 * Math.sin(t * 31), jet = outCubic(a / 0.34);
  F.cels((P) => {
    // the blade's light standing in the air and lying on the floor
    P.line([[916, 452], [995, 45]], [300, 260], [0.36, 0.01, 0.015], { add: 1, soft: 150, a1: 0.7 * k, wob: 0 });
    for (let i = 0; i < 5; i++) P.line([[860 - 8 * i, 632 + 22 * i], [1010 + 26 * i, 632 + 24 * i]], [0, 9 - i, 0], [1.6, 0.08, 0.05], { add: 1, soft: 5, a1: 0.7 - 0.12 * i, wob: 6 });
    vader(P, { t, saber: 1, breath: 0.5, halo: 1.1 });
    for (const [s, hot] of [[-1, "#b8d4f4"], [1, "#ffb4a8"]]) for (let i = 0; i < 26; i++) {
      const u = ((i / 26 + a * 2.1) % 1) * jet, x = 640 + s * (166 + 370 * u), y = 298 + 210 * u * u + 40 * (hash(i + s * 3) - 0.5) * (0.3 + u * 2);
      puff(P, x, y, 7 + 76 * u, hot, 0.85 * (1 - u) ** 1.3);
      if (i % 4 === 0) P.fill(oval(x + s * 30, y - 20 * u, 2 + 3 * u), { col: [1.4, 1.7, 2.2], a1: 1 - u, wob: 0 });
    }
    dust(P, t, [1.1, 0.3, 0.22], 34, 9);
    // near the lens: the foot of a column and a cable, sliding past as the camera closes
    const sl = 90 * inCubic(a / 0.65) + 30 * a;
    P.fill([[150 - sl, -40, 1], [318 - sl, -40, 1], [296 - sl, 250], [336 - sl, 290, 1], [316 - sl, 760, 1], [110 - sl, 760, 1]], { col: "#0a0710", col2: "#020105", grad: [320 - sl, 300, 160 - sl, 300], hard: 0.5, ink: INK, inkW: 8, rim: "#c61a18", rimW: 16, rimDir: [1, -0.1] });
    for (let i = 0; i < 4; i++) P.line([[180 - sl, 90 + 150 * i], [306 - sl, 98 + 150 * i]], [7, 7], "#4a0b10");
    P.line([[1050 + sl, -30], [1120 + sl, 240], [1085 + sl, 470], [1180 + sl, 760]], [30, 36, 30, 40], "#050308");
  }, cam);
}

export function shot2(F, t) {
  if (t < 1.35) face(F, t); else bust(F, t);
  const bang = Math.max(0, 1 - Math.abs(t - 0.73) * 13);
  return { ...LOOK, bloom: 0.65 + 0.2 * bang, vig: 0.52, flash: 0.13 * bang, flashC: rgb("#ff8a70"), zoomBlur: 0.035 * Math.max(0, 1 - Math.abs(t - 0.76) * 9) + 0.05 * Math.max(0, 1 - Math.abs(t - 1.38) * 14), zoomAt: [0.6, 0.5], fringe: 0.003 + 0.008 * bang, fade: 1 - smooth(0, 0.14, t) };
}
