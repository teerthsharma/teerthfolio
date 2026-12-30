// 5, close on the pillar: behind it goes one, out come two; cut behind the penguin, the gun coming; cut to two, the night red, VIOLATION.
import { city, LOOK, rain, redKey, RED } from "./enforcer-seal-kit.js";
import { SCREEN, toy } from "./enforcer-seal-enemy.js";
import { bust, oval, TEAL, verdict } from "./enforcer-seal.js";
import { INK } from "./instinct-seal.js";
import { bead, brackets, place, profile, tint } from "./enforcer-seal-shot4.js";
import { hash } from "./seal-head.js";
import { inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

const SPLIT = 0.35, SLAM = 1.35, BEHIND = 0.6, KEY = 1;
export const HITS = [[SPLIT, 16, 0.12], [SLAM, 24]];

// drops in front of the lens that fall as one and go on as two
function splitting(P, t, red) {
  const col = mixc("#8ff6e6", "#ff6a72", red);
  for (const [i, [x, y0, r, v]] of [[118, 120, 27, 190], [262, 10, 17, 260], [1042, 40, 23, 230], [1196, 210, 30, 150], [436, -60, 11, 330], [890, -30, 13, 300], [70, 320, 14, 210]].entries()) {
    const at = SPLIT + 0.045 * i, y = y0 + v * t, u = outCubic(ramp(at, at + 0.45, t));
    if (t < at) { const neck = ramp(at - 0.16, at, t); bead(P, x, y, r * (1 + 0.12 * neck), col, 0.8, 0.5 - 0.5 * neck); continue; }
    const d = r * (0.8 + 1.9 * u);
    if (u < 0.45) P.line([[x - d, y], [x, y + 2], [x + d, y]], [r * 1.1, r * 0.7 * (1 - u / 0.45), r * 1.1], col, { a1: 0.65, wob: 0 });
    for (const m of [-1, 1]) bead(P, x + m * d, y + m * 8 * u, r * 0.78, col, 0.85);
  }
}

// the gun head on, coming at the lens: R its half height. Plates apart, a cold core, the two linked rings on top, the flipper under it
function oncoming(P, x, y, R, t) {
  const at = (u, v, k) => [x + R * u, y + R * v, ...(k ? [k] : [])], q = (l) => l.map(([u, v, k]) => at(u, v, k)), w = Math.max(0.8, R * 0.028);
  const f = (l, o) => P.fill(q(l), { ink: INK, inkW: w, ...o });
  f([[-0.5, 0.62], [0.5, 0.62], [0.78, 1.05], [1.3, 2.6], [-0.4, 2.6], [-0.62, 1.1]], { col: "#1d2535", col2: "#05070e", grad: [...at(-0.4, 0.7), ...at(0.6, 1.6)], hard: 0.55 });
  f([[-0.66, 0.66], [-0.3, 0.5], [0.36, 0.52], [0.7, 0.72], [0.6, 1.02], [0.1, 1.12], [-0.5, 1.04]], { col: "#c3c7ce", col2: "#41465c", grad: [...at(-0.4, 0.5), ...at(0.3, 1.1)], hard: 0.5 });
  for (const u of [-0.24, 0.06, 0.34]) P.line(q([[u, 0.56], [u - 0.03, 0.86]]), [w * 1.4, 0], INK);
  for (const m of [-1, 1]) {
    f([[m * 0.66, -0.8, 1], [m * 0.96, -0.62, 1], [m * 1.02, 0.4, 1], [m * 0.72, 0.62, 1], [m * 0.56, 0.3], [m * 0.56, -0.5]], { col: m < 0 ? "#56667c" : "#2b3447", col2: "#090c13", grad: [...at(m * 0.6, -0.6), ...at(m, 0.5)], hard: 0.6 });
    P.line(q([[m * 0.66, -0.56], [m * 0.66, 0.34]]), [w * 1.8, w * 1.8], TEAL);
  }
  P.fill(oval(x, y, R * 0.66, R * 0.66, 40), { col: "#414e64", col2: "#0b0f18", grad: [...at(-0.3, -0.6), ...at(0.3, 0.6)], hard: 0.6, ink: INK, inkW: w * 1.4 });
  P.fill(oval(x, y, R * 0.47, R * 0.47, 40), { col: "#062a2e", col2: "#010408", grad: [...at(0, 0), ...at(0, 0.47)], hard: 0.1, ink: "#8ea6c2", inkW: w * 1.6 });
  for (let k = 0; k < 8; k++) { const a = k * 0.785 - t * 3; P.line([at(0.56 * Math.cos(a), 0.56 * Math.sin(a)), at(0.56 * Math.cos(a + 0.34), 0.56 * Math.sin(a + 0.34))], [w * 1.3, w * 1.3], TEAL, { wob: 0 }); }
  P.fill(oval(x, y, R * 0.62), { col: [0.15, 1.1, 1], add: 1, soft: R * 0.4, a1: 0.7, wob: 0 });
  P.fill(oval(x, y, R * 0.24), { col: [1.4, 2.6, 2.4], soft: R * 0.08, wob: 0 });
  for (const u of [-0.17, 0.17]) { const o = oval(...at(u, -0.9), R * 0.25, R * 0.25, 28); o.push(o[0]); P.line(o, [w * 4, w * 4], INK, { wob: 0 }); P.line(o, [w * 2, w * 2], "#e9c878", { wob: 0 }); }
  P.line(q([[-0.62, -0.3], [-0.4, -0.52], [-0.14, -0.62]]), [0, w * 2, 0], "#e6fffa", { wob: 0 });
}

// from behind the toy, inside its world: its dark back and key large at the left, he small in the rain past the glass. u: 0..1
function behind(F, t, u) {
  const push = { zoom: 1.02 + 0.05 * u, x: 640 - 14 * u };
  city(F, t, { cam: { zoom: 1.3, x: 700 }, win: [1120, 130] });
  F.cels((P) => {
    P.fill(oval(770, 300, 300, 260), { col: [0.05, 0.34, 0.34], add: 1, soft: 200, a1: 0.7, wob: 0 });
    P.fill([[-80, 566, 1], [1360, 558, 1], [1360, 800, 1], [-80, 800, 1]], { col: "#092630", col2: "#010408", grad: [640, 560, 640, 660], hard: 0.1, soft: 9 });
    // his coat on down to the street behind the bust, so no edge crosses his chest; lost in the dark at the foot
    P.fill([[600, 412], [940, 412], [950, 500], [964, 580], [874, 590], [770, 578], [668, 592], [578, 582], [590, 500]], { col: "#0a0e18", col2: "#02040a", grad: [770, 440, 770, 576], hard: 0.1, tex: 0.2 });
    P.with((x, y) => [770 + (x - 640) * 0.36, 232 + (y - 210) * 0.36, 0.36], () => bust(P, { t, prop: false, sight: null, open: 0.9 }));
    P.fill([[604, 430], [700, 438], [842, 436], [936, 428], [944, 466], [770, 474], [596, 468]], { col: "#080b14", soft: 14, wob: 0 });
    P.line([[776, 422], [768, 500], [774, 580]], [7, 4, 0], "#1d2a44", { soft: 2, wob: 0 });
    for (const [a, b, c] of [[600, 590, 578], [940, 950, 964]]) P.line([[a, 424], [b, 500], [c, 578]], [3, 4, 0], TEAL, { a1: 0.75, wob: 0 });
    for (const q of [[[716, 470], [700, 520], [706, 574]], [[668, 440], [650, 520], [656, 586]], [[876, 450], [894, 520], [886, 580]]]) P.line(q, [0, 7, 0], "#01040a", { wob: 0 });
    for (let i = 0; i < 9; i++) { const x = 600 + 42 * i + 10 * Math.sin(t * 5 + i); P.line([[x, 590], [x + 3, 610 + 50 * hash(i)]], [i % 3 ? 16 : 5, 0], i % 3 ? "#182236" : TEAL, { a1: i % 3 ? 0.8 : 0.35, soft: 3, wob: 0 }); }
    for (let i = 0; i < 6; i++) { const y = 592 + i * 11; P.line([[600, y], [940, y]], [0, 4, 0], "#010408", { a1: 0.9, wob: 0 }); }
    rain(P, t, 110, 0.5, { seed: 17 });
  }, push);
  F.cels((P) => oncoming(P, mix(806, 790, u), mix(352, 372, u), mix(5, 214, inCubic(u)), t), push);
  F.cels((P) => {
    // the glass of its screen
    for (const [x, w, a] of [[470, 46, 0.09], [545, 12, 0.14], [1090, 70, 0.08]]) P.fill([[x, -20, 1], [x + w, -20, 1], [x + w - 260, 740, 1], [x - 260, 740, 1]], { col: "#bff6f0", add: 1, a1: a, soft: 4, wob: 0 });
    for (let y = 40; y < 700; y += 11) P.line([[-20, y], [1300, y - 8]], [2, 2], "#02060a", { a1: 0.2, wob: 0 });
    for (const q of [[[-60, -40], [1340, -60], [1340, 66], [-60, 92]], [[-60, 660], [1340, 636], [1340, 780], [-60, 780]], [[1236, -40], [1340, -40], [1340, 780], [1216, 780]]]) P.fill(q.map(([x, y]) => [x, y, 1]), { col: "#111b24", col2: "#04070b", grad: [q[0][0], q[0][1], q[2][0], q[2][1]], hard: 0.4, ink: INK, inkW: 5 });
    P.line([[-60, 94], [1232, 68], [1214, 637], [-60, 662]].map(([x, y]) => [x, y, 1]), Array(4).fill(6), TEAL, { wob: 0 });
    // the toy's back: head, round shoulders, one stiff wing, and the key that wound it
    const sway = 5 * Math.sin(t * 9), at = (l) => l.map(([x, y, k]) => [x + 86 + sway * Math.max(0, (600 - y) / 500), y, ...(k ? [k] : [])]);
    const dark = { col: "#1f2a3d", col2: "#04060c", hard: 0.5, tex: 0.3, ink: INK, inkW: 8 };
    P.fill(at([[-200, 800], [-190, 420], [-80, 262], [2, 214], [-6, 142], [46, 86], [138, 72], [226, 100], [272, 168], [266, 232], [352, 318], [410, 446], [426, 600], [396, 800]]), { ...dark, grad: [260, 160, 60, 520] });
    P.fill(at([[264, 150], [332, 168, 1], [268, 200]]), { col: "#e0902c", col2: "#5a2a08", grad: [264, 150, 300, 200], hard: 0.6, ink: INK, inkW: 5 });
    P.fill(at([[322, 356], [404, 430], [492, 610], [470, 640, 1], [412, 574], [360, 476]]), { ...dark, grad: [340, 370, 470, 620] });
    P.line(at([[48, 88], [140, 74], [226, 102], [271, 168], [266, 232], [350, 318], [408, 446], [424, 600], [398, 760]]), [0, 10, 11, 8, 8, 12, 12, 9, 0], "#8ff6e6", { wob: 0 });
    P.line(at([[404, 436], [488, 606]]), [4, 7], "#8ff6e6", { wob: 0 });
    for (const q of [[[60, 250], [130, 300], [210, 296]], [[120, 330], [128, 520], [110, 700]]]) P.line(at(q), [0, 7, 0], "#02040a");
    const brass = { col: "#ffd06a", col2: "#6a4210", grad: [20, 300, 200, 600], hard: 0.55, ink: INK, inkW: 7 };
    P.fill(at([[92, 408], [236, 420], [236, 466], [92, 462]]), brass);
    P.fill(at([[96, 434], [70, 350], [-8, 316], [-70, 360], [-58, 424], [10, 438], [-58, 454], [-68, 520], [-4, 560], [74, 524], [96, 442]]), brass);
    for (const [x, y] of [[0, 376], [4, 500]]) P.fill(at(oval(x, y, 30, 30)), { col: "#140c10", ink: INK, inkW: 5 });
    P.line(at([[-62, 362], [-10, 320], [64, 348], [92, 424]]), [0, 7, 6, 0], "#fff0c0", { wob: 0 });
    P.fill(at(oval(236, 443, 20, 34)), brass);
  });
  return { ...LOOK, bloom: 0.55 };
}

export function shot5(F, t) {
  if (t >= BEHIND && t < KEY) return behind(F, t, ramp(BEHIND, KEY - 0.02, t));
  const back = t < KEY ? 0 : 0.55 + 0.45 * outCubic(ramp(KEY, KEY + 0.26, t)), jerk = t < SPLIT ? 0 : Math.exp(-(t - SPLIT) * 9), slam = t < SLAM ? 0 : Math.exp(-(t - SLAM) * 8);
  const cam = {
    x: mix(616, 650, back), y: mix(318 - 6 * t, 342, back),
    zoom: mix(1.86 + 0.34 * smooth(0, SPLIT, t) - 0.2 * outCubic(ramp(SPLIT, SPLIT + 0.2, t)), 1.02 + 0.05 * smooth(1.2, 2.1, t), back),
    roll: mix(-0.04 - 0.05 * outCubic(ramp(SPLIT, SPLIT + 0.12, t)), 0.022, back),
  };
  // the key light turns on the cut: from there the coat, the eye, the rain and the street are red
  const out = outBack(ramp(SPLIT, SPLIT + 0.22, t)), red = t < KEY ? 0.3 * smooth(SPLIT, BEHIND, t) : 1;
  const toys = t < SPLIT ? [[mix(380, 652, smooth(0, 0.3, t)), 1]] : [[mix(652, 430, out), 1], [mix(652, 874, out), -1]];
  const rip = 90 * jerk + 70 * slam + (t > SPLIT ? 7 : 0), f = Math.floor(t * 12);
  const warp = (x, y) => { const b = Math.floor((y + 9 * f) / 34); return [x + (hash(b * 7 + f) > 0.66 ? (hash(b + f * 3) - 0.5) * rip : 0), y, 1]; };
  place(F, t, { calm: t >= KEY, cam, red, toys, split: smooth(SPLIT, 0.95, t), tear: 0.25 * ramp(0.3, SPLIT, t) + 0.75 * smooth(SPLIT, 0.9, t), warp, extra: (P) => {
    const clip = SCREEN, lit = mixc("#bffff2", RED, red);
    if (t < SPLIT) brackets(P, toys[0][0], TEAL, { guess: t > 0.3 });
    else {
      const smear = 1 - ramp(SPLIT + 0.12, SPLIT + 0.34, t);
      if (smear > 0) for (const [x, m] of toys) for (let k = 3; k > 0; k--)
        toy(tint(P, (o) => ({ ...o, col: k % 2 ? [0.72, 0.03, 0.12] : [0.08, 0.55, 0.62], col2: undefined, inkA: 0, tex: 0, add: 0.1, a1: (o.a1 ?? 1) * smear * (0.22 - 0.05 * k) })), mix(x, 652, k * 0.3), 564, 1.02 + 0.03 * k, m, clip);
      for (const [x] of toys) brackets(P, x, RED, { w: mix(162, 140, out), grow: 34 * slam, a: ramp(SPLIT + 0.08, SPLIT + 0.2, t) });
    }
    const crack = ramp(SPLIT - 0.2, SPLIT, t);
    if (crack > 0) {
      const q = Array.from({ length: 12 }, (_, i) => [652 + (i % 2 ? 1 : -1) * (6 + 22 * hash(i + 2)) * (0.4 + jerk), 40 + i * 47 * crack, 1]);
      P.line(q, [0, 36, 36, 0], RED, { clip, add: 1, soft: 20, a1: 0.7 * crack, wob: 0 });
      P.line(q, [0, 11, 9, 0], lit, { clip, wob: 0 });
      P.line(q, [0, 4, 3, 0], [2.6, 2.2, 2.1], { clip, wob: 0 });
    }
    const w = ramp(SPLIT, SPLIT + 0.34, t);
    if (w > 0 && w < 1) { const r = 80 + 560 * outCubic(w), o = oval(652, 340, r, r * 0.66, 40); P.line([...o, o[0]], [16 * (1 - w), 16 * (1 - w)], [2.4, 1.3, 1.2], { clip, wob: 0 }); }
  }, sign: (P) => {
    const open = 1 - outCubic(ramp(1.0, 1.24, t)), R = 1 + 0.42 * open + 0.05 * slam;
    if (slam > 0.04) { const o = oval(652, 326, 430 * R, 268 * R, 48); P.line([...o, o[0]], [60 * slam, 60 * slam], RED, { add: 1, soft: 34, a1: 0.8 * slam, wob: 0 }); }
    verdict(P, { x: 652, y: 326, rx: 430 * R, ry: 268 * R, word: "VIOLATION", h: 46 + 8 * slam, w: 12 + 6 * slam, t, col: RED, ink: "#ffe4e0", k: ramp(1.0, 1.3, t) });
  } });
  F.cels((P) => rain(redKey(P, red), t, 90, 0.36, { seed: 5 }), cam);
  if (back > 0) F.cels((P) => profile(redKey(P, red), t, { x: mix(1560, 1152, back), y: 410, s: 1.12, rim: mixc("#ff6a70", "#ffd0c8", slam), a: -0.03 - 0.03 * slam }));
  if (t < KEY) F.cels((P) => splitting(P, t, red), { zoom: 1 });
  F.cels((P) => rain(redKey(P, red), t, 20, 0.45, { seed: 8 }));
  if (back > 0) F.cels((P) => P.fill([[-200, 566, 1], [620, 558], [820, 580], [900, 800, 1], [-200, 800, 1]], { col: "#1c0309", soft: 26, wob: 0 }));
  const hit = Math.max(jerk, slam);
  return { ...LOOK, bloom: 0.52 + 0.2 * hit, fringe: 0.0022 + 0.012 * jerk + 0.002 * slam, zoomBlur: 0.07 * Math.max(0, jerk - 0.25), zoomAt: [0.48, 0.55], flash: 0.2 * Math.exp(-Math.abs(t - SPLIT - 0.02) * 26), flashC: [1, 0.82, 0.8] };
}
