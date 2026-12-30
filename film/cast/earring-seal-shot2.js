// Shot 2, the eyes: the breaker clears, the mark burns in on shut lids, the eyes snap open. Light: the ember on the brow, the moon from the right.
import { hash, outBack, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { head } from "./earring-seal.js";
import { night, POST, snow } from "./earring-seal-kit.js";
import { breaker } from "./earring-seal-shot1.js";
import { turn } from "./seal-head.js";

const SNAP = 0.8;
// the hero's own glow round the mark, held in close so the hair keeps its burgundy
function tight(P, k) {
  const D = Object.create(P);
  D.fill = (q, f = {}) => P.fill(q, f.add && f.z === 17 ? { ...f, a1: (f.a1 ?? 1) * k } : f);
  D.line = (q, w, c, f) => P.line(q, w, c, f);
  return D;
}

export function shot2(F, t) {
  const push = smooth(0, 1.3, t), a = t - SNAP, open = 0.68 * outBack(ramp(SNAP - 0.04, SNAP + 0.09, t)), burn = smooth(0.1, 0.62, t);
  const squeeze = smooth(0.62, 0.74, t) * (1 - smooth(SNAP - 0.04, SNAP, t)), punch = a >= 0 ? Math.exp(-a * 4) : 0;
  const pose = { pitch: -0.02 - 0.025 * squeeze, yaw: 0.08 - 0.02 * push, roll: -0.03 + 0.015 * push };
  const cam = { x: 646, y: 163, zoom: 2.74 + 0.22 * push + (a >= 0 ? 0.22 * outCubic(a / 0.1) : 0) - 0.04 * squeeze };
  const on = (x, y, z = 17) => turn(pose)(x, y, z);
  night(F, t, [1030, 130, 260]);
  F.cels((P) => {
    head(tight(P, 0.32), { ...pose, t, open, burn, glow: 0.14 * smooth(0.2, 0.55, t) * (1 - smooth(0.6, 1.0, t)) + 0.1 * punch, rim: "#8fb4f4", swing: 0.07 * Math.sin(t * 3.4) + 0.2 * punch * Math.cos(a * 16), wind: 1 + 3.2 * punch });
    P.fill(oval(...on(806, 214, 0), 46, 120), { col: [0.06, 0.16, 0.34], add: 1, soft: 46, wob: 0 });
    if (burn > 0.02 && burn < 0.99) {
      const [ex, ey] = on(mix(655, 718, burn), mix(128, 80, burn) + 5 * Math.sin(burn * 9));
      P.fill(oval(ex, ey, 9), { col: [1.6, 0.8, 0.22], add: 1, soft: 8, wob: 0 });
      P.fill([[ex - 18, ey, 1], [ex, ey - 2], [ex + 18, ey, 1], [ex, ey + 2]], { col: [2.6, 1.9, 0.9], wob: 0 });
      P.fill([[ex, ey - 15, 1], [ex + 2, ey], [ex, ey + 15, 1], [ex - 2, ey]], { col: [2.6, 1.9, 0.9], wob: 0 });
    }
    for (let i = 0; i < 46; i++) {
      const born = 0.12 + 0.5 * hash(i + 3) + (i > 30 ? 0.34 : 0), age = t - born, life = 0.35 + 0.35 * hash(i + 4);
      if (age < 0 || age > life) continue;
      const u = (born - 0.1) / 0.52, [sx, sy] = on(mix(655, 718, Math.min(1, u)), mix(128, 80, Math.min(1, u))), k = age / life, r = (1 + 2.4 * hash(i + 6)) * (1 - k);
      const p = (g) => [sx + (hash(i + 7) - 0.5) * 150 * g + 9 * Math.sin(g * 14 + i), sy - (60 + 120 * hash(i + 8)) * g];
      P.line([p(Math.max(0, age - 0.06)), p(Math.max(0, age - 0.03)), p(age)], [0, r, r * 2], [2.0, 0.75 - 0.4 * k, 0.12], { wob: 0 });
    }
    if (a >= 0) for (const ex of [578, 702]) {
      const [x, y] = on(ex + 9, 200, 14), k = Math.max(0, 1 - a / 0.5), s = 5 + 22 * k * k;
      for (const [rx, ry] of [[s * 0.85, 1.3], [1.3, s]]) P.fill([[x - rx, y, 1], [x, y - ry, 1], [x + rx, y, 1], [x, y + ry, 1]], { col: [2.4, 2.3, 2.3], wob: 0, a1: 0.35 + 0.65 * k });
    }
  }, cam);
  // the breath let out as the lids lift: flat vapour off both corners of the mouth
  if (a > 0.04) F.cels((P) => {
    const g = outCubic((a - 0.04) / 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
      const [mx, my] = on(640 + s * 44, 306, 30), d = g * (16 + 30 * i), r = (4 + 5 * i) * (0.4 + g);
      P.fill(oval(mx + s * d * 1.25, my + d * 0.16 - 5 * i * g, r * 1.3, r * 0.7, 12), { col: "#dbe9ff", soft: r * 0.5, a1: 0.42 * (1 - 0.6 * g) * (1 - i * 0.16), wob: 0 });
    }
  }, cam);
  snow(F, t, { n: 34, near: 7, seed: 7 });
  F.cels((P) => {
    const dry = 1 - smooth(0.3, 0.8, t);
    if (dry > 0 && t > 0.05) for (let i = 0; i < 9; i++) {
      const x = 640 + (i % 2 ? 1 : -1) * (330 + 290 * hash(i + 12)), y = 80 + 400 * hash(i + 13) + 150 * (t * (0.4 + hash(i + 14))) ** 1.5, r = 13 + 20 * hash(i + 15) ** 2;
      P.line([[x, y - r * (2 + 5 * t)], [x, y - r], [x, y]], [0, r * 0.5, r * 1.3], "#bfe4ff", { a1: 0.22 * dry, soft: 3 });
      P.fill(oval(x, y, r * 0.8, r, 14), { col: "#a8dcf8", soft: 4, a1: 0.3 * dry, wob: 0.5 });
      P.line([[x - r * 0.5, y + r * 0.2], [x, y + r * 0.72], [x + r * 0.55, y + r * 0.15]], [0, 3.5, 0], "#eef8ff", { a1: 0.75 * dry, soft: 1.5 });
      P.fill(oval(x - r * 0.25, y - r * 0.35, r * 0.2), { col: [1.7, 1.8, 1.9], soft: 2, a1: dry, wob: 0 });
    }
  });
  const off = ramp(0, 0.24, t);
  if (off < 1) F.cels((P) => { const back = -900 + 1900 * (1 - (1 - off) ** 1.5); breaker(P, back + 1800, back, t + 2.2); });
  return { ...POST, bloom: 0.34, knee: 1.05, vig: 0.52, zoomBlur: 0.045 * Math.max(0, 1 - Math.abs(a - 0.03) * 10), zoomAt: [0.5, 0.4], fringe: POST.fringe + 0.006 * punch, flash: 0.16 * Math.max(0, 1 - Math.abs(a - 0.02) * 14), flashC: [1, 0.9, 0.82] };
}
