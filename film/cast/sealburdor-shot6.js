// Shot 6, 2.6 s. THE BIGGEST HIT. A, HUGE PLACE: the sea stands up round the rock at his call. B: it shuts in a sphere round the serpent and
// shrinks in three wrings to a black marble. C, HAND: his flipper sets it among the dead grey glasses and they go out. Light: moon and gold.
import * as K from "./sealburdor-kit.js";
import { tower } from "./sealburdor-shot2.js";
import { below, gleam, head, hairBack, oval, robe, spark, star, TIP, wand, PLUM_ROBE } from "./sealburdor.js";
import { headSerpent } from "./sealburdor-enemy.js";
import { glint, silk, soft } from "./sealburdor-shot5.js";
import { finger, keep, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { curve, mix, rgb } from "../painter.js";

export const SHUT = 1.2; // seconds into the shot: the sphere closes
const DOWN = 1.8;

// one standing wave, the left one in its own units (curl's middle at 0, 0); side 1 mirrors it
const CREST = [[-330, -106], [-290, -150], [-222, -205], [-150, -248], [-70, -264], [10, -268], [78, -254], [140, -230], [190, -192], [230, -145], [256, -92], [272, -40], [270, 8], [262, 50], [248, 74], [234, 94]];
const SIL = [[-620, 720, 1], [-560, 330], [-440, 40], ...CREST.slice(0, -1), [234, 94, 1], [210, 30], [170, -50], [90, -108], [-10, -124], [-92, -94], [-136, -20], [-130, 72], [-82, 172], [10, 272], [130, 368], [300, 456], [520, 524, 1], [600, 900, 1], [-620, 900, 1]];
const FACE_ = [[560, 900], [300, 458], [130, 368], [10, 272], [-82, 172], [-130, 72], [-136, -20], [-92, -94], [-10, -124], [90, -108], [170, -50], [210, 30], [234, 90]];
const BACK_ = [[-150, 900], [-300, 760], [-460, 580], [-500, 390], [-470, 200], [-400, 40], [-340, -90], [-250, -185], [-120, -252], [60, -262], [180, -196], [250, -92], [250, 60]];
const BANDS = [[0.07, 40, "#4fd2da"], [0.17, 52, "#1494b2"], [0.26, 9, "#d6fbff"], [0.36, 58, "#043a62"], [0.48, 46, "#0d7096"], [0.57, 18, "#3fc0d2"], [0.64, 8, "#c4f2fa"], [0.73, 72, "#04244a"], [0.83, 34, "#0b587e"], [0.91, 12, "#2199b8"]];
const lane = (k) => curve(FACE_.map(([x, y], i) => [mix(x, BACK_[i][0], k), mix(y, BACK_[i][1], k)]), false);
function wave(P, t, x, y, s, side, haze = 0) {
  const c = (hex) => rgb(hex).map((v, i) => mix(v, [0.05, 0.1, 0.26][i], haze));
  P.with((u, v) => [side ? 1280 - x - u * s : x + u * s, y + v * s + side * 26 * s, s], () => {
    const C = { clip: SIL, wob: 0 };
    P.fill(SIL, { col: c("#0d7fa3"), col2: c("#031a40"), grad: [80, -230, -300, 520], hard: 0.25, tex: 0.3, ink: c("#020c24"), inkW: 9 });
    BANDS.forEach(([k, w, col]) => P.line(lane(k), [0, w * 0.55, w, w * 0.9, w * 0.45, 0], c(col), C));
    for (let i = 0; i < 22; i++) {
      const q = lane(0.04 + 0.92 * hash(i + side * 40)), u = (hash(i + 7) + t * (0.7 + 0.5 * hash(i + 3))) % 1, a = Math.floor(u * (q.length - 1)), run = q.slice(a, a + 9);
      if (run.length > 3) P.line(run, [0, 3 + 7 * hash(i + 11), 0], c(i % 3 ? "#8fe8f2" : "#ffffff"), C);
    }
    P.line(FACE_.slice(1), [6, 10, 14, 16, 18, 18, 18, 16, 14, 12, 8, 3], c("#bdf4ff"), C);
    // foam: round scallops along the lip, one outline round the whole bunch
    const puffs = [];
    for (let i = 0; i < CREST.length - 1; i++) for (let j = 0; j < 3; j++) {
      const [ax, ay] = CREST[i], [bx, by] = CREST[i + 1], px = mix(ax, bx, j / 3), py = mix(ay, by, j / 3), L = Math.hypot(px - 40, py) || 1, n = i * 3 + j + side * 50;
      const prof = i < 4 ? 0.3 + 0.2 * i : i > 10 ? 0.9 - 0.1 * (i + j / 3 - 10) : 1, r = (22 + 20 * hash(n + 5) ** 1.5) * prof * (1 + 0.1 * Math.sin(t * 9 + n * 1.7));
      puffs.push([px + ((px - 40) / L) * r * 0.25, py + (py / L) * r * 0.25, r]);
    }
    [[230, 110, 17], [220, 128, 12], [-348, -82, 16]].forEach(([px, py, r], i) => puffs.push([px + 4 * Math.sin(t * 11 + i), py, r]));
    for (const [px, py, r] of puffs) P.fill(oval(px, py, r + 6), { col: c("#062a52"), wob: 0.4 });
    for (const [px, py, r] of puffs) P.fill(oval(px, py, r), { col: c("#ffffff"), col2: c("#8fd8ee"), grad: [px - r * 0.2, py - r * 0.2, px + r * 0.5, py + r], hard: 0.7, wob: 0.4 });
    for (const [px, py, r] of puffs) if (r > 17) P.line([[px - r * 0.55, py + r * 0.1], [px - r * 0.1, py + r * 0.5], [px + r * 0.45, py + r * 0.3]], [0, 4, 0], c("#3f9fc4"), { wob: 0 });
    for (let i = 0; i < 30; i++) {
      const [sx, sy] = CREST[7 + (i % 9)], u = (hash(i + 13 + side) + t * (0.9 + 0.4 * hash(i))) % 1, r = (4 + 11 * hash(i + 21)) * (1 - 0.6 * u);
      const vx = 30 + 90 * hash(i + 2), px = sx + vx * u + 20 * hash(i + 6), py = sy + 70 * u + 380 * u * u;
      P.line([[px, py], [px - vx * 0.11, py - (70 + 760 * u) * 0.11]], [r * 1.3, 0], c(i % 3 ? "#eefcff" : "#9fe6f4"), { wob: 0 });
      P.fill(oval(px, py, r * 0.65), { col: c("#f6feff"), wob: 0 });
    }
  });
}

// uB: centre, radius, how black. A ball of water with what it holds showing through, its rim lit
const BALL = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), d = p - uB.xy; float R = uB.z * (1. + .07 * (fbm(vec2(atan(d.y, d.x) * 3., uT * 4.)) - .5) * (1. - uB.w)), r = length(d), k = r / R;
  vec2 uv = (p + d * (.35 * k * k - .12)) / vec2(1280, 720); uv.y = 1. - uv.y;
  float a = atan(d.y, d.x), swirl = fbm(vec2(cos(a + 5. * k - uT * 7.), sin(a + 5. * k - uT * 7.)) * 2.4 + vec2(k * 3. - uT * 2., 0.));
  vec3 c = texture(uTex, uv).rgb * vec3(.4, .72, .86) + vec3(.01, .12, .22) * k * k;
  c = mix(c, vec3(.03, .42, .58), smoothstep(.46, .6, swirl) * k * k);
  c += vec3(.55, .9, 1.) * smoothstep(.64, .68, swirl) * k;
  c += vec3(.8, 1.1, 1.25) * smoothstep(.86, 1., k) * (.4 + .8 * swirl);
  c += vec3(1.4) * smoothstep(.17, .13, length(d / R - vec2(-.42, -.45))) + vec3(.9) * smoothstep(.07, .045, length(d / R - vec2(-.2, -.66)));
  vec3 m = vec3(.008, .006, .02) + vec3(.09, .06, .22) * smoothstep(.52, .7, swirl) * (1. - k * .5);
  m += vec3(.4, .62, 1.3) * smoothstep(.78, .98, k) * smoothstep(-.3, .9, (d.x * .5 + d.y) / R) + vec3(.2, .3, .7) * smoothstep(.9, 1., k);
  m += vec3(2., 2.3, 2.8) * smoothstep(.2, .15, length((d / R - vec2(-.38, -.42)) * vec2(1., 1.4))) + vec3(1.6, 1.8, 2.4) * smoothstep(.07, .045, length(d / R - vec2(-.62, -.12)));
  vec2 e = d / R - vec2(.1, .14); float lens = abs(e.y) - .17 * max(0., 1. - e.x * e.x / .2);
  m = mix(m, vec3(.7, 1.35, .55), smoothstep(.012, -.012, lens) * step(.05, abs(e.x) + max(abs(e.y) - .12, 0.)));
  c = mix(c, m, uB.w);
  float in_ = smoothstep(1.5, -1.5, r - R), halo = exp(-max(r - R, 0.) / (R * .24 + 10.)) * .6;
  o = vec4(c * in_ + vec3(.22, .58, .95) * halo * (1. - in_), in_ + halo * (1. - in_) * .6);
}`;
const snake = (F, t, x, y, s, wr) => F.cels((P) => {
  const wring = (u, v) => { const dx = u - x, dy = v - y, a = wr * Math.max(0, 1 - Math.hypot(dx, dy) / (520 * s)), c = Math.cos(a), n = Math.sin(a); return [x + dx * c - dy * n, y + dx * n + dy * c]; };
  P.with(wring, () => {
    const body = [[x + 80 * s, y], [x + 220 * s, y + 40 * s + 30 * s * Math.sin(t * 9)], [x + 190 * s, y + 190 * s], [x - 40 * s, y + 200 * s + 20 * s * Math.sin(t * 7)], [x - 250 * s, y + 90 * s], [x - 230 * s, y - 150 * s], [x + 40 * s, y - 250 * s]];
    P.line(body.map(([a, b]) => [a - 6 * s, b - 8 * s]), [150 * s, 140 * s, 110 * s, 80 * s, 50 * s, 30 * s, 0], [0.14, 0.2, 0.6]); P.line(body, [140 * s, 126 * s, 100 * s, 70 * s, 42 * s, 24 * s, 0], "#08050f");
    P.with((u, v) => [x + s * u, y + s * v, s], () => headSerpent(P, t, 1));
  });
});

// his head over the roof, a thick neck down behind it and one full coil round the tower; the tower stands between its two halves
const NECK = [[726, 228], [776, 278], [752, 352], [676, 392], [604, 420], [544, 446], [506, 462]];
const FRONT = [[506, 462], [528, 492], [606, 512], [684, 500], [716, 474]], BEHIND = [[716, 474], [690, 458], [612, 466], [536, 512], [506, 548]], TAIL = [[506, 548], [528, 580], [606, 602], [690, 590], [762, 568], [800, 528], [786, 496]];
function coil(P, t, pts, w, lift) {
  const q = pts.map(([x, y], i) => [x + 4 * Math.sin(t * 8 + i * 1.3 + lift), y + lift + 4 * Math.cos(t * 7 + i)]);
  P.line(q.map(([x, y]) => [x - 3, y - 6]), w.map((v) => v * 1.06), [0.3, 0.46, 1.25], { wob: 0.5 });
  P.line(q, w, "#08050f", { wob: 0.5 });
  P.line(q.map(([x, y]) => [x + 2, y + 6]), w.map((v) => v * 0.45), "#1b1038", { wob: 0.5 });
  const c = curve(q, false);
  for (let i = 4; i < c.length - 3; i += 4) { const [x, y] = c[i], [bx, by] = c[i - 2], L = Math.hypot(x - bx, y - by) || 1, nx = (y - by) / L, ny = (bx - x) / L, r = w[Math.floor((i / c.length) * w.length)] * 0.3; P.line([[x + nx * r, y + ny * r], [x + ((x - bx) / L) * 9, y + ((y - by) / L) * 9], [x - nx * r, y - ny * r]], [0, 3, 0], "#4a3a86", { wob: 0 }); }
}
function serpentRound(F, t, x, y, cam) {
  const at = (u, v) => [640 + (u - 640) * 0.46 - 30, 640 + (v - 560) * 0.46, 0.46], dy = y - 222;
  // at 12.2 the head swings from the left wave to the right one; k is its facing, never edge-on, and the neck follows
  const g = mix(1, -1, smooth(0.52, 0.68, t)), k = Math.sign(g || -1) * Math.max(0.3, Math.abs(g));
  const hx = x - 24 * (1 - k); // turned, it stands clear of the right wave
  const neck = NECK.map(([u, v], i) => [u - ((1 - k) * (u - x) + 24 * (1 - k)) * ([1, 0.85, 0.5, 0.15][i] ?? 0), v + dy * Math.max(0, 1 - i / 3)]);
  F.cels((P) => {
    P.fill(oval(660, 330, 250, 220), { col: [0.05, 0.02, 0.12], add: 0, a1: 0.45, soft: 150, wob: 0 });
    coil(P, t, neck, [70, 78, 74, 68, 62, 58, 56], 0);
    coil(P, t, BEHIND, [52, 46, 44, 44, 42], 0);
    P.with(at, () => tower(P, t));
    coil(P, t, FRONT, [56, 60, 58, 56, 52], 0);
    coil(P, t, TAIL, [42, 46, 44, 36, 26, 14, 0], 0);
    P.with((u, v) => [hx + 0.38 * k * u, y + 0.38 * v, 0.38], () => headSerpent(P, t, 1));
  }, cam);
}
// ---- A: the sea stands up ---------------------------------------------------------------------------------------------------------------
const stand = (P, o) => { hairBack(P, o); robe(P); head(P, o); };
function rise(F, t) {
  const up = outCubic(ramp(0, 0.2, t)), close = inCubic(ramp(SHUT - 0.14, SHUT, t)), d = twos(t);
  const build = smooth(0.2, SHUT - 0.1, t), creep = 76 * build; // the held picture keeps gathering
  const cam = { x: 640, y: mix(318, 352, up), zoom: mix(1.14, 1.01, up) + 0.09 * ramp(0.2, SHUT, t), roll: -0.02 * up };
  K.sea(F, t, { h: 540, moon: [640, 92], up: 0, cam });
  F.cels((P) => { for (const side of [0, 1]) wave(P, t * 0.8 + 3, mix(120, 400, up) + 60 * close, mix(900, 480, up), 0.5, side, 0.55); }, cam);
  serpentRound(F, t, 668, 262 - 40 * up + 60 * close - 34 * build, cam); // the head climbs clear of the closing foam
  F.cels((P) => { for (const side of [0, 1]) wave(P, t, mix(-60, 214, up) + creep + 130 * close, mix(1100, 380, up), mix(0.82, 1.04, up), side); }, cam);
  const lift = outBack(ramp(0.04, 0.26, t)), o = { t: d, open: 0.62, look: [-7, -4], yaw: -0.3, pitch: -0.05, roll: 0.05 };
  const to = (x, y) => [1112 + (x - 640) * 0.47, 500 + (y - 235) * 0.47 + 22 * (1 - lift), 0.47], low = below(0.16);
  const rot = 0.34 * (1 - lift) - 0.2 * close, c = Math.cos(rot), n = Math.sin(rot), arm = (x, y) => [424 + (x - 424) * c - (y - 560) * n - 40, 560 + (x - 424) * n + (y - 560) * c - 90 * lift - 170 * build];
  const tip = to(...low(...arm(...TIP)));
  K.light(F, (P) => P.with(to, () => P.with(low, () => { stand(P, o); P.with(arm, () => wand(P)); })), {}, { key: tip, edge: 1125, rim: 1.4 });
  F.cels((P) => {
    P.with(to, () => P.with(low, () => { gleam(P, o); P.with(arm, () => spark(P, { t, glow: 0.8 + 2 * build + 0.8 * close })); }));
    glint(P, tip, 70 * build, [3, 2.4, 1.2]);
    const slack = 1 - smooth(SHUT - 0.12, SHUT, t);
    silk(P, [tip, [tip[0] - 140, tip[1] - 170], [720, 130], [520, 70], [320, 40]], 3.6 * slack, outCubic(ramp(0.08, 0.36, t)), t, true);
    silk(P, [tip, [tip[0] + 6, tip[1] - 190], [1020, 130], [990, 50]], 3.6 * slack, outCubic(ramp(0.14, 0.4, t)), t + 2, true);
  });
  motes(F, t, [1, 1.5, 2], 70, cam);
  return { ...K.LOOK, bloom: 0.45, knee: 0.97, zoomBlur: 0.07 * ramp(SHUT - 0.14, SHUT, t), tint: [0.95, 1, 1.06] };
}

// ---- B: the sphere ----------------------------------------------------------------------------------------------------------------------
const WRING = [0.27, 0.5, 0.74], SIZE = [318, 222, 134, 34];
function ball(F, t) {
  const a = (t - SHUT) * 1.63, fall = inCubic(ramp(0, 0.24, a)), y = 340;
  const R = WRING.reduce((r, w, i) => mix(r, SIZE[i + 1], outBack(ramp(w - 0.04, w + 0.05, a))), mix(540, SIZE[0], outBack(ramp(0, 0.14, a)))) * (1 - 0.05 * smooth(0, 0.27, a));
  const tight = WRING.reduce((v, w) => v + outCubic(ramp(w - 0.04, w + 0.08, a)), 0) / 3, blow = WRING.reduce((v, w) => v + (a >= w ? Math.exp(-(a - w) * 16) : 0), 0);
  const near = outCubic(ramp(0.76, 0.95, a)), cam = { x: 640, y: mix(360, 344, near), zoom: (1.01 + 0.07 * smooth(0, 1, a) + 0.025 * blow) * (1 + 2.4 * near), roll: 0.03 * tight - 0.02 };
  K.sea(F, t, { h: 556, moon: [1096, 108], up: 0, cam });
  if (fall < 1) F.cels((P) => { for (const side of [0, 1]) wave(P, t * 1.6, 350 + 180 * fall, 340 + 640 * fall, 1.08 - 0.3 * fall, side, 0.15); }, cam);
  snake(F, t * (1 + 2 * tight), 640, y - 8, mix(0.66, 0.035, tight), 4.6 * tight);
  if (!F.air.S6_BALL) F.shader("S6_BALL", BALL);
  F.sky("S6_BALL", { t, tex: keep(F), b: [640, y, R, smooth(0.68, 0.84, a)], blend: "over", ...cam });
  F.cels((P) => {
    const gone = 1 - smooth(0.74, 0.92, a);
    for (let i = 0; i < 5; i++) {
      const g = i * 1.2566 + a * 4.2 + 3 * tight, q = Array.from({ length: 14 }, (_, j) => { const u = j / 13, r = mix(860, R * 1.02, Math.pow(u, 0.6)), w = g + 2.3 * u * u; return [640 + r * Math.cos(w), y + r * 0.8 * Math.sin(w)]; });
      const wd = mix(120, 34, tight) * gone;
      if (wd < 1) continue;
      P.line(q, [0, wd * 1.1, wd, wd * 0.35, 0], "#052a52");
      P.line(q, [0, wd * 0.8, wd * 0.72, wd * 0.24, 0], "#127c9c");
      P.line(q.map(([x, v]) => [x, v - wd * 0.16]), [0, wd * 0.28, wd * 0.3, wd * 0.14, 0], "#8fe4ee");
      P.line(q.map(([x, v]) => [x, v - wd * 0.3]), [0, wd * 0.08, wd * 0.1, 0], "#f4feff");
    }
    for (let i = 0; i < 24; i++) { const g = (i + hash(i)) * 0.2618, u = (hash(i + 9) + a * 2.6) % 1, r0 = R + 30 + 560 * (1 - u), r1 = r0 + 60 + 150 * hash(i + 2); P.line([[640 + r0 * Math.cos(g), y + r0 * Math.sin(g)], [640 + r1 * Math.cos(g), y + r1 * Math.sin(g)]], [0, 5 * u * gone, 0], [1.1, 1.8, 2.3], { wob: 0 }); }
    WRING.forEach((w, i) => { const q = a - w; if (q < 0 || q > 0.3) return; const r = SIZE[i + 1] + 560 * outCubic(q / 0.3), k = 1 - q / 0.3; P.line([...oval(640, y, r, r, 40), [640 + r, y]], 16 * k * k, [1.7, 2.3, 2.8], { wob: 2 }); burst(P, q, 640, y, 26, 760 - 140 * i, "#e8fbff", 31 + i * 7); });
    burst(P, a, 640, y, 46, 900, "#e8fbff", 31);
    if (a > 0.84) glint(P, [640 - R * 0.4, y - R * 0.45], 62 * Math.exp(-(a - 0.84) * 14), [2.2, 2.6, 3]);
  }, cam);
  const z = cam.zoom, mid = 360 + (y - cam.y) * z, rad = (R + 7) * z, gone = 1 - smooth(0.7, 0.84, a);
  if (gone > 0.02) F.cels((P) => {
    const turns = 2.2 + 2.6 * tight, spin = a * 9, pts = [];
    for (let i = 0; i <= 160; i++) { const u = i / 160, lat = mix(1.05, -1.0, u), lon = u * turns * 6.2832 + spin, x = Math.cos(lat) * Math.cos(lon), v = Math.sin(lat) + 0.3 * Math.cos(lat) * Math.sin(lon); pts.push([640 + rad * (x * 0.985 - v * 0.17), mid + rad * (v * 0.985 + x * 0.17), Math.sin(lon)]); }
    const grown = Math.round(160 * outCubic(ramp(0.04, 0.26, a)));
    for (let i = 0, from = 0; i <= grown; i++) if (i === grown || (pts[i][2] > -0.15) !== (pts[from][2] > -0.15)) {
      const run = pts.slice(from, i + 1).map(([x, v]) => [x, v]), front = pts[from][2] > -0.15, w = (front ? 4.6 : 1.8) * gone;
      from = i;
      if (run.length < 2) continue;
      if (front) P.line(run, w * 4, [0.6, 0.3, 0.04], { add: 1, soft: w * 2.6, wob: 0 });
      P.line(run, w, front ? [2.7, 1.9, 0.55] : [1, 0.65, 0.2], { wob: 0 });
      if (front) P.line(run, w * 0.4, [3.2, 3, 2.2], { wob: 0 });
    }
    const end = [pts[0][0], pts[0][1]];
    if (a < 0.72) silk(P, [[1004, 404], [mix(1004, end[0], 0.3), mix(404, end[1], 0.4) + 50], [mix(1004, end[0], 0.7) + 40, end[1] + 30], end], 2.6 * gone, outCubic(ramp(0.04, 0.2, a)), t, true);
  });
  const turn = -1.04 + 0.34 * tight + 0.12 * blow, c = Math.cos(turn) * 0.72, n = Math.sin(turn) * 0.72, at = [1004 - 24 * blow, 404 - 16 * blow];
  const arm = (x, v) => [at[0] + (x - TIP[0]) * c - (v - TIP[1]) * n, at[1] + (x - TIP[0]) * n + (v - TIP[1]) * c, 0.72];
  const enter = outCubic(ramp(0.06, 0.24, a)), in_ = (x, v) => [x + 330 * (1 - enter), v + 120 * (1 - enter)];
  F.cels((P) => P.with(in_, () => { P.with(arm, () => wand(P)); P.fill(oval(...at, 70), { col: [0.8, 0.42, 0.08], add: 1, soft: 68, wob: 0 }); glint(P, at, 62 + 40 * blow, [3, 2.4, 1.2]); }));
  motes(F, t, [1, 1.5, 2], 40);
  return { ...K.LOOK, bloom: 0.55, tint: [0.94, 1, 1.07], zoomBlur: 0.05 * blow };
}

// ---- C: set down among the dead ones -----------------------------------------------------------------------------------------------------
const GLASS = [[128, 2.15, 0.2], [350, 1.7, 0.09], [925, 1.8, 0.1], [1150, 2.25, 0.22]]; // x, size, how long after the touch it goes out
const SHELF = 548, R = 66, BULB = [[-16, -100], [16, -100], [16, -80], [40, -62], [46, -34], [38, -8], [20, 0], [-20, 0], [-38, -8], [-46, -34], [-40, -62], [-16, -80]];
const FUR = { col: "#a7a1af", col2: "#554e64", jag: 4, inkW: 6 };
function marble(P, x, y, shut) {
  P.fill(oval(x, y, R * 2.1), { col: [0.14, 0.2, 0.55], add: 1, soft: R * 2, wob: 0 });
  const q = oval(x, y, R, R, 32);
  P.fill(q, { col: "#05040a", col2: "#2c2656", grad: [x + 14, y + 14, x - 36, y - 40], hard: 0.35, ink: INK, inkW: 5, wob: 0 });
  P.line([[x + R * 0.88, y + R * 0.1], [x + R * 0.62, y + R * 0.62], [x, y + R * 0.88], [x - R * 0.6, y + R * 0.64]], [0, 6, 5, 0], [0.5, 0.75, 1.6], { wob: 0 });
  P.fill(oval(x - 24, y - 26, 16, 11), { col: [2.3, 2.6, 3], wob: 0 }); P.fill(oval(x - 40, y - 6, 4.5), { col: [1.8, 2.1, 2.8], wob: 0 });
  const h = 17 * (1 - shut);
  if (h > 0.8) { const e = [[x - 26, y + 10, 1], [x, y + 10 - h], [x + 34, y + 6, 1], [x + 2, y + 10 + h * 0.7]]; P.fill(e, { col: [0.7, 1.3, 0.55], wob: 0 }); P.fill(oval(x + 3, y + 9, 3.6, h * 0.9), { col: "#031006", clip: e, wob: 0 }); }
}
// his flipper from above, pinching; lift 0 at rest, 1 gone up and out
function hand(P, x, y, lift, front) {
  const at = (u, v) => [x + u + 420 * lift, y + v - 300 * lift];
  const f = (q, w) => finger(P, q.map(([u, v]) => at(u, v)), w, { ...FUR });
  if (!front) return f([[140, -130], [96, -44], [58, -6]], [42, 34, 22]);
  P.fill([at(150, -250), at(330, -330), at(720, -560), at(900, -300), at(520, -130), at(270, -60), at(210, -100)], { col: PLUM_ROBE[0], col2: PLUM_ROBE[1], grad: [...at(330, -360), ...at(480, -120)], hard: 0.6, ink: INK, inkW: 7 });
  P.line([at(300, -250), at(430, -262), at(560, -330)], [0, 13, 0], "#4a1658"); P.line([at(290, -130), at(420, -176), at(540, -200)], [0, 11, 0], "#4a1658");
  star(P, ...at(410, -224), 36, { a: 0.3 }); star(P, ...at(560, -300), 24, { a: 1 });
  P.fill([at(40, -150), at(110, -222), at(204, -244), at(268, -180), at(262, -84), at(184, -52), at(92, -62)], { col: FUR.col, col2: FUR.col2, grad: [...at(90, -190), ...at(240, -70)], hard: 0.6, ink: INK, inkW: 6 });
  P.line([at(146, -252), at(214, -156), at(276, -64)], [30, 36, 30], "#4a2408"); P.line([at(146, -252), at(214, -156), at(276, -64)], [20, 26, 20], "#d8a237"); P.line([at(150, -250), at(218, -158), at(276, -72)], [3, 6, 3], "#fff0b4");
  const fin = [at(104, -212), at(10, -176), at(-60, -118), at(-90, -50), [...at(-78, 2), 1], at(-50, -46), [...at(-26, -36), 1], at(-6, -74), [...at(34, -52), 1], at(56, -88), [...at(108, -54), 1], at(160, -78), at(182, -150)];
  P.fill(fin, { col: FUR.col, col2: FUR.col2, grad: [...at(0, -170), ...at(100, -50)], hard: 0.6, ink: INK, inkW: 6, wob: 0.3 });
  for (const [q, w] of [[[at(108, -176), at(10, -144), at(-50, -84), at(-76, -8)], 6], [[at(126, -146), at(56, -122), at(2, -88), at(-24, -46)], 5], [[at(150, -122), at(104, -108), at(52, -86), at(34, -60)], 4]]) { P.line(q, [0, w, w * 0.6, 0], "#3c3650"); P.line(q.map(([u, v]) => [u - 3, v - 9]), [0, w * 0.7, 0], "#ded9e6"); }
  for (const [u, v, g] of [[-77, -6, 1.75], [-26, -40, 2.0], [34, -56, 2.2]]) P.fill([at(u - 9, v - 8), [...at(u + 13 * Math.cos(g), v + 13 * Math.sin(g)), 1], at(u + 9, v - 8)], { col: "#2b2634", ink: INK, inkW: 2.4 });
}
function setDown(F, t) {
  const q = t - DOWN, a = q < 0.35 ? q : 0.35 + (q - 0.35) * 1.25, land = inCubic(ramp(0, 0.35, a)), lift = smooth(0.46, 0.8, a), x = 640, y = mix(318, SHELF - R, land) - (a < 0.35 ? 0 : 9 * Math.abs(Math.sin((a - 0.35) * 22)) * Math.exp(-(a - 0.35) * 14));
  const cam = { x: 640, y: mix(350, 368, smooth(0.1, 0.5, a)), zoom: 1.02 + 0.09 * smooth(0, 1, a), roll: -0.018 };
  const goes = (i) => smooth(0.35 + GLASS[i][2], 0.41 + GLASS[i][2], a), out = smooth(0.42, 0.7, a), d = twos(t);
  K.library(F, t, { x: 760, y: 360, zoom: 1.9, pool: [640, 560], warm: 0.5 * (1 - out), dead: 0.75 + 0.25 * out, dim: 0.42 - 0.2 * out });
  const o = { t: d, open: 0.42, look: [0, 7], pitch: -0.03, roll: 0.02 };
  soft(F, (P) => { stand(P, o); gleam(P, o); }, { x: 770, y: 318, zoom: 1.6 }, 3, 0.66 - 0.22 * out);
  F.cels((P) => {
    K.shelf(P, SHELF, -90, 1370);
    GLASS.forEach(([jx, s], i) => {
      const q = BULB.map(([u, v]) => [jx + u * s, SHELF + v * s]), live = 1 - goes(i), age = a - 0.35 - GLASS[i][2];
      K.jar(P, jx, SHELF, s, 0, t, { i });
      P.fill(oval(jx, SHELF - 46 * s, 34 * s), { col: [0.11 * live, 0.12 * live, 0.14 * live], add: 1, soft: 32 * s, wob: 0 });
      P.line(Array.from({ length: 6 }, (_, j) => [jx + 11 * s * Math.sin(j * 1.7 + t * 5 + i), SHELF - (14 + j * 12) * s]), [0, 5.5 * s * live, 0], [0.66, 0.68, 0.74], { wob: 0 });
      if (goes(i) > 0) P.fill(q, { col: "#04030a", a1: 0.62 * goes(i), wob: 0.2 });
      if (age > 0 && age < 0.6) P.line(Array.from({ length: 8 }, (_, j) => { const u = j / 7; return [jx + 24 * s * Math.sin(u * 5 + age * 7 + i) * u, SHELF - 114 * s - 200 * u * outCubic(age * 2.2)]; }), [4, 16 * s * (1 - age / 0.6), 0], "#2b2350", { a1: 0.8 * (1 - age / 0.6), soft: 8 });
    });
    P.fill(oval(x, SHELF + 2, 92 * (0.4 + 0.6 * land), 12), { col: "#05040c", a1: 0.75, soft: 9 });
    if (lift < 1) hand(P, x, y, lift, false);
    marble(P, x, y, smooth(0.66, 0.84, a));
    if (lift < 1) hand(P, x, y, lift, true);
    if (a > 0.35) {
      const q = a - 0.35, r = 70 + 560 * outCubic(q / 0.5), k = Math.max(0, 1 - q / 0.5);
      P.line([...oval(x, SHELF, r, r * 0.13, 40), [x + r, SHELF]], 9 * k, [0.9, 1.2, 2.2], { wob: 0 });
      burst(P, q, x, SHELF - 6, 16, 330, "#aab4e8", 9);
      glint(P, [x - 24, y - 26], 90 * Math.exp(-q * 9) + (a > 0.86 ? 60 * Math.max(0, 1 - Math.abs(a - 0.93) * 18) : 0), [2.2, 2.6, 3]);
    }
  }, cam);
  motes(F, t, K.COLD, 16, cam);
  return { ...K.LOOK, vig: 0.44 + 0.3 * out, bloom: 0.5 };
}
export const shot6 = (F, t) => (t < SHUT ? rise(F, t) : t < DOWN ? ball(F, t) : setDown(F, t));
