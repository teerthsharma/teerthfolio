// Jujutsu Kaisen, Sukuna: Malevolent Shrine. The pup closes its eyes; four open. The sign, the shrine, the cleave: everything the
// schedule does not name is cut away from the attention matrix. Then the domain breaks and the pup is back on its dock.
import * as S from "../cast/sukuna.js";
import { shrine } from "../cast/shrine.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix, scale } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [650, 582]; // the pup in the plates
const RED = "#e0101c";
const HITS = [[1.55, 9], [2.62, 26], [4.75, 22, 0.35], [6.0, 14], [8.75, 12], [9.0, 12], [9.25, 16], [9.55, 34, 0.3], [11.35, 16], [11.6, 18], [11.85, 22], [12.1, 40, 0.35], [15.05, 30, 0.25]];

const storm = (F, t, cam = {}, k = 1) => F.sky("STORM", { t, a: RED, b: "#120206", k, ...cam });
const embers = (F, t, k = 1) => F.sky("EMBERS", { t, a: "#ff2a1c", k, blend: "add" });

// the seal in full: o goes to the head rig
function bust(P, t, o = {}) {
  const d = twos(t), rim = "#ff3a3a", breathe = 1.4 * Math.sin(t * 2.1);
  P.boil = Math.floor(t * 8) % 3;
  S.coatBack(P);
  S.head(P, { t: d, rim, dy: breathe, ...o });
  S.coat(P, { t: d, rim: "#8d2b45" });
  if (!o.noHands) P.with((x, y) => [x, y + breathe * 0.6], () => S.hands(P, o));
}
const place = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 720) * k, k];

// ---- the matrix: n x n blocks of ice; the schedule keeps a lower triangle with gaps
const N = 9, C = 52, MX = 640 - (N * C) / 2, MY = 78;
// the wall of blocks stands turned away to the right and leans over the lens
const wall = (x, y) => { const u = (x - 640) / 640, v = (y - 560) / 480, k = 1 / (1 + 0.42 * u - 0.1 * v); return [600 + (x - 640) * k * 1.08, 556 + (y - 560) * k * 1.06, k]; };
const kept = (r, c) => c <= r && (c === 0 || r - c < 2 || hash(r * 11 + c * 3) > 0.62);
const CUT = (r, c) => 9.0 + 0.62 * hash(r * 7 + c * 13); // when a block is cut
function matrix(P, t) {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = MX + c * C, y = MY + r * C, k = kept(r, c), age = t - CUT(r, c), s = C - 5, dd = 9;
    const face = (q, dx = 0, dy = 0, a = 0) => { const X = x + s / 2, Y = y + s / 2, cs = Math.cos(a), sn = Math.sin(a); return q.map(([u, v]) => { const px = u - s / 2, py = v - s / 2; return [X + px * cs - py * sn + dx, Y + px * sn + py * cs + dy, 1]; }); };
    if (k || age < 0) {
      const g = k ? smooth(9.7, 10.3, t) : 0, top = k ? mix2("#bfeaf2", [1.0, 1.35, 1.5], g) : "#8fb6c4";
      P.fill(face([[0, 0], [dd, -dd], [s + dd, -dd], [s, 0]]), { col: scale("#e9fbff", k ? 1 : 0.7), ink: "#06212e", inkW: 1.6, wob: 0.3 });
      P.fill(face([[s, 0], [s + dd, -dd], [s + dd, s - dd], [s, s]]), { col: k ? "#3a94b4" : "#335a6c", ink: "#06212e", inkW: 1.6, wob: 0.3 });
      P.fill(face([[0, 0], [s, 0], [s, s], [0, s]]), { col: top, col2: k ? "#6cc4da" : "#54798a", grad: [x, y, x + s, y + s], hard: 0.8, jag: 5, ink: "#06212e", inkW: 2, wob: 0.3, rim: "#ff4a4a", rimW: 3, rimDir: [-0.8, 0.5] });
      P.line([[x + 6, y + 14], [x + 14, y + 6]], [0, 3, 0], "#ffffff", { a1: 0.9 });
    } else if (age < 1.4) {
      const a = 1 + hash(r + c * 5), sl = 7 * outCubic(age * 8), f = 520 * age * age * a, dir = hash(r * 3 + c) > 0.5 ? 1 : -1;
      const o = { ink: "#06212e", inkW: 1.8, wob: 0.3 };
      P.fill(face([[0, 0], [s, 0], [0, s]], -sl - 40 * age * a, f - 60 * age * a - sl, -dir * age * 2.4 * a), { ...o, col: "#9cc3d0" });
      P.fill(face([[s, 0], [s, s], [0, s]], sl + 60 * age * a, f + sl, dir * age * 3 * a), { ...o, col: "#5d8797" });
    }
  }
}
const mix2 = (a, b, k) => scale(a, 1).map((v, i) => mix(v, b[i], k));

function skulls(P, y, n, k, seed, col = "#2a080c", edge = "#a2222a") {
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 1360 - 40 + 30 * (hash(i + seed) - 0.5), r = k * (16 + 13 * hash(i + seed + 9)), Y = y + 26 * k * hash(i + seed + 30) - 46 * k * Math.abs(x / 640 - 1) ** 2, a = (hash(i + seed + 60) - 0.5) * 0.9;
    const q = (pts) => pts.map(([u, v, c]) => [x + r * (u * Math.cos(a) - v * Math.sin(a)), Y + r * (u * Math.sin(a) + v * Math.cos(a)), c]);
    P.fill(q([[-1, -0.1], [-0.75, -0.8], [0, -1.05], [0.75, -0.8], [1, -0.1], [0.72, 0.5], [0.55, 1.1], [-0.55, 1.1], [-0.72, 0.5]]), { col, ink: "#080204", inkW: 2.2 * k, rim: edge, rimW: 4.5 * k, rimDir: [0.25, -0.95], tex: 0.5 });
    for (const s of [-1, 1]) P.fill(q([[s * 0.42 - 0.24, 0.05], [s * 0.42, -0.2], [s * 0.42 + 0.24, 0.05], [s * 0.42, 0.3]]), { col: "#080204" });
    P.fill(q([[-0.12, 0.5], [0, 0.26], [0.12, 0.5]]), { col: "#080204" });
    for (const u of [-0.3, -0.1, 0.1, 0.3]) P.line(q([[u, 0.72], [u, 1.05]]), [1.6 * k, 1.6 * k], "#080204");
  }
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its dock; it shuts its eyes, the air goes red
  [0, (F, t) => {
    const k = smooth(0.15, 1.2, t), z = mix(1, 2.5, inCubic(t / 1.25) * 0.75 + 0.25 * k);
    F.sky("PLATE", { t, tex: F.plate(t), a: "#ff2020", aa: 1.05 * smooth(0.25, 1.2, t), b: [PUP[0], PUP[1], 0, 0], x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 20, k), zoom: z });
    embers(F, t, smooth(0.5, 1.2, t));
    return { bloom: 0.5, bars: 0.11 * k, fade: smooth(1.08, 1.24, t) };
  }],
  // black. four eyes
  [1.25, (F, t) => {
    const d = twos(t), open = outBack(ramp(1.5, 1.68, d)), low = outBack(ramp(1.75, 1.9, d)), cam = { x: 640, y: 212 - 4 * (t - 1.25), zoom: mix(3.3, 3.7, ramp(1.25, 2.2, t)) };
    storm(F, t, cam, 0.35);
    F.cels((P) => { P.with((x, y) => [x, y], () => S.head(P, { t: d, open: Math.max(0.02, open), low: Math.max(0.02, low), grin: 0, glow: 1 + 1.6 * Math.exp(-Math.max(0, t - 1.6) * 5), brow: -3 })); }, cam);
    embers(F, t);
    return { bars: 0.13, fade: 1 - smooth(1.27, 1.5, t), bloom: 1.2, tint: [1, 0.8, 0.8] };
  }],
  // the hands come together
  [2.2, (F, t) => {
    const meet = 2.62, apart = 170 * (1 - inCubic(ramp(2.2, meet, twos(t, 24)))), cam = { x: 640, y: 470 + 8 * ramp(meet, 3.1, t), zoom: 1.95 - 0.12 * outCubic((t - meet) * 3), roll: -0.03 };
    storm(F, t, cam);
    F.cels((P) => { bust(P, t, { grin: 0, apart }); slash(P, t - meet, 640, 420, Math.PI / 2, 900, 9); burst(P, t - meet, 640, 440, 26, 420, "#ffd0c8", 7); }, cam);
    if (t > meet) F.sky("SPEED", { t, a: "#ffffff", aa: 0.85 * (1 - ramp(2.75, 3.0, t)), b: [640, 330, 0.25, 0], blend: "over" });
    embers(F, t);
    return { flash: t > meet && t < meet + 0.05 ? 0.9 : 0, neg: t >= meet + 0.05 && t < meet + 0.13 ? 1 : 0, bars: 0.1, zoomBlur: 0.12 * Math.exp(-Math.max(0, t - meet) * 9) * (t > meet) };
  }],
  // the bust: "Domain Expansion", the shrine climbs behind it, the grin arrives
  [3.1, (F, t) => {
    const up = outCubic(ramp(4.0, 5.1, t)), z = mix(1.0, 1.13, ramp(3.1, 6, t)), bg = { x: 640, y: 350, zoom: 1 + (z - 1) * 0.4 }, cam = { x: 640, y: 350 - 20 * ramp(3.1, 6, t), zoom: z };
    storm(F, t, bg, 0.5 + 0.6 * up);
    F.cels((P) => P.with((x, y) => [x, y + 430 * (1 - up)], () => shrine(P, { t })), bg);
    F.sky("MIST", { t, a: "#5c0a10", aa: 0.8, b: [0, 0, 420, 0.9], ...bg, blend: "over" });
    F.cels((P) => bust(P, t, { grin: smooth(4.55, 4.8, twos(t)), pitch: mix(0.1, 0, smooth(4.3, 4.8, t)), glow: 1 + 0.5 * smooth(4.5, 4.8, t), wind: 1 + 1.4 * up }), cam);
    embers(F, t, 0.5 + up);
    return { bars: 0.07 };
  }],
  // the wide: a lake of blood, the mountain of skulls, the seal small under its shrine
  [6.0, (F, t) => {
    const u = ramp(6, 8.2, t), cam = { x: 640, y: mix(330, 350, u), zoom: mix(1.16, 1.0, outCubic(u)) };
    storm(F, t, { ...cam, zoom: 1 }, 1.1);
    F.cels((P) => { P.with((x, y) => [640 + (x - 640) * 1.12, 30 + y * 1.0], () => shrine(P, { t, edge: "#ff4a44", tile: "#5a141b" })); }, cam);
    F.sky("MIST", { t, a: "#7c0d14", aa: 0.7, b: [0, 0, 440, 1.2], ...cam, blend: "over" });
    F.sky("LAKE", { t, a: RED, b: [470, 640, 560, Math.max(0, t - 6.0)], ...cam, blend: "over" });
    F.cels((P) => { skulls(P, 512, 27, 0.62, 3, "#1d0609", "#7c1a20"); P.with(place(640, 600, 0.42), () => bust(P, t, { wind: 2.2 })); skulls(P, 588, 19, 1.1, 40); skulls(P, 690, 14, 1.9, 80, "#12040a", "#5c1218"); }, cam);
    embers(F, t, 1.3);
    return { bloom: 1.15 };
  }],
  // the matrix, whole. Then the cuts
  [8.2, (F, t) => {
    const cam = { x: 650 + 6 * (t - 8.2), y: 330, zoom: mix(1.04, 1.12, ramp(8.2, 11, t)), roll: 0.02 };
    storm(F, t, cam, 0.7);
    F.cels((P) => { P.fill([[-100, 548, 1], [1400, 520, 1], [1400, 900, 1], [-100, 900, 1]], { col: "#19060a", tex: 0.7 }); P.fill([[MX - 90, 566], [640, 545], [MX + N * C - 20, 552], [860, 575], [640, 596], [380, 600]], { col: "#050103", a1: 0.7, soft: 12 }); P.with(wall, () => matrix(P, twos(t, 24))); }, cam);
    F.cels((P) => {
      for (let i = 0; i < 26; i++) { const t0 = i < 3 ? 8.75 + i * 0.25 : 9.5 + 0.034 * (i - 3); slash(P, t - t0, 640 + 420 * (hash(i) - 0.5), 320 + 300 * (hash(i + 20) - 0.5), (hash(i + 40) - 0.5) * 2.6 + (i % 2 ? 0.8 : -0.8), 1100 + 700 * hash(i + 60), i < 3 ? 9 : 4 + 8 * hash(i + 80)); }
      burst(P, t - 9.55, 640, 320, 40, 620, "#bfeaf2", 3);
    }, cam);
    embers(F, t);
    return { neg: (t >= 9.0 && t < 9.05) || (t >= 9.55 && t < 9.68) ? 1 : 0, flash: t >= 9.68 && t < 9.72 ? 1 : 0, flashC: [1, 0.9, 0.86], tint: t > 9.8 ? [0.9, 0.97, 1.02] : [1, 1, 1] };
  }],
  // the eyes and the teeth, very close
  [10.9, (F, t) => {
    const cam = { x: 652, y: 262, zoom: mix(2.35, 2.65, outCubic((t - 10.9) / 1.1)), roll: 0.05 };
    storm(F, t, { ...cam, zoom: 1.4 });
    F.cels((P) => bust(P, t, { yaw: -0.16, pitch: 0.05, grin: 1, glow: 1.8, wind: 2.5, brow: -2, noHands: true }), cam);
    F.cels((P) => { for (let i = 0; i < 3; i++) slash(P, t - (11.35 + i * 0.25), 640, 350 + 60 * (i - 1), [0.5, -0.62, 0.12][i], 1700, 13); });
    F.sky("SPEED", { t, a: "#ff3b3b", aa: 0.5, b: [640, 360, 0.55, 0], blend: "over" });
    embers(F, t, 1.6);
    return { bars: 0.13, bloom: 1.2 };
  }],
  // the cleave: the frame itself is cut
  [12.05, (F, t) => {
    const a = t - 12.05, cam = { x: 640, y: 350, zoom: 1.05 + 0.02 * a };
    if (a < 0.17) { F.cels((P) => { P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: a < 0.09 ? "#f4ece6" : "#0a0204" }); for (let i = 0; i < 9; i++) P.line([[-60, 90 + 640 * hash(i) - 100], [640, 360 + 260 * (hash(i + 7) - 0.5)], [1340, 90 + 640 * hash(i + 3)]], [0, 30 + 40 * hash(i + 5), 0], a < 0.09 ? "#0a0204" : i % 2 ? RED : "#f4ece6"); }); return { grain: 0.06, bloom: 0 }; }
    storm(F, t, cam, 1.3);
    F.cels((P) => { P.with((x, y) => [640 + (x - 640) * 1.12, 20 + y], () => shrine(P, { t, edge: "#ff4a44", tile: "#5a141b" })); }, cam);
    F.sky("LAKE", { t, a: RED, b: [470, 640, 560, a + 0.2], ...cam, blend: "over" });
    F.cels((P) => { P.with(place(640, 640, 0.5), () => bust(P, t, { wind: 3, glow: 1.6 })); skulls(P, 640, 17, 1.4, 12); for (let i = 0; i < 40; i++) slash(P, t - 12.22 - 0.028 * i, 1280 * hash(i + 200), 660 * hash(i + 230), (hash(i + 260) - 0.5) * 3, 500 + 1100 * hash(i + 290), 3 + 9 * hash(i + 320)); }, cam);
    embers(F, t, 1.6);
    return { bloom: 1.2, zoomBlur: 0.1 * Math.exp(-(a - 0.17) * 6) };
  }],
  // it is done: the head turns, the smile closes
  [13.5, (F, t) => {
    const u = ramp(13.5, 15.05, t), bg = { x: 640, y: 330, zoom: 1.25 }, cam = { x: 640 + 14 * u, y: 268, zoom: mix(1.62, 1.7, u) }, white = inCubic(ramp(14.7, 15.05, t));
    storm(F, t, bg, 0.6);
    F.cels((P) => shrine(P, { t }), bg);
    F.sky("MIST", { t, a: "#4c080d", aa: 0.85, b: [0, 0, 400, 1], ...bg, blend: "over" });
    F.cels((P) => bust(P, t, { yaw: mix(-0.05, 0.3, smooth(13.6, 14.3, twos(t))), pitch: 0.06, grin: 1 - smooth(14.0, 14.5, twos(t)), open: 1 - 0.85 * smooth(14.4, 14.75, twos(t)), low: 1 - smooth(14.3, 14.6, twos(t)), wind: 1.2, noHands: true }), cam);
    F.cels((P) => { // cracks of daylight run through the domain
      for (let i = 0; i < 13; i++) { const g = outCubic(ramp(14.55 + 0.03 * i, 14.8 + 0.03 * i, t)); if (g <= 0) continue; const a = i * 0.483 + hash(i) * 0.3; let x = 640, y = 330; const q = [[x, y, 1]]; for (let k = 0; k < 7; k++) { const L = 120 * g; x += Math.cos(a + (hash(i * 9 + k) - 0.5) * 1.3) * L; y += Math.sin(a + (hash(i * 9 + k) - 0.5) * 1.3) * L; q.push([x, y, 1]); } P.line(q, [3.4, 2.6, 0], [1.6, 2.2, 2.6], { wob: 0 }); for (const j of [2, 4]) if (q[j]) P.line([q[j], [q[j][0] + 70 * g * Math.cos(a + 1.1), q[j][1] + 70 * g * Math.sin(a + 1.1), 1], [q[j][0] + 130 * g * Math.cos(a + 0.8), q[j][1] + 130 * g * Math.sin(a + 0.8)]], [1.8, 1.4, 0], [1.6, 2.2, 2.6], { wob: 0 }); }
    });
    embers(F, t);
    return { bars: 0.07, flash: white, flashC: [0.92, 0.98, 1], bloom: 1 + white * 2 };
  }],
  // daylight. The seal's shape burns down to the pup, and the world is the world
  [15.05, (F, t) => {
    const a = t - 15.05, k = smooth(0.12, 0.75, a), z = mix(1.5, 1, smooth(0.5, 1.7, a)), cam = { x: mix(PUP[0], 640, smooth(0.5, 1.7, a)), y: mix(PUP[1] - 110, 360, smooth(0.5, 1.7, a)), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.4)), aa: 0, ...cam });
    if (k < 1) F.cels((P) => { // the character as pure light, shrinking onto the pup
      const s = mix(0.62, 0.12, k), glow = 1 - smooth(0.7, 1, k), x = PUP[0], y = mix(720, 640, k);
      P.fill([[x - 260 * s, y - 10], [x - 190 * s, y - 330 * s], [x, y - 700 * s], [x + 190 * s, y - 330 * s], [x + 260 * s, y - 10]], { col: [1.4, 1.7, 1.9], add: 0.6, soft: 90 * s + 20, a1: glow });
      P.with(place(x, y, s), () => { for (const q of S.SILHOUETTE) P.fill(q, { col: [2, 2.1, 2.2], a1: glow, wob: 6 }); });
    }, cam);
    F.cels((P) => { // the domain's last splinters fall away
      for (let i = 0; i < 46; i++) { const h = hash(i), v = 200 + 700 * hash(i + 9), an = hash(i + 5) * 6.283, d = v * outCubic(a * 0.9), X = 640 + Math.cos(an) * d, Y = 340 + Math.sin(an) * d * 0.7 + 420 * a * a, r = (12 + 60 * h * h) * (1 - ramp(0.2, 1.3, a)), th = an + a * 5 * (h - 0.5); if (r > 1) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.45 * Math.cos(th + 1.5), Y + r * 0.45 * Math.sin(th + 1.5), 1], [X - r * (0.6 + h) * Math.cos(th + 0.2), Y - r * (0.6 + h) * Math.sin(th + 0.2), 1], [X + r * 0.3 * Math.cos(th - 1.9), Y + r * 0.3 * Math.sin(th - 1.9), 1]], { col: "#5c0a12", col2: "#1a0306", grad: [X - r, Y - r, X + r, Y + r], hard: 0.9, rim: "#ff5a50", rimW: 3, rimDir: [-0.6, -0.8], wob: 0 }); }
    });
    return { flash: 1 - smooth(0, 0.35, a), flashC: [0.92, 0.98, 1], bloom: 0.9 * (1 - smooth(0.2, 0.9, a)), vig: 0, grain: 0.03 * (1 - smooth(0.4, 1.2, a)), fringe: 0, sat: 1, knee: 1.05 };
  }],
];

export const load = (F) => F.loadPlates("pr-triton-kernels-22");
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  const [sx, sy] = t > 15.7 ? [0, 0] : shake(t, HITS);
  F.jolt = [sx, sy];
  F.end({ t, ...SHOTS[i][1](F, t) });
}
