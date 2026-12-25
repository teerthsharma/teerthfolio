// The cage of old blades that closes round the pup, the ring of light inside it, the sixteen broken blades, the lip of the ridge he
// stands on, and the men of the army (from armoury-king-men.js).
import { at, basis } from "../space.js";
import { mix, mixc } from "../painter.js";
import { hash, outBack, outCubic, ramp, twos } from "../fx.js";
import { kick } from "./armoury-king-men.js";

const INK = "#0a0408";
const RIM = "#e0621e";
const ring = (x, y, rx, ry, n = 12) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);

export { chargers, feet, helmets, roar } from "./armoury-king-men.js";

// ---- the crown: old iron comes up round the pup, a band and then blade after blade, and shuts into a crown ----------------------
const POINTS = 14;
const ORDER = [0, 7, 3, 10, 1, 8, 5, 12, 2, 9, 4, 11, 6, 13];
// (x, y) the middle of the ring on the ground, rx, ry the ring, h the tall points. rise 0..1 out of the ground, close 0..1 the
// blades swing up from lying wide open (run both backwards to open it). part: "back" behind him, "front" before him.
// keep: an outline in the same coordinates that the back half never paints over (the pup is part of the plate behind)
export function crown(P, { x = 643, y = 538, rx = 154, ry = 46, h = 262, rise = 1, close = 1, part = "back", keep = null } = {}) {
  if (keep && part !== "front") { const Q = P; P = { fill: (pts, o) => Q.fill(pts, { ...o, cut: keep }), line: (pts, w, col, o) => Q.line(pts, w, col, { ...o, cut: keep }) }; }
  const front = part === "front", band = h * 0.14 * outCubic(ramp(0, 0.35, rise));
  const list = Array.from({ length: POINTS }, (_, i) => { const phi = ((i + 0.5) / POINTS) * 6.283 + Math.PI / 2; return { i, s: Math.sin(phi), c: Math.cos(phi) }; });
  for (const b of list.filter((q) => front === q.s > 0.05).sort((p, q) => p.s - q.s)) {
    const o = ORDER[b.i] / POINTS, r = outBack(ramp(0.12 + o * 0.6, 0.12 + o * 0.6 + 0.28, rise)), k = outBack(ramp(o * 0.4, o * 0.4 + 0.6, close));
    if (r <= 0.02) continue;
    // tall and short by turns; the ones before him are short, so that he is seen inside
    const tall = b.i % 2 === 0, near = 1 + 0.18 * b.s, L = h * (tall ? 1 : 0.62) * (b.s > 0.7 ? 0.16 : b.s > 0.05 ? 0.54 : 1) * (0.94 + 0.12 * hash(b.i * 3 + 1));
    const B = [x + rx * b.c, y + ry * b.s - band * 0.75];
    const a = mix(-Math.PI / 2 + b.c * 1.25, -Math.PI / 2 + b.c * 0.2, k), bend = -b.c * 0.2 * k;
    const spine = (u) => { const g = a + bend * Math.sin(Math.PI * u) ; return [B[0] + Math.cos(g) * L * u, B[1] + Math.sin(g) * L * u + b.s * ry * 0.3 * u * (1 - k)]; };
    const W = rx * (tall ? 0.23 : 0.18) * near * (0.9 + 0.2 * hash(b.i + 9)), top = Math.min(1, r);
    const at3 = (u) => { const q = spine(Math.min(1, u + 0.02)), l = spine(Math.max(0, u - 0.02)), dx = q[0] - l[0], dy = q[1] - l[1], n = Math.hypot(dx, dy) || 1; return [spine(u), dx / n, dy / n]; };
    // half the width along it: a heavy root, a waist, a leaf of a point; barbs under the leaf on the tall ones
    const half = (v) => (W / 2) * (v < 0.55 ? 1 - 0.55 * v : v < 0.78 ? 0.7 + 1.3 * (v - 0.55) : Math.max(0, (1 - v) / 0.22));
    const side = (d) => Array.from({ length: 21 }, (_, j) => {
      const u = (j / 20) * top, v = u + 1 - top, [p, ux, uy] = at3(u);
      const barb = tall && j === 11 ? 2.5 : tall && j === 12 ? 0.8 : d * b.c < 0 && j === 6 + (b.i % 3) ? 0.45 : 1;
      const back = tall && j === 11 ? 0.07 : 0;
      const w = half(v) * barb;
      return [p[0] - uy * w * d - ux * L * back, p[1] + ux * w * d - uy * L * back, 1];
    });
    const L1 = side(1), R1 = side(-1), poly = [...L1, ...R1.slice().reverse()], mid = Array.from({ length: 21 }, (_, j) => spine((j / 20) * top));
    const dim = b.s < 0.05, lit = b.c < 0.1 ? L1 : R1;
    P.fill(poly, { col: dim ? "#150c19" : "#22182a", ink: INK, inkW: 3.2 * near, rim: "#ff7a2a", rimW: 4.6 * near, rimDir: [-b.c, -0.4], tex: 0.55 });
    P.fill([...lit, ...mid.slice().reverse()], { col: dim ? "#2e2036" : "#46344c", clip: poly, tex: 0.6 });
    P.line(mid.slice(1, 17), [2.4 * near, 3 * near, 0], INK, { clip: poly });
    P.line(lit.slice(12, 20), [0, 2.2 * near, 0], "#e8c0b0", { a1: 0.85 });
    for (let j = 0; j < 4; j++) { const p = spine(top * (0.1 + 0.6 * hash(b.i * 9 + j))); P.fill(ring(p[0] + (hash(j + b.i) - 0.5) * W * 0.5, p[1], W * 0.11 * hash(b.i + j * 5) + 1, W * 0.18 * hash(b.i + j * 7) + 1, 7), { col: "#5c2416", a1: 0.75, clip: poly, wob: 3 }); }
  }
  // the band: half a hoop of heavy iron, studded, broken at its lower edge
  if (band > 2) {
    const arc = (lift, from) => Array.from({ length: 25 }, (_, j) => { const phi = from + (j / 24) * Math.PI; return [x + rx * 1.02 * Math.cos(phi), y + ry * Math.sin(phi) - lift - (lift > 0 ? 0 : (j % 3 === 1 ? 5 : 0))]; });
    const from = front ? 0 : Math.PI, lo = arc(0, from), hi = arc(band, from), hoop = sharp([...hi, ...lo.slice().reverse()]);
    P.fill(hoop, { col: front ? "#291c30" : "#160d1a", col2: "#0a050e", grad: [x - rx, y, x + rx, y], hard: 0.5, ink: INK, inkW: 3.4, rim: "#ff7a2a", rimW: 4, rimDir: [0, -1], tex: 0.6 });
    P.line(arc(band * 0.72, from), [3, 3], "#6a5470", { a1: front ? 0.9 : 0.4 });
    P.line(arc(band * 0.24, from), [4, 4], INK);
    for (let j = 1; j < 24; j += 3) { const [X, Y] = arc(band * 0.5, from)[j], q = band * 0.13; P.fill(sharp([[X - q, Y], [X, Y - q * 1.25], [X + q, Y], [X, Y + q * 1.25]]), { col: front ? "#8a7488" : "#3a2a40", ink: INK, inkW: 2, rim: "#ffb080", rimW: q * 0.5, rimDir: [-0.5, -0.8] }); }
  }
  // the ground it broke
  for (const b of list) if (front === b.s > 0.05) {
    const o = ORDER[b.i] / POINTS, up = ramp(0, 0.2, rise);
    for (let j = 0; j < 4 && up > 0; j++) {
      const h1 = hash(b.i * 11 + j), m = j % 2 ? 1 : -1, X = x + rx * 1.02 * b.c + m * rx * (0.03 + 0.09 * h1), Y = y + ry * b.s + 5 - 9 * hash(j + b.i * 2), q = rx * (0.025 + 0.045 * h1) * up;
      P.fill(sharp([[X - q, Y + q * 0.5], [X - q * 0.4, Y - q * 0.7], [X + q * 0.7, Y - q * 0.4], [X + q, Y + q * 0.5]]), { col: "#1c0c12", ink: INK, inkW: 1.6, rim: RIM, rimW: q * 0.4, rimDir: [-0.2, -1] });
    }
    const coming = ramp(0.12 + o * 0.6, 0.12 + o * 0.6 + 0.3, rise);
    if (coming > 0 && coming < 1) kick(P, x + rx * b.c, y + ry * b.s + 2, rx * 0.11, coming, b.i * 5);
  }
}
// the pup of the island plate (film/plates/pr-polychrom-79), for crown's keep
export const PUP_OUTLINE = [[609, 423], [626, 419], [646, 420], [668, 425], [688, 431], [672, 447], [681, 460], [683, 477], [687, 494], [679, 508], [685, 523], [686, 537], [676, 539], [661, 525], [651, 518], [636, 517], [615, 509], [590, 510], [581, 504], [586, 495], [608, 485], [606, 467], [605, 452], [617, 440], [607, 427]];

// the hard ring of light the crown is set with, run out over the ground from its foot. age from its cue: three drawings
export function ringOfLight(P, age, x = 643, y = 538, r = 154) {
  const n = Math.floor(age * 12 + 1e-6);
  if (age < 0 || n > 2) return;
  const R = r * [1.2, 2.1, 3.5][n], w = [30, 18, 7][n], Ry = R * 0.34;
  const c = ring(x, y, R, Ry, 48);
  P.line([...c, c[0]], [w * 2.6, w * 2.6], [1.1, 0.5, 0.15], { add: 1, soft: w * 2, a1: 0.5, wob: 0 });
  P.line([...c, c[0]], [w, w], [2.4, 2, 1.4], { wob: 0 });
  if (n < 2) for (let i = 0; i < 26; i++) {
    const a = i * 0.2417 + 0.15 * hash(i), r1 = 1.12 + (0.2 + 0.5 * hash(i + 3)) * (n + 1) * 0.4;
    P.line([[x + R * 1.04 * Math.cos(a), y + Ry * 1.04 * Math.sin(a)], [x + R * r1 * Math.cos(a), y + Ry * r1 * Math.sin(a)]], [w * 0.55, 0], [2.4, 1.8, 1.1], { wob: 0 });
  }
}

// ---- the sixteen broken blades ------------------------------------------------------------------------------------------------------
export const MEND = { from: 14.55, step: 0.115 };
const LIE = Array.from({ length: 16 }, (_, i) => {
  const row = i >> 2, j = i & 3, m = j < 2 ? -1 : 1, out = j === 0 || j === 3;
  return { x: m * ((out ? 3.3 : 1.35) + 0.16 * row + 0.5 * (hash(i + 3) - 0.5) + (row % 2) * 0.35), z: [4.9, 6.2, 8, 10.4][row] + 0.7 * (hash(i + 11) - 0.5), yaw: (hash(i + 23) - 0.5) * 1.5 + (hash(i + 5) > 0.5 ? Math.PI : 0), when: 0 };
});
[5, 14, 2, 9, 0, 12, 7, 11, 3, 8, 15, 1, 10, 4, 13, 6].forEach((i, n) => { LIE[i].when = n; });
const mendAt = (b, from, step) => from + b.when * step;
// how many are still broken at t
export const broken = (t, { from = MEND.from, step = MEND.step } = {}) => 16 - LIE.filter((b) => twos(t) >= mendAt(b, from, step) - 1e-6).length;

export function brokenBlades(P, view, t, { from = MEND.from, step = MEND.step } = {}) {
  for (const b of [...LIE].sort((p, q) => q.z - p.z)) {
    const T = mendAt(b, from, step), n = Math.floor((twos(t) - T) * 12 + 1e-6), away = ramp(T + 0.25, T + 0.62, twos(t));
    const gap = n < -1 ? 1 : n === -1 ? 0.45 : n === 0 ? -0.05 : 0;
    if (away < 1) {
      const c = Math.cos(b.yaw), s = Math.sin(b.yaw), sink = 1 - 0.55 * away;
      const half = (piece) => (u, v) => {
        let U = u, V = v;
        if (piece) { const th = 0.42 * gap, du = u - 0.14; U = 0.14 + du * Math.cos(th) - v * Math.sin(th) + 0.34 * gap; V = du * Math.sin(th) + v * Math.cos(th) + 0.16 * gap; }
        const p = at(view, [b.x + (U * c - V * s) * 1.4 * sink, 0.03, b.z + (U * s + V * c) * 1.4 * sink]);
        return [p.x, p.y, 1];
      };
      const k = at(view, [b.x, 0, b.z]).k, o = { ink: INK, inkW: Math.max(1.2, k * 0.016), a1: 1 - away, wob: 0.3 }, inkA = 1 - away;
      const draw = (q, pts, col, extra = {}) => P.fill(pts.map(([u, v]) => q(u, v)), { ...o, inkA, col, ...extra });
      const shadow = (q, pts) => P.fill(pts.map(([u, v]) => { const [X, Y] = q(u, v); return [X + 0.03 * k, Y + 0.08 * k, 1]; }), { col: "#120a1a", a1: 0.55 * (1 - away), soft: 0.03 * k, wob: 0 });
      const A = half(false), B = half(true);
      const stub = [[-0.34, -0.12], [0.2, -0.105], [0.1, -0.03], [0.19, 0.03], [0.08, 0.12], [-0.34, 0.12]], point = [[0.21, -0.105], [0.7, -0.08], [0.92, 0], [0.7, 0.085], [0.09, 0.12], [0.2, 0.03], [0.11, -0.03]];
      shadow(A, stub); shadow(B, point);
      shadow(A, [[-0.42, -0.3], [-0.34, -0.3], [-0.34, 0.3], [-0.42, 0.3]]);
      for (const [q, pts, lit] of [[A, stub, [[-0.34, -0.12], [0.2, -0.105], [0.1, -0.03], [0.14, 0], [-0.34, 0]]], [B, point, [[0.21, -0.105], [0.7, -0.08], [0.92, 0], [0.15, 0], [0.11, -0.03]]]]) {
        draw(q, pts, "#4a4256", { rim: "#ffd8b0", rimW: k * 0.03, rimDir: [0, -1], tex: 0.5 });
        draw(q, lit, "#a89cae", { inkW: 0 });
        P.line([q(pts === stub ? -0.32 : 0.2, 0), q(pts === stub ? 0.08 : 0.78, 0)], [k * 0.02, k * 0.012], INK, { a1: 0.8 * (1 - away) });
      }
      draw(A, [[-0.7, -0.055], [-0.4, -0.055], [-0.4, 0.055], [-0.7, 0.055]], "#2c1418");
      for (const u of [-0.62, -0.54, -0.47]) P.line([A(u, -0.055), A(u + 0.04, 0.055)], [k * 0.014, k * 0.014], "#7a5040", { a1: 1 - away });
      draw(A, [[-0.43, -0.32], [-0.33, -0.26], [-0.33, 0.26], [-0.43, 0.32], [-0.39, 0]], "#6a5a50", { rim: "#ffd8b0", rimW: k * 0.02, rimDir: [0, -1] });
      draw(A, [[-0.7, -0.09], [-0.78, 0], [-0.7, 0.09], [-0.63, 0]], "#6a5a50");
      // the seam takes: a hard white star along it for two drawings
      if (n === 0 || n === 1) {
        const [mx, my] = A(0.14, 0), r = k * (n ? 0.3 : 0.55);
        P.fill(sharp([[mx - r * 1.6, my], [mx - r * 0.12, my - r * 0.14], [mx, my - r], [mx + r * 0.12, my - r * 0.14], [mx + r * 1.6, my], [mx + r * 0.12, my + r * 0.14], [mx, my + r * 0.7], [mx - r * 0.12, my + r * 0.14]]), { col: [2.2, 2.05, 1.8], wob: 0 });
      }
    }
    // and it goes: pale motes standing up off the ground
    const age = (twos(t) - T - 0.2) / 0.9;
    if (age > 0 && age < 1) for (let j = 0; j < 9; j++) {
      const p = at(view, [b.x + (hash(b.when * 9 + j) - 0.5) * 1.5, age * (0.3 + 1.3 * hash(j + b.when)), b.z + (hash(j * 7 + b.when) - 0.5) * 0.4]), r = p.k * 0.022 * (1 - age) * (0.6 + hash(j));
      P.fill(ring(p.x, p.y, r, r * 2.4, 6), { col: [1.7, 1.5, 1.25], a1: 1 - age, wob: 0 });
    }
  }
}

// ---- the ridge --------------------------------------------------------------------------------------------------------------------
// the broken lip of rock between us and the plain, dist metres ahead of the camera and drop metres under its eye. tremble: stones hop
// top: the sheet y the lip sits at, whatever the camera is doing
export function ridge(P, view, { dist = 7, top: sheetY = 630, seed = 3, t = 0, tremble = 0, dawn = 0 } = {}) {
  const { f, u, lens } = basis(view), v = (360 - sheetY) / 360;
  const z = view.eye[2] + dist, y = view.eye[1] + ((f[1] * lens + u[1] * v) / (f[2] * lens + u[2] * v)) * dist;
  const top = Array.from({ length: 27 }, (_, j) => at(view, [(j - 13) * dist * 0.085 + (hash(seed + j) - 0.5) * dist * 0.07, y + (hash(seed + j + 40) ** 3 - 0.2) * dist * 0.08 + dist * 0.09 * (hash(seed + (j / 3 | 0) + 7) - 0.5), z + (hash(seed + j + 80) - 0.5)]));
  const lip = top.map((p) => [p.x, p.y, 1]), body = [...lip, [1500, 900, 1], [-220, 900, 1]];
  const warm = dawn > 0.5 ? "#ffd2a0" : RIM, k = top[13].k;
  P.fill(body, { col: mixc("#12030a", "#2e2038", dawn), col2: mixc("#030102", "#0e0814", dawn), grad: [640, lip[13][1], 640, lip[13][1] + 150], ink: INK, inkW: 4, rim: warm, rimW: 5, rimDir: [0, -1], tex: 0.6, wob: 2 });
  for (let j = 0, step; j < 26; j += step) {
    step = 1 + Math.floor(hash(seed + j * 13 + 2) * 3.4);
    const run = lip.slice(j, j + step + 1), [x, yy] = run[0], [X2, Y2] = run[run.length - 1], h = hash(seed + j * 3), d = (0.16 + 0.55 * h * h) * k, w = X2 - x;
    // the lit top of the block, broken along its under edge, and the cleft beside it
    const face = [...run.map(([a, b]) => [a, b + 4, 1]), [X2 - w * 0.08, Y2 + d * (0.3 + 0.5 * hash(j + 1)), 1], [x + w * (0.45 + 0.3 * hash(j + 2)), yy + d * 1.1, 1], [x + w * 0.2, yy + d * 0.55, 1]];
    P.fill(face, { col: mixc(j % 2 ? "#2c080e" : "#421012", "#6a5066", dawn), col2: mixc("#10030a", "#342440", dawn), grad: [x, yy, x + w * 0.4, yy + d], hard: 0.5, clip: body, tex: 0.8 });
    if (h > 0.45) P.line([[x, yy + 3], [x + (hash(j + 4) - 0.3) * 0.3 * k, yy + d * 0.9], [x + (h - 0.6) * 0.7 * k, yy + d * 2.2]], [0.07 * k + 1, 0.035 * k, 0], "#020001", { wob: 2.4 });
    if (hash(seed + j + 21) > 0.7) {
      const r = k * (0.14 + 0.22 * hash(seed + j + 31)), cx = x + w * 0.5, cy = (yy + Y2) / 2;
      P.fill(sharp([[cx - r, cy + 6], [cx - r * 0.75, cy - r * 0.55], [cx - r * 0.1, cy - r * 0.9], [cx + r * 0.6, cy - r * 0.6], [cx + r, cy + 6]]), { col: mixc("#1a0409", "#3a2a46", dawn), ink: INK, inkW: 3, rim: warm, rimW: 4, rimDir: [-0.2, -1], tex: 0.6 });
    }
  }
  for (let j = 0; j < 40; j++) {
    const i = 1 + Math.floor(hash(seed + j * 5) * 25), [x, yy] = lip[i], r = k * (0.02 + 0.07 * hash(seed + j) ** 2);
    const hop = tremble * k * 0.16 * Math.abs(Math.sin(twos(t) * 31 + j * 2.1)) * hash(j + 1);
    const X = x + (hash(j + seed * 3) - 0.5) * k * 0.5, Y = yy - r * 0.3 - hop;
    P.fill(sharp([[X - r, Y + r * 0.5], [X - r * 0.5, Y - r * 0.7], [X + r * 0.6, Y - r * 0.5], [X + r, Y + r * 0.5]]), { col: "#14050a", ink: INK, inkW: 1.2, rim: warm, rimW: r * 0.4, rimDir: [0, -1] });
    if (hop > r) P.line([[X, Y + r], [X, yy]], [r * 0.9, 0], "#8a3a2a", { a1: 0.35, soft: 2 });
  }
}
