// 7. A hand and a face: the sip. Then one huge place: a gold city comes down through the clouds and lands behind him. The biggest hit.
// Light: gold from above, then from the landing. Moves: the cup, the fall, a ring of gold squares that takes the wave.
import * as H from "./stone-god-seal.js";
import { wave } from "./stone-god-seal-enemy.js";
import { LOOK, INK, sky, back, oval, rise } from "./stone-god-seal-kit.js";
import { hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

export const CUT = 0.6, IMPACT = 1.0;
const box = (x, y, w, h) => [[x - w, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x - w, y + h, 1]];
function city(P) {
  const tiers = [[90, 90], [250, 70], [430, 84], [640, 76], [820, 90], [720, 110]];
  let y = 0;
  tiers.forEach(([w, h], i) => {
    y -= h;
    P.fill([[-w, y + h, 1], [w, y + h, 1], [w * 0.86, y + h + 34, 1], [-w * 0.86, y + h + 34, 1]], { col: "#3a2004", col2: "#120a02", grad: [0, y + h, 0, y + h + 34], ink: INK, inkW: 4 });
    for (let k = -3; k <= 3; k++) { const x = k * w * 0.29, d = 40 + 90 * hash(i * 9 + k), q = box(x, y + h - 4, 16 + 20 * hash(i + k * 5), d * (i ? 1 : 0.4)); P.fill(q, { col: "#b97a1c", col2: "#3a1e05", grad: [x, y + h, x, y + h + d], ink: INK, inkW: 3 }); }
    P.fill(box(0, y, w, h), { col: "#d89c30", col2: "#4a2804", grad: [w * 0.6, y, -w * 0.5, y + h], hard: 0.5, ink: INK, inkW: 5 });
    P.fill([[w * 0.72, y, 1], [w, y, 1], [w, y + h, 1], [w * 0.64, y + h, 1]], { col: "#ffe08a", col2: "#a5650e", grad: [w, y, w, y + h], hard: 0.7, ink: INK, inkW: 4 });
    for (let j = -4; j <= 4; j++) P.line([[j * w * 0.21, y + 4], [j * w * 0.21, y + h - 10]], [4, 4], "#2a1604");
    P.line([[-w, y + h - 6], [w, y + h - 6]], [7, 7], [2.6, 1.7, 0.45]);
    for (let j = 0; j < w / 16; j++) { const x = -w + 30 + j * 32; if (x < w - 20 && hash(i * 31 + j) > 0.35) P.fill(box(x, y + 18 + 24 * (j % 2), 6, 14), { col: [2.8, 2.2, 0.9], wob: 0 }); }
  });
}
function sip(F, t) {
  const up = smooth(0, 0.34, t), pose = { pitch: -0.05 - 0.05 * up, open: 0.0, roll: -0.02 * up };
  sky(F, t, { sun: [985, 80], storm: 0.15, zoom: 1.5 });
  F.cels((P) => { H.portrait(P, { t, ...pose }); H.cup(P, { x: mix(790, 690, up), y: mix(520, 372, up), s: 1.05, t }); }, { x: 660, y: 290, zoom: 2.0 + 0.12 * t });
  F.cels((P) => { const k = rise(0.3, CUT, t); for (let i = 0; i < 6; i++) { const x = 320 + 130 * i + 40 * hash(i); P.fill([[x, -80, 1], [x + 50, -80, 1], [x - 130, 800, 1], [x - 270, 800, 1]], { col: [0.2, 0.11, 0.01], add: 1, a1: k, soft: 30, wob: 0 }); } });
  return { ...LOOK, bloom: 0.5, tint: [1 + 0.12 * rise(0.3, CUT, t), 1.02, 0.94] };
}
export function shot7(F, t) {
  if (t < CUT) return sip(F, t);
  const u = ramp(CUT, IMPACT, t), drop = 0.3 * u + 0.7 * inCubic(u), age = t - IMPACT, gone = smooth(0.03, 0.28, age), y = mix(150, 575, drop) + (age > 0 ? 10 * Math.exp(-age * 9) * Math.cos(age * 50) : 0);
  sky(F, t, { sun: [640, 420], storm: 0.6 * (1 - gone), zoom: 1 + 0.02 * t });
  const cam = { x: 640, y: 360, zoom: age < 0 ? 1 : 1.0 + 0.06 * Math.exp(-age * 5) + 0.035 * age };
  if (gone < 1) F.cels((P) => { const D = Object.create(P); D.fill = (q, o) => P.fill(q, { ...o, a1: (o.a1 ?? 1) * (1 - gone) }); D.line = (q, w, c, o) => P.line(q, w, c, { ...o, a1: (o?.a1 ?? 1) * (1 - gone) }); D.with((x, v) => [x * 0.9 - 40, 720 + (v - 720) * 0.95], () => wave(D, { t: 0.95, stone: 1 })); }, cam);
  F.cels((P) => {
    P.fill(oval(640, y - 160, 520, 330), { col: [0.6, 0.32, 0.03], add: 1, soft: 240, a1: 0.6, wob: 0 });
    P.with((x, v) => [640 + x * 0.66, y + v * 0.66, 0.66], () => city(P));
    for (let i = 0; i < 11; i++) { const k = i % 2 ? 1 : -1, x = 640 + k * (240 + 62 * i + 220 * drop), cy = 96 + 30 * (i % 4); P.fill([[x - 240, cy], [x - 130, cy - 46], [x - 30, cy - 24], [x + 60, cy - 66], [x + 170, cy - 20], [x + 250, cy], [x + 90, cy + 26], [x - 90, cy + 22]], { col: "#3d7474", col2: "#f2b24a", grad: [x, cy - 30, x, cy + 28], hard: 0.65, ink: "#0a2a30", inkW: 3 }); }
    if (age < 0) for (let i = 0; i < 26; i++) { const x = 60 + 1180 * hash(i + 2), top = y - 500 - 200 * hash(i); P.line([[x, top], [x, top + 130 + 200 * hash(i + 7)]], [0, 5], [2.2, 1.5, 0.5], { a1: 0.6 }); }
  }, cam);
  if (age >= 0) F.cels((P) => {
    P.fill(oval(640, 520, 900 * outCubic(ramp(0, 0.3, age)), 200), { col: [1.6, 1.05, 0.3], add: 1, soft: 150, a1: Math.exp(-age * 4), wob: 0 });
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * 6.2832, r = 80 + 900 * outCubic(ramp(0, 1.0, age)), x = 640 + r * Math.cos(a), v = 400 + r * 0.5 * Math.sin(a), s = (10 + r / 22) * (1 - ramp(0.6, 1.0, age));
      for (const [k, col] of [[1, [2.6, 1.7, 0.4]], [0.5, "#5a3204"]]) if (s > 1) P.fill([[x - s * k, v - s * k, 1], [x + s * k, v - s * k, 1], [x + s * k, v + s * k, 1], [x - s * k, v + s * k, 1]], { col, ink: "#4a2602", inkW: 3, wob: 0 });
    }
  }, cam);
  if (age >= 0) F.cels((P) => {
    const k = outCubic(ramp(0, 0.9, age));
    for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, x = 640 + side * (80 + 660 * hash(i + 21)) * (0.5 + 0.5 * k), r = (24 + 90 * hash(i + 4) ** 2) * (0.5 + 0.7 * k), v = 626 - 60 * hash(i) * k; P.fill(oval(x, v, r * 1.5, r), { col: "#d9a04a", col2: "#3a3428", grad: [x, v - r, x, v + r], hard: 0.55, jag: 26, ink: "#2a1c0c", inkW: 2.5, a1: 1 - 0.3 * k }); }
    for (let i = 0; i < 34; i++) { const x = 90 + 1100 * hash(i + 9), v = 590 - (60 + 260 * hash(i + 2)) * k - 30 * age, r = 3 + 9 * hash(i + 5) ** 2; P.fill([[x - r, v, 1], [x, v - r, 1], [x + r, v, 1], [x, v + r, 1]], { col: [2.4, 1.6, 0.4], wob: 0 }); }
  }, cam);
  F.cels((P) => { back(P, { x: 640, y: 742, s: 0.66, t, wind: age > 0 ? Math.exp(-age * 1.6) * (0.8 + 0.3 * Math.sin(age * 9)) : 0 }); });
  return { ...LOOK, bloom: 0.3 + 0.25 * Math.exp(-Math.max(0, age) * 4), knee: 1.03, flash: 0.35 * (1 - ramp(CUT, CUT + 0.1, t)) };
}
