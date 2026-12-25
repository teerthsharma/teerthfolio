// Seal Goku's face shots: the stage they share (night, dust, the bust), then the three misses, the two fingers and the rest.
import { mix } from "../painter.js";
import { clamp, hash, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { INK, blade, head } from "./instinct-seal.js";
import * as B from "./instinct-seal-2.js";
import { turn } from "./seal-head.js";

// uB: centre x, horizon y, the rival's red heat from the right, the silver aura
const NIGHT = glsl`
float flame(vec2 p, float grow, float seed) {
  float h = (800. - p.y) / 900.;
  vec2 q = vec2((p.x - uB.x) * .011, p.y * .0052 + uT * 2.2);
  float lick = fbm(q * 1.3 + seed) - .5, tear = ridge(vec2(q.x * 1.7, q.y * 1.4) + seed + 9.) - .45;
  float w = 390. * grow * (1. - .42 * clamp(h, 0., 1.) * clamp(h, 0., 1.) - .1 * h);
  return abs(p.x - uB.x + 90. * lick * (.4 + h)) - w - 150. * tear * (.45 + h);
}
void main() {
  vec2 p = sheet();
  float h = clamp((uB.y - p.y) / 640., 0., 1.);
  vec3 col = mix(vec3(.14, .085, .27), vec3(.018, .024, .085), smoothstep(0., .85, h));
  vec2 q = p * vec2(.0021, .0058) + vec2(uT * .07, 0.);
  float n = fbm9(q + .9 * vec2(fbm(q * 2.3), fbm(q * 2.3 + 7.)));
  col = mix(col, vec3(.075, .058, .19), step(.53, n));
  col = mix(col, vec3(.125, .09, .28), step(.62, n));
  col += vec3(.16, .2, .46) * smoothstep(.009, .002, abs(n - .622));
  vec2 i = floor(p / 30.), r = p - (i + .2 + .6 * hash2(i + 3.)) * 30.;
  col += vec3(.6, .66, 1.) * step(.972, hash(i)) * smoothstep(2.3, .7, length(r)) * (1. - step(.53, n));
  col += vec3(.09, .13, .3) * exp(-length(p - vec2(150, 40)) / 300.);
  // what is left of the arena: two ranks of broken columns, the near one darker
  for (int L = 0; L < 2; L++) {
    float f = float(L), s = 190. + 60. * f, px = p.x + 77. * f + (p.y - uB.y) * (.09 - .2 * f), c = floor(px / s), k = hash(vec2(c, f + 2.));
    float x = px - (c + .5) * s, top = uB.y - 20. - (270. - 90. * f) * k * k - 60. * noise(vec2(p.x * .045, f)) - x * (k - .6) * .8;
    if (k > .45 && abs(x) < s * (.1 + .16 * hash(vec2(c, 9.))) && p.y > top) {
      col = mix(vec3(.075, .06, .19), vec3(.035, .028, .1), f);
      col += vec3(.12, .15, .38) * step(x, -s * .12) * (1. - f);
    }
  }
  if (p.y > uB.y) {
    vec2 g = vec2((p.x - 640.) * 1.6, 200.) / (p.y - uB.y + 30.);
    col = mix(vec3(.06, .045, .15), vec3(.015, .012, .045), smoothstep(0., 200., p.y - uB.y));
    col += vec3(.08, .09, .25) * step(.78, ridge(g * 1.2));
  }
  // red heat off the rival, rising from the right
  float side = smoothstep(-80., 620., p.x - uB.x);
  float lick = ridge(vec2(p.x * .006 + 1.4 * fbm(p * .006), p.y * .0024 + uT * 1.3));
  col += uB.z * side * (vec3(.3, .02, .05) + vec3(.55, .07, .03) * smoothstep(.45, .85, lick) + vec3(.5, .2, .1) * smoothstep(.86, .93, lick));
  if (uB.w > 0.) {
    float d2 = flame(p, 1.36, 3.), d = flame(p, 1., 0.);
    col = mix(col, vec3(.15, .1, .4), smoothstep(2., -2., d2) * uB.w);
    col = mix(col, vec3(.42, .3, .85), smoothstep(7., 3., abs(d2)) * .8 * uB.w);
    float streak = fbm(vec2((p.x - uB.x) * .045 + 6. * fbm(p * .006), p.y * .0042 + uT * 3.4));
    vec3 in_ = mix(vec3(.15, .19, .5), vec3(.28, .4, .84), step(.52, streak));
    in_ = mix(in_, vec3(.56, .67, 1.), step(.66, streak) * smoothstep(-170., -20., d));
    in_ = mix(in_, vec3(.62, .72, 1.), smoothstep(-62., -12., d) * step(.44, streak));
    in_ = mix(in_, vec3(.1, .11, .32), smoothstep(-120., -320., d) * .75);
    col = mix(col, in_, smoothstep(1.5, -1.5, d) * uB.w);
    col = mix(col, vec3(.92, .95, 1.), smoothstep(10., 6., abs(d + 3.)) * uB.w);
    col += vec3(.2, .24, .55) * exp(-max(d, 0.) / 60.) * step(0., d) * uB.w;
  }
  col *= .84 + .3 * fbm(p * vec2(.3, .05));
  col *= .95 + .1 * noise(p * .7);
  o = vec4(col, 1);
}`;

// motes carried by the air. uA: colour; uB: velocity, how long they smear, how many of the cells hold one
const DUST = glsl`
void main() {
  vec2 p = sheet(), v = uB.xy, d = normalize(v + vec2(0, 1e-3)); vec3 c = vec3(0);
  for (int L = 0; L < 3; L++) {
    float f = float(L), s = 80. + 55. * f;
    vec2 q = p - v * uT * (.6 + .4 * f); q = vec2(dot(q, d), dot(q, vec2(-d.y, d.x))) + 17. * f;
    vec2 i = floor(q / s), h = hash2(i + f * 37.); if (h.x > uB.w) continue;
    vec2 r = (q / s - i - .5 - (hash2(i + 5.) - .5) * .6) * s;
    float z = (.8 + 1.7 * h.y) * (1. + .45 * f), l = length(r * vec2(1. / uB.z, 1.));
    c += uA.rgb * (smoothstep(z, z * .25, l) + .14 * exp(-l / (z * 2.6)));
  }
  o = vec4(c * uK, 0);
}`;

export function loadStage(F) {
  F.shader("UIF_NIGHT", NIGHT);
  F.shader("UIF_DUST", DUST);
}

export const LOOK = { bloom: 0.55, knee: 0.93, vig: 0.6, grain: 0.045, fringe: 0.005, bars: 0.085 };

export function night(F, t, { x = 640, y = 560, red = 0, aura = 0, ...cam } = {}) {
  F.sky("UIF_NIGHT", { t, b: [x, y, red, aura], ...cam });
}
export function dust(F, t, vx, vy, { col = "#9fb4ff", len = 1.6, many = 0.3, k = 1, ...cam } = {}) {
  F.sky("UIF_DUST", { t, a: col, b: [vx, vy, len, many], k, blend: "add", ...cam });
}

// a fighter's frame: wider than the head by far; turned three quarters when the head is
export const broad = (x, y) => [640 + (x - 640) * 1.2, 398 + (y - 478) * 1.05];
export const turned = (x, y) => [676 + (x - 640) * (x < 640 ? 1.2 : 0.88), 398 + (y - 478) * 1.05];
export function torso(P, o = {}) {
  P.with(o.frame ?? broad, () => { B.neck(P); B.chest(P); B.shoulders(P); });
}
export function bust(P, o) {
  torso(P, o);
  head(P, o);
}

export const ring = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// the fibres of an iris and the fine fur round the eyes, for the shots that come this close
export function near(P, t, silver = true) {
  for (const s of [-1, 1]) {
    const x = 640 + s * 64, y = 202;
    for (let i = 0; i < 22; i++) {
      const a = -0.5 + (i / 21) * 4.14, r = 5 + 1.5 * hash(i + s);
      P.line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + 10.4 * Math.cos(a + 0.04), y + 11 * Math.sin(a + 0.04)]], [0.9, 0], silver ? "#56628c" : "#4a4064", { z: 15, wob: 0, a1: 0.8 });
    }
    P.fill(ring(x - s * -4, y - 3.6, 1.1), { z: 15, col: [1.6, 1.7, 2], wob: 0 });
    P.fill(ring(x + 5, y + 5, 1.3), { z: 15, col: [1.3, 1.4, 1.8], wob: 0 });
  }
  for (let i = 0; i < 150; i++) {
    const s = i % 2 ? 1 : -1, x = 640 + s * (8 + 118 * hash(i + 3)), y = 152 + 100 * hash(i * 7 + 1);
    if (Math.abs(Math.abs(x - 640) - 66) < 52 && y > 168 && y < 232) continue;
    const dx = s * (1.5 + 3 * hash(i)), dy = -2 + 7 * hash(i + 9);
    P.line([[x, y], [x + dx * 0.6, y + dy * 0.4], [x + dx, y + dy]], [0, 0.7, 0], i % 3 ? "#332c42" : "#e8e2e8", { z: 16, a1: 0.5, wob: 0 });
  }
}

// ---- 8.40 the fist tears through between him and the lens; he is half a head to the side -----------------------------------------
// the fist of the body file, scaled and set so that its knuckle line sits at (x, y); the arm carries on out of frame
function fistAt(P, x, y, k, tilt = 0, slim = false) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  P.with((px, py) => { const u = (px - 760) * k, v = (py - 262) * k; return [x + u * c - v * s, y + u * s + v * c, k]; }, () => {
    const arm = slim ? [[1270, 130], [1500, 130], [2500, 190], [2500, 380], [1500, 400], [1270, 420]] : [[1270, 118], [1500, 40], [2500, -20], [2500, 560], [1500, 480], [1270, 430]];
    P.fill(arm, { col: "#a1303f", ink: INK, inkW: 6.5, tex: 0.3 });
    P.fill([[1270, 320], [1500, 320], [2500, 320], [2500, 600], [1270, 600]], { clip: arm, col: "#5c1530" });
    P.fill([[1270, 140], [1800, 160], [2500, 200], [2500, 222], [1800, 196], [1270, 186]], { clip: arm, col: "#d4535a" });
    // the muscle of the arm and the black bands of the gauntlet
    for (const q of [[[1430, 180], [1640, 250], [1900, 230], [2200, 270]], [[1500, 380], [1700, 318], [1960, 336], [2300, 318]]]) P.line(q, [0, 9, 7, 0], INK, { clip: arm });
    for (const x of [1560, 1680]) { const q = [[x, 40], [x + 62, 40], [x + 92, 270], [x + 62, 500], [x, 500], [x + 30, 270]]; P.fill(q, { clip: arm, col: "#1d142c", ink: INK, inkW: 6 }); P.line([[x + 34, 80], [x + 62, 270], [x + 34, 460]], [3, 9, 3], "#d4535a", { clip: arm }); }
    B.fist(P);
  });
}

// the outline of the bust, for what is left where he was
const SIL = [[640, -40], [690, 40], [740, -30], [756, 62], [886, 24], [806, 130], [924, 150], [800, 190], [884, 250], [776, 260], [772, 330], [736, 376], [745, 410], [880, 440], [960, 520], [990, 640], [1000, 760], [280, 760], [290, 640], [320, 520], [400, 440], [535, 410], [544, 376], [508, 330], [504, 260], [398, 250], [480, 190], [334, 152], [474, 130], [392, 8], [520, 60], [524, -44], [600, 40]];
// one flat drawing of him in silver-blue, its trailing side torn into strips
function afterImage(P, dx, d, a, k = 1) {
  const q = SIL.map(([x, y]) => [x + dx, y, 1]);
  P.fill(q, { col: "#c9d6ff", col2: "#5c74d8", grad: [640 + dx, 0, 640 + dx, 620], a1: a, ink: "#f4f7ff", inkW: 5, inkA: a });
  for (let i = 0; i < 22; i++) { const y = 20 + 32 * i + 30 * hash(i + d), h = 4 + 9 * hash(i + d + 3), L = (160 + 420 * hash(i + d + 5)) * k; P.fill([[820 + dx, y, 1], [820 + dx + L, y + h * 0.5, 1], [820 + dx, y + h, 1]], { col: "#a9bcff", a1: a, wob: 0.4 }); }
}

export function dodgeFront(F, t) {
  const d = Math.floor((t - 8.4) * 12 + 1e-6), moved = d >= 2, T = twos(t);
  const x = moved ? -128 - (d === 3 ? 14 : 0) : 0, cam = { x: 640, y: 262, zoom: 1.32 + 0.05 * ramp(8.4, 9, t), roll: 0.06 };
  F.begin();
  night(F, t, { x: 640 + x, aura: 1, zoom: 1.05 });
  dust(F, t, 0, -150, { col: "#8fa4ff", many: 0.28, len: 4 });
  F.cels((P) => {
    if (d >= 2) {
      const a = clamp(0.8 - (d - 3) * 0.16, 0, 0.8);
      if (d < 6) afterImage(P, 210, d + 7, a * 0.4, 0.7);
      afterImage(P, 90, d, a * 0.75);
    }
    P.with((px, py) => [px + x, py], () => bust(P, { t: T, wind: moved ? 2.4 : 1, roll: moved ? -0.09 : 0, look: [0, 0], blow: d === 2 || d === 3 ? [70, 0] : undefined }));
  }, cam);
  // on the screen's own sheet, in front of everything
  F.cels((P) => {
    if (d < 3) fistAt(P, [1040, 560, -160][Math.max(0, d)], [470, 560, 640][Math.max(0, d)], [1.8, 2.3, 2.6][Math.max(0, d)], 0.16);
    if (d >= 1 && d <= 4) for (let i = 0; i < (d === 3 ? 34 : 18); i++) {
      const y = 70 + 590 * hash(i + d * 31), a = d === 4 ? 0.4 : 0.85, x0 = (d === 3 ? -100 : 200) + 500 * hash(i * 5 + d), L = 300 + 900 * hash(i + 2);
      if (d === 4 && i % 2) continue;
      P.line([[x0, y], [x0 + L * 0.5, y - 6], [x0 + L, y - 14]], [0, 2 + (d === 3 ? 22 : 9) * hash(i + 8) ** 2, 0], i % 4 === 0 ? [1.5, 0.9, 0.8] : i % 4 === 1 ? "#5c1530" : "#d4535a", { a1: a, wob: 0 });
    }
  });
  return { ...LOOK, bloom: 0.6 };
}

// past what the drawing's own turn gives: the width held, the muzzle jutting out to the side he faces
const profile = (x, y) => { const k = Math.exp(-(((x - 712) / 62) ** 2) - ((y - 272) / 52) ** 2); return [672 + (x - 672) * 1.14 + 34 * k, y + 3 * k]; };
// ---- 9.00 the head turned as far as it goes; the fist goes by behind it --------------------------------------------------------
export function dodgeSide(F, t) {
  const u = ramp(9, 9.55, t), T = twos(t), v = ramp(9, 9.5, T), pull = Math.sin(Math.PI * clamp(v * 1.15));
  const cam = { x: 668 - 30 * u, y: 250, zoom: 1.66 + 0.06 * u, roll: -0.03 };
  F.begin();
  night(F, t, { x: 690, aura: 0.85, zoom: 1.2, red: 0.5 * pull });
  dust(F, t, -2100, 40, { col: "#7c8fe8", many: 0.34, len: 34, k: 0.7 });
  F.cels((P) => {
    fistAt(P, mix(990, 292, v), 262 + 22 * v, 0.88, 0.04, true);
    for (let i = 0; i < 16; i++) { const y = 80 + 17 * i, x0 = mix(1100, -200, v) + 300 * hash(i + Math.floor(t * 12)); P.line([[x0, y], [x0 + 260, y - 3], [x0 + 620, y - 6]], [0, 3 + 7 * hash(i), 0], i % 3 ? "#c6d8ff" : "#ff8a80", { a1: 0.65, wob: 0 }); }
    torso(P, { frame: turned });
    P.with(profile, () => head(P, { t: T, yaw: 0.66, roll: 0.09 + 0.03 * pull, pitch: 0.07, dx: -34 - 10 * pull, dy: 6, wind: 2 + 2 * pull, blow: [-30 - 80 * pull, 12 * pull], look: [5, 0.5], grim: 0.5 }));
  }, cam);
  dust(F, t + 3, -2600, 60, { col: "#dfe8ff", many: 0.07, len: 46, k: 0.4, zoom: 0.6 });
  return { ...LOOK, bloom: 0.6 };
}

// ---- 9.55 eyes and brow; he does not blink ------------------------------------------------------------------------------------
export function dodgeEyes(F, t) {
  const u = ramp(9.55, 10.083, t), T = twos(t), cam = { x: 640 - 4 * u, y: 193, zoom: 4.3 + 0.35 * u, roll: -0.025 };
  F.begin();
  night(F, t, { x: 640, y: 420, aura: 1, zoom: 2 });
  F.cels((P) => { head(P, { t: T, wind: 3.2, blow: [-26, 4], whisk: 0.5, look: [0, 0] }); near(P, T); }, cam);
  F.cels((P) => {
    for (let i = 0; i < 46; i++) {
      const s = 1900 + 1500 * hash(i + 4), x = 1500 - ((t * s + 1900 * hash(i)) % 1900), y = 80 + 560 * hash(i * 3 + 1), eyeBand = y > 300 && y < 470;
      const L = 30 + 130 * hash(i + 2), w = (eyeBand ? 1.6 : 3) + 5 * hash(i + 6) ** 3;
      P.line([[x, y], [x + L * 0.5, y - L * 0.04], [x + L, y - L * 0.09]], [0, w, 0], i % 4 ? "#b9ccff" : "#f4f7ff", { a1: eyeBand ? 0.45 : 0.75, wob: 0 });
    }
    for (let i = 0; i < 7; i++) {
      const x = 1500 - ((t * (1400 + 500 * hash(i)) + 700 * i) % 1900), y = (i % 2 ? 90 : 610) + 50 * hash(i + 3), r = 9 + 20 * hash(i + 1), a = t * 9 + i;
      P.fill([0, 1.9, 3.4, 4.8].map((v) => [x + r * Math.cos(v + a), y + r * 0.7 * Math.sin(v + a), 1]), { col: "#2a2348", ink: INK, inkW: 3, rim: "#b4d0ff", rimW: 4, rimDir: [-0.5, -0.8] });
    }
  });
  dust(F, t, -2400, 200, { col: "#c8d6ff", many: 0.2, len: 26, k: 0.6 });
  return { ...LOOK, bloom: 0.45, bars: 0.14, vig: 0.72 };
}

// ---- 10.70 two fingers to the forehead ----------------------------------------------------------------------------------------
const FUR = { lit: "#c3bcbd", base: "#98939a", dark: "#57505e", deep: "#2a2438" };
// one short thick finger from its knuckle a to its tip b: a swelling at each joint, a crease across it, a dark claw
function finger(P, a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const at = (u, v) => [a[0] + dx * u + nx * v * w, a[1] + dy * u + ny * v * w];
  const half = [[-0.08, 0.55], [0.18, 0.5], [0.38, 0.54], [0.52, 0.45], [0.68, 0.49], [0.82, 0.39], [0.95, 0.34]];
  const q = [...half.map(([u, v]) => at(u, -v)), at(1.04, -0.2), at(1.07, 0), at(1.04, 0.2), ...half.map(([u, v]) => at(u, v)).reverse()];
  P.fill(q, { col: FUR.base, ink: INK, inkW: 3.6, inkV: 0.6, tex: 0.3, rim: "#d8e8ff", rimW: 6, rimDir: [-0.9, -0.3] });
  const C = { clip: q };
  P.fill([at(-0.1, 0.1), at(0.4, 0.2), at(0.54, 0.08), at(0.9, 0.12), at(1.1, 0), at(1.1, 0.9), at(-0.1, 0.9)], { ...C, col: FUR.dark, a1: 0.92 });
  P.fill([at(0.02, -0.3), at(0.3, -0.34), at(0.34, -0.12), at(0.06, -0.08)], { ...C, col: FUR.lit, a1: 0.85 });
  P.fill([at(0.55, -0.3), at(0.72, -0.32), at(0.74, -0.12), at(0.58, -0.1)], { ...C, col: FUR.lit, a1: 0.85 });
  for (const u of [0.46, 0.79]) {
    P.line([at(u - 0.02, -0.4), at(u + 0.035, -0.05), at(u, 0.4)], [0, 2.6, 0], INK, C);
    P.line([at(u + 0.06, -0.3), at(u + 0.1, -0.02), at(u + 0.07, 0.24)], [0, 1.6, 0], INK, { ...C, a1: 0.7 });
  }
  for (let i = 0; i < 14; i++) { const u = 0.1 + 0.75 * hash(i + a[0]), v = -0.35 + 0.7 * hash(i + a[1]); P.line([at(u, v), at(u - 0.04, v + 0.02), at(u - 0.09, v + 0.05)], [0, 1.3, 0], FUR.deep, { ...C, a1: 0.55 }); }
  P.fill([at(0.86, -0.17), at(0.96, -0.22), [...at(1.13, 0.02), 1], at(0.96, 0.2), at(0.86, 0.15)], { col: "#1d1824", ink: INK, inkW: 1.8, rim: "#8a8fb0", rimW: 2.5, rimDir: [-0.9, -0.3] });
}
// index and middle up, the other two folded, seen from the back of the hand. Origin at the two tips, the wrist below
function sign(P, x, y, ang, k) {
  const c = Math.cos(ang) * k, s = Math.sin(ang) * k;
  P.with((px, py) => [x + px * c - py * s, y + px * s + py * c, k], () => {
    const skin = { ink: INK, inkW: 4.2, inkV: 0.7, tex: 0.3 };
    // forearm and wristband
    B.tube(P, [[10, 232], [30, 350], [74, 520], [110, 760]], [112, 126, 160, 190], { rim: "#d8e8ff", rimW: 9, rimDir: [-0.9, -0.3] });
    const band = [[-56, 262, 1], [-2, 276], [70, 254, 1], [92, 326, 1], [20, 352], [-42, 338, 1]];
    P.fill(band, { col: "#22337c", ink: INK, inkW: 4.4, tex: 0.3, rim: "#cfe0ff", rimW: 6, rimDir: [-0.9, -0.3] });
    P.fill([[30, 250], [100, 250], [110, 360], [30, 360]], { clip: band, col: "#111a4a" });
    for (const v of [0, 30]) P.line([[-52, 282 + v], [2, 300 + v], [82, 276 + v]], [0, 3, 0], INK, { clip: band });
    // back of the hand
    const palm = [[-54, 122], [-28, 100], [20, 96], [44, 110], [70, 132], [80, 170], [72, 222], [58, 268], [8, 280], [-44, 268], [-56, 220], [-62, 164]];
    P.fill(palm, { ...skin, col: FUR.base, rim: "#d8e8ff", rimW: 7, rimDir: [-0.9, -0.3] });
    const C = { clip: palm };
    P.fill([[14, 90], [34, 150], [22, 210], [34, 290], [110, 290], [110, 90]], { ...C, col: FUR.dark });
    for (const q of [[[-24, 130], [-12, 190], [-8, 244]], [[18, 128], [14, 186], [16, 240]]]) P.line(q, [0, 2.6, 0], INK, C);
    for (let i = 0; i < 46; i++) { const a = -50 + 110 * hash(i + 1), b = 130 + 130 * hash(i + 50); P.line([[a, b], [a + 1, b + 5], [a + 3, b + 11]], [0, 1.4, 0], i % 3 ? FUR.deep : FUR.lit, { ...C, a1: 0.6 }); }
    // ring and little finger folded down: two rounded knuckles, the little one the smaller
    for (const [q, crease] of [[[[36, 108], [58, 100], [78, 112], [84, 140], [72, 166], [48, 164], [36, 140]], [[42, 146], [60, 154], [80, 144]]], [[[68, 138], [88, 132], [102, 148], [102, 176], [88, 194], [70, 186]], [[72, 174], [86, 180], [100, 170]]]]) {
      P.fill(q, { ...skin, col: FUR.base, rim: "#d8e8ff", rimW: 5, rimDir: [-0.5, -0.8] });
      P.fill(q.map(([a, b]) => [a + 9, b + 20]), { clip: q, col: FUR.dark });
      P.line(crease, [0, 2.6, 0], INK, { clip: q });
    }
    finger(P, [-29, 118], [-22, 6], 48);
    finger(P, [17, 112], [20, -4], 50);
    // the thumb laid along the near side
    const thumb = [[-46, 252], [-74, 214], [-82, 170], [-72, 136], [-54, 124], [-44, 140], [-46, 176], [-30, 214], [-16, 232]];
    P.fill(thumb, { ...skin, col: FUR.base, rim: "#d8e8ff", rimW: 7, rimDir: [-0.9, -0.3] });
    P.fill([[-60, 140], [-46, 190], [-10, 236], [-30, 270], [-6, 270], [10, 200], [-30, 130]], { clip: thumb, col: FUR.dark });
    P.line([[-78, 172], [-62, 178], [-46, 170]], [0, 2.6, 0], INK, { clip: thumb });
    P.line([[-70, 208], [-56, 214], [-40, 206]], [0, 1.8, 0], INK, { clip: thumb });
  });
}

export function fingers(F, t) {
  const T = twos(t), gone = t >= 11.25 - 2 / 24 - 1e-6, up = outBack(ramp(10.7, 10.98, T)), touch = T >= 10.91;
  const close = ramp(10.83, 11.17, t), cam = { x: 648, y: 244, zoom: 1.72 + 0.12 * outCubic(ramp(10.7, 11.25, t)) };
  F.begin();
  night(F, t, { x: 640, aura: gone ? 0.45 : 0.9, zoom: 1.15 });
  dust(F, t, 0, -130, { col: "#8fa4ff", many: 0.25, len: 4 });
  if (!gone) F.cels((P) => {
    bust(P, { t: T, pitch: 0.1, dy: 4, open: 0.55, shut: touch, wind: 1.1 });
    sign(P, mix(800, 652, up), mix(480, 146, up), mix(-1.3, -0.98, up), 0.66);
    if (touch) { P.fill(ring(646, 140, 20), { col: [0.7, 0.85, 1.6], add: 1, soft: 22, a1: 0.6, wob: 0 }); P.fill(Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 2.5 : i % 4 ? 14 : 28; return [646 + r * Math.cos(i * 0.785), 138 + r * Math.sin(i * 0.785), 1]; }), { col: [1.8, 1.9, 2.4], add: 0.8, wob: 0 }); }
  }, cam);
  // lines of light closing on him; when he is gone, only they are left, stretched upward
  F.cels((P) => {
    if (!gone) {
      if (close <= 0) return;
      for (let i = 0; i < 46; i++) {
        const a = i * 2.39996, r = mix(900, 250, outCubic(close)) + 130 * hash(i), L = 140 + 260 * hash(i + 7), c = Math.cos(a), s = Math.sin(a);
        P.line([[640 + c * r, 300 + s * r], [640 + c * (r + L * 0.5), 300 + s * (r + L * 0.5)], [640 + c * (r + L), 300 + s * (r + L)]], [0, 2 + 6 * hash(i + 3), 0], i % 3 ? "#cfe0ff" : [1.6, 1.8, 2.4], { a1: 0.9, add: 0.6, wob: 0 });
      }
      return;
    }
    const last = t >= 11.25 - 1 / 24 - 1e-6;
    for (let i = 0; i < 54; i++) {
      const x = 640 + (hash(i + 2) - 0.5) * (last ? 260 : 420) * (0.3 + hash(i + 9)), y = 80 + 420 * hash(i + 4), L = (last ? 520 : 260) * (0.4 + hash(i + 6));
      P.line([[x, y - L * 0.6], [x, y], [x, y + L * 0.4]], [0, (last ? 3 : 6) * (0.4 + hash(i + 1)), 0], i % 3 ? "#bcd4ff" : [1.8, 2, 2.6], { add: 0.5, soft: i % 5 ? 0 : 6, wob: 0 });
    }
  });
  return { ...LOOK, bloom: 0.75, flash: gone && t < 11.25 - 1 / 24 - 1e-6 ? 0.14 : 0, flashC: [0.8, 0.88, 1] };
}

// ---- 16.60 at peace: the silver drains, the eyes close, he comes apart into light ------------------------------------------------
export function rest(F, t) {
  const T = twos(t), u = ramp(16.6, 17.15, t), silver = T < 16.66 ? 1 : clamp(1 - (T - 16.66) / 0.3), shut = T >= 16.82, go = smooth(16.7, 17.1, t);
  const cam = { x: 640, y: 262, zoom: 2.0 - 0.18 * u };
  const o = { t: T, silver, shut, grim: 0.35, open: T < 16.74 ? 0.7 : 0.4, pitch: 0.06, dy: 3, roll: -0.025, wind: 0.8, blow: [0, -26 * go] };
  F.begin();
  night(F, t, { x: 640, y: 520, aura: 0.55 * silver, zoom: 1.1 });
  dust(F, t, 8, -110, { col: "#a9c4ff", many: 0.18 + 0.6 * go, len: 2.2 });
  F.cels((P) => bust(P, o), cam);
  F.cels((P) => {
    // the edges turn to light and leave him
    const edge = [[398, 250], [334, 152], [392, 8], [524, -44], [734, -54], [886, 24], [926, 150], [884, 250], [402, 470], [878, 470], [300, 540], [980, 540], [270, 640], [1010, 640]];
    P.with(turn(o), () => {
      // flakes of him: small shards lifting off the hair and the shoulders, thick at the edge and thinning upward
      for (let i = 0; i < 230; i++) {
        const [x0, y0] = edge[i % edge.length], born = 0.55 * hash(i + 31), age = (go - born) / 0.5;
        if (age <= 0 || age > 1) continue;
        const x = x0 + (hash(i * 3 + 1) - 0.5) * 110 + 16 * Math.sin(age * 6 + i), y = y0 + (hash(i * 7 + 2) - 0.5) * 80 - 150 * age * age - 20 * age, r = (3 + 9 * hash(i + 9) ** 2) * (1 - age * 0.8);
        P.fill([[x, y - r * 1.7, 1], [x + r * 0.7, y, 1], [x, y + r, 1], [x - r * 0.7, y, 1]], { col: age < 0.35 ? [1.6, 1.8, 2.4] : [0.66, 0.8, 1.5], wob: 0, a1: 1 - 0.4 * age });
      }
      edge.forEach(([x, y], i) => {
        const g = clamp(go * 1.7 - 0.6 * hash(i + 3));
        if (g <= 0) return;
        P.fill(ring(x, y, 22 * g, 34 * g, 10), { col: [0.45, 0.62, 1.3], add: 0.8, soft: 22, a1: 0.8, wob: 9 });
        for (let j = 0; j < 9; j++) {
          const a = (go * 1.6 + hash(i * 11 + j)) % 1, k = g * (1 - a * 0.7), px = x + (hash(i + j * 7) - 0.5) * 90 + 14 * Math.sin(a * 7 + j), py = y - 190 * a * g - 30 * hash(j);
          const r = (2 + 6 * hash(i * 5 + j) ** 2) * k;
          P.fill(ring(px, py, r * 3, r * 3.6, 10), { col: [0.35, 0.5, 1.1], add: 1, soft: r * 2.6, wob: 0 });
          P.fill([[px, py - r * 1.9, 1], [px + r * 0.8, py, 1], [px, py + r * 1.2, 1], [px - r * 0.8, py, 1]], { col: [1.5, 1.7, 2.3], wob: 0 });
        }
      });
      // wisps of the hair lifting off
      if (go > 0.2) for (let i = 0; i < 5; i++) { const x = [440, 540, 660, 780, 860][i], y = [120, 10, -30, 20, 140][i]; blade(P, [[x, y - 70 * go - 20 * i % 3], [x + (x - 640) * 0.1, y - 130 * go - 60], 20 * (1 - go * 0.6), 8], { pal: ["#cfe0ff", "#9fbaf0", "#7c93dc", "#6075c0"], ink: 0, t, i }); }
    });
  }, cam);
  return { ...LOOK, bloom: 0.6 + 0.5 * go, knee: 0.9, sat: 0.95 };
}
