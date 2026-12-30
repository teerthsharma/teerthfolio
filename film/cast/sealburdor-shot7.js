// Shot 7, 1.8 s. A, ONE HUGE PLACE: looking straight up the round library. The swallowed lights pour down from the skylight, each to its own
// glass. B: the whole tower turns and folds shelf into shelf into one small book; the cover swings over and the clasp shuts.
import * as K from "./sealburdor-kit.js";
import { oval, star } from "./sealburdor.js";
import { flat, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

const CY = 318, N = 22, FOLD0 = 0.82, FLIP = 1.3, SHUT_ = 1.46, CLAP = 1.56; // the cover lands, then the clasp
// which niche holds a glass and when its light is home: the shader below says the same
const holds = (n, j) => (j * 7 + n * 5) % 8 < 5;
const home = (n, j) => 0.1 + 0.05 * Math.min(n, 9) + 0.26 * ((j * 0.618 + n * 0.37) % 1);

// uB: how far folded, the camera's turn
const TOWER = glsl`
float box(vec2 q, vec2 b) { vec2 d = abs(q) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
void main() {
  vec2 p = sheet() - vec2(640, ${CY});
  float u = uB.x, sq = smoothstep(0., .55, u);
  float r = mix(length(p), max(abs(p.x) / 1.55, abs(p.y)), sq) / mix(1., .17, smoothstep(0., 1., u));
  float h = 900. / max(r, 1.), n = floor(h), v = fract(h);
  float spin = uB.y + (mod(n, 2.) < 1. ? 1. : -1.) * u * u * 2.6;
  float a = mod((atan(p.y, p.x) + spin) / 6.28319 * ${N}., ${N}.), j = floor(a), f = fract(a) - .5;
  float aa = fwidth(h) * 1.3 + .004;
  vec3 wood = vec3(.018, .014, .045);
  vec3 c = wood;
  float own = step(mod(j * 7. + n * 5., 8.), 4.5);
  float arrive = .1 + .05 * min(n, 9.) + .26 * fract(j * .618 + n * .37);
  float lit = smoothstep(arrive - .02, arrive + .05, uT), flare = exp(-max(uT - arrive, 0.) * 9.) * step(arrive - .02, uT);
  float warm = 0.;
  if (own < .5) {
    float w = (f + .5) * 7., i = floor(w), g = fract(w), k = hash(vec2(i + j * 7., n)), tall = .5 + .34 * hash(vec2(i, n + j));
    vec3 hide = k < .25 ? vec3(.27, .055, .09) : k < .5 ? vec3(.06, .11, .27) : k < .72 ? vec3(.21, .12, .05) : k < .88 ? vec3(.05, .15, .13) : vec3(.15, .07, .23);
    float spine = smoothstep(.04, .1, g) * smoothstep(.96, .9, g) * smoothstep(.1, .1 + aa, v) * smoothstep(tall + aa, tall, v);
    c = mix(c, hide * (.5 + 1.1 * smoothstep(.95, .1, g)), spine);
    c += vec3(.5, .33, .11) * spine * (step(abs(v - .2), .012) + step(abs(v - tall + .1), .012));
  } else {
    vec2 q = vec2(f * 1.25, v);
    float body = length((q - vec2(0, .37)) * vec2(1., .95)) - .26, neck = box(q - vec2(0, .66), vec2(.085, .1)), d = min(body, neck);
    c = mix(c, vec3(.006, .008, .03), smoothstep(.02, -.02, box(q - vec2(0, .52), vec2(.42, .42))));
    float th = abs(q.x - .07 * sin(q.y * 26. + uT * 5. + j)) - .022;
    vec3 glass = mix(vec3(.07, .075, .1), vec3(.1, .22, .48), lit);
    glass += (vec3(1.1, 1.45, 2.) * smoothstep(.015, 0., th) + vec3(.16, .3, .66) * exp(-max(th, 0.) * 18.)) * lit * step(.16, q.y) * step(q.y, .62);
    glass += vec3(.45, .55, .75) * smoothstep(.03, 0., abs(d + .045)) * step(q.x, -.04);
    c = mix(c, glass, smoothstep(aa, -aa, d));
    c = mix(c, vec3(.42, .26, .11), smoothstep(aa, -aa, box(q - vec2(0, .8), vec2(.1, .045))));
    c = mix(c, vec3(.02, .01, .03), smoothstep(.03 + aa, .03 - aa, abs(d - .012)) * .8);
    float big = mix(.4, 1., smoothstep(1., 4., h));
    c += (vec3(.11, .24, .56) * lit + vec3(.7, .95, 1.5) * flare * big) * exp(-max(d, 0.) * 8.) * step(-.01, d);
    c += vec3(.55, .7, 1.1) * flare * big * smoothstep(aa, -aa, d);
    warm = lit;
  }
  float board = smoothstep(.1 + aa, .1 - aa, v);
  c = mix(c, vec3(.11, .055, .035) * (.7 + .6 * fbm(vec2(a * 9., h * 30.))), board);
  c += (vec3(.6, .36, .1) + vec3(.5, .5, .5) * u) * smoothstep(aa, 0., abs(v - .09)) * (.7 + .3 * warm + u);
  c += vec3(.12, .25, .55) * board * warm;
  float post = abs(mod(a + 5.5, 11. / 4.) - 11. / 8.);
  float pil = smoothstep(.2, .14, abs(post - 11. / 8.));
  vec3 rock = vec3(.09, .08, .15) * (.6 + .8 * fbm(vec2(a * 6., h * 6.))) * (.6 + .5 * smoothstep(.2, -.05, post - 11. / 8.));
  rock *= 1. - .5 * smoothstep(.04, 0., abs(fract(h * 3.) - .5) * .33);
  c = mix(c, rock, pil);
  vec2 cq = vec2((post - 11. / 8.) * 1.6, v - .5);
  c += (vec3(2.2, 1.2, .35) * smoothstep(.09, .03, length(cq * vec2(1.6, .8))) + vec3(.55, .25, .05) * exp(-length(cq) * 6.)) * step(.55, hash(vec2(floor((a + 5.5) * 4. / 11.), n)));
  float far_ = smoothstep(2., 9., h);
  c = mix(c, vec3(.04, .065, .2), far_ * .82);
  c *= mix(1.12, .9, smoothstep(1., 2.4, h));
  float sky = smoothstep(11.6, 12., h);
  vec2 m = p - vec2(10, -6);
  vec3 night = vec3(.12, .22, .52) + vec3(1.2, 1.3, 1.45) * smoothstep(34., 31., length(m)) * (.75 + .25 * fbm(m * .08));
  c = mix(c, night, sky * (1. - sq));
  c += vec3(.25, .4, .8) * exp(-length(p) / 130.) * (1. - u) * .8;
  float out_ = smoothstep(820., 828., r);
  vec3 void_ = mix(vec3(.05, .025, .09), vec3(.006, .008, .03), smoothstep(0., 700., length(p))) + vec3(.9, .9, 1.) * step(.9975, hash(floor(p / 6.))) * .6;
  float edge = max(r - 820., 0.) * mix(1., .17, u);
  void_ += vec3(.9, .55, .18) * exp(-edge / 22.) * u + vec3(.45, .24, .07) * exp(-edge / 150.) * u;
  c = mix(c, void_, out_);
  o = vec4(c, 1);
}`;

// the lights coming home: each falls from the skylight on a spiral to its own glass
function comets(P, t, spin) {
  for (let n = 1; n <= 7; n++) for (let j = 0; j < N; j++) {
    if (!holds(n, j)) continue;
    const at = home(n, j), k = (t - (at - 0.34)) / 0.34;
    if (k <= 0 || k >= 1.35) continue;
    const th = ((j + 0.5) / N) * 6.2832 - spin, R = 900 / (n + 0.37);
    const pos = (u) => { const r = mix(20, R, u ** 1.6), a = th - (1 - u) ** 2 * 2.1; return [640 + r * Math.cos(a), CY + r * Math.sin(a)]; };
    const head = Math.min(1, k), tail = Math.max(0, k - 0.36), q = Array.from({ length: 12 }, (_, i) => pos(mix(tail, head, i / 11))), w = 2 + R * head * 0.016, gold = (j + n) % 4 === 0;
    if (tail < 0.98) {
      P.line(q, [0, w * 1.6, w * 3], gold ? [0.6, 0.32, 0.06] : [0.14, 0.34, 1], { add: 1, soft: w * 1.6, wob: 0 });
      P.line(q, [0, w * 0.45, w], gold ? [2.8, 2, 0.9] : [1.9, 2.4, 3], { wob: 0 });
    }
    if (k < 1) P.fill(oval(...q[11], w * 0.75), { col: [3, 3, 3], soft: w * 0.5, wob: 0 });
  }
}
function near(P, t) {
  for (let i = 0; i < 6; i++) {
    const k = (t - 0.05 - 0.11 * i) / 0.3;
    if (k <= 0 || k >= 1.4) continue;
    const g = i * 2.4 + 0.7, pos = (u) => { const r = 40 + 900 * u * u, a = g - (1 - u) * 1.4; return [640 + r * Math.cos(a), CY + r * 0.8 * Math.sin(a)]; };
    const q = Array.from({ length: 12 }, (_, j) => pos(mix(Math.max(0, k - 0.3), Math.min(1.1, k), j / 11)));
    P.line(q, [0, 18, 44], [0.12, 0.3, 0.9], { add: 1, soft: 30, wob: 0 });
    P.line(q, [0, 5, 17], [1.8, 2.3, 3], { soft: 4, wob: 0 });
  }
}

// the book on the oak, seen low from its fore edge. u across, v from the spine (far) to the fore edge (near)
const BX = [330, 950, 222, 1058], BY = [236, 414], HIGH = 292;
const onCover = (u, v, phi = 0) => {
  const c = Math.cos(phi), n = Math.sin(phi), l = mix(BX[0], BX[2], c), r = mix(BX[1], BX[3], c);
  return [mix(mix(BX[0], BX[1], u), mix(l, r, u), v), mix(BY[0], mix(BY[0], BY[1], c) - HIGH * n, v)];
};
const quad = (phi, u0, v0, u1, v1) => [[...onCover(u0, v0, phi), 1], [...onCover(u1, v0, phi), 1], [...onCover(u1, v1, phi), 1], [...onCover(u0, v1, phi), 1]];
const ringOn = (phi, u, v, r) => Array.from({ length: 25 }, (_, i) => onCover(u + r * Math.cos(i / 3.82), v + r * 2.6 * Math.sin(i / 3.82), phi));
const INKED = { ink: INK, inkW: 7 };
// phi: how far the cover stands open; clasp: 1 home
function tome(P, phi, clasp) {
  P.fill([[222, 528, 1], [1058, 528, 1], [1052, 552, 1], [228, 552, 1]], { col: "#5a1c62", col2: "#22082c", grad: [640, 528, 640, 552], ...INKED });
  P.fill([[238, 424, 1], [1042, 424, 1], [1028, 478, 0], [1044, 530, 1], [236, 530, 1], [252, 478, 0]], { col: "#efe2bd", col2: "#a88f5e", grad: [640, 432, 640, 530], hard: 0.3, ...INKED });
  for (let i = 1; i < 14; i++) { const y = 426 + i * 7.4, inset = 14 * Math.sin((Math.PI * i) / 14); P.line([[244 + inset + 30 * hash(i), y], [640, y + 1.5], [1036 - inset - 40 * hash(i + 3), y]], [0, 2.2, 0], i % 3 ? "#8a7048" : "#5e4a2e", { wob: 0.4 }); }
  P.fill([[238, 424, 1], [1042, 424, 1], [1040, 440, 1], [240, 440, 1]], { col: "#3a2008", a1: 0.4, soft: 6 });
  if (phi > 0.02) {
    P.fill(quad(0, 0.015, 0, 0.985, 0.99), { col: "#fbf0d2", col2: "#cfae74", grad: [640, 240, 640, 414], ...INKED });
    for (const [r, w] of [[0.2, 4], [0.14, 3], [0.085, 2.6], [0.04, 2]]) P.line(ringOn(0, 0.5, 0.52, r), Array(25).fill(w), "#6a4a86", { wob: 0.2 });
    for (let i = 0; i < 10; i++) P.line([onCover(0.5 + 0.04 * Math.cos(i * 0.628), 0.52 + 0.1 * Math.sin(i * 0.628)), onCover(0.5 + 0.2 * Math.cos(i * 0.628), 0.52 + 0.52 * Math.sin(i * 0.628))], [2.4, 2.4], "#6a4a86", { a1: 0.6 });
  }
  const inside = mix(BY[0], BY[1], Math.cos(phi)) - HIGH * Math.sin(phi) < BY[0];
  const lip = quad(phi, 0, 0, 1, 1), thick = 20 * Math.max(0, Math.cos(phi));
  P.fill(lip, inside ? { col: "#fff7df", col2: "#c9ab74", grad: [640, onCover(0, 1, phi)[1], 640, BY[0]], ...INKED } : { col: "#a3389c", col2: "#4a1652", grad: [...onCover(0.2, 0, phi), ...onCover(0.7, 1, phi)], hard: 0.35, tex: 0.3, ...INKED });
  if (inside) {
    P.line([...quad(phi, 0.03, 0.04, 0.97, 0.96), quad(phi, 0.03, 0.04, 0.97, 0.96)[0]], [6, 6, 6, 6, 6], "#8a2f86", { wob: 0 });
    for (let r = 0; r < 3; r++) {
      P.line([onCover(0.08, 0.34 + 0.25 * r, phi), onCover(0.92, 0.34 + 0.25 * r, phi)], [5, 5], "#8a5a2a");
      for (let i = 0; i < 9; i++) { const [x, y] = onCover(0.13 + 0.092 * i, 0.25 + 0.25 * r, phi); P.fill(oval(x, y, 15, 17), { col: "#4a6ab0", col2: "#1c2c60", grad: [x, y - 15, x, y + 15], ink: INK, inkW: 3 }); P.line([[x, y - 17], [x, y - 25]], [11, 11], "#8a5a2a"); P.line([[x - 6, y - 5], [x + 6, y], [x - 4, y + 8]], [0, 3.6, 0], "#eaf4ff", { wob: 0 }); }
    }
  } else {
    for (const [o, w, col] of [[0.035, 9, "#b7771d"], [0.035, 4, "#ffe9a0"], [0.075, 2.4, "#ffd262"]]) { const q = quad(phi, o, o * 2.2, 1 - o, 1 - o * 2.2); P.line([...q, q[0]], Array(5).fill(w), col, { wob: 0 }); }
    for (const [u, v] of [[0.035, 0.077], [0.965, 0.077], [0.035, 0.923], [0.965, 0.923]]) P.fill(oval(...onCover(u, v, phi), 17, 11), { col: "#ffd262", col2: "#8a5008", grad: [...onCover(u, v - 0.06, phi), ...onCover(u, v + 0.06, phi)], ...INKED, inkW: 4 });
    const [sx, sy] = onCover(0.5, 0.5, phi), flatten = Math.max(0.12, (onCover(0.5, 1, phi)[1] - BY[0]) / (BY[1] - BY[0]));
    P.with((x, y) => [x, sy + (y - sy) * Math.min(1, flatten * 0.66), 1], () => star(P, sx, sy, 92, { a: 0.2 }));
  }
  const e0 = onCover(0, 1, phi), e1 = onCover(1, 1, phi);
  P.fill([[...e0, 1], [...e1, 1], [e1[0], e1[1] + thick + 4, 1], [e0[0], e0[1] + thick + 4, 1]], { col: "#7a2874", col2: "#35103f", grad: [640, e0[1], 640, e0[1] + thick + 4], ...INKED });
  P.line([[e0[0] + 8, e0[1] + 3], [e1[0] - 8, e1[1] + 3]], [3, 3], "#ffd262", { wob: 0 });
  // the clasp: a brass strap over the pages, standing out until it snaps home
  const at = (x, y) => [x, y, 1], tip = [mix(970, 800, clasp), mix(372, 544, clasp)], root = [800, 418];
  P.line([root, [mix(930, 804, clasp), mix(372, 480, clasp)], tip], [46, 40, 40], INK);
  P.line([root, [mix(930, 804, clasp), mix(372, 480, clasp)], tip], [34, 29, 29], "#d8a237");
  P.line([[root[0] - 7, root[1]], [mix(922, 796, clasp), mix(366, 480, clasp)], [tip[0] - 7, tip[1]]], [5, 6, 5], "#fff0b4", { wob: 0 });
  P.fill([at(770, 402), at(830, 402), at(830, 436), at(770, 436)], { col: "#ffe9a0", col2: "#b7771d", grad: [800, 402, 800, 436], ...INKED, inkW: 4 });
  P.fill(oval(tip[0], tip[1] - 6, 27, 22), { col: "#ffe9a0", col2: "#a8640e", grad: [tip[0], tip[1] - 26, tip[0], tip[1] + 16], hard: 0.6, ...INKED, inkW: 4 });
  P.fill(oval(tip[0], tip[1] - 6, 8), { col: "#4a2408" });
}
// spines out of focus behind, the oak they lie on, plain and dark below where the line runs
function desk(P) {
  P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 420, 1], [-200, 420, 1]], { col: "#0a0610", col2: "#1a0e12", grad: [640, 0, 640, 380], wob: 0 });
  for (const [base, tall, dim] of [[118, 150, 0.6], [334, 170, 1]]) {
    for (let x = -90, i = 0; x < 1370; i++) {
      const w = 26 + 34 * hash(i + base), h = tall * (0.62 + 0.38 * hash(i + base + 5)), k = hash(i + base + 9);
      const col = k < 0.25 ? [0.2, 0.04, 0.06] : k < 0.5 ? [0.04, 0.08, 0.2] : k < 0.72 ? [0.17, 0.1, 0.035] : k < 0.88 ? [0.035, 0.12, 0.1] : [0.11, 0.05, 0.17];
      P.fill([[x + 2, base, 1], [x + 2, base - h], [x + w - 3, base - h], [x + w - 3, base, 1]], { col: col.map((v) => v * dim), soft: 7, wob: 0 });
      P.line([[x + w * 0.3, base - h + 14], [x + w * 0.3, base - 14]], [6, 6], col.map((v) => v * dim * 2.1), { soft: 6, wob: 0 });
      P.line([[x + 6, base - h * 0.72], [x + w - 7, base - h * 0.72]], [7, 7], [0.4 * dim, 0.25 * dim, 0.08 * dim], { soft: 6, wob: 0 });
      x += w;
    }
    P.fill([[-200, base, 1], [1480, base, 1], [1480, base + 22, 1], [-200, base + 22, 1]], { col: "#2a160e", soft: 5, wob: 0 });
  }
  P.fill([[-200, 356, 1], [1480, 356, 1], [1480, 652, 1], [-200, 652, 1]], { col: "#54331c", col2: "#1c0f09", grad: [640, 370, 640, 576], hard: 0.1, tex: 0.25, wob: 0 });
  P.line([[-200, 358], [640, 357], [1480, 358]], [4, 5, 4], "#8a5a30", { wob: 0.4 });
  for (let i = 0; i < 16; i++) { const y = 372 + 160 * hash(i + 90), x = -100 + 1400 * hash(i + 91), w = 90 + 260 * hash(i + 92); P.line([[x, y], [x + w * 0.5, y + 7 * (hash(i + 93) - 0.5)], [x + w, y]], [0, 2.6, 0], "#24130a", { a1: 0.8 }); }
  P.fill([[-200, 652, 1], [1480, 652, 1], [1480, 900, 1], [-200, 900, 1]], { col: "#120905", wob: 0 });
  P.line([[-200, 652], [640, 652], [1480, 652]], [4, 4, 4], "#4a2a16", { wob: 0 });
}
function dust(P, age, front) {
  if (age < 0 || age > 0.34) return;
  const R = 420 + 520 * outCubic(age / 0.34), g = 1 - age / 0.34;
  for (let i = 0; i < 130; i++) {
    const a = ((i + hash(i)) / 130) * 6.2832, k = R * (0.92 + 0.16 * hash(i + 8));
    if (Math.sin(a) > 0 !== front) continue;
    const x = 640 + k * Math.cos(a), y = 496 + k * 0.1 * Math.sin(a) - 90 * age * hash(i + 4), r = (16 + 34 * hash(i + 2)) * (0.55 + age * 2.6);
    P.fill(oval(x, y, r * 1.2, r * 0.55), { col: i % 3 ? "#b8956a" : "#e6cc9c", a1: (front ? 0.42 : 0.6) * g, soft: r * 0.6, wob: 9 });
    if (i % 5 === 0) P.fill(oval(x + r, y - r * 0.9 * hash(i + 6), 3 * g + 1), { col: [1.4, 1.1, 0.6], wob: 0 });
  }
}
function book(F, t) {
  const fall = inCubic(ramp(FLIP + 0.04, SHUT_, t)), phi = 1.18 * (1 - fall) + 0.08 * Math.sin(Math.PI * ramp(FLIP, FLIP + 0.09, t));
  const clasp = inCubic(ramp(CLAP - 0.05, CLAP, t)), age = t - CLAP, thud = age > 0 ? Math.exp(-age * 11) : 0, q = t - SHUT_, boom = q > 0 ? Math.exp(-q * 14) : 0;
  const cam = { x: 640, y: 350 + 9 * boom, zoom: 1.0 + 0.05 * smooth(FLIP, 1.8, t) + 0.035 * boom + 0.045 * thud, roll: -0.016 * thud + 0.01 * boom };
  // two drawings of the snap: ink on gold, then gold on ink
  if (age >= 0 && age < 2 / 24) {
    const inv = age >= 1 / 24, paper = inv ? "#100a20" : "#ffe9a8", ink = inv ? "#ffe9a8" : "#100a20";
    F.cels((P) => {
      P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { col: paper, wob: 0 });
      for (let i = 0; i < 90; i++) { const a = ((i + hash(i)) / 90) * 6.2832, r = 440 + 190 * hash(i + 7), w = 0.004 + 0.016 * hash(i + 3); P.fill([[640 + r * 1.3 * Math.cos(a), 390 + r * 0.7 * Math.sin(a), 1], [640 + 1500 * Math.cos(a - w), 390 + 1500 * Math.sin(a - w), 1], [640 + 1500 * Math.cos(a + w), 390 + 1500 * Math.sin(a + w), 1]], { col: ink, wob: 0 }); }
      tome(flat(P, ink), 0, clasp);
      const edge = quad(0, 0.035, 0.08, 0.965, 0.92);
      for (const l of [[...edge, edge[0]], [[238, 432], [1042, 432]], [[244, 528], [1036, 528]], [[246, 478], [770, 480]], [[782, 440], [780, 522]], [[822, 440], [820, 522]]]) P.line(l, Array(l.length).fill(7), paper, { wob: 0 });
      P.with((x, y) => [x, 325 + (y - 325) * 0.66, 1], () => star(flat(P, paper), 640, 325, 92, { a: 0.2 }));
    }, cam);
    return;
  }
  const lay = q < 0 ? 0 : (q < 0.04 ? q / 0.04 : Math.exp(-(q - 0.04) * 9) * Math.cos((q - 0.04) * 9)), wick = [112, 352];
  F.cels((P) => {
    desk(P);
    P.fill(oval(130, 300, 430), { col: [0.2, 0.1, 0.025], add: 1, soft: 330, wob: 0 });
    P.fill(oval(660, 340, 430, 250), { col: [0.16, 0.09, 0.03], add: 1, soft: 250, a1: 1 + thud, wob: 0 });
    dust(P, q, false);
    P.fill(oval(650, 552, 470, 22), { col: "#05030a", a1: 0.8, soft: 20 });
    P.fill(oval(116, 540, 62, 11), { col: "#05030a", a1: 0.7, soft: 9 });
    // the flame is all that bends: what lies above the wick turns about it
    const c = Math.cos(-1.45 * lay), n = Math.sin(-1.45 * lay);
    P.with((x, y) => (y < wick[1] ? [wick[0] + (x - wick[0]) * c - (y - wick[1]) * n, wick[1] + (x - wick[0]) * n + (y - wick[1]) * c] : [x, y]), () => K.candle(P, wick[0], wick[1] + 4, 2.9, [wick[0] + 70, 0], t, { i: 3 }));
    tome(P, phi, clasp);
    dust(P, q, true);
    if (age >= 0) {
      const R = 190 + 720 * outCubic(age / 0.24), g = Math.max(0, 1 - age / 0.24), ring = Array.from({ length: 49 }, (_, i) => [640 + R * 1.35 * Math.cos(i / 7.64), 380 + R * 0.5 * Math.sin(i / 7.64)]);
      if (g > 0) { P.line(ring, [20 * g, 20 * g], [0.6, 0.36, 0.1], { add: 1, soft: 18, wob: 0 }); P.line(ring, [5 * g, 5 * g], [2.6, 2.1, 1.2], { a1: g, wob: 0 }); }
      burst(P, age, 800, 440, 22, 520, "#ffe9a0", 5); burst(P, age, 430, 380, 14, 380, "#cfe2ff", 25);
      const sweep = mix(230, 1120, smooth(CLAP + 0.02, CLAP + 0.22, t));
      if (sweep < 1120) P.fill([[sweep, 200], [sweep + 80, 200], [sweep - 40, 460], [sweep - 120, 460]], { col: [0.5, 0.36, 0.5], add: 1, soft: 14, wob: 0, clip: quad(0, 0, 0, 1, 1) });
      const k = Math.max(0, 1 - Math.abs(t - 1.66) * 12), [x, y] = [800, 532];
      if (k > 0) for (const [a, L] of [[0, 90], [1.571, 66]]) P.line([[x - Math.cos(a) * L * k, y - Math.sin(a) * L * k], [x, y], [x + Math.cos(a) * L * k, y + Math.sin(a) * L * k]], [0, 7 * k, 0], [2.8, 2.6, 2], { wob: 0 });
    }
    for (let i = 0; i < 16; i++) { const x = 1280 * hash(i), y = 60 + 320 * hash(i + 2) - 30 * t, r = 1.6 + 2.6 * hash(i + 5); P.fill(oval(x + 8 * Math.sin(t * 3 + i), y, r), { col: [1.6, 1.1, 0.45], soft: r * 0.6, wob: 0 }); }
  }, cam);
}

export function shot7(F, t) {
  const fold = smooth(FOLD0, FLIP, t), push = outCubic(ramp(0, FOLD0, t));
  const spin = 0.5 - 0.42 * push;
  if (t < FLIP) {
    if (!F.air.S7_TOWER) F.shader("S7_TOWER", TOWER);
    F.sky("S7_TOWER", { t, b: [fold, spin, 0, 0], zoom: mix(1.13, 1, push), y: mix(330, 360, push) });
    F.cels((P) => { if (fold < 0.5) comets(P, t, spin); if (t < 0.85) near(P, t); }, { zoom: mix(1.13, 1, push), y: mix(330, 360, push) });
    // the lowest 22 % stays calm under the line: well and threads at a third
    F.cels((P) => P.fill([[-100, 566, 1], [1380, 566, 1], [1380, 820, 1], [-100, 820, 1]], { col: "#03030c", a1: 0.67, soft: 26, wob: 0 }));
    motes(F, t, [0.9, 1.3, 2.2], 50);
  } else book(F, t);
  const slam = t >= CLAP && t < CLAP + 2 / 24;
  return { ...K.LOOK, bloom: slam ? 0.1 : 0.36 + 0.1 * smooth(0.4, 0.8, t), knee: 1, vig: slam ? 0 : 0.42, flash: t < FLIP ? 0.22 * (1 - smooth(0, 0.12, t)) : 0.18 * Math.max(0, 1 - (t - FLIP) * 12), flashC: t < FLIP ? [0.45, 0.62, 1] : [1, 0.85, 0.55], zoomBlur: 0.07 * Math.sin(Math.PI * fold) * (t < FLIP ? 1 : 0) + (slam ? 0 : 0.07 * Math.exp(-Math.max(0, t - CLAP) * 16) * (t > CLAP ? 1 : 0)) };
}
