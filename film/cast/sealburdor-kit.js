// Sealbus Sealburdor's film: what the shots share. Palette and looks, the light on the hero, the library, candles, glasses of silver light,
// the night sea, the held portrait. The hero is sealburdor.js, the serpent sealburdor-enemy.js.
import { below, gleam, oval, sealburdor, spark, star, TIP } from "./sealburdor.js";
import { loadSerpent, lurk } from "./sealburdor-enemy.js";
import { loadKit, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { glsl } from "../gl.js";
import { camera } from "../film.js";
import { mix } from "../painter.js";

export const LOOK = { bloom: 0.5, knee: 0.94, vig: 0.4, grain: 0.026, fringe: 0.003, bars: 0.06, sat: 1.05 };
export const CLEAN = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 };
export const PUP = [650, 592]; // the pup's middle in the plates, sheet px
export const GOLD = [0.9, 0.62, 0.25], COLD = [0.35, 0.55, 1.2];

// ---- the light: what was drawn goes to its own sheet, then takes one hard key from the wand, a blue shadow and two rims ----------------
const LIGHT = glsl`
uniform sampler2D uTex;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720);
  vec4 h = texture(uTex, vUv); vec3 c = h.rgb / max(h.a, 1e-4);
  vec2 d = uB.xy - p; float r = length(d); vec2 dir = d / max(r, 1.);
  float edge = uB.z + 46. * sin((p.y - 80.) * .0105) - (p.y - 330.) * .1 + 26. * (fbm(p * .021) - .5);
  float dark = smoothstep(-2.5, 2.5, p.x - edge);
  vec3 lit = c * vec3(1.13, .98, .8) * mix(1.12, .82, smoothstep(80., 560., r)) + vec3(.07, .03, 0) * smoothstep(420., 40., r);
  vec3 sh = c * vec3(.37, .27, .58) + vec3(.016, .006, .045);
  float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
  float silver = smoothstep(.45, .3, (mx - mn) / max(mx, 1e-3)) * smoothstep(.25, .45, mx);
  sh = mix(sh, c * vec3(.54, .64, .76), silver);
  c = mix(lit, sh, dark * uB.w);
  c *= mix(1., .5, smoothstep(520., 760., p.y));
  vec2 px = vec2(1. / 1280., -1. / 720.);
  float key = h.a * (1. - texture(uTex, vUv + dir * 9. * px).a);
  float back = h.a * (1. - texture(uTex, vUv + vec2(10., -5.) * px).a) * smoothstep(edge - 60., edge + 120., p.x);
  c += vec3(1.5, .9, .32) * key * (1. - dark * .8) * uK + vec3(.3, .62, 1.5) * back * uK;
  o = vec4(c * h.a, h.a);
}`;
// cam as for F.cels; key: the light's point on the drawing; edge: where on the screen the face falls into shadow
export function light(F, draw, cam, { key = TIP, edge = 690, deep = 1, rim = 1 } = {}) {
  draw(F.P); F.g.clear(F.own); F.P.flush(F.own, camera({ sx: F.jolt[0], sy: F.jolt[1], ...cam }));
  const m = camera(cam), x = m[0] * key[0] + m[3] * key[1] + m[6], y = m[1] * key[0] + m[4] * key[1] + m[7];
  F.sky("SB_LIGHT", { tex: F.own, b: [x, y, edge, deep], k: rim, blend: "over" });
}

// ---- the round library on the rock: shelves up into the dark, a glass with a thread of light on every one, a window on the sea ---------
const LIBRARY = glsl`
// uA.rgb the pool of candle light, uA.a how strong; uB.x the share of dead glasses, uB.yz the pool's centre, uB.w all are dead right of it
float book(float v, float lo, float hi) { return smoothstep(lo - .006, lo + .006, v) * smoothstep(hi + .006, hi - .006, v); }
void main() {
  vec2 p = sheet(); float up = 690. - p.y;
  float x = (p.x - 640.) * (1. + up * .00042), th = atan(x / 820.), h = up * cos(th) / 820. * 5.2, a = th * 5.2;
  float S = .78, row = floor(h / S), v = h - row * S;
  float bay = a / 2.15, post = abs(fract(bay + .5) - .5) * 2.15;
  vec3 c = vec3(.016, .014, .04) * (.7 + .6 * fbm(p * .02));
  // spines
  float w = a / .105 + 17. * hash(vec2(row, 3.)), i = floor(w), f = fract(w), n = hash(vec2(i, row));
  float tall = .34 + .3 * hash(vec2(i + 7., row));
  vec3 leather = n < .25 ? vec3(.21, .05, .08) : n < .5 ? vec3(.05, .09, .21) : n < .72 ? vec3(.16, .1, .05) : n < .88 ? vec3(.05, .12, .11) : vec3(.11, .06, .17);
  float spine = book(v, .09, .09 + tall) * smoothstep(.04, .12, f) * smoothstep(.96, .88, f);
  c = mix(c, leather * (.55 + .9 * smoothstep(.1, .9, 1. - f)), spine);
  c += vec3(.45, .3, .1) * spine * (book(v, .14, .158) + book(v, .09 + tall - .09, .09 + tall - .072)) * step(.4, hash(vec2(i, row + 9.)));
  // shelf board and its lit lip
  c = mix(c, vec3(.075, .04, .03) * (.7 + fbm(vec2(a * 9., h * 40.))), book(v, -.02, .09));
  c += vec3(.55, .3, .09) * book(v, .072, .09) * (.5 + .5 * noise(vec2(a * 6., row)));
  // glasses: a niche cleared among the books for each
  float g = a / .46 + 5. * hash(vec2(row, 8.)), j = floor(g); vec2 q = vec2((fract(g) - .5) * .46, v - .09);
  vec3 halo = vec3(0);
  if (hash(vec2(j, row + 2.)) < .62) {
    float body = length((q - vec2(0, .125)) * vec2(1., .93)) - .105, neck = max(abs(q.x) - .034, abs(q.y - .26) - .07), d = min(body, neck);
    float dead = max(step(hash(vec2(j + 3., row)), uB.x), step(uB.w, p.x)), flick = .8 + .2 * sin(uT * 3. + 9. * hash(vec2(j, row)));
    c = mix(c, vec3(.02, .022, .05), smoothstep(.16, .12, abs(q.x)) * book(v, .09, .5));
    vec3 glass = mix(vec3(.07, .15, .3), vec3(.11, .11, .12), dead);
    float th1 = abs(q.x - .032 * sin(q.y * 44. + uT * 2.4 + j)) - .006, live = (1. - dead) * flick;
    glass += vec3(1.1, 1.5, 2.1) * smoothstep(.008, 0., th1) * book(q.y, .045, .21) * live + vec3(.12, .25, .5) * exp(-max(th1, 0.) * 40.) * live;
    glass += vec3(.5, .62, .8) * smoothstep(.016, 0., abs(d + .018)) * step(q.x, -.02) * (1. - .6 * dead);
    c = mix(c, glass, smoothstep(.006, -.004, d));
    c = mix(c, vec3(.3, .18, .08), smoothstep(.006, -.002, max(abs(q.x) - .042, abs(q.y - .345) - .022)));
    c += vec3(.35, .46, .72) * smoothstep(.008, 0., abs(d)) * (1. - .6 * dead);
    halo = vec3(.09, .19, .4) * exp(-max(d, 0.) * 17.) * live * step(0., d);
  }
  c += halo;
  // stone pilasters between the bays
  float stone = smoothstep(.17, .15, post);
  vec3 rock = vec3(.075, .07, .12) * (.55 + .9 * fbm(vec2(a * 7., h * 7.))) * (.45 + .75 * smoothstep(.17, -.1, fract(bay + .5) * 2. - 1.));
  rock *= 1. - .5 * smoothstep(.02, 0., abs(fract(h / .39) - .5) * .39);
  c = mix(c, rock, stone);
  c += vec3(.14, .18, .4) * smoothstep(.02, 0., abs(post - .155));
  // up into the dark, haze between
  c *= mix(1., .12, smoothstep(1.6, 4.8, h));
  c = mix(c, vec3(.028, .035, .1), .38 + .25 * fbm(p * .004 + vec2(uT * .02, 0.)));
  // the tall window: moon, and the sea heaving under it
  vec2 m = p - vec2(1138, 250); float arch = m.y < -100. ? length((m - vec2(0, -100)) * vec2(1., .82)) - 86. : max(abs(m.x) - 86., m.y - 190.);
  if (arch < 16.) {
    vec3 sky = mix(vec3(.05, .09, .27), vec3(.16, .3, .56), smoothstep(-200., 90., m.y)) + vec3(.05, .07, .12) * smoothstep(.5, .8, fbm(m * vec2(.012, .04) + 4.));
    float md = length(m - vec2(8, -86)); sky += vec3(1.25, 1.3, 1.35) * smoothstep(34., 31., md) * (.75 + .25 * fbm(m * .07)) + vec3(.2, .3, .55) * exp(-md / 55.);
    float sea = m.y - 76. - 12. * sin(m.x * .045 + uT) - 7. * sin(m.x * .11 - uT * 1.7);
    vec3 water = vec3(.015, .05, .13) + vec3(.35, .5, .75) * smoothstep(.6, .85, noise(vec2(m.x * .06 + uT, m.y * .28))) * exp(-abs(m.x - 8.) / 45.) + vec3(.2, .34, .55) * smoothstep(5., 0., sea);
    sky = mix(sky, water, step(0., sea));
    float bars = min(abs(m.x), abs(mod(m.y + 40., 112.) - 56.));
    sky *= smoothstep(2.5, 5., bars);
    c = mix(sky, vec3(.09, .085, .15) * (.6 + .8 * fbm(p * .06)), smoothstep(-1., 1., arch));
    c += vec3(.2, .3, .6) * smoothstep(3., 0., abs(arch));
  }
  c += vec3(.02, .04, .11) * exp(-max(arch, 0.) / 90.) * step(0., arch);
  // candle gold pooled round the wand
  float pool = exp(-length((p - uB.yz) * vec2(1., 1.15)) / 300.);
  c = c * (1. + uA.rgb * pool * 1.7 * uA.a) + uA.rgb * pool * pool * .09 * uA.a;
  o = vec4(c * uK, 1);
}`;
export const library = (F, t, { pool = [330, 240], warm = 1, dead = 0, edge = 1e4, dim = 1, ...cam } = {}) => F.sky("SB_LIBRARY", { t, a: [1, 0.6, 0.22], aa: warm, b: [dead, pool[0], pool[1], edge], k: dim, ...cam });

// a candle hanging in the air, its flame leaning toward `to`; blur for the ones close to the lens
export function candle(P, x, y, s, to, t, { blur = 0, i = 0, wax = ["#f4ddae", "#6d4a5a"] } = {}) {
  const yy = y + 5 * Math.sin(t * 1.7 + i * 2.1), soft = blur || undefined, ink = blur ? {} : { ink: INK, inkW: 3 };
  const w = 11 * s, H = 62 * s, lean = Math.max(-0.75, Math.min(0.75, (to[0] - x) / 520)), fl = 1 + 0.12 * Math.sin(t * 13 + i);
  const at = (u, v) => [x + lean * u * fl * 30 * s + v * w, yy - 4 * s - u * 34 * s * fl];
  P.fill([[x - w, yy, 1], [x, yy + 4 * s], [x + w, yy, 1], [x + w, yy + H, 1], [x - w, yy + H * 0.94, 1]], { col: wax[0], col2: wax[1], grad: [x - w, yy, x + w, yy + H], hard: 0.55, soft, ...ink });
  P.line([[x - w * 0.5, yy + 2], [x - w * 0.55, yy + H * 0.3]], [w * 0.6, 0], "#fff1cf", { soft });
  P.line([[x, yy], at(0.2, 0)], [2.4 * s, 1.6 * s], "#2a1410");
  P.fill(oval(x + lean * 10 * s, yy - 18 * s, 34 * s), { col: [0.75, 0.36, 0.08], add: 1, soft: 34 * s, wob: 0 });
  P.fill([at(0, 0), at(0.2, -0.75), at(0.55, -0.45), at(1.05, 0), at(0.5, 0.55), at(0.18, 0.7)], { col: [2.4, 1.15, 0.25], soft: blur ? blur : 1, wob: 0.6 });
  P.fill([at(0.08, 0), at(0.22, -0.34), at(0.55, 0), at(0.22, 0.34)], { col: [3, 2.7, 1.8], soft: blur ? blur : 1.5, wob: 0 });
}

// ---- a glass with a thread of silver light in it, standing on its foot at (x, y); live 0 is dead grey --------------------------------------
export function jar(P, x, y, s, live, t, { i = 0 } = {}) {
  const at = (u, v) => [x + u * s, y + v * s];
  if (live > 0.02) P.fill(oval(x, y - 48 * s, 92 * s), { col: [0.08 * live, 0.18 * live, 0.45 * live], add: 1, soft: 86 * s, wob: 0 });
  const bulb = [at(-16, -100), at(16, -100), at(16, -80), at(40, -62), at(46, -34), at(38, -8), at(20, 0), at(-20, 0), at(-38, -8), at(-46, -34), at(-40, -62), at(-16, -80)];
  P.fill(bulb, { col: live > 0.3 ? "#3f6cae" : "#55565f", col2: live > 0.3 ? "#14234e" : "#25262e", grad: [...at(-30, -70), ...at(30, 0)], hard: 0.4, ink: INK, inkW: Math.max(1.6, 3.6 * s), a1: 0.9, wob: 0.2 });
  P.line([at(-34, -52), at(-38, -30), at(-30, -14)], [0, 6 * s, 0], live > 0.3 ? [1, 1.3, 1.8] : "#a3a4ae", { wob: 0 });
  P.fill([at(-18, -114), at(18, -114), at(16, -99), at(-16, -99)], { col: "#a87842", col2: "#47281a", grad: [...at(-16, -108), ...at(16, -102)], ink: INK, inkW: Math.max(1.4, 3 * s) });
  const th = Array.from({ length: 9 }, (_, j) => at(13 * Math.sin(j * 1.5 + t * 4 + i * 2), -14 - j * 9));
  if (live > 0.02) { P.line(th, [10 * s, 8 * s, 0], [0.25 * live, 0.55 * live, 1.3 * live], { add: 1, soft: 8 * s, wob: 0 }); P.line(th, [3, 6 * s, 0], [1.9 * live, 2.3 * live, 2.8 * live], { wob: 0 }); }
  else P.line(th, [0, 2.4 * s, 0], "#7a7b86", { wob: 0 });
}
export const shelf = (P, y, x0, x1) => { P.fill([[x0, y, 1], [x1, y, 1], [x1, y + 26, 1], [x0, y + 26, 1]], { col: "#5c3a24", col2: "#1d0f10", grad: [640, y, 640, y + 26], ink: INK, inkW: 3 }); P.line([[x0, y + 2], [(x0 + x1) / 2, y + 2], [x1, y + 2]], 3, "#e0a85c", { wob: 0.3 }); };
// a bright thread flying from a to b, k how far along it is; lift bows it
export function thread(P, a, b, k, t, { lift = 90, w = 7, col = [1.9, 2.3, 2.8], halo = [0.25, 0.55, 1.3], tail = 0.6, i = 0 } = {}) {
  if (k <= 0 || k >= 1 + tail) return;
  const q = Array.from({ length: 22 }, (_, j) => { const u = Math.max(0, Math.min(1, k - tail * (1 - j / 21))); return [mix(a[0], b[0], u) + 14 * Math.sin(u * 17 + t * 9 + i) * Math.sin(3.14 * u), mix(a[1], b[1], u) - lift * Math.sin(3.14 * u)]; });
  P.line(q, [0, w * 1.6, w * 2], halo, { add: 1, soft: w * 1.4, wob: 0 });
  P.line(q, [0, w * 0.7, w], col, { wob: 0 });
  P.fill(oval(q[21][0], q[21][1], w), { col, soft: w, wob: 0 });
}

// ---- the night sea. uB: horizon y, moon x, moon y, how high the water stands (0..1) ------------------------------------------------------
const SEA = glsl`
void main() {
  vec2 p = sheet(); float h = uB.x, t = uT;
  vec3 c = mix(vec3(.012, .022, .085), vec3(.075, .16, .36), smoothstep(h - 520., h, p.y));
  c += vec3(.06, .09, .16) * smoothstep(.45, .8, fbm(p * vec2(.004, .013) + vec2(t * .05, 0.)));
  vec2 st = floor(p / 7.); c += step(.9965, hash(st)) * step(p.y, h) * (.5 + .5 * sin(t * 5. + st.x)) * vec3(.7, .8, 1.);
  vec2 m = p - uB.yz; float r = length(m);
  c += vec3(1.2, 1.25, 1.3) * smoothstep(56., 53., r) * (.7 + .3 * fbm(m * .05)) + vec3(.16, .26, .52) * exp(-r / 110.);
  if (p.y > h) {
    float d = (p.y - h) / (720. - h), z = 40. / (p.y - h + 8.);
    vec2 w = vec2((p.x - 640.) * z * .12, z * 9. + t * .7);
    float n = fbm(w + vec2(fbm(w * .5 + t * .2), 0.));
    c = mix(vec3(.04, .1, .24), vec3(.006, .022, .07), d);
    c += vec3(.12, .3, .5) * smoothstep(.55, .75, n) * (.4 + .6 * d);
    c += vec3(.8, .9, 1.1) * smoothstep(.6, .82, noise(vec2(p.x * .03 + t, p.y * .25))) * exp(-abs(p.x - uB.y) / (30. + 180. * d));
  }
  // the water standing up at both sides, foam on its lips
  if (uB.w > 0.) for (int i = 0; i < 2; i++) {
    float x = i == 0 ? p.x : 1280. - p.x;
    float top = 760. - uB.w * (700. - x * .9) - 90. * fbm(vec2(x * .012 + float(i) * 9., t * 1.6)) - 50. * sin(x * .02 + t * 4. + float(i));
    float in_ = smoothstep(-6., 6., p.y - top) * smoothstep(640., 300., x + 60. * fbm(vec2(p.y * .02, t)));
    float streak = fbm(vec2(x * .03, p.y * .006 + t * 2.4));
    vec3 wall = mix(vec3(.01, .06, .14), vec3(.08, .36, .52), streak) + vec3(.5, .75, .9) * smoothstep(.62, .8, streak) * .7;
    wall += vec3(.9, 1., 1.15) * smoothstep(44., 0., p.y - top) * (.6 + .5 * noise(p * .08 + t * 6.));
    c = mix(c, wall, in_);
  }
  o = vec4(c * uK, 1);
}`;
export const sea = (F, t, { h = 470, moon = [960, 140], up = 0, dim = 1, ...cam } = {}) => F.sky("SB_SEA", { t, b: [h, moon[0], moon[1], up], k: dim, ...cam });

export const load = (F) => { loadKit(F); loadSerpent(F); F.shader("SB_LIGHT", LIGHT); F.shader("SB_LIBRARY", LIBRARY); F.shader("SB_SEA", SEA); F.own = F.g.target(F.paint.w, F.paint.h); };

// ---- the held portrait: library, the serpent far off, candles leaning to him (lean 0..1), the bust lit, the wand's light ----------------
const CANDLES = [[132, 190, 0.95], [236, 372, 0.62], [70, 468, 0.5], [1010, 420, 0.7], [1214, 500, 0.95], [920, 150, 0.45], [178, 74, 0.45], [468, 70, 0.34]];
export function candles(F, t, to, cam, list = CANDLES) { F.cels((P) => list.forEach(([x, y, s], i) => candle(P, x, y, s, [to[0] + (i % 2 ? 0 : 1) * 1e-3, to[1]], t, { i, blur: s < 0.5 ? 2 : 0 })), cam); }
export function portrait(F, t, o, cam, { edge = 732, k = 0.18, lean = 1, snake = true, wand = true } = {}) {
  library(F, t, { pool: [360, 260], edge: 1040 });
  if (snake) lurk(F, t, { x: 1150, y: 236, s: 0.46 });
  CANDLES.forEach(([x, y, s], i) => F.cels((P) => candle(P, x, y, s, [mix(x, 660, lean), 300], t, { i, blur: s < 0.5 ? 2 : 0 })));
  motes(F, t, GOLD, 40);
  light(F, (P) => P.with(below(k), () => sealburdor(P, { ...o, wand })), cam, { edge });
  F.cels((P) => P.with(below(k), () => { gleam(P, o); if (wand) spark(P, o); }), cam);
  F.cels((P) => { candle(P, 62, 610, 2.3, [mix(62, 640, lean), 300], t, { blur: 11, i: 3 }); candle(P, 1232, 660, 1.7, [mix(1232, 640, lean), 300], t, { blur: 9, i: 5 }); });
}

// ---- the library folded shut: a small plum book with a gilt clasp and a starfish; (x, y) its middle, shut 0..1 the clasp home ----------
export function book(P, x, y, s, shut = 1, { ang = 0 } = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), at = (u, v) => [x + s * (u * c - v * n), y + s * (u * n + v * c)], q = (l) => l.map(([u, v]) => [...at(u, v), 1]), ink = { ink: INK, inkW: Math.max(1.6, 5 * s) };
  P.fill(q([[-92, -56], [100, -62], [108, 56], [-86, 64]]), { col: "#e9dcb8", col2: "#9a8458", grad: [...at(0, -50), ...at(0, 60)], ...ink });
  for (let i = 1; i < 5; i++) P.line([at(-80, 36 + i * 5), at(102, 30 + i * 5)], Math.max(1, 1.6 * s), "#8a7450");
  P.fill(q([[-104, -70], [96, -76], [100, 38], [-100, 46]]), { col: "#8a2f86", col2: "#35103f", grad: [...at(-60, -70), ...at(60, 46)], hard: 0.5, ...ink });
  P.fill(q([[-104, -70], [-80, -71], [-76, 45], [-100, 46]]), { col: "#5a1c62", ...ink });
  for (const [u, v] of [[-58, -52], [72, -56], [-54, 26], [76, 22]]) P.fill(oval(...at(u, v), 7 * s), { col: "#ffd262", ink: INK, inkW: Math.max(1, 2 * s) });
  star(P, ...at(2, -16), 30 * s, { a: ang });
  const k = mix(46, 0, shut);
  P.fill(q([[74 + k, -30], [124 + k, -32], [126 + k, 2], [76 + k, 4]]), { col: "#ffe9a0", col2: "#b7771d", grad: [...at(90 + k, -30), ...at(100 + k, 2)], hard: 0.6, ...ink });
  P.fill(oval(...at(104 + k, -14), 7 * s), { col: "#4a2408" });
}
