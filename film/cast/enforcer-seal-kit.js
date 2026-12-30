// What u-sameworld's shots share: palette, the wet night city, rain, the seal from behind.
import { LOOK as HERO } from "./hero-kit.js";
import { blade, INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { BLACK, TEAL, WARM } from "./enforcer-seal.js";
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

// him from behind: a seal in the suit. Head centre near (640, 260), collar y 420, the coat's hem y 930: every shot crops above it.
// rim: the frames' light on him. swing: the hem and arms with each step, -1..1. rock: the shoulders
export const COAT = [[566, 420], [496, 442], [408, 488], [346, 540], [336, 640], [350, 740], [326, 880], [640, 898], [954, 880], [930, 740], [944, 640], [934, 540], [872, 488], [784, 442], [714, 420]];
const HEAD = [[640, 140], [566, 158], [524, 214], [512, 300], [492, 344], [518, 386], [574, 406], [640, 414], [706, 406], [762, 386], [788, 344], [768, 300], [756, 214], [714, 158]];
const LOCKS = [[[560, 160], [388, 252], 88, 26], [[548, 232], [424, 396], 70, -22], [[720, 154], [906, 214], 92, -28], [[738, 242], [858, 392], 66, 20], [[636, 130], [636, 372], 118, 8], [[596, 214], [556, 496], 92, 16], [[684, 232], [706, 446], 72, -14], [[596, 122], [452, 172], 56, -22], [[680, 118], [842, 144], 46, 20]];
export const bigHead = (x, y) => [640 + (x - 640) * 1.13, 400 + (y - 400) * 1.13 - 36, 1.1];
export function sealBack(P, { t = 0, rim = TEAL, swing = 0, rock = 0, hem = swing } = {}) {
  const cloth = { col: "#232d42", col2: "#070a13", hard: 0.55, tex: 0.22, ink: INK, inkW: 6 }, fur = { col: "#8a8f9c", col2: "#3a3e50", hard: 0.55, tex: 0.3, ink: INK, inkW: 5 };
  const sway = (x, y) => [x + 52 * hem * Math.max(0, (y - 540) / 340) ** 1.6, y];
  const lean = (x, y) => { const k = Math.min(1, Math.max(0, (900 - y) / 500)), c = Math.cos(rock * k), n = Math.sin(rock * k), dx = x - 640, dy = y - 900; return [640 + dx * c - dy * n, 900 + dx * n + dy * c]; };
  P.with(lean, () => {
    P.with(sway, () => {
      P.fill(COAT, { ...cloth, grad: [430, 430, 820, 900] });
      // the vent is open to the dark, its two flaps swinging apart
      P.fill([[640, 700, 1], [694 + 12 * swing, 904, 1], [586 + 12 * swing, 904, 1]], { col: "#010306", ink: INK, inkW: 4 });
      P.line([[640, 450], [634, 580], [640, 704]], [3, 7, 7], "#010308");
      P.line([[648, 456], [642, 580], [648, 698]], [0, 3, 0], "#4d5c7c");
      P.line([[640, 704], [694 + 12 * swing, 896]], [3, 4], rim, { a1: 0.6 });
      for (const q of [[[470, 610], [500, 720], [456, 852]], [[810, 610], [776, 730], [826, 862]], [[540, 760], [520, 830], [540, 882]], [[560, 510], [600, 620], [596, 670]]]) P.line(q, [0, 12, 0], "#02040a", { a1: 0.85 });
      // one long crease from each shoulder down to the vent
      for (const m of [-1, 1]) {
        const q = [[640 + m * 206, 500], [640 + m * 128, 566], [640 + m * 56, 636], [640 + m * 6, 702]];
        P.line(q, [0, 14, 11, 2], "#010309");
        P.line(q.map(([x, y]) => [x, y - 10]), [0, 4, 4, 0], "#4d5c7c");
      }
      P.line([[328, 876], [480, 890], [586, 888]], [3, 7, 2], rim, { a1: 0.7 });
      P.line([[698, 888], [820, 890], [952, 876]], [2, 7, 3], rim, { a1: 0.7 });
    });
    // sleeves to the hip with a bent elbow, narrow white cuffs, the flippers' tips; the gun hangs from the right one
    for (const m of [-1, 1]) {
      const X = (u) => 640 + m * u, sw = 22 * swing * m, w = (u, v, c) => [X(u) + sw * Math.max(0, (v - 520) / 320), v, ...(c ? [c] : [])];
      if (m > 0) {
        const g = (u, v, c) => w(u + 14, v + 96, c);
        P.fill([g(326, 700, 1), g(408, 708, 1), g(466, 930, 1), g(392, 946, 1)], { col: "#2b3447", col2: "#070a12", grad: [X(330), 820, X(450), 1030], hard: 0.6, ink: rim, inkW: 3 });
        P.line([g(394, 732), g(444, 920)], [8, 8], TEAL, { a1: 0.2, wob: 0 });
      }
      P.fill([w(284, 836, 1), w(354, 822, 1), w(356, 858), w(344, 896), w(330, 868), w(316, 906), w(304, 872), w(288, 892), w(280, 862)], { ...fur, col2: "#141724", grad: [X(310), 836, X(320), 904] });
      const sleeve = [w(206, 494), w(292, 526), w(350, 598), w(394, 694, 1), w(372, 752), w(360, 820, 1), w(278, 834, 1), w(282, 768), w(250, 698, 1), w(236, 626), w(214, 580)];
      P.fill(sleeve, { ...cloth, col: "#2a354e", grad: [X(220), 520, X(360), 830] });
      P.line([w(214, 496), w(292, 530), w(348, 600), w(390, 692), w(370, 752), w(358, 816)], [0, 10, 11, 9, 8, 6], rim, { a1: m < 0 ? 1 : 0.8 });
      for (const q of [[[250, 696], [302, 712], [360, 696]], [[260, 730], [300, 746], [346, 744]]]) {
        P.line(q.map(([u, v]) => w(u, v)), [9, 8, 0], "#02040a");
        P.line(q.map(([u, v]) => w(u, v - 9)), [4, 3, 0], "#4d5c7c");
      }
      P.fill([w(274, 822, 1), w(362, 806, 1), w(364, 832, 1), w(278, 848, 1)], { col: "#eef6f4", col2: "#566a80", grad: [X(274), 822, X(362), 832], hard: 0.6, ink: INK, inkW: 4 });
    }
    // grey neck, the white shirt collar, the coat's collar turned down over it
    P.fill([[584, 310], [696, 310], [712, 436], [568, 436]], { ...fur, grad: [590, 370, 690, 420] });
    P.fill([[556, 400, 1], [640, 418], [724, 400, 1], [732, 434, 1], [640, 462], [548, 434, 1]], { col: "#f1f6f4", col2: "#7b8ea6", grad: [580, 400, 720, 450], hard: 0.6, ink: INK, inkW: 4 });
    P.fill([[548, 430, 1], [640, 456], [732, 430, 1], [724, 480], [640, 502], [556, 480]], { ...cloth, col: "#34405c", grad: [570, 430, 710, 490], inkW: 5 });
    P.line([[550, 434], [640, 459], [730, 434]], [2, 6, 2], rim);
    // the coat's own collar, turned down across the shoulders
    P.fill([[552, 440, 1], [640, 494], [728, 440, 1], [786, 456, 1], [746, 474], [752, 512, 1], [640, 540], [528, 512, 1], [534, 474], [494, 456, 1]], { ...cloth, col: "#2f3a56", grad: [520, 450, 750, 530], inkW: 5 });
    P.line([[496, 457], [534, 474], [529, 510], [640, 537], [751, 510], [746, 474], [784, 457]], [2, 5, 5, 6, 5, 5, 2], rim, { a1: 0.85 });
    P.with(bigHead, () => {
    P.fill(HEAD, { ...fur, col: "#777c8a", col2: "#2c2f3d", grad: [540, 250, 740, 390] });
    for (const m of [-1, 1]) for (let i = 0; i < 7; i++) { const x = 640 + m * (138 - 8 * i + 6 * hash(i)), y = 344 + 9 * i; P.line([[x - m * 14, y - 8], [x, y], [x + m * 10, y + 10]], [0, 5, 0], "#c3c7cf", { a1: 0.8 }); }
    // the hair: a dome to hide the crown, then nine uneven locks, two over the collar, the top ones untidy
    P.fill([[640, 92], [706, 102], [756, 142], [782, 206], [786, 278], [766, 318, 1], [736, 296], [718, 356, 1], [690, 314], [664, 380, 1], [634, 320], [592, 368, 1], [570, 304], [528, 332, 1], [496, 270], [500, 190], [532, 134], [584, 100]], { col: BLACK[0], col2: BLACK[2], grad: [590, 110, 690, 340], hard: 0.55, tex: 0.2, ink: INK, inkW: 5 });
    LOCKS.forEach((b, i) => blade(P, b, { t, wind: 0.6, i: i + 50, pal: BLACK, ink: 4 }));
    P.fill([[534, 214, 1], [548, 164], [590, 128], [640, 116], [606, 134], [598, 152, 1], [586, 140], [570, 172, 1], [562, 160], [548, 192, 1]], { col: "#7fdcd2", a1: 0.9, wob: 0 });
    for (const [[x0, y0], [x1, y1]] of LOCKS.slice(0, 7)) P.line([[mix(x0, x1, 0.5), mix(y0, y1, 0.5)], [mix(x0, x1, 0.86), mix(y0, y1, 0.86)]], [0, 6, 0], rim, { a1: 0.8, wob: 0 });
    });
    for (let i = 0; i < 30; i++) { const x = 380 + 520 * hash(i + 4), y = 500 + 320 * hash(i + 19) + 8 * ((t * 2 + hash(i)) % 1), r = 2 + 2.4 * hash(i + 2); P.fill([[x, y - r * 2.4, 1], [x + r, y], [x, y + r], [x - r, y]], { col: "#dcfffa", a1: 0.65, wob: 0 }); }
  });
}
