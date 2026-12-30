// What the shots of loop-awakening share: cut times, palette, the sky and the stone floor, gold leaves, the held spray and his back.
import * as H from "./stone-god-seal.js";
import { loadKit as loadHeroKit, oval } from "./hero-kit.js";
import { ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, mixc } from "../painter.js";
import { hash } from "./seal-head.js";

export const AT = [0, 2, 3.2, 4.7, 6.2, 7.9, 9.4, 11.4, 13.2];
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

// him from behind: coat, long hair tied low with burning ends, the spear level behind the back, one flipper. lift 0..1
export function back(S, { x = 640, y = 760, s = 1, t = 0, lift = 0, wind = 0 } = {}) {
  S.with((u, v) => [x + u * s, y + v * s, s], () => {
    const P = S, dark = "#0b080d", rim = { ink: INK, inkW: 4.5, rim: "#ffc050", rimW: 7, rimDir: [0.55, -0.83] };
    const w = Math.sin(t * 1.8) * 6 + wind * 34;
    for (const k of [-1, 1]) for (const [dy, len] of [[-352, 80], [-336, 92], [-320, 74]]) P.line([[k * 66, dy], [k * (66 + len * 0.55), dy - 8], [k * (66 + len), dy + 8]], [2.6, 1.8, 0], LIT);
    const hand = [mix(196, 236, lift), mix(-70, -430, lift)];
    P.fill([[92, -270], [mix(180, 186, lift), mix(-220, -350, lift)], [hand[0] - 34, hand[1] + 40], [hand[0] + 30, hand[1] + 52], [mix(236, 214, lift), mix(-150, -270, lift)], [150, -180]], { col: "#2a170f", col2: "#120a08", grad: [220, -360, 120, -180], hard: 0.6, ...rim });
    P.fill([[hand[0] - 34, hand[1] + 44, 1], [hand[0] - 46, hand[1] - 14], [hand[0] - 30, hand[1] - 62], [hand[0] - 6, hand[1] - 30], [hand[0] + 8, hand[1] - 76], [hand[0] + 26, hand[1] - 26], [hand[0] + 50, hand[1] - 50], [hand[0] + 46, hand[1] + 6], [hand[0] + 30, hand[1] + 52, 1]], { col: "#1d1922", col2: dark, grad: [hand[0], hand[1] - 70, hand[0], hand[1] + 50], ...rim });
    P.line([[hand[0] - 34, hand[1] + 44], [hand[0] + 30, hand[1] + 52]], [9, 9], GOLD);
    const coat = [[-330, 40, 1], [-236, -90], [-168, -214], [-112, -268], [-52, -296], [52, -296], [112, -268], [168, -214], [236, -90], [330 + w, 40, 1]];
    P.fill(coat, { col: "#321c10", col2: "#110907", grad: [200, -290, -120, 40], hard: 0.6, ...rim, rimW: 10 });
    for (let j = 0; j < 5; j++) for (let i = -5 + (j % 2); i <= 5; i++) { const cx = i * 38 + (j % 2) * 4, cy = -96 + j * 30; P.line([[cx - 17, cy], [cx, cy + 17], [cx + 17, cy]], [1, 3.6, 1], GOLD, { clip: coat, a1: 0.25 + 0.14 * j }); }
    P.line([[-316, 18], [0, -2], [316 + w, 18]], [8, 9, 8], GOLD, { clip: coat });
    for (const k of [-1, 1]) P.line([[k * 52, -294], [k * 120, -260], [k * 176, -204], [k * 244, -84]], [7, 7, 6, 4], GOLD);
    H.spear(P, { a: [-430, -96], b: [430, -250], t });
    P.fill([[-64, -300, 1], [-50, -336], [50, -336], [64, -300, 1], [34, -280], [-34, -280]], { col: "#2c180f", col2: dark, ...rim });
    // the cheeks of a seal stand wider than the hair, grey, on both sides
    for (const k of [-1, 1]) P.fill([[k * 60, -404, 1], [k * 96, -372], [k * 104, -340], [k * 92, -312], [k * 56, -300, 1]], { col: "#8d8991", col2: "#3c3844", grad: [k * 104, -390, k * 60, -300], hard: 0.6, ...rim });
    const head = [[0, -458], [56, -442], [88, -398], [88, -346], [66, -296], [26 + w * 0.3, -250, 1], [-26 + w * 0.3, -250, 1], [-66, -296], [-88, -346], [-88, -398], [-56, -442]];
    P.fill(head, { col: "#3c2115", col2: "#150b09", grad: [40, -450, -20, -260], hard: 0.6, ...rim, rimW: 10 });
    for (const [a, b, c] of [[-60, -40, -12], [-18, -20, -4], [30, 26, 8], [66, 48, 16]]) P.line([[a * 0.4, -446], [a, -376], [b, -316], [c + w * 0.3, -254]], [0, 5, 4, 0], "#0c0605", { clip: head });
    P.line([[-70, -396], [-30, -418], [24, -422], [68, -402]], [0, 9, 11, 0], "#c9854a", { clip: head });
    const tail = [[-28 + w * 0.3, -240, 1], [28 + w * 0.3, -240, 1], [62 + w, -170], [56 + w * 1.6, -96], [40 + w * 2.4, -24, 1], [12 + w * 1.7, -70], [-6 + w * 2.2, -6, 1], [-24 + w * 1.6, -74], [-52 + w * 2, -36, 1], [-60 + w, -150]];
    P.fill(tail, { col: "#3c2115", col2: "#160b08", grad: [0, -240, 0, -40], ...rim });
    P.fill([[-140, -118], [140, -136], [140, 40], [-140, 40]], { clip: tail, col: [1.5, 0.55, 0.04], soft: 26, wob: 0 });
    P.fill([[-140, -74], [140, -90], [140, 40], [-140, 40]], { clip: tail, col: [2.6, 1.4, 0.2], soft: 20, wob: 0 });
    // the herring earring, at his right cheek
    const e = 106 + w * 0.4;
    P.line([[98, -344], [e, -322]], [4, 4], GOLD); P.fill([[e, -326, 1], [e + 13, -302], [e + 2, -278], [e + 12, -264, 1], [e, -270, 1], [e - 12, -264, 1], [e - 2, -278], [e - 13, -302]], { col: "#ffe487", col2: "#a5650e", grad: [e - 10, -320, e + 10, -270], hard: 0.65, ink: INK, inkW: 3.5 });
    P.line([[e, -268], [e + 6 + w * 0.3, -228], [e + 2 + w * 0.5, -196]], [8, 12, 0], "#e0621c");
    P.fill([[-36, -262, 1], [36, -262, 1], [32, -234, 1], [-32, -234, 1]], { col: "#ffe08a", col2: "#8a5416", grad: [-30, -262, 30, -234], hard: 0.6, ink: INK, inkW: 4 });
  });
}
// the drawing against the light: every tone pulled into dusk, what glows left glowing
export function backlit(S, k, to = "#12101c") {
  const P = Object.create(S), c = (v) => (!v || (Array.isArray(v) && Math.max(...v) > 1) ? v : mixc(v, to, k));
  P.fill = (q, o) => S.fill(q, o.add ? o : { ...o, col: c(o.col), col2: c(o.col2) });
  P.line = (q, w, col, o) => S.line(q, w, c(col), o);
  return P;
}
export const rise = (a, b, t) => smooth(a, b, t);
export const pulse = (t, t0, d) => Math.sin(Math.PI * ramp(t0, t0 + d, t));
