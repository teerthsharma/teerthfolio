// Shot 6, 2.6 s. THE BIGGEST HIT. A, HUGE PLACE: the sea stands up round the rock at his call. B: it shuts in a sphere round the serpent and
// shrinks in three wrings to a black marble. C, HAND: his flipper sets it among the dead grey glasses and they go out. Light: moon and gold.
import * as K from "./sealburdor-kit.js";
import { tower } from "./sealburdor-shot2.js";
import { below, gleam, head, hairBack, oval, robe, spark, star, TIP, wand, PLUM_ROBE } from "./sealburdor.js";
import { headSerpent, serpent } from "./sealburdor-enemy.js";
import { glint, silk, soft } from "./sealburdor-shot5.js";
import { finger, keep, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

export const SHUT = 0.9; // seconds into the shot: the sphere closes

// one standing wave from each side, curl inward. uB: the curl's middle (left wave; the right is its mirror), size, how far into the haze
const WAVE = glsl`
void main() {
  vec2 P = sheet(); vec4 acc = vec4(0);
  for (int side = 0; side < 2; side++) {
    float sd = float(side);
    vec2 q = vec2(side == 0 ? P.x : 1280. - P.x, P.y + sd * 26. * uB.z), u = (q - uB.xy) / uB.z;
    float r = length(u), th = atan(u.y, u.x), t = uT + sd * 3.7;
    float k = clamp((th + 3.1416) / 4.2, 0., 1.), R1 = mix(286., 160., k * k), R0 = mix(78., 148., k);
    float lip = th < 1.06 ? max(r - R1, R0 - r) : 1e4;
    if (th >= 1.06) lip = 1e4;
    float fy = clamp(u.y / 520., 0., 1.), face = -128. + 470. * fy * fy;
    float body = max(u.x - face, -u.y);
    float back = max(-228. + .46 * max(-u.x - 150., 0.) - u.y, u.x + 150.);
    float d = min(min(lip, body), back);
    float n = fbm(u * .022 + vec2(0., t * 2.2));
    d += (n - .5) * 22.;
    float low = smoothstep(-70., 90., u.y);
    vec2 flow = mix(vec2(r * .06, th * 2.6 - t * 6.), vec2((u.x - face) * .045, u.y * .006 + t * 2.6), low);
    float s1 = noise(flow * vec2(1., .9) + 3.), s2 = noise(flow * vec2(2.7, 1.6) - 9.);
    float thin = mix(smoothstep(150., 0., r - R0), smoothstep(260., 0., face - u.x), low);
    vec3 c = mix(vec3(.012, .085, .23), vec3(.022, .23, .41), smoothstep(.3, .56, s1));
    c = mix(c, vec3(.03, .42, .55), smoothstep(.2, .75, thin + (s1 - .5) * .6));
    c = mix(c, vec3(.28, .82, .85), smoothstep(.68, .9, thin + (s2 - .5) * .5));
    c += vec3(.5, .8, .95) * smoothstep(.66, .69, s2) * smoothstep(.5, .75, s1) * .8;
    c = mix(c, vec3(.006, .045, .15), smoothstep(.36, .33, s1) * .7);
    float crest = smoothstep(-58. - 40. * n, -18., d) * smoothstep(120., -40., u.y + (u.x > 0. ? 0. : u.x * .2));
    float outer = smoothstep(56., 6., R1 - r) * step(th, 1.06) * step(u.y, 20.);
    float foam = smoothstep(.49, .52, fbm(u * .045 - vec2(t * 3., t)) * .7 + outer * .45 * crest) * max(crest, outer * .8);
    foam = max(foam, smoothstep(.5, .54, noise(u * .07 - vec2(t * 4., 0.))) * smoothstep(.66, .95, k) * step(th, 1.06));
    c = mix(c, mix(vec3(.55, .83, .92), vec3(1.05, 1.12, 1.15), smoothstep(.5, .7, noise(u * .09 + t))), foam);
    c += vec3(.35, .7, .95) * smoothstep(16., 5., -d) * (1. - foam);
    c = mix(c, vec3(.004, .012, .05), smoothstep(7., 3.5, abs(d)));
    float in_ = smoothstep(1.5, -1.5, d);
    vec2 g = u / 15. + vec2(-t * 2.4, t * 5.), id = floor(g); vec2 f = fract(g) - .5 - (hash2(id) - .5) * .6;
    float drop = step(.82, hash(id + 7.)) * smoothstep(.2 * hash(id) + .08, .02, length(f)) * smoothstep(110., 6., d) * smoothstep(-2., 6., d) * step(u.y, 120.);
    float a = max(in_, drop);
    c = mix(vec3(.9, 1., 1.08), c, in_);
    c = mix(c, vec3(.05, .1, .26), uB.w);
    acc = vec4(c * a, a) + acc * (1. - a);
  }
  o = acc;
}`;
const wave = (F, t, x, y, s, haze = 0, cam) => { if (!F.air.S6_WAVE) F.shader("S6_WAVE", WAVE); F.sky("S6_WAVE", { t, b: [x, y, s, haze], blend: "over", ...cam }); };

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

// ---- A: the sea stands up ---------------------------------------------------------------------------------------------------------------
const stand = (P, o) => { hairBack(P, o); robe(P); head(P, o); };
function rise(F, t) {
  const up = outCubic(ramp(0.03, 0.42, t)), close = inCubic(ramp(SHUT - 0.22, SHUT, t)), d = twos(t);
  const cam = { x: 640, y: mix(318, 346, up), zoom: mix(1.14, 1.03, up) + 0.07 * ramp(0.4, SHUT, t), roll: -0.02 * up };
  K.sea(F, t, { h: 540, moon: [640, 92], up: 0, cam });
  wave(F, t * 0.8, mix(60, 330, up) + 80 * close, mix(820, 350, up), mix(0.36, 0.62, up), 0.55, cam);
  serpent(F, t, { x: 668, y: 262 - 40 * up + 60 * close, s: 0.36, lick: false }, cam);
  F.cels((P) => P.with((x, y) => [610 + (x - 640) * 0.46, 640 + (y - 560) * 0.46, 0.46], () => tower(P, t)), cam);
  wave(F, t, mix(-60, 224, up) + 140 * close, mix(900, 268 + 30 * close, up), mix(0.8, 1.14, up), 0, cam);
  const lift = outBack(ramp(0.04, 0.26, t)), o = { t: d, open: 0.62, look: [-7, -4], yaw: -0.3, pitch: -0.05, roll: 0.05 };
  const to = (x, y) => [1112 + (x - 640) * 0.47, 500 + (y - 235) * 0.47 + 22 * (1 - lift), 0.47], low = below(0.16);
  const rot = 0.34 * (1 - lift) - 0.2 * close, c = Math.cos(rot), n = Math.sin(rot), arm = (x, y) => [424 + (x - 424) * c - (y - 560) * n - 40, 560 + (x - 424) * n + (y - 560) * c - 90 * lift];
  const tip = to(...low(...arm(...TIP)));
  K.light(F, (P) => P.with(to, () => P.with(low, () => { stand(P, o); P.with(arm, () => wand(P)); })), {}, { key: tip, edge: 1125, rim: 1.4 });
  F.cels((P) => {
    P.with(to, () => P.with(low, () => { gleam(P, o); P.with(arm, () => spark(P, { t, glow: 0.9 + 0.8 * close })); }));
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
  const a = (t - SHUT) * 1.4, fall = inCubic(ramp(0, 0.24, a)), y = 340;
  const R = WRING.reduce((r, w, i) => mix(r, SIZE[i + 1], outBack(ramp(w - 0.04, w + 0.05, a))), mix(540, SIZE[0], outBack(ramp(0, 0.14, a)))) * (1 - 0.05 * smooth(0, 0.27, a));
  const tight = WRING.reduce((v, w) => v + outCubic(ramp(w - 0.04, w + 0.08, a)), 0) / 3, blow = WRING.reduce((v, w) => v + (a >= w ? Math.exp(-(a - w) * 16) : 0), 0);
  const near = outCubic(ramp(0.76, 0.95, a)), cam = { x: 640, y: mix(360, 344, near), zoom: (1.01 + 0.07 * smooth(0, 1, a) + 0.025 * blow) * (1 + 2.4 * near), roll: 0.03 * tight - 0.02 };
  K.sea(F, t, { h: 556, moon: [1096, 108], up: 0, cam });
  if (fall < 1) { wave(F, t * 1.6, 390 + 180 * fall, 300 + 640 * fall, 1.2 - 0.3 * fall, 0.15, cam); }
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
  const a = t - 1.6, land = inCubic(ramp(0, 0.35, a)), lift = smooth(0.46, 0.8, a), x = 640, y = mix(215, SHELF - R, land) - (a < 0.35 ? 0 : 9 * Math.abs(Math.sin((a - 0.35) * 22)) * Math.exp(-(a - 0.35) * 14));
  const cam = { x: 640, y: mix(350, 368, smooth(0.1, 0.5, a)), zoom: 1.02 + 0.09 * smooth(0, 1, a), roll: -0.018 };
  const goes = (i) => smooth(0.35 + GLASS[i][2], 0.41 + GLASS[i][2], a), out = smooth(0.42, 0.7, a), d = twos(t);
  K.library(F, t, { x: 760, y: 360, zoom: 1.9, pool: [640, 560], warm: 0.5 * (1 - out), dead: 0.75 + 0.25 * out, dim: 0.42 - 0.2 * out });
  const o = { t: d, open: 0.42, look: [0, 7], pitch: -0.03, roll: 0.02 };
  soft(F, (P) => { stand(P, o); gleam(P, o); }, { x: 652, y: 306, zoom: 1.6 }, 7, 0.62 - 0.22 * out);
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
  return { ...K.LOOK, flash: 0.3 * (1 - smooth(1.6, 1.72, t)), vig: 0.44 + 0.3 * out, bloom: 0.5 };
}
export const shot6 = (F, t) => (t < SHUT ? rise(F, t) : t < 1.6 ? ball(F, t) : setDown(F, t));
