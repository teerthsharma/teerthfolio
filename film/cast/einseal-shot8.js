// Shot 8: his hair breaks into chalk stars from the tips inward, the light folds down into the circle, and the pup is left there.
import { hush, oval } from "./hero-kit.js";
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { BASE, BUST, SIZE, eyes, pillar, silhouette, star } from "./einseal-shot1.js";
import { hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const T0 = 0.6, TOP = 0.08, END = 0.5; // where he leaves the slate; when the hair starts and ends breaking
const [PX, PY] = K.PUP;

function fall(P, t, k) {
  // three depths of falling stars, the far ones small and slow, a few huge and soft at the lens
  for (let i = 0; i < 80; i++) {
    const near = i < 6, mid = i < 30, v = near ? 700 : mid ? 320 : 150, x = 1280 * hash(i + 3) + 30 * Math.sin(t * 3 + i), y = ((720 * hash(i + 7) + t * v * (0.7 + 0.6 * hash(i))) % 760) - 20;
    const r = near ? 9 + 5 * hash(i + 11) : mid ? 2 + 3 * hash(i + 11) ** 2 : 1.1 + hash(i + 11);
    if (near) { if (Math.abs(x - 640) > 330) P.fill(oval(x, y, r, r * 2.4, 10), { col: "#ffe6b0", a1: 0.3 * k, soft: r, add: 0.6, wob: 0 }); continue; }
    P.line([[x, y - v * 0.09], [x, y]], [0, r * 0.8], "#cdbfff", { a1: 0.45 * k, add: 0.5, wob: 0 });
    star(P, x, y, r, k * (mid ? 1 : 0.65));
  }
}
function portrait(F, t) {
  const settle = Math.exp(-t * 6), lean = smooth(0.05, 0.5, t), draw = inCubic(ramp(0.3, 0.6, t));
  const cam = { x: 650, y: mix(268, 248, outCubic(t / T0)) - 10 * draw, zoom: mix(1.22, 1.08, outCubic(t / T0)) + 0.1 * draw };
  const o = { t: twos(t), blow: [44 * settle * Math.cos(twos(t) * 22), -34 * settle], grow: 1 + 0.08 * settle * Math.sin(twos(t) * 30), hand: false, lid: 0.62 * lean, pitch: 0.02 + 0.06 * lean, roll: -0.045 - 0.04 * lean };
  K.slate(F, t, cam, { ring: [646, 222, mix(332, 300, draw), 0.8 + 0.6 * draw], stars: mix(0.35, 0.8, lean) });
  F.cels((P) => pose(P, o), cam);
  F.cels((P) => fall(P, t, 1));
  return { ...K.LOOK, bloom: 0.45 + 0.35 * draw };
}
export function shot8(F, t) {
  if (t < T0) return portrait(F, t);
  const a = t - T0, back = smooth(0.22, 1.02, a), cam = { x: mix(BUST.x, 640, back), y: mix(BUST.y, 360, back), zoom: mix(BUST.zoom, 1, back) };
  const s = inCubic(ramp(0.24, 0.54, a)), pop = a - 0.6, dim = 1 - smooth(0.55, 0.95, a);
  hush(F, t, [PX, PY + 6], [0.14, 0.12, 0.34], 0.85 * dim, cam);
  if (pop < 0) F.cels((P) => {
    P.fill(oval(PX, PY + 26, 140 * (1 - 0.4 * s), 46 * (1 - 0.4 * s), 36), { col: [0.55, 0.36, 0.1], add: 1, soft: 24, a1: 0.55, wob: 0 });
    for (const [r, w] of [[1, 3.6], [1.2, 1.6]]) K.chalk(P, Array.from({ length: 49 }, (_, i) => { const g = (i / 48) * 6.2832 + a * 5 * (2 - r * 2); return [PX + 140 * r * (1 - 0.55 * s) * Math.cos(g), PY + 26 + 46 * r * (1 - 0.55 * s) * Math.sin(g)]; }), w, { u: 1 - 0.3 * s, col: "#ffe2a0", taper: false });
    pillar(P, 1 - s, 1 - 0.8 * s);
  }, cam);
  const grow = mix(1.06, 0.62, ramp(TOP, END, a)), k = SIZE * (1 - 0.9 * s), y = mix(BASE, PY + 24, s), o = { t: twos(t), yaw: 0, roll: -0.045, grow, shut: true };
  if (a < END) silhouette(F, o, y, k, cam);
  if (pop < 0) F.cels((P) => {
    eyes(P, o, y, k, 1 - smooth(0.04, 0.18, a));
    P.fill([[PX - 125, BASE + 2], [PX - 60, BASE - 10], [PX, BASE - 12], [PX + 60, BASE - 10], [PX + 125, BASE + 2], [PX + 134, PY + 24], [PX, PY + 60], [PX - 134, PY + 24]].map(([x, v, c]) => [PX + (x - PX) * (1 - 0.75 * s), PY + 20 + (v - PY - 20) * (1 - 0.6 * s), c]), { col: "#fff0c2", col2: "#ffc963", grad: [PX, BASE - 4, PX, PY + 56], hard: 0.2, soft: 9, a1: 1 - smooth(0.5, 0.6, a), wob: 0 });
    // each star breaks off where the hair has just drawn back to: the far tips first
    for (let i = 0; i < 90; i++) {
      const th = -2.3 + 4.6 * hash(i + 90), reach = 0.3 + 0.76 * hash(i + 91), born = mix(TOP, END, (1.06 - reach) / 0.96), age = a - born;
      if (age < 0) continue;
      const x0 = PX + 150 * reach * Math.sin(th), y0 = BASE - 72 - 100 * reach * Math.cos(th), go = outCubic(age / 0.3), fall = inCubic(ramp(0.08, 0.6 - born, age));
      const x = mix(x0 + 46 * go * Math.sin(th), PX + 60 * (hash(i + 92) - 0.5), fall), v = mix(y0 - 40 * go * Math.cos(th), PY + 30, fall);
      star(P, x, v, (1.1 + 2.6 * hash(i + 93) ** 2) * (1 - 0.3 * fall), smooth(0, 0.03, age), i % 3 ? [1.7, 1.45, 1.0] : [1.5, 1.5, 1.7]);
      if (age < 0.12) P.line([[x0, y0], [x, v]], [0, 1.6, 0], "#fff3c4", { add: 0.7, a1: 1 - age / 0.12, wob: 0 });
    }
  }, cam);
  else {
    F.cels((P) => {
      for (let i = 0; i < 46; i++) {
        const g = hash(i + 31) * 6.2832, R = 70 + 210 * hash(i + 37), x1 = PX + R * Math.cos(g), y1 = PY + 44 + 0.36 * R * Math.sin(g), land = 0.14 + 0.2 * hash(i + 43), u = pop / land, r = 2 + 4 * hash(i + 41) ** 2;
        if (u < 1) { const x = mix(PX, x1, u), y = mix(PY - 20, y1, u) - 90 * (0.4 + hash(i + 44)) * Math.sin(3.14 * u); star(P, x, y, r, 1); continue; }
        const d = pop - land, k = 1 - ramp(0, 0.47 - land, d);
        if (k <= 0) continue;
        if (i % 3 === 0) P.line(oval(x1, y1, 4 + 70 * d, 1.5 + 24 * d, 24), 1.8 * k, "#cfe4ff", { a1: 0.8 * k, add: 0.5, wob: 0 });
        star(P, x1 + 3 * Math.sin(d * 30 + i), y1 + 80 * d, r * (0.45 + 0.4 * k), k, [0.7, 0.95, 1.8]);
      }
      const w = 1 - ramp(0, 0.4, pop);
      if (w > 0) P.line(oval(PX, PY + 20, 30 + 560 * pop, 11 + 200 * pop, 48), 7 * w, "#ffe6ae", { a1: w, add: 0.7, wob: 0 });
    }, cam);
  }
  const q = 1 - smooth(0.68, 1.08, a);
  return { flash: pop >= 0 ? 0.2 * Math.exp(-pop * 11) * q : 0, flashC: [1, 0.95, 0.82], bloom: 0.55 * q, knee: 0.95, vig: 0.35 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.4, 0.75, a)) };
}
