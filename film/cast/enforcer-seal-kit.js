// What u-sameworld's shots share: palette, the wet night city, rain, the seal from behind.
import { LOOK as HERO } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { TEAL, WARM } from "./enforcer-seal.js";
import { mix, rgb } from "../painter.js";
import { glsl } from "../gl.js";

export const PUP = [645, 525]; // the pup's middle in the plates
export const GREEN = "#63ffb0", PALE = "#e8f0f2", RED = [1.5, 0.12, 0.16];
export const LOOK = { ...HERO, bloom: 0.5, knee: 0.95, vig: 0.45, grain: 0.028, fringe: 0.0022, sat: 1.08, bars: 0.07 };

// towers, neon, one warm window at uB.xy. uB.z: nothing is painted above this line (the street rising out of the glass). uB.w: rain kept
const CITY = glsl`
vec3 towers(vec2 p, vec3 c, float w, float base, float lit, float seed, float soft, vec3 wall) {
  float x = p.x + (p.y - 360.) * (p.x - 640.) * -.00022, i = floor(x / w + seed), f = fract(x / w + seed);
  float top = base - 330. * hash(vec2(i, seed)), in_ = smoothstep(top - soft, top + soft, p.y) * step(.06, f);
  vec2 g = vec2(f * w / 13., p.y / 19.), id = floor(g) + vec2(i * 17., seed);
  float win = step(.8, hash(id)) * step(.25, fract(g.x)) * step(fract(g.x), .75) * step(.3, fract(g.y)) * step(fract(g.y), .72);
  vec3 b = wall + lit * win * mix(vec3(.1, .55, .6), vec3(.5, .85, .8), hash(id + 3.)) * (.4 + .6 * hash(id + 9.));
  return mix(c, b, in_);
}
void main() {
  vec2 p = sheet(); float t = uT;
  float edge = uB.z + 30. * (noise(vec2(p.x * .02, t * 3.)) - .5);
  if (p.y < edge) discard;
  vec3 c = mix(vec3(.008, .02, .035), vec3(.05, .2, .24), smoothstep(-80., 620., p.y) * (.7 + .6 * fbm(p * .004 + vec2(t * .03, 0.))));
  c = towers(p, c, 112., 330., .35, 3.7, 3., vec3(.03, .11, .145));
  c = mix(c, vec3(.06, .22, .26), .25 * fbm(p * vec2(.004, .008) - vec2(t * .08, 0.)));
  c = towers(p, c, 170., 470., .55, 11.3, 2., vec3(.012, .05, .072));
  c += vec3(.02, .3, .32) * exp(-length((p - vec2(60, 190)) * vec2(1.6, .55)) / 90.);
  c += vec3(.3, .95, .9) * smoothstep(5., 2., abs(p.x - 64.)) * step(70., p.y) * step(p.y, 300.) * step(.18, fract(p.y / 46.));
  c += vec3(.035, .2, .23) * exp(-length((p - vec2(770, 230)) * vec2(1., 1.15)) / 190.);
  vec2 w = p - uB.xy; w.x += w.y * .08;
  float pane = max(abs(w.x) - 34., abs(w.y) - 46.), bars = smoothstep(1., 3.5, abs(w.x)) * smoothstep(1., 3.5, abs(w.y + 8.));
  c = mix(c, vec3(1.25, .66, .2) * (.8 + .3 * noise(p * .05)) * mix(.35, 1., bars), smoothstep(2., -2., pane));
  c += vec3(.5, .22, .04) * exp(-max(pane, 0.) / 34.) * step(0., pane);
  for (int k = 0; k < 26; k++) { float f = float(k); vec2 q = vec2(1400. * hash(vec2(f, 1.)) - 60., 260. + 420. * hash(vec2(f, 2.))); float r = 6. + 22. * hash(vec2(f, 3.)) * hash(vec2(f, 4.));
    c += mix(vec3(.04, .42, .44), vec3(.5, .24, .05), step(.88, hash(vec2(f, 5.)))) * smoothstep(r, r - 3., length(p - q)) * .3; }
  for (int l = 0; l < 2; l++) { float s = l == 0 ? 1. : .55; vec2 q = vec2(p.x + p.y * .16, p.y) * vec2(.16, .011) / s; float col = floor(q.x);
    q.y -= t * (9. + 4. * hash(vec2(col, 7.))) / s + hash(vec2(col, 1.)) * 20.;
    float d = step(.72, hash(vec2(col, floor(q.y)))) * smoothstep(.0, .9, fract(q.y)) * smoothstep(.16, .02, abs(fract(q.x) - .5));
    c += vec3(.25, .6, .66) * d * uB.w * (l == 0 ? .22 : .34); }
  c *= .78 + .22 * smoothstep(120., 520., length(p - vec2(400, 300))) + .5 * exp(-length(p - vec2(400, 300)) / 230.);
  c += vec3(.02, .12, .13) * smoothstep(.0, 30., 30. - (p.y - edge));
  float l = max(c.g, c.b); c = mix(c, vec3(l * 1.05 + .01, l * .1, l * .13), uK * smoothstep(-.01, .05, l - c.r));
  o = vec4(c, 1);
}`;
// the neon street seen in the black glass, below the line uB.x, before it exists above it. uA.a: how strongly
const GLASS = glsl`
void main() {
  vec2 p = sheet(); float y = p.y - uB.x; if (y < 0.) discard;
  float x = p.x + 16. * (noise(vec2(p.x * .012, p.y * .09 - uT * 3.)) - .5) * (.3 + y / 200.);
  vec3 c = vec3(0);
  for (int i = 0; i < 13; i++) {
    float f = float(i), cx = 1280. * hash(vec2(f, 4.)), w = 3. + 16. * hash(vec2(f, 5.)), len = 90. + 240. * hash(vec2(f, 6.));
    vec3 n = mix(vec3(.1, .95, .9), vec3(.1, .35, .9), step(.55, hash(vec2(f, 8.)))); n = mix(n, vec3(1., .55, .15), step(.86, hash(vec2(f, 9.))));
    c += n * smoothstep(w, 0., abs(x - cx)) * smoothstep(len, len * .3, y) * (.55 + .45 * step(.4, noise(vec2(f * 7., y * .07 - uT * 2.))));
  }
  float a = uA.a * smoothstep(0., 24., y);
  o = vec4(c * a, .35 * a);
}`;
export const load = (F) => { F.shader("US_CITY", CITY); F.shader("US_GLASS", GLASS); };

export const city = (F, t, { win = [1180, 150], from = -200, rain = 1, red = 0, cam, blend = null } = {}) => F.sky("US_CITY", { t, k: red, b: [win[0], win[1], from, rain], blend, ...cam });
export const glass = (F, t, { line, k, cam }) => F.sky("US_GLASS", { t, b: [line, 0, 0, 0], aa: k, blend: "over", ...cam });

// near drops crossing the lens
export function rain(P, t, n, a, { seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 12.9 + k * 78.2 + seed);
    const y = ((h(1) * 900 + t * (900 + 700 * h(2))) % 1000) - 140, x = -60 + 1400 * h(3) - y * 0.16, L = 40 + 90 * h(4);
    P.line([[x + L * 0.16, y - L], [x, y]], [0, 1.4 + 3 * h(5) ** 3], "#cffcfa", { a1: a * (0.35 + 0.65 * h(6)), soft: 1.2, wob: 0 });
  }
}

// the key light turned red: cold colours drawn through redKey come out red by k, warm and neutral ones stay
export function reddened(c, k = 1) {
  const [r, g, b] = rgb(c), l = Math.max(g, b), w = Math.min(1, Math.max(0, (r - 0.45) / 0.5)), m = k * Math.min(1, Math.max(0, (l - r - 0.015) / 0.09));
  return [mix(r, l * 1.08, m), mix(g, l * (0.1 + 0.45 * w), m), mix(b, l * (0.13 + 0.45 * w), m)];
}
export function redKey(P, k = 1) {
  if (k <= 0) return P;
  const Q = Object.create(P), turn = (f) => { const s = { ...f }; for (const key of ["col", "col2", "ink", "shade", "rim"]) if (s[key] !== undefined) s[key] = reddened(s[key], k); return s; };
  Q.fill = (q, f = {}) => P.fill(q, turn(f));
  Q.line = (q, w, col, f = {}) => P.line(q, w, reddened(col, k), turn(f));
  return Q;
}

// him from behind, a seal: the head runs into sloped shoulders with no neck, flippers out at the sides, the coat tapering to two hind
// flippers. Crown near y 48, soles near 1222. rim: the light of the frames on him. sway: the flippers' swing, -1..1
export const BACK = [[640, 330], [548, 350], [486, 410], [424, 500], [376, 620], [356, 760], [366, 890], [414, 1000], [492, 1080], [574, 1108], [640, 1064, 1], [706, 1108], [788, 1080], [866, 1000], [914, 890], [924, 760], [904, 620], [856, 500], [794, 410], [732, 350]];
export function sealBack(P, { t = 0, rim = TEAL, sway = 0 } = {}) {
  const fur = { col: "#8a8f9c", col2: "#2c2f3e", hard: 0.55, tex: 0.3, ink: INK, inkW: 6 }, cloth = { col: "#1d2535", col2: "#04060c", hard: 0.55, tex: 0.22, ink: INK, inkW: 6 };
  for (const m of [-1, 1]) {
    const X = (u) => 640 + m * u;
    // hind flipper: a fan of three toes
    P.fill([[X(20), 1060], [X(84), 1074], [X(198), 1160], [X(236), 1204, 1], [X(172), 1188], [X(160), 1224, 1], [X(112), 1186], [X(76), 1214, 1], [X(40), 1150]], { ...fur, grad: [X(60), 1070, X(160), 1210] });
    for (const q of [[[X(70), 1100], [X(186), 1188]], [[X(56), 1116], [X(140), 1198]]]) P.line(q, [0, 7, 0], INK);
    // front flipper: a long paddle out from under the shoulder
    const w = 26 * sway * m, side = [[X(180), 510], [X(310), 592], [X(440 + w), 696], [X(530 + w), 756, 1], [X(462 + w), 768], [X(452 + w), 812, 1], [X(392 + w), 780], [X(344 + w), 800, 1], [X(290), 746], [X(214), 680]];
    P.fill(side, { ...fur, grad: [X(200), 540, X(460), 800] });
    P.fill([[X(160), 490], [X(314), 588], [X(402), 672], [X(316), 744], [X(196), 660]], { ...cloth, grad: [X(160), 510, X(360), 720] });
    P.line([[X(186), 512], [X(310), 592], [X(440 + w), 696], [X(524 + w), 752]], [0, 12, 11, 5], rim);
    for (const [u, v] of [[446, 790], [388, 776]]) P.line([[X(u - 62), v - 60], [X(u + w), v]], [0, 6, 0], INK);
  }
  P.fill(BACK, { ...cloth, grad: [470, 420, 800, 900] });
  P.line(BACK.slice(0, 9), [0, 14, 17, 17, 15, 12, 8, 4, 0], rim);
  P.line(BACK.slice(11).reverse(), [0, 6, 9, 11, 11, 10, 9, 5, 0], rim, { a1: 0.85 });
  P.line([[640, 440], [630, 700], [640, 1060]], [0, 8, 10], "#010308");
  for (const m of [-1, 1]) for (const q of [[[150, 560], [112, 700], [150, 870]], [[196, 800], [162, 930], [110, 1030]], [[64, 830], [84, 940], [52, 1050]]]) P.line(q.map(([u, v]) => [640 + m * u, v]), [0, 11, 0], "#010308", { a1: 0.85 });
  const head = [[640, 150], [560, 164], [508, 228], [500, 318], [530, 400], [640, 432], [750, 400], [780, 318], [772, 228], [720, 164]];
  P.fill(head, { col: "#5b6070", col2: "#23252f", grad: [560, 250, 720, 380], hard: 0.55, ink: INK, inkW: 5 });
  // the same untidy hair as from the front: long pointed locks that hang, three tufts that will not lie down
  const hairT = [[640, 76], [672, 82], [736, 52, 1], [734, 98], [780, 130], [802, 186], [810, 244], [848, 322, 1], [800, 296], [810, 362, 1], [768, 320], [768, 388, 1], [730, 322], [704, 404, 1], [678, 326], [642, 420, 1], [614, 330], [580, 400, 1], [558, 322], [520, 388, 1], [510, 318], [470, 356, 1], [480, 292], [438, 324, 1], [476, 232], [488, 170], [524, 116], [568, 90], [552, 48, 1], [610, 80]];
  P.fill(hairT, { col: "#27344a", col2: "#080a12", grad: [590, 130, 690, 330], hard: 0.55, tex: 0.2, ink: INK, inkW: 5 });
  for (const q of [[[636, 92], [566, 150], [522, 242], [472, 326]], [[640, 92], [598, 190], [576, 292], [580, 376]], [[646, 92], [652, 200], [646, 320], [642, 398]], [[650, 92], [704, 190], [722, 290], [706, 382]], [[658, 92], [738, 156], [776, 246], [810, 332]]]) P.line(q, [0, 11, 8, 0], INK, { a1: 0.9 });
  for (const q of [[[560, 118], [610, 94], [650, 100]], [[532, 150], [500, 220], [492, 284]], [[706, 112], [752, 160], [776, 232]], [[612, 160], [596, 252], [598, 318]]]) P.line(q, [0, 7, 0], "#9df0e2", { a1: 0.85 });
  // the turned-up collar sits straight on the shoulders
  for (const m of [-1, 1]) {
    const c = [[640 + m * 8, 462, 1], [640 + m * 122, 372, 1], [640 + m * 158, 408], [640 + m * 108, 470], [640 + m * 26, 506]];
    P.fill(c, { ...cloth, col: "#2a344c", grad: [640, 380, 640 + m * 130, 500], inkW: 4 });
    P.line(c.slice(0, 3), [2, 9, 4], rim);
  }
  for (let i = 0; i < 26; i++) { const x = 420 + 440 * hash(i + 4), y = 480 + 280 * hash(i + 19) + 8 * ((t * 2 + hash(i)) % 1), r = 2 + 2.4 * hash(i + 2); P.fill([[x, y - r * 2.4, 1], [x + r, y], [x, y + r], [x - r, y]], { col: "#dcfffa", a1: 0.75, wob: 0 }); }
}
