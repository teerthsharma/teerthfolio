// What u-sameworld's shots share: palette, the wet night city, rain, the street under a hung screen, the seal from behind.
import { LOOK as HERO } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { oval, TEAL, WARM } from "./enforcer-seal.js";
import { glsl } from "../gl.js";
import { mixc } from "../painter.js";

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

export const city = (F, t, { win = [1180, 150], from = -200, rain = 1, cam, blend = null } = {}) => F.sky("US_CITY", { t, b: [win[0], win[1], from, rain], blend, ...cam });
export const glass = (F, t, { line, k, cam }) => F.sky("US_GLASS", { t, b: [line, 0, 0, 0], aa: k, blend: "over", ...cam });

// near drops crossing the lens. hold: the second at which every drop stops in the air, and is seen as a bead
export function rain(P, t, n, a, { hold, seed = 0 } = {}) {
  const still = hold !== undefined;
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(i * 12.9 + k * 78.2 + seed);
    const y = ((h(1) * 900 + (still ? hold : t) * (900 + 700 * h(2))) % 1000) - 140, x = -60 + 1400 * h(3) - y * 0.16, L = still ? 7 + 10 * h(4) : 40 + 90 * h(4);
    P.line([[x + L * 0.16, y - L], [x, y]], [0, still ? 3 + 7 * h(5) ** 2 : 1.4 + 3 * h(5) ** 3], "#cffcfa", { a1: a * (0.35 + 0.65 * h(6)), soft: still ? 0 : 1.2, wob: 0 });
    if (still && h(5) > 0.5) P.fill(oval(x - 1, y - 2, 1.6 + 2 * h(4)), { col: [2, 2.3, 2.3], a1: a, wob: 0 });
  }
}

// the wet street under a hung screen, its spill going from teal to red
export function street(P, t, red = 0) {
  P.fill([[-80, 600, 1], [1360, 580, 1], [1360, 800, 1], [-80, 800, 1]], { col: mixc("#06181e", "#14060c", red), col2: "#020307", grad: [640, 590, 640, 720], hard: 0.2 });
  for (let i = 0; i < 70; i++) {
    const y = 606 + 130 * hash(i + 2), x = 100 + 1000 * hash(i + 5) + 6 * Math.sin(t * 5 + i), w = 20 + 130 * hash(i + 7) * (1 - (y - 606) / 200);
    P.line([[x - w, y], [x + w, y - 1]], [0, 2 + 5 * hash(i), 0], i % 6 ? mixc([0.08, 0.6, 0.62], RED, red) : [0.9, 0.55, 0.2], { a1: 0.5, add: 0.6, wob: 0 });
  }
}

// him from behind, head on (640, 300), coat running off the sheet. rim: the light of the frames on him
export function back(P, { t = 0, rim = TEAL } = {}) {
  const coat = [[640, 392], [552, 396], [470, 432], [340, 474], [262, 560], [226, 800], [1054, 800], [1018, 560], [940, 474], [810, 432], [728, 396]];
  P.fill(coat, { col: "#1b2233", col2: "#05070e", grad: [420, 420, 780, 700], hard: 0.55, tex: 0.22, ink: INK, inkW: 6 });
  P.line([[552, 400], [470, 436], [342, 478], [268, 560], [234, 700]], [0, 12, 12, 8, 0], rim);
  P.line([[728, 400], [810, 436], [938, 478], [1012, 560], [1046, 700]], [0, 7, 7, 5, 0], WARM, { a1: 0.85 });
  P.line([[640, 450], [632, 590], [646, 800]], [0, 7, 9], "#03050a");
  for (const q of [[[470, 520], [500, 640], [486, 760]], [[810, 520], [776, 640], [796, 760]]]) P.line(q, [0, 9, 0], "#03050a", { a1: 0.8 });
  const head = [[640, 150], [560, 164], [508, 228], [504, 318], [546, 388], [640, 410], [734, 388], [776, 318], [772, 228], [720, 164]];
  P.fill(head, { col: "#5b6070", col2: "#23252f", grad: [560, 250, 720, 380], hard: 0.55, ink: INK, inkW: 5 });
  const hairT = [[506, 350, 1], [478, 280], [430, 290, 1], [482, 228], [440, 190, 1], [510, 170], [496, 108, 1], [564, 130], [590, 66, 1], [640, 118], [706, 68, 1], [718, 136], [800, 112, 1], [774, 182], [846, 208, 1], [792, 242], [838, 312, 1], [782, 300], [790, 370, 1], [730, 338], [706, 396, 1], [670, 340], [632, 404, 1], [604, 342], [560, 392, 1], [556, 326]];
  P.fill(hairT, { col: "#27344a", col2: "#080a12", grad: [590, 130, 690, 330], hard: 0.55, tex: 0.2, ink: INK, inkW: 5 });
  for (const q of [[[560, 160], [608, 118], [640, 130]], [[688, 126], [740, 168], [770, 236]], [[520, 214], [500, 260], [504, 300]], [[640, 190], [628, 270], [634, 360]]]) P.line(q, [0, 7, 0], "#9df0e2", { a1: 0.85 });
  P.fill([[548, 388], [640, 410], [732, 388], [738, 428], [640, 452], [542, 428]], { col: "#e8f2f4", col2: "#61728a", grad: [560, 400, 720, 440], hard: 0.6, ink: INK, inkW: 4 });
  P.fill([[520, 420], [640, 446], [760, 420], [748, 462], [640, 488], [532, 462]], { col: "#151c2c", col2: "#06080f", grad: [540, 430, 720, 480], hard: 0.6, ink: INK, inkW: 4 });
  for (let i = 0; i < 40; i++) { const x = 300 + 680 * hash(i + 4), y = 480 + 240 * hash(i + 19) + 8 * ((t * 2 + hash(i)) % 1), r = 2 + 2.6 * hash(i + 2); P.fill([[x, y - r * 2.4, 1], [x + r, y], [x, y + r], [x - r, y]], { col: "#dcfffa", a1: 0.8, wob: 0 }); }
}
