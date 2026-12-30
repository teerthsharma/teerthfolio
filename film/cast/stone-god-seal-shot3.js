// 3. From below, off centre: he walks toward us looking past us; in the near corner a hind flipper comes down with each step.
// Light: the sun behind him, a hard gold rim. Moves: the gait, hem and hair in his own wind, a ring of gold through the stone at every step.
import * as H from "./stone-god-seal.js";
import { LOOK, INK, GOLD, sky, backlit, oval } from "./stone-god-seal-kit.js";
import { flat, keep } from "./hero-kit.js";
import { sea, soft } from "./stone-god-seal-shot2.js";
import { burst, hash, inCubic, outCubic, ramp } from "../fx.js";
import { mix } from "../painter.js";

const STEP = 0.5, HIT = 0.2, YH = 466, CAMH = 0.95, FX = 236, FY = 576, SZ = 1.3, FZ = (760 * CAMH) / (FY - YH);

function wind(P, t, dy) {
  const w = (x, k = 0) => 52 * Math.sin(t * 6 - x * 0.011 + k) * ramp(900, 1340, x);
  const q = (k) => (p) => p.map(([x, y, c]) => [x, y + dy + w(x, k), c]);
  const tail = q(0)([[980, 640, 1], [1090, 500], [1220, 430], [1420, 290, 1], [1370, 420], [1460, 470, 1], [1340, 540], [1430, 700, 1], [1140, 780, 1]]);
  P.fill(tail, { col: "#6a3a1a", col2: "#1c0d09", grad: [1300, 350, 1180, 650], hard: 0.55, ink: INK, inkW: 6, rim: "#ffc050", rimW: 13, rimDir: [-0.3, -1] });
  for (const [a, b] of [[530, 360], [590, 480], [650, 610]]) P.line(q(0)([[1060, a + 40], [1220, b + 90], [1400, b]]), [0, 18, 0], "#0c0504", { clip: tail });
  P.line(q(0)([[1420, 290], [1370, 420], [1460, 470], [1340, 540], [1430, 700]]), [11, 11, 11, 11, 9], GOLD);
  for (let i = 0; i < 6; i++) {
    const path = q(i * 1.4)([[950, 190 + i * 22], [1080, 200 + i * 40 - (i % 2) * 40], [1190 + 14 * i, 140 + i * 58], [1290 + 34 * i, 150 + i * 62 - (i % 3) * 30]]);
    P.line(path, [13, 10, 6, 0], INK); P.line(path, [8, 6, 3.5, 0], i % 2 ? "#5a321e" : "#2c170f");
    P.line(path.slice(2), [5, 0], [2.0, 0.9, 0.1]);
  }
}
// the near flipper, its ankle at (0, 0) and the sole 70 below
function flipper(P) {
  const q = [[-48, -52], [44, -56], [58, -6], [128, 34], [156, 76, 1], [104, 72], [82, 96, 1], [42, 74], [6, 100, 1], [-30, 76], [-72, 96, 1], [-92, 68], [-140, 72, 1], [-118, 30], [-62, -2]];
  P.fill(q, { col: "#b7b0b6", col2: "#565060", grad: [40, -40, -60, 90], hard: 0.55, ink: INK, inkW: 8, rim: "#ffd070", rimW: 14, rimDir: [0.55, -0.83] });
  for (const [x, y, ex, ey] of [[26, -4, 110, 66], [4, 8, 44, 70], [-18, 10, -30, 70], [-42, 2, -96, 62]]) { P.line([[x * 0.5, y - 20], [x, y + 8], [ex, ey]], [0, 10, 4], "#2a2430", { clip: q }); P.line([[x * 0.5 + 9, y - 20], [x + 10, y + 6], [ex + 8, ey - 8]], [0, 5, 0], "#e6dcd6", { clip: q }); }
  for (const [x, y, d] of [[156, 76, 1], [82, 96, 0.4], [6, 100, -0.1], [-72, 96, -0.5], [-140, 72, -1]]) P.fill([[x - 9, y - 8, 1], [x + 9, y - 8, 1], [x + 14 * d, y + 13, 1]], { col: "#ffe08a", col2: "#8a5416", grad: [x - 8, y - 8, x + 8, y + 8], ink: INK, inkW: 3 });
  const ankle = [[-54, -62, 1], [46, -66, 1], [46, -36], [62, -2], [-4, 14], [-66, 0], [-52, -30]];
  P.fill(ankle, { col: "#b7b0b6", col2: "#565060", grad: [40, -60, -50, -10], hard: 0.55, ink: INK, inkW: 6 });
  for (const [x, y] of [[-30, -18], [-2, -6], [24, -22], [10, -40], [-16, -44]]) P.line([[x, y], [x - 6, y + 14]], [6, 0], "#6a6272");
}
export function shot3(F, t) {
  const n = Math.floor((t - HIT) / STEP), since = t - HIT - n * STEP, to = STEP - since, side = n % 2 ? 1 : -1;
  const steps = n + 1, thud = since < 0.3 && n >= 0 ? Math.exp(-since * 16) : 0, jolt = 15 * thud * Math.cos(since * 80);
  const up = since < 0.22 ? 0 : to > 0.1 ? outCubic(ramp(0.22, STEP - 0.14, since)) : 1 - inCubic(1 - to / 0.1);
  sky(F, t, { sun: [1022, 176], y: 372 - 14 * t - jolt, zoom: 1.04 + 0.04 * t });
  sea(F, t, { yh: YH + jolt, camH: CAMH, r: 1e3, x: ((FX - 640) * FZ) / 760, z: FZ, sun: 1022, gold: 0.08 + 0.14 * steps, pulse: since * 11, amp: n >= 0 ? 1.7 * Math.exp(-since * 2.6) : 0 });
  F.g.draw(F.air.HK_COPY, F.paint, { uTex: keep(F) });
  const grow = 0.74 + 0.062 * steps + 0.05 * t, bob = 40 * Math.sin(Math.PI * Math.min(1, since / STEP)) - 34 * thud, sway = 40 * Math.sin((Math.PI * (t - HIT)) / STEP);
  const place = (dx, dy) => (x, y) => [868 + dx + sway + (x - 640) * grow, 322 + dy + jolt - bob + (y - 300) * grow, grow];
  const bust = (P) => H.portrait(P, { t: t * 2.4, yaw: -0.55, pitch: -0.24, roll: 0.05 + 0.07 * Math.sin((Math.PI * (t - HIT)) / STEP), look: [-6, 0], open: 0.55, a: [90, 660], b: [1210, 170] });
  const cam = { x: 640, y: 360, zoom: 1, roll: 0.045 };
  F.cels((P) => {
    P.fill(oval(1022, 190, 320), { col: [0.6, 0.35, 0.06], add: 1, soft: 290, wob: 0 });
    for (let i = 0; i < 12; i++) { const a = -3.3 + i * 0.34 + 0.05 * Math.sin(t + i), k = 0.02 + 0.016 * hash(i); P.fill([[1022 + 90 * Math.cos(a), 190 + 90 * Math.sin(a), 1], [1022 + 900 * Math.cos(a - k), 190 + 900 * Math.sin(a - k), 1], [1022 + 900 * Math.cos(a + k), 190 + 900 * Math.sin(a + k), 1]], { col: [0.3, 0.18, 0.04], add: 1, soft: 14, a1: 0.7, wob: 0 }); }
    for (let i = 0; i <= n; i++) {
      const k = i === n ? outCubic(ramp(0, 0.14, since)) : 1, y = FY + 40 - 48 * i + jolt, f = 1 - 0.24 * i, w = 620 * f * k;
      const line = [-1, -0.55, -0.15, 0.3, 1].map((u, j) => [FX + w * u, y + [14, -10, 8, -12, 12][j] * f]), th = [0, 13, 16, 13, 0].map((v) => v * f * (i === n ? 1 + Math.exp(-since * 8) : 0.8));
      P.line(line, th.map((v) => v * 2), [0.9, 0.42, 0.05], { add: 1, soft: 16, a1: 0.8 }); P.line(line, th, [2.7, 1.7, 0.4]); P.line(line, th.map((v) => v * 0.35), [3, 2.7, 1.6]);
    }
    P.with((x, y) => [x + sway * 0.4, y + jolt - bob * 0.5], () => wind(P, t, 0));
    P.with(place(9, -8), () => bust(flat(P, "#ffa83a")));
    P.with(place(0, 0), () => bust(backlit(P, 0.24)));
  }, cam);
  F.cels((P) => {
    P.fill(oval(FX + 6, FY + 8 + jolt, mix(196, 96, up), mix(36, 16, up)), { col: "#010306", a1: mix(0.85, 0.35, up), soft: 14, wob: 0 });
    if (n >= 0 && since < 0.34) {
      const q = outCubic(since / 0.3), f = 1 - since / 0.34;
      for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.2832 + 0.3 + n, c = Math.cos(a), sn = Math.sin(a) * 0.3, r0 = 130 + 60 * q, r1 = r0 + (90 + 190 * hash(i + n * 7)) * q; P.line([[FX + c * r0, FY + sn * r0 + jolt], [FX + c * (r0 + r1) / 2 + 14 * (hash(i) - 0.5), FY + sn * (r0 + r1) / 2 + jolt], [FX + c * r1, FY + sn * r1 + jolt]], [2, 15 * f, 0], [2.8, 1.8, 0.45], { wob: 0 }); }
      for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, x = FX + d * (110 + (50 + 190 * hash(i)) * q), y = FY + 16 - 60 * hash(i + 3) * q + jolt; P.fill(oval(x, y, (20 + 30 * hash(i + 5)) * (0.5 + q), (14 + 14 * hash(i + 6)) * (0.5 + q), 9), { col: "#c9a060", col2: "#5a3a18", grad: [x, y - 20, x, y + 20], hard: 0.6, a1: 0.85 * f, soft: 5, wob: 2 }); }
    }
    // the coat runs from his shoulder to the stepping foot, so the near flipper is under its hem and not by itself
    const fy = FY - 96 - 170 * up + jolt, fx = FX + 26 * side * up, sq = thud * 0.24, rot = 0.42 * up;
    const at = (u, v) => [fx + u * SZ, fy + v * SZ], lit = { ink: INK, inkW: 7, rim: "#ffc050", rimW: 13, rimDir: [0.55, -0.83] };
    const flap = 16 * Math.sin(t * 6), dip = 14 * thud;
    const hem = [[fx - 150, fy + 6 + flap], [fx - 70, fy - 34], [fx + 6, fy - 26], [fx + 96, fy - 44], [fx + 190, fy + 2 + flap * 0.5], [500, 650 + dip + jolt], [640, 800]];
    const skirt = [[fx - 150, fy + 6 + flap, 1], [fx - 84, fy - 76], [fx + 20, fy - 92], [360, 556 + dip - 60 * up], [540, 566 + dip], [700, 604 + jolt], [940, 700], [1000, 800, 1], [640, 800, 1], ...hem.slice(1, -1).reverse()];
    P.fill(skirt, { col: "#4a2816", col2: "#140907", grad: [520, 390, 420, 700], hard: 0.55, ...lit });
    for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const cx = fx - 160 + i * 56 + (j % 2) * 28, cy = fy - 92 + j * 46 + i * 9; P.line([[cx - 26, cy], [cx - 18, cy + 20], [cx, cy + 27], [cx + 18, cy + 20], [cx + 26, cy]], [2, 5, 6, 5, 2], GOLD, { clip: skirt, a1: Math.max(0.12, 0.7 - 0.13 * j) }); }
    for (const [a0, b0, c0] of [[[fx - 40, fy - 80], [400, 590], [640, 800]], [[fx + 60, fy - 84], [540, 580], [880, 800]]]) P.line([a0, b0, c0], [0, 30, 6], "#0c0504", { clip: skirt, a1: 0.85 });
    P.line(hem, [30, 30, 30, 30, 28, 24, 20], INK, { clip: skirt }); P.line(hem, [20, 20, 20, 20, 18, 15, 12], [1.6, 1.0, 0.3], { clip: skirt });
    P.line(hem.map(([x, y]) => [x + 10, y - 30]), [6, 6, 6, 6, 5, 4, 3], GOLD, { clip: skirt });
    P.with((x, y) => { const X = x * (1 + sq), Y = (y - 100) * (1 - sq) + 100; return [...at(X * Math.cos(rot) - Y * Math.sin(rot), X * Math.sin(rot) + Y * Math.cos(rot)), SZ]; }, () => flipper(P));
    P.line([at(-70, -40), at(-14, -68), at(52, -66)], [40, 44, 40], INK); P.line([at(-68, -41), at(-14, -67), at(50, -66)], [28, 31, 28], [1.15, 0.75, 0.25]); P.line([at(-64, -36), at(-13, -60), at(48, -61)], [4, 5, 4], INK);
    if (n >= 0) burst(P, since, FX - 10, FY + jolt, 16, 520, [2.6, 1.6, 0.3], n * 7 + 1);
    for (const [x, y, s, r] of [[120, 170, 1.3, 0.7], [380, 330, 0.9, -1], [490, 130, 0.8, 2.2], [1190, 420, 1.3, 0.9], [620, 60, 1.0, -0.5]]) H.leaf(P, x + 55 * t, y + 46 * t + 8 * Math.sin(3 * t + x), s, r + 1.6 * t);
  });
  soft(F, 8, 16, (P) => { H.leaf(P, 60 + 420 * t, 40 + 190 * t, 3.6, 0.4 + 2.4 * t); H.leaf(P, 700 + 300 * t, 560 + 60 * t, 2.8, 3 - 2 * t); });
  return { ...LOOK, bloom: 0.5, vig: 0.5, flash: 0.1 * thud, flashC: [1, 0.85, 0.5] };
}
