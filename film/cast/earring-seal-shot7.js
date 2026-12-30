// Shot 7, the muzzle: one breath. Cold moon on the right; on the left the upright blade, its water catching fire from the guard up.
// Moves: the fire climbing, the vapour unrolling, whiskers, the lids coming down, embers, a slow push.
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { curve, mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { SKULL, turn } from "./seal-head.js";
import { bust, checked, grip, head, katana } from "./earring-seal.js";
import { FIRE, night, POST, ribbon, snow, WATER } from "./earring-seal-kit.js";

const YAW = 0.16, BX = 236, K = 1.9;
const COIL = Array.from({ length: 41 }, (_, i) => { const u = i / 40, a = u * 14.2 + 1.2; return [BX - 8 + (140 - 56 * u) * Math.sin(a), 440 - 510 * u + 28 * Math.cos(a)]; });
const NEAR = (() => { const c = curve(COIL, false, 6), n = c.length - 1, out = [[], []]; let s = 0, was = null;
  c.forEach((p, i) => { const u = (440 - p[1]) / 510, near = Math.cos(u * 14.2 + 1.2) > 0; if (was !== null && near !== was) { out[was ? 1 : 0].push([s / n, i / n]); s = i; } was = near; });
  out[was ? 1 : 0].push([s / n, 1]); return out; })();

function water(P, t, side, front) {
  for (const [a, b] of NEAR[side]) {
    const w = side ? 46 : 36, o = { claw: side ? 0.9 : 0.6, ink: side ? 0.8 : 0.5 };
    if (b > front) ribbon(P, COIL, w, t * 2.2, { ...o, pal: WATER, from: Math.max(a, front), to: b });
    if (a < front) ribbon(P, COIL, w * 1.12, t * 2.6, { ...o, pal: FIRE, from: a, to: Math.min(b, front) });
  }
}

// the breath: one long roll of vapour off the mouth, curling at its ends like a printed cloud
function vapour(P, t, k) {
  if (k <= 0.01) return;
  const path = (u) => [846 + 500 * u, 436 + 46 * Math.sin(u * 3.6) - 190 * u * u + 7 * Math.sin(u * 9 - t * 7)];
  for (let i = 0; i < 16; i++) {
    const u = ((i + 0.6 * hash(i)) / 16) * k, r = 10 + 74 * u ** 0.8 * (0.8 + 0.4 * hash(i + 4)), [x, y] = path(u);
    P.fill(oval(x + 6 * Math.sin(t * 5 + i), y - r * 0.2, r * 1.3, r * 0.75, 16), { col: "#bcd6fa", soft: r * 0.65, a1: 0.66 * (1 - 0.55 * u), wob: 0 });
    if (i % 3 === 1) P.line(Array.from({ length: 9 }, (_, j) => { const g = 3.4 + j * 0.42; return [x + r * 0.9 * Math.cos(g), y - r * 0.2 + r * 0.6 * Math.sin(g)]; }), [0, 7 * (1 - u) + 2, 0], "#f2f8ff", { a1: 0.75 * (1 - 0.5 * u) });
  }
  for (const [d, a, b, w] of [[-4, 0, 0.62, 13], [30, 0.16, 0.86, 9], [-34, 0.3, 0.98, 7]]) {
    const n = 14, pts = Array.from({ length: n }, (_, i) => { const u = mix(a, b, i / (n - 1)) * k, [x, y] = path(u); return [x, y + d * u * 1.5]; });
    const [ex, ey] = pts[n - 1], s = Math.sign(d) || -1, R = 34 * k;
    for (let i = 1; i <= 9; i++) { const g = i * 0.55, r = R * (1 - i / 12); pts.push([ex + r * Math.sin(g), ey + s * (R - r * Math.cos(g))]); }
    P.line(pts, [1, w, w * 0.8, w * 0.5, 0], "#f2f8ff", { a1: 0.9, soft: 1.5, wob: 1.5 });
  }
}

function sparks(P, t, front, n, seed) {
  const top = 440 - 570 * front;
  for (let i = 0; i < n; i++) {
    const a = (t * (1.3 + hash(i + seed)) + hash(i + seed + 3)) % 1, x = BX + (hash(i + seed + 7) - 0.5) * 260 + 60 * a * a * (hash(i) + 0.4), y = mix(top, 700, hash(i + seed + 11)) - 190 * a, r = (2 + 6 * hash(i + seed + 13) ** 2) * (1 - a);
    P.fill([[x - r, y], [x, y - r * 2.4], [x + r, y], [x, y + r]], { col: i % 3 ? [2.2, 0.9, 0.18] : [2.4, 1.9, 0.8], a1: smooth(0.05, 0.25, front), wob: 0 });
  }
}

export function shot7(F, t) {
  const u = smooth(0, 0.7, t), front = outCubic(ramp(0.1, 0.62, t)), flare = Math.max(0, 1 - Math.abs(t - 0.44) * 7);
  const cam = { x: 572 + 8 * u, y: 262 + 6 * u, zoom: 1.66 + 0.2 * u };
  night(F, t, [1060, 150, 250], { gap: [200, 1150] });
  F.cels((P) => P.fill(oval(BX, 560 - 400 * front, 380, 520), { col: [0.62 + 0.3 * flare, 0.19 + 0.1 * flare, 0.02], add: 1, soft: 300, a1: 0.75 * front, wob: 0 }));
  F.cels((P) => {
    bust(P, {});
    head(P, { t, open: mix(0.6, 0.17, smooth(0.08, 0.64, t)), yaw: YAW, swing: 0.07 * Math.sin(t * 4), wind: 1.7 });
    P.with(turn({ yaw: YAW }), () => {
      const k = front * (0.85 + 0.15 * Math.sin(t * 31)) + 0.4 * flare;
      P.fill([[510, 150], [560, 200], [552, 262], [590, 330], [640, 392], [500, 420], [470, 210]], { clip: SKULL, col: [0.36, 0.12, 0.015], add: 1, soft: 30, a1: k, wob: 0 });
      P.fill(oval(596, 286, 50, 36), { col: [0.22, 0.07, 0.01], add: 1, soft: 30, a1: k, wob: 0 });
      // the fire's edge light in broken fur flicks: one unbroken arc read as a glass bowl
      for (const [x, y, x2, y2, w] of [[540, 150, 512, 196, 8], [514, 214, 500, 262, 10], [511, 272, 527, 306, 9], [524, 318, 556, 350, 8], [566, 356, 596, 376, 5]])
        P.line([[x2 + 4, y2 - 2], [(x + x2) / 2 - 1, (y + y2) / 2], [x, y], [x - 8, y - 2]], [0, w * 0.7, w * 0.5, 0], [1.9, 0.8, 0.16], { a1: Math.min(1, k) });
    });
    // the coat's collar stands up over the jaw, so the chin is a chin and the checks read at once
    for (const [q, lit] of [[[[506, 520], [524, 388], [554, 364], [598, 396], [650, 446], [660, 520]], "#ffb648"], [[[792, 520], [762, 388], [736, 362], [698, 398], [640, 448], [628, 520]], "#8fb4f4"]])
      checked(P, q.map((v) => [...v, 1]), { s: 34, a: lit === "#ffb648" ? 0.5 : -0.5, ox: 640, oy: 440, rim: lit });
  }, cam);
  F.cels((P) => vapour(P, t, outCubic(ramp(0.04, 0.62, t))));
  F.cels((P) => {
    const sway = 4 * Math.sin(t * 3), at = (x, y) => [BX + sway + (x - BX) * K, 712 + (y - 872) * K, K];
    water(P, t, 0, front);
    P.with(at, () => katana(P, BX, 872, 0.045, 420, { glint: Math.min(0.86, front * 0.9) }));
    P.fill(oval(BX + 24, 410 - 450 * front, 70, 22), { col: [1.6, 0.9, 0.35], add: 1, soft: 40, a1: front < 0.97 ? smooth(0, 0.08, front) : 0, wob: 0 });
    checked(P, [[-90, 640], [96, 590], [214, 566], [306, 630], [330, 790], [-90, 790]], { s: 58, a: -0.45, ox: 150, oy: 600, rim: "#ffb648", rimDir: [0.4, -0.9], fold: [[[40, 640], [150, 660], [230, 760]]] });
    P.with(at, () => grip(P, BX + 3, 800, { ang: -0.02, k: 1.0 }));
    water(P, t, 1, front);
    sparks(P, t, front, 46, 3);
  });
  snow(F, t, { n: 30, near: 3, seed: 17 });
  return { ...POST, bloom: 0.55 + 0.25 * flare, vig: 0.5, tint: [1 + 0.05 * front, 1, 1 - 0.04 * front] };
}
