// 5, close on the pillar, pulling back: behind it goes one, out come two; the night turns red and the ring closes VIOLATION.
import { LOOK, rain, RED } from "./enforcer-seal-kit.js";
import { SCREEN, toy } from "./enforcer-seal-enemy.js";
import { oval, TEAL, verdict } from "./enforcer-seal.js";
import { bead, brackets, place, profile, tint } from "./enforcer-seal-shot4.js";
import { hash } from "./seal-head.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix, mixc } from "../painter.js";

const SPLIT = 0.5, SLAM = 1.35;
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

export function shot5(F, t) {
  const back = smooth(0.86, 1.24, t), jerk = t < SPLIT ? 0 : Math.exp(-(t - SPLIT) * 9), slam = t < SLAM ? 0 : Math.exp(-(t - SLAM) * 8);
  const cam = {
    x: mix(616, 650, back), y: mix(318 - 6 * t, 342, back),
    zoom: mix(1.86 + 0.34 * smooth(0, SPLIT, t) - 0.2 * outCubic(ramp(SPLIT, SPLIT + 0.2, t)), 1.02 + 0.05 * smooth(1.2, 2.1, t), back),
    roll: mix(-0.04 - 0.05 * outCubic(ramp(SPLIT, SPLIT + 0.12, t)), 0.022, back),
  };
  const out = outBack(ramp(SPLIT, SPLIT + 0.3, t)), red = smooth(SPLIT, 1.1, t);
  const toys = t < SPLIT ? [[mix(380, 652, smooth(0, 0.4, t)), 1]] : [[mix(652, 430, out), 1], [mix(652, 874, out), -1]];
  const rip = 90 * jerk + 70 * slam + (t > SPLIT ? 7 : 0), f = Math.floor(t * 12);
  const warp = (x, y) => { const b = Math.floor((y + 9 * f) / 34); return [x + (hash(b * 7 + f) > 0.66 ? (hash(b + f * 3) - 0.5) * rip : 0), y, 1]; };
  place(F, t, { cam, red, toys, split: smooth(SPLIT, 0.95, t), tear: 0.25 * ramp(0.3, SPLIT, t) + 0.75 * smooth(SPLIT, 0.9, t), warp, extra: (P) => {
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
    const open = 1 - outCubic(ramp(1.0, 1.24, t)), R = 1 + 0.42 * open + 0.05 * slam;
    if (slam > 0.04) { const o = oval(652, 326, 430 * R, 268 * R, 48); P.line([...o, o[0]], [60 * slam, 60 * slam], RED, { add: 1, soft: 34, a1: 0.8 * slam, wob: 0 }); }
    verdict(P, { x: 652, y: 326, rx: 430 * R, ry: 268 * R, word: "VIOLATION", h: 46 + 8 * slam, w: 12 + 6 * slam, t, col: RED, ink: "#ffe4e0", k: ramp(1.0, 1.3, t) });
  } });
  F.cels((P) => rain(P, t, 90, 0.36, { seed: 5 }), cam);
  if (back > 0) F.cels((P) => profile(P, t, { x: mix(1560, 1152, back), y: 410, s: 1.12, rim: mixc("#ff6a70", "#ffd0c8", slam), a: -0.03 - 0.03 * slam }));
  F.cels((P) => splitting(P, t, red), { zoom: 1 + 0.04 * back });
  F.cels((P) => rain(P, t, 20, 0.45, { seed: 8 }));
  const hit = Math.max(jerk, slam);
  return { ...LOOK, bloom: 0.52 + 0.2 * hit, fringe: 0.0022 + 0.012 * hit, zoomBlur: 0.07 * Math.max(0, jerk - 0.25) + 0.04 * Math.max(0, slam - 0.3), zoomAt: [0.48, 0.55], flash: 0.2 * Math.exp(-Math.abs(t - SPLIT - 0.02) * 26), flashC: [1, 0.82, 0.8] };
}
