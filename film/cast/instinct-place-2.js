// The instinct film's place, part two: him as a small black shape, the rival as a black mass with two red points, the twenty-three
// slabs lit blue-white, the line through them (11.25-13.00) and what the beam left (15.45-16.60). Shots are re-exported by
// instinct-place.js, whose load(F) must have run.
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { at } from "../space.js";
import * as C from "./still-flame-set-2.js";
import * as W from "./still-flame-set-3.js";
import { facet, zig } from "./still-flame-set.js";
import { NIGHT, cels, motes, nth, oval, ring, sky } from "./still-flame-mountain-close.js";

export const BLACK = "#04030b";
export const SILVER = "#a9d4ff";
export const LOOK = { bloom: 0.6, knee: 0.92, vig: 0.56, grain: 0.028, fringe: 0.004, sat: 1.08 };

// ---- him, far off: feet at 0, about 100 to the crown; seal head, wild spikes, torn gi, sash tails ------------------------------------
const flipx = (q) => q.map(([x, y, c]) => [-x, y, c]);
export function parts(t = 0, wind = 1, back = false) {
  const w = (i, k = 1) => wind * k * Math.sin(t * 8 + i * 1.9);
  const legs = [[-24, 0, 1], [-11, 0, 1], [-10, -11], [-6, -29], [0, -40, 1], [6, -29], [10, -11], [11, 0, 1], [24, 0, 1], [21, -9], [22, -20, 1], [19, -34], [16, -51], [-16, -51], [-19, -34], [-22, -20, 1], [-21, -9]];
  // the gi top torn off one shoulder, its hem in rags
  const torso = [[-13, -51], [13, -51], [15, -60], [22, -68], [28, -73], [27, -79], [18, -83], [9, -85], [-9, -85], [-18, -83], [-27, -79], [-28, -73], [-23, -68], [-17, -60], [-15, -55], [-21 - w(1, 2), -43 + w(2), 1], [-11, -49, 1]];
  const arm = [[-20, -81], [-29, -79], [-34, -70], [-33, -60], [-37, -51], [-34, -43], [-28, -41], [-25, -46], [-28, -53], [-26, -62], [-22, -70]];
  const sash = [[-6, -53], [-18, -50 + w(3, 2)], [-30 - w(3, 3), -41 + w(4, 3)], [-42 - w(5, 4), -38 + w(6, 5), 1], [-29, -45 + w(4, 2), 1], [-35 - w(7, 3), -28 + w(8, 4), 1], [-17, -43], [-7, -47]];
  const tips = [[-17, -84], [-23, -97], [-18, -113], [-6, -121], [7, -116], [19, -112], [23, -98], [18, -85]];
  const valleys = [[-10, -89], [-12, -96], [-10, -101], [-4, -102], [3, -103], [9, -100], [11, -95], [10, -89]];
  const hair = [[-7, -86, 1]];
  tips.forEach(([x, y], i) => { hair.push([x + w(i, 1.3), y + w(i + 4, 1.3), 1]); if (i < tips.length - 1) hair.push([...valleys[i + 1], 1]); });
  hair.push([7, -86, 1]);
  // a seal's head: round crown, the muzzle's pads wider than the cheeks
  const head = back ? [[-8, -83], [-10, -92], [-8, -100], [0, -104], [8, -100], [10, -92], [8, -83]]
    : [[-7, -82], [-13, -86], [-12, -91], [-9, -94], [-8, -101], [0, -104], [8, -101], [9, -94], [12, -91], [13, -86], [7, -82], [0, -81]];
  return [legs, torso, arm, flipx(arm), sash, hair, head];
}
// the shape standing at (x, y), h tall, lit by a thin rim from behind on both edges
export function figure(P, x, y, h, { t = 0, wind = 1, back = false, rim = SILVER, k: a = 1 } = {}) {
  const k = h / 100, m = (q, dx = 0, dy = 0) => q.map(([px, py, c]) => [x + px * k + dx, y + py * k + dy, c]);
  const list = parts(t, wind, back), o = Math.max(1.4, 0.014 * h);
  for (const [dx, dy, col] of [[-o, -o * 0.6, rim], [o, -o * 0.6, "#8a7cff"]]) for (const q of list) P.fill(m(q, dx, dy), { col, a1: a, wob: 0.2 });
  for (const q of list) P.fill(m(q), { col: BLACK, wob: 0.2 });
  // cold creases of the cloth, the belt, the boots' stripe
  for (const q of [[[-14, -51], [0, -50], [14, -51]], [[-9, -83], [2, -68], [6, -52]], [[-22, -10], [-12, -12]], [[12, -12], [22, -10]]]) P.line(m(q), [0, 1.3 * k, 0], "#3a4a9a", { a1: a, wob: 0.2 });
  if (back) for (const q of [[[-4, -114], [-2, -100], [-6, -90]], [[8, -108], [5, -98], [6, -89]], [[-16, -100], [-9, -92], [-7, -86]]]) P.line(m(q), [0, 1.6 * k, 0], "#2b357a", { a1: a, wob: 0.2 });
}

// ---- the rival, only his black bulk: bald seal dome, mountain shoulders, red heat round him, two red points -------------------------
export function mass(P, x, y, s, { t = 0, flare = 0 } = {}) {
  const m = (q, dx = 0, dy = 0) => q.map(([px, py, c]) => [x + (px + dx) * s, y + (py + dy) * s, c]);
  const br = 4 * Math.sin(t * 4);
  const body = [[-260, 460, 1], [-236, 220], [-280, 150], [-372, 170, 1], [-420, 60], [-372, -46 - br], [-262, -86 - br], [-150, -88 - br], [-92, -130], [92, -130], [150, -88 - br], [262, -86 - br], [372, -46 - br], [420, 60], [372, 170, 1], [280, 150], [236, 220], [260, 460, 1]];
  const head = [[-84, -100], [-112, -130], [-104, -172], [-90, -196], [-76, -240], [-40, -272], [0, -280], [40, -272], [76, -240], [90, -196], [104, -172], [112, -130], [84, -100], [34, -86], [0, -92], [-34, -86]];
  for (const [dx, dy, col] of [[-13, -9, "#ff4a1e"], [13, -9, "#c01c34"], [0, -16, "#ff6a2a"]]) for (const q of [body, head]) P.fill(m(q, dx, dy), { col, wob: 0.6 });
  for (const q of [body, head]) P.fill(m(q), { col: "#0a0410", col2: "#030107", grad: [x, y - 100 * s, x, y + 300 * s], wob: 0.4 });
  // the suit's seams and the breadth of him, in dull red
  for (const q of [[[-250, -60], [-150, 30], [-30, 44], [0, 120]], [[250, -60], [150, 30], [30, 44], [0, 120]], [[-372, 20], [-300, 40], [-262, 140]], [[372, 20], [300, 40], [262, 140]], [[-120, 200], [0, 220], [120, 200]]]) P.line(m(q), [0, 9 * s, 0], "#4a0c1c", { wob: 0.3 });
  for (const d of [-1, 1]) {
    const pad = [[2, -122], [30, -138], [60, -128], [62, -106], [38, -96], [10, -100]].map(([px, py]) => [d * px, py]);
    P.fill(m(pad), { col: "#1c0a16", ink: "#030107", inkW: 4 * s, rim: "#c8382a", rimW: 7 * s, rimDir: [0, 1] });
    for (let i = 0; i < 5; i++) P.fill(oval(x + d * (20 + (i % 3) * 13) * s, y + (-122 + Math.floor(i / 3) * 12) * s, 2.6 * s, 2.6 * s, 8), { col: "#8a2430", wob: 0 });
  }
  P.fill(m([[-22, -140], [0, -148], [22, -140], [10, -124], [0, -120], [-10, -124]]), { col: "#050208", ink: "#7a2030", inkW: 3 * s });
  P.line(m([[0, -120], [0, -104]]), [5 * s, 4 * s], "#050208");
  P.line(m([[-30, -96], [0, -103], [30, -96]]), [0, 6 * s, 0], "#8a2430", { wob: 0.3 });
  P.line(m([[-48, -250], [0, -264], [46, -250]]), [0, 7 * s, 0], "#8a2430", { wob: 0.3 });
  P.line(m([[-74, -192], [-38, -176], [-12, -170]]), [2 * s, 12 * s, 3 * s], "#3a0a16");
  P.line(m([[74, -192], [38, -176], [12, -170]]), [2 * s, 12 * s, 3 * s], "#3a0a16");
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P.line(m([[d * (38 + 6 * i), -122 + 9 * i], [d * 108, -132 + 20 * i], [d * 158, -110 + 34 * i]]), [4.6 * s, 3 * s, 0], "#c2483a", { wob: 0.3 });
  for (const d of [-1, 1]) {
    const [ex, ey] = [x + d * 40 * s, y - 158 * s];
    P.fill(oval(ex, ey, (30 + 26 * flare) * s, (20 + 14 * flare) * s, 20), { col: [1.4, 0.1, 0.06], add: 1, soft: 18 * s, a1: 0.8, wob: 0 });
    P.fill(oval(ex, ey, Math.max(2.2, 11 * s), Math.max(1.6, 6.5 * s), 12), { col: [3, 0.45, 0.2], wob: 0 });
  }
}

// ---- the slabs and the line, blue-white ------------------------------------------------------------------------------------------------
const SLAB = [[-56, -80], [38, -92], [62, -60], [56, 78], [36, 94], [-48, 88], [-60, 58]];
const DARK = { dark: "#0a0820", base: "#1c1844", lit: "#383276", hi: "#8a86dc" };
const LIT = { dark: "#24408e", base: "#5d86e6", lit: "#b4d2ff", hi: "#ffffff" };
export function slab(P, x, y, size, rot, i, lit, flash = 0) {
  if (size < 0.02) return;
  const c = Math.cos(rot), s = Math.sin(rot), q = (dx, dy) => SLAB.map(([a, b]) => [x + dx + (a * c - b * s) * size, y + dy + (a * s + b * c) * size]);
  if (lit) P.fill(oval(x, y, 150 * size, 160 * size), { col: [0.14, 0.3, 1], add: 1, soft: 110 * size, a1: 0.3 + 0.4 * flash, wob: 0 });
  P.fill(q(18 * size, 11 * size).map(([a, b]) => [a, b, 1]), { col: lit ? "#16245c" : "#05040f", ink: "#03020a", inkW: Math.min(6, 3 * size), wob: 0.3 });
  facet(P, q(0, 0), { tones: lit ? LIT : DARK, seed: 5 + i, ink: Math.min(8, 4 * size), ridge: 0.12, key: [-0.4, -0.9] });
  if (size > 0.28) W.numeral(P, i + 1, x + 6 * size, y + 24 * size, 66 * size, lit ? "#14266a" : "#8c86d0");
  if (size > 0.7) for (let k = 0; k < 6; k++) P.line([[x + (-46 + 5 * k) * size, y + (26 + 8 * k) * size], [x + (-30 + 5 * k) * size, y + (16 + 8 * k) * size]], [0, 2 * size, 0], lit ? "#3458ba" : "#100c2e");
  if (!lit) P.line(q(0, 0).slice(0, 3), [0, 3 * size, 0], "#6e86e8", { a1: 0.9 });
  if (flash > 0.15) for (let j = 0; j < 4; j++) { const a = j * 1.571 + 0.5, L = 190 * Math.min(size, 0.55) * (1.6 - flash); P.line([[x + Math.cos(a) * L * 0.45, y + Math.sin(a) * L * 0.45], [x + Math.cos(a) * L * 1.5, y + Math.sin(a) * L * 1.5]], [0, 13 * Math.min(size, 0.55), 0], [1.9, 2.3, 2.8], { wob: 0 }); }
}
export function bolt(P, pts, w0, w1 = w0, t = 0) {
  // two points become a forked stroke, redrawn on every drawing
  if (pts.length === 2) {
    const [[ax, ay], [bx, by]] = pts, l = Math.hypot(bx - ax, by - ay) || 1, nx = (ay - by) / l, ny = (bx - ax) / l, seed = Math.floor(t * 12) * 13 + Math.round(ax + by);
    const j = (k) => (hash(seed + k) - 0.5) * Math.min(l * 0.5, 9 * w0), m = (u, k) => [ax + (bx - ax) * u + nx * j(k), ay + (by - ay) * u + ny * j(k), 1];
    pts = [[ax, ay, 1], m(0.34, 1), m(0.66, 2), [bx, by, 1]];
    if (hash(seed + 7) < 0.4) P.line([m(0.34, 1), [ax + (bx - ax) * 0.5 + nx * j(3) * 4, ay + (by - ay) * 0.5 + ny * j(3) * 4, 1]], [w0 * 0.4, 0], [1.6, 2, 2.7], { wob: 0.4 });
  }
  P.line(pts, [w0 * 2.9, w1 * 2.9], [0.12, 0.25, 1], { add: 1, soft: w0 * 1.3, a1: 0.45, wob: 0 });
  P.line(pts, [w0 * 1.25, w1 * 1.25], "#3450c8", { wob: 0.3 });
  P.line(pts, [w0, w1], "#8fbcff", { wob: 0.4 });
  P.line(pts, [w0 * 0.46, w1 * 0.46], [1.9, 2.3, 2.7], { wob: 0.4 });
}
// tapered strokes running out from a point: the air going past
export function streaks(P, x, y, inner, col, { n = 26, w = 6, seed = 0, a1 = 0.6 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.2 * hash(i + seed), r = inner * (0.85 + 0.7 * hash(i + seed + 3)), L = 200 + 640 * hash(i + seed + 6), c = Math.cos(a), s = Math.sin(a);
    P.line([[x + c * r, y + s * r], [x + c * (r + L), y + s * (r + L)]], [0, w * (0.4 + hash(i + seed + 9)), 0], col, { a1, wob: 0 });
  }
}

// ---- 11.25-13.00 the line -------------------------------------------------------------------------------------------------------------
const N = 23, CLOSE = 12.45, CUT = 145 / 12;
const litAt = (i) => 11.27 + 1.13 * (i / (N - 1)) ** 0.85;
const headAt = (t) => { if (t < litAt(0)) return -1; for (let i = 0; i < N - 1; i++) if (t < litAt(i + 1)) return i + ramp(litAt(i + 1) - 0.07, litAt(i + 1), t); return N - 1; };
const mid = (a, b, u) => a + (b - a) * u;
const path = (i) => [2.8 * Math.sin(i * 0.62), 3.2 + 1.3 * Math.sin(i * 0.93 + 1) + 2 * Math.sin((Math.PI * clamp(i / 24))), -i * 1.5];
const END = [0, -0.6, -28 * 1.5];

function flight(F, t) {
  const d = twos(t), head = Math.max(0, headAt(t));
  // the lens runs behind the head of the light and holds it in the lower middle of the frame
  const c = mid(-0.3, 0, smooth(11.25, 11.4, t)) + head * 0.97;
  const eye = path(c - 3.4), view = { eye: [eye[0] + 3.6, eye[1] + 1.6, eye[2] + 0.6], to: path(c + 1.1), fov: 58, roll: -0.12 + 0.24 * smooth(11.4, 12.05, t) };
  view.to = [view.to[0] + 0.3, view.to[1] - 0.2, view.to[2]];
  F.begin(NIGHT);
  const goal = at(view, [END[0], 2, END[2]]);
  sky(F, t, { light: [clamp(goal.x, 260, 1020), clamp(goal.y, 240, 440)], col: "#5a86ff", k: 0.85, horizon: clamp(goal.y + 90, 350, 520), reach: 380, cam: { x: 640, y: 360, zoom: 1.06, roll: view.roll } });
  cels(F, (P) => {
    const foot = at(view, END);
    if (foot.z > 1) { const s = (foot.k * 7) / 700; mass(P, clamp(foot.x, 240, 1040), clamp(foot.y - 120 * s, 260, 560), s, { t: d }); }
    const items = [];
    for (let i = 0; i < N; i++) {
      const a = at(view, path(i));
      if (a.z < 0.8) continue;
      const age = t - litAt(i), lit = age >= 0, fk = lit ? Math.exp(-age * 9) : 0;
      items.push({ z: a.z, draw: () => slab(P, a.x, a.y, Math.min(1.25, a.k / 150) * (1 + 0.22 * fk), 0.2 * Math.sin(i * 2.3) + (lit ? 0 : 0.1 * Math.sin(d * 4 + i)), i, lit, fk) });
    }
    // the line between them, jumping: a kink out to one side between each pair
    const q = (s) => { const i = Math.floor(s), f = s - i, a = path(i), b = path(i + 1), j = Math.sin(Math.PI * f) * (i % 2 ? 0.55 : -0.55); return [mid(a[0], b[0], f) + j, mid(a[1], b[1], f) + j * 0.6, mid(a[2], b[2], f) + 0.12]; };
    for (let k = 0; k < head * 4 - 1e-6; k++) {
      const a = at(view, q(k / 4)), b = at(view, q(Math.min(head, (k + 1) / 4)));
      if (a.z < 0.8 || b.z < 0.8) continue;
      items.push({ z: (a.z + b.z) / 2 - 0.5, draw: () => bolt(P, [[a.x, a.y], [b.x, b.y]], Math.min(19, a.k * 0.085), Math.min(19, b.k * 0.085), t) });
    }
    items.sort((a, b) => b.z - a.z).forEach((it) => it.draw());
    const tip = at(view, q(head));
    if (tip.z > 0.8) {
      P.fill(oval(tip.x, tip.y, 110, 110), { col: [0.2, 0.45, 1.4], add: 1, soft: 100, a1: 0.7, wob: 0 });
      C.star(P, tip.x, tip.y, Math.min(64, tip.k * 0.26), d * 7, [1.9, 2.3, 2.8]);
    }
    const vp = at(view, path(c + 16));
    streaks(P, vp.x, vp.y, 300, "#8ab4ff", { n: 24, w: 4, seed: nth(t, 11) * 7, a1: 0.55 });
    motes(P, t * 3, 640, 760, { n: 60, spread: 700, rise: 760, col: [0.5, 0.9, 1.8], seed: 40 });
  }, { x: 640, y: 360, zoom: 1 });
  return { ...LOOK, zoomBlur: 0.008 };
}

// the arch: the ring of slabs over him and round him, the line closing on where it began
function arch(F, t) {
  const d = twos(t), u = ramp(CUT, 13, t), shut = t >= CLOSE - 1e-3, age = t - CLOSE;
  const cam = { x: 640, y: 360, zoom: 1.1 - 0.09 * outCubic(u) + (shut ? 0.03 * Math.exp(-age * 7) : 0), roll: -0.035 + 0.05 * u };
  const squeeze = shut ? 1 - 0.07 * outCubic(age / 0.18) : 1;
  const A = (s) => 2.02 + (s / N) * 6.2832;
  const place = (s) => { const a = A(s), n = Math.sin(a); return [640 + 540 * squeeze * Math.cos(a), 362 + (n < 0 ? 270 : 232) * squeeze * n, 1 + 0.34 * n]; };
  const head = shut ? N : headAt(t) + ramp(12.4, CLOSE, t);
  F.begin(NIGHT);
  sky(F, t, { light: [640, 560], col: "#4f74ff", k: 0.85, horizon: 560, reach: 560, cam });
  const half = (P, front) => {
    for (let k = 0; k < head * 3 - 1e-6; k++) {
      const s0 = k / 3, s1 = Math.min(head, (k + 1) / 3);
      const pt = (s) => { const [x, y, z] = place(s), j = Math.sin(Math.PI * (s % 1)) * (Math.floor(s) % 2 ? 26 : -20), a = A(s); return [x + j * Math.cos(a), y + j * Math.sin(a), z]; };
      const a = pt(s0), b = pt(s1);
      if ((Math.sin(A((s0 + s1) / 2)) >= 0) === front) bolt(P, [[a[0], a[1]], [b[0], b[1]]], 8 * a[2] * a[2], 8 * b[2] * b[2], t);
    }
    for (let i = 0; i < N; i++) {
      const [x, y, z] = place(i);
      if ((Math.sin(A(i)) >= 0) !== front) continue;
      const lit = shut || t >= litAt(i), fk = shut ? Math.exp(-age * 8) : lit ? Math.exp(-(t - litAt(i)) * 9) : 0;
      slab(P, x, y + 3 * Math.sin(d * 5 + i), 0.34 * z * z, Math.atan2(y - 362, x - 640) * 0.16 + 0.22 * Math.sin(i * 2.1), i, lit, fk);
    }
  };
  cels(F, (P) => half(P, false), cam);
  cels(F, (P) => {
    // the floor's heat under him, then him
    P.fill(oval(640, 660, 520, 150), { col: [0.55, 0.07, 0.03], add: 1, soft: 150, a1: 0.6, wob: 0 });
    mass(P, 640, 470, 0.86, { t: d, flare: shut ? Math.exp(-age * 5) : 0 });
  }, cam);
  cels(F, (P) => {
    half(P, true);
    if (!shut) { const [x, y] = place(head); C.star(P, x, y, 62, d * 7, [1.9, 2.3, 2.8]); }
    else {
      for (let i = 0; i < N; i++) { const [x, y] = place(i + 0.5); P.line([[x, y], [mid(x, 640, 0.3), mid(y, 420, 0.3)]], [7 * Math.exp(-age * 4), 0], [1.4, 1.9, 2.8], { a1: 0.8, wob: 0 }); }
    }
    motes(P, d, 640, 760, { n: 50, spread: 660, rise: 720, col: [0.5, 0.9, 1.8], seed: 77 });
  }, cam);
  return { ...LOOK, flash: shut && age < 0.09 ? 0.28 : 0, flashC: [0.75, 0.85, 1] };
}
export const line = (F, t) => (t < CUT - 1e-3 ? flight(F, t) : arch(F, t));

// ---- 15.45-16.60 after: from high behind him ------------------------------------------------------------------------------------------
export function after(F, t) {
  const d = twos(t), u = ramp(15.45, 16.6, t);
  const back = smooth(0, 1, u), cam = { x: 640, y: 520 - 162 * back, zoom: 2.1 - 1.09 * back }; // off his back, out to the whole sky
  const cool = 1 - 0.55 * u;
  F.begin(NIGHT);
  sky(F, t, { light: [640, 286], col: "#6f96ff", k: 0.8, horizon: 300, reach: 420, cam });
  F.sky("UIP_SPLIT", { t, b: [640, 300, 16 + 16 * outCubic(u), 0.68 + 0.07 * u], k: cool, blend: "over", ...cam });
  cels(F, (P) => {
    ring(P, 640, 520, 610, 168, { lamp: 0.3, cracks: 1, flameX: 640 });
    // the trench, burnt straight from his feet to the edge of the world
    const L = zig([570, 548], [634, 298], 14, 8, 4), R = zig([710, 548], [646, 298], 14, 8, 8), cut = [...L, ...R.reverse()].map(([x, y]) => [x, y, 1]);
    R.reverse();
    P.fill(cut, { col: "#05030c", ink: "#010005", inkW: 5, wob: 1.4 });
    for (const [side, s] of [[L, -1], [R, 1]]) {
      P.line(side.map(([x, y]) => [x + s * 5, y]), [9, 1], "#3a3478", { wob: 1.4 });
      P.line(side.map(([x, y]) => [x + s * 2, y]), [3.6, 0.6], "#9cc0ff", { a1: 0.9 * cool, wob: 1 });
    }
    // the white heart of it, cooling
    bolt(P, zig([640, 544], [640, 300], 11, 12, 21), 11 * cool, 1);
    P.fill(oval(640, 554, 210, 54), { col: [0.22, 0.42, 1.2], add: 1, soft: 60, a1: 0.85 * cool + 0.15, wob: 0 });
    for (let i = 0; i < 16; i++) {
      const k = hash(i + 31) * 0.92, y = mid(540, 310, k), w = mid(70, 7, k), s = i % 2 ? 1 : -1;
      P.line(zig([640, y], [640 + s * w * (1.3 + hash(i)), y - 26 * (1 - k)], 4, 7 * (1 - k), i), [5 * (1 - k) + 1, 0], "#020108");
      C.chip(P, 640 + s * w * (1.15 + 0.5 * hash(i + 2)), y - 6 - 14 * Math.sin(d * 3 + i) * (i % 3 ? 0 : 1), 4 + 22 * (1 - k) ** 2 * hash(i + 5), i + d, i + 3);
    }
    // smoke peeling off its lips
    for (let i = 0; i < 26; i++) {
      const life = (hash(i + 5) + d * 0.42) % 1, k = hash(i + 61) * 0.9, s = i % 2 ? 1 : -1;
      const x = 640 + s * (mid(74, 8, k) + 90 * life * (1 - k)), y = mid(540, 312, k) - 90 * life * (1 - k * 0.7), r = (6 + 30 * life) * (1 - 0.8 * k);
      const puff = Array.from({ length: 11 }, (_, j) => { const a = (j / 11) * 6.283, q = r * (j % 2 ? 1.16 : 0.86) * (0.8 + 0.4 * hash(i * 9 + j)); return [x + q * 1.3 * Math.cos(a), y + q * Math.sin(a)]; });
      P.fill(puff, { col: "#1b1640", a1: 0.75 * (1 - life) });
      P.line(puff.slice(5, 10), [0, 2.4, 0], "#6f8ce0", { a1: 0.7 * (1 - life) });
    }
    // the twenty-three, whole across the sky
    const pos = Array.from({ length: N }, (_, i) => { const a = Math.PI * (1.015 + (i / (N - 1)) * 0.97); return [640 + 572 * Math.cos(a), 338 + 252 * Math.sin(a)]; });
    for (let i = 0; i < N - 1; i++) bolt(P, [pos[i], pos[i + 1]], 6, 6, t);
    pos.forEach(([x, y], i) => slab(P, x, y + 3 * Math.sin(d * 3 + i), 0.24, Math.atan2(y - 338, x - 640) + 1.571, i, true, Math.max(0, Math.sin(d * 5 - i * 0.55)) ** 8 * 0.3));
  }, cam);
  cels(F, (P) => {
    // him with his back to us, his shadow toward the lens
    P.fill(oval(640, 536, 74, 92), { col: [0.3, 0.55, 1.35], add: 1, soft: 66, a1: 0.75, wob: 0 });
    P.fill(oval(640, 604, 62, 11), { col: "#010006", a1: 0.9, soft: 3 });
    P.fill([[612, 602, 1], [668, 602, 1], [716, 700, 1], [564, 700, 1]], { col: "#010006", a1: 0.65, soft: 5 });
    figure(P, 640, 606, 144, { t: d, back: true, wind: 3 });
    for (const [x, y, r] of [[70, 706, 130], [236, 744, 70], [1214, 702, 148], [1052, 752, 80]]) C.chip(P, x, y, r, x, 7, { tones: { dark: "#030209", base: "#0b0820", lit: "#1d1846", hi: "#8fa8ff" } });
    motes(P, d * 0.8, 640, 640, { n: 40, spread: 420, rise: 420, col: [0.5, 0.9, 1.8], seed: 61 });
  }, cam);
  return { ...LOOK, bloom: 0.55 };
}
