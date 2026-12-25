// The Sexton's causeway: one unbroken shot from the keys on his ring to the great lock that answers it. A real space (space.js): a
// causeway over the drop, buttresses, an eighty-metre door with three toothed lock-wheels. The lock is placed so that at HIT0 his
// small ring stands dead centre over it, exactly its size.
import { camera } from "../film.js";
import { clamp, hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { at, basis, stand } from "../space.js";
import { rgb } from "../painter.js";
import { thing } from "./sexton-dark.js";
import { pose } from "./sexton.js";
import { BRASS, INK, IRON, circ, key } from "./sexton-keys.js";

export const T0 = 5.55, HIT0 = 7.875;
export const TALL = 5.6;
const XK = 2.64, ZD = 86, ZW = ZD + 1.4; // screen right is -x: with XK his raised ring stands on the causeway's centre line

// [t, eye x, y, z, target x, y, z, roll, fov]
const PATH = [
  [5.55, 2.45, 4.75, 11.65, 2.46, 5.87, 25, -0.12, 34],
  [5.8, 1.8, 4.7, 10.35, 2.71, 5.5, 25, -0.11, 36],
  [6.15, -1.4, 2.9, 8, 5.8, 5.7, 25, -0.08, 40],
  [6.55, -4, 0.8, 4.9, 5.5, 6.1, 25, -0.05, 44],
  [7.05, -4.5, 0.6, 3.2, 6.49, 6.78, 25, -0.02, 44],
  [7.45, -3.4, 0.8, 0.4, 5.63, 6.49, 25, 0, 42],
  [7.72, -0.8, 1.2, -2.7, 2.38, 5.41, 25, 0.015, 37],
  [HIT0, 0, 1.4, -3.4, 1.56, 5.1, 25, 0.02, 36],
  [8.2, 0.2, 1.3, -3.6, 1.14, 5.31, 25, 0.028, 37],
  [8.45, 0.4, 0.9, -3.2, 0.38, 7.04, 25, 0.045, 42],
  [8.66, 0.3, 0.7, -1.4, 1.66, 7.2, 25, 0.055, 41],
];
// Catmull-Rom through the keys, so that speed and direction carry through them
function spline(K, t) {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u;
  const m = (j, c) => { const p = K[Math.max(0, j - 1)], n = K[Math.min(K.length - 1, j + 1)]; return (n[c] - p[c]) / (n[0] - p[0]); };
  return a.slice(1).map((v, k) => (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * h * m(i, k + 1) + (-2 * u3 + 3 * u2) * b[k + 1] + (u3 - u2) * h * m(i + 1, k + 1));
}
export function shot(t) {
  const [x, y, z, tx, ty, tz, roll, fov] = spline(PATH, t);
  // the lens kicks wide on the blaze and settles
  // and it closes on him as the ring goes up (after HIT0, so the lock still sits where it was placed)
  const near = smooth(7.95, 8.5, t);
  return { eye: [x, y, z], to: [tx, ty + 0.7 * near, tz], roll, fov: (fov + (t >= HIT0 ? 7 * Math.exp(-(t - HIT0) * 10) : 0)) * (1 - 0.2 * near) };
}

// he strides at us: four footfalls, then planted; each lands him a little short and wide
export const landing = (t) => [...STEPS_AT, 7.7].reduce((v, s) => v + (t >= s ? Math.exp(-(t - s) * 13) : 0), 0);
export const STEPS_AT = [6.14, 6.58, 7.02, 7.46];
// the frame shakes: each footfall, each wheel home, and the blaze
export const JOLTS = [[6.58, 4], [7.02, 4], [7.08, 11], [7.43, 13], [7.74, 16], [HIT0, 30, 0.16]];
export function feet(t) {
  const gone = STEPS_AT.reduce((v, s) => v + smooth(s - 0.36, s, t), 0) / STEPS_AT.length;
  const bob = STEPS_AT.reduce((v, s) => Math.max(v, t > s - 0.42 && t < s ? Math.sin((Math.PI * (t - s + 0.42)) / 0.42) : 0), 0);
  return [XK, 0.18 * bob, 14.5 - 4 * gone];
}

// where the lock is: under his ring as the lens sees it at HIT0
export const LOCK = (() => {
  const v = shot(HIT0 - 1e-4), a = at(v, feet(HIT0)), zoom = (a.k * TALL) / 630;
  const m = camera({ x: 640, y: 700, zoom, roll: v.roll, sx: a.x - 640, sy: a.y - 360 }), [rx, ry] = pose(1).ring;
  const sx = m[0] * rx + m[3] * ry + m[6], sy = m[1] * rx + m[4] * ry + m[7];
  const { f, r, u, lens } = basis(v), d = [0, 1, 2].map((i) => f[i] * lens + (r[i] * (sx - 640)) / 360 + (u[i] * (360 - sy)) / 360);
  const s = (ZW - v.eye[2]) / d[2], hit = v.eye.map((e, i) => e + d[i] * s);
  const depth = hit.reduce((acc, h, i) => acc + (h - v.eye[i]) * f[i], 0);
  return { x: hit[0], y: hit[1], R: (1.14 * pose(1).R * zoom * depth) / (360 * lens) };
})();

// the three wheels, inner to outer: how far each stands from home, and when it grinds round
export const GRIND = [{ off: -1.7, from: 7.46, to: 7.74 }, { off: 2.1, from: 7.13, to: 7.43 }, { off: -2.35, from: 6.74, to: 7.08 }];
const spin = ({ off, from, to }, t) => {
  const u = smooth(from, to, t), a = t - to;
  return off * (1 - u) + (u > 0 && u < 1 ? 0.025 * Math.sin(t * 83) : 0) + (a > 0 ? 0.05 * Math.exp(-a * 14) * Math.sin(a * 44) : 0);
};
const hot = ({ from, to }, t) => (t < from ? 0 : t < to ? 0.22 : Math.exp(-(t - to) * 6));
export function state(t) {
  const a = t - HIT0, blaze = a < 0 ? 0 : 0.75 + 0.5 * Math.exp(-a * 7);
  const [x, , z] = feet(t);
  // c: where he stands, which pass, how far his shadow has run; d: each wheel's heat, and how high the ring is thrust
  return { t, step: 0.9, a: [...GRIND.map((g) => spin(g, t)), blaze], b: [LOCK.x, LOCK.y, LOCK.R, a], c: [x, z, 0, outCubic(ramp(0.07, 0.3, a))], d: [...GRIND.map((g) => hot(g, t)), smooth(8.3, 8.5, t)] };
}

// keys hung on chains close to the lens at the first frame: [sheet x, y of the hook, metres off, sheet px long, phase]
const HANG = [[120, -190, 1.25, 430, 0], [1200, -80, 1.45, 430, 1.2], [1010, -250, 2.0, 400, 4.0]];
export function nearKeys(F, v, t) {
  if (t > 6.04) return;
  const lift = 2600 * ramp(5.76, 6.04, t) ** 2;
  const v0 = shot(T0), { f, r, u, lens } = basis(v0);
  HANG.forEach(([sx, sy, d, len, ph], i) => {
    const p = v0.eye.map((e, j) => e + d * (f[j] + (r[j] * (sx - 640) + u[j] * (360 - sy)) / (360 * lens)));
    const s = stand(F, v, p, { ax: 640, foot: 360, px: 420, m: (len * d) / (360 * lens) });
    if (s.z < 0.35 || Math.abs(s.sx) > 1500) return;
    const sw = 0.3 * Math.sin(t * 5.4 + ph) + 0.12 * Math.sin(t * 9.1 + ph * 2);
    F.cels((P) => P.with((x, y) => { const dx = x - 640, dy = y - 360, a = sw * 0.6, c = Math.cos(a), n = Math.sin(a); return [640 + dx * c - dy * n, 360 + dx * n + dy * c - lift, 1]; }, () => against(P, () => {
      for (let k = 0; k < 9; k++) {
        const y = 340 - k * 58, rx = k % 2 ? 13 : 25;
        P.fill(circ(640, y, rx, 38, 14), { col: "#4a3a66", col2: "#140c26", grad: [620, y, 660, y], hard: 0.8, ink: INK, inkW: 5, cut: circ(640, y, rx * 0.45, 22, 10), rim: "#ffd27a", rimW: 6, rimDir: [1, -0.3] });
      }
      key(P, [640, 372], Math.PI + sw * 0.5, 330, { tip: "bit", base: true, w: 34, r: 62, side: i % 2 ? 1 : -1, rim: "#ffd27a", mat: i % 2 ? { lit: "#8a5e26", dark: "#2a1808" } : { lit: "#54426e", dark: "#160e28" } });
    }, 0.6)), s);
  });
}

// his cloak, long, dragged over the flags behind him; drawn in full()'s coordinates, under the figure
export function cloak(P, t, rim) {
  const wave = (q) => q.map(([x, y, c]) => { const k = clamp((Math.abs(x - 640) - 40) / 420); return [x + 16 * k * Math.sin(t * 6.2 + y * 0.021), y + 22 * k * Math.sin(t * 7.4 - x * 0.017) * (y > 660 ? 0.4 : 1), c]; });
  const left = wave([[622, 250], [560, 282], [500, 360], [430, 450], [330, 530], [226, 590], [120, 624], [28, 700, 1], [120, 686], [168, 712, 1], [248, 684], [300, 714, 1], [380, 690], [446, 716, 1], [530, 700], [640, 690]]);
  const right = wave([[658, 250], [724, 284], [770, 380], [800, 500], [860, 610], [950, 676], [996, 712, 1], [916, 690], [880, 716, 1], [820, 692], [776, 714, 1], [700, 700], [640, 690]]);
  for (const [q, s] of [[left, -1], [right, 1]]) {
    P.fill(q, { col: "#2a1a44", col2: "#59407a", grad: [640 + s * 40, 560, 640 + s * 380, 500], hard: 0.6, jag: 18, ink: INK, inkW: 4.4, tex: 0.4, rim, rimW: 11, rimDir: [s * 0.8, -0.6] });
  }
  for (const [a, b, c, w] of [[[588, 300], [420, 510], [130, 670], 26], [[600, 360], [470, 570], [300, 690], 20], [[610, 440], [540, 600], [446, 700], 14], [[690, 320], [770, 520], [930, 690], 18]]) P.line(wave([a, b, c]), [0, w, 3], "#160d28", { clip: a[0] < 640 ? left : right, wob: 0 });
  P.line(wave([[28, 694], [168, 704], [300, 704], [446, 704], [600, 696]]), [2, 9, 9, 7, 3], BRASS.base);
  P.line(wave([[996, 704], [880, 708], [776, 706], [690, 696]]), [2, 8, 8, 3], BRASS.base);
}

// each footfall and the frame it plants: a ring of brass light across the flags (behind him), stone dust thrown up (in front)
const FALLS = [...STEPS_AT, 7.7];
export function footrings(P, v, t) {
  for (const s of FALLS) {
    const a = t - s;
    if (a < 0 || a > 0.4) continue;
    const [x, , z] = feet(s), R = 1.2 + 4.5 * outCubic(a * 2.6);
    const q = Array.from({ length: 33 }, (_, i) => at(v, [x + R * Math.cos((i / 32) * 6.283), 0.04, z + R * Math.sin((i / 32) * 6.283)]));
    if (q.every((p) => p.z > 0.4)) P.line(q.map((p) => [p.x, p.y]), Array(3).fill(9 * (1 - a / 0.4) + 1), [2.2, 1.5, 0.55], { a1: 1 - a / 0.4, wob: 2 });
  }
}
export function dustfall(P, v, t) {
  for (const s of FALLS) {
    const a = t - s;
    if (a < 0 || a > 0.45) continue;
    const [x, , z] = feet(s), g = outCubic(a * 2.4);
    for (let i = 0; i < 16; i++) {
      if (Math.abs(Math.cos((i / 16) * 6.283 + hash(i + s * 31))) < 0.62) continue;
      const h = hash(i + s * 31), an = (i / 16) * 6.283 + h, R = 1.25 + (1.2 + h) * g, p = at(v, [x + R * Math.cos(an) * 1.15, 0.12 + 0.5 * h * g, z + R * Math.sin(an) * 0.6]);
      if (p.z < 0.5) continue;
      const r = (0.14 + 0.18 * h + 0.24 * g) * p.k;
      P.fill(circ(p.x, p.y, r * 1.25, r * 0.6, 9), { col: i % 3 ? "#8068ac" : "#b59cd4", soft: r * 0.55, a1: 0.4 * (1 - a / 0.45), wob: 9 });
      if (i % 2) { const q = at(v, [x + (R + 0.4) * Math.cos(an), 0.1 + 2.6 * h * a - 5 * a * a, z + (R + 0.4) * Math.sin(an) * 0.6]), c = 0.09 * q.k * (1 - a), th = an + a * 14; if (q.z > 0.5) P.fill([0, 2.3, 4.1].map((d) => [q.x + c * Math.cos(th + d), q.y + c * Math.sin(th + d), 1]), { col: "#24163c", ink: INK, inkW: 1.6, wob: 0 }); }
    }
  }
}

// the lock as a flat drawing, for the two frames of the hit
export function lockDrawing(P, [x, y], R, col, hole) {
  const wheel = (r0, r1, teeth, h) => {
    const q = [];
    for (let i = 0; i < teeth * 4; i++) { const g = (i / (teeth * 4)) * 6.283, r = R * (i % 4 < 2 ? r1 + h : r1); q.push([x + r * Math.sin(g), y - r * Math.cos(g), 1]); }
    P.fill(q, { col, cut: circ(x, y, R * r0, R * r0, 40), wob: 0 });
  };
  P.fill([[x - R * 1.1, y + R * 1.9, 1], [x + R * 1.1, y + R * 1.9, 1], [x + R * 3, y + R * 6.6, 1], [x - R * 3, y + R * 6.6, 1]], { col, wob: 0 });
  wheel(1.82, 2.08, 40, 0.13);
  wheel(1.3, 1.54, 30, 0.11);
  P.fill(circ(x, y, R * 1.02, R * 1.02, 40), { col, cut: circ(x, y, R * 0.84, R * 0.84, 40), wob: 0 });
  P.fill(circ(x, y, R * 0.62, R * 0.62, 30), { col, wob: 0 });
  P.fill(circ(x, y - R * 0.12, R * 0.21, R * 0.21, 16), { col: hole, wob: 0 });
  P.fill([[x - R * 0.085, y - R * 0.1, 1], [x + R * 0.085, y - R * 0.1, 1], [x + R * 0.18, y + R * 0.42, 1], [x - R * 0.18, y + R * 0.42, 1]], { col: hole, wob: 0 });
}
// where the keyhole is on the sheet, and the inner wheel's radius there
export function lockOnSheet(v) {
  const p = at(v, [LOCK.x, LOCK.y, ZW]);
  return [p.x, p.y, LOCK.R * p.k];
}

// each wheel coming home: a star and a spray of sparks where its mark stops
export function clunks(P, v, t) {
  const [x, y, R] = lockOnSheet(v);
  [1.04, 1.66, 2.26].forEach((r, i) => {
    const a = t - GRIND[i].to;
    if (a < 0 || a > 0.3) return;
    const top = y - R * r, f = 1 - a / 0.3;
    for (let k = 0; k < 14; k++) {
      const g = -1.571 + (hash(k + i * 17) - 0.5) * 3.4, r0 = R * (0.1 + 3.4 * a * (0.5 + hash(k + 3))), r1 = r0 + R * 0.55 * f;
      P.line([[x + r0 * Math.cos(g), top + r0 * Math.sin(g) + 500 * a * a], [x + r1 * Math.cos(g), top + r1 * Math.sin(g) + 500 * a * a]], [0, 7 * f + 1, 0], [2.6, 2.0, 0.9], { wob: 0 });
    }
    const s = R * 0.55 * f;
    P.fill([[x, top - s * 1.6, 1], [x + s * 0.16, top - s * 0.16], [x + s * 1.6, top, 1], [x + s * 0.16, top + s * 0.16], [x, top + s * 1.6, 1], [x - s * 0.16, top + s * 0.16], [x - s * 1.6, top, 1], [x - s * 0.16, top - s * 0.16]], { col: [3, 2.6, 1.6], wob: 0 });
  });
}

// a thing as tall as a tower comes up out of the drop behind him and reaches; when the lock answers it is thrown back
export function creature(F, v, t) {
  if (t < 6.05 || t > 8.12) return null;
  const a = t - HIT0, up = outCubic(ramp(6.05, 6.9, t)), reach = smooth(6.6, 7.2, t) * (1 - 0.8 * smooth(7.4, 7.68, t)), flung = a < 0 ? 0 : outCubic(a * 4.5);
  const q = [23.5 - 2.4 * reach - 5.5 * smooth(6.4, 7.5, t) + 19 * flung, -17 + 17.5 * up + 0.35 * Math.sin(t * 5) - 7 * flung, 24 - 2 * reach + 14 * flung];
  const s = stand(F, v, q, { ax: 640, foot: 600, px: 460, m: 18 });
  if (s.z < 2) return null;
  s.roll += 0.1 * reach - 0.7 * flung;
  return { cam: s, draw: (P) => thing(P, { x: 640, y: 600, s: 1, t: twos(t), seed: 12, reach: a < 0 ? 0.1 + 0.55 * reach : 1, face: 1, detail: 1, glow: 1.6 * (1 - ramp(0.1, 0.3, a)), rim: a < 0 ? "#b070ff" : "#ffd27a" }) };
}

// the same drawing as one flat shape, a hair fatter and shifted toward the lamp: put under the figure it is a rim of light on the
// side the lamp is on, and nothing on the other. by: [x, y] the shift, in the figure's own sheet px
export function aura(P, draw, col, w, by = [0, 0], a = 1) {
  const from = P.queue.length;
  P.with((x, y) => [x + by[0], y + by[1], 1], draw);
  for (const q of P.queue.slice(from)) Object.assign(q, q.add || q.soft > 2 || q.line || q.a1 < 0.9 ? { a1: 0 } : { col, col2: undefined, shade: undefined, rim: undefined, tex: 0, ink: col, inkA: 1, inkW: (q.inkW ?? 0) + 2 * w, inkV: 0, inkFade: 0, a1: a });
}
// the drawing with the light behind it: every tone that is not itself a light goes down toward the night by k
const NIGHT = [0.07, 0.03, 0.15];
export function against(P, draw, k) {
  const from = P.queue.length;
  draw();
  const down = (c) => { if (c === undefined) return c; const v = rgb(c); return Math.max(...v) > 1.02 ? v : v.map((x, i) => x + (NIGHT[i] - x) * k); };
  for (const q of P.queue.slice(from)) if (!q.add) Object.assign(q, { col: down(q.col ?? "#000000"), col2: down(q.col2), shade: down(q.shade) });
}

export const CAUSEWAY = glsl`
#define STEPS 220
#define ZD ${ZD.toFixed(1)}
#define HOME vec3(${GRIND.map((g) => g.to.toFixed(3)).join(", ")})
float gM;
float outC(float x) { float y = 1. - clamp(x, 0., 1.); return 1. - y * y * y; }
#define PUT(e, m) { float _e = (e); if (_e < d) { d = _e; gM = m; } }
float arch(vec2 p, float w, float spring) { float k = w * .5; return p.y > spring ? length(vec2(abs(p.x) + k, p.y - spring)) - (w + k) : abs(p.x) - w; }
float keyhole(vec2 q, float R) {
  float y = clamp((.12 * R - q.y) / (.52 * R), 0., 1.);
  return min(length(q - vec2(0, .12 * R)) - .21 * R, max(abs(q.x) - mix(.085 * R, .18 * R, y), max(q.y - .12 * R, -.42 * R - q.y)));
}
// a band r0..r1 with n teeth outward; a: the wheel's own angle, from its mark
float gear(float r, float a, float r0, float r1, float n, float h) {
  float tooth = max(max(r1 - .4 - r, r - r1 - h), (abs(fract(a * n / 6.2831853) - .5) - .24) * 6.2831853 * r / n);
  return min(max(r0 - r, r - r1), tooth);
}
// standing out of the door from depth z
float slab(float d2, float z, float pz) { return max(d2, max(z - pz, pz - ZD - 3.1)); }

float map(vec3 p) {
  float d = 1e5, ax = abs(p.x); gM = 1.;
  if (uC.z < .5 || uC.z > 1.5) PUT(box(p - vec3(0, -.75, 38.), vec3(5.3, .75, 52.), .06), 1.)   // uC.z 1: near him, without the flags; 2: near the creature, without the piers
  // kerbs, posts and their lamps
  if (ax > 3.6) {
    PUT(box(vec3(ax - 5.1, p.y - .1, p.z - 38.), vec3(.3, .22, 52.), .05), 2.)
    if (p.z < 80.) {
      vec3 e = vec3(ax - 5.1, p.y, mod(p.z + 1.5, 8.) - 4.);
      PUT(box(e - vec3(0, .62, 0), vec3(.24, .5, .24), .05), 2.)
      PUT(box(e - vec3(0, 1.18, 0), vec3(.33, .07, .33), .02), 6.)
      PUT(box(e - vec3(0, 1.4, 0), vec3(.13, .17, .13), .04), 5.)
      PUT(max(max(abs(e.x), abs(e.z)) - .24 * (1. - (e.y - 1.58) / .24), max(1.58 - e.y, e.y - 1.82)) * .8, 6.)
    }
  } else d = min(d, 4.7 - ax);
  PUT(box(vec3(ax - 3.4, p.y + 31., mod(p.z, 16.) - 8.), vec3(1., 29.5, 1.2), .1), 3.)
  // the buttresses, one behind another
  if (ax > 13. && uC.z < 1.5) {
    float bi = clamp(floor((p.z - 15.) / 17. + .5), 0., 4.);
    vec3 e = vec3(ax - 20.5, p.y, p.z - 15. - 17. * bi);
    float in_ = p.y < 9. ? 0. : p.y < 23. ? .45 : .9;
    PUT(box(e - vec3(0, -20., 0), vec3(2.3 - in_, 58., 2.1 - in_ * .8), .08), 3.)
    PUT(box(vec3(e.x, p.y - 9., e.z), vec3(2.6, .32, 2.4), .06), 6.)
    PUT(box(vec3(e.x, p.y - 23., e.z), vec3(2.1, .3, 1.9), .06), 6.)
    PUT(box(vec3(e.x, p.y - 38., e.z), vec3(1.75, .4, 1.6), .06), 6.)
    PUT(max((max(abs(e.x), abs(e.z)) - 1.25 * (1. - (p.y - 38.) / 10.)) * .9, max(38. - p.y, p.y - 48.)), 3.)
    PUT(length(e - vec3(0, 48.2, 0)) - .45, 4.)
    vec2 fa = vec2(ax - 32., p.y - 18.);
    PUT(max(max(abs(length(fa) - 11.) - .7, abs(e.z) - .55), max(-fa.y, fa.x)), 6.)
  } else if (ax <= 13.) d = min(d, 16. - ax);
  // the door at the end: eighty metres of it
  if (p.z > ZD - 7.) {
    float op = max(arch(p.xy, 23., 43.), -1.2 - p.y);
    PUT(max(ZD - p.z, -op), 7.)
    PUT(max(ZD + 3. - p.z, op), 8.)
    PUT(max(abs(op - 1.3) - 1.3, abs(p.z - ZD + .3) - .9), 9.)
    PUT(max(abs(op + .7) - .7, abs(p.z - ZD - 1.1) - .9), 10.)
    PUT(max(max(max(abs(mod(p.y - 7., 14.) - 7.) - .5, abs(p.z - ZD - 2.8) - .3), op + 1.4), .66 * uB.z - length(p.xy - uB.xy)), 4.)
    PUT(max(max(max(abs(p.x - uB.x) - .35, abs(p.z - ZD - 2.75) - .35), op), .66 * uB.z - length(p.xy - uB.xy)), 10.)
    vec3 g = vec3(ax - 29.5, p.y, p.z - ZD + 1.5);
    PUT(box(g - vec3(0, 20., 0), vec3(3., 62., 2.6), .2), 3.)
    PUT(box(vec3(g.x, mod(p.y - 14., 18.) - 9., g.z + .3), vec3(3.5, .55, 3.1), .1), 6.)
    // the lock: three wheels about a keyhole
    float R = uB.z;
    vec2 q = vec2(uB.x - p.x, (p.y - uB.y) * .965);
    float r = length(q);
    float bound = max(ZD + .4 - p.z, r - 2.4 * R);
    if (bound < 1.) {
      float A = atan(q.x, q.y);
      // inner: his ring, a house high: iron, four brass bindings, a point on top
      float a = A - uA.x, wa = abs(mod(a + 3.14159, 6.28319) - 3.14159);
      vec2 v = vec2(sin(a), cos(a)) * r;
      PUT(slab(max(.82 * R - r, r - R), ZD + 1.4, p.z), 11.)
      PUT(slab(max(min(min(wa, abs(wa - 1.15)), 3.14159 - wa) * r - .085 * R, max(.79 * R - r, r - 1.04 * R)), ZD + 1.15, p.z), 12.)
      PUT(slab(max(abs(v.x) - .17 * R * clamp(1. - (v.y - 1.12 * R) / (.3 * R), 0., 1.), max(.98 * R - v.y, v.y - 1.42 * R)), ZD + 1.2, p.z), 12.)
      a = A - uA.y; v = vec2(sin(a), cos(a)) * r;
      PUT(slab(gear(r, a, 1.3 * R, 1.54 * R, 30., .11 * R), ZD + 1.7, p.z), 13.)
      PUT(slab(max(abs(v.x) - .13 * R, max(1.2 * R - v.y, v.y - 1.68 * R)), ZD + 1.2, p.z), 15.)
      a = A - uA.z; v = vec2(sin(a), cos(a)) * r;
      PUT(slab(gear(r, a, 1.82 * R, 2.08 * R, 40., .13 * R), ZD + 2.1, p.z), 17.)
      PUT(slab(max(abs(v.x) - .16 * R, max(1.72 * R - v.y, v.y - 2.26 * R)), ZD + 1.55, p.z), 15.)
      PUT(slab(max(r - .64 * R, -keyhole(q, R)), ZD + 1.9, p.z), 16.)
      PUT(slab(abs(r - .6 * R) - .04 * R, ZD + 1.7, p.z), 12.)
      PUT(max(r - .62 * R, abs(p.z - ZD - 2.9) - .06), 14.)
    } else d = min(d, bound);
  } else d = min(d, ZD - 5. - p.z);
  return d;
}

// 0 a door not yet reached; else its light, white at the front of the wave
float answers(vec3 p) { if (uB.w <= 0.) return 0.; float d = uB.w * 215. - length(p - vec3(uB.x, uB.y, ZD)); return d < 0. ? 0. : 1. + 1.4 * exp(-d / 12.); }
// the keyhole the door becomes: its head about the three wheels, its stem down to the sill. Negative inside, metres
float khole(vec2 p) {
  float R = uB.z, y = uB.y - p.y, w = mix(.8 * R, 2.3 * R, clamp((y - 1.8 * R) / (uB.y - 1.8 * R), 0., 1.));
  return min(length(p - uB.xy) - 2.4 * R, max(abs(p.x - uB.x) - w, -y));
}
// him as the keyhole sees him, in metres from his feet (u to screen right): robe, train, arms, head, crown, staff, ring
float seg(vec2 p, vec2 a, vec2 b, float r) { vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)) - r; }
float him(vec2 q) {
  float u = q.x, v = q.y, up = uD.w;
  float d = max(abs(u) - mix(1.95, .6, clamp(v / 3.9, 0., 1.)), max(-v, v - 4.1));
  d = min(d, max(max(-u - .5 - 4.8 * pow(max(1. - v / 2.6, 0.), 1.6), u - .8 - 2.1 * max(1. - v / 1.8, 0.)), max(-v, v - 2.6)));
  d = min(d, length(q - vec2(0, 4.75)) - .66);
  vec2 c = q - vec2(0, 4.95); float a = atan(c.x, c.y);
  d = min(d, max(length(c) - .8 - .65 * pow(abs(cos(a * 5.5)), 10.), abs(a) - 1.75));
  vec2 g = mix(vec2(2.0, 3.5), vec2(1.55, 3.9), up), ring = mix(vec2(2.64, 5.3), vec2(1.8, 6.05), up);
  d = min(d, seg(q, vec2(.7, 3.8), g, .42));
  d = min(d, seg(q, vec2(-.8, 3.8), vec2(-2.3, 4.0), .34));
  d = min(d, length(q - vec2(-2.4, 4.05)) - .4);
  d = min(d, seg(q, g - (ring - g) * 1.1, ring - normalize(ring - g) * .85, .11));
  d = min(d, abs(length(q - ring) - .84) - .15);
  return d;
}
float hatch() { return step(.62, fract((gl_FragCoord.x - gl_FragCoord.y) / 13. + .2 * noise(gl_FragCoord.xy * .03))); }

vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  map(p);
  float m = gM, R = uB.z, blaze = uA.w;
  vec3 L = normalize(vec3(.55, .62, -.55));
  float lt = lit(p, n, L);
  bool half_ = n.y > .5 || n.x * sign(p.x) < -.5 || n.z < -.7;
  vec3 hi = vec3(.19, .13, .34), mid = vec3(.085, .054, .18), lo = vec3(.028, .016, .07);      // 3 pier
  if (m == 1.) { hi = vec3(.27, .19, .42); mid = vec3(.17, .12, .30); lo = vec3(.07, .045, .15); }
  if (m == 2.) { hi = vec3(.38, .27, .54); mid = vec3(.18, .125, .32); lo = vec3(.065, .04, .14); }
  if (m == 4. || m == 12.) { hi = vec3(1.30, .93, .40); mid = vec3(.66, .42, .16); lo = vec3(.25, .13, .07); }
  if (m == 6. || m == 9.) { hi = vec3(.30, .20, .44); mid = vec3(.13, .088, .24); lo = vec3(.045, .028, .10); }
  if (m == 7.) { hi = vec3(.075, .05, .16); mid = vec3(.052, .033, .12); lo = vec3(.025, .015, .065); }
  if (m == 8.) { hi = vec3(.085, .036, .115); mid = vec3(.055, .023, .085); lo = vec3(.025, .01, .048); }
  if (m == 10.) { hi = vec3(.22, .14, .31); mid = vec3(.11, .07, .20); lo = vec3(.04, .025, .085); }
  if (m == 11.) { hi = vec3(.82, .72, .95); mid = vec3(.44, .37, .60); lo = vec3(.18, .13, .30); }       // the iron of his ring
  if (m == 13. || m == 17.) { hi = vec3(.82, .53, .20); mid = vec3(.43, .25, .10); lo = vec3(.17, .08, .06); }
  if ((m == 13. || m == 17.) && blaze > 0.) { hi = vec3(.78, .40, .085); mid = vec3(.42, .17, .045); lo = vec3(.17, .055, .035); }   // dark bronze against the light
  if (m == 15.) {
    // the tumbler of a wheel: dull brass until it is home, then white
    float to = length(vec2(uB.x - p.x, p.y - uB.y)) < 1.7 * R ? HOME.y : HOME.z;
    if (uT < to) { hi = vec3(.95, .66, .26); mid = vec3(.55, .34, .12); lo = vec3(.24, .13, .06); } else { hi = vec3(2.8, 2.5, 1.6); mid = vec3(2.3, 1.8, .8); lo = vec3(1.4, .9, .35); }
  }
  if (m == 16.) { hi = vec3(.42, .25, .14); mid = vec3(.22, .125, .09); lo = vec3(.085, .045, .05); }
  vec3 c = lt > .5 ? hi : half_ ? mid : lo;
  float emis = 0.;
  if (m == 5.) { c = vec3(1.15, .62, .20) * (1. + .15 * sin(uT * 9. + p.z)); emis = 1.; }
  else if (m == 14.) {
    float f = fbm(p.xy * .55 + vec2(0, -uT * 2.2));
    c = mix(vec3(.62, .24, .06), vec3(1.0, .55, .15), step(.5, f));
    c = mix(c, mix(vec3(2.6, 1.7, .62), vec3(3.6, 3.1, 2.0), step(.44, f)), clamp(blaze, 0., 1.));
    emis = 1.;
  }
  if (emis == 0.) {
    // brush: long strokes of a second tone down the stone
    c *= .88 + .24 * step(.52, noise3(p * vec3(1.1, .22, 1.1))) - .06 * step(.62, noise3(p * vec3(3., .7, 3.)));
    if (m == 1. && n.y > .8) {
      float row = floor(p.z / 2.1), x = p.x + mod(row, 2.) * .85; vec2 cell = vec2(floor(x / 1.7), row), f = vec2(fract(x / 1.7) * 1.7, fract(p.z / 2.1) * 2.1);
      float h = hash(cell + 3.), far = smoothstep(75., 30., t);
      c *= .8 + .34 * h;
      c *= 1. - .55 * far * max(step(f.x, .07 + .02 * t * .1), step(f.y, .09 + .004 * t));
      c *= 1. + .4 * far * step(abs(f.y - .17 - .004 * t), .04);                          // the lit lip of each flag
      if (h > .8) c *= 1. - .35 * far * step(abs(f.x - .8 - .3 * noise(vec2(f.y * 4., h * 9.))), .03);
      // the brass lines that run to the door, and the light that runs back down them
      float inl = abs(abs(p.x) - 1.5);
      if (inl < .11) { c = lt > .5 ? vec3(.80, .54, .21) : vec3(.34, .20, .09); if (uB.w > 0. && p.z > ZD - uB.w * 330.) c = vec3(2.3, 1.55, .6); }
      // the light runs back down the flags to us
      if (uB.w > 0. && p.z > ZD - uB.w * 330.) c += vec3(.62, .36, .09) * min(blaze, 1.) * (.6 + .4 * step(.5, h)) * (1. - .45 * smoothstep(1.6, 4.8, abs(p.x - uB.x)));
    }
    if (m == 7. && n.z < -.7) {
      // tier on tier of small doors round the great one: what an eighty metre door is eighty metres of
      vec2 g = vec2(p.x, p.y + 2.), cell = floor(g / vec2(4.6, 7.)), f = g - (cell + .5) * vec2(4.6, 7.);
      float h = hash(cell + 11.), o = max(arch(f - vec2(0, .2), .75, .4), -1.7 - f.y);
      if (abs(f.y + 2.3) < .26) c = vec3(.30, .20, .46);
      if (o < .28) c = vec3(.29, .20, .44);
      if (o < 0.) {
        c = h < .34 ? vec3(.62, .30, .10) * (.55 + .5 * step(.0, -f.y)) : vec3(.022, .009, .05);
        float on = answers(p); if (on > 0.) { c = vec3(1.25, .80, .28) * on; emis = .7; }
        if (h > .86 && length(vec2(abs(f.x) - .26, (f.y - .1) * 2.)) < .15) c = vec3(2.2, 1.4, 3.);
        emis = h < .34 ? .7 : 0.;
      }
    }
    if (m == 8.) { c *= 1. - .42 * step(.9, fract((p.x - uB.x) / 2.6 + .05)); if (abs(mod(p.y - 7., 14.) - 7.) < 1.1) c *= .62; }
    if (m == 9. || m == 10.) { vec2 q = vec2(p.x, max(p.y - 43., 0.)); float a = p.y > 43. ? atan(q.y, abs(q.x) + 11.5) * 34. : p.y; c *= 1. - .45 * step(.91, fract(a / 3.4)); }
    if (m == 3. && p.y > 1. && abs(n.z) > .7 && p.z < 80.) {
      // a lancet lit from inside on each face of a buttress
      vec2 f = vec2(abs(p.x) - 20.5, mod(p.y - 1., 14.) - 7.);
      float o = max(arch(f, .42, 1.2), -2.2 - f.y);
      if (o < .22) c = vec3(.34, .24, .50);
      if (o < 0.) { c = vec3(.92, .48, .17) * (.6 + .5 * step(.0, f.y)); float on = answers(p); if (on > 0.) c = vec3(1.35, .88, .32) * on; emis = .6; }
    }
    if (m == 11. || m == 13. || m == 15. || m == 17.) {
      // a groove and studs round each wheel
      vec2 q = vec2(uB.x - p.x, (p.y - uB.y) * .965); float r = length(q) / R, A = atan(q.x, q.y);
      float a = A - (m == 11. ? uA.x : r < 1.7 ? uA.y : uA.z), mid_ = m == 11. ? .91 : r < 1.7 ? 1.42 : 1.95;
      if (m != 15. && n.z < -.7) {
        c *= 1. - .5 * step(abs(abs(r - mid_) - .075), .012);
        float sa = (fract(a * (m == 11. ? 16. : r < 1.7 ? 18. : 24.) / 6.2831853) - .5) / (m == 11. ? 16. : r < 1.7 ? 18. : 24.) * 6.2831853;
        float stud = length(vec2(sa * r, r - mid_));
        if (stud < .036) c = stud < .022 ? hi * 1.35 : lo * .7;
      }
      float heat = m == 11. ? uD.x : r < 1.7 ? uD.y : uD.z;
      c += vec3(1.5, .95, .35) * heat * (lt > .5 ? 1. : .55);
      // while it grinds, the streak of light it leaves behind its own mark
      if (abs(heat - .22) < .001 && m != 15.) {
        float side = sign(m == 11. ? uA.x : r < 1.7 ? uA.y : uA.z), back = (mod(a + 3.14159, 6.28319) - 3.14159) * side;
        if (back > 0. && back < 2.2) c = mix(c, vec3(2.6, 1.9, .7), step(back / 2.2, 1. - abs(r - mid_) * 4.2));
      }
    }
    // the light of the keyhole, warm on all that faces it
    vec3 K = vec3(uB.x, uB.y, ZD + .2) - p; float dk = length(K);
    float warm = m == 1. ? .12 : (m >= 11. ? .0 : .7) * exp(-dk / 34.);
    if (blaze > 0. && dot(n, K / dk) > .2) c += vec3(1.05, .60, .18) * blaze * warm;
    // when it answers, the wheel that is his ring goes white gold
    if (m == 11.) c = mix(c, lt > .5 ? vec3(3.0, 2.6, 1.7) : vec3(2.4, 1.8, .8), clamp(blaze, 0., 1.));
    // the answer: the door becomes a keyhole as tall as itself, and the light goes out from it over everything
    if (blaze > 0. && m == 8.) {
      float open_ = outC(uB.w / .16), h = khole(vec2(uB.x, uB.y) + (p.xy - uB.xy) / max(open_, .05));
      float plank = 1. - .3 * step(.9, fract((p.x - uB.x) / 2.6 + .05));
      vec3 amber = mix(vec3(.10, .03, .085), vec3(.27, .075, .06), step(length(p.xy - uB.xy), 30. + 3. * noise(p.xy * .2 + uT)));
      float fl = fbm(vec2(p.x * .32, p.y * .09 - uT * 3.2));
      vec3 inner = mix(vec3(1.55, .92, .30), vec3(2.5, 1.95, .92), step(.52, fl));
      c = h < 0. ? inner * mix(1., plank, .6) : amber * plank;
      if (abs(h) < 1.) c = vec3(3.2, 2.8, 1.8);
      else if (h > 2.1 && h < 3.) c = vec3(1.5, .80, .22);
      emis = .8;
    }
    // a gold edge on what turns from us, lit from the door
    if (t < 70. && dot(n, -rd) < .26 && n.z > -.6 && abs(n.y) < .7) c = mix(c, vec3(1.35, .88, .40) * (1. + blaze), m == 3. ? .18 : .75);   // (a whole pier side grazes at once: only a breath)
    if (lt < .5) c *= 1. - .24 * hatch() * smoothstep(60., 8., t);
  }
  if (blaze > 0.) {
    // the front of it, a band of white gold on every surface it crosses
    float d = uB.w * 205. - length(p - vec3(uB.xy, ZD));
    if (d > 0. && m != 11.) c += vec3(1.7, 1.1, .4) * step(d, 1.3) + vec3(.34, .18, .05) * step(1.3, d) * step(d, 9.);
  }
  // each wheel coming home sends a smaller one out
  for (int i = 0; i < 3; i++) {
    float a = uT - (i == 0 ? HOME.x : i == 1 ? HOME.y : HOME.z);
    if (a > 0. && a < .3 && blaze == 0. && m < 11.) {
      float d = 9. + a * 130. - length(p - vec3(uB.xy, ZD));
      if (d > 0. && d < 9.) c += vec3(1.3, .80, .30) * (d < 1.5 ? 1. : .28 * (1. - d / 9.)) * (1. - a / .3);
    }
  }
  if (m >= 11. && m <= 17.) c *= mix(.16, 1., smoothstep(6.1, 6.4, uT));
  if (m == 1. && n.y > .8) {
    if (blaze > 0.) {
      // the light of the keyhole down the flags, and him in it: his own shadow, thrown past the lens
      float zk = uC.y, along = (p.z - zk) / (ZD - zk), off = abs(p.x - mix(uC.x, uB.x, along));
      float wide = 3.1 + max(along, 0.) * 9. + .25 * noise(p.xz * 1.3 + uT);
      bool on = p.z > ZD - uB.w * 520.;
      if (on) c = off < wide ? (off < wide * .62 ? vec3(1.55, 1.02, .38) : vec3(.95, .52, .17)) * (.82 + .3 * hash(floor(p.xz / vec2(1.7, 2.1)) + 3.)) : c * .55;
      if (on && max(step(fract(p.z / 2.1) * 2.1, .1), step(fract((p.x + mod(floor(p.z / 2.1), 2.) * .85) / 1.7) * 1.7, .08)) > .5) c *= .55;
      if (p.z < zk && p.z > zk - uC.w * 30.) {
        float s = (zk - p.z) / (ZD - p.z);
        vec3 q = mix(p, vec3(uB.x, 34., ZD), s);
        float d = him(vec2(uC.x - q.x, q.y));
        c = mix(c, vec3(.035, .012, .085), 1. - smoothstep(-.02, .04, d));
      }
    }
    // his weight on the flags
    if (length(vec2(p.x - uC.x, (p.z - uC.y) * 1.7)) < 1.6) c *= .34;
  }
  return vec4(c, emis > .5 ? .3 : mix(1., .22, smoothstep(30., 110., t)));
}

vec4 air(vec3 rd, float t) {
  vec3 K = vec3(uB.x, uB.y, ZD + 1.), G = normalize(K - uEye);
  float s = max(dot(rd, G), 0.), blaze = uA.w;
  vec3 side = normalize(cross(G, vec3(0, 1, 0))), up = cross(side, G);
  float ang = atan(dot(rd, side), dot(rd, up));
  float ray = smoothstep(.54, .72, noise(vec2(ang * 13., uT * 2.1))) * (pow(s, 40.) * .34 + pow(s, 7.) * .13) * min(blaze, 1.3) * smoothstep(.9995, .996, s);
  float core = (pow(s, 9000.) * .5 + pow(s, 260.) * .10) * blaze + pow(s, 900.) * .05;
  // great hard-edged shafts out of the keyhole, over the whole hall
  float shaft = step(.70, noise(vec2(ang * 8. + 3., uT * 1.1))) * smoothstep(.80, .985, s) * (1. - smoothstep(.9975, .9995, s)) * min(blaze, 1.2) * smoothstep(0., .12, uB.w);
  if (t >= 1e4) {
    vec3 c = mix(vec3(.010, .004, .030), vec3(.085, .048, .175), smoothstep(-.55, .05, rd.y));
    c = mix(c, vec3(.022, .012, .058), smoothstep(.15, .8, rd.y));
    // the walls of the chasm: gallery over gallery of doors, all the way down
    float th = (78. - uEye.x * sign(rd.x)) / max(abs(rd.x), 1e-4);
    vec3 h = uEye + rd * th;
    if (th < 900. && h.y < 74.) {
      vec2 g = vec2(h.z, h.y), cell = floor(g / vec2(6., 9.)), f = g - (cell + .5) * vec2(6., 9.);
      float fade = exp(-th * .0036), n = hash(cell + 41.), o = max(arch(f, 1.2, .9), -2.6 - f.y);
      vec3 w = vec3(.050, .030, .112);
      if (abs(f.y + 3.4) < .55) w = vec3(.13, .085, .23);
      if (abs(abs(f.x) - 2.7) < .5) w = vec3(.085, .055, .165);
      if (o < 0.) { float on = answers(h); w = on > 0. ? mix(vec3(.95, .50, .15), vec3(1.5, 1.05, .45), step(.5, n)) * on : n < .42 ? vec3(.46, .21, .08) * (.5 + n) : vec3(.010, .004, .025); }
      c = mix(c, w, (uB.w > 0. ? sqrt(fade) : fade) * smoothstep(-70., -12., h.y));
    }
    float rib = step(.93, fract(atan(rd.x, rd.y) * 7.)) * smoothstep(.45, .7, rd.y);
    c = mix(c, vec3(.11, .065, .21), rib * .7);
    c += vec3(1.3, .82, .30) * (ray + core) + vec3(.42, .22, .05) * shaft;
    return vec4(c, 1);
  }
  vec3 p = uEye + rd * t, haze = vec3(.115, .062, .215);
  float f = 1. - exp(-max(t - 24., 0.) * .0050), deep = smoothstep(-2., -38., p.y);
  haze = mix(haze, vec3(.012, .004, .030), deep); f = max(f, deep * .93);
  haze *= .8;
  f *= 1. - .8 * min(blaze, 1.) * pow(s, 60.);
  float g = clamp((ray + core) * smoothstep(14., 70., t), 0., 1.);
  float a = 1. - (1. - f) * (1. - g);
  vec4 h = vec4(haze * f * (1. - g) + vec3(1.45, .95, .36) * g, a);
  h.rgb += vec3(.34, .18, .04) * shaft * smoothstep(20., 60., t);
  h.a = min(1., h.a + shaft * .1);
  return vec4(h.rgb / max(h.a, 1e-3), h.a);
}
`;
