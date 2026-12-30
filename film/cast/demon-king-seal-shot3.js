// 3, bust: the portrait, the great sign behind him. Light: hard from the upper left. Moves: the sign turns, the cape lifts,
// the hair is stirred by a wind of its own, the eyes flare and throw fire, a slow push.
import { inCubic, outBack, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import * as H from "./demon-king-seal.js";
import * as K from "./demon-king-seal-kit.js";
import { fire } from "./demon-king-seal-shot2.js";
import { turn } from "./seal-head.js";

export const DUR = 1.5;
const oval = (x, y, rx, ry = rx, n = 40) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

const wind = (t, k) => (x, y, z) => {
  const d = z >= 13 && z <= 20 ? Math.max(0, Math.abs(x - 640) - 140, 120 - y) / 100 : 0;
  return [x + d * k * (13 * Math.sin(t * 8.5 - y * 0.03 + x * 0.008) + 9 * Math.sign(x - 640)), y + d * k * (9 * Math.sin(t * 6.7 + x * 0.022) - 6)];
};

function emblem(P, t, flare) {
  const x = 376, y = 226, r = 208;
  P.fill(oval(x, y, r * 1.5), { col: [0.3, 0.05, 0.75], add: 1, soft: r * 0.55, a1: 0.5 + 0.35 * flare, wob: 0 });
  P.fill(oval(x, y, r * 1.1, r * 1.1, 60), { col: "#1a0642", col2: "#07011a", grad: [x - r, y - r, x + r * 0.6, y + r], hard: 0.2, ink: "#a65cff", inkW: 4, wob: 0 });
  H.sign(P, x, y, r * 0.98, 0.22 * t, { disc: false, fat: 0.8, glow: 0.62 + 0.4 * flare, star: 0.8 });
  K.circle(P, x, y, r * 1.2, 0.17 * t, 1, [0.62, 0.2, 1.5]);
  K.circle(P, x, y, r * 1.44, -0.11 * t, 1, [0.4, 0.12, 1.05]);
}

export function shot3(F, t) {
  const k = smooth(0, DUR, t), lift = outBack(ramp(0.3, 0.78, t)), flare = Math.sin(Math.PI * ramp(0.82, 1.3, t)), punch = outBack(ramp(0.84, 1.02, t));
  const zoom = 1.13 + 0.06 * k + 0.05 * punch, cam = { x: 640 - 168 / zoom, y: mix(232, 214, k), zoom };
  const T = twos(t, 24), o = { t: 3 + 2.2 * T, lift: 0.25 + 0.75 * lift, glow: 1 + 0.5 * flare, open: 0.62 + 0.38 * punch, spin: 0.5 * t, roll: -0.06 + 0.025 * k, pitch: -0.07 - 0.035 * k, yaw: -0.1 };
  H.place(F, t, { x: 640 - 34 * k, y: 352, zoom: 1.02 + 0.03 * k }, 0.12);
  F.cels((P) => P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { col: "#08021a", a1: 0.45, wob: 0 }));
  F.cels((P) => emblem(P, t, flare), { x: 640 - 14 * k, y: 360, zoom: 1 + 0.045 * k });
  F.cels((P) => {
    for (const [a, b, w] of [[60, 0.085, 0.55], [215, 0.03, 0.35]]) P.fill([[a, -40, 1], [a + 110, -40, 1], [a + 110 + 760, 780, 1], [a + 760 - 140, 780, 1]], { col: [0.55, 0.34, 1.0], add: 1, soft: 14, a1: b + 0.02 * Math.sin(t * 5 + w * 9), wob: 0 });
    H.flakes(P, 3 + t);
  });
  F.cels((P) => P.with(wind(T, 0.45 + 0.75 * lift), () => H.bust(quiet(P), o)), cam);
  const bent = turn(o), eyeAt = (x) => { const [u, v] = bent(x, 234, 30), w = 640 + (u - 640) * (1 + 0.00035 * (v - 6 - 300)); return [640 + (w - cam.x) * zoom, 360 + (v - 6 - cam.y) * zoom]; };
  const burn = 0.4 + 0.5 * flare + 0.05 * Math.sin(t * 23);
  fire(F, t, burn, eyeAt(506), 0.56 * zoom, false, 0.5);
  fire(F, t + 0.37, burn * 0.85, eyeAt(774), 0.5 * zoom, true, 0.5);
  F.cels((P) => {
    for (const [x, y] of [eyeAt(578), eyeAt(702)].map(([u, v]) => [u, v + 16])) {
      const s = flare * flare;
      if (s > 0.02) {
        P.fill(oval(x, y, 60 * s, 40 * s, 16), { col: [0.55, 0.18, 1.3], add: 1, soft: 36 * s, wob: 0 });
        for (const [dx, dy] of [[46, -20], [12, 40]]) P.line([[x - dx * s, y - dy * s], [x, y], [x + dx * s, y + dy * s]], [0, 3.5 * s, 0], [2.4, 2, 3.2], { add: 1, soft: 1, wob: 0 });
      }
    }
  });
  F.cels((P) => {
    H.flakes(P, 3 + t, true);
    for (let i = 0; i < 34; i++) {
      const h = (i * 0.618) % 1, q = (t * (0.25 + 0.4 * h) + h * 5) % 1, x = 1280 * ((i * 0.377) % 1) + 30 * Math.sin(t * 3 + i), y = 760 - 700 * q, s = (1.5 + 6 * h * h * h) * Math.sin(Math.PI * q);
      P.fill([[x - s, y, 1], [x, y - 2.6 * s, 1], [x + s, y, 1], [x, y + 2.6 * s, 1]], { col: h > 0.8 ? [2.2, 1.7, 3.0] : [0.85, 0.36, 1.9], wob: 0 });
    }
  });
  return { ...K.LOOK, bloom: 0.62, knee: 0.98, vig: 0.55, flash: 0.3 * (1 - ramp(0, 0.1, t)), flashC: [0.75, 0.55, 1], zoomBlur: 0.035 * inCubic(1 - ramp(0, 0.2, Math.abs(t - 0.95))) };
}
function quiet(P) {
  const D = Object.create(P);
  D.fill = (q, f) => P.fill(q, f);
  D.line = (q, w, c, f) => { if (f?.z !== 30) P.line(q, w, c, f); };
  return D;
}
