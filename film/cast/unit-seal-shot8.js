// Black spears stop and break by the hundred; each gold one is let through and lights the armour. The thing leans down to fill the sky.
import { back } from "./unit-seal.js";
import { angel, SKYLINE } from "./unit-seal-enemy.js";
import { keep } from "./hero-kit.js";
import { LOOK, oval } from "./unit-seal-kit.js";
import { burst, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const HZ = 590; // the sea's horizon on screen: it stays while the face comes down behind it
const CY = 650, FOC = 600, ZC = 1.9, RAD = 1.0; // the ceiling: its vanishing line, the lens, where it is pressed down
const press = (x, z, b) => 1 - b * Math.exp(-(x * x + (z - ZC) * (z - ZC)) / (RAD * RAD));
const proj = (x, z, b) => [640 + (FOC * x) / z, CY - (FOC * press(x, z, b)) / z];

// uTex: the angel as painted. It tips forward over us: the higher a point, the nearer and larger. uB.x lean, uB.y roll, uB.z drop
const LEAN = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), piv = vec2(660, 760), d = p - piv - vec2(0, uB.z);
  float c = cos(uB.y), s = sin(uB.y); d = mat2(c, s, -s, c) * d;
  float up = clamp(-d.y / 720., 0., 1.4);
  d.x /= 1. + uB.x * up; d.y /= 1. + .45 * uB.x * up;
  vec2 uv = (piv + d) / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 col = texture(uTex, uv).rgb;
  col *= (1. - .5 * uB.x * smoothstep(250., HZ_, p.y)) * (.78 - .12 * smoothstep(420., 40., p.y));
  o = vec4(col, 1);
}`;
const SHORE = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet();
  if (p.y < HZ_) {
    vec3 a = town(p, vec3(0), HZ_, .9), b = town(p, vec3(1), HZ_, .9);
    o = vec4(a, 1. - clamp(b.g - a.g, 0., 1.)); return;
  }
  float y = p.y - HZ_;
  vec2 m = vec2(p.x + 14. * (noise(vec2(p.x * .012, y * .16 - uT * .8)) - .5) * min(y / 30., 2.), HZ_ - 6. - y * 2.6);
  vec2 uv = m / vec2(1280, 720); uv.y = 1. - uv.y;
  vec3 refl = texture(uTex, uv).rgb;
  vec3 c = mix(vec3(.17, .006, .02), vec3(.022, .0, .008), smoothstep(0., 130., y)) + refl * vec3(.55, .07, .09) * exp(-y / 170.);
  c += vec3(.75, .12, .08) * smoothstep(.73, .84, noise(vec2(p.x * .011 + uT * .2, pow(y, .62) * 3.3))) * exp(-y / 62.);
  c += vec3(1.1, .5, .08) * smoothstep(.62, .9, noise(vec2(p.x * .009, y * .22 - uT * 2.))) * exp(-pow((p.x - 640.) / 430., 2.)) * uK * exp(-y / 90.);
  c += vec3(.9, .2, .18) * smoothstep(1.6, .2, abs(y - 1.));
  o = vec4(c, 1);
}`;
// the field overhead: hexagons on a ceiling seen from below, sagging toward us by uB.x
const DOME = `
float H(vec2 w) { return 1. - uB.x * exp(-dot(w - vec2(0, ${ZC}), w - vec2(0, ${ZC})) / ${(RAD * RAD).toFixed(2)}); }
void main() {
  vec2 p = sheet(); float hy = ${CY}. - p.y; if (hy < 12.) discard;
  float z = ${FOC}. / hy, x = 0.;
  for (int i = 0; i < 9; i++) { x = (p.x - 640.) * z / ${FOC}.; z = mix(z, ${FOC}. * H(vec2(x, z)) / hy, .62); }
  vec2 w = vec2(x, z), h = w * 4.3; vec2 a = mod(h, vec2(1, 1.732)) - vec2(.5, .866), b = mod(h - vec2(.5, .866), vec2(1, 1.732)) - vec2(.5, .866);
  vec2 g = dot(a, a) < dot(b, b) ? a : b, id = floor((h - g) * 2. + .5); vec2 ag = abs(g);
  float m = max(ag.x, dot(ag, vec2(.5, .866))), fw = fwidth(m) + 1e-4;
  float edge = 1. - smoothstep(.022, .022 + fw * 1.4, .5 - m);
  float sag = 1. - H(w), far = smoothstep(6.4, 2.6, z);
  vec3 c = vec3(1.2, .3, .01) * edge * (.2 + 2.3 * sag * sag) * far;
  c += vec3(.3, .05, .0) * sag * far * (.03 + .5 * smoothstep(.3, .5, m));
  c += vec3(1.1, .4, .04) * step(.965, hash(id + floor(uT * 9.) * 13.)) * step(m, .42) * far * (.08 + .6 * sag);
  float d = length((w - vec2(0, ${ZC})) * vec2(1., 1.));
  float ring = abs(fract(d / .34 + .5) - .5) * .34, fr = fwidth(d) + 1e-4;
  c += vec3(1.7, .62, .04) * (1. - smoothstep(fr * 1.2, fr * 2.8, ring)) * smoothstep(1.55, .5, d) * step(.2, d) * min(1., uB.x * 2.6) * far;
  o = vec4(c * uK, 0);
}`;

// spears that reach the field: where on the ceiling (x, z), when, and how big. The last number: which way the pieces fly
const HITS = [
  [-1.35, 2.0, 0.02], [0.95, 1.7, 0.1], [-0.55, 1.55, 0.24], [1.75, 2.3, 0.3], [-1.9, 2.5, 0.38], [0.6, 2.3, 0.46], [-1.0, 1.45, 0.52],
  [1.3, 1.5, 0.64], [-0.3, 2.7, 0.7], [-1.55, 1.65, 0.8], [1.95, 1.9, 0.86], [0.85, 1.45, 0.98], [-0.8, 2.1, 1.04], [1.5, 2.8, 1.1], [-2.2, 2.0, 1.16], [0.4, 1.6, 1.22],
];
// gold ones: the moment each is through the field, and the place on the armour it goes to (back()'s own list, on screen)
const GOLD = [[0.02, 468, 525], [0.16, 794, 509], [0.3, 546, 587], [0.44, 734, 583], [0.58, 422, 611], [0.68, 687, 486], [0.78, 598, 506], [0.88, 850, 580], [0.96, 507, 478], [1.04, 765, 626]];
const FALL = 0.2;
const VP = [640, -1100];
const toward = (x, y) => Math.atan2(VP[1] - y, VP[0] - x);

function black(P, x, y, ang, s) {
  const c = Math.cos(ang) * s, sn = Math.sin(ang) * s, at = (a) => a.map(([d, w, k]) => [x + c * d - sn * w, y + sn * d + c * w, k ?? 1]);
  const head = at([[0, 0], [96, -17], [196, -34], [318, -66], [262, -22], [330, -13], [1500, -5], [1500, 5], [330, 13], [262, 22], [318, 66], [196, 34], [96, 17]]);
  P.fill(head, { col: "#060209", ink: "#000000", inkW: 6 * s, wob: 0.3 });
  P.line(at([[318, -66], [196, -34], [96, -17], [4, 0]]), [2 * s, 9 * s, 7 * s, 2 * s], [1.5, 0.42, 0.2], { wob: 0 });
  P.line(at([[20, 2], [200, 4], [330, 2]]), [0, 8 * s, 0], "#4a1030", { wob: 0 });
  P.line(at([[330, 10], [700, 8], [1100, 6]]), [3 * s, 5 * s, 0], "#8a2436", { wob: 0 });
}

function shatter(P, x, y, ang, s, a, seed) {
  const k = 1 - smooth(0.45, 0.85, a);
  if (k <= 0) return;
  const c = Math.cos(ang), sn = Math.sin(ang);
  const piece = (d, shape, i) => {
    const side = hash(seed + i * 7) - 0.5, v = 260 + 460 * hash(seed + i), th = Math.PI * 1.5 + side * 3.6 + (i % 2 ? 0.5 : -0.5), out = v * s * outCubic(Math.min(1, a * 1.7));
    const X = x + c * d * s + Math.cos(th) * out, Y = y + sn * d * s + Math.sin(th) * out * 0.7 + 520 * s * a * a, r = ang + side * 16 * a, cr = Math.cos(r) * s * k, sr = Math.sin(r) * s * k;
    const q = shape.map(([u, w]) => [X + u * cr - w * sr, Y + u * sr + w * cr, 1]);
    P.fill(q, { col: "#0a030c", ink: "#000000", inkW: 4 * s, wob: 0.4 });
    P.line([q[0], q[1], q[2]], [0, 7 * s, 0], a < 0.16 ? [3, 1.9, 0.6] : [2.2, 0.7, 0.1], { wob: 0 });
  };
  piece(20, [[-70, 0], [20, -34], [52, 4], [8, 22]], 0);
  piece(150, [[-60, -20], [44, -52], [20, 0], [-30, 16]], 1);
  piece(170, [[-48, 30], [58, 46], [40, 4], [-10, -4]], 2);
  piece(330, [[-95, -9], [80, -13], [62, 12], [-70, 14]], 3);
  piece(540, [[-110, -10], [100, -7], [120, 8], [-90, 11]], 4);
}
const hexOn = (x, z, r, b, rot = 0) => Array.from({ length: 7 }, (_, i) => [...proj(x + r * Math.cos(rot + i * 1.0472), z + r * Math.sin(rot + i * 1.0472), b), 1]);
function flashStar(P, x, y, s, a, seed) {
  const f = Math.exp(-a * 15);
  if (f < 0.03) return;
  P.fill(oval(x, y, 95 * s * (0.4 + f)), { col: [1.6 * f + 0.3, 0.8 * f, 0.1], add: 1, soft: 50 * s, wob: 0 });
  for (let i = 0; i < 9; i++) {
    const th = hash(seed + i + 3) * 6.283, len = (120 + 300 * hash(seed + i + 9)) * s * (0.4 + 0.6 * outCubic(a * 9));
    P.line([[x, y], [x + Math.cos(th) * len * 0.45, y + Math.sin(th) * len * 0.3], [x + Math.cos(th) * len, y + Math.sin(th) * len * 0.66]], [13 * s * f, 8 * s * f, 0], [3, 2.2, 1.1], { wob: 0 });
  }
  P.fill(oval(x, y, 34 * s * f, 15 * s * f, 8), { col: [3, 3, 2.4], wob: 0 });
}

export function shot8(F, t) {
  if (!F.air.UL8_DOME) {
    const fix = (s) => s.replaceAll("HZ_", `${HZ}.`);
    F.shader("UL8_LEAN", fix(LEAN)); F.shader("UL8_SHORE", SKYLINE + fix(SHORE)); F.shader("UL8_DOME", DOME);
  }
  const lean = smooth(0.0, 1.35, t), heave = smooth(0.15, 1.4, t) ** 1.2;
  const bend = 0.16 + 0.34 * heave + 0.07 * HITS.reduce((v, [, , t0]) => v + (t > t0 ? Math.exp(-(t - t0) * 9) * 0.25 : 0), 0);
  for (const [, z, t0] of HITS) if (t >= t0 && t < t0 + 0.25) { const k = (9 / z) * Math.exp(-(t - t0) * 22); F.jolt = [F.jolt[0] + k * (hash(t0 * 50 + t * 24) - 0.5), F.jolt[1] + k * (hash(t0 * 90 + t * 24) * 2)]; }
  angel(F, t, { open: 1, cam: { x: mix(700, 748, lean), y: mix(345, 205, lean), zoom: mix(1.0, 1.42, lean) } });
  F.sky("UL8_LEAN", { t, tex: keep(F).tex, b: [0.55 * lean, -0.085 * lean, 46 * lean, 0] });
  const sky = keep(F);
  F.sky("UL8_SHORE", { t, tex: sky.tex, k: 0.45 + 0.55 * ramp(0.1, 1.2, t), blend: "over" });
  F.sky("UL8_DOME", { t, b: [bend, 0, 0, 0], k: 0.95, blend: "add" });

  const landed = GOLD.filter(([t0]) => t >= t0 + FALL).length;
  F.cels((P) => {
    for (let i = 0; i < 130; i++) {
      const x = 7 * hash(i + 2) - 3.5, z = 2.7 + 2.6 * hash(i + 41), t0 = -0.2 + 1.7 * hash(i + 77), a = t - t0, [px, py] = proj(x, z, bend), s = 1 / z;
      if (a < 0) { if (a > -0.3) P.line([[px, py + 900 * a * s - 120 * s], [px, py + 900 * a * s]], [0, 9 * s], "#06020a", { wob: 0 }); continue; }
      if (a < 0.2) {
        const r = (6 + 190 * a) * s, f = 1 - a / 0.2;
        P.line([[px - r, py], [px, py], [px + r, py]], [0, 7 * s * f + 0.5, 0], [2.8, 1.5, 0.3], { wob: 0 });
        P.line([[px, py - r * 0.7], [px, py], [px, py + r * 0.5]], [0, 5 * s * f + 0.5, 0], [2.8, 1.5, 0.3], { wob: 0 });
        for (let j = 0; j < 3; j++) { const th = -0.4 - 1.2 * j + hash(i + j), d = r * 1.3; P.line([[px + Math.cos(th) * d * 0.5, py + Math.sin(th) * d * 0.5], [px + Math.cos(th) * d, py + Math.sin(th) * d]], [6 * s * f, 0], "#06020a", { wob: 0 }); }
      }
    }
    HITS.forEach(([x, z, t0], i) => {
      const a = t - t0, [px, py] = proj(x, z, bend), s = 1.22 / z, ang = toward(px, py);
      if (a < 0) {
        if (a < -0.62) return;
        const d = -a * 960 * (0.6 + 0.4 * s), bx = px + Math.cos(ang) * d, by = py + Math.sin(ang) * d;
        P.line([[bx + Math.cos(ang) * 620 * s, by + Math.sin(ang) * 620 * s], [bx, by]], [0, 62 * s], [0.45, 0.06, 0.1], { a1: 0.6, soft: 10, wob: 0 });
        black(P, bx, by, ang, s);
        return;
      }
      if (a < 1 / 24) black(P, px, py, ang, s * 1.1);
      for (const [r, w, lag] of [[0.55, 8, 0]]) {
        const u = a - lag, f = 1 - smooth(0.06, 0.34, u);
        if (u > 0 && f > 0) P.line(hexOn(x, z, r * outCubic(Math.min(1, u * 3.2)) + 0.05, bend, i), [w * s * f + 0.4, w * s * f + 0.4], [2.6 * f + 0.4, 0.8 * f + 0.1, 0.03], { wob: 0 });
      }
      if (a < 0.3) P.fill(hexOn(x, z, 0.19, bend, i).slice(0, 6), { col: [1.8, 0.6, 0.04], add: 1, a1: 0.6 * (1 - a / 0.3), wob: 0 });
      flashStar(P, px, py, s * 1.05, a, i * 13);
      shatter(P, px, py, ang, s * 1.15, a, i * 31);
      burst(P, a, px, py, 12, 620 * s, [2.6, 1.2, 0.18], i + 40);
    });
    GOLD.forEach(([t0, gx, gy], i) => {
      const a = t - t0, sx = 640 + (gx - 640) * 1.45, sy = 150 + 50 * hash(i + 5);
      const at = (u) => (u < 0 ? [sx - (sx - 640) * u * 0.5, sy + u * 1900] : [mix(sx, gx, u / FALL), mix(sy, gy, 0.35 * (u / FALL) + 0.65 * (u / FALL) ** 2)]);
      if (a >= 0 && a < 0.45) {
        // the field parts for it: a hole of light, its two rims turning against each other, thinning as they open
        const r = 24 + 80 * outCubic(a * 3), f = 1 - smooth(0.15, 0.45, a);
        P.fill(oval(sx, sy, r * 1.3, r * 0.6), { col: [0.9 * f, 0.55 * f, 0.08 * f], add: 1, soft: r * 0.7, wob: 0 });
        for (const [m, w, d] of [[1, 3.6, 1], [1.35, 1.8, -1]]) for (let j = 0; j < 6; j++) {
          const th = j * 1.0472 + d * a * 2.4, q = [0, 0.32, 0.64].map((v) => [sx + r * m * Math.cos(th + v), sy + r * m * 0.42 * Math.sin(th + v)]);
          P.line(q, [0, w * f, 0], [3, 2.2, 0.7], { wob: 0 });
        }
      }
      if (a > -0.3 && a < FALL + 0.12) {
        const u = Math.min(a, FALL), tail = [at(u - 0.22), at(u - 0.11), at(u - 0.04), at(u)], fade = 1 - smooth(FALL, FALL + 0.12, a);
        P.line(tail, [0, 34 * fade, 62 * fade, 16 * fade], [1.2, 0.7, 0.03], { add: 1, soft: 30, wob: 0 });
        P.line(tail, [0, 13 * fade, 23 * fade, 9 * fade], [2.2, 1.3, 0.12], { wob: 0 });
        P.line(tail, [0, 4 * fade, 9 * fade, 4 * fade], [3, 3, 2.2], { wob: 0 });
        if (a < FALL) { const [hx, hy] = at(u); for (const [dx, dy] of [[56, 0], [0, 76]]) P.line([[hx - dx, hy - dy], [hx, hy], [hx + dx, hy + dy]], [0, 8, 0], [3, 2.7, 1.8], { wob: 0 }); }
      }
    });
    const lit = landed / 10, hot = HITS.reduce((v, [, , t0]) => v + (t >= t0 ? Math.exp(-(t - t0) * 10) : 0), 0);
    P.with((x, y) => [640 + (x - 640) * 0.78, 720 + (y - 780) * 0.78, 0.78], () => {
      back(P, { t, n: 6, gold: 10 * lit });
      const rim = (q, w, k) => { for (const m of [1, -1]) P.line(q.map(([x, y]) => [640 + (x - 640) * m, y]), [0, w, w, 0], [1.6 * k, (m < 0 ? 0.75 : 0.95) * k, 0.12 * k], { wob: 0 }); };
      const k = 0.4 + 0.5 * Math.min(1, hot) + 0.3 * lit;
      rim([[356, 300], [376, 196], [446, 232], [500, 340]], 9, k);
      rim([[262, 608], [300, 500], [430, 446], [552, 452]], 8, k);
      rim([[544, 300], [524, 270], [590, 226], [640, 214]], 6, k);
    });
    GOLD.forEach(([t0, gx, gy]) => {
      const a = t - t0 - FALL;
      if (a < 0 || a > 0.4) return;
      const f = Math.exp(-a * 9);
      P.fill(oval(gx, gy, 22 + 55 * f), { col: [1.4 * f, 0.85 * f, 0.1 * f], add: 1, soft: 50, wob: 0 });
      const r = 8 + 36 * outCubic(a * 3);
      P.line(Array.from({ length: 7 }, (_, k) => [gx + r * Math.cos(k * 1.0472), gy + r * 0.5 * Math.sin(k * 1.0472), 1]), [4 * f, 4 * f], [3, 2, 0.5], { wob: 0 });
    });
    const u = t - 0.62;
    if (u > 0 && u < 0.8) {
      const x = 1180 + 120 * u, y = -130 + 1000 * u, r = 2.2 + 2.6 * u, c = Math.cos(r), s = Math.sin(r);
      const q = [[-190, -10], [40, -84], [170, -20], [60, 8], [110, 70], [-30, 34]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c, 1]);
      P.fill(q, { col: "#06020a", ink: "#000000", inkW: 5, soft: 5, wob: 1 });
      P.line(q.slice(0, 3), [0, 9, 0], [1.8, 0.6, 0.1], { soft: 5, wob: 0 });
    }
  });
  return { ...LOOK, bloom: 0.6, vig: 0.44, zoomBlur: 0.012 * inCubic(lean) };
}
