// The giant and its space: a black hole with a face, the dark dimension round it, and the rock he lands on. World: metres, y up,
// ROCK (the top of the slab, where his feet are) at the origin, the giant far down -z. Sheet: 1280 x 720.
//
//   load(F)
//   back(F, view, { t, eyes, mouth, anger, fear, crack, turn, fold, notches, near, loom, wake, dial, at, rock, shadow, sour, charge, split, lit, lean, tilt })
//     sour: 1 turns the grin down. charge: how white the maw burns. split: its picture flies apart in plates. lit: the light left in them.
//     lean: [x, y] sheet px and tilt: radians the head is carried by, on top of where it hangs in the sky.
//     turn: radians the disc is wound (the dial shows while it is not 0; dial: 0 hides it). notches: cuts on the rock, 0..57.
//     near: steps closer (nearer() sets it on the view). loom: extra size of the face. wake: 0 a plain black hole, 1 the face
//     (left out, it comes as the eyes open). at: sheet point the space folds into (left out: over the sorcerer's paw).
//     gaze: sheet x the eyes look at (430).
//   front(F, view, { t, far })           drifting rock and tendrils nearer than depth far, over the figure
//   strike(F, P, { age, kind, to, split, apart: the angle the halves are turned by, one or two }) after back(), inside an F.cels with the plain sheet camera
//   eye(F, P, { t, pupil, open, look, fear, lights })  one of its eyes over the whole frame; lights 0..1: his fifty-seven in it
//   FACE, ROCK, BARGAIN, nearer(view, u), aim(eye, sx, sy, fov, roll), heroCam(F, view), faceOn(view) -> { x, y, r, eyes, mouth }
import { march, space, at, basis, stand } from "../space.js";
import { clamp, hash, outCubic, smooth, burst } from "../fx.js";
import { mix } from "../painter.js";
import { EYE, sky } from "./returner-void-sky.js";
import { rock } from "./returner-void-rock.js";

const TAU = 6.283185;
const unit = (a) => a.map((v) => v / Math.hypot(...a));
const rayOf = (view, sx, sy) => { const { f, r, u, lens } = basis(view); return unit(f.map((v, i) => v * lens + (r[i] * (sx - 640)) / 360 + (u[i] * (360 - sy)) / 360)); };
// the point of the world that a view shows at (sx, sy), `dist` metres out
const out = (view, sx, sy, dist) => rayOf(view, sx, sy).map((v, i) => view.eye[i] + v * dist);

export const ROCK = [0, 0, 0];
// the bargain: low, behind him, looking up; his feet at (430, 604), a 2 m figure 300 px tall
export const BARGAIN = (() => {
  const f = [0, Math.sin(0.14), -Math.cos(0.14)], v = { eye: [0, 0, 0], to: f, roll: 0, fov: 40 };
  const d = rayOf(v, 430, 604), len = 6.6 / d.reduce((s, c, i) => s + c * f[i], 0), eye = d.map((c, i) => ROCK[i] - c * len);
  return { eye, to: eye.map((c, i) => c + f[i]), roll: 0, fov: 40 };
})();
export const FACE = out(BARGAIN, 812, 314, 1000);
const SHADOW = 204 / at(BARGAIN, FACE).k; // metres: the radius of the giant's shadow

// a view from `eye` that puts the giant's face at (sx, sy), for any swing or flight that must keep it in frame
export function aim(eye, sx = 812, sy = 314, fov = 40, roll = 0) {
  const want = unit(FACE.map((v, i) => v - eye[i]));
  let f = want;
  for (let n = 0; n < 8; n++) {
    const got = rayOf({ eye: [0, 0, 0], to: f, roll, fov }, sx, sy);
    f = unit(f.map((v, i) => v + want[i] - got[i]));
  }
  return { eye, to: eye.map((v, i) => v + f[i]), roll, fov };
}
// a step (u = 1) nearer: the same framing, he stands larger and the face larger still
export function nearer(view, u) {
  const k = 1 - 0.14 * clamp(u, 0, 2.4), eye = view.eye.map((v, i) => ROCK[i] + (v - ROCK[i]) * k);
  return { ...view, eye, to: view.to.map((v, i) => v + eye[i] - view.eye[i]), near: (view.near ?? 0) + u };
}
export const HERO = { foot: 690, px: 560, m: 2 };
export const heroCam = (F, view) => stand(F, view, ROCK, HERO);

export function faceOn(view, o = {}) {
  const a = at(view, FACE);
  if (a.z <= 0) return { x: 640, y: 290, r: 0, k: 0, roll: 0, eyes: [[555, 250], [725, 250]], mouth: [640, 400] };
  const up = at(view, [FACE[0], FACE[1] + SHADOW, FACE[2]]), roll = Math.atan2(up.x - a.x, a.y - up.y) + (o.tilt ?? 0);
  a.x += o.lean?.[0] ?? 0; a.y += o.lean?.[1] ?? 0;
  const r = a.k * SHADOW * (1 + 0.5 * (o.near ?? view.near ?? 0)) * (1 + (o.loom ?? 0)), k = r / 2.598;
  const spin = -clamp(o.turn ?? 0, -3, 3) * 0.09;
  const pt = (x, y) => {
    const c = Math.cos(spin), s = Math.sin(spin), qx = c * x - s * y, qy = s * x + c * y;
    return [a.x + (qx * Math.cos(roll) + qy * Math.sin(roll)) * k, a.y + (qx * Math.sin(roll) - qy * Math.cos(roll)) * k];
  };
  return { x: a.x, y: a.y, r, k, roll, pt, eyes: [pt(-1.05, 0.52), pt(1.05, 0.52)], mouth: pt(0, -1.55) };
}

// ---- the worlds -----------------------------------------------------------------------------------------------------------------
// seen from the bargain: sheet x, y, distance, radius in px, kind (0 veined, 1 banded, 2 cratered), ringed
const SEEN = [
  [58, 52, 260, 182, 1, 1], [1226, 672, 175, 150, 0, 0], [322, 178, 430, 40, 2, 0], [1240, 60, 390, 40, 0, 0],
  [160, 428, 560, 27, 1, 0], [1120, 462, 640, 17, 2, 0], [512, 62, 820, 18, 0, 0], [40, 676, 300, 86, 2, 0],
  [244, 296, 900, 7, 2, 0], [1238, 352, 720, 13, 1, 1], [416, 214, 950, 5, 0, 0], [1074, 34, 900, 9, 2, 0],
];
// out of that frame: they come by when the camera travels. x, y, z, radius in metres
const ASIDE = [[-38, 14, -40, 6, 0, 0], [62, -24, -22, 5, 1, 1], [86, 40, -95, 9, 2, 0], [-150, -30, -170, 17, 1, 0], [168, 34, -210, 20, 0, 0], [-72, 94, -150, 8, 0, 0], [-88, 24, -95, 9, 0, 0],
  // behind the bargain's camera: the flight in passes them, and they hang behind his earlier selves
  [74, 40, 262, 42, 0, 0], [-78, -34, 190, 32, 0, 0], [-46, 70, 120, 13, 2, 0], [44, -22, 128, 9, 0, 0], [150, 20, 330, 30, 2, 0]];
const WORLDS = [
  ...SEEN.map(([sx, sy, d, r, kind, ring]) => { const p = out(BARGAIN, sx, sy, d); return { p, r: r / at(BARGAIN, p).k, kind, ring }; }),
  ...ASIDE.map(([x, y, z, r, kind, ring]) => ({ p: [x, y, z], r, kind, ring })),
];

export function load(F) {
  F.air.voidSky = F.g.pass(sky(WORLDS, FACE));
  space(F, "voidRock", rock(FACE));
  F.shader("VOID_EYE", EYE);
}

// the way the fold carries a point of the unfolded sheet (the inverse is in the sky shader)
function folding(fold, [cx, cy]) {
  const k = mix(1, 0.055, smooth(0, 1, fold)), Rf = mix(1650, 50, fold ** 0.55);
  return { Rf, map: (x, y) => {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) * k, a = -fold * fold * 8.5 * (0.35 + Math.exp(-r / Math.max(Rf, 80)));
    const c = Math.cos(a), s = Math.sin(a), in_ = r > Rf ? 0 : 1;
    return [cx + (c * dx - s * dy) * k * in_, cy + (s * dx + c * dy) * k * in_, k * in_];
  } };
}

export function back(F, view, o = {}) {
  const { t = 0, eyes = 1, mouth = 0, anger = 0, fear = 0, crack = 0, turn = 0, fold = 0, notches = 0 } = o;
  const face = (F.giant = faceOn(view, o)), { f, r, u, lens } = basis(view);
  const hand = at(view, [0.72, 0.72, 0.25]), centre = o.at ?? (hand.z > 0 ? [hand.x, hand.y] : [640, 380]);
  const him = at(view, [0, 0.95, 0]), calm = o.rock !== false && him.z > 0.5; // the dark kept behind the sorcerer
  F.g.draw(F.air.voidSky, F.paint, {
    uHero: calm ? [him.x, him.y, clamp(him.k * 2.2, 1, 480), 1] : [0, 0, 1, 0],
    uT: t, uPx: 1280 / F.paint.w, uLens: lens, uEye: view.eye, uRight: r, uUp: u, uFwd: f, uJolt: F.jolt,
    uFace: [face.x, face.y, face.r, face.roll], uE: [eyes, mouth, anger, fear],
    uF: [crack, turn, fold, o.wake ?? clamp(eyes * 4)], uG: [...centre, o.dial ?? clamp(Math.abs(turn) * 1.6), clamp(((o.gaze ?? 430) - face.x) / 400, -1, 1)],
    uH: [o.charge ?? 0, o.split ?? 0, o.sour ?? 0, o.lit ?? 1],
  });
  const fd = (F.giantFold = fold > 0 ? folding(fold, centre) : null);
  if (fold < 0.97) F.cels((P) => {
    const draw = () => {
      tendrils(P, view, face, t, anger, fear);
      veins(P, view, t);
      motes(P, view, t);
      debris(P, view, face, t, 0.3, 1e4);
    };
    if (fd) P.with(fd.map, draw); else draw();
  });
  if (o.rock !== false) slab(F, view, { t, notches, shadow: o.shadow });
}
// the rock alone, for a shot that draws him behind its lip
export function slab(F, view, { t = 0, notches = 0, shadow = 1 } = {}) {
  march(F, "voidRock", view, { t, k: notches, a: [shadow, 0, 0, 0], far: Math.hypot(view.eye[0], view.eye[1] + 0.9, view.eye[2] + 0.4) + 5, ink: 2.6 });
}

export function front(F, view, o = {}) {
  const { t = 0, far = 6 } = o, face = F.giant ?? faceOn(view), fd = F.giantFold;
  F.cels((P) => {
    const draw = () => { debris(P, view, face, t, 0.3, far); wisps(P, view, t, far); };
    if (fd) P.with(fd.map, draw); else draw(); // what is wound away goes with the rest
  });
}

// ---- veins, tendrils, motes, rubble --------------------------------------------------------------------------------------------
// a long line drawn in short runs, so that each is painted over its own small box
function runs(P, pts, w, col, o) {
  const n = pts.length - 1;
  for (let i = 0; i < n; i += 4) {
    const part = pts.slice(i, Math.min(n, i + 4) + 1);
    P.line(part, part.map((_, j) => w((i + j) / n)), col, { wob: 0, step: 14, ...o });
  }
}
// a sagging, writhing curve of the world, projected; null where it passes behind the eye
function strand(view, a, c, b, t, seed, wig, n = 24) {
  let pts = [], best = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, s = Math.sin(Math.PI * u) * wig;
    const p = a.map((x, k) => v * v * x + 2 * u * v * c[k] + u * u * b[k] + s * Math.sin(u * (11 + 3 * k) + t * (0.7 + 0.2 * k) + seed * 2.1 + k * 2));
    const q = at(view, p);
    if (q.z < 1) { if (pts.length > best.length) best = pts; pts = []; continue; } // what is behind the eye is left out
    pts.push([q.x, q.y, q.k]);
  }
  if (best.length > pts.length) pts = best;
  return pts.length > 5 ? pts : null;
}
const LINKS = [[0, 4, -18], [1, 5, -34], [19, 21, 26], [20, 22, -20], [22, 1, 24], [19, 23, 30]];
function veins(P, view, t) {
  LINKS.forEach(([i, j, sag], n) => {
    const A = WORLDS[i], B = WORLDS[j], d = unit(B.p.map((v, k) => v - A.p[k]));
    const a = A.p.map((v, k) => v + d[k] * A.r * 0.9), b = B.p.map((v, k) => v - d[k] * B.r * 0.9);
    const c = a.map((v, k) => (v + b[k]) / 2 + [0, -sag, sag * 0.4][k]);
    const pts = strand(view, a, c, b, t, n, Math.hypot(...b.map((v, k) => v - a[k])) * 0.025);
    if (!pts) return;
    const taper = (u) => 0.5 + 1.1 * Math.abs(2 * u - 1) ** 3;
    runs(P, pts, (u) => 9 * taper(u), [0.02, 0.18, 0.45], { add: 1, soft: 8, a1: 0.14 });
    runs(P, pts, (u) => 1.6 * taper(u), [0.05, 0.28, 0.46], { a1: 0.75 });
    for (let k = 0; k < 2; k++) {
      const u = (t * 0.23 + hash(n * 7 + k) + k * 0.5) % 1, m = Math.floor(u * (pts.length - 2)), p = pts[m], q = pts[m + 2];
      P.line([p, q], [1, 4, 1], [0.2, 0.62, 0.85], { add: 1, soft: 2.5, wob: 0 });
    }
  });
}
// the giant's own arms of dark fire, holding worlds
const ARMS = [[-3.5, 1.5, 0, 0], [3.7, 0.4, 1, 1], [3.1, 2.4, 3, 2], [-3.3, -1.7, 7, 3], [-2.4, 3.3, 6, 4]];
function tendrils(P, view, face, t, anger, fear) {
  if (!face.pt) return;
  for (const [qx, qy, w, n] of ARMS) {
    const a = face.pt(qx * 1.12, qy), W = WORLDS[w], e = at(view, W.p);
    if (e.z < 1) continue;
    const dx = e.x - a[0], dy = e.y - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bow = (n % 2 ? 1 : -1) * (0.16 + 0.05 * anger);
    const end = [e.x - (dx / L) * W.r * e.k * 0.7, e.y - (dy / L) * W.r * e.k * 0.7];
    const pts = Array.from({ length: 21 }, (_, i) => {
      const u = i / 20, s = Math.sin(Math.PI * u), sway = (s * bow + Math.sin(u * 9 - t * (1.3 + anger) + n * 2) * 0.05 * (1 - u * 0.5) * (1 + anger)) * L * (1 - 0.6 * fear);
      return [mix(a[0], end[0], u) + nx * sway, mix(a[1], end[1], u) + ny * sway];
    });
    const thick = face.r * 0.20, wd = (u) => thick * (1 - u) ** 1.4 + 3.5;
    runs(P, pts, (u) => wd(u) + 2.5, "#2c125e", {});
    runs(P, pts, wd, "#0b0324", {});
    runs(P, pts.map(([x, y], i) => [x + nx * wd(i / 20) * 0.2, y + ny * wd(i / 20) * 0.2]), (u) => wd(u) * 0.09, "#35136a", {});
    // it curls round what it holds
    const R = W.r * e.k * 1.12, from = Math.atan2(end[1] - e.y, end[0] - e.x);
    const curl = Array.from({ length: 13 }, (_, i) => { const g = from + (n % 2 ? 1 : -1) * (i / 12) * 2.6; return [e.x + Math.cos(g) * R, e.y + Math.sin(g) * R * (0.8 + 0.2 * Math.cos(i / 4))]; });
    runs(P, curl, (u) => 7 * (1 - u) + 1, "#2c125e", {});
    runs(P, curl, (u) => 5 * (1 - u) + 0.5, "#0b0324", {});
  }
}
const MOTES = Array.from({ length: 230 }, (_, i) => [(hash(i + 1) - 0.5) * 190, (hash(i + 301) - 0.42) * 105, -6 - hash(i + 601) ** 1.4 * 420]);
function motes(P, view, t) {
  MOTES.forEach(([x, y, z], i) => {
    const q = at(view, [x + Math.sin(t * 0.21 + i) * 1.3, y + Math.sin(t * 0.33 + i * 2.7) * 0.9, z]);
    if (q.z < 9 || q.x < -10 || q.x > 1290 || q.y < -10 || q.y > 730) return;
    const d = clamp(q.k * 0.13, 1.5, 5.5) * (0.6 + 0.8 * hash(i + 900)), tw = 0.55 + 0.45 * Math.sin(t * (1.5 + hash(i)) + i * 9);
    const col = i % 3 === 0 ? [0.4, 1.6, 2.0] : i % 3 === 1 ? [1.8, 0.45, 1.4] : [1.5, 1.35, 2.0];
    P.line([[q.x, q.y], [q.x + 0.6, q.y]], [d * 0.8, d * 0.8], col.map((c) => c * 0.34), { add: 1, soft: d * 0.55, a1: tw * 0.8, wob: 0 });
  });
}
// broken rock adrift round the slab: x, y, z, radius
const DEBRIS = [
  [-3.8, 2.6, -1.5, 0.3], [4.9, -0.25, 0.8, 0.4], [7.5, 3.8, -5, 0.5], [-3.4, -2.1, 2.2, 0.28], [9, 0.8, -7, 0.7], [-7.5, 4.6, -9, 0.9], [2.6, -2.4, 3.3, 0.22],
  [-2.6, 3.9, 0.5, 0.16], [8.5, -3, -12, 1.4], [-10, -3.5, -14, 1.6], [-6, 9, -16, 0.8], [-1.9, -3.2, -6, 0.6], [24, 12, -30, 2.2], [-14, 8, -34, 2.0],
  [-5.2, 0.4, -12, 0.3], [11, 7.6, -14, 0.35], [-9, 1.5, -22, 0.5], [13, -4, -20, 0.6], [5, -5.5, -18, 0.8], [-9, 9, -24, 0.45],
];
function debris(P, view, face, t, near, far) {
  DEBRIS.map((d, i) => ({ d, i, q: at(view, [d[0], d[1] + Math.sin(t * 0.55 + i * 1.7) * 0.16, d[2]]) }))
    .filter(({ q }) => q.z > near && q.z < far).sort((a, b) => b.q.z - a.q.z)
    .forEach(({ d, i, q }) => {
      const R = d[3] * q.k, lx = face.x - q.x, ly = face.y - q.y, l = Math.hypot(lx, ly) || 1, soft = q.z < 4.5 ? (4.5 - q.z) * 5 : 0;
      if (R < 1 || q.x < -R * 2 || q.x > 1280 + R * 2 || q.y < -R * 2 || q.y > 720 + R * 2) return;
      const ang = i + t * 0.14 * (hash(i + 5) - 0.5) * 4;
      const pts = Array.from({ length: 8 }, (_, j) => { const a = ang + (j / 8) * TAU + (hash(i * 9 + j) - 0.5) * 0.55, rr = R * (0.55 + 0.7 * hash(i * 9 + j + 40)); return [q.x + Math.cos(a) * rr, q.y + Math.sin(a) * rr * 0.82, 1]; });
      const haze = smooth(2, 30, q.z), tone = (near_, far_) => near_.map((c, k) => mix(c, far_[k], haze));
      P.fill(pts, { col: tone([0.075, 0.042, 0.19], [0.105, 0.065, 0.27]), col2: tone([0.035, 0.018, 0.10], [0.085, 0.048, 0.22]), grad: [q.x, q.y - R, q.x, q.y + R], hard: 0.6, ink: "#06011a", inkW: Math.min(2.4, R * 0.07), rim: tone([0.20, 0.12, 0.45], [0.17, 0.11, 0.38]), rimW: R * 0.08, rimDir: [lx / l, ly / l], soft });
      // one facet catching the fill light
      const top = pts.filter((p) => p[1] < q.y).slice(0, 4);
      if (top.length > 1) P.fill([...top, [q.x + R * 0.1, q.y + R * 0.05, 1]], { col: tone([0.11, 0.065, 0.28], [0.125, 0.08, 0.31]), clip: pts, soft, a1: 0.95 });
      P.line([[q.x - R * 0.4, q.y + R * 0.1], [q.x + R * 0.05, q.y - R * 0.02], [q.x + R * 0.3, q.y + R * 0.35]], [0, R * 0.07, 0], "#06011a", { clip: pts, soft: soft * 0.5 });
    });
}
// dark wisps close to the lens, at the corners only
const WISPS = [[[-90, 500, 4.6], [70, 590, 4.9], [120, 790, 4.4]], [[1380, 190, 4.4], [1200, 40, 5.0], [1020, -40, 4.6]]]
  .map((w) => w.map(([x, y, d]) => out(BARGAIN, x, y, d)));
function wisps(P, view, t, far) {
  WISPS.forEach(([a, c, b], i) => {
    if (at(view, c).z > far) return;
    const pts = strand(view, a, c, b, t * 1.4, i * 3 + 1, 0.16);
    if (!pts || pts.length < 11) return;
    const w = (u) => (pts[10][2] * 0.17) * Math.sin(Math.PI * (0.08 + 0.84 * u)) ** 1.5;
    runs(P, pts, (u) => w(u) + 3, "#24104e", { soft: 2 });
    runs(P, pts, w, "#0a0320", { soft: 2 });
    runs(P, pts.map(([x, y]) => [x, y - pts[10][2] * 0.02]), (u) => w(u) * 0.08, "#301260", {});
  });
}

// ---- the blow -------------------------------------------------------------------------------------------------------------------
const lerp2 = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
// a torn band from a to b, w0 wide to w1, its edges running toward b
function band(a, b, w0, w1, age, seed, jag = 0.24) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], f = Math.floor(age * 12), A = [], B = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14, w = mix(w0, w1, u ** 1.3) / 2, p = lerp2(a, b, u);
    for (const [list, s] of [[A, 1], [B, -1]]) {
      const k = w * (1 + jag * (hash(seed + i * 3 + f * 17 + s) - 0.4) + 0.13 * Math.sin(u * 26 - age * 38 + s * 2 + seed));
      list.push([p[0] + n[0] * k * s, p[1] + n[1] * k * s]);
    }
  }
  return [...A, [b[0] + (dx / L) * w1 * 0.3, b[1] + (dy / L) * w1 * 0.3], ...B.reverse()];
}
const COLD = [[0.42, 0.06, 1.0], "#4a0f9a", "#14002e", [1.05, 0.16, 0.90], [1.55, 1.05, 2.1], [2.8, 2.7, 3.1]];
export function ray(P, a, b, w0, w1, age, seed, fade, pal = COLD) {
  P.fill(band(a, b, w0 * 2.3, w1 * 2.0, age, seed), { col: pal[2], soft: 16, a1: 0.72 * fade, wob: 0 });
  P.fill(band(a, b, w0 * 1.62, w1 * 1.42, age, seed + 5), { col: pal[2], a1: fade, wob: 0 });
  P.fill(band(a, b, w0 * 1.2, w1 * 1.12, age, seed + 3), { col: pal[1], ink: pal[2], inkW: 4, a1: fade, wob: 0 });
  P.fill(band(a, b, w0 * 0.92, w1 * 0.84, age, seed + 9, 0.34), { col: pal[3], a1: fade, wob: 0 });
  P.fill(band(a, b, w0 * 0.62, w1 * 0.56, age, seed + 21, 0.30), { col: pal[4], a1: fade, wob: 0 });
  P.fill(band(a, b, w0 * 0.28, w1 * 0.27, age, seed + 33, 0.20), { col: pal[5], a1: fade, wob: 0 });
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L];
  for (let i = 0; i < 18; i++) {
    const u = (age * (2.2 + hash(i + seed)) + hash(i + seed + 40)) % 0.86, side = (hash(i + seed + 70) - 0.5) * 1.15;
    const p = (v) => { const c = lerp2(a, b, v), k = side * mix(w0, w1, v ** 1.3); return [c[0] + n[0] * k, c[1] + n[1] * k]; };
    P.line([p(u), p(u + 0.07), p(u + 0.14)], [0, 3 + 9 * u, 0], i % 3 ? [2.4, 1.9, 2.8] : [0.12, 0.0, 0.3], { a1: fade * (i % 3 ? 0.95 : 0.8), wob: 0 });
  }
}
export function star(P, [x, y], R, age, fade) {
  const f = Math.floor(age * 24), pts = [];
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU + f * 0.7, r = R * (i % 2 ? 0.20 + 0.1 * hash(i + f) : 0.55 + 0.65 * hash(i * 3 + f)); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 1]); }
  P.fill(pts, { col: [0.9, 0.2, 1.3], add: 1, soft: 9, a1: 0.8 * fade, wob: 0 });
  P.fill(pts.map(([px, py]) => [x + (px - x) * 0.62, y + (py - y) * 0.62, 1]), { col: [2.6, 2.3, 3.1], a1: fade, wob: 0 });
}
// one lance of black fire from a, its tip u of the way to e. big: "tip" it comes at us, "root" it goes away from us
export function lance(P, a, e, { u = 1, w = 80, seed = 0, age = 0, fade = 1, big = "tip", sway = 1 } = {}) {
  if (u <= 0 || fade <= 0) return;
  const i = seed, tip = lerp2(a, e, u), dx = tip[0] - a[0], dy = tip[1] - a[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L, dx / L], f = Math.floor(age * 12);
  const bend = (i % 2 ? 1 : -1) * (70 + 60 * hash(i)) * (1 - u * 0.35) * sway;
  const on = (v, s) => { const c = lerp2(a, tip, v), k = bend * Math.sin(Math.PI * v) * (0.7 + 0.3 * Math.sin(v * 9 + i)) + s; return [c[0] + n[0] * k, c[1] + n[1] * k, 1]; };
  const A = [], B = [];
  for (let j = 0; j <= 10; j++) {
    const v = j / 11, h = (w * 1.3 * (big === "tip" ? 0.10 + 0.90 * v ** 1.3 : 1 - 0.72 * v) * (1 - v ** 5)) / 2;
    for (const [list, side] of [[A, 1], [B, -1]]) {
      const [x, y] = on(v, side * h); list.push([x, y]);
      if (j > 5 && j < 10 && hash(i * 31 + j * 7 + side + f) > 0.72) list.push(on(v - 0.05, side * h * (1.6 + 0.5 * hash(j + i + f))), on(v + 0.05, side * h * 0.95)); // a barb, near the point only
    }
  }
  const body = [...(big === "tip" ? [[...a, 1]] : []), ...A, [...tip, 1], ...B.reverse()];
  P.fill(body, { col: "#04000f", soft: 14, a1: 0.7 * fade, wob: 0 });
  P.fill(body, { col: "#0b0122", col2: "#1d0850", grad: [a[0], a[1], ...tip], hard: 0.2, ink: [1.15, 0.2, 1.0], inkW: 3.6, a1: fade, wob: 0 });
  P.line([on(0.06, w * 0.10), on(0.4, w * 0.16), on(0.72, w * 0.2), on(0.95, 0)], [0, w * 0.10, w * 0.16, 0], "#4a1aa8", { a1: fade, clip: body, wob: 0 });
  P.line([on(0.7, 0), on(0.9, 0), on(1, 0)], [0, w * 0.10, 2], [2.2, 1.5, 2.6], { a1: fade, wob: 0 });
}
export function strike(F, P, { age, kind = "beam", to = [430, 450], split = 0, apart = 0.92 }) {
  if (age < 0) return;
  const face = F.giant?.pt ? F.giant : faceOn(BARGAIN);
  if (kind === "spikes") {
    const fade = 1 - smooth(0.34, 0.6, age);
    // out of the temples, the cheeks, the maw and the jaw: thickest where they come at us
    if (fade > 0) [[-2.5, 1.9], [2.7, 1.4], [-2.5, -0.5], [2.5, -1.0], [0, -1.5], [-1.1, -2.3], [1.4, -2.2]].forEach(([qx, qy], i) => {
      const e = [to[0] + (hash(i + 3) - 0.5) * 110, to[1] + (hash(i + 13) - 0.5) * 130];
      lance(P, face.pt(qx, qy), e, { u: outCubic((age - 0.014 * i) / 0.1), w: (i === 4 ? 128 : 88) * (0.75 + 0.5 * hash(i + 8)), seed: i, age, fade });
    });
    const hit = age - 0.1;
    if (hit >= 0 && hit < 0.5) star(P, to, 150 * outCubic(hit / 0.08) * (1 - hit), age, 1 - smooth(0.04, 0.2, hit));
    burst(P, hit, to[0], to[1], 14, 420, [1.7, 0.9, 2.2], 7);
    return;
  }
  const fade = 1 - smooth(1.6, 2.0, age);
  if (fade <= 0) return;
  const from = face.mouth, u = outCubic(age / 0.14), tip = lerp2(from, to, u), w0 = face.r * 0.13, w1 = mix(w0, 215, u);
  ray(P, from, tip, w0, w1 * (split > 0 ? 0.82 : 1), age, 11, fade);
  // rings shed at the maw
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1, ax = [dx / L, dy / L], n = [-ax[1], ax[0]];
  for (let i = 0; i < 3; i++) {
    const v = (age * 1.9 + i / 3) % 1, c = lerp2(from, to, v * 0.42 * u), R = mix(w0, w1, v * 0.42) * (0.9 + 0.9 * v);
    const ring = Array.from({ length: 17 }, (_, j) => { const g = (j / 16) * TAU; return [c[0] + n[0] * Math.cos(g) * R + ax[0] * Math.sin(g) * R * 0.26, c[1] + n[1] * Math.cos(g) * R + ax[1] * Math.sin(g) * R * 0.26]; });
    runs(P, ring, () => 5 * (1 - v), [2.0, 1.1, 2.6], { add: 1, a1: (1 - v) * fade });
  }
  if (split > 0) {
    const s = outCubic(split);
    for (const side of [1, -1]) {
      const g = side * (apart[side > 0 ? 0 : 1] ?? apart), d = [ax[0] * Math.cos(g) - ax[1] * Math.sin(g), ax[0] * Math.sin(g) + ax[1] * Math.cos(g)];
      ray(P, to, [to[0] + d[0] * 1000 * s, to[1] + d[1] * 1000 * s], w1 * 0.20, w1 * 0.66, age, side > 0 ? 51 : 87, fade);
    }
    star(P, to, 150 + 60 * s, age, fade);
    P.line([[to[0] - 520 * s, to[1]], [to[0], to[1]], [to[0] + 520 * s, to[1]]], [0, 9, 0], [2.0, 1.6, 2.9], { add: 1, soft: 5, a1: fade, wob: 0 });
  } else if (u > 0.9) star(P, tip, w1 * 0.8, age, fade);
  star(P, from, w0 * 1.9, age + 0.37, fade);
}

// ---- its eye, filling the frame -------------------------------------------------------------------------------------------------------
export function eye(F, P, { t = 0, pupil = 70, open = 1, look = [640, 356], fear = 0, lights = 0 } = {}) {
  F.sky("VOID_EYE", { t, b: [pupil, open, ...look], k: fear });
  if (lights <= 0) return;
  for (let i = 0; i < 57; i++) { // what it sees: him, and every one of him behind him
    const a = -1.4 + i * 0.42, q = i ? 0.16 + 0.80 * (i / 56) ** 0.75 : 0, x = look[0] + Math.cos(a) * q * pupil * 0.86, y = look[1] + Math.sin(a) * q * pupil * 0.92, r = mix(19, 5, i / 56);
    if (i / 57 >= lights) break;
    const ring = Array.from({ length: 15 }, (_, j) => [x + Math.cos((j / 14) * TAU) * r, y + Math.sin((j / 14) * TAU) * r]);
    P.line(ring, [r * 0.9, r * 0.9], [0.9, 0.3, 0.02], { add: 1, soft: r * 0.7, a1: 0.5, wob: 0 });
    P.line(ring, [r * 0.24 + 1, r * 0.24 + 1], [2.6, 1.3, 0.35], { wob: 0 });
    if (!i) P.fill(ring, { col: [2.8, 2.2, 1.2], a1: 0.8, wob: 0 });
  }
}
