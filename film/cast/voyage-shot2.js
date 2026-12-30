// 2: the bow. A galleon built in perspective and seen from below: warm on one side of the stem, night on the other, water pouring off.
import { hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import * as H from "./straw-seal.js";
import * as S from "./straw-seal-set.js";
import { rose, INK, SAILW, SUN, CORAL, NAVY } from "./straw-seal.js";
import { figurehead } from "./voyage.js";
import { at, LOOK, vortex } from "./voyage-kit.js";

// the hull: z 0 at the stem to 10 at the stern, u 0 at the keel to 1 at the gunwale, side -1 port
const beam = (z) => 4.6 * (0.04 + 0.96 * (1 - (1 - Math.min(1, z / 4.2)) ** 2.4)) * (1 - 0.3 * Math.max(0, (z - 6) / 4) ** 2);
const deckY = (z) => 4.3 + 1.0 * Math.max(0, 1 - z / 3.2) ** 2 + 1.2 * Math.max(0, (z - 6.5) / 3.5) ** 2;
const keelY = (z) => 1.7 * Math.max(0, 1 - z / 2.6) ** 2 + 0.9 * Math.max(0, (z - 7.5) / 2.5) ** 2;
const hp = (s, u, z) => [s * beam(z) * u ** 0.04 * Math.sin((u * Math.PI) / 2) ** 0.6, mix(keelY(z), deckY(z), u ** 1.45), z - 0.9 * (u - 0.6) * Math.max(0, 1 - z / 2)];
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));

export function view({ eye, to, f, roll = 0, dy = 0, long = 1 }) {
  const d = to.map((v, i) => v - eye[i]), l = Math.hypot(...d), F = d.map((v) => v / l), h = Math.hypot(F[0], F[2]);
  const R = [F[2] / h, 0, -F[0] / h], U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]];
  if (U[1] < 0) U.forEach((v, i) => { U[i] = -v; });
  const c = Math.cos(roll), s = Math.sin(roll);
  return (p) => {
    const q = [p[0] * c - (p[1] - 2) * s - eye[0], 2 + p[0] * s + (p[1] - 2) * c + dy - eye[1], p[2] * long - eye[2]];
    const dot = (a) => q[0] * a[0] + q[1] * a[1] + q[2] * a[2], z = Math.max(0.6, dot(F)), k = f / z;
    return [640 + dot(R) * k, 360 - dot(U) * k, k];
  };
}

const line = (P, pr, pts, w, col, o) => { const q = pts.map(pr); P.line(q.map(([x, y]) => [x, y]), q.map((p) => w * p[2]), col, { wob: 0.4, ...o }); };
const fill = (P, pr, pts, o) => P.fill(pts.map((p) => pr(p).slice(0, 2)), o);
const Z = seq(0, 10, 20);

function side(pr, s) {
  const stem = seq(1, 0, 8).map((u) => pr(hp(s, u, 0)));
  let zm = 0;
  const outer = seq(0, 1, 9).map((u) => { let best = pr(hp(s, u, 0)); for (const z of Z) { const q = pr(hp(s, u, z)); if (s * q[0] > s * best[0]) { best = q; if (u === 1) zm = z; } } return best; });
  const keel = seq(0, 2.4, 4).slice(1).map((z) => pr(hp(s, 0, z)));
  const top = seq(zm, 0, 14).slice(1, -1).map((z) => pr(hp(s, 1, z)));
  const q = [...stem, ...keel, ...outer, ...top].map(([x, y]) => [x, y]);
  q[0] = [q[0][0], q[0][1], 1]; const c = stem.length + keel.length + outer.length - 1; q[c] = [q[c][0], q[c][1], 1];
  return q;
}
function hull(P, pr, s, pal) {
  const q = side(pr, s), ys = q.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), on = { clip: q };
  P.fill(q, { col: pal[0], col2: pal[1], grad: [640, mix(y0, y1, 0.2), 640, mix(y0, y1, 0.85)], hard: 0.45, ink: INK, inkW: 10, tex: 0.34, rim: "#7ff0ff", rimW: 26, rimDir: [s * 0.3, 0.95] });
  line(P, pr, Z.map((z) => hp(s, 0.14, z)), 0.95, "#1d2450", { ...on, a1: 0.92 });
  for (const u of [0.3, 0.43, 0.56, 0.68]) {
    line(P, pr, Z.map((z) => hp(s, u, z)), 0.055, "#3a170c", { ...on, a1: 0.95 });
    line(P, pr, Z.map((z) => hp(s, u + 0.035, z)), 0.028, pal[2], { ...on, a1: 0.7 });
    for (let j = 0; j < 7; j++) { const z = 0.6 + ((j * 1.37 + u * 5) % 6); line(P, pr, [hp(s, u, z), hp(s, u + 0.11, z + 0.04)], 0.03, "#3a170c", on); }
  }
  line(P, pr, Z.map((z) => hp(s, 0.82, z)), 0.5, INK, on);
  line(P, pr, Z.map((z) => hp(s, 0.82, z)), 0.38, s < 0 ? CORAL.lit : CORAL.base, on);
  line(P, pr, Z.map((z) => hp(s, 0.87, z)), 0.06, "#ffd9a0", on);
  for (const z of [1.5, 2.7, 4.1, 5.8, 7.6]) {
    const ring = (r) => seq(0, 6.2832, 14).slice(1).map((a) => hp(s, 0.62 + r * 0.2 * Math.sin(a), z + r * Math.cos(a)));
    fill(P, pr, ring(0.42), { ...on, col: SUN.lit, col2: SUN.low, grad: [0, pr(hp(s, 0.75, z))[1], 0, pr(hp(s, 0.5, z))[1]], hard: 0.6, ink: INK, inkW: 7 });
    fill(P, pr, ring(0.26), { ...on, col: "#2b1a44", col2: "#ffb23c", grad: [0, pr(hp(s, 0.7, z))[1], 0, pr(hp(s, 0.54, z))[1]], hard: 0.7, ink: INK, inkW: 4 });
  }
  for (const z of seq(0.3, 9.4, 13)) { const a = hp(s, 1, z); line(P, pr, [a, [a[0], a[1] + 0.62, a[2]]], 0.17, INK); line(P, pr, [a, [a[0], a[1] + 0.6, a[2]]], 0.1, SAILW.base); }
  for (const [y, w, c] of [[0.66, 0.24, INK], [0.66, 0.15, "#d99248"], [0.7, 0.04, "#ffe0a0"], [0, 0.3, INK], [0, 0.19, "#62c257"], [0.06, 0.05, "#c6f59a"]]) line(P, pr, Z.map((z) => { const a = hp(s, 1, z); return [a[0], a[1] + y, a[2]]; }), w, c);
}
function sail(P, pr, t, { y0 = 5.6, y1 = 12.4, w = 5.4, z = 5.2, emblem = 0.56 } = {}) {
  const at3 = (a, v) => [a * w * (1 + 0.08 * Math.sin(Math.PI * v)), mix(y0, y1, v) - 0.55 * (1 - v) * (1 - a * a) * 0 - 0.5 * (1 - v) * a * a, z - 2.1 * Math.cos((a * Math.PI) / 2) ** 0.7 * Math.sin(Math.PI * (0.16 + 0.72 * v)) - 0.12 * Math.sin(t * 9 + a * 4 + v * 3)];
  const edge = [...seq(-1, 1, 8).map((a) => at3(a, 1)), ...seq(1, 0, 6).slice(1).map((v) => at3(1, v)), ...seq(1, -1, 10).slice(1).map((a) => { const p = at3(a, 0); p[1] += 0.45 * Math.abs(Math.sin(a * Math.PI)); return p; }), ...seq(0, 1, 6).slice(1, -1).map((v) => at3(-1, v))];
  line(P, pr, [[0, 3, z + 0.2], [0, 13.6, z + 0.2]], 0.5, INK); line(P, pr, [[0, 3, z + 0.2], [0, 13.6, z + 0.2]], 0.36, "#a4622e");
  const q = edge.map((p) => pr(p).slice(0, 2)), lo = pr(at3(-0.8, 0.95)), hi = pr(at3(0.7, 0.1)), on = { clip: q };
  P.fill(q, { col: "#fff4d6", col2: "#8f9ed0", grad: [lo[0], lo[1], hi[0], hi[1]], hard: 0.45, ink: INK, inkW: 8, rim: "#ffd27a", rimW: 26, rimDir: [-0.75, -0.66] });
  for (const a of [-0.66, -0.33, 0.33, 0.66]) line(P, pr, seq(0.02, 0.98, 6).map((v) => at3(a, v)), 0.07, "#7f8cc0", { ...on, a1: 0.85 });
  for (const v of [0.14, 0.88]) line(P, pr, seq(-1, 1, 8).map((a) => at3(a, v)), 0.05, "#7f8cc0", { ...on, a1: 0.7 });
  const c = pr(at3(0, emblem)), r = 1.55 * c[2];
  P.fill(oval(c[0], c[1], r, r * 0.95, 28), { ...on, col: SUN.lit, col2: SUN.base, grad: [c[0] - r, c[1] - r, c[0] + r, c[1] + r], hard: 0.55, ink: INK, inkW: 7 });
  P.line([...oval(c[0], c[1], r * 0.8, r * 0.76, 28), [c[0] + r * 0.8, c[1]]], [5, 5], "#fff6d0", { ...on, wob: 0 });
  rose(P, c[0], c[1], r * 0.72, { col: CORAL.lit, back: NAVY.base, eye: SUN.lit });
  for (const [a, v] of [[-1, 1], [1, 1]]) { const p = at3(a * 1.06, v); line(P, pr, [at3(0, 1.02), p], 0.3, INK); line(P, pr, [at3(0, 1.02), p], 0.19, "#a4622e"); }
}
function rigging(P, pr, t, z = 5.4) {
  const top = [0, 13.4, z];
  for (const end of [[-4.6, 4.9, 6], [4.6, 4.9, 6], [0, 5.6, 0.2]]) { line(P, pr, [top, end], 0.07, INK); line(P, pr, [top, end], 0.03, "#e8cb8c"); }
  fill(P, pr, [[0, 13.6, z], [-1.3, 13.5 + 0.25 * Math.sin(t * 11), z - 0.3], [-2.7, 13.0 + 0.45 * Math.sin(t * 11 - 1.6), z - 0.5], [-1.3, 12.9 + 0.25 * Math.sin(t * 11), z - 0.3], [0, 12.7, z]], { col: CORAL.lit, col2: CORAL.base, grad: [0, 0, 1280, 0], ink: INK, inkW: 5 });
}
// the stern castle: a house with lit windows, a railed roof and a lantern
function cabin(P, pr, t, z = 8.4) {
  const y = deckY(z) - 0.4, q = (x, h, dz = 0) => [x, y + h, z + dz];
  fill(P, pr, [q(-3.3, 0), q(-3.1, 3.2), q(3.1, 3.2), q(3.3, 0)].map((p) => [...p]), { col: "#ffe4b8", col2: "#9a6a9a", grad: [200, 200, 700, 600], hard: 0.55, ink: INK, inkW: 7 });
  for (const x of [-2.1, -0.4, 1.3]) fill(P, pr, [q(x, 0.8, -0.05), q(x, 2.1, -0.05), q(x + 0.45, 2.5, -0.05), q(x + 0.9, 2.1, -0.05), q(x + 0.9, 0.8, -0.05)], { col: [1.7, 1.3, 0.55], ink: INK, inkW: 5 });
  fill(P, pr, [q(-3.8, 3.1), q(-3.6, 3.9), q(3.6, 3.9), q(3.8, 3.1)], { col: CORAL.lit, col2: CORAL.base, grad: [300, 200, 800, 400], hard: 0.6, ink: INK, inkW: 7 });
  for (const x of seq(-3.4, 3.4, 8)) line(P, pr, [q(x, 3.9), q(x, 4.6)], 0.14, SAILW.base);
  line(P, pr, [q(-3.6, 4.65), q(3.6, 4.65)], 0.26, INK); line(P, pr, [q(-3.6, 4.65), q(3.6, 4.65)], 0.16, "#d99248");
  const sw = 0.25 * Math.sin(t * 5), lamp = pr([-4.2 + sw, y + 2.6, z - 0.4]);
  line(P, pr, [q(-3.6, 3.5), [-4.2 + sw, y + 3, z - 0.4]], 0.08, INK);
  P.fill(oval(lamp[0], lamp[1], 1.5 * lamp[2], 1.5 * lamp[2], 20), { col: [0.9, 0.5, 0.1], add: 1, soft: 1.2 * lamp[2], wob: 0 });
  P.fill(oval(lamp[0], lamp[1], 0.42 * lamp[2], 0.55 * lamp[2], 14), { col: [2, 1.5, 0.5], ink: INK, inkW: 5 });
}
function pour(P, pr, t, amount) {
  if (amount <= 0) return;
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, a = pr(hp(s, i % 4 < 2 ? 0.82 : 0.14, 0.4 + 5 * hash(i + 3))), u = (hash(i) + t * (1.5 + hash(i + 5))) % 1, L = (50 + 170 * hash(i + 7)) * amount, y = a[1] + u * 190;
    P.line([[a[0], y], [a[0] + s * 4, y + L * 0.5], [a[0] + s * 6, y + L]], [1, 7 * amount * (1 - u) + 1, 0], "#dff8ff", { a1: 0.85, wob: 1.5 });
    P.fill(oval(a[0] + s * 7, y + L + 14, 4 * (1 - u) + 1.5, 7 * (1 - u) + 2, 8), { col: "#f4feff", ink: "#123a78", inkW: 2, wob: 0 });
  }
}

// the sea over her keel, and the foam where it meets the planks
function afloat(P, pr, t, y) {
  for (const s of [1, -1]) {
    const q = side(pr, s), wl = seq(-0.5, 10.5, 22).map((z) => { const a = pr([s * (beam(Math.min(10, Math.max(0, z))) * 0.9 + 0.25), y + 0.16 * Math.sin(z * 2.3 + t * 9), z]); return [a[0], a[1]]; });
    P.fill([...wl, [wl.at(-1)[0], 900], [wl[0][0], 900]], { clip: q, col: "#1a78d8", col2: "#06164c", grad: [0, wl[0][1], 0, wl[0][1] + 120], hard: 0.4, a1: 0.93, wob: 2 });
    P.line(wl, wl.map((_, i) => 9 + 9 * hash(i + 3)), "#eafcff", { wob: 6 });
    for (let i = 1; i < wl.length; i += 2) P.fill(oval(wl[i][0] + 20 * hash(i), wl[i][1] + 10 - 22 * hash(i + 4), 5 + 12 * hash(i + 8), 4 + 7 * hash(i + 8), 10), { col: "#dff6ff", ink: "#0a2a70", inkW: 2.5 });
  }
}

export function vessel(P, pr, { t = 0, pup, stern = false, wet = 1, face = {}, lid, water, canvas } = {}) {
  sail(P, pr, t, canvas);
  rigging(P, pr, t);
  if (stern) cabin(P, pr, t);
  hull(P, pr, 1, ["#9a5634", "#2c1636", "#c9885a"]);
  pup?.();
  hull(P, pr, -1, ["#e89a48", "#6e3018", "#ffd08a"]);
  line(P, pr, [[0, 4.4, -0.4], [0, 2.2, -0.2], [0, 1.0, 0.7]], 0.62, INK); line(P, pr, [[0, 4.4, -0.4], [0, 2.2, -0.2], [0, 1.0, 0.7]], 0.4, "#a85a26");
  const a = pr([0, 3.25, -0.75]), k = (a[2] * 0.96) / 150, q = side(pr, -1);
  // the mane's shadow on the planks, and night gathering toward the stern
  P.fill(oval(a[0] - 55 * k, a[1] + 75 * k, 315 * k, 300 * k, 30), { clip: q, col: "#2a0c30", a1: 0.55, soft: 14, wob: 0 });
  const st = pr(hp(-1, 0.5, 7));
  P.fill(oval(st[0], st[1], 3.4 * st[2], 4.5 * st[2], 24), { clip: q, col: "#1a1850", a1: 0.6, soft: 110, wob: 0 });
  line(P, pr, [[0, 5.5, 0], [0, 4.2, -0.5]], 0.6, INK); line(P, pr, [[0, 5.5, 0], [0, 4.2, -0.5]], 0.44, "#c8823e");
  P.fill(oval(a[0], a[1], 330 * k, 330 * k, 30), { col: [0.55, 0.3, 0.04], add: 1, soft: 120 * k, a1: 0.5, wob: 0 });
  if (water !== undefined) afloat(P, pr, t, water);
  at(P, { x: a[0], y: a[1], s: k, ...face }, () => figurehead(P, { t, lid }), 640, 360);
  pour(P, pr, t, wet);
}

function wave(P, x, y, w, h, t, seed) {
  const c = 12 * Math.sin(t * 7 + seed), m = x < 640 ? 1 : -1, X = (u) => x + m * u * w;
  const q = [[X(-1.2), 830], [X(-0.9), y - h * 0.2 + c], [X(-0.35), y - h * 0.8 + c], [X(0.2), y - h - c], [X(0.7), y - h * 0.86], [X(0.82), y - h * 0.5, 1], [X(0.52), y - h * 0.66], [X(0.5), y - h * 0.3], [X(1), y + c], [X(1.2), 830]];
  P.fill(q, { col: "#2aa4ec", col2: "#08205e", grad: [x, y - h, x, y + h * 0.5], hard: 0.6, ink: "#071a4a", inkW: 8, wob: 3 });
  const lip = [[X(-0.75), y - h * 0.42 + c], [X(-0.3), y - h * 0.82 + c], [X(0.2), y - h - c], [X(0.68), y - h * 0.86], [X(0.82), y - h * 0.52]];
  P.line(lip, [0, 15, 26, 22, 3], "#e8fbff", { wob: 4 });
  P.line(lip.map(([px, py]) => [px - m * 14, py + 34]), [0, 7, 9, 6, 0], "#5ccaf8", { wob: 3 });
  for (let i = 0; i < 6; i++) P.fill(oval(X(0.3 + 0.9 * hash(seed + i)), y - h * (0.75 + 0.6 * hash(i + seed * 3)) - c, 3 + 7 * hash(seed + i + 2) ** 2, 4 + 9 * hash(seed + i + 2) ** 2, 10), { col: "#e8fbff", ink: "#071a4a", inkW: 2.5 });
}
// the sheet of water she throws as she breaks out
function breach(P, t) {
  const u = ramp(0.04, 0.46, t); if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 70; i++) {
    const h = hash(i + 2), dir = hash(i + 9) * 2 - 1, x0 = 640 + Math.sign(dir) * (180 + 300 * Math.abs(dir)), vx = dir * (380 + 520 * h), vy = -(700 + 900 * hash(i + 4)), T = u * 0.9;
    const x = x0 + vx * T, y = 720 + vy * T + 1100 * T * T, a = Math.atan2(vy + 2200 * T, vx), r = (4 + 17 * hash(i + 5) ** 2) * (1 - u * 0.7), c = Math.cos(a), sn = Math.sin(a), L = 3.4;
    P.fill([[x + c * r * L, y + sn * r * L, 1], [x - sn * r, y + c * r], [x - c * r * 1.4, y - sn * r * 1.4], [x + sn * r, y - c * r]], { col: "#f4feff", col2: "#5cbcf4", grad: [x, y - r, x, y + r], ink: "#0a2a70", inkW: 3, wob: 0 });
  }
}

export function shot2(F, t) {
  const up = outBack(ramp(0.04, 0.46, t)), push = smooth(0.3, 0.92, t), d = twos(t);
  // the hold's one event, at 1.95 s: the figurehead's lids drop and the lens goes in
  const lid = 0.55 * ramp(0.55, 0.675, t), dive = 1 + 0.06 * smooth(0.55, 0.9, t);
  const dy = -8.5 * (1 - up) - 0.15 * Math.sin(Math.max(0, t - 0.46) * 9), roll = -0.16 * (1 - outCubic(ramp(0.05, 0.62, t))) + 0.035 * Math.sin(t * 5);
  const pr = view({ eye: [-4.2 + 1.2 * push, 0.3, -9.6 + 0.8 * push], to: [-0.5, 4.9, 2], f: 990, roll, dy });
  const cam = { x: 640, y: 360, zoom: (1.02 + 0.07 * push) * dive };
  vortex(F, t, { y: 640, flat: 2.6, cam: { zoom: (1 + 0.05 * push) * dive } });
  F.cels((P) => {
    vessel(P, pr, { t: d, lid, wet: smooth(0.14, 0.3, t), pup: () => { const a = pr([-3.5, deckY(2.6) + 2.0, 2.6]); at(P, { x: a[0], y: a[1], s: (a[2] * 0.9) / 230, ang: -0.1 }, () => H.pupFace(P, { t: d, halo: false, open: 1, wow: t < 0.5 ? 0.8 : 0 }), 640, 330); } });
  }, cam);
  F.cels((P) => {
    breach(P, t);
    const surge = 1 + 0.8 * Math.sin(Math.PI * ramp(0.06, 0.5, t));
    for (const [x, y, w, h, s] of [[90, 726, 210, 100, 1], [1180, 716, 240, 126, 8], [350, 770, 180, 74, 3], [920, 772, 200, 82, 5], [640, 790, 230, 60, 11]]) wave(P, x, y + 9 * Math.sin(t * 6 + s), w, h * surge, t, s);
    if (t > 0.1) { S.spray(P, t - 0.1, { x: 280, y: 720, n: 24, k: 1.2, seed: 3 }); S.spray(P, t + 0.2, { x: 1010, y: 720, n: 24, k: 1.2, seed: 19 }); }
  }, { x: 640, y: 360, zoom: dive });
  return { ...LOOK, bloom: 0.4, zoomBlur: 0.1 * Math.exp(-t * 8) + 0.05 * Math.exp(-Math.abs(t - 0.2) * 12), flash: 0.75 * (1 - smooth(0, 0.14, t)), flashC: [0.7, 0.92, 1] };
}
