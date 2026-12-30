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

// from below: the cloak flies up past him, one fold rolling down it, its violet lining fanned from the clasp in straight folds
const CLASP = [846, 440, 1];
const bump = (u, m, s) => Math.exp(-(((u - m) / s) ** 2));
function trim(P, q, W) { P.line(q, W.map((v) => v + 10), "#04020a", { wob: 0 }); P.line(q, W, "#f4f1fb", { wob: 0 }); P.line(q, W.map((v) => v * 0.36), "#e8a830", { wob: 0 }); }
function sweep(P, a) {
  const k = smooth(0, 0.7, a), yL = mix(560, 190, k), uc = mix(0.9, 0.2, ramp(0, 0.75, a));
  const hemY = (u) => Math.min(562, mix(yL, 440, u ** 1.6) - 100 * (0.4 + 0.6 * k) * bump(u, uc, 0.15) + 62 * bump(u, uc - 0.26, 0.14) + 12 * Math.sin(u * 15 + a * 14) * (1 - u));
  const at = (u) => [mix(-90, 780, u), hemY(u)], hem = Array.from({ length: 17 }, (_, i) => at(i / 16));
  const shoulder = [[884, 450], [1000, 404], [1150, 350], [1370, 296]], q = [...hem, ...shoulder, [1370, 840, 1], [-90, 840, 1]];
  P.fill(q, { col: "#160c38", col2: "#05030a", grad: [700, 300, 420, 620], hard: 0.35, ink: "#04020a", inkW: 6, rim: "#a883f4", rimW: 12, rimDir: [-0.3, -1], wob: 0 });
  const [x, y] = at(uc), F = [[x + 14, y + 8], [x - 20, y + 120], [x - 130, 800]], on = { clip: q, wob: 0 };
  P.line(F, [6, 64, 96], "#020106", on);
  P.line(F.map(([u, v]) => [u - 52, v - 8]), [0, 26, 0], "#3c1c7c", { ...on, soft: 4 });
  P.line([[x - 8, y + 10], [x - 58, y + 70], [x - 100, y + 170]], [0, 7, 0], "#b896ff", on);
  for (const [d, W] of [[58, 40], [150, 30]]) {
    const f = [CLASP, [560, hemY(0.75) + d], [250, hemY(0.38) + d * 1.5], [-90, yL + d * 2]];
    P.line(f, [2, W, W * 0.6, 0], "#030208", on);
    P.line(f.map(([u, v]) => [u, v - W * 0.45]), [0, W * 0.2, W * 0.1, 0], "#452290", { ...on, soft: 2 });
  }
  const B = [[600, 840], [712, 840], [850, 840], [990, 840], [1150, 840], [1370, 820], [1370, 700], [1370, 590], [1370, 500], [1370, 420]].map(([u, v], i) => [u + 22 * Math.sin(a * 7 + i * 1.3), v + 14 * Math.sin(a * 6 + i), 1]);
  B.slice(1).forEach((b, i) => {
    const w = [CLASP, B[i], b];
    P.fill(w, { col: i % 2 ? "#261058" : "#6a3cc4", col2: "#1a0a40", grad: [...b.slice(0, 2), CLASP[0], CLASP[1]], hard: 0.25, wob: 0 });
    P.line([CLASP, b], [0, i % 2 ? 4 : 11], i % 2 ? "#6a3cc0" : "#b48cff", { clip: w, wob: 0 });
  });
  trim(P, [CLASP, [mix(CLASP[0], B[0][0], 0.5), mix(CLASP[1], B[0][1], 0.5)], B[0]], [4, 22, 44]);
  trim(P, hem, [30, 26, 15, 9]);
  trim(P, [hem.at(-1), ...shoulder], [9, 8, 9, 14]);
}
// the tail end, close to the lens and out of focus
export function fluke(P, cx, cy, s, turned, soft = 9, [col, col2] = ["#12062e", "#05010f"]) {
  const c = Math.cos(turned) * s, n = Math.sin(turned) * s, at = (u, v, q) => [cx + (u + 40) * c - (v + 150) * n, cy + (u + 40) * n + (v + 150) * c, ...(q ? [q] : [])];
  const q = [at(190, 420), at(60, 80), at(-20, -40), at(-170, -60), at(-240, -160, 1), at(-90, -145), at(0, -105), at(30, -220), at(125, -310, 1), at(130, -170), at(90, -50), at(200, 60), at(470, 390)];
  P.fill(q, { col, col2, grad: [...at(-120, -200), ...at(140, 120)], hard: 0.3, soft, rim: "#6a44b8", rimW: 9, rimDir: [-0.6, -0.8], wob: 0 });
  for (const f of [[at(130, 90), at(20, -60), at(-180, -135)], [at(150, 80), at(60, -90), at(100, -255)]]) P.line(f, [30 * s, 18 * s, 0], "#3c1c80", { soft, wob: 0 });
}
const tilt = (cx, cy, a) => (x, y) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
function side(F, t) {
  const a = t - TURN, k = smooth(0, DUR - TURN, a), cam = { x: mix(636, 646, k), y: mix(366, 354, k), zoom: 1.02 + 0.04 * k };
  H.place(F, t, { x: 640, y: 250, zoom: 1.25 + 0.04 * k, roll: -0.12 }, 0.12);
  F.cels((P) => {
    K.scaled(P, [860, 215], 0.92, [376, 226], () => emblem(P, t, 0.3 * k));
    const o = { t: 3 + 2.2 * twos(t, 24), yaw: -0.68, pitch: -0.2, roll: 0.05, look: [-9, 9], open: 0.82, glow: 0.9 };
    P.with(tilt(846, 420, -0.2), () => K.scaled(P, [846, 262], 0.86, [640, 250], () => H.lowBust(P, o)));
  }, cam);
  F.cels((P) => sweep(P, a), cam);
  F.cels((P) => { H.flakes(P, 3 + t * 2, true); fluke(P, mix(1064, 1100, k), mix(540, 290, k), mix(0.86, 0.74, k), mix(0.25, -0.18, k), 6); });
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
