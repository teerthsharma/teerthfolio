// Shot 6, the heart of the film. Over the swordsman's shoulder: a pale drawing of the demon opens close to the lens, and it leaps and fits it.
// Cut: a second one opens with him already standing inside, still; it fits that one too and finds him there. Light: the moon and the drawing.
import { hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { glsl } from "../gl.js";
import { mix, mixc } from "../painter.js";
import { flat, oval } from "./hero-kit.js";
import { blade } from "./instinct-seal.js";
import { breath, bust, checked, earring, grip, head, held, katana, mark, MOON } from "./earring-seal.js";
import { strike } from "../strike.js";
import { body } from "./earring-seal-enemy.js";
import { eyes, offscreen } from "./earring-seal-shot4.js";
import { INK, night, outline, placed, POST, snow, tinted, trunk } from "./earring-seal-kit.js";

const CUT = 1.16;
const FITS = [{ t: 0.875, x: 668, y: 330, k: 0.7, col: "#e4f6ff", ink: "#060c22", flat: 1, cut: 0.34, chips: 0 }, { t: 1.958, x: 612, y: 300, k: 0.8, col: "#ffe2a0", ink: "#0b0820", flat: 1, cut: 0.34, chips: 0 }];
const HAIR = ["#5a1524", "#4a0f1f", "#2e0a16", "#1d050d", "#702032"];
const FAR = { x: 1060, y: 270, s: 0.86 }, ONE = { x: 668, y: 424, s: 1.12 };
const BACK = { x: 1150, y: 260, s: 0.82 }, TWO = { x: 612, y: 408, s: 1.1 };
// the pen's way round the demon's outline, traced on the frame at 1.5 times, starting where the thread's star ends
const WAY = [[1665,288],[1668,362],[1712,465],[1610,560],[1570,620],[1470,520],[1390,420],[1345,385],[1330,330],[1262,235],[1180,150],[1070,100],[950,92],[840,115],[775,180],[752,222],[690,292],[660,352],[600,350],[540,270],[505,170],[600,95],[310,95],[370,160],[430,230],[455,330],[545,482],[470,560],[420,628],[320,520],[300,465],[402,340],[290,385],[275,255],[235,370],[192,235],[165,325],[102,265],[112,372],[45,348],[108,448],[178,490],[240,580],[290,668],[336,735],[280,840],[250,985],[250,1090],[1750,1090],[1750,985],[1700,860],[1650,760],[1720,665],[1830,550],[1900,450],[1870,272],[1775,375],[1760,270],[1668,286]].map(([x, y]) => [x / 1.5, y / 1.5]);
const LEN = WAY.reduce((a, p, i) => { if (i) a.push(a[i - 1] + Math.hypot(p[0] - WAY[i - 1][0], p[1] - WAY[i - 1][1]) * (p[1] > 660 && WAY[i - 1][1] > 660 ? 0.1 : 1)); return a; }, [0]);
const PATH = WAY.map((p, i) => [p[0], p[1], LEN[i] / LEN.at(-1)]);
const PEN = 0.5; // seconds round
function nib(g) {
  const i = Math.max(1, PATH.findIndex((p) => p[2] >= g)), a = PATH[i - 1], b = PATH[i], f = (g - a[2]) / Math.max(1e-4, b[2] - a[2]);
  return [mix(a[0], b[0], f), mix(a[1], b[1], f)];
}
const way = (a, b, k, hop) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) - hop * Math.sin(Math.PI * k), s: mix(a.s, b.s, k), ang: -0.13 * Math.sin(Math.PI * k) });

// moonlit snow to the horizon: drifts in perspective, the trees' shadows, a glade of light under the moon. uA: horizon, the moon's x
const FIELD = glsl`
void main() {
  vec2 p = sheet(); float hz = uA.x + 16. * sin(p.x * .0055 + 1.) + 26. * (fbm(vec2(p.x * .008, 1.)) - .5);
  if (p.y < hz) discard;
  float d = clamp((p.y - hz) / (720. - uA.x), 0., 1.3), w = 1. / (d * 1.1 + .22);
  vec2 g = vec2((p.x - 640.) * w, 300. * w);
  float drift = noise(vec2(g.x * .0034, g.y * .0065) + 3.) * .8 + noise(vec2(g.x * .009, g.y * .016)) * .2;
  vec3 c = mix(vec3(.3, .47, .72), vec3(.11, .18, .38), smoothstep(0., 1., d));
  c = mix(c, vec3(.6, .76, .95), smoothstep(.55, .62, drift) * (1. - .6 * d));
  c = mix(c, vec3(.1, .17, .37), smoothstep(.45, .39, drift) * .6);
  c *= 1. - .3 * smoothstep(.62, .68, noise(vec2((g.x + g.y * 1.7) * .006, 4.))) * smoothstep(.04, .2, d);
  float glade = exp(-pow((p.x - uA.y) / (90. + 420. * d), 2.));
  c += vec3(.17, .28, .38) * glade * (.75 + .35 * noise(p * .012));
  vec2 s = floor(p / 3.); if (hash(s) > .992) c += vec3(.7, .85, 1.) * (.35 + .65 * glade) * (.5 + .5 * sin(uT * 9. + hash(s + 4.) * 40.));
  c += vec3(.45, .62, .85) * smoothstep(5., 0., p.y - hz);
  o = vec4(c, 1);
}`;
// the drawing of what has not happened: uTex its silhouette. Its edge, the level lines of its blur, and nothing solid.
// uA: centre, the radial reach (px), seconds of pen (< 0: radial). uB: strength, the flash of the fit, the camera x and zoom
const SHAPE = glsl`
uniform sampler2D uTex;
const vec3 W[${PATH.length}] = vec3[](${PATH.map((p) => `vec3(${p.map((v) => v.toFixed(4)).join(",")})`).join(",")});
float M(vec2 p) { return texture(uTex, vec2(p.x / 1280., 1. - p.y / 720.)).r; }
void main() {
  vec2 p = sheet(); float m = M(p), lo = 1., hi = 0., wide = 0.;
  for (int i = 0; i < 12; i++) { float a = float(i) * .5236; vec2 n = vec2(cos(a), sin(a)); float v = M(p + n * 4.6), u = M(p + n * 13.); lo = min(lo, v); hi = max(hi, v); wide += u; }
  wide /= 12.;
  float deep = 0.; for (int i = 0; i < 48; i++) { float f = (float(i) + .5) / 48., a = float(i) * 2.39996; deep += M(p + vec2(cos(a), sin(a)) * sqrt(f) * 62.); } deep /= 48.;
  float edge = hi - lo;
  float lv = deep * 5.5 - uT * 1.6, lw = fwidth(lv) * 1.1 + .02;
  float iso = m * smoothstep(lw, 0., abs(fract(lv) - .5)) * step(deep, .985);
  float hatch = m * smoothstep(.75, .95, sin((p.x + p.y) * .55 - uT * 26.));
  float run = .72 + .28 * sin(atan(p.y - uA.y, p.x - uA.x) * 9. - uT * 14.);
  float D = length((p - uA.xy) * vec2(1., 1.15)) + 40. * (noise(p * .02) - .5), drawn = smoothstep(uA.z, uA.z - 40., D);
  float front = exp(-pow((D - uA.z) / 26., 2.)) * step(uA.z, 1150.), gold = 0.;
  if (uA.w >= 0.) {
    vec2 q = vec2(uB.z, 360.) + (p - vec2(640, 360)) / uB.w; float best = 1e9, s = 0.;
    for (int i = 1; i < ${PATH.length}; i++) { vec2 a = W[i - 1].xy, d = W[i].xy - a; float f = clamp(dot(q - a, d) / dot(d, d), 0., 1.), l = length(q - a - d * f); if (l < best) { best = l; s = mix(W[i - 1].z, W[i].z, f); } }
    drawn = step(s, uA.w / ${PEN.toFixed(3)}); front = 0.; gold = 1. - smoothstep(.16, .42, uA.w - s * ${PEN.toFixed(3)});
  }
  vec3 ice = vec3(.78, .95, 1.), col = vec3(.02, .07, .17); float a = m * .2;
  col = mix(col, vec3(.3, .72, 1.), iso); a = max(a, iso * .68);
  col = mix(col, vec3(.45, .8, 1.), hatch * .5); a = max(a, hatch * .14);
  float glow = wide * (1. - m); col = mix(col, vec3(.25, .65, 1.), glow); a = max(a, glow * .62);
  col = mix(col, ice * (1.05 + .3 * run) + uB.y, edge); a = max(a, edge * (.7 + .3 * run));
  col = mix(col, vec3(1.9, 1.2, .22), edge * gold); col = mix(col, vec3(1., .62, .1), glow * gold * .8 * (1. - edge));
  a = max(a, edge * gold);
  a *= drawn * uB.x;
  col = mix(col, vec3(1.3, 1.5, 1.6), front * max(edge, max(iso, m * .25))); a = max(a, front * max(edge, max(iso, m * .25)) * uB.x);
  o = vec4(col * a, a);
}`;
const silhouette = (at, t) => (P) => placed(P, at, (D) => {
  const E = Object.create(D);
  E.fill = (q, f = {}) => { if (!f.add && !f.clip && !f.soft) D.fill(q, { col: "#ffffff", wob: 0.5 }); };
  E.line = () => {};
  body(E, t);
  D.with((x, y) => [640 + (x - 640) * 1.14, 210 + (y - 210) * 1.14, 1.14], () => {
    const hole = (q) => D.fill(q, { col: "#000000", wob: 0.5 });
    for (const k of [-1, 1]) hole([[34, 244, 1], [66, 218], [108, 208], [144, 204, 1], [128, 244], [92, 262], [60, 260]].map(([x, y, c]) => [640 + k * x, y, c]));
    hole([[516, 318, 1], [566, 340], [640, 334], [714, 340], [766, 314, 1], [732, 372], [694, 402], [640, 412], [586, 402], [548, 372]]);
  });
});
function drawing(F, t, tex, at, age, k = 1, cam, pen = -1) {
  if (age < 0) return;
  F.g.draw(F.air.ES_SHAPE, F.paint, { uTex: tex, uT: t, uA: [at.x, at.y, 1200 * outCubic(age / 0.34), pen], uB: [k, pen < 0 ? 1.2 * Math.max(0, 1 - age * 4) : 0, cam.x, cam.zoom], uCam: [0, 0, 1] }, "over");
  if (pen < 0 || pen > PEN + 0.08) return;
  F.cels((P) => {
    const g = Math.min(1, pen / PEN), [x, y] = nib(g), fade = 1 - smooth(PEN - 0.02, PEN + 0.08, pen);
    for (let i = 1; i < 14; i++) { const [u, v] = nib(Math.max(0, g - i * 0.006)); P.fill(oval(u, v, 10 - i * 0.6, 10 - i * 0.6, 8), { col: [1.8, 1.15, 0.3], a1: fade * (1 - i / 14), wob: 0 }); }
    P.fill(oval(x, y, 74), { col: [0.55, 0.34, 0.08], add: 1, soft: 68, a1: fade, wob: 0 });
    P.fill(oval(x, y, 15), { col: [2.7, 2.35, 1.5], a1: fade, wob: 0 });
    for (const [rx, ry] of [[104, 2.8], [2.8, 64]]) P.fill([[x - rx * fade, y, 1], [x, y - ry, 1], [x + rx * fade, y, 1], [x, y + ry, 1]], { col: [1.9, 1.7, 1.1], add: 1, wob: 0 });
  }, cam);
}
function sunk(D, k) {
  const N = Object.create(D), m = (c) => (c === undefined ? c : mixc(c, "#050a18", k));
  N.fill = (q, f = {}) => D.fill(q, f.add ? f : { ...f, col: m(f.col), col2: m(f.col2), rim: m(f.rim), tex: (f.tex ?? 0) * (1 - k) });
  N.line = (q, w, c, f = {}) => D.line(q, w, f.add ? c : m(c), f);
  return N;
}
// its eyes while the pen runs: deep red-orange at half light and no flare, so only the pen is gold
function ember(D, gold) {
  const N = Object.create(D), m = (c) => c && mixc(mixc(c, "#c01c00", 0.7), "#000000", 0.4);
  const n = (c) => c && (Array.isArray(c) ? c.map((v, i) => v * [0.45, 0.14, 0.05][i]) : m(c));
  N.fill = (q, f = {}) => {
    D.fill(q, { ...f, col: n(f.col), col2: n(f.col2), a1: (f.a1 ?? 1) * (f.soft === 2 ? 0 : 1) });
    if (gold > 0) D.fill(q, { ...f, a1: (f.a1 ?? 1) * gold });
  };
  return N;
}
function demon(P, at, t, o = {}) {
  const k = o.k ?? 0.3, lit = 1 - smooth(0.35, 0.94, k);
  P.fill(oval(at.x, at.y - 90 * at.s, 440 * at.s, 330 * at.s), { col: [0.11, 0.25, 0.46], add: 1, soft: 210, a1: 1 - lit, wob: 0 });
  placed(P, at, (D) => {
    D.with((x, y) => [x, y - 4], () => outline(D, (E) => body(E, t), mixc("#6ca8e0", "#bfe8ff", lit), null, 13));
    body(sunk(D, k), t); eyes(o.gold < 1 ? ember(D, o.gold) : D, t, o);
  });
}
const RIDGE = [[-90, 575], [170, 534], [420, 508], [575, 480], [730, 462], [900, 476], [1060, 456], [1200, 470], [1370, 450]];
function ridge(P, drop) {
  P.fill([...RIDGE.map(([x, y]) => [x, y + drop]), [1370, 960], [-90, 960]], { col: "#6585b8", col2: "#1a2854", grad: [700, 450 + drop, 700, 650 + drop], hard: 0.2, jag: 26, tex: 0.16, rim: "#a8c8ee", rimW: 11, rimDir: [-0.2, -1] });
  for (const [x, y, w] of [[660, 512, 130], [940, 500, 170], [1140, 540, 200], [860, 580, 150]]) P.line([[x - w, y + drop + 12], [x, y + drop - 6], [x + w, y + drop + 8]], [0, 9, 0], "#8aaada", { a1: 0.55, soft: 3 });
}
function blown(P, at, t, k) {
  if (k <= 0.01) return;
  P.fill(oval(at.x, at.y + 420 * at.s, 540 * at.s, 150 * at.s), { col: "#7c9cd0", a1: k, soft: 70, wob: 0 });
  for (let i = 0; i < 38; i++) {
    const u = hash(i + 71) * 2 - 1, r = (40 + 70 * hash(i + 74)) * at.s;
    const x = at.x + u * 480 * at.s + 34 * Math.sin(t * 9 + i), y = at.y + (240 + 100 * hash(i + 72) - 50 * u * u) * at.s - 14 * Math.sin(t * 13 + i * 2);
    P.fill(oval(x, y, r, r * 0.7, 14), { col: i % 3 ? "#8fafe0" : "#d4e6ff", a1: 0.92 * k, soft: r * 0.45, wob: 0 });
    if (i % 2) P.fill(oval(x + u * 70, y - r - 30 * hash(i), 5 + 8 * hash(i + 5), 4 + 6 * hash(i + 5), 8), { col: "#eef6ff", a1: k, wob: 0 });
  }
}
function spray(P, x, y, age, k, seed) {
  if (age < 0 || age > 0.8) return;
  const g = outCubic(age / 0.45), fade = 1 - smooth(0.15, 0.8, age);
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1, u = hash(i + seed), px = x + s * (90 + 520 * u * g) * k, py = y - (30 + 230 * hash(i + seed + 1)) * g * (1 - u * 0.6) * k + 190 * age * age, r = (9 + 34 * hash(i + seed + 2)) * k * (0.5 + g);
    P.fill(oval(px, py, r, r * 0.72, 12), { col: i % 3 ? "#cfe4ff" : "#f4faff", a1: 0.62 * fade, soft: r * 0.7, wob: 0 });
    if (i % 2 === 0) { const a = hash(i + seed + 7) * 3.14, v = 300 + 700 * hash(i + seed + 9), cx = x + Math.cos(a) * v * g * k * 0.8 * s, cy = y - Math.sin(a) * v * g * k * 0.6 + 420 * age * age, q = 4 + 9 * hash(i + seed + 11); P.fill([[cx - q, cy, 1], [cx, cy - q * 0.7, 1], [cx + q, cy + q * 0.2, 1], [cx - q * 0.2, cy + q * 0.7, 1]], { col: "#f4faff", a1: fade, wob: 0 }); }
  }
}

// ---- him from behind: the swept hair, one cheek and its whiskers, the card, the checked back, the blade out in front ---------------------------
function shoulder(P, t) {
  const sway = 0.07 * Math.sin(t * 3.3), lock = (list, z) => list.forEach((b, i) => blade(P, b, { i: i + z, t, pal: HAIR, ink: 3.6, rim: "#8fb8ff", wind: 1.3 }));
  katana(P, 372, 668, 1.2, 470, { glint: 0.35 + 0.5 * smooth(0.5, 1.1, t) });
  checked(P, [[236, 590], [330, 576], [438, 618], [446, 686], [372, 716], [250, 720]], { s: 52, a: 0.5, ox: 250, oy: 590, night: 0.34, rim: MOON, rimDir: [0.5, -0.86], fold: [[[270, 610], [340, 648], [420, 650]]] });
  grip(P, 450, 636, { ang: -0.2, k: 0.94 });
  grip(P, 392, 660, { ang: -0.02, k: 1 });
  P.fill([[140, 500], [340, 505], [362, 592], [120, 592]], { col: "#4a4660", col2: "#2a2740", grad: [330, 520, 160, 580], hard: 0.5, ink: INK, inkW: 4 });
  checked(P, [[-90, 820], [-90, 650], [10, 578], [130, 536], [226, 580], [322, 540], [404, 580], [462, 660], [482, 820]], { s: 66, a: -0.06, ox: 6, oy: 540, night: 0.4, rim: MOON, rimDir: [0.8, -0.6], fold: [[[196, 584], [176, 670], [186, 790]], [[80, 610], [30, 690], [44, 790]], [[340, 590], [382, 690], [372, 790]]] });
  P.line([[130, 534], [178, 572], [226, 586], [276, 570], [330, 536]], [8, 22, 24, 22, 8], "#171327");
  P.fill([[124, 420], [140, 330], [214, 282], [308, 288], [372, 330], [392, 372], [390, 406], [414, 424], [448, 436], [470, 462], [462, 500], [424, 520], [384, 522], [344, 552], [250, 556], [160, 514]], { col: "#4c4862", col2: "#a7a3b8", grad: [300, 480, 440, 420], hard: 0.55, jag: 7, tex: 0.3, ink: INK, inkW: 5, rim: MOON, rimW: 17, rimDir: [1, -0.3] });
  P.fill(oval(430, 480, 46, 33), { col: "#f4eadd", col2: "#8d88a6", grad: [452, 464, 396, 506], hard: 0.5, ink: INK, inkW: 3.6 });
  for (const [x, y] of [[428, 478], [442, 484], [424, 492], [440, 498]]) P.fill(oval(x, y, 2.4, 2.2, 8), { col: "#2c2238", wob: 0 });
  P.fill([[452, 448], [470, 442], [482, 452], [474, 466], [458, 466]], { col: "#1c1726", ink: INK, inkW: 3, rim: MOON, rimW: 6 });
  P.line([[462, 468], [458, 486], [438, 500], [420, 500]], [3.4, 3, 2.4, 0], INK);
  const eye = [[356, 404, 1], [372, 395], [390, 398], [398, 406, 1], [384, 414], [368, 413]];
  P.fill(eye, { col: "#f6ecea", ink: INK, inkW: 3 });
  P.fill(oval(386, 407, 9, 10, 12), { clip: eye, col: "#c0283a", col2: "#2a020a", grad: [386, 416, 386, 400], hard: 0.4 });
  P.fill(oval(389, 403, 2.6, 2.6, 8), { clip: eye, col: [2, 1.8, 1.7] });
  P.line([[348, 405], [370, 392], [392, 395], [406, 408]], [2, 9, 8, 0], INK);
  P.line([[346, 384], [370, 376], [400, 386]], [2, 12, 0], "#4a0f1f");
  for (const [i, q] of [[[444, 476], [512, 458], [566, 470]], [[448, 486], [514, 492], [562, 524]], [[440, 496], [494, 522], [524, 566]]].entries()) {
    const w = q.map(([x, y], j) => [x, y + j * 3 * Math.sin(t * 4 + i * 2)]);
    P.line(w, [5, 3, 0], INK); P.line(w, [2.4, 1.6, 0], "#f2f8ff");
  }
  breath(P, t, { x: 478, y: 492, k: 0.5 });
  const CAP = [[124, 430], [132, 326], [196, 270], [296, 262], [366, 304], [384, 346], [352, 372], [336, 420], [318, 500], [250, 540], [164, 510]];
  lock([[[220, 300], [44, 262 + 7 * Math.sin(t * 4)], 82, 20], [[190, 370], [-30, 396], 92, 24], [[190, 450], [-4, 540], 84, 22], [[224, 490], [86, 620], 64, 16]], 2);
  P.fill(CAP, { col: HAIR[1], col2: HAIR[0], grad: [180, 480, 340, 290], hard: 0.45, jag: 16, tex: 0.26, ink: INK, inkW: 4, rim: "#8fb8ff", rimW: 13, rimDir: [0.6, -0.8] });
  lock([[[356, 316], [138, 220 + 6 * Math.sin(t * 3.6)], 96, 34], [[374, 340], [208, 252], 56, 14], [[322, 334], [62, 340], 104, 34], [[330, 366], [60, 448], 100, 34], [[322, 392], [110, 520], 88, 28], [[316, 420], [186, 576], 68, 18], [[352, 350], [322, 506 + 6 * Math.sin(t * 3.4)], 40, -16]], 9);
  P.line([[356, 300], [276, 262], [176, 282]], [0, 13, 0], "#d8546a");
  P.line([[322, 322], [220, 316], [112, 356]], [0, 8, 0], "#a83450");
  P.line([[300, 372], [216, 404], [136, 470]], [0, 7, 0], "#8c2840");
  earring(P, 318, 462, -0.06 + sway, { k: 0.9 });
}
function him(P, t, burn) {
  placed(P, { x: 566, y: 574, s: 0.59 }, (D) => {
    const N = tinted(D, "#0a1233", 0.24);
    P.with((x, y) => [x + 5, y - 5], () => { const R = flat(D, "#d4f0ff"); bust(R, {}); head(R, { t, yaw: 0.1, wind: 1.2 }); held(R, {}); });
    bust(N, {}); head(N, { t, open: mix(0.06, 0.55, smooth(1.98, 2.14, t)), yaw: 0.1, pitch: 0.03, swing: 0.07 * Math.sin(t * 3), wind: 1.2 });
    mark(N, burn, t, 0.7 * Math.exp(-Math.max(0, t - 1.94) * 5) * (t > 1.94 ? 1 : 0));
    held(N, { hilt: { x: 448, y: 590, ang: -0.3 }, glint: 0.55 + 0.4 * smooth(1.9, 2.5, t) });
  });
}
const calm = (P) => P.fill([[560, 640], [820, 556], [1360, 540], [1360, 800], [520, 800]], { col: "#030818", a1: 0.6, soft: 80, wob: 0 });

function first(F, t) {
  const coil = smooth(0.46, 0.64, t) * (1 - smooth(0.66, 0.72, t)), m = inCubic(ramp(0.66, 0.86, t)), a = t - 0.86;
  const squash = a > 0 ? 0.05 * Math.exp(-a * 9) * Math.cos(a * 30) : 0;
  const at = way(FAR, ONE, m, 60); at.y += 22 * coil - 40 * squash; at.s *= 1 - 0.05 * coil + squash;
  const push = smooth(0, CUT, t), cam = { x: 640 + 10 * push, y: 360, zoom: 1.0 + 0.05 * push };
  const tex = offscreen(F, "esShape", silhouette(ONE, 0.86), cam);
  night(F, t, [1085, 140, 112], { gap: [200, 1150], shift: -30 });
  F.g.draw(F.air.ES_FIELD, F.paint, { uT: t, uA: [436, 1085, 0, 0], uCam: [cam.x - 640 - F.jolt[0] / cam.zoom, cam.y - 360 - F.jolt[1] / cam.zoom, cam.zoom] }, "over");
  F.cels((P) => {
    const tree = () => trunk(P, 872, 800, -80, 25, 12, "#040818", "#5f8cbc", 55);
    if (m >= 0.3) tree();
    for (let i = 3; i > 0 && m > 0 && m < 1; i--) placed(P, way(FAR, ONE, Math.max(0, m - 0.14 * i), 60), (D) => body(flat(D, "#4a86a0", { a1: 0.34 - 0.08 * i }), t));
    demon(P, at, t, { k: mix(0.93, 0.2, m), a: 1, gold: smooth(0.6, 0.68, t) });
    ridge(P, 200 * m);
    if (m < 0.3) tree();
    blown(P, at, t, smooth(0, 0.22, m) * (1 - smooth(0.04, 0.26, a)));
    spray(P, 668, 650, a, 1.1, 3);
  }, cam);
  if (m > 0 && a < 0.1) F.sky("SPEED", { t, a: "#dcf0ff", aa: 0.55 * m * (1 - ramp(0, 0.1, a)), b: [660, 330, 0.62, 0], k: 1, blend: "over" });
  drawing(F, t, tex, { x: 640 + (ONE.x - cam.x) * cam.zoom, y: 360 + (ONE.y - 110 - cam.y) * cam.zoom }, t, 1 - smooth(0.9, 1.12, t) * 0.75, cam, t);
  F.cels((P) => { calm(P); P.with((x, y) => [x * 1.1 - 30 - 14 * push, 698 + (y - 720) * 1.1 + 3 * Math.sin(t * 2.4) + 20 * push, 1.1], () => shoulder(P, t)); }, { zoom: 1 + 0.02 * push, x: 640, y: 360 });
  snow(F, t, { n: 80, near: 5, seed: 5 });
}
function second(F, t) {
  const age = t - CUT, m = inCubic(ramp(1.72, 1.94, t)), a = t - 1.94, coil = smooth(1.54, 1.7, t) * (1 - smooth(1.72, 1.78, t));
  const squash = a > 0 ? 0.055 * Math.exp(-a * 8) * Math.cos(a * 28) : 0;
  const at = way(BACK, TWO, m, 90); at.y += 20 * coil - 44 * squash; at.s *= 1 - 0.05 * coil + squash;
  const push = smooth(CUT, 2.55, t), in2 = smooth(1.96, 2.55, t), cam = { x: 640 - 14 * in2, y: 360 + 18 * in2, zoom: 1.0 + 0.025 * push + 0.09 * in2 };
  const tex = offscreen(F, "esShape", silhouette(TWO, 1.94), cam);
  night(F, t, [1140, 160, 96], { gap: [120, 1180], shift: 26 });
  F.g.draw(F.air.ES_FIELD, F.paint, { uT: t, uA: [462, 1140, 0, 0], uCam: [cam.x - 640 - F.jolt[0] / cam.zoom, cam.y - 360 - F.jolt[1] / cam.zoom, cam.zoom] }, "over");
  F.cels((P) => {
    const tree = () => trunk(P, 948, 800, -80, 22, -14, "#040818", "#5f8cbc", 57);
    if (m >= 0.3) tree();
    for (let i = 3; i > 0 && m > 0 && m < 1; i--) placed(P, way(BACK, TWO, Math.max(0, m - 0.13 * i), 90), (D) => body(flat(D, "#4a86a0", { a1: 0.34 - 0.08 * i }), t));
    demon(P, at, t, { k: mix(0.93, 0.22, m), a: 1, wide: 0.45 * smooth(2.0, 2.1, t), look: 17 * smooth(2.04, 2.16, t) });
    ridge(P, 200 * m);
    if (m < 0.3) tree();
    blown(P, at, t, smooth(0, 0.22, m) * (1 - smooth(0.04, 0.26, a)));
    spray(P, 612, 700, a, 1.15, 41);
  }, cam);
  if (m > 0 && a < 0.1) F.sky("SPEED", { t, a: "#dcf0ff", aa: 0.5 * m * (1 - ramp(0, 0.1, a)), b: [610, 320, 0.66, 0], k: 1, blend: "over" });
  drawing(F, t, tex, { x: 640 + (TWO.x - cam.x) * cam.zoom, y: 360 + (TWO.y - 110 - cam.y) * cam.zoom }, age, 1 - smooth(1.98, 2.2, t), cam);
  F.cels((P) => {
    P.fill(oval(566, 560, 250, 190), { col: [0.05, 0.11, 0.2], add: 1, soft: 130, wob: 0 });
    him(P, t, 1);
    calm(P);
  }, cam);
  F.cels((P) => { trunk(P, 40, 800, -80, 38, 20, "#050a1c", "#6f9cc8", 91); trunk(P, 1306, 800, -80, 26, -14, "#050a1c", "#6f9cc8", 77); });
  snow(F, t, { n: 90, near: 6, seed: 29 });
}

export function shot6(F, t) {
  if (!F.air.ES_SHAPE) { F.shader("ES_SHAPE", SHAPE); F.shader("ES_FIELD", FIELD); }
  (t < CUT ? first : second)(F, t);
  const blow = strike(F, t, FITS);
  return { ...POST, bloom: 0.5, vig: 0.5, flash: 0.3 * Math.max(0, 1 - Math.abs(t - CUT) * 16), flashC: [0.86, 0.95, 1], ...blow };
}
