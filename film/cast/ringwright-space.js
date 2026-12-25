// The ring serpent in real space, 8.5 s to the tear. It comes out of the well behind her and roars over her head, the loop rears up
// into a wheel far taller than she is, the jaws shut on the tail, frost runs both ways round it, and the camera comes down to her clap.
// The camera stays on her front the whole way: she is a drawing, and nothing big is ever between her and the lens.
import { glsl } from "../gl.js";
import { at, march, stand } from "../space.js";
import * as C from "./ringwright.js";
import { halfRing } from "./ringwright-hands.js";
import { glyph, GLYPH } from "./ringwright-script.js";
import { act, burst, clamp, hash, inCubic, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const BITE = 274 / 24;
const TAU = 6.283185, CLAP = 310 / 24, SEAL_M = 6.5, HOLD = 11.2;
// the head looms for the half second before the bite and the lens tips up to hold it; HS in the shader is the same curve
const loom = (t) => smooth(10.8, 11.05, t) * (1 - smooth(11.55, 12.1, t));

// cubic through keys [t, ...values], tangents from the neighbours
function spline(t, K) {
  let i = 0;
  while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], p = K[i - 1] ?? a, n = K[i + 2] ?? b, h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((_, j) => { j++; const m0 = ((b[j] - p[j]) / (b[0] - p[0])) * h, m1 = ((n[j] - a[j]) / (n[0] - a[0])) * h; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1; });
}

// where the loop is: flat over the well, then a wheel stood up behind her. head: its angle round it (0: toward the lens when flat, the
// top when upright), only ever going forward
export function state(t) {
  const k = smooth(9.75, 10.8, t), age = t - BITE, lunge = inCubic(ramp(HOLD, BITE, t));
  const over = age > 0 ? 0.04 * Math.sin(age * 22) * Math.exp(-age * 7) : 0;
  const [h0] = spline(Math.min(t, HOLD), [[8.5, -1.02], [9.05, -0.66], [9.45, -0.22], [9.8, 0.5], [10.05, 1.0], [10.3, 1.6], [10.42, 2.15], [10.55, 4.45], [10.85, 5.25], [HOLD, 5.78]]);
  const [l0] = spline(Math.min(t, HOLD), [[8.5, 3.5], [9.8, 4.1], [10.8, 5.15], [HOLD, 5.35]]);
  const [j0] = spline(Math.min(t, HOLD), [[8.5, 0.6], [9.05, 0.75], [9.45, 1.0], [9.9, 0.4], [10.7, 0.6], [HOLD, 1.15]]);
  const R = mix(10, 7.9, k), len = mix(l0, 5.91, lunge);
  return {
    k, age, R, len, head: mix(h0, 6.88, lunge) - over, jaw: mix(j0, 0.42, ramp(BITE - 2 / 24, BITE, t)),
    tilt: mix(0.2, 1.5708, k) + over, center: [mix(2.6, 0, k), mix(5.5, 6.5, k), mix(-7, -6.5, k)],
    gates: t > 10.45 ? -1 : R + 30 * inCubic(ramp(9.8, 10.45, t)),
    calm: 0.36 * (1 - smooth(10.1, 11.1, t)),
    frost: age < 0 ? 0 : (R * len * 0.5 + 2) * mix(ramp(0.05, 1.0, age), smooth(0.05, 1.0, age), 0.5),
    wave: age < 0 ? 0 : 4 + 56 * ramp(0, 0.95, age) ** 0.8,
  };
}
const onRing = (S, a, r = S.R, y = 0) => { const x = r * Math.sin(a), z = r * Math.cos(a), c = Math.cos(S.tilt), s = Math.sin(S.tilt); return [S.center[0] + x, S.center[1] + y * c + z * s, S.center[2] - y * s + z * c]; };

const key = (t, eye, to, roll, fov) => [t, ...eye, ...to, roll, fov];
const CAM = [
  // low and close in front of her: the head comes out of the dark on the left and goes over
  key(8.5, [1.2, 1.2, 10.4], [-1.2, 4.5, -2], -0.04, 57),
  key(9.05, [1.0, 0.9, 10.0], [-1.3, 5.4, -1.5], 0.06, 61),
  key(9.45, [0.4, 0.6, 9.8], [-0.2, 6.3, -1], 0.16, 68),
  // the loop rears: the lens drops to the floor and rolls with the wheel
  key(9.85, [-1.2, 0.6, 10.2], [0.6, 6.0, -4], -0.05, 68),
  key(10.4, [-3.0, 0.5, 10.2], [0.3, 6.2, -5], -0.17, 68),
  key(10.95, [-1.4, 0.7, 9.7], [-0.4, 6.5, -5], -0.08, 63),
  key(HOLD + 0.1, [-0.5, 0.8, 9.5], [-0.1, 6.5, -5], -0.03, 61),
  key(BITE, [0, 0.9, 9.0], [0, 6.7, -5], 0.01, 60.5),
  // thrown to her left after the bite, then swung right round the frozen wheel
  key(11.5, [-6.8, 0.6, 8.6], [0.6, 6.1, -4.5], 0.2, 72),
  key(11.85, [-2.2, 0.9, 10.6], [0.3, 5.9, -5], 0.05, 66),
  key(12.2, [5.0, 2.1, 8.6], [-0.3, 5.5, -4.5], -0.11, 62),
  // down onto her face for the clap
  key(12.55, [0.9, 2.9, 8.0], [0, 4.4, -0.8], -0.09, 44),
  key(CLAP, [0.15, 3.2, 6.8], [0, 4.1, -0.6], -0.12, 41),
  key(13.0, [-0.3, 1.9, 8.4], [0.9, 4.7, -2], 0.09, 54),
  key(13.25, [-0.45, 1.95, 9.2], [1.2, 4.8, -2], 0.075, 55),
];
export function camera(t) {
  // the punch back after the clap is a jump, not a slide
  const K = t < CLAP ? CAM.slice(0, 13) : CAM.slice(13), [x, y, z, tx, ty, tz, roll, fov] = spline(t, K);
  return { eye: [x, y, z], to: [tx, ty + 0.7 * loom(t), tz], roll, fov };
}

const uniforms = (S, t, mode) => ({
  t, step: 0.8, ink: 3,
  a: [S.head, S.len, S.calm, S.frost], b: [...S.center, S.tilt], c: [S.R, S.gates, S.wave, S.jaw],
  d: [mix(0.7, 1.5708, S.k), mode, S.k, Math.max(0, S.age)],
});

// ---- in 2D, at real depth: loose letters far behind her, and the ones the bite throws off
function letters(P, view, t, S, z0) {
  const draw = (p, s, ang, id, col, a1 = 1) => {
    const q = at(view, p);
    if (q.z < z0 + 2 || q.x < -100 || q.x > 1380 || q.y < -100 || q.y > 820) return;
    const k = Math.min(46, s * q.k);
    if (k < 3) return;
    glyph(P, q.x, q.y, k, ang + view.roll, id, col, Math.max(1, k * 0.1), { a1 });
  };
  for (let i = 0; i < 90; i++) {
    const a = hash(i) * TAU, r = 10 + 9 * hash(i + 1), y = -2 + 15 * hash(i + 2) + 0.4 * Math.sin(t * 1.6 + i);
    draw([r * Math.sin(a + t * 0.09), y, -6 + r * Math.cos(a + t * 0.09)], 0.18 + 0.24 * hash(i + 3) ** 2, hash(i + 4) * 6 + t * (hash(i + 5) - 0.5) * 3, i, i % 5 ? [0.4, 1.5, 1.35] : [2.0, 1.3, 0.45], 0.8);
  }
  if (S.age < 0) return;
  for (let i = 0; i < 150; i++) {
    const a = hash(i + 700) * TAU, v = 3 + 19 * hash(i + 701) ** 1.5, d = v * (1 - Math.exp(-S.age * 4)) / 2.2 + 0.5 * S.age, out = (hash(i + 702) - 0.5) * d * 0.6;
    const p = onRing(S, a, S.R + 1 + d, -out), s = (0.16 + 0.55 * hash(i + 704) ** 3) * (1 - 0.6 * ramp(0.7, 1.9, S.age));
    draw(p, s, a + S.age * (hash(i + 705) - 0.5) * 9 * Math.exp(-S.age * 2), i * 3, i % 4 ? [0.8, 2.3, 2.1] : [2.6, 1.7, 0.55]);
    const q = at(view, p), o = at(view, onRing(S, a, S.R + 1 + d * 0.5, -out * 0.5));
    if (S.age < 0.35 && i % 2 === 0 && q.z > z0 && o.z > z0) P.line([[o.x, o.y], [q.x, q.y]], [0, Math.min(12, 0.14 * q.k)], i % 4 ? [0.8, 2.2, 2.0] : [2.4, 1.6, 0.5], { wob: 0, a1: 1 - S.age / 0.35 });
  }
}

// the two long whiskers, drawn: from the snout of the 3D head, curling as they stream back. h: head-local, as the shader's headFrame
function whiskers(P, view, t, S) {
  const f = S.head, roll = mix(0.7, 1.5708, S.k), r = S.R + S.calm * (1.25 * Math.sin(3 * f + t * 2.6) + 0.75 * Math.sin(5 * f - t * 3.7)), y0 = S.calm * 0.9 * Math.sin(4 * f - t * 4.6);
  const T = [Math.cos(f), 0, -Math.sin(f)], D = [Math.sin(roll) * Math.sin(f), Math.cos(roll), Math.sin(roll) * Math.cos(f)], W = [T[1] * D[2] - T[2] * D[1], T[2] * D[0] - T[0] * D[2], T[0] * D[1] - T[1] * D[0]], O = [r * Math.sin(f), y0, r * Math.cos(f)];
  const world = (h) => { const e = O.map((v, i) => v + (1.6 + 0.8 * loom(t)) * (h[0] * T[i] + h[1] * D[i] + h[2] * W[i])), c = Math.cos(S.tilt), s = Math.sin(S.tilt); return [S.center[0] + e[0], S.center[1] + e[1] * c + e[2] * s, S.center[2] - e[1] * s + e[2] * c]; };
  const ice = S.frost > 5;
  for (const side of [-1, 1]) {
    const q = Array.from({ length: 16 }, (_, i) => { const u = i / 15; return at(view, world([2.55 - 5.6 * u + 0.8 * Math.sin(u * 3.4), 0.22 - 1.5 * Math.sin(u * 2.5) + 0.55 * u * Math.sin(u * 8 - t * 9 + side), side * (0.45 + 2.2 * Math.sin(u * 1.8) + 0.3 * u * Math.sin(u * 6 - t * 8))])); });
    if (q.some((v) => v.z < 1.5)) continue;
    const pts = q.map((v) => [v.x, v.y]), w = q.map((v, i) => Math.min(20, v.k * 0.17) * (1 - i / 15) ** 0.7);
    P.line(pts, w.map((v) => v + 4), "#1a0608", { wob: 0 });
    P.line(pts, w, ice ? "#e4f7ff" : "#ffd9a0", { wob: 0 });
  }
}

// ---- her, standing at the heart of it
const keyed = (d, K) => spline(Math.min(K[K.length - 1][0], Math.max(K[0][0], d)), K);
function caster(P, t, silhouette) {
  if (silhouette) { for (const q of C.SILHOUETTE) P.fill(q, { col: silhouette, ink: silhouette, inkW: 7, wob: 1 }); return; }
  const d = twos(t), bend = (keys, draw) => P.with(act(t, { x: 640, foot: 1200, top: 30, snap: 3.6, keys }), draw);
  // the light off the wheel stands round her: a dark keyline and a soft halo, so her outline reads against anything
  const halo = () => { for (const q of C.BODY) P.fill(q, { col: [0.25, 1.3, 1.15], add: 0.7, soft: 70, a1: 0.42, wob: 0 }); for (const q of C.BODY) P.fill(q, { col: "#021411", ink: "#021411", inkW: 30, a1: 0.85, wob: 0 }); };
  if (t < 12.2) {
    // one hand steering the loop, then the open palm: now stop
    const [ex, ey, wx, wy, ang, k] = keyed(d, [[8.5, 1014, 402, 1060, 262, 0.35, 1.2], [9.3, 1040, 380, 1108, 232, 0.65, 1.35], [9.9, 990, 520, 1010, 430, -0.5, 1.15], [10.4, 1020, 430, 1072, 300, 0.1, 1.4], [11.0, 1000, 560, 940, 470, -0.6, 1.2], [11.25, 990, 580, 920, 500, -0.8, 1.2], [11.42, 1050, 470, 1100, 330, 0.18, 2.1], [12.2, 1040, 480, 1088, 340, 0.16, 1.95]]);
    bend([[0, 0, 0, 0], [8.55, -0.04, 0.02, 0], [9.3, 0.07, 0.01, 0.02], [9.95, -0.07, 0.06, -0.02], [10.5, 0.02, 0, 0], [11.15, -0.1, 0.08, -0.02], [11.42, 0.12, 0.0, 0.03], [11.95, 0.04, 0.02, 0]], () => {
      halo();
      C.figure(P, { t: d, wind: t < BITE ? 2.6 - 1.6 * smooth(10.6, 11.2, t) : 1 + 3 * Math.exp(-(t - BITE) * 2.5), lean: 0, expression: d < 11.3 ? "focus" : d < 11.9 ? "shout" : "grin", cast: { elbow: [ex, ey], wrist: [wx, wy], ang, k } });
    });
    return;
  }
  // two half-rings, one in each hand: drawn wide, held, and driven together
  const s = twos(t, 24), wide = mix(40, 250, outCubic(ramp(12.2, 12.5, s))) + 22 * smooth(12.55, 12.72, s), apart = t >= CLAP ? 0 : wide * (1 - ramp(12.72, CLAP, s) ** 2);
  bend([[0, 0, 0, 0], [12.25, -0.03, 0.0, 0], [12.5, -0.05, -0.05, 0], [12.9, 0.02, 0.1, 0]], () => {
    halo();
    C.figure(P, { t: d, wind: t < CLAP ? 1.2 : 4, lean: 0, pose: "sign", apart, close: smooth(12.8, CLAP, t), expression: d < 12.66 ? "focus" : d < 13.08 ? "shout" : "power" });
    for (const side of [-1, 1]) halfRing(P, { x: 640 + side * apart, y: 546 + 266, r: 205, side, t });
  });
}

// ice splitting outward from the clap to the edges of the frame: hard-cornered zigzags, forked, dark keyline under pale ice
function cracks(P, x, y, g) {
  if (g <= 0) return;
  const split = (ox, oy, a, from, len, w, seed) => {
    const spine = Array.from({ length: 9 }, (_, j) => { const r = from + len * g * (j / 8) ** 0.9, off = j ? (j % 2 ? 1 : -1) * (8 + 34 * hash(seed + j)) : 0; return [ox + r * Math.cos(a) - off * Math.sin(a), oy + r * Math.sin(a) + off * Math.cos(a)]; });
    const edge = (side) => spine.map(([px, py], j) => { const h = side * w * (1 - j / 8); return [px - h * Math.sin(a), py + h * Math.cos(a), 1]; });
    P.fill([...edge(1), ...edge(-1).reverse()], { col: "#e4f7ff", ink: "#04141a", inkW: 3, wob: 0 });
    return spine;
  };
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.5 * hash(i + 31), spine = split(x, y, a, 150, 850, 11, i * 17);
    split(spine[3][0], spine[3][1], a + (i % 2 ? 0.7 : -0.7), 0, 230, 6, i * 29);
  }
}

// ---- the frame
export function shot(F, t) {
  const S = state(t), view = camera(t), drawing = Math.round(t * 24) - Math.round(BITE * 24), mode = drawing === 0 ? 1 : drawing === 1 ? 2 : 0;
  const uni = uniforms(S, t, mode);
  march(F, "RINGWELL", view, uni);
  const s = stand(F, view, [0, 0, 0], { ax: 640, foot: 1200, px: 1170, m: SEAL_M }), ink = mode === 1 ? "#06100e" : mode === 2 ? "#f08a3a" : null;
  const chest = { x: s.sx + 640, y: s.sy + 360 - (1200 - 760) * s.zoom };
  if (!mode) F.cels((P) => letters(P, view, t, S, s.z));
  const lashes = !mode && at(view, onRing(S, S.head)).z;
  if (lashes > s.z) F.cels((P) => whiskers(P, view, t, S));
  if (t >= CLAP && !mode) {
    // the clap's own light, all of it behind her: rings off her gloves and the seam it opens down the wheel, to her right
    const a = t - CLAP, top = at(view, onRing(S, 0.36, S.R + 2.5)), low = at(view, onRing(S, Math.PI - 0.36, S.R + 2.5));
    F.cels((P) => {
      const g = smooth(0.04, 0.28, a), jag = (u) => 20 * Math.sin(u * 23) * (1 - Math.abs(u * 2 - 1));
      if (g > 0) { const pts = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [mix(top.x, low.x, u) + jag(u), mix(top.y - 60, low.y + 60, u)]; }); P.line(pts, [0, 80 * g, 30 * g, 80 * g, 0], [0.5, 1.6, 1.4], { add: 1, soft: 40, a1: 0.85, wob: 0 }); P.line(pts, [0, 30 * g, 12 * g, 30 * g, 0], [2.6, 2.7, 2.5], { wob: 0 }); }
      for (const [lag, k, col] of [[0, 18, [1.9, 2.6, 2.3]], [0.05, 10, [2.4, 1.6, 0.6]]]) { if (a < lag) continue; const r = 210 + 900 * outCubic((a - lag) * 2.6), w = k * Math.exp(-a * 4); P.line(Array.from({ length: 49 }, (_, i) => [chest.x + r * Math.cos(i * 0.1309), chest.y + r * 0.82 * Math.sin(i * 0.1309)]), [w, w], col, { wob: 0, a1: Math.exp(-a * 3) }); }
      cracks(P, chest.x, chest.y, outCubic(ramp(2 / 24, 7 / 24, a)));
      burst(P, a, chest.x, chest.y, 46, 900, [2.4, 1.8, 0.7], 5);
      burst(P, a, chest.x, chest.y, 40, 640, [0.8, 2.4, 2.2], 61);
    });
  }
  F.cels((P) => caster(P, t, ink), s);
  march(F, "RINGWELL", view, { ...uni, far: s.z - 0.35 });
  if (lashes && lashes <= s.z) F.cels((P) => whiskers(P, view, t, S));
  // focus lines while it goes over her and while the wheel spins up
  const h = at(view, onRing(S, S.head)), o = at(view, S.center);
  const over = smooth(9.15, 9.35, t) * (1 - smooth(9.6, 9.8, t)), spin = smooth(9.95, 10.2, t) * (1 - smooth(10.7, 10.95, t));
  if (over > 0.02 && !mode) F.sky("SPEED", { t, a: "#d8fff2", aa: over * 0.4, b: [clamp(h.x, 240, 1040), clamp(h.y, 40, 500), 0.95, 0], blend: "over" });
  if (spin > 0.02 && !mode) F.sky("SPEED", { t, a: "#bdfff0", aa: spin * 0.24, b: [clamp(o.x, 240, 1040), clamp(o.y, 160, 560), 0.98, 0], blend: "over" });
  const hit = t - BITE, clap = t - CLAP;
  return {
    bloom: mode ? 0 : 0.95, bars: 0.062, grain: mode ? 0.05 : 0.03, vig: mode ? 0.2 : 0.48,
    zoomBlur: drawing >= 2 && clap < 0 ? 0.1 * Math.exp(-(hit - 2 / 24) * 9) : clap >= 0 ? 0.08 * Math.exp(-clap * 11) : 0.022 * over,
    flash: drawing === 2 ? 0.4 : clap >= 0 && clap < 1 / 24 ? 0.55 : 0, flashC: [0.85, 1, 0.95],
    fringe: hit >= 0 && hit < 0.3 ? 0.028 : 0.01,
  };
}

// ---- the well: the loop's beast, its gates, the dais, the standing stones round the shaft and the rings going down it
export const RINGWELL = GLYPH + glsl`
#define STEPS 190
#define TAU 6.2831853
#define HS (1.6 + .8 * smoothstep(10.8, 11.05, uT) * (1. - smoothstep(11.55, 12.1, uT)))
// uA: head angle, arc covered, how wrong the shape still is, metres of frost. uB: centre of the loop, how upright. uC: radius of the
// loop, of the gates (< 0: gone), the reach of the lit writing, the jaw. uD: the body's roll, 1 and 2 the impact drawings, how far
// reared, seconds since the bite
vec3 toRing(vec3 p) { vec3 q = p - uB.xyz; float c = cos(uB.w), s = sin(uB.w); return vec3(q.x, q.y * c - q.z * s, q.y * s + q.z * c); }
float box2(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float rcone(vec3 p, vec3 a, vec3 b, float r1, float r2) { vec3 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r1, r2, h); }
float wobR(float f, float t) { return uA.z * (1.25 * sin(3. * f + t * 2.6) + .75 * sin(5. * f - t * 3.7)); }
float wobY(float f) { return uA.z * .9 * sin(4. * f - uT * 4.6); }
vec3 spine(float f) { float r = uC.x + wobR(f, uT); return vec3(r * sin(f), wobY(f), r * cos(f)); }
float girth(float u) { return 1.5 * (u < .07 ? mix(.8, 1., u / .07) : mix(1., .24, pow(clamp((u - .07) / .93, 0., 1.), 1.5))); }
// k: metres from the head, angle round the body (0 the back), girth, 1 on a spine
float serpent(vec3 q, out vec4 k) {
  k = vec4(0);
  float bound = max(abs(length(q.xz) - uC.x) - 5., abs(q.y) - 5.);
  if (bound > .5) return bound;
  float f = atan(q.x, q.z), s = mod(uA.x - f, TAU);
  if (s > uA.y) { k = vec4(uA.y * uC.x, 0., .3, 0.); return min(length(q - spine(uA.x)) - girth(0.), length(q - spine(uA.x - uA.y)) - girth(1.)); }
  vec3 e = q - spine(f);
  float er = dot(e.xz, vec2(sin(f), cos(f))), c = cos(uD.x), sn = sin(uD.x);
  float dD = c * e.y + sn * er, dB = -sn * e.y + c * er, u = s / uA.y, r = girth(u), L = s * uC.x, v = atan(dB, dD);
  float len = length(vec2(dD, dB)), d = len - r;
  k = vec4(L, v, r, 0.);
  if (d < .3) d -= smoothstep(2.38, 2.55, abs(v)) * .06 * smoothstep(.06, .2, abs(fract(L / .95) - .5));
  if (d < 2.4) {
    // one row of big flames down its back, swept to the tail
    float a = (fract(L / 1.6) - .5) * 1.6, H = r * 1.15, h = dD - r * .82, taper = 1. - clamp(h / H, 0., 1.);
    float fin = max(max(abs(a - h * .75) - .6 * taper, abs(dB) - .17 * taper - .015), max(-h - .3, h - H));
    if (fin < d) { d = fin; k.w = 1.; }
  }
  return d;
}
// the head in its own frame: x the way it goes, y its crown, z out to the sides
vec3 headFrame(vec3 q) {
  float f = uA.x; vec3 T = vec3(cos(f), 0, -sin(f)), n = vec3(sin(f), 0, cos(f)), up = vec3(0, 1, 0), D = cos(uD.x) * up + sin(uD.x) * n, e = q - spine(f);
  return vec3(dot(e, T), dot(e, D), dot(e, cross(T, D))) / HS;
}
float lock(vec3 p, vec3 a, vec3 b, vec3 c, float r) { return smin(rcone(p, a, b, r, r * .62), rcone(p, b, c, r * .62, .01), .12); }
// id 0 hide, 1 eye, 2 horn, tooth and whisker, 3 gullet, 4 lower jaw, 5 mane
float headShape(vec3 h, out float id) {
  id = 0.;
  float bound = length(h - vec3(0, .2, 0)) - 4.;
  if (bound > .4) return bound;
  vec3 m = vec3(h.xy, abs(h.z));
  float d = (length((h - vec3(.25, .18, 0)) / vec3(1.3, .98, .95)) - 1.) * .9;
  vec3 up = h - vec3(.35, -.02, 0), lo = up;
  up.xy = rot(-uC.w * .34) * up.xy; lo.xy = rot(uC.w * .6) * lo.xy;
  float uj = rcone(up * vec3(1, 1, .82), vec3(0, .2, 0), vec3(2.45, .14, 0), .72, .3);
  uj = smin(uj, rcone(up, vec3(.2, .68, 0), vec3(2.3, .46, 0), .24, .15), .2);
  uj = smin(uj, length(up - vec3(2.45, .34, 0)) - .34, .15);
  uj = max(uj, -up.y - .02);
  d = smin(d, uj, .18);
  float lj = rcone(lo * vec3(1, 1, .82), vec3(0, -.3, 0), vec3(2.2, -.16, 0), .54, .2);
  lj = max(lj, lo.y + .03);
  if (lj < d) { d = lj; id = 4.; }
  float brow = rcone(m, vec3(.4, .92, .48), vec3(1.6, .68, .84), .3, .14);
  if (brow < d) { d = brow; id = 0.; }
  float eye = length((m - vec3(1.2, .45, .84)) * vec3(.8, 1.08, 1.)) - .34;
  if (eye < d) { d = eye; id = 1.; }
  // two long horns, one sweep each
  float horn = smin(smin(rcone(m, vec3(.05, .78, .5), vec3(-.85, 1.42, .78), .38, .27), rcone(m, vec3(-.85, 1.42, .78), vec3(-1.95, 1.72, 1.05), .27, .16), .12), rcone(m, vec3(-1.95, 1.72, 1.05), vec3(-3.05, 2.5, 1.2), .16, .02), .1);
  // teeth along both jaws, the front ones long
  float x = clamp(floor((up.x - .7) / .42 + .5), 0., 3.), tx = .7 + x * .42, tz = mix(.68, .32, x / 3.), L = x == 3. ? .72 : .4;
  horn = min(horn, rcone(vec3(up.xy, abs(up.z)), vec3(tx, .08, tz), vec3(tx + .08, -L, tz), .15, .008));
  float xl = clamp(floor((lo.x - .9) / .44 + .5), 0., 2.), lx = .9 + xl * .44, lz = mix(.58, .3, xl / 2.), Ll = xl == 2. ? .56 : .34;
  horn = min(horn, rcone(vec3(lo.xy, abs(lo.z)), vec3(lx, -.08, lz), vec3(lx + .06, Ll, lz), .13, .008));
  if (horn < d) { d = horn; id = 2.; }
  // the mane: flames off the cheek and the back of the skull, so that the head runs into the body
  float mane = lock(m, vec3(-.3, .75, .55), vec3(-1.45, 1.3, 1.05), vec3(-2.55, 1.0, 1.1), .42);
  mane = min(mane, lock(m, vec3(-.4, .2, .8), vec3(-1.65, .5, 1.55), vec3(-3.0, .05, 1.45), .44));
  mane = min(mane, lock(m, vec3(-.45, -.35, .7), vec3(-1.55, -.55, 1.35), vec3(-2.6, -1.2, 1.3), .4));
  mane = min(mane, lock(m, vec3(-.3, -.75, .35), vec3(-1.05, -1.4, .7), vec3(-2.1, -1.5, .7), .32));
  mane = min(mane, lock(m, vec3(-.4, .95, 0), vec3(-1.3, 1.95, 0), vec3(-2.7, 1.85, 0), .38));
  if (mane < d) { d = mane; id = 5.; }
  float gul = length((h - vec3(.55, -.08, 0)) / vec3(1.1, .42, .58)) - 1.;
  if (gul * .42 < d && uC.w > .25) { d = gul * .42; id = 3.; }
  return d;
}
float head(vec3 q, out float id) { float d = headShape(headFrame(q), id); return d * HS; }
// rune gates across the loop's road, only the ones beyond her. g: round the gate (m), out from its band (m), through it
float gates(vec3 q, out vec4 g) {
  g = vec4(0);
  if (uC.y < 0.) return 1e3;
  float bound = max(abs(length(q.xz) - uC.y) - 6.8, abs(q.y) - 7.6);
  if (bound > .5) return bound;
  const float D = TAU / 8.;
  float f = atan(q.x, q.z), i = floor((f - .2) / D + .5), fg = i * D + .2;
  vec2 n = vec2(sin(fg), cos(fg));
  if (n.y > .1) return 1.;
  vec3 e = q - vec3(n.x * uC.y, .35, n.y * uC.y);
  vec3 l = vec3(dot(e.xz, n), e.y, dot(e.xz, vec2(n.y, -n.x)));
  float a = atan(l.y, l.x), r = length(l.xy);
  float d = box2(vec2(r - 4.6, l.z), vec2(.56, .28)) - .05;
  float k = floor(a / .7854 + .5) * .7854; vec2 o = rot(-k) * l.xy;
  d = min(d, max(max(abs(o.x - 5.35) - .4, abs(o.y) - (.28 - (o.x - 4.95) * .34)), abs(l.z) - .14));
  g = vec4(a * 4.6, r - 4.6, l.z, i);
  return min(d, 1.7);
}
float daisShape(vec3 p) {
  float r = length(p.xz);
  if (r > 9. || p.y > 3.) return max(r - 7., p.y - 1.);
  float d = cyl(p - vec3(0, -.4, 0), 4.3, .36) - .04;
  d = min(d, max(max(r - 3.5 * clamp((p.y + 8.) / 7.3, 0., 1.), p.y + .7), -p.y - 8.) * .7);
  d = min(d, torus(p - vec3(0, -.28, 0), 5.1, .13));
  return d;
}
// two walls of standing stones round the shaft. w: across the face, height, which stone
float walls(vec3 p, out vec4 w) {
  w = vec4(0);
  float rr = length(p.xz);
  if (rr < 27.) return 28.5 - rr;
  float d = 1e3, a = atan(p.x, p.z);
  for (int l = 0; l < 2; l++) {
    float N = l == 0 ? 34. : 47., D = TAU / N, i = floor(a / D + .5), h = hash(vec2(i, 7. + float(l) * 9.)), R = (l == 0 ? 33. : 50.) + 5. * h, af = a - i * D;
    vec3 e = vec3(rr * sin(af), p.y, rr * cos(af) - R);
    float top = (l == 0 ? 2. : 8.) + (l == 0 ? 17. : 26.) * hash(vec2(i, 3. + float(l))), wd = 1.5 + 1.1 * h;
    float s = max(max(box2(e.xy - vec2(0, (top - 45.) * .5), vec2(wd, (top + 45.) * .5)), abs(e.z) - .9), (e.y - top) * .55 + abs(e.x) * .8 - wd * .25);
    float border = rr * sin(max(D * .5 - abs(af), 0.)) + 1.2;
    float m = min(s, border);
    if (m < d) { d = m; w = vec4(e.x, e.y - top, i + float(l) * 100., wd); }
  }
  return d;
}
float abyss(vec3 p) {
  if (p.y > -5.) return p.y + 9.;
  float d = torus(p - vec3(0, -10., 0), 14., .42);
  d = min(d, torus(p - vec3(0, -20., 0), 21., .65));
  return min(d, torus(p - vec3(0, -34., 0), 26., 1.));
}
// loose tablets of the script turning in the shaft: they are what gives the wheel its size
float stones(vec3 p, out vec4 s) {
  s = vec4(0);
  float rr = length(p.xz);
  if (rr < 18.) return 19. - rr;
  if (rr > 31.) return rr - 30.;
  vec3 id = floor(p / 7.), c = p - id * 7. - 3.5;
  float border = 3.5 - max(abs(c.x), max(abs(c.y), abs(c.z))), h = hash3(id + 3.1);
  if (h > .22) return border + 1.3;
  c -= (vec3(hash3(id + 7.), hash3(id + 11.), hash3(id + 13.)) - .5) * 2.4;
  c.y += .3 * sin(uT * 1.3 + h * 40.);
  c.xz = rot(h * 17. + uT * .25) * c.xz; c.xy = rot(h * 31. - .5) * c.xy;
  float d = box(c, vec3(.42, .82, .1), .04);
  s = vec4(c.xy, h * 100., abs(c.z) < .2 ? 1. : 0.);
  return min(d, border + 1.3);
}
float map(vec3 p) {
  vec3 q = toRing(p);
  vec4 k; float id;
  float d = serpent(q, k);
  d = min(d, head(q, id));
  d = min(d, gates(q, k));
  d = min(d, daisShape(p));
  d = min(d, walls(p, k));
  d = min(d, abyss(p));
  d = min(d, stones(p, k));
  return d;
}

float lettered(vec2 g, vec2 cell, float seed) { vec2 i = floor(g / cell), q = fract(g / cell) - .5; return glyph(q * 1.22, i.x * 7.3 + i.y * 13.1 + seed); }
vec3 skyward(vec3 rd) {
  float a = atan(rd.x, -rd.z), y = rd.y;
  vec3 c = mix(vec3(.008, .070, .064), vec3(.001, .012, .014), smoothstep(.0, .75, abs(y - .12)));
  float n = fbm(vec2(a * 2.2, y * 3.) + uT * .03);
  c += vec3(.02, .24, .23) * smoothstep(.66, .95, ridge(vec2(a * 4.5 + 1.6 * n, y * 1.3 - uT * .07))) * .5 * (1. - abs(y));
  float el = acos(clamp(y, -1., 1.)), band = floor(el / .12), cell = a * floor(8. + band * 3.) + uT * (hash(vec2(band, 1.)) - .5) * 3.;
  float g = glyph(vec2(fract(cell) - .5, fract(el / .12) - .5) * 1.25, floor(cell) * 3. + band * 17.) * step(.45, hash(vec2(floor(cell / 5.), band)));
  c += vec3(.14, .55, .5) * g * .32 * smoothstep(.0, .3, y);
  c += vec3(.06, .34, .3) * smoothstep(.01, .0, abs(fract(el / .36) - .5) * .36 - .002) * .4 * smoothstep(.0, .3, y);
  vec2 s = vec2(a * 38., y * 38.), i = floor(s); vec2 f = fract(s) - .5 - (hash2(i) - .5) * .6;
  if (hash(i + 3.) > .95) c += vec3(.8, 1.15, 1.1) * max(0., 1. - (abs(f.x) + abs(f.y)) * 5.);
  c += vec3(.015, .16, .15) * exp(-abs(y - .08) * 4.) * (1. - uD.z);
  return c * (.85 + .3 * fbm(vec2(a * 9., y * 60.))) * (1. + .5 * (1. - uD.z));
}
// metres of body from the nearer jaw-or-tail end: the frost runs in from there
float fromMouth(float L) { return min(L, uA.y * uC.x - L); }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec3 q = toRing(p);
  vec4 k, g, w, s; float id;
  float dS = serpent(q, k), dH = head(q, id), dG = gates(q, g), dD = daisShape(p), dW = walls(p, w), dA = abyss(p), dSt = stones(p, s);
  float m = min(min(min(dS, dH), min(dG, dD)), min(min(dW, dA), dSt));
  bool beast = m == dS || m == dH, gate = m == dG;
  if (uD.y > .5) {
    // the impact drawings: the beast as one flat shape, the rest gone to paper
    vec3 paper = uD.y < 1.5 ? vec3(.965, .925, .83) : vec3(.016, .062, .055);
    vec3 ink = uD.y < 1.5 ? vec3(.024, .062, .055) : vec3(.94, .54, .23);
    if (m == dH) return vec4(id > .5 && id < 2.5 ? vec3(.965, .925, .83) : uD.y < 1.5 ? vec3(.79, .28, .12) : vec3(.94, .54, .23), uD.y < 1.5 ? 1. : 0.);
    return beast || m == dD ? vec4(ink, 0.) : vec4(paper, 0.);
  }
  vec3 L = normalize(vec3(-.45, .62, .64));
  float nl = dot(n, L), sun = nl > .05 ? shadow(p + n * .06, L, 14.) : 0.;
  float fres = 1. - clamp(dot(n, -rd), 0., 1.);
  vec3 toHeart = normalize(uB.xyz - p);
  float wd = length(p - uB.xyz), woke = step(wd, uC.z) * (.3 + .7 * exp(-max(uC.z - wd, 0.) / 9.)) * (1. - .6 * smoothstep(.55, 1.6, uD.w)), front = step(.001, uC.z) * exp(-abs(wd - uC.z) / 2.2);
  float brush = .9 + .2 * noise(vec2((p.x + p.z * .7) * 2.2 + p.y * .9, p.y * 7. - p.x * 1.4));
  float inkA = 1. - .55 * smoothstep(25., 60., t);
  vec3 c = vec3(0);
  if (beast) {
    float half_ = uA.y * uC.x * .5;
    float frozen = step(.001, uA.w) * (m == dH ? step(5., uA.w) : step(fromMouth(k.x), uA.w));
    vec3 dark = mix(vec3(.17, .012, .035), vec3(.02, .045, .2), frozen), mid = mix(vec3(.55, .075, .035), vec3(.05, .24, .62), frozen), lite = mix(vec3(1.0, .33, .045), vec3(.33, .76, 1.0), frozen);
    vec3 cream = mix(vec3(1.0, .83, .54), vec3(.86, .97, 1.), frozen), creamShade = mix(vec3(.72, .38, .25), vec3(.34, .6, .86), frozen);
    vec3 flame = mix(vec3(1.0, .6, .09), vec3(.72, .95, 1.), frozen), gold = vec3(2.3, 1.4, .3);
    float tone = sun > .5 && nl > .2 ? 2. : nl > -.3 ? 1. : 0.;
    c = tone > 1.5 ? lite : tone > .5 ? mid : dark;
    if (m == dS) {
      float v = abs(k.y), u = k.x / uC.x / uA.y;
      if (k.w > .5) c = tone > 1.5 ? flame : tone > .5 ? mix(flame, mid, .5) : mid;
      else if (v > 2.42) {
        c = tone > 1.5 ? cream : creamShade;
        c *= 1. - .8 * smoothstep(.07, .02, abs(fract(k.x / .95) - .5));
      } else {
        // a few long crescents for scales, inked, and only off the flank
        vec2 gs = vec2(k.x / 1.25, v * k.z / .85); gs.x += .5 * mod(floor(gs.y), 2.); vec2 cs = fract(gs) - .5;
        float arc = smoothstep(.07, .03, abs(length(vec2(cs.x + .22, cs.y)) - .5)) * step(-.02, cs.x);
        c *= 1. - .55 * arc * step(v, .8);
        // the dorsal stripe, and the writing down its flank: the beast is a runaway line
        if (v < .26) c = dark;
        float band = step(abs(v - 1.4), .56);
        c = mix(c, dark * (tone > 1.5 ? 1.5 : 1.), band);
        vec2 gq = vec2((fract(k.x / 1.7) - .5) * 1.7, (v - 1.4) * k.z);
        float gl = glyph(gq / (k.z * .98), floor(k.x / 1.7) * 5. + step(0., k.y));
        if (gl > .1 && u < .9) c = mix(c, gold * (.85 + .5 * woke), gl);
        float rail = smoothstep(.07, .035, abs(abs(v - 1.4) - .6)); c = mix(c, cream, rail);
      }
    } else {
      vec3 h = headFrame(q);
      if (id > .5 && id < 1.5) {
        vec2 e = vec2(h.x - 1.3, h.y - .45);
        c = vec3(3.2, 2.0, .3);
        if (abs(e.x) < .06 * (1. - abs(e.y) * 2.4) || length(e) > .3) c = vec3(.03, .01, .02);
        if (length(e - vec2(.09, .1)) < .065) c = vec3(3.2);
      } else if (id > 1.5 && id < 2.5) {
        c = tone > 1.5 ? cream : tone > .5 ? mix(cream, creamShade, .65) : creamShade * .6;
        c = mix(c, mix(vec3(.5, .11, .03), vec3(.1, .3, .66), frozen) * (tone > 1.5 ? 1.3 : .8), smoothstep(-.7, -2.4, h.x));
        if (h.x < -.1 && h.y > .7) c *= 1. - .7 * smoothstep(.13, .07, abs(fract(h.x * 2.3 + h.y * .7) - .5));
      } else if (id > 4.5) {
        c = tone > 1.5 ? flame : tone > .5 ? mix(flame, mid, .55) : mid;
        c = mix(c, tone > .5 ? mid : dark, smoothstep(-.75, -1.55, h.x + .4 * sin(h.y * 9. + h.z * 7.)));
      }
      else if (id > 2.5) c = mix(vec3(.42, .01, .05), vec3(2.0, .7, .1), smoothstep(.2, 1.6, 1.6 - h.x)) * mix(1., .6, frozen);
      else {
        c = tone > 1.5 ? mix(mid, lite, step(.62, nl)) : tone > .5 ? mix(mid, dark, step(nl, .0)) : dark;
        if (id > 3.5 && h.y < -.22) c = tone > .5 ? cream : creamShade;
        vec3 j = h - vec3(.35, -.02, 0); j.xy = rot((id > 3.5 ? uC.w * .6 : -uC.w * .34)) * j.xy;
        float lip = step(.1, j.x) * (id > 3.5 ? step(-.17, j.y) : step(j.y, .17));
        c = mix(c, dark * .7, lip);
        c = mix(c, cream, step(.1, j.x) * smoothstep(.05, .025, abs(j.y - (id > 3.5 ? -.19 : .2))));
        // ridges inked over snout and skull
        c *= 1. - .6 * smoothstep(.09, .04, abs(fract(h.x * 1.6 - abs(h.y) * .9) - .5)) * step(.45, h.y) * step(id, .5);
        // and the writing it is made of, along the cheek
        vec2 cq = vec2((fract(h.x / .46) - .5) * .46, h.y + .06);
        if (h.x > -.3 && h.x < .85 && id < .5) c = mix(c, gold, glyph(cq / .44, floor(h.x / .46) * 29. + 7.));
        float line = smoothstep(.07, .035, abs(h.y - .2 - .13 * sin(h.x * 2.3))) * step(1.5, h.x) * step(h.x, 2.55);
        c = mix(c, gold, line);
        if (length(vec2(h.x - 2.55, h.y - .44)) < .12) c = vec3(.05, .0, .01);
      }
    }
    // two rims: the heart of the well from inside, a hot edge from above and behind
    float rimIn = step(.55, fres) * step(.15, dot(n, toHeart));
    float rimOut = step(.55, fres) * step(.2, dot(n, normalize(vec3(.55, .75, -.35))));
    c = mix(c, vec3(.3, 1.15, 1.0), rimIn * .9 * max(uD.z, .35));
    c = mix(c, mix(vec3(1.6, .95, .3), vec3(1.4, 2.0, 2.1), frozen), rimOut);
    // the frost's own edge as it runs
    if (uA.w > .001 && uA.w < half_ + 1. && m == dS) c += vec3(1.5, 2.6, 2.7) * exp(-abs(fromMouth(k.x) - uA.w) * .9);
    c *= brush;
  } else {
    // stone: the gates, the walls, the rings below, the tablets, the dais
    vec3 dark = vec3(.004, .022, .022), mid = vec3(.014, .072, .068), lite = vec3(.05, .2, .185);
    c = nl > .42 && sun > .5 ? lite : nl > -.2 ? mid : dark;
    float ink = 0.; vec3 hue = vec3(.45, 1.9, 1.7); float seed = 0.;
    if (gate) {
      if (abs(g.z) > .2 && abs(g.y) < .44) ink = lettered(g.xy + vec2(0, .42), vec2(.84, .84), g.w * 31.);
      woke = max(woke, .55);
      float rim = smoothstep(.06, .02, abs(abs(g.y) - .52)) * step(.2, abs(g.z));
      c = mix(c, vec3(.9, .55, .18) * (.6 + .6 * sun), rim);
    } else if (m == dW) {
      if (w.y < -1.6 && abs(w.x) < w.w * .72) {
        vec2 gc = vec2(w.x, w.y + uT * (.5 + hash(vec2(w.z, 2.))) * step(.5, hash(vec2(w.z, 5.))));
        ink = lettered(gc, vec2(w.w * .48, 1.15), w.z * 3.) * step(.5, hash(floor(gc / vec2(w.w * .48, 1.15)) + w.z));
        seed = hash(floor(gc / vec2(w.w * .48, 1.15)) + w.z * 1.7);
      }
      float cap = smoothstep(.14, .06, abs(w.y + 1.25)); c = mix(c, vec3(.12, .4, .36), cap);
      c *= 1. + 1.3 * (1. - uD.z);
      ink *= mix(.95, .45, uD.z);
    } else if (m == dSt) {
      if (s.w > .5) ink = max(glyph(vec2(s.x / .7, (s.y - .34) / .62), s.z * 7.), glyph(vec2(s.x / .7, (s.y + .34) / .62), s.z * 13.));
      seed = hash(vec2(s.z, 1.));
      c = mix(c, vec3(.1, .42, .36), step(.3, box2(s.xy, vec2(.1, .5))) * .5);
    } else if (m == dA) {
      float a = atan(p.x, p.z);
      ink = lettered(vec2(a * length(p.xz), p.y + .4), vec2(1.3, 1.1), floor(p.y)) * .5; seed = hash(vec2(floor(a * 9.), 3.));
    } else {
      float r = length(p.xz), a = atan(p.x, p.z);
      if (n.y > .7) {
        c = r < 4.3 ? vec3(.012, .085, .075) : c;
        ink = glyph(vec2(fract(a * 3.8 + uT * .4) - .5, (r - 3.45) / .62) * vec2(1.1, 1.), floor(a * 3.8 + uT * .4) + 40.);
        float rings = max(smoothstep(.09, .05, abs(r - 3.95)), smoothstep(.07, .03, abs(r - 2.95)));
        c = mix(c, vec3(1.7, .95, .3), rings);
        c = mix(c, vec3(1.0, .3, .06), smoothstep(.0, 1., uD.z) * (1. - step(.001, uA.w)) * rings);
        c *= 1. - .62 * smoothstep(1.75, 1.05, length(p.xz * vec2(.82, 1.35)));
      } else c = mix(c, vec3(1.5, .85, .3), smoothstep(.05, .02, abs(p.y + .3)) * step(3.6, r));
      seed = .9 * step(.7, hash(vec2(floor(a * 3.8), 2.)));
    }
    if (seed > .82) hue = vec3(2.3, 1.45, .4);
    float near = smoothstep(62., 14., t);
    c = mix(c, hue * (.05 + .16 * near + .95 * woke + 1.3 * front), ink);
    c += vec3(.05, .34, .3) * woke * (.12 + .5 * front) + vec3(.55, 1.2, 1.05) * front * front * .5;
    // the loop itself lights what faces it
    vec2 cr = vec2(length(q.xz) - uC.x, q.y);
    float lamp = exp(-max(length(cr) - 1.6, 0.) * .5);
    c += mix(vec3(.5, .12, .02), vec3(.08, .4, .48), step(.001, uA.w)) * (step(.35, lamp) * .45 + step(.12, lamp) * .25);
    c = mix(c, vec3(.18, .66, .58), step(.68, fres) * step(.05, dot(n, toHeart)) * (.7 - .5 * smoothstep(20., 55., t)));
    c *= brush;
  }
  return vec4(c, inkA);
}
vec4 air(vec3 rd, float t) {
  vec3 acc = vec3(0); float cov = 0.;
  #define OVER(col, al) { float a_ = clamp(al, 0., 1.); acc = acc * (1. - a_) + (col) * a_; cov = cov * (1. - a_) + a_; }
  if (uD.y > .5) {
    if (t < 1e4) return vec4(0);
    vec3 paper = uD.y < 1.5 ? vec3(.965, .925, .83) : vec3(.016, .062, .055), ink = uD.y < 1.5 ? vec3(.024, .062, .055) : vec3(.94, .54, .23);
    vec2 s = vUv * vec2(1280, 720) - vec2(640, 360); float a = atan(s.y, s.x), r = length(s);
    float ln = step(.63, noise(vec2(a * 40., uD.y * 9.)) * .65 + noise(vec2(a * 101., 3.)) * .35) * step(330. + 160. * noise(vec2(a * 17., 1.)), r);
    return vec4(mix(paper, ink, ln), 1);
  }
  if (t >= 1e4) OVER(skyward(rd), 1.)
  else {
    float fog = 1. - exp(-max(t - 18., 0.) * .03);
    float low = smoothstep(2., -20., uEye.y + rd.y * t);
    OVER(mix(vec3(.006, .062, .060), vec3(.025, .17, .15), low) * (1. + 1.2 * (1. - uD.z)), fog * .92)
  }
  // drawn on the loop's own plane
  vec3 nrm = vec3(0, cos(uB.w), -sin(uB.w));
  float den = dot(rd, nrm);
  if (abs(den) > .015) {
    float tp = dot(uB.xyz - uEye, nrm) / den;
    if (tp > .5 && tp < t) {
      vec3 q = toRing(uEye + rd * tp);
      float r = length(q.xz), f = atan(q.x, q.z), face = smoothstep(.02, .2, abs(den)) * smoothstep(2., 11., tp), R = uC.x;
      float up = smoothstep(.35, .95, uD.z), bit = step(.001, uC.z), ice = step(.001, uA.w);
      // the heart of the wheel: a moon of light behind her, amber until the bite, and shafts turning in it
      float disc = smoothstep(R - .6, R - 2.2, r) * up;
      float gather = smoothstep(10.75, 11.4, uT) * (1. - bit);
      float moon = exp(-r * r / (R * R * (.2 - .11 * gather))) * (1. + .5 * gather);
      // and draws the writing in to one point
      OVER(vec3(.75, 2.0, 1.8), smoothstep(.93, .99, noise(vec2(f * 26., r * .7 + uT * 9.))) * disc * gather * face)
      vec3 lightC = mix(vec3(.16, .9, .82), vec3(.62, 1.15, 1.25), smoothstep(.0, .2, uD.w));
      OVER(mix(vec3(.004, .035, .034), lightC, moon), disc * (.55 + .4 * moon) * face)
      float ray = smoothstep(.56, .8, noise(vec2(f * 11. + uT * .7, 1.3)) * .7 + noise(vec2(f * 29. - uT, 4.)) * .3);
      OVER(lightC * 1.25, ray * disc * smoothstep(R * .25, R * .7, r) * .45 * face)
      // after the bite the shafts break out past the wheel
      if (bit > .5) OVER(vec3(.7, 1.8, 1.65), ray * smoothstep(R + 1., R + 3., r) * exp(-(r - R) / 14.) * .7 * exp(-uD.w * 1.6) * face)
      // the shape it had a moment ago, and the moment before: three loops that come to one
      for (int i = 1; i <= 2; i++) {
        float fi = float(i), rk = R + wobR(f, uT - .15 * fi) * 1.35;
        OVER(vec3(.55, 2.0, 1.8), smoothstep(.14, .05, abs(r - rk)) * (.75 - .25 * fi) * up * face * step(.06, uA.z))
      }
      // the light the beast throws round itself
      OVER(mix(vec3(1.1, .34, .05), vec3(.35, 1.5, 1.45), ice), exp(-abs(r - R - wobR(f, uT)) * .62) * (.34 + .22 * ice) * face * (.2 + .8 * up))
      // one thin rail inside it, and past it three circles of writing, each larger than the last: the well answering
      OVER(vec3(.55, 1.6, 1.45), smoothstep(.07, .02, abs(r - R + 2.5)) * .6 * up * face)
      for (int i = 0; i < 5; i++) {
        float fi = float(i), rb = i == 0 ? R + 4.2 : i == 1 ? R + 8.8 : i == 2 ? R + 14.5 : i == 3 ? R + 22. : R + 31., hw = .55 + .32 * fi;
        float woke = step(rb, uC.z), front = bit * exp(-abs(rb - uC.z) / 3.);
        if (i > 2 && woke < .5) continue;
        float dr = r - rb;
        if (abs(dr) > hw * 3.) continue;
        float cn = floor(rb * TAU / (hw * 2.1)), cell = (f / TAU + .5) * cn + uT * (mod(fi, 2.) - .5) * (2. - woke);
        float gl = glyph(vec2(fract(cell) - .5, dr / (hw * 2.)) * vec2(1.3, 1.25), floor(cell) * 3. + fi * 41.);
        vec3 hue = mod(floor(cell), 7.) < 1.5 ? vec3(2.4, 1.5, .45) : vec3(.7, 2.2, 2.0);
        float rails = smoothstep(.09, .03, abs(abs(dr) - hw * 1.15));
        float lit_ = mix(.16, .26 + .74 * woke + front, up);
        OVER(hue * (.55 + .45 * woke + .8 * front), max(gl, rails * .8) * lit_ * face)
        OVER(vec3(.1, .8, .7), exp(-abs(dr) / hw) * (.06 + .34 * front) * up * face)
      }
      if (uC.z > .5) OVER(vec3(1.6, 2.4, 2.2), exp(-abs(r - uC.z) * 1.4) * .85 * face * smoothstep(60., 35., uC.z))
    }
  }
  return vec4(acc / max(cov, 1e-4), cov);
}`;
