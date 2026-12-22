// Jujutsu Kaisen, Sukuna: Malevolent Shrine. The pup closes its eyes; four open. The sign, the shrine, the cleave: everything the
// schedule does not name is cut away from the attention matrix. Then the domain breaks and the pup is back on its dock.
import * as S from "../cast/sukuna.js";
import { shrine } from "../cast/shrine.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [650, 582]; // the pup in the plates
const RED = "#e0101c";
const HITS = [[1.55, 9], [2.62, 26], [4.75, 22, 0.35], [6.0, 14], [8.75, 12], [9.0, 12], [9.25, 16], [9.55, 34, 0.3], [10.45, 20, 0.25], [11.35, 16], [11.6, 18], [11.85, 22], [12.1, 40, 0.35], [12.8, 16], [13.2, 22, 0.25], [15.05, 30, 0.25]];

const storm = (F, t, cam = {}, k = 1) => F.sky("STORM", { t, a: RED, b: "#120206", k, ...cam });
const embers = (F, t, k = 1) => F.sky("EMBERS", { t, a: "#ff2a1c", k, blend: "add" });

// the seal in full: o goes to the head rig; hy drops the hands, sq clenches them, lock laces the fingers
function bust(P, t, o = {}) {
  const d = twos(t), rim = "#ff3a3a", breathe = 1.4 * Math.sin(t * 2.1), { hy = 0, sq = 0 } = o;
  P.boil = Math.floor(t * 8) % 3;
  S.coatBack(P);
  S.head(P, { t: d, rim, dy: breathe, ...o });
  S.coat(P, { t: d, rim: "#8d2b45" });
  if (!o.noHands) P.with((x, y) => [640 + (x - 640) * (1 - sq), y + breathe * 0.6 + hy], () => S.hands(P, o));
}
const place = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 720) * k, k];
// a bust acting: keys are [time, lean, crouch, hips]
const acting = (P, t, keys, draw, o = {}) => P.with(act(t, { x: 640, foot: 760, top: 0, keys, ...o }), draw);

// a cleave: a tapered wedge, white edge round a black core. Two drawings: it lands, it opens, it is gone
function cut(P, t, t0, x, y, ang, len, w) {
  const d = Math.floor((t - t0) * 12 + 1e-6);
  if (t < t0 || d > 1) return;
  const c = Math.cos(ang), s = Math.sin(ang);
  const lens = (a, b, wd) => { const at = (u, v, k) => { const m = (mix(a, b, u) - 0.5) * len; return [x + c * m - s * v, y + s * m + c * v, k]; }; return [at(0, 0, 1), at(0.3, wd * 0.6), at(0.68, wd), at(1, 0, 1), at(0.68, -wd * 0.34), at(0.3, -wd * 0.26)]; };
  const [b, k, core] = d ? [1, 1.15, 0.74] : [0.72, 0.85, 0.4];
  P.fill(lens(0, b, w * k), { col: [1.25, 1.2, 1.2], wob: 0 });
  P.fill(lens(0.05, b - 0.04, w * k * core), { col: "#050103", wob: 0 });
}

// ---- the matrix: a monolith of n x n blocks; the schedule keeps a lower triangle with gaps
const N = 9, C = 52, MX = 640 - (N * C) / 2, MY = 78, BASE = MY + N * C;
const DX = -40, DY = -24; // its thickness, seen up and to the left
const WEDGE = 9.8, BREAK = 10.05, FALL = 12.8;
// the wall of blocks stands turned away to the right and leans over the lens
const wall = (x, y) => { const u = (x - 640) / 640, v = (y - 560) / 480, k = 1 / (1 + 0.42 * u - 0.1 * v); return [600 + (x - 640) * k * 1.08, 556 + (y - 560) * k * 1.06, k]; };
const kept = (r, c) => c <= r && (c === 0 || r - c < 2 || hash(r * 11 + c * 3) > 0.62);
const leaves = (r, c) => (kept(r, c) ? FALL + 0.018 * (N - 1 - r) + 0.1 * hash(r * 5 + c) : c > r ? BREAK + 0.16 * hash((r >> 1) * 13 + (c >> 1) * 3) : 9.95 + 0.3 * hash(r * 7 + c * 13));
const present = (r, c, t) => r >= 0 && r < N && c >= 0 && c < N && t < leaves(r, c);
const body = (r, c, t) => (t >= WEDGE && c > r ? 1 : 0); // the half above the diagonal slides off as one before it breaks
const CUTS = [[8.75, 640, 250, 0.32, 640, 16], [9.0, 610, 390, -0.55, 620, 16], [9.25, 700, 300, 1.32, 600, 18], [9.5, 640, 312, Math.PI / 4, 860, 30], [9.62, 560, 230, -0.22, 560, 14], [9.75, 720, 420, 0.1, 500, 14], [9.875, 600, 330, -1.2, 620, 14], [10.0, 660, 200, 0.62, 560, 14], [10.15, 560, 420, -0.4, 520, 13]];
const INKS = "#071218";

// a thick piece of the monolith: any outline, extruded
function prism(P, pts, x, y, ang, col, col2) {
  const c = Math.cos(ang), s = Math.sin(ang), q = pts.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]);
  const o = { ink: INKS, inkW: 3.4, wob: 0.6, tex: 0.6 };
  // only the sides that face the depth show: the upward ones catch the light
  q.forEach((p, i) => { const n = q[(i + 1) % q.length], nx = n[1] - p[1], ny = p[0] - n[0]; if (nx * DX + ny * DY > 0) P.fill([p, n, [n[0] + DX * 0.7, n[1] + DY * 0.7, 1], [p[0] + DX * 0.7, p[1] + DY * 0.7, 1]], { ...o, col: ny < -Math.abs(nx) * 0.7 ? "#dceef2" : "#2c4450" }); });
  const R = Math.max(...pts.map(([u, v]) => Math.hypot(u, v)));
  P.fill(q, { ...o, col, col2, grad: [x - R * 0.6, y - R * 0.8, x + R * 0.6, y + R * 0.8], hard: 0.65, jag: 20, rim: "#ff5a50", rimW: 3, rimDir: [0.9, 0.3] });
}
// gravity, then the floor: it lands and lies there
function fall(age, x, y, vx, floor, spin) {
  const g = 2600, u = Math.min(Math.max(0, age), Math.sqrt((2 * Math.max(0, floor - y)) / g));
  return [x + vx * u, y + 0.5 * g * u * u, spin * u];
}
function dust(P, age, x, y, r, seed) {
  if (age < 0 || age > 1.1) return;
  const R = r * (0.35 + 0.65 * outCubic(age / 0.45)) * (1 - 0.8 * smooth(0.55, 1.1, age)), up = 26 * age;
  const lumps = [[-1.15, 0.05, 0.5], [-0.55, -0.28, 0.72], [0.15, -0.45, 0.86], [0.82, -0.18, 0.66], [1.35, 0.1, 0.42]].map(([u, v, k], i) => [x + u * R * (1 + 0.4 * age), y + v * R - up * (1 + v), R * k * (0.85 + 0.3 * hash(seed + i))]);
  const ball = (cx, cy, rr, o) => P.fill(Array.from({ length: 12 }, (_, i) => [cx + rr * Math.cos(i * 0.5236), cy + rr * 0.82 * Math.sin(i * 0.5236)]), o);
  for (const [cx, cy, rr] of lumps) ball(cx, cy, rr + 3.5, { col: "#1c0a10", wob: 2 });
  for (const [cx, cy, rr] of lumps) ball(cx, cy, rr, { col: "#5c414b", wob: 2 });
  for (const [cx, cy, rr] of lumps) ball(cx - rr * 0.14, cy - rr * 0.22, rr * 0.66, { col: "#93767e", wob: 3 });
}
function stone(P, x, y, t, r, c) {
  const s = C, me = body(r, c, t), open = (i, j) => !present(i, j, t) || body(i, j, t) !== me;
  const o = { ink: INKS, inkW: 3, wob: 0.5, tex: 0.7 };
  if (open(r - 1, c)) P.fill([[x, y, 1], [x + s, y, 1], [x + s + DX, y + DY, 1], [x + DX, y + DY, 1]], { ...o, col: "#e2f2f5" });
  if (open(r, c - 1)) P.fill([[x, y, 1], [x + DX, y + DY, 1], [x + DX, y + s + DY, 1], [x, y + s, 1]], { ...o, col: "#3d5a68" });
  P.fill([[x - 0.5, y - 0.5, 1], [x + s + 0.5, y - 0.5, 1], [x + s + 0.5, y + s + 0.5, 1], [x - 0.5, y + s + 0.5, 1]], { col: "#a6c1c9", col2: "#56727e", grad: [MX + 40, MY - 30, MX + 420, BASE + 30], hard: 0.7, jag: 34, tex: 0.75, wob: 0 });
  // engraved seams, chips
  if (!open(r, c + 1)) { P.line([[x + s, y], [x + s, y + s]], [2.2, 2.2], "#29424d", { a1: 0.85 }); P.line([[x + s + 2.4, y + 2], [x + s + 2.4, y + s - 2]], [1.4, 1.4], "#d5ebf0", { a1: 0.5 }); }
  if (!open(r + 1, c)) P.line([[x, y + s], [x + s, y + s]], [2.2, 2.2], "#29424d", { a1: 0.85 });
  const h = hash(r * 17 + c * 5);
  if (t >= 8.8 + h * 0.8 && h > 0.72) P.line([[x + s * h, y, 1], [x + s * (h - 0.16), y + s * 0.3, 1], [x + s * (h - 0.05), y + s * 0.48, 1], [x + s * (h - 0.3), y + s * 0.78, 1]], [4, 2.6, 0], INKS);
  else if (h < 0.12) P.line([[x + 10 + 60 * h, y + 14], [x + 22 + 60 * h, y + 10], [x + 30 + 60 * h, y + 13]], [0, 3.6, 0], "#3a545f");
}
function outline(P, x, y, t, r, c) {
  const s = C, me = body(r, c, t), open = (i, j) => !present(i, j, t) || body(i, j, t) !== me;
  const edge = (a, b) => P.line([a, b], [6.5, 6.5], INKS);
  if (open(r - 1, c)) edge([x, y], [x + s, y]);
  if (open(r + 1, c)) edge([x, y + s], [x + s, y + s]);
  if (open(r, c - 1)) edge([x, y], [x, y + s]);
  if (open(r, c + 1)) { edge([x + s, y], [x + s, y + s]); P.line([[x + s - 5.5, y + 3], [x + s - 5.5, y + s - 3]], [3, 3], "#ff5a50"); }
}
function matrix(P, t) {
  const slide = 30 * inCubic(ramp(WEDGE, BREAK, t));
  // bottom row first and right to left, so every face is covered by the block in front of it
  for (const half of [0, 1]) for (const draw of [stone, outline]) for (let r = N - 1; r >= 0; r--) for (let c = N - 1; c >= 0; c--) {
    if ((c > r ? 1 : 0) !== half || !present(r, c, t)) continue;
    const d = body(r, c, t) ? slide : 0;
    draw(P, MX + c * C + d, MY + r * C + d, t, r, c);
  }
  // the great cracks run out from where each cut bit; the scar stays until the stone parts
  if (t < WEDGE) CUTS.slice(0, 4).forEach(([t0, x, y, ang, len], i) => {
    if (t < t0 + 1 / 12) return;
    const c = Math.cos(ang), s = Math.sin(ang), L = i === 3 ? 325 : len * 0.34;
    P.line([[x - c * L, y - s * L], [x, y], [x + c * L, y + s * L]], [0, i === 3 ? 13 : 10, 0], INKS);
    P.line([[x - c * L * 0.8 + 3, y - s * L * 0.8 + 4], [x + 3, y + 4], [x + c * L * 0.8 + 3, y + s * L * 0.8 + 4]], [0, 2.6, 0], "#eafaff");
    for (const side of [-1, 1]) { const q = [[x, y, 1]]; let X = x, Y = y; for (let k = 0; k < 4; k++) { X += -s * side * 26 + c * 44 * (hash(i * 9 + k) - 0.5); Y += c * side * 26 + s * 44 * (hash(i * 9 + k + 4) - 0.5); q.push([X, Y, 1]); } P.line(q, [4.5, 2.6, 0], INKS); }
  });
  // what has left it: prisms along the same diagonal cut planes, then whole blocks
  for (let gr = 0; gr < 5; gr++) for (let gc = 0; gc < 5; gc++) {
    const cells = [0, 1, 2, 3].map((i) => [gr * 2 + (i >> 1), gc * 2 + (i & 1)]).filter(([r, c]) => r < N && c < N && c > r);
    if (!cells.length) continue;
    const h = hash(gr * 13 + gc * 3), age = t - BREAK - 0.16 * h, mr = cells.reduce((v, q) => v + q[0], 0) / cells.length, mc = cells.reduce((v, q) => v + q[1], 0) / cells.length;
    if (age < 0) continue;
    const x = MX + mc * C + C / 2 + 30, y = MY + mr * C + C / 2 + 30, [X, Y, A] = fall(age, x, y, (gc - gr - 1.2) * 34 + (h - 0.5) * 60, BASE - 40 + 56 * h, (h - 0.5) * 2.6);
    const W = (Math.max(...cells.map((q) => q[1])) - Math.min(...cells.map((q) => q[1])) + 1) * C / 2, H = (Math.max(...cells.map((q) => q[0])) - Math.min(...cells.map((q) => q[0])) + 1) * C / 2;
    const j = (i) => 26 * (hash(gr * 31 + gc * 17 + i) - 0.5);
    prism(P, [[-W, -H], [j(0), -H + j(1)], [W, -H], [W + j(2), j(3)], [W, H], [j(4), H + j(5)], [-W, H], [-W + j(6), j(7)]], X, Y, A, "#a6c1c9", "#4a6672");
    const ca = Math.cos(A), sa = Math.sin(A), at = (u, v) => [X + u * ca - v * sa, Y + u * sa + v * ca, 1];
    if (W > C / 2) P.line([at(j(0), -H + j(1)), at(j(3) * 0.4, j(2) * 0.4), at(j(4), H + j(5))], [1.4, 3.6, 1.4], "#1d333d");
    if (H > C / 2) P.line([at(-W + j(6), j(7)), at(j(3) * 0.4, j(2) * 0.4), at(W + j(2), j(3))], [1.4, 3.6, 1.4], "#1d333d");
  }
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const t0 = leaves(r, c), age = t - t0;
    if (c > r && !kept(r, c)) continue;
    if (age < 0) continue;
    const h = hash(r * 3 + c), x = MX + c * C + C / 2, y = MY + r * C + C / 2, floor = BASE - 14 + 46 * hash(r + c * 9);
    if (kept(r, c)) {
      const [X, Y, A] = fall(age, x, y, (h - 0.45) * 240, floor, (h - 0.5) * 5);
      prism(P, [[-25, -25], [25, -25], [25, 25], [-25, 25]], X, Y, A, "#a6c1c9", "#56727e");
      continue;
    }
    if (h < 0.55) { const [X, Y, A] = fall(age, x, y, (h - 0.3) * 200, floor, (h - 0.3) * 7); prism(P, [[-26, -26], [6, -22], [26, -26], [26, 26], [-12, 20], [-26, 26]], X, Y, A, "#8fadb7", "#4a6672"); continue; }
    for (const k of [0, 1]) {
      const g = hash(r * 13 + c * 7 + k), u = k ? 9 : -9, [X, Y, A] = fall(age, x + u, y + u, (k ? 1 : -0.6) * (40 + 150 * g), floor + 16 * g, (k ? 1 : -1) * (2 + 4 * g));
      prism(P, k ? [[20, -38], [20, 20], [-38, 20]] : [[-20, -20], [38, -20], [-20, 38]], X, Y, A, k ? "#7d9ca6" : "#b4ced6", "#4a6672");
    }
  }
  [[0, 40, 62], [1, 130, 34], [2, 236, 52], [3, 318, 30], [4, 400, 70], [5, 486, 44]].forEach(([i, x, r]) => dust(P, t - 10.33 - 0.07 * ((i * 5) % 6), MX + x, BASE + 30 + 18 * hash(i), r, i * 7));
  [[0, 10, 80], [1, 150, 52], [2, 290, 96], [3, 420, 62], [4, 500, 84]].forEach(([i, x, r]) => dust(P, t - FALL - 0.3 - 0.07 * ((i * 3) % 5), MX + x, BASE + 26, r, i * 11 + 100));
}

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
    F.cels((P) => { P.with(act(t, { x: 640, foot: 560, top: 90, snap: 4, keys: [[0, 0, 0.035, 0], [1.5, -0.025, -0.01, 0], [1.95, 0.04, 0.012, 0]] }), () => S.head(P, { t: d, open: Math.max(0.02, open), low: Math.max(0.02, low), grin: 0, glow: 1 + 1.6 * Math.exp(-Math.max(0, t - 1.6) * 5), pitch: mix(0.14, -0.02, smooth(1.5, 1.85, d)), brow: -3 })); }, cam);
    embers(F, t);
    return { bars: 0.13, fade: 1 - smooth(1.27, 1.5, t), bloom: 1.2, tint: [1, 0.8, 0.8] };
  }],
  // the hands come up, and the fingers lock
  [2.2, (F, t) => {
    const meet = 2.62, d = twos(t, 24), up = inCubic(ramp(2.2, meet, d)), apart = 190 * (1 - up), lock = d < meet ? 0.45 * up : d < meet + 0.083 ? 0.72 : 1;
    const cam = { x: 640, y: 470 + 8 * ramp(meet, 3.1, t), zoom: 1.95 - 0.12 * outCubic((t - meet) * 3), roll: -0.03 };
    storm(F, t, cam);
    F.cels((P) => { acting(P, t, [[0, 0, 0, 0], [2.625, 0, 0.055, 0], [2.9, 0, 0.022, 0]], () => bust(P, t, { grin: 0, open: 0.5, low: 0.4, pitch: 0.12, apart, lock, hy: 130 * (1 - outCubic(ramp(2.2, meet, d))) - 14 * ramp(meet, meet + 0.08, d) * (1 - ramp(2.8, 3.0, d)) }), { snap: 4 }); burst(P, t - meet, 640, 440, 26, 420, "#ffd0c8", 7); }, cam);
    if (t > meet) F.sky("SPEED", { t, a: "#ffffff", aa: 0.85 * (1 - ramp(2.75, 3.0, t)), b: [640, 330, 0.25, 0], blend: "over" });
    embers(F, t);
    return { flash: t > meet && t < meet + 0.05 ? 0.9 : 0, neg: t >= meet + 0.05 && t < meet + 0.13 ? 1 : 0, bars: 0.1, zoomBlur: 0.12 * Math.exp(-Math.max(0, t - meet) * 9) * (t > meet) };
  }],
  // "Domain Expansion": the head bowed over the sign, the words barely open the mouth
  [3.1, (F, t) => {
    const d = twos(t), z = mix(1.22, 1.3, ramp(3.1, 4.0, t)), cam = { x: 640, y: 330, zoom: z, roll: -0.025 };
    const say = d > 3.4 ? [0.12, 0.42, 0.2, 0.5, 0.08, 0.36][Math.floor((d - 3.4) * 12) % 6] : 0;
    storm(F, t, { ...cam, zoom: 1.1 }, 0.3 + 0.2 * ramp(3.1, 4, t));
    F.cels((P) => acting(P, t, [[0, 0, 0.07, 0], [3.1, 0, 0.018, 0], [3.55, -0.075, 0.042, 0], [3.82, 0.03, 0.01, 0]], () => bust(P, t, { grin: say, open: mix(0.3, 0.12, smooth(3.4, 3.6, d)), low: 0.14, pitch: 0.2, brow: 2, glow: 0.7 }), { breath: 2.2 }), cam);
    F.sky("MIST", { t, a: "#3c060c", aa: 0.8, b: [0, 0, 520, 1], ...cam, blend: "over" });
    embers(F, t, 0.4);
    return { bars: 0.1, fade: 0.25 * (1 - ramp(3.1, 3.35, t)) };
  }],
  // the gather: on the hands, the fingers clench, the shoulders drop under them
  [4.0, (F, t) => {
    const d = twos(t), u = ramp(4.0, 4.5, t), cam = { x: 640 + 3 * Math.sin(d * 47) * u, y: 462, zoom: mix(2.15, 2.6, inCubic(u) * 0.6 + 0.4 * u), roll: 0.09 };
    storm(F, t, { ...cam, zoom: 1.3 }, 0.6 + u);
    F.cels((P) => {
      acting(P, t, [[0, 0, -0.012, 0], [4.08, 0, 0.075, 0]], () => bust(P, t, { grin: 0, open: 0.1, low: 0.1, sq: 0.035 * smooth(4.08, 4.3, d), hy: -10 * smooth(4.08, 4.3, d), wind: 2 }), { snap: 4, lag: 0.15 });
      // what the sign gathers, at the fingertips
      const g = smooth(4.1, 4.48, d), Y = 392;
      P.fill(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 + d * 5, r = (i % 2 ? 9 : 34 + 16 * hash(i + Math.floor(t * 12))) * g; return [640 + Math.cos(a) * r, Y + Math.sin(a) * r, 1]; }), { col: [2.4, 0.5, 0.4], add: 0.7, soft: 3 });
      for (let i = 0; i < 12; i++) { const k = (d * 2.6 + hash(i)) % 1, a = i * 0.524 + hash(i + 3), R = 210 * (1 - k) + 26; P.line([[640 + Math.cos(a) * R, Y + Math.sin(a) * R * 0.8], [640 + Math.cos(a) * (R + 40 * k), Y + Math.sin(a) * (R + 40 * k) * 0.8]], [3.6 * g, 0], [2.2, 0.8, 0.6]); }
    }, cam);
    embers(F, t, 1 + u);
    return { bars: 0.13, bloom: 1 + 0.4 * u };
  }],
  // the chin lifts and the shout: the shrine climbs behind it
  [4.5, (F, t) => {
    const d = twos(t), up = outCubic(ramp(4.0, 5.1, t)), out = outCubic(ramp(4.75, 5.95, t)), bg = { x: 640, y: 350, zoom: 1 + 0.08 * ramp(4.5, 6, t) };
    const cam = { x: 640, y: mix(268, 345, out), zoom: mix(1.62, 1.08, out) + 0.14 * (t >= 4.75) * Math.exp(-(t - 4.75) * 7), roll: mix(0.055, 0, out) };
    const shout = d < 4.66 ? 0 : d < 4.75 ? 0.45 : d < 5.25 ? [1.05, 0.95][Math.floor(d * 12) % 2] : d < 5.33 ? 0.6 : 0;
    storm(F, t, bg, 0.5 + 0.6 * up);
    F.cels((P) => P.with((x, y) => [x, y + 430 * (1 - up)], () => shrine(P, { t })), bg);
    F.sky("MIST", { t, a: "#5c0a10", aa: 0.8, b: [0, 0, 420, 0.9], ...bg, blend: "over" });
    F.cels((P) => acting(P, t, [[0, 0, 0.075, 0], [4.58, 0, 0.095, 0], [4.75, 0.05, -0.04, 0], [5.2, -0.04, 0.012, 0], [5.65, 0, 0.025, 0]], () => bust(P, t, { shout, grin: shout > 0 ? 0 : d < 4.66 ? 0.05 : 1, pitch: mix(mix(0.18, -0.24, smooth(4.58, 4.75, d)), 0, smooth(5.15, 5.6, d)), open: d < 4.66 ? 0.25 : 1.1, low: d < 4.66 ? 0.2 : 1.1, glow: 1 + 0.9 * smooth(4.66, 4.8, t), brow: -3, wind: 1 + 3 * smooth(4.7, 4.85, t) - 1.6 * smooth(5.2, 5.8, t), hy: 8 }), { snap: 3.2, breath: 1.8 }), cam);
    if (t >= 4.75 && t < 5.25) F.sky("SPEED", { t, a: "#ffd8d0", aa: 0.45 * (1 - ramp(4.95, 5.25, t)), b: [640, 300, 0.55, 0], blend: "over" });
    embers(F, t, 0.5 + up);
    return { bars: 0.08, zoomBlur: t >= 4.75 ? 0.1 * Math.exp(-(t - 4.75) * 8) : 0, bloom: 1.1 };
  }],
  // the wide, three values: black skulls close, the seal lit on the lake, the shrine dark against a burning sky
  [6.0, (F, t) => {
    const u = ramp(6, 8.2, t), d = twos(t), cam = { x: 640, y: mix(330, 372, u), zoom: mix(1.0, 1.15, inCubic(u) * 0.5 + 0.5 * u) };
    storm(F, t, { ...cam, zoom: 1 }, 1.1);
    F.cels((P) => {
      P.fill([[40, 440], [200, 140], [640, -40], [1080, 140], [1240, 440]], { col: [0.75, 0.1, 0.09], add: 0.35, soft: 150, a1: 0.9, wob: 0 });
      P.with((x, y) => [640 + (x - 640) * 1.12, 30 + y * 1.0], () => shrine(P, { t, edge: "#a81c22", tile: "#1c060a", wood: "#17050a", dark: "#090204", lit: "#e0342c" }));
    }, cam);
    F.sky("MIST", { t, a: "#c22830", aa: 0.85, b: [0, 0, 440, 1.6], ...cam, blend: "over" });
    F.sky("LAKE", { t, a: RED, b: [470, 640, 560, Math.max(0, t - 6.0)], ...cam, blend: "over" });
    F.cels((P) => {
      P.fill([[380, 640], [420, 420], [520, 300], [640, 262], [760, 300], [860, 420], [900, 640]], { col: [1.35, 0.5, 0.4], add: 0.45, soft: 110, a1: 0.62, wob: 0 });
      P.fill([[370, 600], [450, 574], [640, 566], [830, 574], [910, 600], [640, 622]], { col: [1.6, 1.0, 0.85], soft: 22, a1: 0.85, wob: 0 });
      skulls(P, 512, 27, 0.62, 3, "#2a080d", "#8a2028");
      P.with(place(640, 606, 0.55), () => acting(P, t, [[0, 0, 0.09, 0], [6.05, 0, 0, 0], [6.9, 0.055, 0.022, 0], [7.55, -0.04, 0.055, 0], [7.95, 0.13, -0.015, 0]], () => bust(P, t, { wind: 2.6, glow: 1.3, pitch: mix(0, 0.14, smooth(7.4, 7.6, d)) - 0.2 * smooth(7.9, 8.0, d), grin: 0.55 + 0.45 * smooth(7.9, 8.0, d), apart: 44 * outBack(ramp(7.9, 8.05, d)), lock: 1 - 0.5 * ramp(7.9, 7.98, d) }), { breath: 2.5 }));
      skulls(P, 602, 17, 1.0, 40, "#0b0204", "#c23038"); skulls(P, 700, 12, 2.1, 80, "#040102", "#6a121a");
    }, cam);
    embers(F, t, 1.3);
    return { bloom: 1.05 };
  }],
  // the monolith. The cuts land, hold, and only then does it part
  [8.2, (F, t) => {
    const cam = { x: 650 + 6 * (t - 8.2), y: 335, zoom: mix(1.02, 1.12, ramp(8.2, 11, t)), roll: 0.02 };
    storm(F, t, cam, 0.7);
    F.cels((P) => {
      P.fill([[-100, 512, 1], [1400, 488, 1], [1400, 900, 1], [-100, 900, 1]], { col: "#4a1219", col2: "#14050a", grad: [640, 500, 640, 700], tex: 0.7, ink: "#080204", inkW: 3 });
      skulls(P, 522, 28, 0.72, 7, "#22080b", "#b0343a");
      P.fill([[292, 566], [380, 528], [640, 520], [890, 534], [960, 566], [820, 612], [500, 622], [340, 598]], { col: "#030001", a1: 0.88, soft: 16 });
      P.with(wall, () => { P.fill([[MX - 70, BASE - 22], [MX + N * C + 16, BASE - 22], [MX + N * C + 44, BASE + 14], [MX - 30, BASE + 22]], { col: "#030001", soft: 7, wob: 0 }); matrix(P, twos(t, 24)); });
      skulls(P, 590, 25, 0.72, 33, "#14050a", "#a02c34");
      skulls(P, 668, 9, 1.35, 55, "#0d0305", "#5c1218"); skulls(P, 726, 12, 2.0, 91, "#060103", "#3a0a10");
    }, cam);
    F.cels((P) => {
      P.with(wall, () => CUTS.forEach(([t0, x, y, ang, len, w]) => cut(P, t, t0, x, y, ang, len * 1.25, w)));
      burst(P, t - 9.55, 620, 320, 26, 520, "#d8eef4", 3);
    }, cam);
    embers(F, t);
    return { neg: (t >= 9.0 && t < 9.05) || (t >= 9.55 && t < 9.63) ? 1 : 0, flash: t >= 9.63 && t < 9.67 ? 1 : 0, flashC: [1, 0.9, 0.86] };
  }],
  // the eyes and the teeth, very close: the head snaps with every stroke
  [10.9, (F, t) => {
    const cam = { x: 652, y: 262, zoom: mix(2.35, 2.65, outCubic((t - 10.9) / 1.1)), roll: 0.05 }, d = twos(t);
    storm(F, t, { ...cam, zoom: 1.4 });
    F.cels((P) => acting(P, t, [[0, 0, 0, 0], [10.9, 0.012, 0.012, 0], [11.35, 0.1, 0.03, 0], [11.6, -0.085, 0.012, 0], [11.85, 0.09, 0.075, 0]], () => bust(P, t, { yaw: d < 11.35 ? -0.05 : d < 11.6 ? -0.2 : d < 11.85 ? 0.12 : -0.16, pitch: d < 11.85 ? 0.04 : 0.14, roll: d < 11.35 ? 0 : d < 11.6 ? 0.05 : d < 11.85 ? -0.06 : 0.04, grin: d < 11.35 ? 0.7 : d < 11.85 ? 1 : 1.3, glow: 1.8, wind: 2.5, brow: -2, noHands: true }), { snap: 5 }), cam);
    F.cels((P) => { for (let i = 0; i < 3; i++) cut(P, t, 11.35 + i * 0.25, 640, 350 + 150 * (i - 1), [0.5, -0.62, 0.12][i], 1800, 30); });
    F.sky("SPEED", { t, a: "#ff3b3b", aa: 0.5, b: [640, 360, 0.55, 0], blend: "over" });
    embers(F, t, 1.6);
    return { bars: 0.13, bloom: 1.2 };
  }],
  // the cleave: the frame itself is cut; then low behind the seal as what was left comes down
  [12.05, (F, t) => {
    const a = t - 12.05, cam = { x: 640, y: 360 - 16 * ramp(12.8, 13.3, t), zoom: 1.05 + 0.05 * a, roll: -0.035 };
    if (a < 0.125) { F.cels((P) => { P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: a < 0.075 ? "#f4ece6" : "#0a0204" }); for (let i = 0; i < 9; i++) P.line([[-60, 90 + 640 * hash(i) - 100], [640, 360 + 260 * (hash(i + 7) - 0.5)], [1340, 90 + 640 * hash(i + 3)]], [0, 30 + 40 * hash(i + 5), 0], a < 0.075 ? "#0a0204" : i % 2 ? RED : "#f4ece6"); }); return { grain: 0.06, bloom: 0 }; }
    const stand = (x, y) => { const k = 1 - 0.00032 * (BASE - y); return [850 + (x - 640) * k * 1.05, 604 + (y - BASE) * 1.14, k]; };
    storm(F, t, cam, 1.1);
    F.cels((P) => {
      P.fill([[300, 600], [520, 300], [880, 0], [1280, 260], [1400, 600]], { col: [0.7, 0.09, 0.08], add: 0.35, soft: 160, wob: 0 });
      P.with((x, y) => [300 + (x - 640) * 0.66, 300 + y * 0.66], () => shrine(P, { t, edge: "#8a161c", tile: "#1c060a", wood: "#17050a", dark: "#090204" }));
    }, cam);
    F.sky("LAKE", { t, a: RED, b: [545, 860, 620, a + 0.2], ...cam, blend: "over" });
    F.cels((P) => {
      skulls(P, 586, 30, 0.6, 21, "#1c0609", "#7c1a20");
      P.fill([[560, 620], [700, 582], [1080, 586], [1200, 628], [900, 660]], { col: "#030001", a1: 0.85, soft: 18 });
      P.with(stand, () => { matrix(P, twos(t, 24)); [[12.25, 560, 420, -0.5, 700], [12.4, 600, 300, 0.42, 720], [12.55, 560, 200, 1.15, 640], [12.7, 640, 380, -0.12, 800], [13.0, 620, 260, 0.8, 700]].forEach(([t0, x, y, ang, len]) => cut(P, t, t0, x, y, ang, len, 30)); });
      skulls(P, 690, 15, 1.35, 12, "#0d0305", "#8a1a22");
      P.with(place(325, 806, 0.9), () => acting(P, t, [[0, 0.14, 0.09, 0], [12.22, -0.075, 0.012, 0], [12.85, 0.03, 0.035, 0]], () => { P.boil = Math.floor(t * 8) % 3; S.back(P, { t: twos(t), wind: 2.6 }); }, { snap: 3.2, wind: 2.2 }));
    }, cam);
    embers(F, t, 1.6);
    return { bloom: 1.1, zoomBlur: 0.1 * Math.exp(-(a - 0.125) * 8) };
  }],
  // it is done: the breath goes out, the head turns, the smile closes
  [13.5, (F, t) => {
    const u = ramp(13.5, 15.05, t), bg = { x: 640, y: 330, zoom: 1.25 }, cam = { x: 640 + 14 * u, y: 268, zoom: mix(1.62, 1.7, u) }, white = inCubic(ramp(14.7, 15.05, t));
    storm(F, t, bg, 0.6);
    F.cels((P) => shrine(P, { t }), bg);
    F.sky("MIST", { t, a: "#4c080d", aa: 0.85, b: [0, 0, 400, 1], ...bg, blend: "over" });
    F.cels((P) => acting(P, t, [[0, -0.04, -0.012, 0], [13.6, 0.012, 0.038, 0], [14.05, 0.06, 0.016, 0], [14.55, 0.015, 0.06, 0]], () => bust(P, t, { yaw: mix(-0.05, 0.3, smooth(13.6, 14.3, twos(t))), pitch: mix(-0.08, 0.14, smooth(13.55, 14.5, twos(t))), grin: 1 - smooth(14.0, 14.5, twos(t)), open: 1 - 0.85 * smooth(14.4, 14.75, twos(t)), low: 1 - smooth(14.3, 14.6, twos(t)), wind: 1.2, noHands: true }), { breath: 2.6 }), cam);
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
      P.with(act(t, { x, foot: y, top: y - 700 * s, snap: 4, keys: [[0, 0, 0, 0], [15.08, 0.05, -0.04, 0], [15.3, -0.03, 0.09, 0]] }), () => {
      P.fill([[x - 260 * s, y - 10], [x - 190 * s, y - 330 * s], [x, y - 700 * s], [x + 190 * s, y - 330 * s], [x + 260 * s, y - 10]], { col: [1.4, 1.7, 1.9], add: 0.6, soft: 90 * s + 20, a1: glow });
      P.with(place(x, y, s), () => { for (const q of S.SILHOUETTE) P.fill(q, { col: [2, 2.1, 2.2], a1: glow, wob: 6 }); });
      });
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
