// What the noon seal's shots share: the library with no top, the dusk and the lighthouse, loose pages, the one right page.
import { hash } from "../fx.js";
import { glsl } from "../gl.js";
import { finger } from "./hero-kit.js";
import { INK, ring } from "./noon-seal.js";

export const PUP = [641, 594]; // where the pup sits in the plates
export const LOOK = { bloom: 0.34, knee: 1.02, vig: 0.36, grain: 0.025, fringe: 0.002, sat: 1.06 };
export const SHEET = [[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]];

// uB: the light x, y, how much noon (the disc), strength. uA: the disc x, y, radius
const LIB = glsl`
void main() {
  vec2 p = sheet(); float h = p.y + 1150., u = (p.x - 640.) / h, row = 12500. / h;
  float bay = fract(u * 6.4 + .5), fy = fract(row), k = u * 66.;
  vec2 book = vec2(floor(k), floor(row));
  float bx = fract(k + .35 * (hash(book + 1.) - .5)), tall = .44 + .36 * hash(book), v = fy - .14;
  float spine = step(0., v) * step(v, tall) * step(.1, bx) * step(bx, .94) * step(.12, hash(book + 2.));
  float upright = step(abs(bay - .5), .045), board = step(fy, .14), lip = step(abs(fy - .128), .014);
  float d = length((p - uB.xy) * vec2(1., 1.12)), lit = exp(-d / 250.) * uB.w, air = exp(-d / 520.) * uB.w;
  float pick = hash(book + 9.);
  vec3 tint = pick < .34 ? vec3(.10, .035, .09) : pick < .6 ? vec3(.02, .07, .11) : pick < .82 ? vec3(.04, .035, .13) : vec3(.13, .07, .03);
  vec3 c = vec3(.006, .005, .022);
  c = mix(c, tint * (.55 + .5 * hash(book + 4.)) * (bx < .36 ? 1.45 : 1.), spine);
  float gilt = spine * step(.7, hash(book + 3.)) * (step(abs(v - tall * .72), .025) + step(abs(v - tall * .2), .018));
  c += vec3(.16, .1, .04) * gilt;
  c = mix(c, vec3(.03, .018, .05), max(board, upright));
  c += vec3(.05, .032, .07) * lip;
  c *= .5 + 6. * lit + 1.2 * air;
  c += vec3(1., .62, .24) * lit * (gilt * 1.4 + lip * .9);
  float noon = uB.z;
  float a = atan(p.y - uB.y, p.x - uB.x);
  float ray = smoothstep(.52, .74, fbm(vec2(a * 5.5, uT * .15))) * smoothstep(70., 230., d);
  c += vec3(1., .68, .28) * (ray * exp(-d / 430.) * .34 + exp(-d / 105.) * .7) * uB.w * (1. - .8 * noon);
  float mist = fbm(p * vec2(.0035, .01) + vec2(uT * .06, 0));
  c += vec3(.028, .022, .09) * mist * (.5 + .8 * smoothstep(420., 0., p.y));
  c = mix(c, vec3(.014, .01, .05), smoothstep(240., -120., p.y) * .8 * (1. - air));
  c *= .9 + .2 * fbm(p * .02);
  vec2 q = p - uA.xy; float r = length(q), R = uA.z;
  vec3 disc = mix(vec3(.99, .95, .80), vec3(.98, .85, .50), step(R * .86, r));
  vec3 out_ = c + vec3(.30, .18, .05) * exp(-max(r - R, 0.) / 110.);
  out_ = mix(out_, vec3(.97, .78, .34), 1. - smoothstep(2.5, 4., abs(r - R - 26.)));
  c = mix(c, mix(out_, disc, 1. - smoothstep(R - 1.5, R + 1.5, r)), noon);
  o = vec4(c, 1);
}`;
const DUSK = glsl`
void main() {
  vec2 p = sheet(); float hz = uB.x, k = clamp((hz - p.y) / 640., 0., 1.);
  vec3 c = mix(vec3(1., .56, .38), vec3(.55, .25, .47), smoothstep(0., .2, k));
  c = mix(c, vec3(.17, .12, .38), smoothstep(.16, .5, k));
  c = mix(c, vec3(.04, .035, .16), smoothstep(.45, 1., k));
  float cloud = smoothstep(.56, .62, fbm(p * vec2(.0028, .016) + vec2(uT * .03, 0.))) * smoothstep(0., .08, k) * (1. - smoothstep(.3, .46, k));
  c = mix(c, vec3(.27, .11, .32), cloud);
  vec2 cell = floor(p / 26.); vec2 at = (cell + .2 + .6 * vec2(hash(cell), hash(cell + 7.))) * 26.;
  c += vec3(.9, .92, 1.) * step(.9, hash(cell + 3.)) * smoothstep(2.4, .6, length(p - at)) * smoothstep(.34, .6, k) * (.6 + .4 * sin(uT * 7. + hash(cell) * 9.));
  if (p.y > hz) {
    float d = (p.y - hz) / 200.;
    c = mix(vec3(.45, .2, .4), vec3(.035, .05, .17), smoothstep(0., .6, d));
    c += vec3(.9, .5, .32) * step(.66, noise(vec2(p.x * .014 + uT * .4, p.y * .22))) * exp(-abs(p.x - 300.) / 260.) * exp(-d * 1.4);
  }
  c *= 1. - .35 * uB.y;
  o = vec4(c, 1);
}`;
export function loadKit(F) { F.shader("NS_LIB", LIB); F.shader("NS_DUSK", DUSK); }

export const lib = (F, t, { light = [640, 300], noon = 0, k = 0.55, disc = [612, 300, 300], cam = {} } = {}) => F.sky("NS_LIB", { t, b: [light[0], light[1], noon, k], a: disc, ...cam });
export const dusk = (F, t, { h = 560, night = 0, cam = {} } = {}) => F.sky("NS_DUSK", { t, b: [h, night, 0, 0], ...cam });

export const fillAll = (P, col, a1 = 1) => P.fill(SHEET, { col, a1, wob: 0 });

export function leaf(P, x, y, w, ang, lit = 0.3, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), k = o.tilt ?? 0.72;
  const at = (u, v) => [x + c * u * w - s * v * w * k, y + s * u * w + c * v * w * k, 1];
  const l = Math.max(0, Math.min(1, lit));
  P.fill([at(-0.5, -0.62), at(0.5, -0.58), at(0.52, 0.62), at(-0.48, 0.58)], { col: [0.18 + 0.82 * l, 0.16 + 0.72 * l, 0.38 + 0.28 * l], col2: [0.08 + 0.5 * l, 0.07 + 0.32 * l, 0.22 + 0.14 * l], grad: [x - w / 2, y - w / 3, x + w / 2, y + w / 3], hard: 0.5, ink: INK, inkW: Math.min(5, 1.4 + w * 0.018), a1: o.a1 ?? 1, step: 14 });
  if (w > 26) for (let j = 0; j < 5; j++) P.line([at(-0.34, -0.36 + 0.18 * j).slice(0, 2), at(0.08 + 0.28 * hash(j + x), -0.35 + 0.18 * j).slice(0, 2)], [w * 0.026, w * 0.026], INK, { a1: 0.55 * (o.a1 ?? 1) });
}
export function drift(P, t, n, seed, size, { lx = 640, ly = 300, clear, a1 = 0.95, rise = 26 } = {}) {
  for (let i = 0; i < n; i++) {
    const x = 1280 * hash(i + seed) + 20 * Math.sin(t * 1.7 + i), y = ((720 * hash(i + seed + 50) - rise * t * (0.5 + hash(i + seed + 3))) % 800 + 800) % 800 - 40;
    if (clear && x > clear[0] && x < clear[1]) continue;
    leaf(P, x, y, size * (0.5 + hash(i + seed + 7)), hash(i + seed + 9) * 6.28 + t * (hash(i + seed) - 0.5), Math.exp(-Math.hypot(x - lx, y - ly) / 420), { a1, tilt: 0.35 + 0.6 * hash(i + seed + 11) });
  }
}
export function motes(P, t, n = 70, col = [2, 1.4, 0.6], seed = 0) {
  for (let i = 0; i < n; i++) { const u = (hash(i + seed + 2) + t * (0.04 + 0.05 * hash(i + seed))) % 1, x = 1280 * hash(i + seed + 31) + 14 * Math.sin(t * 2 + i), y = 760 - 800 * u, r = 0.9 + 3 * hash(i + seed + 51) ** 3; P.fill([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], { col, a1: 0.85, wob: 0 }); }
}

export function rightPage(P, x, y, s, ang, burn = 1, t = 0) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, at = (u, v) => [x + u * c - v * n, y + u * n + v * c];
  P.fill([[-96, -122, 1], [96, -118, 1], [100, 122, 1], [-92, 118, 1]].map(([u, v, k]) => [...at(u, v), k]), { col: "#f0e2c4", col2: "#8a769a", grad: [...at(20, -100), ...at(-60, 140)], hard: 0.5, ink: INK, inkW: 4 * Math.min(2, s) });
  for (let j = 0; j < 8; j++) if (j !== 3) P.line([at(-70, -88 + 25 * j), at(14 + 56 * hash(j + 61), -88 + 25 * j)], [4.5 * s, 4.5 * s], "#4a3a5e", { a1: 0.55 });
  if (burn <= 0) return;
  P.line([at(-86, -13), at(88, -13)], [34 * s, 34 * s], [0.45 * burn, 0.28 * burn, 0.05 * burn], { add: 1, soft: 20 * s });
  P.line([at(-76, -13), at(-76 + 154 * burn, -13)], [13 * s, 13 * s], [2.8, 1.9 + 0.1 * Math.sin(t * 9), 0.45]);
}
export function thread(P, q, k = 1, w = 1) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = (i / 24) * k, v = 1 - u;
    pts.push([v * v * q[0][0] + 2 * u * v * q[1][0] + u * u * q[2][0], v * v * q[0][1] + 2 * u * v * q[1][1] + u * u * q[2][1]]);
  }
  P.line(pts, [16 * w, 18 * w, 20 * w], [0.34, 0.2, 0.04], { add: 1, soft: 10 * w });
  P.line(pts, [11 * w, 11 * w], INK);
  P.line(pts, [4.5 * w, 5 * w], [2.2, 1.5, 0.45]);
}

// the noon flipper shut: wrist from the lower right, five digits of different length folded over one another, light through the gaps
const DIGITS = [[-138, -150], [-80, -196], [-18, -214], [46, -188], [104, -136]];
export function fist(P, x, y, s, a1 = 1) {
  P.with((u, v) => [x + u * s, y + v * s, s], () => {
    const o = { col: "#aa9fac", col2: "#2c2042", grad: [-150, -130, 110, 170], hard: 0.6, jag: 12, tex: 0.32, ink: INK, inkW: 8, rim: "#ffcf58", rimW: 18, rimDir: [-0.2, -1], a1 };
    P.fill([[10, -150], [130, -60], [260, 80], [700, 420, 1], [420, 640, 1], [120, 280], [-60, 180], [-120, 40], [-90, -90]], o);
    for (const [i, [v, u]] of [...DIGITS.entries()].reverse()) {
      const q = [[90, v + 34], [u * 0.5, v - 6], [u + 6, v + 10], [u + 4, v + 52], [u + 62, v + 62]];
      finger(P, q, [30, 40, 40, 31, 18], { col: "#b4aab6", col2: "#34264a", grad: [u, v - 40, u + 90, v + 80], inkW: 7, tex: 0.3, rim: "#ffd468", rimW: 15, rimDir: [-0.3, -1], a1 });
      P.fill([[u + 62, v + 48, 1], [u + 100, v + 66, 1], [u + 62, v + 76, 1]], { col: "#2a1e38", ink: INK, inkW: 4, a1 });
      if (i) {
        const gy = v - 6, gap = [[u * 0.35, gy + 8], [u - 30, gy - 2 + (i - 2.5) * 8], [u - 190, gy + (i - 2.5) * 52]];
        P.line(gap, [0, 30, 0], [0.7, 0.5, 0.18], { add: 1, soft: 14, a1 });
        P.line(gap, [0, 9, 0], [2.6, 2.3, 1.5], { a1 });
      }
    }
    P.fill(ring(10, 24, 80, 120), { col: "#4a1426", a1: 0.42 * a1, soft: 44, wob: 0 });
    P.line([[120, -70], [250, 60], [520, 270]], [0, 16, 0], "#ffd468", { a1 });
    for (const [u, v, r] of [[150, 110, 18], [220, 150, 10], [120, 180, 8]]) P.fill(ring(u, v, r * 1.35, r, 12), { col: "#362844", a1: 0.66 * a1, soft: 1.5 });
  });
}

export const WINDOWS = [[-0.34, 0.17], [0.3, 0.29], [-0.12, 0.41], [0.34, 0.52], [-0.3, 0.63], [0.08, 0.74]];
export function tower(P, x, y, h, { lit = 0, one = 2, fat = 1 } = {}) {
  const w = (v) => fat * h * (0.135 - 0.05 * v), at = (u, v) => [x + u * w(v), y - v * h];
  const cyl = (v0, v1, col, col2, k = 1) => P.fill([[...at(-k, v0), 1], [...at(0, v0 - 0.006)], [...at(k, v0), 1], [...at(k, v1), 1], [...at(0, v1 - 0.006)], [...at(-k, v1), 1]], { col, col2, grad: [x - w(v0) * 0.1, y, x + w(v0) * 0.5, y], hard: 0.7, ink: INK, inkW: h * 0.006, tex: 0.12 });
  P.fill(ring(x, y + h * 0.012, h * 0.28, h * 0.045), { col: "#c9707a", col2: "#56305a", grad: [x - h * 0.2, y, x + h * 0.24, y], ink: INK, inkW: h * 0.006 });
  cyl(0, 0.84, "#f3d6b4", "#8c6486");
  for (const v of [0.22, 0.56]) cyl(v, v + 0.05, "#e8826e", "#7a3454", 1.03);
  cyl(0.84, 0.875, "#e8826e", "#7a3454", 1.5);
  cyl(0.875, 0.95, "#3a2c56", "#1c1438", 0.86);
  for (const u of [-0.86, -0.3, 0.3, 0.86]) P.line([at(u, 0.875), at(u, 0.95)], [h * 0.006, h * 0.006], "#8a5a68");
  for (const u of [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5]) P.line([at(u, 0.875), at(u, 0.9)], [h * 0.005, h * 0.005], INK);
  P.line([at(-1.5, 0.9), at(0, 0.897), at(1.5, 0.9)], [h * 0.007, h * 0.007, h * 0.007], INK);
  P.fill([[...at(-1.25, 0.95), 1], at(-0.7, 0.975), [...at(0, 1.02), 1], at(0.7, 0.975), [...at(1.25, 0.95), 1], at(0, 0.944)], { col: "#e2684f", col2: "#5c2848", grad: [x - 10, y, x + 30, y], hard: 0.8, ink: INK, inkW: h * 0.006 });
  P.fill(ring(...at(0, 1.032), h * 0.012), { col: "#ffc453", ink: INK, inkW: h * 0.004 });
  const arch = (u, v, rw, rh, col, o = {}) => { const [a, b] = at(u, v); P.fill([[a - rw, b + rh, 1], [a - rw, b - rh * 0.3], [a, b - rh], [a + rw, b - rh * 0.3], [a + rw, b + rh, 1]], { col, ink: INK, inkW: h * 0.004, ...o }); };
  WINDOWS.forEach(([u, v], i) => {
    arch(u, v, h * 0.022, h * 0.038, "#a8585e");
    arch(u, v - 0.002, h * 0.015, h * 0.029, "#241a44");
    if (i !== one || lit <= 0) return;
    const [a, b] = at(u, v - 0.002);
    P.fill(ring(a, b, h * 0.07), { col: [0.7 * lit, 0.38 * lit, 0.08 * lit], add: 1, soft: h * 0.06, wob: 0 });
    arch(u, v - 0.002, h * 0.015, h * 0.029, [1.7 * lit + 0.14, 1.1 * lit + 0.1, 0.4 * lit + 0.2]);
    P.line([[a, b - h * 0.026], [a, b + h * 0.027]], [h * 0.003, h * 0.003], INK);
  });
  arch(0.05, 0.055, h * 0.032, h * 0.048, "#5a3048");
}
export const windowAt = (x, y, h, i = 2) => { const [u, v] = WINDOWS[i]; return [x + u * h * (0.135 - 0.05 * v), y - v * h]; };
