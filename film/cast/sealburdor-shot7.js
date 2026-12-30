// Shot 7, 1.8 s. A, ONE HUGE PLACE: looking straight up the round library. The swallowed lights pour down from the skylight, each to its own
// glass. B: the whole tower turns and folds shelf into shelf into one small book; the cover swings over and the clasp shuts.
import * as K from "./sealburdor-kit.js";
import { oval, star } from "./sealburdor.js";
import { flat, motes } from "./hero-kit.js";
import { INK } from "./instinct-seal.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix } from "../painter.js";

const CY = 318, N = 22, FOLD0 = 0.82, FLIP = 1.3, CLAP = 1.56;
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

function closing(P, x, y, s, turn) {
  const c = Math.cos(-0.06), n = Math.sin(-0.06), at = (u, v) => [x + s * (u * c - v * n), y + s * (u * n + v * c)], q = (l) => l.map(([u, v]) => [...at(u, v), 1]), ink = { ink: INK, inkW: 9 };
  const phi = Math.PI * (1 - turn), wide = Math.cos(phi), lift = 46 * Math.sin(phi), edge = -92 + 190 * wide;
  P.fill(q([[-104, -70], [104, -74], [112, 62], [-100, 68]]), { col: "#5a1c62", col2: "#1d0727", grad: [...at(0, -70), ...at(0, 68)], ...ink });
  P.fill(q([[-92, -60], [96, -64], [102, 52], [-88, 58]]), { col: "#fbf0d2", col2: "#d8bd86", grad: [...at(-92, 0), ...at(100, 0)], ink: INK, inkW: 4 });
  for (const [r, w] of [[44, 3], [31, 2.4], [20, 2], [11, 1.6]]) P.line(Array.from({ length: 25 }, (_, i) => { const [u, v] = [6 + r * 1.15 * Math.cos(i / 3.82), -4 + r * Math.sin(i / 3.82)]; return at(u, v); }), [w * 1.4, w * 1.4], "#6a4a86", { wob: 0.2 });
  for (let i = 0; i < 10; i++) P.line([at(6 + 12 * Math.cos(i * 0.628), -4 + 11 * Math.sin(i * 0.628)), at(6 + 50 * Math.cos(i * 0.628), -4 + 44 * Math.sin(i * 0.628))], 3, "#6a4a86", { a1: 0.6 });
  const cover = [[-92, -70], [edge, -73 - lift], [edge, 44 - lift * 0.4], [-92, 48]];
  P.fill(q(cover), wide > 0 ? { col: "#a3389c", col2: "#3f1348", grad: [...at(-92, -70), ...at(edge, 44)], hard: 0.4, ...ink } : { col: "#fff7df", col2: "#c9ab74", grad: [...at(edge, 0), ...at(-92, 0)], ...ink });
  if (wide < -0.5) for (let row = 0; row < 3; row++) {
    const k = -wide, x0 = -92 - 190 * k, y0 = -36 + 32 * row - lift * 0.3;
    P.line([at(x0 + 20 * k, y0 + 2), at(-106, y0 + 2)], 4, "#8a5a2a", { a1: 0.8 });
    for (let i = 0; i < 5; i++) { const u = x0 + (30 + 32 * i) * k; P.fill(oval(...at(u, y0 - 8), 8 * s * k, 8 * s), { col: "#4a6ab0", ink: INK, inkW: 2.4 }); P.line([at(u, y0 - 17), at(u, y0 - 22)], [6, 6], "#8a5a2a"); P.line([at(u - 3 * k, y0 - 11), at(u + 3 * k, y0 - 8), at(u - 2 * k, y0 - 4)], 2.2, "#eaf4ff", { wob: 0 }); }
  }
  P.line([at(edge, -73 - lift), at(edge, 44 - lift * 0.4)], [5, 5], "#ffd262", { wob: 0 });
  if (wide > 0.3) star(P, ...at(-92 + 106 * wide, -16 - lift * 0.5), 30 * s * wide, { a: -0.06 });
  P.line([at(-92, -72), at(-92, 56)], [12, 12], "#ffd262", { wob: 0 });
}

function book(F, t) {
  const shut = inCubic(ramp(CLAP - 0.11, CLAP, t)), age = t - CLAP, thud = age > 0 ? Math.exp(-age * 11) : 0;
  const cam = { x: 640, y: 340, zoom: 1 + 0.09 * smooth(FLIP, 1.8, t) + 0.05 * thud, roll: -0.02 * thud };
  const B = [640, 340, 2.25 * (0.82 + 0.18 * outBack(ramp(FLIP, FLIP + 0.09, t)))];
  // two drawings of the slam: ink on gold, then gold on ink
  if (age >= 0 && age < 2 / 24) {
    const inv = age >= 1 / 24, paper = inv ? "#100a20" : "#ffe9a8", ink = inv ? "#ffe9a8" : "#100a20";
    F.cels((P) => {
      P.fill([[-90, -90, 1], [1370, -90, 1], [1370, 810, 1], [-90, 810, 1]], { col: paper, wob: 0 });
      for (let i = 0; i < 90; i++) { const a = ((i + hash(i)) / 90) * 6.2832, r = 300 + 190 * hash(i + 7), w = 0.004 + 0.016 * hash(i + 3); P.fill([[640 + r * 1.3 * Math.cos(a), 340 + r * Math.sin(a), 1], [640 + 1500 * Math.cos(a - w), 340 + 1500 * Math.sin(a - w), 1], [640 + 1500 * Math.cos(a + w), 340 + 1500 * Math.sin(a + w), 1]], { col: ink, wob: 0 }); }
      K.book(flat(P, ink), B[0], B[1], B[2] * 1.14, 1, { ang: -0.06 });
      const k = B[2] * 1.14, at = (u, v) => [B[0] + k * (u * Math.cos(-0.06) - v * Math.sin(-0.06)), B[1] + k * (u * Math.sin(-0.06) + v * Math.cos(-0.06))];
      for (const l of [[[-100, -66], [92, -72], [96, 34], [-96, 42], [-100, -66]], [[-78, -68], [-74, 40]], [[74, -30], [122, -32], [124, 2], [76, 4], [74, -30]]]) P.line(l.map((v) => [...at(...v), 1]), [7, 7], paper, { wob: 0 });
      star(P, ...at(2, -16), 30 * k, { a: -0.06 });
    }, cam);
    return;
  }
  F.cels((P) => {
    P.fill(oval(640, 340, 440, 330), { col: [0.36, 0.2, 0.07], add: 1, soft: 320, a1: 1 + thud, wob: 0 });
    if (t < CLAP - 0.11) closing(P, ...B, smooth(FLIP + 0.02, CLAP - 0.11, t));
    else {
      P.fill(oval(650, 500, 260, 30), { col: "#05030c", a1: 0.6, soft: 34 });
      K.book(P, B[0], B[1], B[2] * (1 + 0.1 * thud), shut, { ang: -0.06 });
    }
    if (age >= 0) {
      const R = 190 + 720 * outCubic(age / 0.24), g = Math.max(0, 1 - age / 0.24), q = Array.from({ length: 49 }, (_, i) => [640 + R * 1.35 * Math.cos(i / 7.64), 340 + R * 0.6 * Math.sin(i / 7.64)]);
      if (g > 0) { P.line(q, [20 * g, 20 * g], [0.6, 0.36, 0.1], { add: 1, soft: 18, wob: 0 }); P.line(q, [5 * g, 5 * g], [2.6, 2.1, 1.2], { a1: g, wob: 0 }); }
      burst(P, age, 880, 310, 22, 520, "#ffe9a0", 5); burst(P, age, 430, 360, 14, 380, "#cfe2ff", 25);
      const sweep = mix(330, 1000, smooth(CLAP + 0.02, CLAP + 0.24, t));
      if (sweep < 1000) P.fill([[sweep, 180], [sweep + 70, 180], [sweep - 30, 500], [sweep - 100, 500]], { col: [0.5, 0.36, 0.5], add: 1, soft: 14, wob: 0, clip: [[409, 196, 1], [857, 156, 1], [884, 414, 1], [430, 460, 1]] });
      const k = Math.max(0, 1 - Math.abs(t - 1.66) * 12), [x, y] = [872, 296];
      if (k > 0) for (const [a, L] of [[0, 90], [1.571, 66]]) P.line([[x - Math.cos(a) * L * k, y - Math.sin(a) * L * k], [x, y], [x + Math.cos(a) * L * k, y + Math.sin(a) * L * k]], [0, 7 * k, 0], [2.8, 2.6, 2], { wob: 0 });
    }
    for (let i = 0; i < 26; i++) { const g = hash(i) * 6.2832, r = 240 + 260 * hash(i + 2) + 40 * t, s = 2 + 3.4 * hash(i + 5); P.fill(oval(640 + r * Math.cos(g + t * 0.3), 340 + r * 0.62 * Math.sin(g + t * 0.3), s), { col: i % 3 ? [2, 1.5, 0.6] : [1.2, 1.7, 2.6], soft: s * 0.6, wob: 0 }); }
  }, cam);
  motes(F, t, K.GOLD, 26, cam);
}

export function shot7(F, t) {
  const fold = smooth(FOLD0, FLIP, t), push = outCubic(ramp(0, FOLD0, t));
  const spin = 0.5 - 0.42 * push;
  if (t < FLIP) {
    if (!F.air.S7_TOWER) F.shader("S7_TOWER", TOWER);
    F.sky("S7_TOWER", { t, b: [fold, spin, 0, 0], zoom: mix(1.13, 1, push), y: mix(330, 360, push) });
    F.cels((P) => { if (fold < 0.5) comets(P, t, spin); if (t < 0.85) near(P, t); }, { zoom: mix(1.13, 1, push), y: mix(330, 360, push) });
    motes(F, t, [0.9, 1.3, 2.2], 50);
  } else book(F, t);
  const slam = t >= CLAP && t < CLAP + 2 / 24;
  return { ...K.LOOK, bloom: slam ? 0.1 : 0.36 + 0.1 * smooth(0.4, 0.8, t), knee: 1, vig: slam ? 0 : 0.42, flash: t < FLIP ? 0.22 * (1 - smooth(0, 0.12, t)) : 0.18 * Math.max(0, 1 - (t - FLIP) * 12), flashC: t < FLIP ? [0.45, 0.62, 1] : [1, 0.85, 0.55], zoomBlur: 0.07 * Math.sin(Math.PI * fold) * (t < FLIP ? 1 : 0) + (slam ? 0 : 0.07 * Math.exp(-Math.max(0, t - CLAP) * 16) * (t > CLAP ? 1 : 0)) };
}
