// 3, bust: the portrait, the great sign behind him; then from hip height at his left side, the cloak filling the frame. Light: hard from the upper left. Moves: the sign turns, the cape lifts,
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

// the cloak from below: one black and violet sweep, its gold hem running diagonally at the lens. It lifts for the whole shot
function sweep(P, a, lift) {
  const w = (u, v, c) => { const d = Math.min(1, Math.max(0, 880 - u) / 900); return [u + 12 * d * Math.sin(a * 6 + v * 0.01), v - 150 * lift * d * (1.2 - d * 0.5) + 22 * d * Math.sin(a * 9 - d * 7), ...(c ? [c] : [])]; };
  const top = [w(890, 322), w(760, 318), w(610, 262), w(470, 300), w(330, 250, 1), w(190, 340), w(40, 318), w(-140, 250, 1)];
  const q = [...top, [-140, 840, 1], [900, 840, 1], w(1040, 640), w(1090, 470), w(1010, 350)];
  P.fill(q, { col: "#2a1260", col2: "#06040c", grad: [...w(800, 300), ...w(300, 640)], hard: 0.35, ink: "#04020a", inkW: 6, rim: "#a883f4", rimW: 10, rimDir: [-0.3, -1], wob: 0 });
  for (const [f, W, k] of [[[[850, 360], [640, 380], [420, 420], [180, 470], [-80, 420]], 70, 1], [[[860, 350], [690, 330], [520, 350], [330, 330], [200, 380]], 34, 0.9], [[[780, 420], [560, 480], [330, 560], [60, 600]], 90, 0.55]]) {
    P.line(f.map(([u, v]) => w(u, v)), [6, W, W * 0.6, 0], "#03020a", { clip: q, a1: 0.95, wob: 0 });
    P.line(f.map(([u, v]) => w(u - 8, v - W * 0.42)), [0, W * 0.3, W * 0.16, 0], "#5c30b0", { clip: q, a1: k, soft: 3, wob: 0 });
    P.line(f.map(([u, v]) => w(u - 10, v - W * 0.52)), [0, 5, 3, 0], "#b896ff", { clip: q, a1: k * 0.9, wob: 0 });
  }
  // the lining thrown open beyond the hem
  const hem = [w(884, 336), w(770, 408), [680, 484], [624, 560], [598, 670], [590, 840]];
  const lining = [...hem, [900, 840, 1], w(1040, 640), w(1090, 470), w(1010, 350)];
  P.fill(lining, { col: "#4a2494", col2: "#10062a", grad: [900, 360, 760, 760], hard: 0.45, clip: q, wob: 0 });
  for (const f of [[[910, 360], [830, 520], [850, 800]], [[980, 380], [960, 560], [990, 760]], [[880, 350], [730, 500], [720, 700]]]) { P.line(f, [4, 34, 10], "#12062c", { clip: lining }); P.line(f.map(([u, v]) => [u + 20, v]), [0, 8, 0], "#b48cff", { clip: lining, a1: 0.8 }); }
  const W = [7, 14, 22, 32, 42, 52];
  P.line(hem, W.map((v) => v + 10), "#04020a", { wob: 0 }); P.line(hem, W, "#f4f1fb", { wob: 0 }); P.line(hem, W.map((v) => v * 0.36), "#e8a830", { wob: 0 });
  const upper = [w(880, 316), ...top.slice(1, 5)];
  P.line(upper, [6, 11, 10, 8, 0], "#f4f1fb", { wob: 0 }); P.line(upper, [2, 4, 4, 3, 0], "#e8a830", { wob: 0 });
}
// the tail end, close to the lens and out of focus
function tail(P, a) {
  const at = (u, v, c) => [1300 - 130 * a + u, 790 - 90 * a + v + 12 * Math.sin(a * 8 + u * 0.02), ...(c ? [c] : [])];
  const q = [at(150, 260), at(30, 60), at(-20, -40), at(-170, -60), at(-230, -150, 1), at(-90, -140), at(0, -110), at(30, -220), at(110, -300, 1), at(120, -170), at(80, -50), at(170, 40), at(300, 220)];
  P.fill(q, { col: "#2c1466", col2: "#0c0622", grad: [...at(-200, -150), ...at(120, 100)], hard: 0.3, soft: 11, wob: 0 });
  P.line(q.slice(2, 10), [8, 16, 14, 12, 14, 16, 14, 8], [0.95, 0.65, 1.8], { soft: 14, a1: 0.8, wob: 0 });
}
function side(F, t) {
  const a = t - TURN, k = smooth(0, DUR - TURN, a), lift = 0.15 + 0.85 * ramp(0, DUR - TURN, a), cam = { x: mix(628, 648, k), y: mix(372, 350, k), zoom: 1.03 + 0.05 * k, roll: -0.04 + 0.02 * k };
  H.place(F, t, { x: 640, y: 250, zoom: 1.25 + 0.04 * k, roll: -0.12 }, 0.12);
  F.cels((P) => {
    K.scaled(P, [925, 215], 0.92, [376, 226], () => emblem(P, t, 0.3 * k));
    K.scaled(P, [905, 238], 0.6, [640, 250], () => {
      const o = { t: 3 + 2.2 * twos(t, 24), yaw: -0.5, pitch: 0.17, roll: 0.09, look: [-5, 8], glow: 0.9 };
      H.collarBack(P); H.body(P); P.with((x, y) => [x, y - 6], () => H.head(P, o)); H.collar(P);
    });
  }, cam);
  F.cels((P) => sweep(P, a, lift), cam);
  F.cels((P) => { H.flakes(P, 3 + t * 2, true); tail(P, k); });
  return { ...K.LOOK, bloom: 0.55, knee: 1, vig: 0.5, flash: 0.18 * (1 - ramp(0, 0.08, a)), flashC: [0.75, 0.55, 1] };
}
const TURN = 0.75;
export function shot3(F, t) {
  if (t >= TURN - 1e-6) return side(F, t);
  const k = smooth(0, TURN, t), lift = outBack(ramp(0.14, 0.6, t)), flare = Math.sin(Math.PI * ramp(0.3, 0.75, t)), punch = outBack(ramp(0.32, 0.5, t));
  const zoom = 1.13 + 0.06 * k + 0.05 * punch, cam = { x: 640 - 168 / zoom, y: mix(232, 214, k), zoom };
  const T = twos(t, 24), o = { t: 3 + 2.2 * T, lift: 0.25 + 0.75 * lift, glow: 1 + 0.5 * flare, open: 0.92 + 0.08 * punch, spin: 0.5 * t, roll: -0.06 + 0.025 * k, pitch: -0.07 - 0.035 * k, yaw: -0.1 };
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
  return { ...K.LOOK, bloom: 0.62, knee: 0.98, vig: 0.55, flash: 0.3 * (1 - ramp(0, 0.1, t)), flashC: [0.75, 0.55, 1], zoomBlur: 0.035 * inCubic(1 - ramp(0, 0.2, Math.abs(t - 0.42))) };
}
function quiet(P) {
  const D = Object.create(P);
  D.fill = (q, f) => P.fill(q, f);
  D.line = (q, w, c, f) => { if (f?.z !== 30) P.line(q, w, c, f); };
  return D;
}
