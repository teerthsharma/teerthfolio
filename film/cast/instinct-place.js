// The instinct film's one huge place and its two pup shots. Exports opening 0.00-1.00, erupt 6.50-7.65, home 17.15-18.60, and
// line and after from instinct-place-2.js. load(F) after F.loadPlates("pr-nemo-relay-481").
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";
import { PUP } from "./still-flame-change.js";
import { load as homeShader } from "./still-flame-hands-close-2.js";
import * as C from "./still-flame-set-2.js";
import * as M from "./still-flame-mountain-close.js";
import { BLACK, LOOK, SILVER, figure, parts } from "./instinct-place-2.js";

export { line, after } from "./instinct-place-2.js";

const { NIGHT, cels, motes, oval, ring, sky, posts, full } = M;

// the island's own frame, untouched
const PLATE = glsl`
uniform sampler2D uTex;
void main() { vec2 uv = sheet() / vec2(1280, 720); uv.y = 1. - uv.y; o = vec4(texture(uTex, uv).rgb, 1); }`;

// the column of light. uB: centre x, the floor line, half width. uK: strength
const COLUMN = glsl`
void main() {
  vec2 p = sheet(); float x = p.x - uB.x, h = uB.y - p.y;
  float n = fbm(vec2(p.x * .022, p.y * .007 + uT * 3.2)) - .5;
  float w = uB.z * (1. + .85 * exp(-max(h, 0.) / 60.)) * (1. + .5 * (fbm(vec2(p.y * .011 + uT * 3.6, sign(x) * 3.)) - .5));
  float d = abs(x) - w - 40. * n;
  float body = smoothstep(1.5, -1.5, d) * smoothstep(-22., 4., h + 26. * n);
  float s = fbm(vec2(x * .06, p.y * .0042 + uT * 4.6));
  vec3 c = mix(vec3(.2, .24, .68), vec3(.36, .52, .98), step(.46, s));
  c = mix(c, vec3(.74, .86, 1.), step(.6, s));
  c = mix(c, vec3(1.1, 1.18, 1.32), smoothstep(-.5 * w, -.62 * w, d + 22. * n));
  c = mix(c, vec3(.9, .95, 1.), smoothstep(8., 5., abs(d + 7.)));
  float sheath = smoothstep(24., 21., d - 56. * n) * (1. - body) * step(0., h);
  vec3 glow = vec3(.12, .17, .62) * exp(-max(d, 0.) / 120.) * smoothstep(-90., 30., h);
  o = vec4((c * body + vec3(.24, .15, .62) * sheath * .85 + glow * (1. - body)) * uK, (body + sheath * .85) * uK);
}`;

// the night's cloud cut in two down the line the beam took. uB: centre x, the horizon, half width there, how fast it widens upward
const SPLIT = glsl`
void main() {
  vec2 p = sheet(); float cx = uB.x, h = uB.y - p.y;
  if (h < 0.) { o = vec4(0); return; }
  vec2 q = p + 90. * (vec2(fbm9(p * .012), fbm9(p * .012 + 5.)) - .5) + vec2(46. * (fbm(vec2(p.y * .028, step(uB.x, p.x) * 9. - uT * .2)) - .5), 0);
  float wide = uB.z + h * uB.w, side = sign(q.x - cx), d = abs(q.x - cx) - wide;
  float n = fbm9(vec2(d * .0052 - uT * .05, (h - d * .35) * .017 + side * 7.));
  float bank = smoothstep(-2., 2., d), cloud = bank * max(smoothstep(.47, .49, n), smoothstep(110., 60., d + 90. * (n - .5))) * smoothstep(0., 26., h);
  vec3 c = mix(vec3(.028, .02, .088), vec3(.085, .06, .21), step(.55, n));
  c = mix(c, vec3(.19, .24, .6), smoothstep(62., 56., d + 70. * (n - .5)));
  c = mix(c, vec3(.42, .57, .98), smoothstep(28., 24., d + 44. * (n - .5)) * (.4 + .6 * uK));
  c = mix(c, vec3(.9, .96, 1.), smoothstep(10., 7., d + 22. * (n - .5)) * uK);
  float lane = (1. - bank) * smoothstep(0., 40., h);
  vec3 open_ = mix(vec3(.028, .05, .17), vec3(.2, .32, .68), exp(-h / 130.));
  open_ += vec3(.34, .46, .9) * exp(-abs(q.x - cx) / (wide * .22 + 5.)) * exp(-h / 260.) * uK;
  vec2 cell = floor(p / 15.); float r = hash(cell + 3.);
  if (r > .9) open_ += vec3(.75, .84, 1.) * smoothstep(1.8, .4, length((p / 15. - cell - .5) * 15.)) * (r - .9) * 9.;
  o = vec4(c * cloud + open_ * lane, max(cloud, lane));
}`;

export function load(F) {
  M.load(F);
  homeShader(F);
  F.shader("UIP_PLATE", PLATE);
  F.shader("UIP_COLUMN", COLUMN);
  F.shader("UIP_SPLIT", SPLIT);
}

// the film's look, faded in from the island's own picture and out to it again (g 0 is the clean plate)
const look = (g) => ({ bloom: 0.45 * g, knee: mix(1.05, 0.92, g), vig: 0.45 * g, grain: 0.022 * g, fringe: 0.004 * g, sat: mix(1, 1.05, g) });
const FULL = [[-400, -300, 1], [1680, -300, 1], [1680, 1100, 1], [-400, 1100, 1]];
const LIDS = [[616, 594], [665, 596]];
const lids = (P) => { for (const [x, y] of LIDS) { P.line([[x - 9, y], [x, y + 5], [x + 9, y]], [0.8, 2.6, 0.8], "#1f4a34", { wob: 0.2 }); P.line([[x - 8, y + 1.6], [x - 11, y + 4]], [1.4, 0], "#1f4a34"); } };

// ---- 0.00 the pup: the lens comes in, it shuts its eyes, the day goes out behind it and its shadow stands up a man's ------------------
// the ground under the night: a far ridge, snow lying in streaks, glints of ice
function ice(P, a) {
  const ridge = [[0, 336], [120, 298], [230, 320], [330, 276], [450, 316], [560, 292], [700, 324], [820, 280], [930, 312], [1060, 270], [1170, 310], [1280, 286]];
  P.fill([...ridge.map(([x, y]) => [x, y, 1]), [1280, 380, 1], [0, 380, 1]], { col: "#0a0c28", col2: "#16204e", grad: [640, 300, 640, 380], hard: 0.3, a1: 0.85 * a, cut: PUP });
  P.line(ridge.map(([x, y]) => [x, y, 1]), [2, 3, 2], "#4a6ab0", { a1: a, wob: 0.6 });
  for (let i = 0; i < 46; i++) { const y = 388 + 320 * hash(i + 1) ** 1.3, x = 40 + 1200 * hash(i + 7), L = 20 + 90 * hash(i + 3) * (y / 500); P.line([[x, y], [x + L * 0.5, y - 3], [x + L, y + 1]], [0, 1.2 + 3 * hash(i) * (y / 600), 0], i % 3 ? "#5f7cc4" : "#b9d0ff", { a1: 0.6 * a, cut: PUP, wob: 0.8 }); }
  for (let i = 0; i < 170; i++) { const y = 386 + 320 * hash(i + 51), r = 0.7 + 2 * hash(i + 9) ** 3 * (y / 500), x = 360 + 560 * hash(i + 31); P.fill([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], { col: "#cfe0ff", a1: 0.7 * a, cut: PUP, wob: 0 }); }
}
// the pup's shadow on the sand grown into a man's: wild spikes, broad shoulders, the torn gi and its sash
function shadow(P, k, t) {
  const u = 0.36 + 0.64 * k;
  // the light catching the shadow's edge, so it reads on the night ground
  const m = (q, dx, dy) => q.map(([x, y, c]) => [640 + x * 3.2 * u + dx, 642 + y * 2.3 * u + dy, c]);
  const list = parts(t, 0.8);
  for (const [dx, col] of [[-3, "#5d7fd0"], [3, "#5a4fae"]]) for (const q of list) P.fill(m(q, dx, -2.4), { col, a1: k, cut: PUP, wob: 0.3 });
  for (const q of list) P.fill(m(q, 0, 0), { col: "#02030d", col2: "#090f2a", grad: [640, 540, 640, 390], hard: 0.3, wob: 0.3, cut: PUP });
  // the spikes' own creases, the gi's lapels, the whiskers
  for (const q of [[[-14, -103], [-7, -98], [-4, -93]], [[-4, -115], [-2, -103], [1, -96]], [[14, -106], [7, -99], [5, -93]], [[-11, -83], [-2, -68], [0, -53]], [[11, -83], [3, -70]], [[-15, -53], [0, -51], [15, -53]]]) P.line(m(q, 0, 0), [0, 3 * u, 0], "#2c3c86", { a1: k, cut: PUP, wob: 0.3 });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) P.line(m([[s * 9, -88 + 2.2 * i], [s * 17, -89 + 3.4 * i], [s * 23, -86 + 5 * i]], 0, 0), [2 * u, 1.4 * u, 0], "#7f9ee8", { a1: k * 0.8, cut: PUP, wob: 0.3 });
}
const STEPS = [7, 8, 9, 10, 11].map((n) => n / 12);
export function opening(F, t) {
  const d = twos(t), n = STEPS.filter((s) => d >= s - 1e-3).length;
  const zoom = mix(mix(1, 2.9, smooth(0.04, 0.46, t)), 1.9, smooth(0.56, 0.86, t));
  const y = Math.min(mix(mix(360, 590, smooth(0.04, 0.46, t)), 500, smooth(0.56, 0.86, t)), 720 - 360 / zoom), cam = { x: 640, y, zoom };
  F.begin();
  // one drawing of the plate, so that the lids and the cut round the pup stay on it
  F.sky("SFH_HOME", { t, tex: F.plate(0), a: [d >= 6 / 12 - 1e-3 ? 1 : 0, 0, 0], ...cam });
  cels(F, (P) => {
    if (d >= 6 / 12 - 1e-3) lids(P);
    if (!n) return;
    P.fill(FULL, { col: "#12103a", a1: [0.18, 0.36, 0.54, 0.66, 0.74][n - 1], wob: 0, cut: PUP });
    ice(P, n / 5);
    shadow(P, [0.2, 0.45, 0.72, 0.9, 1][n - 1], d);
    P.line(PUP.slice(1, 12), [0, 2.6, 2.6, 2.6, 0], "#8ff4ff", { a1: n / 5, wob: 0.3 });
  }, cam);
  return look(smooth(0.5, 1, t));
}

// ---- 6.50 erupt: his bowed head close and black, the hair lifting; then the whole night and the column -------------------------------
const WIDE = 6.95;
// the profile facing right, bowed: the back hunched high, the neck thick, the blunt muzzle hung low
const BODY = [[40, 800], [96, 560], [190, 430], [330, 356], [440, 344], [500, 300], [516, 232], [570, 176], [650, 156], [728, 178], [790, 232], [830, 296], [856, 330], [906, 352], [952, 384], [978, 420, 1], [968, 446], [938, 470], [948, 494], [916, 520], [850, 532], [794, 522], [760, 540], [774, 590], [842, 634], [866, 800]];
// spikes: root a, root b, the tip hanging, the tip lifted
const SPIKES = [
  [[520, 330], [520, 236], [286, 392], [236, 236]],
  [[514, 270], [556, 192], [298, 262], [292, 92]],
  [[540, 214], [620, 162], [392, 144], [404, 22]],
  [[590, 176], [686, 164], [520, 62], [584, -22]],
  [[650, 158], [744, 190], [700, 56], [760, 12]],
  [[720, 178], [796, 242], [884, 158], [918, 80]],
  [[770, 214], [828, 300], [938, 306], [972, 214]],
  // the lock hanging over the brow
  [[716, 196], [806, 262], [846, 408], [884, 356]],
];
function bowed(P, d, lift) {
  const br = 5 * Math.sin(d * 4.2);
  const body = BODY.map(([x, y, c]) => [x, y + (y < 500 && x < 520 ? -br : 0), c]);
  const spikes = SPIKES.map(([a, b, lo, hi], i) => {
    const s = Math.max(0, Math.min(1, lift * 1.5 - 0.07 * ((i * 3) % 7))), tip = [mix(lo[0], hi[0], s) + (4 + 7 * lift) * Math.sin(d * 9 + i * 2), mix(lo[1], hi[1], s) + (3 + 6 * lift) * Math.cos(d * 8 + i)];
    const bend = (p, k) => [mix(p[0], tip[0], 0.5) + k * (tip[1] - p[1]) * 0.12, mix(p[1], tip[1], 0.5) - k * (tip[0] - p[0]) * 0.12];
    return [a, bend(a, -1), [...tip, 1], bend(b, -0.4), b, [mix(a[0], b[0], 0.5) + 6, mix(a[1], b[1], 0.5) + 60]];
  });
  const all = [body, ...spikes];
  // the light behind catches every edge: silver on the column's side, violet on the other
  for (const [dx, dy, col] of [[-12, -9, "#8fc0ff"], [9, -8, "#6a58c8"]]) for (const q of all) P.fill(q.map(([x, y, c]) => [x + dx, y + dy, c]), { col, wob: 0.5 });
  for (const q of all) P.fill(q, { col: BLACK, ink: BLACK, inkW: 3, wob: 0.4 });
  spikes.forEach((q) => {
    P.line([q[0], q[1], q[2]].map(([x, y]) => [x + 9, y + 9]), [0, 7, 0], "#1e2460", { wob: 0.4 });
    P.line([q[4], q[3], q[2]].map(([x, y]) => [x - 4, y + 10]), [0, 3.4, 0], "#35468f", { wob: 0.4 });
  });
  // the light from behind lies on his back in two hard steps; the muscle of the shoulder and arm drawn in it
  const c = { clip: body };
  P.fill([[20, 800], [96, 560], [190, 430], [330, 352], [444, 340], [504, 290], [520, 226], [580, 170], [560, 226], [532, 312], [470, 378], [352, 396], [236, 470], [170, 580], [136, 800]], { ...c, col: "#141a4e", wob: 0.8 });
  P.fill([[40, 800], [96, 560], [190, 430], [330, 354], [440, 342], [500, 298], [478, 356], [344, 378], [220, 454], [134, 582], [90, 800]], { ...c, col: "#2c3c8e", wob: 0.8 });
  for (const [q, w] of [[[[190, 800], [178, 660], [212, 548], [292, 492], [372, 500]], 8], [[[300, 800], [318, 690], [368, 620]], 6], [[[614, 560], [680, 606], [760, 612], [826, 646]], 8], [[[668, 800], [650, 690], [604, 610], [586, 540]], 6], [[[560, 410], [600, 470], [676, 512], [756, 540]], 5]]) {
    P.line(q, [0, w * 1.5, w, 0], "#232e78", { wob: 0.6 });
    P.line(q.map(([x, y]) => [x - 5, y - 5]), [0, w * 0.45, 0], "#5f7ad0", { a1: 0.8, wob: 0.6 });
  }
  for (let i = 0; i < 70; i++) { const x = 440 + 330 * hash(i + 71), y = 200 + 320 * hash(i + 72); P.line([[x, y], [x - 9 - 8 * hash(i), y + 5 + 8 * hash(i + 1)]], [0, 2.4, 0], i % 4 ? "#1a2262" : "#3c50a8", { ...c, a1: 0.9 }); }
  // what the dark still shows: the torn gi over the shoulder, the blue collar under it, the heavy brow, the shut eye, the mouth
  P.fill([[300, 380, 1], [420, 352], [520, 470], [566, 640], [600, 800, 1], [452, 800, 1], [430, 640], [372, 520, 1], [396, 500, 1], [330, 452, 1]], { col: "#2a0f14", col2: "#140714", grad: [420, 370, 520, 760], wob: 0.6 });
  P.line([[302, 380], [420, 352], [520, 470], [566, 640], [600, 800]], [2, 7, 7, 4], "#a2482a", { wob: 0.6 });
  P.line([[520, 436], [580, 560], [640, 700], [660, 800]], [2, 16, 18], "#111a4a");
  for (let i = 0; i < 12; i++) P.line([[180 + 22 * i, 640 - 17 * i], [150 + 22 * i, 690 - 17 * i]], [0, 4, 0], "#1a1c50", { clip: body });
  P.line([[724, 312], [782, 342], [850, 360]], [4, 24, 8], "#2c3c8e");
  P.line([[728, 300], [784, 328], [850, 348]], [0, 6, 2], SILVER, { a1: 0.9 });
  P.line([[766, 372], [794, 385], [826, 376]], [1, 6, 1], "#6f8ee0", { a1: 0.9 });
  P.line([[946, 466], [900, 474], [856, 488], [828, 506]], [1, 6, 5, 0], "#7f9ae8");
  P.line([[938, 410], [958, 406], [968, 418]], [0, 5, 0], SILVER);
  P.line([[830, 298], [856, 331], [906, 353], [952, 385], [976, 420]], [0, 3, 4, 4, 0], "#d4e6ff");
  for (const [i, q] of [[[872, 430], [930, 474], [956, 536], [962, 604]], [[852, 444], [884, 512], [890, 584], [878, 648]], [[890, 418], [970, 436], [1016, 488], [1036, 556]]].entries()) P.line(q.map(([x, y], k) => [x + k * 2 * Math.sin(d * 5 + i), y]), [5, 3.4, 2, 0], "#cfe2ff", { wob: 0.3 });
  for (const [x, y] of [[868, 436], [886, 446], [854, 452], [902, 432]]) P.fill(oval(x, y, 4, 3.4, 8), { col: "#5f7cc4" });
}
function close(F, t) {
  const d = twos(t), u = ramp(6.5, WIDE, t), lift = smooth(6.5, WIDE, d + 1 / 24), cam = { x: 648, y: 352 - 12 * u, zoom: 1.03 + 0.1 * u * u, roll: -0.025 };
  F.begin(NIGHT);
  sky(F, t, { light: [430, 620], col: "#5a7cff", k: 0.55 + 0.55 * u, horizon: 610, reach: 520, cam });
  F.sky("UIP_COLUMN", { t, b: [372, 820, 30 + 190 * u * u, 0], k: 0.3 + 0.7 * u, blend: "over", ...cam });
  cels(F, (P) => {
    for (let i = 0; i < 26; i++) { const x = 60 + 1160 * hash(i + 2), y = 800 - ((hash(i + 8) * 720 + 260 * (t - 6.5) * (0.4 + hash(i))) % 800); P.line([[x, y + 30 + 150 * u * hash(i + 4)], [x, y]], [0, 2 + 4 * hash(i + 5), 0], "#9fc4ff", { a1: 0.3 + 0.5 * u, wob: 0 }); }
  }, cam);
  cels(F, (P) => bowed(P, d, lift), cam);
  cels(F, (P) => {
    motes(P, t * 1.6, 640, 760, { n: 54, spread: 560, rise: 720, col: [0.6, 1, 1.9], size: 1.5, seed: 33 });
    // grit leaving the ground
    for (let i = 0; i < 12; i++) C.chip(P, 80 + 1120 * hash(i + 41), 760 - (70 + 330 * hash(i + 43)) * u * u, 6 + 17 * hash(i + 44) ** 2, i + d * 2, i + 3, { tones: { dark: "#030209", base: "#0d0a24", lit: "#27215a", hi: "#9ab4ff" } });
  }, cam);
  return { ...LOOK, bloom: 0.55, vig: 0.62, bars: 0.085 };
}
// one flat drawing as it goes up
function burst(F) {
  F.begin(NIGHT);
  F.cels((P) => {
    full(P, "#e4eeff");
    C.rays(P, 640, 520, "#0a0c28", 270, 56, 9);
    P.fill([[470, -60, 1], [810, -60, 1], [760, 470], [960, 600, 1], [320, 600, 1], [520, 470]], { col: "#ffffff", ink: "#2a3ea0", inkW: 14 });
    figure(P, 640, 604, 230, { wind: 3, rim: "#3450c8" });
    P.fill([[-60, 600, 1], [1340, 590, 1], [1340, 800, 1], [-60, 800, 1]], { col: "#0a0c28" });
    for (let i = 0; i < 12; i++) { const a = -0.1 + (i / 11) * 3.35; P.line([[640, 612], [640 + 420 * Math.cos(a), 612 + 90 * Math.sin(a)], [640 + 900 * Math.cos(a + 0.05), 612 + 210 * Math.sin(a + 0.05)]], [15, 7, 0], "#e4eeff"); }
  }, { x: 640, y: 360, zoom: 1.04 });
  return { bloom: 0.25, knee: 0.95, vig: 0.25, grain: 0.04, fringe: 0.006, sat: 1, bars: 0.085 };
}
function wide(F, t) {
  const d = twos(t), age = t - WIDE, out = outCubic(ramp(WIDE, WIDE + 0.42, t));
  const cam = { x: 640, y: mix(470, 356, out), zoom: mix(1.55, 1.0, out) + 0.03 * ramp(WIDE, 7.65, t) };
  F.begin(NIGHT);
  sky(F, t, { light: [640, 470], col: "#6684ff", k: 1.15, horizon: 440, reach: 470, cam });
  cels(F, (P) => ring(P, 640, 552, 470, 96, { lamp: 1, flameX: 640 }), cam);
  F.sky("UIP_COLUMN", { t, b: [640, 566, mix(120, 60, outCubic(age / 0.3)), 0], k: 1, blend: "over", ...cam });
  cels(F, (P) => {
    P.fill(oval(640, 566, 300, 60), { col: [0.25, 0.45, 1.3], add: 1, soft: 60, a1: 0.6, wob: 0 });
    for (let i = 0; i < 3; i++) { const r = ((age * 640 + i * 190) % 570); C.ring(P, 640, 566, 60 + r, 9 * (1 - r / 600), "#c8dcff", 0.9 * (1 - r / 600), 0.21); }
    // stones torn off the floor and going up
    for (let i = 0; i < 44; i++) {
      const s = i % 2 ? 1 : -1, x = 640 + s * (100 + 500 * hash(i + 3) ** 1.2), v = 90 + 300 * hash(i + 7), y = 610 - 140 * hash(i + 5) - v * (0.2 + age) * (1.2 - 0.5 * hash(i + 9)), r = 4 + 26 * hash(i + 11) ** 3;
      P.line([[x, y + r * 4], [x, y]], [0, r * 0.4, 0], "#7fa4ff", { a1: 0.6, wob: 0 });
      C.chip(P, x, y, r, i + d * 3 * (hash(i) - 0.5), i + 4, { tones: { dark: "#05030f", base: "#14103a", lit: "#3a3488", hi: "#c4dcff" } });
    }
    // him: a small black shape against it
    P.fill(oval(640, 570, 46, 8), { col: "#010006", a1: 0.9, soft: 2 });
    figure(P, 640, 570, 112, { t: d, wind: 2.4 });
    motes(P, t * 1.8, 640, 600, { n: 80, spread: 330, rise: 520, col: [0.6, 1, 1.9] });
  }, cam);
  sky(F, t, { light: [640, 520], col: "#4f66e0", k: 0.8, horizon: 470, reach: 380, near: true, cam });
  cels(F, (P) => { posts(P, 14 * ramp(WIDE, 7.65, t), "#9ab8ff"); motes(P, t * 1.4, 640, 760, { n: 14, spread: 620, rise: 500, col: [0.6, 1, 1.9], size: 2.6, seed: 91 }); }, cam);
  return { ...LOOK, bloom: 0.6, flash: age < 0.15 ? 0.2 : 0, flashC: [0.8, 0.88, 1] };
}
export const erupt = (F, t) => (t < WIDE - 1e-3 ? close(F, t) : t < WIDE + 1 / 12 - 1e-3 ? burst(F) : wide(F, t));

// ---- 17.15 home: the pup, the last motes leaving it, the lens falling back; from 17.80 the untouched plate ----------------------------
export function home(F, t) {
  if (t >= 17.8 - 1e-3) {
    F.begin();
    F.sky("UIP_PLATE", { t, tex: F.plate(t - 17.2) });
    return look(0);
  }
  const u = smooth(17.2, 17.78, t), cam = { x: 640, y: mix(592, 360, u), zoom: mix(2.45, 1, u) };
  const lid = 1 - smooth(17.36, 17.52, twos(t)), g = 1 - smooth(17.2, 17.7, t), d = twos(t);
  F.begin();
  F.sky("SFH_HOME", { t, tex: F.plate(t < 17.5 ? 0 : t - 17.2), a: [lid, 0, 0], ...cam });
  cels(F, (P) => {
    if (lid > 0.5) lids(P);
    // the night lifting off the island
    if (g > 0) P.fill(FULL, { col: "#140c66", a1: g * g * 0.68, wob: 0, cut: PUP });
    P.line(PUP.slice(1, 12), [0, 3, 3, 3, 0], "#b4d8ff", { a1: g, wob: 0.3 });
    // the last of him, rising off the pup and gone
    const gone = 1 - smooth(17.55, 17.76, t);
    for (let i = 0; i < 46; i++) {
      const k = (t - 17.15) * (0.9 + hash(i + 1)) + 0.25 * hash(i + 2);
      const x = 640 + 120 * (hash(i + 3) - 0.5) * (1 + 1.6 * k) + 8 * Math.sin(d * 6 + i), y = 625 - 70 * hash(i + 4) - 250 * k * k - 40 * k, r = (1.2 + 4 * hash(i + 5) ** 2) * gone * Math.max(0, 1 - k * 0.55);
      if (r < 0.3) continue;
      P.fill(oval(x, y, r * 2.4, r * 3, 10), { col: [0.25, 0.5, 1.4], add: 1, soft: r * 2.2, a1: 0.18, wob: 0 });
      P.fill(oval(x, y, r, r * 1.7, 8), { col: i % 4 ? "#dcecff" : "#8fbcff", wob: 0 });
      P.line([[x, y + r * 9], [x, y]], [0, r * 0.9, 0], "#8fbcff", { a1: 0.6, wob: 0 });
    }
  }, cam);
  return look(g);
}
