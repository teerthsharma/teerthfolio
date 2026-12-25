// The host and the eleven standards, and the king as a black shape on the ridge. load(F) first. ridgeKing(F, t) 2.05-2.50;
// hostFar(F, t, where) is the far side of 3.05-4.50; standardsTurn(F, t) 10.55-11.60.
import * as S from "./armoury-king-set.js";
import { at } from "../space.js";
import { clamp, hash, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const INK = "#0b050a";
export const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
export const ring = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
export const embers = (F, t, k = 0.6) => F.sky("EMBERS", { t, a: "#ff3a1c", k, blend: "add" });

// thousands, in ranks that run to the horizon. uA: horizon y, ranks a second toward us, slope, surge.
// uB: sideways px a second, height of the nearest (px), of the farthest, how far the nearest stand below the horizon
const HOST = `
#define N 30
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, w = p - a; return length(w - e * clamp(dot(w, e) / dot(e, e), 0., 1.)); }
float helm(vec2 q, vec2 h) {
  float d = (length((q - vec2(0., .88)) * vec2(1., 1.12)) - .17);
  d = min(d, seg(q, vec2(-.21, .83), vec2(.21, .83)) - .03);
  if (h.x < .28) d = min(d, seg(q, vec2(0., 1.04), vec2(-.09, 1.3)) - .035);
  else if (h.x < .42) d = min(d, seg(vec2(abs(q.x), q.y), vec2(.14, .97), vec2(.29, 1.16)) - .028);
  else if (h.x < .7) d = min(d, max(abs(q.x) * 1.6 + q.y - 1.25, .9 - q.y));
  vec2 e = (q - vec2(0., .54)) / vec2(.4, .24); d = min(d, (length(e) - 1.) * .24);
  return min(d, max(abs(q.x) - .29 + (q.y - .3) * .1, q.y - .56));
}
float arm(vec2 q, vec2 h, float px, out float tip) {
  tip = 1e3;
  if (h.y > .62) return 1e3;
  float side = h.x > .5 ? 1. : -1.;
  vec2 a = vec2(.31 * side, .1), b = vec2(.31 * side + (fract(h.x * 17.) - .5) * .55, 1.55 + fract(h.y * 9.) * .8);
  vec2 u = normalize(b - a), w = q - b;
  tip = (abs(dot(w, vec2(u.y, -u.x))) * 2.8 + abs(dot(w, u)) - .15) * .34;
  return min(seg(q, a, b) - max(.022, .6 * px), tip);
}
void main() {
  vec2 p = sheet();
  float H = uA.x, sy = p.y - uA.z * (p.x - 640.), far = abs(uB.z), deep = uB.w;
  if (sy < H - 60.) discard;
  vec4 acc = vec4(0);
  float f = fract(uT * uA.y), base = floor(uT * uA.y);
  for (int j = 0; j < N; j++) {
    float i = float(N - 1 - j), u = (i + f) / float(N), id = i - base;
    float yb = H + deep * u * u * (.3 + .7 * u), m = mix(far, uB.y, u * u), w = .7 * m, px = 1. / m;
    if (j % 3 == 1 && acc.a < .97) {                                        // dust rolling between the ranks
      float n = fbm(vec2((p.x + uT * (26. + 80. * uA.y) * (mod(id, 2.) < 1. ? 1. : -.4)) / (90. + m * 3.) + id * 3.7, sy / (26. + m * .8)));
      float a = smoothstep(.46, .82, n) * exp(-abs(sy - yb + .35 * m) / (m * .55 + 5.)) * uK * (.85 - .35 * u);
      acc += (1. - acc.a) * a * vec4(mix(vec3(.36, .055, .035), vec3(.78, .25, .07), smoothstep(.6, .85, n)), 1.);
    }
    if (j % 6 == 4 && acc.a < .97 && sy < yb) {                             // billows standing up off the march
      float n = fbm(vec2(p.x * .011 - uT * (.35 + uA.y) + id * 5.3, sy * .016 + uT * .55));
      float a = smoothstep(.5, .78, n) * smoothstep(46. + m * 6., 0., yb - sy) * uK * .75;
      acc += (1. - acc.a) * a * vec4(mix(vec3(.3, .04, .034), vec3(.86, .3, .08), smoothstep(.62, .82, n)), 1.);
    }
    if (sy < yb - 3.1 * m || acc.a > .985) continue;
    float drift = uT * uB.x * (.25 + .75 * u) * (mod(id, 3.) < 2. ? 1. : .6) + id * 17.3;
    float cell = floor((p.x + drift) / w);
    for (int c = -1; c < 2; c++) {
      float k = cell + float(c);
      vec2 h = hash2(vec2(k, id * 13.7 + 5.));
      float cx = (k + .5 + (h.x - .5) * .55) * w - drift;
      float bob = abs(sin(uT * 9. * uA.w + h.x * 6.283)) * .1 * m * min(uA.w, 1.) + sin(k * .23 - uT * 3.1 + id) * .07 * m;
      float cy = yb + (h.y - .5) * .28 * m - bob, s = m * (.82 + .34 * h.y);
      vec2 q = vec2(p.x - cx, cy - sy) / s, lift = vec2(0., (1.1 + .025 * m) / s);
      q.x -= (q.y - .5) * .16 * uA.w * (h.x - .2);
      float tip, t2, d = min(helm(q, h), arm(q, h, 1. / s, tip));
      float a = clamp(.5 - d * s, 0., 1.);
      if (a <= 0.) continue;
      float shade = smoothstep(.36, .64, fbm(vec2((cx + uT * 46.) * .0042, yb * .021)));
      float company = (.6 + .8 * noise(vec2(k * .09 + id * 3., id * .7))) * mix(.45, 1.6, shade);
      vec3 col = mix(vec3(.29, .036, .034), vec3(.026, .005, .013), smoothstep(0., .62, u)) * company;
      float open = step(0., min(helm(q + lift, h), arm(q + lift, h, 1. / s, t2)));
      col = mix(col, mix(vec3(.66, .14, .05), vec3(1.05, .5, .11), u) * company, open * (.9 - .25 * u));
      col += vec3(.16, .05, .09) * step(0., helm(q - lift * 1.4 + vec2(1.6 / s, 0.), h)) * (1. - open) * smoothstep(.3, .8, u);
      float g = hash(vec2(k * 3.1 + floor(uT * 7. + h.y * 5.), id));
      if (g > .93) col += vec3(1.6, 1.05, .6) * smoothstep(max(.05, 2. / s), 0., tip < .03 ? tip : length(q - vec2(-.07, .99)));
      acc += (1. - acc.a) * a * vec4(col, 1.);
    }
  }
  if (sy > H && uB.z > 0.) {
    float d = (sy - H) / deep;
    vec3 land = mix(vec3(.25, .03, .032), vec3(.028, .005, .011), smoothstep(0., .55, d));
    land *= mix(.6, 1.8, smoothstep(.36, .64, fbm(vec2((p.x + uT * 46.) * .0042, sy * .021))));
    land *= .7 + .6 * fbm(vec2((p.x - 640.) / (sy - H + 30.) * 5., 90. / (sy - H + 12.) - uT * uA.y));
    acc += (1. - acc.a) * vec4(land, 1.);
  }
  if (uB.z > 0.) acc += (1. - acc.a) * exp(-abs(sy - H + 3.) / 7.) * .5 * vec4(.95, .3, .08, 1.);
  o = acc;
}`;

export function load(F) {
  S.load(F);
  F.shader("AKHOST", HOST);
}
export function host(F, t, { horizon = 360, approach = 0, slope = 0, surge = 0.35, drift = 9, near = 62, far = 3.2, deep = 420, dust = 0.8, cam = {} } = {}) {
  F.sky("AKHOST", { t, a: [horizon, approach, slope], aa: surge, b: [drift, near, far, deep], k: dust, blend: "over", ...cam });
}
export function sky(F, t, { horizon = 360, fire = [0, 0.09, 1] } = {}) {
  const view = { eye: [0, 6, 0], to: [0, 6 + ((horizon - 360) / 360) * Math.tan((20 * Math.PI) / 180) * 40, 40], fov: 40 };
  S.sky(F, view, { t, fire });
  return at(view, [0, 6, 1e5]).y;
}

// ---- the standards: a forged cross-head on an iron pole, heavy torn cloth, a blade woven on each face -------------------------
export const RIGHT = 3;
const RED = { base: "#c21a34", core: "#5c0616", lit: "#d8243c", deep: "#2e020a", thread: "#f6dcc0", low: "#a8705c" };
const GREEN = { base: "#1ba866", core: "#064a30", lit: "#2bdc8a", deep: "#02231a", thread: "#effff2", low: "#82bc98" };
// the turn, in radians against seconds from its snap: the wind-up, through, past and back
const KEYS = [[-0.17, 0], [-0.083, -0.34], [0, 1.25], [0.083, 3.62], [0.167, 2.9], [0.25, 3.2], [0.333, Math.PI]];
const turned = (a) => {
  if (a <= KEYS[0][0]) return 0;
  for (let i = 1; i < KEYS.length; i++) if (a <= KEYS[i][0]) return mix(KEYS[i - 1][1], KEYS[i][1], (a - KEYS[i - 1][0]) / (KEYS[i][0] - KEYS[i - 1][0]));
  return Math.PI;
};
const TAILS = [[1, 1.02], [0.7, 0.9], [0.52, 1.06], [0.24, 0.93], [0.04, 0.99], [-0.2, 0.86], [-0.44, 1.08], [-0.68, 0.94], [-1, 1.04]];
// the woven blade, point down, in cloth units: u half widths, v lengths
const BLADE = [[0, 0.96], [0.3, 0.77], [0.23, 0.35], [0.82, 0.37], [0.92, 0.285], [0.14, 0.275], [0.12, 0.15], [0.3, 0.1], [0.2, 0.025], [-0.2, 0.025], [-0.3, 0.1], [-0.12, 0.15], [-0.14, 0.275], [-0.92, 0.285], [-0.82, 0.37], [-0.23, 0.35], [-0.3, 0.77]];

// x, y of the crossbar, s the size; flip: when its snap comes (null: it is already right), wind 1 .. 0
export function standard(P, x, top, s, { t = 0, flip = null, seed = 0, wind = 1, foot = 760, haze = 0 } = {}) {
  const T = twos(t), W = 58 * s, L = 250 * s;
  const age = (v) => (flip === null ? 1 : T - flip - 0.11 * v);
  const theta = (v) => (flip === null ? Math.PI : turned(age(v)));
  const hz = (c) => { const n = parseInt(c.slice(1), 16); return [16, 8, 0].map((b, i) => mix(((n >> b) & 255) / 255, [0.4, 0.07, 0.05][i], haze)); };
  const wave = (v) => wind * s * (15 * v * Math.sin(v * 5 - T * 8 + seed * 1.9) + 16 * v * v * (Math.sin(T * 4.3 + seed) - 0.5));
  const q = (u, v, k = 0) => {
    const a = theta(v), c = Math.cos(a), w = Math.sign(c || 1) * Math.max(0.1, Math.abs(c)), kick = flip === null ? 0 : Math.sin(clamp(a, 0, Math.PI));
    return [x + wave(v) + u * W * Math.abs(w) * (1 + 0.05 * Math.sin(v * 4 + seed)) + kick * 16 * s * v, top + v * L + u * Math.sin(a) * 20 * s + wind * 4 * s * v * Math.sin(T * 6 + u * 3 + seed), k];
  };
  const pole = hz(INK), bar = (a, b, w, col) => { P.line([a, b], [w * s + 7 * s, w * s * 0.8 + 6 * s], pole); P.line([a, b], [w * s, w * s * 0.8], hz(col)); };
  P.line([[x, foot], [x, top - 34 * s]], [17 * s, 14 * s], pole);
  P.line([[x, foot], [x, top - 34 * s]], [9 * s, 7 * s], hz("#3b2c3e"));
  P.line([[x - 2.6 * s, foot], [x - 2 * s, top - 30 * s]], [2.2 * s, 1.8 * s], hz("#8a7488"));
  P.line([[x + 3.4 * s, foot], [x + 2.6 * s, top - 30 * s]], [2.4 * s, 2 * s], hz("#ff7a22"));
  // the whole cloth, cut where the turn has reached
  const vs = Array.from({ length: 13 }, (_, i) => i / 12);
  let cut = vs.findIndex((v) => Math.cos(theta(v)) >= 0);
  cut = cut < 0 ? vs.length - 1 : cut;
  const piece = (a, b, green) => {
    if (b - a < 1e-3) return;
    const C = green ? GREEN : RED, rows = vs.filter((v) => v > a && v < b), end = b >= 1 - 1e-6;
    const tails = TAILS.map(([u, v], i) => [u + 0.07 * (hash(seed * 9 + i) - 0.5), v + 0.16 * (hash(seed * 13 + i * 3) - 0.6)]);
    const bottom = end ? tails.map(([u, v]) => q(u, v, 1)) : [q(1, b, 1), q(0, b), q(-1, b, 1)];
    const outline = [q(-1, a, 1), q(0, a + 0.012), q(1, a, 1), ...rows.map((v) => q(1 + 0.04 * Math.sin(v * 9 + seed), v)), ...bottom, ...rows.reverse().map((v) => q(-1 - 0.04 * Math.sin(v * 7 + seed), v))];
    P.fill(outline, { col: hz(C.base), col2: hz(C.core), grad: [x - W, top + L * 0.25, x + W * 0.8, top + L * 1.05], hard: 0.55, jag: 26 * s, ink: pole, inkW: 6 * s, inkV: 1.2, tex: 0.9, wob: 1.2 });
    const on = { clip: outline, wob: 0.8, tex: 0.7 };
    // one hard key from the upper left: the far third in shadow, then folds that open toward the foot, a lit crest beside each
    P.fill([q(0.34, a), q(1.3, a), q(1.3, 1.2), q(-0.05, 1.2), q(0.16, 0.7), q(0.5, 0.4)], { ...on, col: hz(C.core), a1: 0.62 });
    for (let j = 0; j < 3; j++) {
      const u = -0.62 + 0.6 * j + 0.22 * (hash(seed * 5 + j) - 0.5), from = a + 0.02 + 0.3 * hash(seed + j * 7), lean = 0.25 * (hash(seed * 3 + j) - 0.5);
      P.fill([q(u, from, 1), q(u + 0.13 + lean * 0.5, mix(from, 1, 0.55)), q(u + 0.3 + lean, 1.2, 1), q(u - 0.04 + lean, 1.2, 1), q(u - 0.03 + lean * 0.4, mix(from, 1, 0.6))], { ...on, col: hz(C.deep), a1: 0.82 });
      P.fill([q(u - 0.04, from + 0.05, 1), q(u - 0.07 + lean * 0.4, mix(from, 1, 0.6)), q(u - 0.1 + lean, 1.2, 1), q(u - 0.28 + lean, 1.2, 1), q(u - 0.15, mix(from, 1, 0.5))], { ...on, col: hz(C.lit), a1: 0.8 });
    }
    P.fill([q(-1.2, a), q(1.2, a), q(1.2, a + 0.075), q(0.2, a + 0.05), q(-1.2, a + 0.09)], { ...on, col: hz(C.deep), a1: 0.8 });
    for (const u of [-0.85, 0.85]) P.line([q(u, a + 0.03), q(u, mix(a, b, 0.5)), q(u, Math.min(b, 0.9))], [2.2 * s, 2.6 * s, 1 * s], hz(C.low), on);
    const sword = BLADE.map(([u, v]) => q(u, green ? 0.95 - v : v, 1));
    P.line([...sword, sword[0]].map(([X, Y]) => [X + 6 * s, Y + 7 * s, 1]), [9 * s, 9 * s], hz(C.deep), { ...on, a1: 0.8 });
    P.fill(sword, { col: hz(C.thread), ink: pole, inkW: 4.2 * s, clip: outline, wob: 0.6, tex: 0.7 });
    const vv = (v) => (green ? 0.95 - v : v);
    P.fill([q(0, vv(0.36), 1), q(0.17, vv(0.36), 1), q(0.2, vv(0.7), 1), q(0, vv(0.82), 1)], { ...on, col: hz(C.low) });
    P.line([q(0, vv(0.38)), q(0, vv(0.68))], [2.2 * s, 1.4 * s], pole, on);
    for (let v = 0.12; v < 0.3; v += 0.035) P.line([q(-0.1, vv(v)), q(0.1, vv(v + 0.022))], [2 * s, 2 * s], pole, on);
    // hair-thin hatching in the shade, frayed threads off the foot, a burn hole here and there
    for (let i = 0; i < 16; i++) {
      const u = 0.45 + 0.5 * hash(seed * 7 + i), v = 0.1 + 0.8 * hash(seed * 3 + i * 5);
      P.line([q(u, v), q(u - 0.2, v + 0.055)], [0, 1.5 * s, 0], pole, { ...on, a1: 0.8 });
    }
    for (const [u, v] of [[-0.92, 0.3 + 0.4 * hash(seed + 2)], [0.9, 0.5 + 0.3 * hash(seed + 5)]]) P.fill([q(u - 0.14, v - 0.03, 1), q(u + 0.04, v - 0.008), q(u + 0.14, v + 0.035, 1), q(u - 0.02, v + 0.022)], { col: "#100308", ink: hz(C.low), inkW: 1.2 * s, clip: outline });
    if (end) tails.forEach(([u, v], i) => { if (i % 2 === 0) for (const d of [-0.05, 0.06]) P.line([q(u + d, v - 0.05), q(u + d * 1.5, v + 0.045 + 0.04 * hash(seed + i))], [1.6 * s, 0], hz(C.base)); });
    for (const d of [-1, 1]) P.line([q(d, a + 0.02), q(d * 1.04, mix(a, b, 0.5)), q(d, b - 0.01)], [1, (d > 0 ? 7 : 5) * s, 1], hz(d > 0 ? "#ffd070" : "#ff8a40"));
  };
  const faceGreen = (v) => Math.cos(theta(v)) < 0;
  if (cut === 0 || cut === vs.length - 1) piece(0, 1, faceGreen(0.5));
  else { piece(0, vs[cut], faceGreen(0)); piece(vs[cut], 1, faceGreen(1)); }
  // the cross-head, which turns with the top of the cloth
  const a0 = theta(0), c0 = Math.max(0.16, Math.abs(Math.cos(a0))), dy = Math.sin(a0) * 22 * s, ex = W * 1.14 * c0;
  bar([x - ex, top - dy + 2 * s], [x + ex, top + dy + 2 * s], 9, "#584458");
  P.line([[x - ex, top - dy - 1 * s], [x + ex, top + dy - 1 * s]], [2 * s, 2 * s], hz("#d89060"));
  for (const d of [-1, 1]) {
    const bx = x + d * (ex + 4 * s), by = top + d * dy + 2 * s;
    P.fill(sharp([[bx, by - 13 * s], [bx + d * 12 * s, by], [bx, by + 13 * s], [bx - d * 6 * s, by]]), { col: hz("#6a5670"), ink: pole, inkW: 3 * s, rim: hz("#ff8a2a"), rimW: 3 * s, wob: 0.2 });
    P.line([[bx - d * 8 * s, by + 8 * s], [bx - d * 6 * s + Math.sin(T * 7 + seed) * 4 * s * wind, by + 36 * s]], [3 * s, 0], hz("#7a1420"));
  }
  const tx = x, ty = top - 34 * s;
  P.fill(sharp([[tx, ty - 54 * s], [tx + 11 * s, ty - 26 * s], [tx + 4 * s, ty - 8 * s], [tx + 24 * s, ty - 22 * s], [tx + 17 * s, ty - 2 * s], [tx + 5 * s, ty + 8 * s], [tx - 5 * s, ty + 8 * s], [tx - 17 * s, ty - 2 * s], [tx - 24 * s, ty - 22 * s], [tx - 4 * s, ty - 8 * s], [tx - 11 * s, ty - 26 * s]]), { col: hz("#584868"), ink: pole, inkW: 3.6 * s, rim: hz("#ff9a3a"), rimW: 4 * s, rimDir: [0.8, -0.6], wob: 0.2 });
  P.fill(sharp([[tx, ty - 50 * s], [tx - 9 * s, ty - 26 * s], [tx - 2 * s, ty - 10 * s], [tx, ty - 12 * s]]), { col: hz("#a896b4"), wob: 0.2 });
  P.fill(ring(x, top + 2 * s, 9 * s, 9 * s, 8), { col: hz("#8a6a50"), ink: pole, inkW: 3 * s });
}

// a weight of black smoke behind the row, so that cloth and iron stand off the fire
export const veil = (P, y, ry, a) => P.fill(ring(640, y, 820, ry, 20), { col: "#12030a", a1: a, soft: ry * 0.6, wob: 14 });
// near the lens: points and broken shafts of the front rank, black with a burning edge
export function nearIron(P, t, list) {
  const n = Math.floor(t * 8 + 1e-6);
  list.forEach(([x, y, lean, s, broken], i) => {
    const b = [0, -7, 3, -3][(n + i * 3) % 4], tx = x + lean * 260 * s, ty = y - 260 * s + b;
    const o = { col: "#0a0207", ink: "#050103", inkW: 4, rim: "#ff6a1c", rimW: 5 * s, rimDir: [lean > 0 ? -0.8 : 0.8, -0.6], wob: 0.6 };
    P.line([[x - lean * 120, y + 180], [tx, ty]], [34 * s, 24 * s], "#08020a");
    P.line([[x - lean * 120 - 9 * s, y + 180], [tx - 8 * s, ty]], [4 * s, 3 * s], "#c8461a");
    const u = [lean * 260, -260].map((v) => v / Math.hypot(lean * 260, 260)), q = (a, c) => [tx + u[0] * a * s - u[1] * c * s, ty + u[1] * a * s + u[0] * c * s, 1];
    if (broken) {
      P.fill([q(-24, -17), q(24, -16), q(96, -10), q(30, -3), q(38, 8), q(12, 11), q(20, 17), q(-24, 17)], o);
      P.fill([q(-8, -11), q(88, -10), q(22, -5)], { col: "#7a3420", wob: 0.2 });
      P.line([q(-30, 4), q(14, 6)], [3 * s, 0.6], "#8a3414");
      P.fill([q(-46, -19), q(-22, -20), q(-22, 20), q(-46, 19)], { ...o, col: "#241018" });
      const w = 14 * Math.sin(t * 6 + i);
      P.fill([q(-40, 10), [tx - 70 * s + w, ty + 74 * s, 1], [tx - 40 * s + w, ty + 60 * s, 1], [tx - 48 * s + w, ty + 112 * s, 1], [tx - 8 * s, ty + 50 * s], q(-22, 12)], { ...o, col: "#2a060c", rim: "#d83a18" });
    }
    else {
      P.fill([q(-30, -16), q(0, -20), q(0, -48), q(22, -22), q(60, -38), q(190, 0), q(60, 38), q(22, 22), q(0, 48), q(0, 20), q(-30, 16)], o);
      P.fill([q(30, -2), q(62, -28), q(180, -1), q(62, -4)], { col: "#4a2438", wob: 0.2 });
      P.line([q(34, 0), q(176, 0)], [4 * s, 1], "#ff8a34");
    }
  });
}

const quake = (t, times) => times.reduce((v, q) => v + (t >= q ? Math.exp(-(t - q) / 0.08) * 8 * (Math.floor((t - q) * 24) % 2 ? -1 : 1) : 0), 0);

// the far side of the over-shoulder shot, 3.05-4.50: all eleven in one row clear of his head, on uneven poles, pushed in on
export function hostFar(F, t, { x0 = 548, x1 = 1186, horizon = 392 } = {}) {
  const u = ramp(3.05, 4.5, t), jolt = quake(t, [3.3, 3.62, 4.05]), z = mix(1, 1.09, u), T = twos(t);
  const h = sky(F, t, { horizon, fire: [0.1, 0.1, 1.05] }) + jolt;
  host(F, T, { horizon: h, drift: 16, surge: 0.6, approach: 0.55, near: 44, deep: 330 });
  const cam = { x: 640 + (900 - 640) * (1 - 1 / z), y: 360 + (300 - 360) * (1 - 1 / z) - jolt, zoom: z };
  F.cels((P) => veil(P, h - 150, 170, 0.5), cam);
  const gap = (x1 - x0) / 10;
  for (const i of [5, 4, 6, 3, 7, 2, 8, 1, 9, 0, 10]) {
    const s = 0.55 + 0.05 * hash(i + 21), top = h - 196 + 34 * (hash(i + 3) - 0.5), lean = 0.11 * (hash(i * 5 + 1) - 0.5);
    F.cels((P) => P.with((a, b) => [a + (h - b) * lean, b], () => standard(P, x0 + i * gap, top, s, { t, seed: i, wind: 2.2, flip: i === RIGHT ? null : 99, foot: h + 74 + 30 * hash(i) })), cam);
  }
  F.sky("MIST", { t: t * 2, a: "#5a0e10", aa: 0.7, b: [0, 0, h + 150, 2], blend: "over" });
  host(F, T + 40, { horizon: h + 126, drift: -13, surge: 0.6, approach: 0.55, near: 82, far: -12, deep: 250, dust: 0.45 });
  embers(F, T, 0.55);
  return { bloom: 0.75, vig: 0.45 };
}

// ---- 10.55-11.60: the eleven, one frontal row, all in from the first drawing; ten go over left to right -----------------------
export const FLIPS = [10.583, 10.625, 10.667, 10.708, 10.75, 10.792, 10.833, 10.875, 10.917, 10.958];
export const greens = (t) => 1 + FLIPS.filter((f) => twos(t) >= f - 1e-3).length;
export function standardsTurn(F, t) {
  const u = ramp(10.55, 11.6, t), z = mix(1, 1.04, smooth(0, 1, u)), wind = 1.15 - 0.95 * smooth(11.15, 11.55, t);
  const cam = { x: 640, y: 360 - 6 * u, zoom: z };
  const h = sky(F, t, { horizon: 452, fire: [0, 0.1, 1.15] });
  host(F, twos(t), { horizon: h, drift: 8, surge: 0.3 * wind, near: 34, deep: 260 });
  F.cels((P) => veil(P, 225, 260, 0.56), cam);
  let k = 0;
  for (let i = 0; i < 11; i++) {
    const d = (i - 5) / 5, s = 0.8 + 0.05 * d * d + 0.04 * hash(i + 21), flip = i === RIGHT ? null : FLIPS[k++], x = 98 + i * 108.4, y = 166 - 22 * d * d + 30 * (hash(i + 3) - 0.5), lean = 0.07 * (hash(i * 5 + 1) - 0.5);
    F.cels((P) => P.with((a, b) => [a + (640 - b) * lean, b], () => standard(P, x, y, s, { t, flip, seed: i, wind, foot: 660 })), cam);
  }
  F.sky("MIST", { t: t * 3, a: "#8a2014", aa: 0.85, b: [0, 0, 568, 2.4], blend: "over" });
  host(F, twos(t) + 60, { horizon: 548, drift: -8, surge: 0.3 * wind, near: 92, far: -15, deep: 225, dust: 0.4 });
  F.cels((P) => nearIron(P, t, [[36, 838, 0.24, 1.0, true], [186, 866, -0.08, 0.72], [1112, 872, -0.26, 0.66, true], [1256, 806, -0.06, 0.9]]), cam);
  embers(F, twos(t) * (0.4 + 0.6 * wind), 0.55);
  return { bloom: 0.8, vig: 0.5 };
}

// ---- 2.05-2.50: a black shape on the ridge, small under the whole burning sky -------------------------------------------------
const RIM = "#ff7a22";
function shape(P, x, y, s, n) {
  const at = (q) => q.map(([u, v, c]) => [x + u * s, y + v * s, c]);
  const o = { col: "#0b0308", ink: "#050104", inkW: 1.8, rim: RIM, rimW: 3.6, rimDir: [-0.45, -0.89], wob: 0.4 };
  const part = (q, more = {}) => P.fill(at(q), { ...o, ...more });
  const w = [0, 18, -12][n % 3], v = [11, -8, 0][n % 3];
  const cloak = [[-52, -268], [0, -278], [58, -266], [128, -262 + v], [226, -288 + w], [346, -272 - w, 1], [268, -238], [392, -208 + v, 1], [284, -196], [340, -136 - w, 1], [236, -158], [262, -80 + v, 1], [176, -124], [156, -44 - v, 1], [106, -100], [62, -18, 1], [22, -74], [-22, -40, 1], [-48, -150], [-70, -224]];
  part(cloak, { col: "#2a050d", col2: "#0b0208", grad: [x + 260 * s, y - 260 * s, x, y - 60 * s], rim: "#f0481c", rimW: 6, rimDir: [0.2, -0.98] });
  for (const f of [[[34, -250], [160, -230 + v], [300, -254 - w]], [[24, -218], [140, -172], [300, -200 + v]], [[4, -190], [80, -120], [156, -66 - w]], [[-6, -160], [26, -96], [52, -44]]]) P.line(at(f), [0, 9 * s, 0], "#5c0c16", { wob: 0.6 });
  // the far leg straight, the near one up on the rock
  part([[6, -166], [42, -170], [52, -108], [46, -88], [54, -30], [50, -10], [78, 0, 1], [26, 4, 1], [26, -26], [20, -82], [12, -100]]);
  part([[-42, -168], [-4, -166], [-30, -108], [-46, -90], [-48, -48], [-44, -30], [-28, -26, 1], [-90, -22, 1], [-78, -44], [-76, -92], [-72, -112]]);
  part(sharp([[-76, -108], [-54, -122], [-40, -100], [-58, -88]]));
  part(sharp([[20, -108], [40, -122], [58, -106], [40, -90]]));
  part(sharp([[-40, -184], [42, -188], [54, -128], [28, -140], [14, -96], [-2, -134], [-26, -104], [-28, -142], [-56, -130]]));
  part(sharp([[-30, -178], [-54, -238], [-34, -266], [34, -268], [58, -238], [34, -178]]));
  P.line(at([[-30, -180], [2, -184], [34, -182]]), [4 * s, 5 * s, 4 * s], "#8a3414");
  // one fist on the pommel of the planted sword, the other arm hanging, clenched
  part([[-70, -236], [-104, -218], [-118, -184], [-138, -168], [-126, -152], [-96, -168], [-82, -194], [-54, -214]]);
  part([[66, -238], [96, -212], [100, -170], [112, -128], [110, -108], [90, -104], [78, -124], [74, -164], [50, -214]]);
  P.line(at([[-136, -148], [-150, 10]]), [13 * s, 4 * s], "#0b0308");
  P.line(at([[-140, -138], [-151, 2]]), [3 * s, 0.8], "#ffc078");
  P.line(at([[-158, -150], [-112, -144]]), [8 * s, 8 * s], "#0b0308");
  P.line(at([[-135, -150], [-131, -186]]), [8 * s, 8 * s], "#0b0308");
  part(ring(-130, -189, 7, 7, 8), {});
  part(ring(-133, -160, 14, 13, 10), {});
  for (const d of [-1, 1]) {
    part([[d * 22, -244, 1], [d * 38, -284], [d * 76, -286], [d * 112, -256], [d * 120, -218, 1], [d * 74, -230]]);
    part([[d * 64, -232, 1], [d * 116, -220, 1], [d * 112, -198], [d * 70, -212]]);
    part(sharp([[d * 70, -282], [d * 116, -318], [d * 98, -266]]));
    P.line(at([[d * 36, -256], [d * 76, -260], [d * 114, -232]]), [2, 2.8, 1], "#b84418");
  }
  // ruff, mane, head, crown
  part(sharp([[-50, -258], [-66, -290], [-40, -282], [-48, -312], [-22, -288], [24, -290], [52, -318], [44, -286], [70, -292], [52, -258], [0, -240]]));
  part(sharp([[-28, -318], [-12, -356], [24, -358], [64, -378 + v], [66, -348], [130, -368 + w, 1], [100, -338], [188, -340 - w], [120, -316], [178, -288 + v], [106, -296], [132, -262 + w], [68, -286], [40, -272], [-6, -270], [-32, -292]]));
  for (const f of [[[24, -340], [76, -350 + v], [134, -334 - w]], [[30, -316], [80, -306], [140, -298 + v]]]) P.line(at(f), [0, 5 * s, 0], "#6a2c30");
  part([[-36, -308], [-30, -336], [0, -346], [28, -336], [34, -306], [22, -280], [10, -268], [-14, -268], [-28, -284]]);
  part(sharp([[-37, -332], [-46, -382], [-24, -348], [-12, -398], [2, -350], [20, -388], [24, -344], [46, -370], [36, -326], [0, -336]]), { rimW: 3 });
  P.line(at([[-35, -330], [0, -338], [35, -328]]), [2 * s, 3 * s, 2 * s], "#d8661c");
  for (const d of [-1, 1]) P.fill(at(sharp([[d * 5 - 3, -306], [d * 23 - 3, -314], [d * 18 - 3, -304]])), { col: [2.6, 1.15, 0.16], wob: 0 });
  P.line(at([[-14, -282], [-3, -286], [9, -281]]), [2 * s, 2 * s], "#9a3a18");
}
export function ridgeKing(F, t) {
  const u = ramp(2.05, 2.5, t), n = Math.floor(t * 12 + 1e-6), z = mix(1, 1.06, u);
  const h = sky(F, t * 3, { horizon: 600, fire: [0.05, 0.12, 1.15] });
  host(F, twos(t), { horizon: h, near: 16, far: 2, deep: 90, drift: 5, dust: 0.6 });
  const cam = { x: 640, y: 360 + 8 * u, zoom: z };
  F.sky("MIST", { t: t * 4 + 9, a: "#3a060c", aa: 0.8, b: [0, 0, 650, 1.6], blend: "over" });
  F.cels((P) => {
    const top = [[-80, 716], [130, 690], [260, 702], [392, 652], [470, 612], [522, 604], [556, 574], [600, 582], [640, 596], [702, 594], [736, 606], [766, 646], [842, 668], [900, 712], [1040, 690], [1180, 712], [1360, 694]];
    P.fill(sharp([...top, [1360, 800], [-80, 800]]), { col: "#14050b", col2: "#050103", grad: [640, 580, 640, 720], ink: "#050103", inkW: 3.4, rim: "#e0581c", rimW: 4.5, rimDir: [0, -1], tex: 0.7, wob: 2.4 });
    for (const [a, b, c, d] of [[470, 612, 430, 720], [556, 574, 540, 700], [640, 596, 668, 720], [736, 606, 716, 690], [766, 646, 812, 730], [392, 652, 330, 730], [900, 712, 930, 760], [702, 594, 690, 650]]) {
      P.fill(sharp([[a, b + 4], [(a + c) / 2 + 30, (b + d) / 2], [c, d], [(a + c) / 2 - 4, (b + d) / 2 + 6]]), { col: "#2e0c10", a1: 0.9 });
      P.line([[a, b + 3], [(a + c) / 2 + 2, (b + d) / 2 - 8], [c - 12, d]], [3.6, 2, 0], "#8a2a14");
    }
  }, cam);
  F.cels((P) => shape(P, 618, 594, 0.74, Math.floor(n / 2)), cam);
  const lens = { x: 640, y: 360 + 26 * u, zoom: mix(1, 1.12, u) };
  F.cels((P) => nearIron(P, t, [[96, 726, 0.42, 1.5, true], [1188, 706, -0.24, 1.7, true], [1262, 640, 0.02, 0.8]]), lens);
  embers(F, twos(t) * 2, 0.8);
  return { bloom: 0.85, vig: 0.5 };
}
