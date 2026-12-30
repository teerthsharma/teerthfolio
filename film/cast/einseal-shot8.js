// Shot 8: chalk falls as stars, light climbs him, he shrinks into the pup, the stars sink under the glass.
import { hush, oval } from "./hero-kit.js";
import { head, pose, TIP } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { gilt, regrade, star, sweater } from "./einseal-shot1.js";
import { sweep } from "./einseal-shot2.js";
import { hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const T0 = 0.6; // where he leaves the slate for the glass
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
function crumble(P, t) {
  const x0 = TIP[0] + 40, y0 = TIP[1] - 30;
  for (let i = 0; i < 40; i++) { const a = -1.57 + 3.4 * (hash(i + 60) - 0.5), v = 90 + 330 * hash(i + 61), u = Math.max(0, t - 0.06 * hash(i + 62)), x = x0 + v * Math.cos(a) * u, y = y0 + v * Math.sin(a) * u + 1100 * u * u; if (u > 0) star(P, x, y, (1.4 + 4.2 * hash(i + 63) ** 2) * (1 - 0.6 * u), 1); }
}
function portrait(F, t) {
  const settle = Math.exp(-t * 6), lean = smooth(0.05, 0.5, t), draw = inCubic(ramp(0.3, 0.6, t));
  const cam = { x: 650, y: mix(268, 248, outCubic(t / T0)) - 10 * draw, zoom: mix(1.22, 1.08, outCubic(t / T0)) + 0.1 * draw };
  const o = { t: twos(t), blow: [44 * settle * Math.cos(twos(t) * 22), -34 * settle], grow: 1 + 0.08 * settle * Math.sin(twos(t) * 30), stroke: 1 - smooth(0.05, 0.3, t), lid: 0.62 * lean, pitch: 0.02 + 0.06 * lean, roll: -0.045 - 0.04 * lean };
  const scene = (lit) => () => {
    K.slate(F, t, cam, { ring: [646, 222, mix(332, 300, draw), 0.8 + 0.9 * lit + 0.6 * draw], stars: mix(0.35, 0.8, lean) });
    F.cels((P) => pose(lit ? regrade(P, gilt(1)) : P, o), cam);
  };
  if (t < 0.36) scene(0)();
  else sweep(F, t, scene(1), scene(0), mix(-440, 420, ramp(0.36, 0.585, t)), [0, -1], 0.35);
  F.cels((P) => crumble(P, t), cam);
  F.cels((P) => fall(P, t, 1));
  return { ...K.LOOK, bloom: 0.45 + 0.35 * draw, flash: Math.max(0.3 * (1 - smooth(0, 0.12, t)), 0.4 * smooth(0.55, 0.6, t)), flashC: [1, 0.95, 0.8] };
}
export function shot8(F, t) {
  if (t < T0) return portrait(F, t);
  const a = t - T0, back = smooth(0.65, 1.08, a), cam = { x: mix(PX, 640, back), y: mix(PY - 70, 360, back), zoom: mix(1.9, 1, back) };
  const s = inCubic(ramp(0.14, 0.6, a)), k = mix(0.46, 0.08, s), pop = a - 0.6, dim = 1 - smooth(0.55, 0.95, a);
  const bust = [PX, PY + mix(6, 0, s) - 86 * (1 - s)];
  hush(F, t, [PX, PY + 6], [0.14, 0.12, 0.34], 0.85 * dim, cam);
  if (pop < 0) F.cels((P) => {
    P.fill(oval(PX, PY + 26, 140 * (1 - 0.4 * s), 46 * (1 - 0.4 * s), 36), { col: [0.55, 0.36, 0.1], add: 1, soft: 24, a1: 0.55, wob: 0 });
    for (const [r, w] of [[1, 3.6], [1.2, 1.6]]) K.chalk(P, Array.from({ length: 49 }, (_, i) => { const g = (i / 48) * 6.2832 + a * 5 * (2 - r * 2); return [PX + 140 * r * (1 - 0.55 * s) * Math.cos(g), PY + 26 + 46 * r * (1 - 0.55 * s) * Math.sin(g)]; }), w, { u: 1 - 0.3 * s, col: "#ffe2a0", a1: smooth(0, 0.12, a), taper: false });
    P.fill(oval(bust[0], bust[1], 180 * (1 - 0.65 * s)), { col: [0.75, 0.5, 0.15], add: 1, soft: 90, a1: 0.55, wob: 0 });
    for (let i = 0; i < 18; i++) { const g = i * 0.349 + a * 1.2, r = (120 + 140 * hash(i + 2)) * (1 - 0.6 * s); P.line([[bust[0] + 50 * Math.cos(g), bust[1] + 50 * Math.sin(g)], [bust[0] + r * Math.cos(g), bust[1] + r * Math.sin(g)]], [7 * hash(i) + 3, 0], "#ffd27a", { add: 1, soft: 8, a1: 0.32, wob: 0 }); }
    // still himself in gold line, in the pup's sweater again; only the last, small frames go to pure light
    const white = smooth(0.55, 1, s), D = regrade(P, (c) => gilt(1)(c).map((v, i) => mix(v, [1.3, 1.18, 0.9][i], white))), chin = PY + mix(30, 34, s) - 200 * k;
    P.with((x, y) => [PX + (x - PX) * (k / 0.43), chin + (y - (PY - 4)) * (k / 0.43), k / 0.43], () => sweater(D, 1));
    P.with((x, y) => [PX + (x - 640) * k, chin + (y - 400) * k, k], () => head(D, { t: twos(t), yaw: 0.14, roll: -0.045, lid: 0.62, grow: 1 + 0.12 * Math.sin(3.14 * ramp(0, 0.3, a)) }));
    for (let i = 0; i < 56; i++) { const u = (hash(i + 90) + a * 1.9) % 1, g = i * 2.39996 + 5 * u, r = (200 * (0.5 + hash(i + 91)) * (1 - u) + 8) * (1 - 0.5 * s), x = bust[0] + r * Math.cos(g), y = bust[1] + r * 0.72 * Math.sin(g) + 30 * u; star(P, x, y, 0.8 + 2.4 * hash(i + 92) ** 2 * (0.4 + u), smooth(0, 0.1, a)); }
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
  return { flash: Math.max(0.4 * (1 - smooth(0, 0.12, a)), pop >= 0 ? 0.3 * Math.exp(-pop * 11) * q : 0), flashC: [1, 0.95, 0.82], bloom: 0.75 * q, knee: 0.95, vig: 0.35 * q, grain: 0.025 * q, fringe: 0, sat: 1, bars: 0.085 * (1 - smooth(0.4, 0.75, a)) };
}
