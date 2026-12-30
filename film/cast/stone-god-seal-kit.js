// What the shots of loop-awakening share: cut times, palette, the sky and the stone floor, gold leaves, the held spray and his back.
import * as H from "./stone-god-seal.js";
import { loadKit as loadHeroKit, oval } from "./hero-kit.js";
import { ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, mixc } from "../painter.js";
import { hash } from "./seal-head.js";

export const AT = [0, 2, 3.2, 4.7, 6.2, 7.9, 9.4, 11.4, 13.05];
export const HOME = 15.2;
export const PUP = [640, 455]; // where the pup sits in the plates
export const INK = "#0a0810", GOLD = "#e8b64a", LIT = [1.9, 1.15, 0.36], AMBER = [2.4, 1.3, 0.2];
export const LOOK = { bloom: 0.5, knee: 0.98, vig: 0.46, grain: 0.028, fringe: 0.002, bars: 0.085, sat: 1.06 };
export { oval };

// uB: sun x, y, how much of a storm
const SKY = glsl`
float pillar(vec2 p, float x, float top, float w, float s) {
  float h = max(0., p.y - top);
  float half_ = w * (.42 + .58 * smoothstep(0., 70., h)) + h * .09 + 34. * (fbm(vec2(p.y * .022, s)) - .5) + 9. * (fbm(p * .09 + s) - .5);
  float cap = top + 34. * pow(abs(p.x - x) / w, 2.) + 16. * (fbm(vec2(p.x * .06, s)) - .5);
  return max(abs(p.x - x - 26. * (fbm(vec2(p.y * .008, s + 3.)) - .5)) - half_, cap - p.y);
}
void main() {
  vec2 p = sheet(), sun = uB.xy;
  float storm = uB.z, d = length(p - sun), a = atan(p.y - sun.y, p.x - sun.x);
  vec3 c = mix(vec3(.008, .04, .075), vec3(.04, .25, .27), smoothstep(0., 640., p.y));
  float cl = fbm(p * vec2(.0032, .011) + vec2(uT * .05, 0.));
  c = mix(c, vec3(.09, .34, .34), .7 * smoothstep(.5, .75, cl));
  c += (vec3(1.1, .6, .14) * (.75 * exp(-d / 95.) + .42 * exp(-d / 330.))) * (1. - .7 * storm);
  c += vec3(1., .66, .24) * .16 * smoothstep(.45, .8, noise(vec2(a * 11., uT * .25))) * exp(-d / 520.) * (1. - storm);
  c = mix(c, vec3(1.9, 1.35, .6), smoothstep(58., 54., d) * (1. - storm));
  for (int L = 0; L < 3; L++) {
    float fl = float(L), near = fl / 2.;
    for (int i = 0; i < 5; i++) {
      float fi = float(i) + fl * 7.;
      float x = -60. + 300. * float(i) + 190. * hash(vec2(fi, 2.)) + 40. * fl;
      float top = 190. + 120. * fl + 190. * hash(vec2(fi, 5.)), w = 30. + 34. * hash(vec2(fi, 9.)) + 16. * fl;
      float s = pillar(p, x, top, w, fi);
      vec3 rock = mix(vec3(.055, .23, .25), vec3(.006, .045, .06), near);
      rock *= .8 + .4 * fbm(p * vec2(.05, .008) + fi);
      float edge = step(0., pillar(p + normalize(sun - p) * (9. - 2. * fl), x, top, w, fi));
      rock = mix(rock, mix(vec3(.55, .42, .18), vec3(1.2, .66, .14), near) * (1. - .7 * storm), edge * exp(-d / 800.));
      c = mix(c, rock, smoothstep(1.2, -1.2, s));
    }
    float m = smoothstep(430. + 90. * fl, 640. + 70. * fl, p.y + 120. * (fbm(p * vec2(.004, .012) + vec2(uT * .08 + fl, fl * 4.)) - .5));
    c = mix(c, mix(vec3(.11, .38, .38), vec3(.03, .15, .18), near), m * .82);
  }
  vec2 q2 = (p - vec2(500., 300.)) / vec2(300., 280.);
  c *= 1. + .34 * exp(-dot(q2, q2)) * (1. - step(.01, storm));
  o = vec4(c * (.94 + .12 * fbm(p * vec2(.4, .06))), 1);
}`;

// ground below the horizon uK: teal water that is stone within uB.z of uB.xy, gold in the seams near the front. uB.w: seam glow
const FLOOR = glsl`
void main() {
  vec2 p = sheet(); if (p.y < uK) discard;
  float z = 520. / (p.y - uK + 40.); vec2 w = vec2((p.x - 640.) * z / 190., z * 2.6);
  float n = fbm(w * vec2(1.6, 5.) + vec2(uT * .25, 0.));
  vec3 water = mix(vec3(.01, .09, .12), vec3(.05, .34, .35), smoothstep(.35, .75, n));
  water += vec3(1.3, .75, .2) * smoothstep(.62, .8, fbm(w * vec2(2.4, 14.) - uT * .3)) * exp(-abs(p.x - 900.) / 260.);
  vec2 g = w * .9, i = floor(g), f = fract(g); float d1 = 9., d2 = 9., id = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(x, y), h = hash2(i + c); float d = length(c + h - f);
    if (d < d1) { d2 = d1; d1 = d; id = h.x; } else if (d < d2) d2 = d;
  }
  float seam = d2 - d1;
  vec3 stone = mix(vec3(.05, .065, .09), vec3(.14, .15, .17), id) * (.75 + .5 * fbm(w * 7.));
  stone *= .55 + .45 * smoothstep(.0, .22, seam);
  float r = length((p - uB.xy) * vec2(1., 2.3)) + 34. * (fbm(p * .03) - .5);
  float lit = smoothstep(.07, .02, seam) * step(.45, hash(i + 3.)) * uB.w * exp(-max(0., uB.z - r) / 420.);
  stone += vec3(2.2, 1.25, .22) * lit;
  vec3 c = mix(water, stone, smoothstep(uB.z + 3., uB.z - 3., r));
  c += vec3(2.4, 1.5, .4) * smoothstep(12., 2., abs(r - uB.z)) * step(4., uB.z);
  c = mix(c, vec3(.05, .2, .22), smoothstep(90., 0., p.y - uK) * step(-100., uK));
  o = vec4(c, 1);
}`;

export async function load(F) { loadHeroKit(F); F.shader("SG_SKY", SKY); F.shader("SG_FLOOR", FLOOR); await F.loadPlates("loop-awakening"); }
export const sky = (F, t, { sun = [985, 236], storm = 0, zoom = 1, x = 640, y = 360 } = {}) => F.sky("SG_SKY", { t, b: [sun[0], sun[1], storm, 0], zoom, x, y });
export const floor = (F, t, { h = 470, x = 640, y = 520, r = 3000, glow = 0, cam = {} } = {}) => F.sky("SG_FLOOR", { t, k: h, b: [x, y, r, glow], ...cam });
export const plate = (F, t, cam = {}) => F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });

// gold leaves adrift, slow; big ones pass near the lens
export function leaves(P, t, n = 9, seed = 0, size = 1) {
  for (let i = 0; i < n; i++) { const u = (hash(i + seed) + t * 0.03 * (0.5 + hash(i + seed + 2))) % 1; H.leaf(P, -80 + 1440 * u, 80 + 560 * hash(i + seed + 5) + 30 * t + 14 * Math.sin(t * 1.5 + i), size * (0.6 + hash(i + seed + 9)), 6.3 * hash(i + seed + 4) + t * 0.5); }
}

// the river's spray off the loop: flung to the pup, then hung. amber 0..1; fall: seconds since it was let go
const PATH = (u) => [mix(mix(190, 430, u), mix(430, 640, u), u), mix(mix(232, 250, u), mix(250, 455, u), u)];
export function spray(P, t, { amber = 0, fall = 0, out = 1 } = {}) {
  for (let i = 0; i < 130; i++) {
    const u = hash(i + 1); if (u > out) continue;
    const [px, py] = PATH(u), spread = 20 + 100 * u, x = px + spread * (hash(i + 2) - 0.5) * 1.8, y = py + 30 - spread * hash(i + 3) * 1.5 + 2 * Math.sin(t * 1.3 + i) + 900 * fall * fall * (0.4 + hash(i + 4));
    const r = 2.2 + 9 * hash(i + 5) ** 3, col = mixc("#eafcff", "#ffb62e", amber), ink = mixc("#1d6f9a", "#7a3a04", amber);
    P.fill([[x, y - r * 1.7, 1], [x + r, y + r * 0.2], [x, y + r], [x - r, y + r * 0.2]], { col, ink, inkW: 1.6, wob: 0 });
    if (amber > 0.3 && i % 3 === 0) P.fill(oval(x, y, r * 3, r * 3, 10), { col: [0.8, 0.42, 0.03], add: 1, soft: r * 2.6, a1: amber, wob: 0 });
  }
}

// him from behind, the head turned a little: muzzle and whiskers past the hair, the long lock, the collar points, the herring,
// the tail tied low with burning ends, the spear level behind the back, one flipper. lift 0..1
export function back(S, { x = 640, y = 760, s = 1, t = 0, lift = 0, wind = 0 } = {}) {
  S.with((u, v) => [x + u * s, y + v * s, s], () => {
    const P = S, dark = "#0b080d", rim = { ink: INK, inkW: 4.5, rim: "#ffc050", rimW: 7, rimDir: [0.55, -0.83] };
    const w = Math.sin(t * 1.8) * 6 + wind * 34;
    const gold = (q, wd) => { P.line(q, q.map(() => wd + 5), INK); P.line(q, q.map(() => wd), GOLD); };
    const hand = [mix(226, 344, lift), mix(-60, -424, lift)];
    P.fill([[100, -250], [mix(200, 262, lift), mix(-206, -322, lift)], [hand[0] - 34, hand[1] + 40], [hand[0] + 30, hand[1] + 52], [mix(266, 326, lift), mix(-140, -262, lift)], [160, -160]], { col: "#2a170f", col2: "#120a08", grad: [220, -360, 120, -180], hard: 0.6, ...rim });
    // a gloved flipper, broad and round at the tips, a gold rim round it so that it stands off the dark behind
    const paddle = [[-30, 46], [-40, 0], [-46, -48], [-36, -86], [-18, -96], [-4, -84], [6, -106], [26, -108], [34, -90], [50, -98], [66, -84], [62, -48], [52, -4], [30, 52]].map(([u, v]) => [hand[0] + u, hand[1] + v]);
    P.fill(paddle, { col: "#2a2430", col2: dark, grad: [hand[0], hand[1] - 90, hand[0], hand[1] + 50], ...rim, inkW: 6 });
    if (lift > 0.5) P.line([...paddle, paddle[0]], paddle.map(() => 6).concat(6), [2.3, 1.5, 0.45]);
    for (const [a, b] of [[[-4, -82], [2, -44]], [[34, -88], [28, -50]]]) P.line([a, b].map(([u, v]) => [hand[0] + u, hand[1] + v]), [5, 0], "#c8a060");
    gold([[hand[0] - 30, hand[1] + 44], [hand[0] + 30, hand[1] + 52]], 12);
    const coat = [[-330, 40, 1], [-240, -90], [-190, -220], [-118, -268], [-52, -290], [52, -290], [118, -268], [190, -220], [240, -90], [330 + w, 40, 1]];
    P.fill(coat, { col: "#3c2214", col2: "#110907", grad: [200, -290, -120, 40], hard: 0.6, ...rim, rimW: 10 });
    for (let j = 0; j < 7; j++) for (let i = -8 + (j % 2); i <= 8; i++) { const cx = i * 36 + (j % 2) * 2, cy = -172 + j * 30; P.line([[cx - 17, cy], [cx - 12, cy + 12], [cx, cy + 17], [cx + 12, cy + 12], [cx + 17, cy]], [1, 3, 3.8, 3, 1], GOLD, { clip: coat, a1: 0.18 + 0.12 * j }); }
    for (const k of [-1, 1]) gold([[k * 70, -282], [k * 134, -256], [k * 190, -216], [k * 250, -78]], 7);
    H.spear(P, { a: [-440, -88], b: [444, -262], t });
    // the collar stands: two tall points beside the neck, gold along their edges
    for (const k of [-1, 1]) {
      const q = [[k * 6, -286, 1], [k * 70, -306], [k * 160, -396, 1], [k * 146, -300], [k * 104, -256], [k * 30, -250, 1]];
      P.fill(q, { col: "#44261a", col2: "#130a08", grad: [k * 140, -390, k * 30, -260], hard: 0.6, ...rim });
      gold([[k * 8, -285], [k * 70, -305], [k * 157, -391], [k * 145, -302], [k * 104, -258]], 8);
    }
    // the seal's head, behind the hair
    const skull = [[20, -516], [84, -494], [122, -456], [134, -430], [176, -422], [208, -400, 1], [206, -370], [180, -346], [126, -336], [84, -310], [30, -300], [-20, -330], [-30, -480]];
    P.fill(skull, { col: "#96919a", col2: "#46414e", grad: [150, -430, 40, -320], hard: 0.6, ...rim, rimW: 9 });
    // the hair over the back of the head, swept down to the tie
    const hair = [[8, -532], [62, -522], [92, -500], [74, -466], [58, -420], [66, -370], [58, -336], [34, -300, 1], [-34, -300, 1], [-86, -336], [-112, -398], [-108, -466], [-66, -516]];
    P.fill(hair, { col: "#3c2115", col2: "#150b09", grad: [50, -520, -30, -310], hard: 0.6, ...rim, rimW: 11 });
    for (const [a, b, c] of [[-84, -96, -24], [-44, -58, -12], [-4, -14, 0], [40, 24, 12]]) P.line([[a * 0.35 + 8, -522], [a, -454], [b, -376], [c, -306]], [0, 6, 5, 0], "#0c0605", { clip: hair });
    P.line([[-92, -446], [-48, -486], [18, -496], [66, -478]], [0, 12, 15, 0], "#c9854a", { clip: hair });
    // forehead, brow ridge, cheek and muzzle stand in front of the hair
    const front = [[56, -512, 1], [100, -502], [130, -476], [156, -452], [148, -430], [178, -420], [208, -400, 1], [206, -370], [180, -346], [126, -336], [84, -316], [50, -332, 1], [60, -390], [44, -450]];
    P.fill(front, { col: "#a7a2ac", col2: "#57515f", grad: [150, -470, 60, -340], hard: 0.6, ...rim, rimW: 9 });
    P.fill([[144, -406], [198, -398], [204, -370], [168, -350], [128, -358], [120, -388]], { clip: front, col: "#d8d0cc", wob: 0.3 });
    P.fill([[188, -412, 1], [214, -402], [210, -384], [194, -386]], { col: "#14101a", ink: INK, inkW: 3 });
    P.line([[207, -374], [184, -364], [156, -368]], [0, 3.6, 0], INK);
    for (const [dy, len, drop] of [[-386, 92, -6], [-374, 104, 12], [-362, 84, 26]]) P.line([[168, dy], [168 + len * 0.55, dy + drop * 0.3], [168 + len, dy + drop]], [3.4, 2, 0], [2.2, 1.6, 0.8]);
    for (const [u, v] of [[162, -384], [172, -372], [154, -370], [180, -382]]) P.fill(oval(u, v, 2.6, 2.6, 8), { col: INK, wob: 0 });
    // the brow, the lidded eye under it, the red line running back from its corner
    P.fill([[102, -458, 1], [128, -468], [158, -452, 1], [134, -453], [112, -448]], { col: "#2b1812", ink: INK, inkW: 3 });
    P.line([[116, -434], [134, -441], [152, -434]], [4, 9, 4], INK);
    P.fill([[122, -432, 1], [134, -434], [147, -431, 1], [134, -424]], { col: AMBER, ink: INK, inkW: 2.4 });
    P.line([[116, -434], [102, -438], [84, -450]], [8, 6, 0], [1.3, 0.08, 0.03]);
    // the one long lock, from the crown down behind the eye
    P.fill([[30, -528], [78, -514], [76, -470], [66, -426], [68, -380], [84 + w * 0.6, -322, 1], [46, -374], [40, -430], [46, -486]], { col: "#43251a", col2: "#1b0f0c", grad: [60, -510, 90, -330], hard: 0.6, ...rim, rim: "#ffd070" });
    // the herring, hung clear of the cheek
    const ex = 100 + w * 0.5;
    P.line([[86, -342], [ex, -312]], [4.5, 4.5], GOLD);
    P.fill(oval(ex, -308, 9, 9, 12), { col: "#ffe487", ink: INK, inkW: 3 });
    P.fill([[ex, -298, 1], [ex + 19, -266], [ex + 4, -232], [ex + 19, -212, 1], [ex, -221, 1], [ex - 19, -212, 1], [ex - 4, -232], [ex - 19, -266]], { col: "#ffe487", col2: "#a5650e", grad: [ex - 14, -290, ex + 14, -220], hard: 0.65, ink: INK, inkW: 4 });
    P.fill(oval(ex + 4, -276, 3.4, 3.4, 8), { col: INK, wob: 0 });
    P.line([[ex, -214], [ex + 8 + w * 0.3, -170], [ex + 2 + w * 0.6, -132]], [9, 14, 0], "#e0621c");
    // the tail: one long gathering from the tie, its locks parting, the ends burning like coals
    const tail = [[-30, -296, 1], [30, -296, 1], [64 + w * 0.4, -230], [78 + w, -150], [104 + w * 2, -84], [96 + w * 2.6, -4, 1], [58 + w * 1.6, -62], [44 + w * 2.2, 34, 1], [8 + w * 1.4, -50], [-34 + w * 2.4, 22, 1], [-46 + w * 1.5, -60], [-100 + w * 2.6, -20, 1], [-88 + w * 1.6, -100], [-70 + w, -160], [-52 + w * 0.4, -234]];
    P.fill([[-190, -200], [190, -200], [190, 60], [-190, 60]], { col: [0.5, 0.2, 0.01], add: 1, soft: 90, a1: 0.5, wob: 0 });
    P.fill(tail, { col: "#4a2a1a", col2: "#1e100b", grad: [-40, -290, 30, -120], ...rim, rimW: 9 });
    P.fill([[-210, -130], [210, -150], [210, 80], [-210, 80]], { clip: tail, col: [1.35, 0.46, 0.035], soft: 40, wob: 0 });
    P.fill([[-210, -66], [210, -90], [210, 80], [-210, 80]], { clip: tail, col: [2.5, 1.3, 0.16], soft: 30, wob: 0 });
    for (const [a, b, c, d] of [[-18, -48, -62, -92], [-6, -16, -24, -34], [6, 14, 22, 42], [18, 46, 66, 92]]) P.line([[a, -288], [b + w * 0.5, -210], [c + w * 1.2, -116], [d + w * 2.4, -10]], [0, 6, 5, 0], "#180a04", { clip: tail, a1: 0.85 });
    P.line([[10, -270], [30 + w * 0.6, -200], [40 + w * 1.3, -130]], [0, 9, 0], "#a86a3c", { clip: tail });
    P.fill([[-46, -316, 1], [46, -316, 1], [40, -280, 1], [-40, -280, 1]], { col: "#ffe08a", col2: "#8a5416", grad: [-40, -316, 40, -280], hard: 0.6, ink: INK, inkW: 4.5 });
    P.fill([[0, -312, 1], [12, -298, 1], [0, -284, 1], [-12, -298, 1]], { col: AMBER, ink: INK, inkW: 2.6 });
  });
}
// the drawing against the light: every tone pulled into dusk, what glows left glowing
export function backlit(S, k, to = "#12101c") {
  const P = Object.create(S), c = (v) => (!v || (Array.isArray(v) && Math.max(...v) > 1) ? v : mixc(v, to, k));
  P.fill = (q, o) => S.fill(q, o.add ? o : { ...o, col: c(o.col), col2: c(o.col2) });
  P.line = (q, w, col, o) => S.line(q, w, c(col), o);
  return P;
}
// the dark a line is read against: the lower band on its side, near black, soft above
export function band(P, side, from = side === "r" ? 600 : 680) {
  const [a, b] = side === "r" ? [from, 1420] : [-140, from];
  P.fill([[a, 560, 1], [b, 560, 1], [b, 820, 1], [a, 820, 1]], { col: "#030207", a1: 0.94, soft: 30, wob: 0 });
}
export const rise = (a, b, t) => smooth(a, b, t);
export const pulse = (t, t0, d) => Math.sin(Math.PI * ramp(t0, t0 + d, t));
