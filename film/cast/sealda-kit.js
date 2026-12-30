// What the shots of pr-warp-2421 share: the cut list, the black hall and its four-coloured floor, warp stars, blades, thrown hall.
// Film times are seconds; a shot<N>(F, t) gets t from its own start and returns its look.
import { glsl } from "../gl.js";
import { oval } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";

export const DUR = 18.4, HOME = 17.7;
export const CUT = [0, 2.0, 4.0, 5.2, 7.2, 8.1, 9.0, 10.5, 11.3, 12.1, 13.1, 15.1, 16.1]; // start of shot n is CUT[n - 1]
export const PUP = [642, 590]; // where the pup sits in the plates
export const HIT = 12.55; // the green line: the biggest hit
export const GREEN = [0.45, 2.1, 0.7], RED = [2.2, 0.12, 0.08];
export const LOOK = { bloom: 0.5, knee: 0.95, vig: 0.45, grain: 0.028, fringe: 0.003, bars: 0.085 };
export { hash, oval };
// sheet point (px, py) of a drawing put at (x, y), s times as large
export const place = (x, y, s = 1, px = 640, py = 360) => (a, b) => [x + (a - px) * s, y + (b - py) * s, s];
export const spun = (x, y, s, ang, px = 602, py = 422) => { const c = Math.cos(ang) * s, n = Math.sin(ang) * s; return (a, b) => [x + (a - px) * c - (b - py) * n, y + (a - px) * n + (b - py) * c, s]; };

const STREAKS = glsl`
float streaks(vec2 c, float s, float time) {
  float a = atan(c.y, c.x) / 6.2832 + .5, r = length(c) / 760., v = 0.;
  for (int i = 0; i < 3; i++) {
    float N = 90. + float(i) * 70., cell = floor(a * N), h = hash(vec2(cell, float(i) * 13. + 1.));
    float u = fract(h * 7.3 + time * (.03 + .9 * s) * (1. + h)), L = .005 + s * .75 * u;
    float d = abs(fract(a * N) - .5) * 6.2832 / N * r * 760., w = (1.2 + float(i) * .7) * (1. + s * u * 1.6);
    v += step(.5, h) * smoothstep(w, 0., d) * smoothstep(u - L - .004, u - L * .4, r) * smoothstep(u + .005, u, r) * (.4 + 1.8 * u);
  }
  return v;
}`;

// uA: enemy side 0..1, floor horizon, window radius, warp stretch. uB: window centre, hall broken 0..1, seen from above. uK: film time
const HALL = STREAKS + glsl`
float stars(vec2 p, float s, float k) { vec2 i = floor(p / s), f = fract(p / s) - .5; float h = hash(i + k); vec2 j = vec2(hash(i + k + 3.), hash(i + k + 7.)) - .5; return step(.86, h) * smoothstep(.11 * (h - .7) * 3., 0., length(f - j * .7)); }
// where the blows land on the floor: x, z, when, how far the colour may run
const vec4 SEED[6] = vec4[6](vec4(-1.7, 4.2, 8.5, 2.2), vec4(1.4, 5.6, 9.05, 2.6), vec4(-2.3, 6.0, 9.4, 3.2), vec4(2.1, 3.7, 9.65, 3.2), vec4(.2, 4.7, 10.2, 3.), vec4(0., 5., 13.9, 40.));
vec3 tiles(vec2 w, float foe) {
  vec2 g = vec2(1., 1.732), a = mod(w, g) - g * .5, b = mod(w - g * .5, g) - g * .5, h = dot(a, a) < dot(b, b) ? a : b, id = w - h - g * .5;
  float edge = .5 - max(abs(h.x), dot(abs(h), vec2(.5, .866)));
  float r_ = floor(id.y / .866 + .5), q_ = floor(id.x - r_ * .5 + .5), k = mod(q_, 2.) + 2. * mod(r_, 2.);
  vec3 tint = k < .5 ? vec3(.85, .52, .1) : k < 1.5 ? vec3(.05, .55, .5) : k < 2.5 ? vec3(.72, .13, .32) : vec3(.32, .22, .8);
  float on = 0., front = 0.;
  for (int i = 0; i < 6; i++) {
    float age = uK - SEED[i].z; if (age < 0.) continue;
    float R = min(age * (SEED[i].w > 9. ? 9. : 3.2), SEED[i].w), d = distance(id + g * .5, SEED[i].xy);
    if (d < R) { on = 1.; front = max(front, exp(-(R - d) * 2.2) * step(R, SEED[i].w - .01)); }
  }
  vec3 c = mix(vec3(.024, .027, .06) + .014 * mod(k, 3.) * vec3(.6, .7, 1.), tint * (.34 - .1 * foe + .2 * smoothstep(SEED[5].z, SEED[5].z + .6, uK)), on) + tint * front * .9;
  return mix(c, vec3(.004, .004, .012), smoothstep(.045, .02, edge)) + vec3(.03, .07, .13) * smoothstep(.07, .045, edge) * smoothstep(.02, .045, edge);
}
void main() {
  vec2 p = sheet(), c = p - uB.xy;
  float foe = uA.x, hor = uA.y, R = uA.z, warp = uA.w, broke = uB.z, r = length(c);
  if (uB.w > .5) { // from above
    vec2 w = (p - vec2(640, 360)) / 120. + vec2(0, 5.);
    vec3 fl = tiles(w, 0.) * (.8 + .5 * fbm(p * .006 + 3.));
    o = vec4(fl * (1. - .5 * smoothstep(300., 800., length(p - vec2(640, 360)))), 1); return;
  }
  vec3 wall = mix(vec3(.022, .02, .05), vec3(.006, .006, .014), smoothstep(200., 800., r));
  float n = fbm(p * .0045 + vec2(uT * .02, 3.)), core = exp(-r * r / (R * R * .55));
  vec3 sky = mix(vec3(.02, .035, .12), vec3(.1, .2, .42), smoothstep(.3, .75, n));
  sky = mix(sky, mix(vec3(.5, .66, .82), vec3(.27, .28, .44), foe), core * (.6 + .55 * smoothstep(.3, .7, fbm(p * .007 + 20.))) * (1. - .7 * warp));
  sky += (stars(p + uT * 2., 26., 1.) * .45 + stars(p + uT * 5., 61., 9.) * 1.1 + stars(p, 143., 4.) * 1.8) * (1. - warp);
  if (warp > 0.) sky += vec3(.7, .85, 1.3) * streaks(c * 1.3, warp, uT) * warp * 2.;
  float ang = atan(c.y, c.x), spoke = min(abs(mod(ang + .26, .785) - .39) * r, abs(r - R * .66));
  float frame = max(smoothstep(9., 6., spoke) * step(R * .66 - 9., r), smoothstep(18., 13., abs(r - R))) * (1. - step(.5, broke) * step(.55, noise(vec2(ang * 3., r * .01))));
  vec3 col = mix(wall, sky, smoothstep(R + 1., R - 2., r));
  col = mix(col, vec3(.016, .014, .035), frame);
  vec3 trim = mix(vec3(.2, .55, .75), vec3(.5, .06, .07), foe);
  col += trim * smoothstep(3.5, 0., abs(r - R + 17.)) * .8 + trim * smoothstep(80., 0., abs(r - R - 16.)) * .16;
  for (float s = -1.; s < 2.; s += 2.) for (int i = 0; i < 2; i++) {
    float lean = broke * (p.y - 200.) * .25 * (i == 0 ? 1. : -.6);
    float x = (p.x - 640.) * s - (i == 0 ? 470. : 580.) - (i == 0 ? (hor - p.y) * .12 * foe : 0.) + lean, w = i == 0 ? 56. : 130.;
    float in_ = smoothstep(-1., 1., x) * smoothstep(w + 1., w - 1., x) * (1. - step(.5, broke) * step(.62, noise(vec2(float(i) * 7. + s, p.y * .012))));
    vec3 cc = vec3(.008, .007, .018) + trim * .2 * pow(fbm(vec2(p.x * .09, p.y * .003 + 7.)), 3.) + trim * (smoothstep(5., 0., abs(x - 4.)) * .7 + smoothstep(9., 0., abs(x - w * .55)) * .1);
    col = mix(col, cc * (.8 + .4 * fbm(vec2(p.x * .06, p.y * .004))), in_ * step(p.y, hor + 14. + 26. * float(i)));
  }
  float fy = p.y - hor;
  if (fy > 0.) {
    float z_ = 1700. / (fy + 100.); vec2 w = vec2((p.x - 640.) * z_ / 920., z_ * .55);
    vec3 fl = tiles(w, foe) * (.62 + .36 * fbm(vec2(p.x * .03, p.y * .006))) + sky * .08 * smoothstep(R, 0., abs(p.x - uB.x));
    fl += trim * exp(-fy * .07) * .4;
    col = mix(col, fl, smoothstep(0., 3., fy));
  }
  o = vec4(col, 1);
}`;

// stars that stretch into lines about uB.xy, laid over a picture. uA: colour, stretch. uB.z: how black behind them, uB.w: how bright
const WARP = STREAKS + glsl`
void main() {
  float v = streaks(sheet() - uB.xy, uA.a, uT) * uB.w;
  o = vec4(vec3(.008, .012, .04) * uB.z + uA.rgb * v, clamp(uB.z + v * .5, 0., 1.));
}`;

// the water goes still and full of stars: a dark mirror that closes from the frame's edge to uB.z sheet px of uB.xy
const POOL = glsl`
float stars(vec2 p, float s, float k) { vec2 i = floor(p / s), f = fract(p / s) - .5; float h = hash(i + k); vec2 j = vec2(hash(i + k + 3.), hash(i + k + 7.)) - .5; return step(.8, h) * smoothstep(.12 * (h - .6) * 2., 0., length(f - j * .7)); }
void main() {
  vec2 p = sheet(), d = (p - uB.xy) * vec2(1, 1.45);
  float r = length(d), still = clamp((r - uB.z) / 200., 0., 1.), wob = 26. * (fbm(vec2(p.x * .006, p.y * .03 - uT * .8)) - .5) * (1. - still);
  float a = smoothstep(uB.z - 30., uB.z + 60., r + wob * 4.);
  vec3 c = mix(vec3(.02, .09, .2), vec3(.004, .008, .03), smoothstep(100., 700., r));
  c += (stars(p + vec2(wob, 0), 22., 2.) * .6 + stars(p + vec2(wob * 2., 0), 64., 5.) * 1.5 + stars(p, 150., 8.) * 2.4) * vec3(.8, .9, 1.2);
  c += vec3(.25, .7, 1.) * smoothstep(34., 0., abs(r + wob * 4. - uB.z - 16.)) * .8;
  o = vec4(c * a, a);
}`;

// dark laid over the picture but for a circle round uB.xy of radius uB.z, soft uB.w. uA: the dark's colour, how much
const LAMP = glsl`
void main() {
  float a = uA.a * smoothstep(uB.z, uB.z + uB.w, length(sheet() - uB.xy) + 40. * (fbm(sheet() * .02 + uT) - .5));
  o = vec4(uA.rgb * a, a);
}`;

export function loadSet(F) { F.shader("SD_HALL", HALL); F.shader("SD_WARP", WARP); F.shader("SD_POOL", POOL); F.shader("SD_LAMP", LAMP); }

// now: film time (the floor's colouring), foe 0..1, hor: floor horizon, R, win: the window, warp, broke, top: from above
export const hall = (F, now, { foe = 0, hor = 520, R = 390, win = [640, 250], warp = 0, broke = 0, top = false, cam } = {}) =>
  F.sky("SD_HALL", { t: now, k: now, a: [foe, hor, R], aa: warp, b: [win[0], win[1], broke, top ? 1 : 0], ...cam });
export const warp = (F, t, { col = [0.75, 0.88, 1.3], stretch = 0, at = [640, 360], dark = 1, k = 1, cam } = {}) =>
  F.sky("SD_WARP", { t, a: col, aa: stretch, b: [at[0], at[1], dark, k], blend: "over", ...cam });
export const pool = (F, t, at, r, cam) => F.sky("SD_POOL", { t, b: [at[0], at[1], r, 0], blend: "over", ...cam });
export const lamp = (F, t, at, r, soft = 200, a = 1, col = [0.004, 0.003, 0.01], cam) => F.sky("SD_LAMP", { t, a: col, aa: a, b: [at[0], at[1], r, soft], blend: "over", ...cam });

// a blade of light from a to b
export function beam(P, a, b, col = GREEN, w = 22, k = 1) {
  P.line([a, b], [w * 5.4, w * 5.4], col.map((v) => v * 0.24), { add: 1, soft: w * 2.8, a1: 0.55 * k, wob: 0 });
  P.line([a, b], [w * 1.7, w * 1.5], col.map((v) => v * 0.6), { add: 0.5, soft: w * 0.34, wob: 0 });
  P.line([a, b], [w, w * 0.85], col, { wob: 0 });
  P.line([a, b], [w * 0.42, w * 0.34], [3, 3.1, 2.8], { wob: 0 });
}
export function hilt(P, at, ang, s = 1) {
  const c = Math.cos(ang), n = Math.sin(ang), q = (u, v = 0) => [at[0] + (c * u - n * v) * s, at[1] + (n * u + c * v) * s];
  P.line([q(-90), q(0)], [34 * s, 34 * s], INK); P.line([q(-88), q(-2)], [24 * s, 24 * s], "#3d3a48");
  for (let i = 0; i < 6; i++) P.line([q(-76 + 12 * i, -13), q(-70 + 12 * i, 13)], [4 * s, 4 * s], "#c9a56c");
  P.line([q(-2, -19), q(-2, 19)], [14 * s, 14 * s], INK); P.line([q(-2, -16), q(-2, 16)], [8 * s, 8 * s], "#d9c38c");
}
// sparks thrown from where two blades meet, new ones every frame
export function sparks(P, t, x, y, k = 1, n = 46) {
  P.fill(oval(x, y, 120 * k, 120 * k), { col: [1.4, 0.9, 0.45], add: 1, soft: 90 * k, wob: 0 });
  const f = Math.floor(t * 24);
  for (let i = 0; i < n; i++) {
    const a = hash(i + f * 7) * 6.2832, r = (30 + 420 * hash(i + f * 13 + 5) ** 2) * k, l = (16 + 80 * hash(i + f + 9)) * k, g = 90 * (r / 400) ** 2;
    P.line([[x + r * Math.cos(a), y + r * Math.sin(a) + g], [x + (r + l) * Math.cos(a), y + (r + l) * Math.sin(a) + g * 1.3]], [6 * k, 0], i % 3 ? [3, 2.2, 0.9] : i % 2 ? GREEN : [3, 0.6, 0.3], { wob: 0 });
  }
  P.fill(oval(x, y, 24 * k, 24 * k, 10).map(([a, b], i) => (i % 2 ? [a, b, 1] : [x + (a - x) * 3.4, y + (b - y) * 3.4, 1])), { col: [3.2, 3, 2.4], wob: 0 });
}

// the hall torn apart: column blocks, floor plates and glass thrown from the wing. They stop at FREEZE and hang there
export const THROWN = 10.75, FREEZE = 11.65, DROP = 13.9;
export function debris(P, now, { from = [360, 300], near = false, seed = 0, k = 1 } = {}) {
  if (now < THROWN) return;
  const a = Math.min(now, FREEZE) - THROWN, fall = Math.max(0, now - DROP);
  for (let i = near ? 0 : 7; i < (near ? 7 : 40); i++) {
    const h = (j) => hash(i + seed + j * 31), ang = near ? 2.3 + 1.9 * h(1) : -2.9 + 3.4 * h(1), v = (260 + 620 * h(2)) * k, sc = near ? 1.8 + 1.4 * h(3) : 0.5 + 1.1 * h(3) ** 2;
    const x = from[0] + Math.cos(ang) * v * (0.25 + a) * 1.25, y = from[1] + Math.sin(ang) * v * (0.25 + a) * 0.8 + 130 * a * a + 1500 * fall * fall, th = h(4) * 6.28 + (a + fall) * (h(5) - 0.5) * 9;
    const c = Math.cos(th), n = Math.sin(th), m = (pts) => pts.map(([u, w]) => [x + (u * c - w * n) * sc, y + (u * n + w * c) * sc, 1]);
    const rim = i % 3 ? "#ff4a3a" : "#8fd8ff";
    if (i % 3 === 2) { const q = m([[-30, -8], [6, -26], [34, 14]]); P.fill(q, { col: [0.25, 0.5, 0.75], a1: 0.55, ink: "#cfeaff", inkW: 3 }); P.line([q[0], q[1]], [1, 4], [1.6, 2, 2.4]); }
    else P.fill(m(i % 3 ? [[-26, -38], [22, -44], [30, 30], [-6, 46], [-30, 24]] : [[-44, -6], [-20, -26], [34, -18], [46, 6], [12, 26], [-30, 20]]), { col: "#2a2440", col2: "#07060f", grad: [x - 30 * sc, y - 30 * sc, x + 30 * sc, y + 30 * sc], hard: 0.7, ink: INK, inkW: near ? 8 : 4, rim, rimW: 7 * sc, rimDir: [-0.7, -0.7] });
  }
}
// dust that hangs in the hall's air and drifts
export function dust(P, t, col = [0.5, 0.7, 1.2], n = 60, seed = 0) {
  for (let i = 0; i < n; i++) { const u = (hash(i + seed + 2) + t * 0.025) % 1, x = 1360 * hash(i + seed + 31) - 40 + 20 * Math.sin(t + i), y = 760 - 820 * u, r = 0.8 + 3.4 * hash(i + seed + 51) ** 4; P.fill(oval(x, y, r, r, 8), { col, wob: 0, soft: r * 0.6, a1: 0.8 }); }
}
