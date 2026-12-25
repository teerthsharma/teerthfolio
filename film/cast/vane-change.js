// The change. The island was painted on glass. The dock film uses turnover(), flight() and pieces() (the pup's patch of island and
// the figure are the two faces of one broken sheet, turned over piece by piece), shatter(), landed(), pupDown() and plate().
// change() and changeBack() are the earlier six-drawing versions, kept for the trial scene try-vane-face.js.
import { camera } from "../film.js";
import { clamp, inCubic, outBack, outCubic } from "../fx.js";
import { mix } from "../painter.js";
import { hash } from "./seal-head.js";
import { COAT, RED } from "./vane-coat.js";
import { handAt } from "./vane-throw-key.js";
import { closeUp, portrait, stand } from "./vane.js";

const RIM = "#46e6d8", BLACK = "#01060b", INK = "#060712";
// stand()'s sheet onto the plate: his feet where the pup sits
export const onPlate = (x, y) => [640 + (x - 652) * 0.74, 668 + (y - 792) * 0.74, 0.74];
// his standing outline, traced from stand()
const MAN = [[582,31],[610,42],[628,37],[655,48],[668,68],[684,88],[668,94],[686,103],[667,122],[680,126],[660,150],[677,195],[746,188],[772,200],[800,270],[812,310],[812,355],[795,372],[770,378],[714,372],[745,416],[790,455],[840,482],[880,492],[940,486],[988,474],[930,515],[896,548],[925,572],[958,590],[825,596],[800,610],[764,652],[800,678],[798,692],[770,697],[668,692],[652,660],[640,590],[610,470],[602,620],[590,688],[575,694],[520,694],[494,676],[512,648],[434,645],[450,600],[515,480],[550,385],[553,340],[524,278],[505,380],[508,438],[494,485],[480,495],[452,497],[444,478],[458,410],[466,310],[468,255],[480,228],[505,210],[518,172],[537,132],[521,107],[534,100],[524,90],[540,55],[565,35]]
  .map(([x, y]) => [...onPlate((x - 640) / 0.88 + 700, (y - 360) / 0.88 + 420).slice(0, 2), 1]);

const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
// the pup as the plate has it
const PUP = [oval(634.5, 579.5, 38.5, 37.5), [[569, 610, 1], [584, 601], [602, 597], [608, 608], [590, 611], [572, 613]], [[651, 613], [664, 614], [674, 628], [682, 647, 1], [670, 645], [657, 630]], [[600, 596], [672, 580], [681, 604], [672, 620], [640, 624], [616, 612]]];

// the cracks: a ring of eight panes round the pup and three under it, all wound the same way
const C = [636, 596];
const node = (i, rx, ry, s) => { const a = (i / 8) * 6.283 - 0.3 + (hash(i + s) - 0.5) * 0.4, k = 0.82 + 0.36 * hash(i * 3 + s); return [C[0] + Math.cos(a) * rx * k, C[1] + Math.sin(a) * ry * k]; };
const IN = Array.from({ length: 8 }, (_, i) => node(i, 74, 52, 3)), OUT = Array.from({ length: 8 }, (_, i) => node(i, 158, 100, 11));
const RING = IN.map((p, i) => [p, OUT[i], OUT[(i + 1) % 8], IN[(i + 1) % 8]]);
const CORE = [[IN[0], IN[1], IN[2], IN[3]], [IN[0], IN[3], IN[4], IN[5]], [IN[0], IN[5], IN[6], IN[7]]];
// the thirteen panes that hold him, sharing their corners so that closed they make one sheet of glass
const [A, B, Cc, D, E, F_, G, H, I, J, K, L, M, N, O, Pp, Q, R, S, T, U, V] = [[548, 96], [652, 106], [748, 90], [500, 238], [606, 218], [722, 232], [842, 240], [488, 372], [584, 354], [700, 392], [856, 368],
  [476, 520], [600, 500], [690, 528], [838, 482], [996, 470], [470, 690], [590, 694], [706, 684], [850, 692], [978, 620], [900, 668]];
const CELLS = [[A, B, E, D], [B, Cc, F_, E], [F_, G, K, J], [E, F_, J, I], [D, E, I, H], [H, I, M, L], [I, J, N, M], [J, K, O, N], [K, Pp, U, O], [N, O, T, S], [O, U, V, T], [L, M, R, Q], [M, N, S, R]];
const mid = (q) => q.reduce(([x, y], p) => [x + p[0] / 4, y + p[1] / 4], [0, 0]);
// the same panes cut on a diagonal, for glass that reads as blades and not as tiles. The fourth corner lies on the closing edge
const near = (a, c) => [a[0] * 0.97 + c[0] * 0.03, a[1] * 0.97 + c[1] * 0.03];
const SLIVERS = CELLS.flatMap(([a, b, c, d], i) => (i % 2 ? [[a, b, c], [a, c, d]] : [[b, c, d], [b, d, a]])).map(([a, b, c]) => [a, b, c, near(c, a)]);

// one pane in the air. Front: the plate where it was cut from. Back: dark glass with what the texture holds there
const SHARD = `
uniform sampler2D uTex, uPlate;
uniform vec4 uC, uD, uE, uF;   // corners; uE: where its middle goes, turn, squash; uF: size, back, point of uTex at its middle
uniform float uMag;
float side(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return dot(p - a, vec2(e.y, -e.x)) / length(e); }
float quad(vec2 p) { return max(max(side(p, uC.xy, uC.zw), side(p, uC.zw, uD.xy)), max(side(p, uD.xy, uD.zw), side(p, uD.zw, uC.xy))); }
vec2 mid4() { return (uC.xy + uC.zw + uD.xy + uD.zw) * .25; }
vec2 home(vec2 p) { vec2 d = p - uE.xy; float c = cos(uE.z), s = sin(uE.z); d = vec2(c * d.x + s * d.y, c * d.y - s * d.x); d.x /= max(uE.w, .02); return mid4() + d / uF.x; }
vec2 st(vec2 p) { return vec2(p.x / 1280., 1. - p.y / 720.); }
void main() {
  vec2 p = sheet(), q = home(p); float k = uF.x * min(uE.w, 1.), d = quad(q) * k, depth = quad(home(p + vec2(7., -9.))) * k;
  vec3 col; float a = smoothstep(1.6, .2, d);
  if (a <= 0.) { // the thickness of the glass, and its drop edge
    float s = smoothstep(.8, -.8, depth); if (s <= 0.) discard;
    o = vec4(mix(vec3(.01, .09, .12), vec3(.1, .5, .52), smoothstep(-5., -1., depth)) * s, s); return;
  }
  float lit = dot(q - mid4(), vec2(.5, -.86)) / 60.;
  if (uF.y < .5) col = texture(uPlate, st(q + vec2(length((q - vec2(635., 598.)) / vec2(92., 80.)) < 1. ? 150. : 0., 0.))).rgb * (lit > .1 ? 1.04 : .86);
  else {
    vec3 glass = mix(vec3(.008, .04, .056), vec3(.05, .2, .23), step(.25, lit + .2 * fbm(q * .06)));
    vec4 him = texture(uTex, st(uF.zw + (q - mid4()) / uMag));
    col = glass * (1. - him.a) + him.rgb;
    float g = abs(dot(q - mid4(), vec2(.83, .56)) - 16.);
    col += vec3(.2, .5, .52) * smoothstep(7., 5., g) * .22;
  }
  col = mix(col, vec3(.62, 1., .97), smoothstep(-4.4, -2.6, d) * (lit > -.15 ? 1. : .35));
  col = mix(col, vec3(.004, .02, .03), smoothstep(-1.6, -.4, d));
  o = vec4(col * a, a);
}`;

// where the pup is on the plate: its head and its body
const SHAPE = "float pupShape(vec2 q) { return smoothstep(1., .9, min(length((q - vec2(638., 609.)) / vec2(43., 44.)), length((q - vec2(627., 648.)) / vec2(60., 43.)))); }";
// the dock with the pup off it: the clean boards to its left, laid over its place and its shadow
const HEAL = `
uniform sampler2D uPlate;
void main() {
  vec2 p = sheet(); float a = smoothstep(1., .74, length((p - vec2(640., 634.)) / vec2(106., 90.)));
  if (a <= 0.) discard;
  o = vec4(texture(uPlate, vec2((p.x - 186.) / 1280., 1. - p.y / 720.)).rgb * a, a);
}`;

// the dock behind him gone to dusk: drained and darkened, the far wall most, the boards underfoot least
const DUSK = `
uniform sampler2D uPlate;
void main() {
  vec2 p = sheet(); float heal = smoothstep(1., .74, length((p - vec2(640., 634.)) / vec2(106., 90.))) * uB.y;
  vec3 c = mix(texture(uPlate, vec2(p.x / 1280., 1. - p.y / 720.)).rgb, texture(uPlate, vec2((p.x - 186.) / 1280., 1. - p.y / 720.)).rgb, heal);
  c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), .5) * mix(vec3(.2, .28, .42), vec3(.42, .56, .68), smoothstep(520., 690., p.y));
  c *= 1. - .35 * smoothstep(420., 760., abs(p.x - 640.));
  o = vec4(c * uB.x, uB.x);
}`;

// the plate's own pup, lifted off and set down again: uB offset y, squash x, squash y about its seat
const SIT_DOWN = `
uniform sampler2D uPlate;
${SHAPE}
void main() {
  vec2 p = sheet(), seat = vec2(630., 686.);
  vec2 q = seat + (p - vec2(0., uB.x) - seat) / uB.yz;
  float a = pupShape(q);
  if (a <= 0.) discard;
  o = vec4(texture(uPlate, vec2(q.x / 1280., 1. - q.y / 720.)).rgb * a, a);
}`;

// the dock's plates once the pup in them has settled (the first two still have it bouncing)
const still = (F, t) => F.plates[2 + (Math.floor(t * 8 + 1e-6) % 22)];
const HOME_CAM = { x: 640, y: 360, zoom: 1 };
const uCam = (F, c = HOME_CAM) => [c.x - 640 - F.jolt[0] / c.zoom, c.y - 360 - F.jolt[1] / c.zoom, c.zoom];

// one piece of the change. uF.y 0: a pane of the painted island. 1: a piece of him with the pup's patch of island on its other side,
// sampled uA.x plate px to the screen px about uB.zw. uF.z: on the back, how solid the glass is; on the front, how far it is only pup
const BIT = `
uniform sampler2D uTex, uPlate;
uniform vec4 uC, uD, uE, uF;   // corners; uE: where its middle goes, turn, squash; uF: size, kind, glass or pup, lit edge
// uA: the island's camera and how far gone to dusk. uB: his middle on screen, the pup on the plate
${SHAPE}
float side(vec2 p, vec2 a, vec2 b) { vec2 e = b - a; return dot(p - a, vec2(e.y, -e.x)) / length(e); }
float quad(vec2 p) { return max(max(side(p, uC.xy, uC.zw), side(p, uC.zw, uD.xy)), max(side(p, uD.xy, uD.zw), side(p, uD.zw, uC.xy))); }
vec2 mid4() { return (uC.xy + uC.zw + uD.xy + uD.zw) * .25; }
vec2 home(vec2 p) { vec2 d = p - uE.xy; float c = cos(uE.z), s = sin(uE.z); d = vec2(c * d.x + s * d.y, c * d.y - s * d.x); d.x /= max(abs(uE.w), .06); return mid4() + d / uF.x; }
vec3 isle(vec2 w) { return texture(uPlate, vec2(w.x / 1280., 1. - w.y / 720.)).rgb; }
void main() {
  vec2 p = sheet(), q = home(p); float k = uF.x * min(abs(uE.w), 1.), d = quad(q) * k, depth = quad(home(p + vec2(8., -10.))) * k;
  float a = smoothstep(1.6, .2, d);
  if (a <= 0.) {
    float s = smoothstep(.8, -.8, depth) * uF.w; if (s <= 0.) discard;
    o = vec4(mix(vec3(.01, .09, .12), vec3(.1, .5, .52), smoothstep(-5., -1., depth)) * s, s); return;
  }
  float lit = dot(q - mid4(), vec2(.5, -.86)) / 90.;
  vec3 col; float al = 1.;
  if (uF.y < .5) {
    vec2 w = (q - vec2(640., 360.)) / uA.z + uA.xy;
    if (length((w - vec2(640., 634.)) / vec2(106., 90.)) < 1.) w.x -= 186.;
    vec3 c = isle(w);
    col = mix(c, mix(c, vec3(dot(c, vec3(.3, .59, .11))), .5) * mix(vec3(.2, .28, .42), vec3(.42, .56, .68), smoothstep(520., 690., w.y)), uA.w) * mix(.55, 1., abs(uE.w));
  } else if (uE.w > 0.) {
    vec2 w = uB.zw + (q - uB.xy) * uA.x;
    al = mix(1., pupShape(w), uF.z); col = isle(w) * mix(lit > .1 ? 1.1 : .84, 1., uF.z) * al;
  } else {
    vec4 him = texture(uTex, vec2(q.x / 1280., 1. - q.y / 720.));
    vec3 glass = mix(vec3(.008, .04, .056), vec3(.05, .22, .26), step(.25, lit + .2 * fbm(q * .06)));
    col = him.rgb + glass * uF.z * (1. - him.a); al = him.a + uF.z * (1. - him.a);
  }
  float line = smoothstep(-4.4, -2.6, d) * (lit > -.15 ? 1. : .35) * uF.w, ink = smoothstep(-1.6, -.4, d) * uF.w;
  col = mix(mix(col, vec3(.62, 1., .97), line), vec3(.004, .02, .03), ink); al = max(al, max(line, ink));
  o = vec4(col * a, al * a);
}`;

export const toScreen = (cam, x, y) => [(x - cam.x) * cam.zoom + 640, (y - cam.y) * cam.zoom + 360];
const bit = (F, t, q, at, { rot = 0, sx = 1, size = 1, kind = 1, glass = 0, edge = 1, tex = F.vaneMan, cam = HOME_CAM, dusk = 0, mid: m }) =>
  F.g.draw(F.air.VANE_BIT, F.paint, { uT: t, uK: 1, uCam: [-F.jolt[0], -F.jolt[1], 1], uTex: tex, uPlate: F.plate(t), uC: [...q[0], ...q[1]], uD: [...q[2], ...q[3]], uE: [...at, rot, sx], uF: [size, kind, glass, edge], uA: kind ? [PATCH, 0, 1, 0] : [cam.x, cam.y, cam.zoom, dusk], uB: [...(m ?? at), ...PUPAT] }, "over");

// ---- a figure and the pup are the two faces of one broken sheet of glass ------------------------------------------------------------
export const PUPAT = [634, 610];
const PATCH = 0.32; // the middle of the pup's patch; its size beside the figure's cut
// ---- 1.25: the pup's own face on the largest piece of the island, turned over; then three large pieces of the man ------------------
export const BREAK = 1.25;
const TURNS = [
  [[420, 120], [886, 158], [846, 604], [448, 566]],
  [[62, 146], [374, 198], [398, 566], [100, 612]],
  [[912, 188], [1228, 136], [1200, 596], [888, 542]],
];
// what is on their backs: his eye half open, his gloved hand, the red lining of the coat
function backs(P, t) {
  P.with((x, y) => [648 + (x - 408) * 1.05, 356 + (y - 327) * 1.05, 1.05], () => closeUp(P, { t, lid: 0.5, look: [-3, 1], brow: 2 }));
  P.fill(TURNS[1].map(([x, y]) => [x, y, 1]), { col: "#0c3a42", col2: "#03101a", grad: [100, 150, 380, 600], wob: 0 });
  handAt(P, [236, 548], 0.12, 1.3, 3000);
  const q = TURNS[2].map(([x, y]) => [x, y, 1]);
  P.fill(q, { col: RED.lit, col2: RED.dark, grad: [1200, 140, 920, 590], hard: 0.5, wob: 0 });
  for (const [f, w] of [[[[1150, 120], [1064, 320], [1096, 470], [1010, 620]], 42], [[[1010, 170], [948, 330], [968, 430], [906, 560]], 28], [[[1240, 330], [1168, 430], [1180, 620]], 34]]) {
    P.line(f, [0, w, w * 0.6, 0], "#4a0d08", { clip: q, wob: 0 });
    P.line(f.map(([x, y]) => [x - w * 0.7, y - 6]), [0, 7, 5, 0], "#ff8a5c", { clip: q, wob: 0 });
  }
  const edge = [[870, 130], [1010, 236], [1120, 330], [1250, 372]];
  P.line(edge, [110, 96, 84, 70], COAT.base, { clip: q, wob: 0 });
  P.line(edge.map(([x, y]) => [x - 22, y + 36]), [9, 11, 9, 7], INK, { clip: q, wob: 0 });
  P.line(edge.map(([x, y]) => [x - 28, y + 46]), [4, 5, 4, 3], "#ffd489", { clip: q, wob: 0 });
  P.line(edge.map(([x, y]) => [x + 20, y - 34]), [5, 7, 5, 3], RIM, { clip: q, wob: 0 });
}
export function turnover(F, t) {
  const f = Math.floor((t - BREAK) * 24 + 1e-6);
  figure(F, (P) => backs(P, t), HOME_CAM);
  const out = clamp((f - 8) / 3);
  [1, 2, 0].forEach((i) => {
    const q = TURNS[i], m = mid(q), since = i ? f - 4 - i : f;
    if (since < 0) return;
    // the first comes at the lens with the pup on it, goes edge on and comes round; the others arrive already turned
    const k = i ? clamp(since / 3) : clamp((f - 3) / 4), turn = i ? -(0.1 + 0.9 * outCubic(k)) : Math.cos(Math.PI * k);
    const sx = (turn < 0 ? -1 : 1) * Math.max(0.1, Math.abs(turn)), size = i ? 0.9 + 0.1 * outCubic(k) : mix(0.55, 1, outCubic(clamp(f / 3)));
    const dx = m[0] - 640, at = [m[0] + dx * 0.24 * out, m[1] + 36 * out * out + (i ? (1 - k) * 90 : 0)];
    bit(F, t, q, at, { sx, size: size * (1 + 0.012 * f), rot: (i ? (i === 1 ? -0.05 : 0.06) : 0.03) * (1 + 2 * out), glass: sx > 0 ? 0 : 1, mid: m });
  });
}
// two large panes of the island still going down, one at each side of him: what was there a moment ago
export function leaving(F, t, cam) {
  const f = Math.max(0, Math.floor((t - 1.6667) * 24 + 1e-6));
  [[[[-20, 40], [330, 130], [236, 560], [-40, 660]], -1], [[[1010, 90], [1300, 20], [1310, 640], [1096, 520]], 1]].forEach(([q, s2]) => {
    const m = mid(q);
    bit(F, t, q, [m[0] + s2 * 22 * f, m[1] + 26 * f + 5 * f * f], { kind: 0, rot: s2 * (0.04 + 0.05 * f), sx: 1 - 0.05 * f, cam });
  });
}
// the rest of the painted island breaks into panes and drops away, nearest the pup first. cam: as it was when it broke
export function shatter(F, t, d, cam, dusk) {
  const pup = toScreen(cam, ...PUPAT);
  grid([-80, -80, 1360, 800], 4, 3, 9).forEach(([a, b, c], n) => {
    const q = [a, b, c, near(c, a)], m = mid(q), h = hash(n + 3), dx = m[0] - pup[0], dy = m[1] - pup[1];
    const u = (d - BREAK - 0.00016 * Math.hypot(dx, dy)) / 0.24;
    if (u >= 1) return;
    const g = Math.max(0, u);
    bit(F, t, q, [m[0] + dx * 0.7 * g, m[1] + dy * 0.45 * g + 640 * g * g], { rot: (h - 0.5) * 2.6 * g, sx: 1 - 0.8 * g * (0.4 + 0.6 * hash(n + 29)), size: 1 - 0.45 * g, kind: 0, edge: Math.min(1, g * 8), cam, dusk: dusk + 0.2 * g });
  });
}

// drop px above its seat, squashed by (sx, sy), on a plate with the pup taken off it
export function pupDown(F, t, drop, sx = 1, sy = 1, cam = HOME_CAM) {
  plate(F, t, true, cam);
  F.cels((P) => P.fill(oval(632, 684, 62 - drop * 0.3, 10), { col: "#3f8088", a1: 0.5, soft: 8, wob: 0 }), cam);
  F.g.draw(F.air.VANE_SIT, F.paint, { uT: t, uK: 1, uCam: uCam(F, cam), uPlate: still(F, t), uB: [-drop, sx, sy, 0] }, "over");
}

// a box cut into cols by rows of rough triangles; the same seed and counts cut another box the same way
export function grid([x0, y0, x1, y1], cols = 4, rows = 5, seed = 3) {
  const pt = (i, j) => [x0 + ((i + (i % cols ? (hash(i * 7 + j * 13 + seed) - 0.5) * 0.66 : 0)) / cols) * (x1 - x0), y0 + ((j + (j % rows ? (hash(i * 11 + j * 5 + seed) - 0.5) * 0.66 : 0)) / rows) * (y1 - y0)];
  const out = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
    out.push(...((i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]));
  }
  return out;
}
// a drawing of him on nothing, to be cut up
export function figure(F, draw, cam) {
  F.g.clear(F.vaneMan, [0, 0, 0, 0]);
  draw(F.P);
  F.P.flush(F.vaneMan, camera(cam));
  return F.vaneMan;
}

export function load(F) {
  F.shader("VANE_SIT", SIT_DOWN);
  F.shader("VANE_PIECE", SHARD);
  F.shader("VANE_BIT", BIT);
  F.shader("VANE_HEAL", HEAL);
  F.shader("VANE_DUSK", DUSK);
  F.vaneMan = F.g.target(F.paint.w, F.paint.h);
  F.vaneFace = F.g.target(F.paint.w, F.paint.h);
}
// a drawing of him on nothing, kept to be cut up
function keep(F, target, draw) { F.g.clear(target, [0, 0, 0, 0]); draw(F.P); F.P.flush(target, camera({})); }
const him = (F, o) => keep(F, F.vaneMan, (P) => P.with(onPlate, () => stand(P, o)));
function shard(F, t, q, { at, rot = 0, sx = 1, size = 1, back = false, tex = F.vaneMan, on, mag = 1 }) {
  const m = mid(q), [u, v] = on ?? m;
  F.g.draw(F.air.VANE_PIECE, F.paint, { uT: t, uK: 1, uCam: [-F.jolt[0], -F.jolt[1], 1], uTex: tex, uPlate: F.plate(t), uC: [...q[0], ...q[1]], uD: [...q[2], ...q[3]], uE: [...(at ?? m), rot, sx], uF: [size, back ? 1 : 0, u, v], uMag: mag }, "over");
}
export function plate(F, t, pupGone, cam = HOME_CAM, dusk = 0) {
  F.sky("PLATE", { t, tex: still(F, t), aa: 0, ...cam });
  if (pupGone) F.g.draw(F.air.VANE_HEAL, F.paint, { uT: t, uK: 1, uCam: uCam(F, cam), uPlate: still(F, t) }, "over");
  if (dusk > 0) F.g.draw(F.air.VANE_DUSK, F.paint, { uT: t, uK: 1, uCam: uCam(F, cam), uPlate: still(F, t), uB: [dusk, pupGone ? 1 : 0, 0, 0] }, "over");
}
// everything he is made of, flat in one colour: laid under him, nudged, it is a rim of light from that side
const flat = (P, col) => ({
  light: P.light, base: P.base ?? P, with: (f, d) => P.with(f, d),
  fill: (p, o = {}) => { if (!(o.clip || o.add || o.soft)) P.fill(p, { col, ink: col, inkW: o.inkW, wob: o.wob }); },
  line: (p, w, c, o = {}) => { if (!(o.clip || o.add || o.soft)) P.line(p, w, col, { wob: o.wob }); },
});

// ---- painted over the plate ---------------------------------------------------------------------------------------------------------
export function cracks(P, quads, w = 1, o = {}) {
  for (const q of quads) {
    const l = [...q, q[0]].map(([x, y]) => [x, y, 1]);
    P.line(l, [4.6 * w, 4.6 * w], "#04222c", { wob: 2.4, ...o });
    P.line(l.map(([x, y, c]) => [x - 1, y - 1.4, c]), [1.9 * w, 1.9 * w], [1.3, 1.8, 1.75], { wob: 2.4, ...o });
  }
}
// the same web, caught while it runs outward from under the pup
export function running(P, u) {
  const seg = (a, b, delay, w) => {
    const k = clamp((u - delay) / 0.28);
    if (!k) return;
    const e = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], q = [[...a, 1], [...e, 1]];
    P.line(q, [5 * w, 3.6 * w], "#04222c", { wob: 2.4 });
    P.line(q.map(([x, y, c]) => [x - 1, y - 1.4, c]), [2.1 * w, 1.4 * w], [1.4, 1.9, 1.85], { wob: 2.4 });
    if (k < 1) P.fill(oval(e[0], e[1], 5, 5, 8), { col: [1.4, 2, 1.95], add: 0.7, soft: 7, wob: 0 });
  };
  IN.forEach((p, i) => {
    seg(C, p, 0.02 * (i % 3), 0.9);
    seg(p, IN[(i + 1) % 8], 0.22 + 0.015 * i, 1);
    seg(p, OUT[i], 0.3 + 0.02 * ((i * 3) % 8), 1);
    seg(OUT[i], OUT[(i + 1) % 8], 0.5 + 0.02 * ((i * 5) % 8), 0.9);
  });
}
function far(P, len) { // the cracks that run out past the ring
  OUT.forEach(([x, y], i) => {
    const a = Math.atan2(y - C[1], x - C[0]) + (hash(i + 5) - 0.5), L = len * (0.3 + hash(i + 9)), q = [[x, y, 1], [x + Math.cos(a) * L * 0.5 + 9, y + Math.sin(a) * L * 0.34 - 7, 1], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.66, 1]];
    P.line(q, [3.6, 2.2, 0], "#04222c"); P.line(q.map(([px, py, c]) => [px - 1, py - 1, c]), [1.6, 1, 0], [1.2, 1.7, 1.65]);
  });
}
// what is under the painted glass: black, and a long way down
export function hole(P) {
  const q = OUT.map(([x, y]) => [x, y, 1]);
  P.fill(q, { col: "#02151d", col2: "#000306", grad: [640, 520, 640, 640], ink: "#021218", inkW: 4, wob: 0.6 });
  P.line([...q, q[0]].slice(3, 8).map(([x, y]) => [x, y + 6, 1]), [0, 9, 0], "#1c6a72", { clip: q });
  for (let i = 0; i < 26; i++) { const x = 500 + 270 * hash(i + 40), y = 520 + 150 * hash(i + 80), r = 1 + 2.2 * hash(i) ** 2; P.fill(oval(x, y, r, r, 6), { clip: q, col: "#6fd8d2", wob: 0 }); }
}
function pup(P, stretch = 1, eyes = true) {
  const up = (x, y) => [634 + (x - 634) * (1 - 0.3 * (stretch - 1) * Math.min(1, (640 - y) / 60)), 640 + (y - 640) * stretch];
  for (const [dx, dy] of [[-4, -1], [4, -2], [0, -5]]) P.with((x, y) => [x + dx, y + dy], () => P.with(up, () => PUP.forEach((q) => P.fill(q, { col: "#157f86", wob: 0.2 }))));
  P.with(up, () => {
    PUP.forEach((q) => P.fill(q, { col: BLACK, wob: 0.2 }));
    if (eyes) for (const s of [-1, 1]) { // his eyes, already
      const q = [[636 + s * 8, 581, 1], [636 + s * 17, 576], [636 + s * 27, 574, 1], [636 + s * 18, 581]];
      P.fill(q, { col: [2.2, 1.7, 0.5], wob: 0 }); P.fill(oval(636 + s * 17, 578, 16, 10), { col: [0.35, 0.27, 0.05], add: 1, soft: 9, wob: 0 });
    }
  });
}
function splinters(P, seed, n, [x, y], r, size = 1) {
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * 6.283, d = r * (0.35 + hash(i + seed + 30)), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.8, s = size * (4 + 11 * hash(i + seed + 60) ** 2), th = a + 3 * hash(i + seed + 90);
    const q = [[X + s * 1.9 * Math.cos(th), Y + s * 1.9 * Math.sin(th), 1], [X + s * Math.cos(th + 2.3), Y + s * Math.sin(th + 2.3), 1], [X + s * 0.6 * Math.cos(th + 4.3), Y + s * 0.6 * Math.sin(th + 4.3), 1]];
    P.fill(q, { col: i % 3 ? "#2c8c94" : "#e6fffb", col2: "#06303c", grad: [X + s, Y - s, X - s, Y + s], hard: 0.8, ink: "#021016", inkW: 1.6, wob: 0 });
  }
}
const floor = (P, rx) => P.fill(oval(640, 669, rx, rx * 0.13), { col: "#0b3a40", a1: 0.55, soft: 6, wob: 0 });
// his seams, only where he is
const seams = (P, w) => cracks(P, CELLS, w, { clip: MAN });
// the dock's snow thrown out low behind his heels by the landing: one flat torn ring, g its spread
function ring(P, g) {
  const n = 40, at = (i, k) => { const a = (i / n) * 6.2832, j = 1 + 0.16 * hash(i % n) + (i % 2 ? 0.1 : 0); return [646 + 300 * g * k * j * Math.cos(a), 672 + 34 * g * k * j * Math.sin(a), 1]; };
  for (const [k, col, a1] of [[1.06, "#2c6c74", 0.9], [1, "#cfe9ea", 0.95], [0.82, "#7fb2ba", 1], [0.66, "#16434e", 1]]) P.fill(Array.from({ length: n }, (_, i) => at(i, k)), { col, a1, wob: 0.6 });
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, x = 646 + s * (250 + 150 * hash(i + 3)) * g, y = 668 - (4 + 34 * hash(i + 9)) * g; P.line([[x, y], [x + s * (14 + 18 * hash(i)), y - 4]], [5 * hash(i + 5) + 2, 0], i % 3 ? "#e8f8f6" : "#7fb0b8", { wob: 0 }); }
}
// u < .4 still falling; then the knees take it deep while the coat stays up; then he rises and it comes down late
const AIR = [0.95, 1.05, -110];
export function landed(P, t, o, u = 1) {
  const air = u < 0.4, deep = air ? 0 : u < 0.75 ? 1 : 0.22;
  // boots stay, the knees go out and everything above them comes down
  const crouch = (x, y) => { const above = clamp((790 - y) / 210), knee = Math.sin(Math.PI * clamp((790 - y) / 230)); return [x + Math.sign(x - 652) * knee * 44 * deep, y + 128 * deep * above]; };
  const pose = air ? (x, y) => [652 + (x - 652) * AIR[0], 800 + (y - 800) * AIR[1] + AIR[2]] : crouch;
  // one hard shadow under both boots, thrown away from the warm side
  P.fill([[548, 668, 1], [604, 656], [700, 654], [792, 662], [880, 684, 1], [770, 690], [660, 684], [586, 682]], { col: "#03151c", a1: air ? 0.5 : 0.92, wob: 0.4 });
  P.fill(oval(646, 672, 230, 40), { col: [0.1, 0.5, 0.5], add: 1, soft: 40, a1: air ? 0.2 : 0.35, wob: 0 });
  if (!air) cracks(P, [[[640, 672], [500, 692], [430, 718], [640, 672]], [[640, 672], [790, 690], [880, 678], [640, 672]]], 1);
  if (!air) ring(P, u < 0.75 ? 0.8 : 1.05);
  rimmed(P, pose, { t, wind: air || deep === 1 ? 2.6 : 1.4, lid: 0.55, ...o });
}
// him in a warm rim from one side and the water's light from under
function rimmed(P, pose, o) {
  const man = (Q, dx, dy) => Q.with((x, y) => [x + dx, y + dy], () => Q.with(onPlate, () => Q.with(pose, () => stand(Q, o))));
  man(flat(P, "#ffa24a"), -5, -2);
  man(flat(P, "#a6fff0"), 1, 4.5);
  man(P, 0, 0);
}
// ---- six drawings there ---------------------------------------------------------------------------------------------------------------
// where each ring pane hangs once it has turned, and what is on its back: [x, y, size, turn, point of his portrait, magnification]
const EYE = [668, 234], PIECES = [
  [850, 470, 1.9, 0.24, [345, 668], 0.42], // the cuff of the gloved hem
  [812, 252, 2.2, -0.2, EYE, 0.55], // an eye
  [662, 128, 1.7, 0.14, [690, 96], 0.55], // the swept hair
  [478, 232, 2.0, -0.3, [742, 318], 0.5], // the muzzle
  [430, 430, 2.1, 0.18, [578, 500], 0.5], // the red lining
  [520, 610, 1.3, -0.4, [916, 640], 0.8], // the clock clasp
  [790, 632, 1.3, 0.3, [884, 452], 0.6], // red again
  [632, 344, 2.5, -0.08, [808, 244], 0.5], // the other eye
];
const THERE = [
  (F, t, u) => {
    F.cels((P) => running(P, u));
    if (u < 0.55) return;
    F.g.draw(F.air.VANE_HEAL, F.paint, { uT: t, uK: 1, uCam: [-F.jolt[0], -F.jolt[1], 1], uPlate: F.plate(t) }, "over");
    F.cels((P) => { far(P, 210 * u); cracks(P, [...RING, ...CORE]); pup(P); });
  },
  (F, t, u) => {
    const k = outBack(0.25 + 0.75 * u);
    F.cels((P) => { far(P, 260); hole(P); });
    RING.forEach((q, i) => { const m = mid(q), dx = m[0] - C[0], dy = m[1] - C[1]; shard(F, t, q, { at: [m[0] + dx * 0.34 * k, m[1] + (dy * 0.34 - 20 - 34 * hash(i + 2)) * k], rot: 0.5 * (hash(i + 7) - 0.5) * k, sx: 1 - (0.45 - 0.45 * hash(i + 4)) * k }); });
    F.cels((P) => { pup(P, 1.2 + 0.75 * u); splinters(P, 3, 16, [636, 540], 60 + 80 * u); });
  },
  (F, t, u) => {
    keep(F, F.vaneFace, (P) => portrait(P, { t, lid: 1.15 }));
    F.cels((P) => hole(P));
    // each piece flies out, goes edge-on and comes round with him painted on its back
    PIECES.forEach(([x, y, size, rot, on, mag], i) => {
      const p = clamp((u * 1.45 - i * 0.05) / 0.62), back = p >= 0.5, fly = outCubic(p), m = mid(RING[i]);
      const flat = Math.max(0.05, Math.abs(Math.cos(Math.PI * p)));
      shard(F, t, RING[i], { at: [m[0] + (x - m[0]) * fly, m[1] + (y - m[1]) * fly - 40 * Math.sin(Math.PI * p)], rot: rot * fly, sx: flat * [1, 1, 0.8, 0.9, 1, 0.85, 0.7, 1][i], size: 1 + (size - 1) * fly, back, tex: F.vaneFace, on: back ? on : undefined, mag: back ? mag : 1 });
    });
    CORE.forEach((q, i) => shard(F, t, q, { at: [[566, 140], [760, 372], [530, 520]][i], rot: 1.2 + i + u, sx: 0.22, size: 0.9 })); // still on their painted side
    F.cels((P) => splinters(P, 21, 30, [640, 390], 150 + 130 * u, 1.2));
  },
  (F, t, u) => {
    him(F, { t, dim: 0.12 });
    F.cels((P) => floor(P, 130));
    const e = 1 - inCubic(u); // the last of the way is the fastest
    SLIVERS.forEach((q, i) => {
      const m = mid(q), h = hash(i + 31), far = 0.12 + 0.95 * e;
      shard(F, t, q, { at: [m[0] + ((m[0] - 690) * 0.75 + (h - 0.5) * 110) * far, m[1] + ((m[1] - 400) * 0.55 + (hash(i + 8) - 0.5) * 90) * far], rot: (h - 0.5) * (0.25 + 2.2 * e), sx: 1 - 0.55 * e * hash(i), size: 0.95, back: true });
    });
    F.cels((P) => splinters(P, 44, 22, [650, 390], 100 + 230 * e));
  },
  (F, t, u) => {
    const drop = -22 * (1 - u);
    F.cels((P) => {
      floor(P, 165);
      P.with((x, y) => [x, y + drop], () => {
        P.with(onPlate, () => stand(P, { t, silhouette: true, rim: RIM, wind: 1.4 }));
        // the lining alone has colour
        P.with(onPlate, () => { for (const q of [[[579, 196], [606, 244], [657, 297], [700, 238], [719, 184]], [[668, 344], [664, 410], [636, 452]], [[668, 462], [640, 560], [604, 700], [598, 744]], [[704, 466], [740, 580], [776, 690], [812, 750]]]) { P.line(q, [0, 9, 7, 0], "#c4301d"); P.line(q, [0, 3, 2.4, 0], "#ff6a3c"); } });
      });
      seams(P, 1 - 0.6 * u);
      splinters(P, 61, 12, [650, 400], 210 + 90 * u, 0.8);
    });
  },
  (F, t, u) => { F.cels((P) => { landed(P, t, {}, u); splinters(P, 77, 14, [640, 560], 180 + 110 * u); }); },
];

// ---- and six back ---------------------------------------------------------------------------------------------------------------------
const apart = (F, t, e, o = {}) => CELLS.forEach((q, i) => {
  const m = mid(q), h = hash(i + 57), turned = o.turn && i % 3 !== 1;
  shard(F, t, q, { at: [m[0] + (m[0] - 690) * 0.5 * e + (h - 0.5) * 60 * e, m[1] + (m[1] - 400) * 0.3 * e + 110 * e * e * h], rot: (h - 0.5) * 1.1 * e, sx: o.turn ? (turned ? 0.62 : 0.24) : 1 - 0.25 * e * hash(i), size: 1 - 0.14 * e, back: !turned, mag: 1 });
});
const falling = (F, t, e) => RING.forEach((q, i) => {
  const m = mid(q), dx = m[0] - C[0], dy = m[1] - C[1], h = hash(i + 70);
  shard(F, t, q, { at: [m[0] + dx * 1.5 * e, m[1] + dy * 0.7 * e - 250 * e * (0.35 + h)], rot: (h - 0.5) * 2.4 * e, sx: 1 - 0.6 * e * hash(i + 3), size: 1 + 0.5 * e });
});
const BACK = [
  (F, t) => {
    F.cels((P) => { floor(P, 165); P.with(onPlate, () => stand(P, { t, lid: 0 })); seams(P, 1.2); splinters(P, 91, 8, [680, 300], 150); });
  },
  (F, t) => {
    him(F, { t, lid: 0 });
    F.cels((P) => floor(P, 130));
    apart(F, t, 0.34);
    F.cels((P) => splinters(P, 103, 24, [650, 390], 260));
  },
  (F, t) => {
    him(F, { t, lid: 0 });
    F.cels((P) => hole(P));
    apart(F, t, 1, { turn: true });
    F.cels((P) => splinters(P, 117, 34, [650, 400], 300, 1.2));
  },
  (F, t) => {
    F.cels((P) => { far(P, 260); hole(P); });
    falling(F, t, 0.9);
    CELLS.slice(0, 9).forEach((q, i) => { const m = mid(q), h = hash(i + 95); shard(F, t, q, { at: [m[0] + (m[0] - 690) * 0.55, m[1] - 20 + 90 * h], rot: (h - 0.5) * 0.9, sx: 0.55 + 0.45 * hash(i + 6), size: 0.72 }); }); // painted side up: rock, cave, sky
    F.cels((P) => splinters(P, 131, 24, [640, 420], 240));
  },
  (F, t) => {
    F.cels((P) => { far(P, 230); hole(P); });
    falling(F, t, 0.2);
    F.cels((P) => { pup(P, 1.12, false); splinters(P, 143, 12, [636, 560], 140, 0.7); });
  },
  (F) => {
    F.cels((P) => { cracks(P, RING, 0.45); splinters(P, 151, 9, [636, 590], 150, 0.6); });
  },
];

const frame = (list, gone) => (F, n, { t = 0, u = 1 } = {}) => { const i = Math.max(0, Math.min(5, Math.floor(n))); plate(F, t, i < gone && !(list === THERE && i === 0)); list[i](F, t, clamp(u)); };
export const change = frame(THERE, 6);
export const changeBack = frame(BACK, 5);
