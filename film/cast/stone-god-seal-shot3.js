// 3. From below: he walks toward us looking past us, the long coat one garment; a hind flipper shows under the hem only as it lands.
// Light: the sun behind him, a hard gold rim. Moves: the gait, hem and hair in his own wind, a line of gold from the toes at every step.
import * as H from "./stone-god-seal.js";
import { LOOK, INK, GOLD, sky, backlit, oval, band } from "./stone-god-seal-kit.js";
import { flat, keep } from "./hero-kit.js";
import { sea, soft } from "./stone-god-seal-shot2.js";
import { burst, hash, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";

const STEP = 0.5, HIT = 0.2, YH = 466, CAMH = 0.95, FX = 640, FY = 620, FZ = (760 * CAMH) / (FY - YH);
// him, cut off at the hem. uB: its height, tilt, the arch, the foot it is over
const HEM = glsl`
uniform sampler2D uTex;
void main() { vec2 p = sheet(); o = texture(uTex, vUv) * smoothstep(1.5, -1.5, p.y - clamp(uB.x + uB.y * (p.x - 700.) / 420. - uB.z * exp(-pow((p.x - uB.w) / 120., 2.)) + 8. * sin(p.x * .022 + uT * 6.), 560., 640.)); }`;
const hemY = (x, t, y, tilt, arch, foot) => Math.max(560, Math.min(640, y + (tilt * (x - 700)) / 420 - arch * Math.exp(-(((x - foot) / 120) ** 2)) + 8 * Math.sin(x * 0.022 + t * 6)));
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
// the toes of a hind flipper from under the hem, webbed, gold claws; (0, 0) the middle of the sole
function toes(P) {
  const q = [[-56, -66, 1], [56, -66, 1], [66, -22], [100, 8, 1], [66, 2], [52, 30, 1], [20, 10], [0, 36, 1], [-22, 10], [-54, 30, 1], [-66, 0], [-100, 6, 1], [-64, -24]];
  P.fill(q, { col: "#e4dce0", col2: "#8a828e", grad: [30, -40, -40, 36], hard: 0.55, ink: INK, inkW: 7, rim: "#ffd070", rimW: 12, rimDir: [0.55, -0.83] });
  for (const [ex, ey] of [[84, 4], [44, 20], [0, 24], [-46, 20], [-82, 3]]) P.line([[ex * 0.3, -44], [ex * 0.6, -14], [ex, ey]], [0, 8, 3], "#2a2430", { clip: q });
  for (const [x, y, d] of [[100, 8, 0.8], [52, 30, 0.4], [0, 36, 0], [-54, 30, -0.4], [-100, 6, -0.8]]) P.fill([[x - 8, y - 7, 1], [x + 8, y - 7, 1], [x + 9 * d, y + 11, 1]], { col: "#ffe08a", col2: "#8a5416", grad: [x - 8, y - 8, x + 8, y + 8], ink: INK, inkW: 3 });
}
// one coat, shoulder to hem: each side a straight fall to x 400 and 1000 at the hem, fish scales fading upward
function robe(P, M, y, t) {
  const [l0, l1, ls, rs, r1, r0] = [M(560, 396), M(464, 428), M(384, 492), M(896, 492), M(816, 428), M(720, 396)];
  const foot = ([sx, sy], hx) => [sx + ((hx - sx) * (700 - sy)) / (y - sy), 700, 1];
  const q = [l0, l1, ls, foot(ls, 400), foot(rs, 1000), rs, r1, r0];
  P.fill(q.map(([x, v, c]) => [x + 9, v - 8, c]), { col: "#ffa83a", ink: INK, inkW: 5 });
  P.fill(q, { col: "#3a1f14", col2: "#160a08", grad: [840, 330, 560, 660], hard: 0.3, ink: INK, inkW: 4 });
  for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) { const cx = 316 + i * 48 + (j % 2) * 24, cy = 392 + j * 32; P.line([[cx - 23, cy], [cx - 16, cy + 17], [cx, cy + 23], [cx + 16, cy + 17], [cx + 23, cy]], [2, 4, 5, 4, 2], GOLD, { clip: q, a1: 0.1 + 0.09 * j }); }
  for (const [s, hx] of [[ls, 400], [rs, 1000]]) { const k = hx < 700 ? 1 : -1, side = [[s[0] + 16 * k, s[1] + 6], [...foot(s, hx).slice(0, 2)].map((v, i) => (i ? v : v + 20 * k))]; P.line(side, [13, 15], INK, { clip: q }); P.line(side, [6, 8], [1.6, 1.0, 0.3], { clip: q }); }
  const [cx, cy] = M(640, 540), front = [[cx - 30, cy, 1], [cx + 30, cy, 1], [800, 700, 1], [600, 700, 1]];
  P.fill(front, { clip: q, col: "#2a2430", col2: "#0d0a12", grad: [cx, cy, cx, 660], hard: 0.5 });
  for (const k of [-1, 1]) { const edge = [[cx + k * 32, cy + 6], [(cx + 700) / 2 + k * 62, (cy + 700) / 2], [700 + k * 102, 700]]; P.line(edge, [14, 18, 22], INK); P.line(edge, [7, 9, 12], [1.6, 1.0, 0.3]); }
  for (const [x, hx] of [[490, 478], [426, 520], [854, 896], [900, 966]]) { const [u, v] = M(x, 560); P.line([[u, v], [(u + hx) / 2, (v + 690) / 2], [hx + 12 * Math.sin(t * 5 + x), 690]], [0, 22, 10], "#0c0504", { clip: q, a1: 0.8 }); }
}
export function shot3(F, t) {
  if (!F.air.SG3_HEM) F.shader("SG3_HEM", HEM);
  F.sg2 ??= F.g.target(F.paint.w, F.paint.h);
  const n = Math.floor((t - HIT) / STEP), since = t - HIT - n * STEP, to = STEP - since;
  const steps = n + 1, thud = since < 0.3 && n >= 0 ? Math.exp(-since * 16) : 0, jolt = 15 * thud * Math.cos(since * 80);
  // left, right, left: the foot that is landing or about to, and the body leaning over it
  const footX = (i) => (i % 2 ? 740 : 590), fx = footX(Math.floor((t - HIT + 0.12) / STEP) + (t < HIT - 0.12 ? 1 : 0)), lean = -30 * Math.cos((Math.PI * (t - HIT)) / STEP);
  // how far the foot is out: down as it lands, gone again under the coat a quarter second on
  const out = n >= 0 && since < 0.3 ? 1 - ramp(0.2, 0.3, since) : n < 2 && to < 0.08 ? 1 - to / 0.08 : 0;
  sky(F, t, { sun: [1022, 176], y: 372 - 14 * t - jolt, zoom: 1.04 + 0.04 * t });
  sea(F, t, { yh: YH + jolt, camH: CAMH, r: 1e3, x: ((FX - 640) * FZ) / 760, z: FZ, sun: 1022, gold: 0.08 + 0.14 * steps, pulse: since * 11, amp: n >= 0 ? 1.7 * Math.exp(-since * 2.6) : 0 });
  F.g.draw(F.air.HK_COPY, F.paint, { uTex: keep(F) });
  // he comes nearer, mostly in the fifth of a second before each landing
  const near = 1 + 0.02 * ramp(0, 1.45, t) + 0.077 * [0, 1, 2].reduce((a, i) => a + smooth(i * STEP, i * STEP + HIT, t), 0);
  const grow = 0.62 * near, bob = 40 * Math.sin(Math.PI * Math.min(1, since / STEP)) - 34 * thud;
  const place = (dx, dy) => (x, y) => [700 + dx + lean + (x - 640) * grow, 206 + 50 * (near - 1) + dy + jolt - bob * 0.5 + (y - 200) * grow, grow];
  const held = { t: t * 2.4, yaw: -0.55, pitch: -0.24, roll: 0.05 + 0.002 * lean, look: [-6, 0], open: 0.55, a: [90, 660], b: [1210, 170] };
  const bust = (P) => H.portrait(P, { ...held, robe: true });
  const cam = { x: 640, y: 360, zoom: 1, roll: 0.045 };
  const tilt = 30 * Math.sin((Math.PI * (t - HIT)) / STEP), y = 604 + jolt - bob * 0.3, arch = 34 * out, foot = footX(Math.max(0, n));
  F.cels((P) => {
    P.fill(oval(1022, 190, 320), { col: [0.6, 0.35, 0.06], add: 1, soft: 290, wob: 0 });
    for (let i = 0; i < 12; i++) { const a = -3.3 + i * 0.34 + 0.05 * Math.sin(t + i), k = 0.02 + 0.016 * hash(i); P.fill([[1022 + 90 * Math.cos(a), 190 + 90 * Math.sin(a), 1], [1022 + 900 * Math.cos(a - k), 190 + 900 * Math.sin(a - k), 1], [1022 + 900 * Math.cos(a + k), 190 + 900 * Math.sin(a + k), 1]], { col: [0.3, 0.18, 0.04], add: 1, soft: 14, a1: 0.7, wob: 0 }); }
    // his shadow on the stone, and every line the landings have lit, from the toes toward the lens
    P.fill(oval(700, 626 + jolt, 420 * grow, 34), { col: "#010306", a1: 0.7, soft: 24, wob: 0 });
    for (let i = 0; i <= n; i++) {
      const k = i === n ? outCubic(ramp(0, 0.16, since)) : 1, [ex, ey] = [[120, 690], [640, 740], [300, 706]][i % 3], from = footX(i) - 10;
      const line = [0, 0.33, 0.66, 1].map((u) => [from + (ex - from) * u * k + 10 * Math.sin(u * 9 + i), 618 + (ey - 618) * u * k + jolt]), th = [6, 14, 22, 30].map((v) => v * (i === n ? 1 + Math.exp(-since * 8) : 0.75));
      P.line(line, th.map((v) => v * 2.2), [0.9, 0.42, 0.05], { add: 1, soft: 18, a1: 0.8 }); P.line(line, th, [2.7, 1.7, 0.4]); P.line(line, th.map((v) => v * 0.35), [3, 2.7, 1.6]);
    }
    if (out > 0) P.with((x, v) => [fx + x, 604 + jolt - 56 * (1 - out) + v * (1 - 0.14 * thud)], () => toes(P));
  }, cam);
  const main = F.paint; F.g.clear(F.sg2); F.paint = F.sg2;
  F.cels((P) => {
    P.with((x, v) => [x - 170, v + jolt - bob * 0.5], () => wind(P, t, 0));
    P.with(place(0, 0), () => { H.stones(P); H.spear(P, held); });
    robe(P, (x, v) => place(0, 0)(640 + (x - 640) * 1.14 * (0.91 + (0.2 * v) / 720), v), y, t);
    P.with(place(9, -8), () => bust(flat(P, "#ffa83a")));
    P.with(place(0, 0), () => bust(backlit(P, 0.24)));
  }, cam);
  F.paint = main; F.sky("SG3_HEM", { t, tex: F.sg2, b: [y, tilt, arch, foot], blend: "alpha" });
  F.cels((P) => {
    const x0 = 396, x1 = 1004, hem = Array.from({ length: 33 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 32; return [x, hemY(x, t, y, tilt, arch, foot) - 6]; });
    P.line(hem, hem.map(() => 26), INK); P.line(hem, hem.map(() => 17), [1.7, 1.05, 0.3]); P.line(hem.map(([x, v]) => [x, v - 3]), hem.map(() => 4), [2.8, 2.2, 0.9]);
    P.line(hem.map(([x, v]) => [x, v - 28]), hem.map(() => 6), GOLD);
    if (n >= 0 && since < 0.34) {
      const q = outCubic(since / 0.3), f = 1 - since / 0.34;
      for (let i = 0; i < 14; i++) { const d = i % 2 ? 1 : -1, x = foot + d * (80 + (50 + 190 * hash(i)) * q), v = 640 - 46 * hash(i + 3) * q + jolt; P.fill(oval(x, v, (16 + 26 * hash(i + 5)) * (0.5 + q), (10 + 10 * hash(i + 6)) * (0.5 + q), 9), { col: "#c9a060", col2: "#5a3a18", grad: [x, v - 20, x, v + 20], hard: 0.6, a1: 0.8 * f, soft: 5, wob: 2 }); }
      burst(P, since, foot, 630 + jolt, 14, 460, [2.6, 1.6, 0.3], n * 7 + 1);
    }
    for (const [x, v, s, r] of [[120, 170, 1.3, 0.7], [250, 330, 0.9, -1], [390, 130, 0.8, 2.2], [1190, 420, 1.3, 0.9], [1180, 90, 1.0, -0.5]]) H.leaf(P, x + 55 * t, v + 46 * t + 8 * Math.sin(3 * t + x), s, r + 1.6 * t);
    band(P, "r", 760);
  }, cam);
  soft(F, 8, 16, (P) => { H.leaf(P, 60 + 260 * t, 40 + 190 * t, 3.6, 0.4 + 2.4 * t); H.leaf(P, 1120 + 90 * t, 120 + 120 * t, 2.8, 3 - 2 * t); });
  return { ...LOOK, bloom: 0.5, vig: 0.5, flash: 0.1 * thud, flashC: [1, 0.85, 0.5] };
}
