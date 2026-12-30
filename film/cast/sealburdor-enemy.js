// The serpent of black smoke: the body is a shader (a tube of smoke along a fixed coil), the head is drawn, facing left. Both take the
// same placement { x, y, s }: serpent(F, t, at, cam) is the whole beast, prey(P, t) the glass whose light it is drawing into its mouth.
import { flat } from "./hero-kit.js";
import { blade, INK } from "./instinct-seal.js";
import { hash } from "./seal-head.js";
import { glsl } from "../gl.js";

const SMOKE = ["#3a2c5a", "#17102a", "#0b0716", "#04030a", "#8d86d8"];
const oval = (x, y, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);

// uB.xy the head's place, uB.z its size; uA.x 0 the coil behind the head, 1 the loose wisps in front of the lens
const BODY = glsl`
float cap(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - mix(ra, rb, h); }
float sm(float a, float b) { float h = clamp(.5 + .5 * (b - a) / 90., 0., 1.); return mix(b, a, h) - 90. * h * (1. - h); }
float coil(vec2 q) {
  float d = cap(q, vec2(120, -30), vec2(330, -80), 108., 122.);
  d = sm(d, cap(q, vec2(330, -80), vec2(520, -20), 122., 112.));
  d = sm(d, cap(q, vec2(520, -20), vec2(590, 170), 112., 104.));
  d = sm(d, cap(q, vec2(590, 170), vec2(440, 340), 104., 96.));
  d = sm(d, cap(q, vec2(440, 340), vec2(160, 430), 96., 84.));
  d = sm(d, cap(q, vec2(160, 430), vec2(-260, 560), 84., 60.));
  return d;
}
float far_(vec2 q) {
  float d = cap(q, vec2(600, 40), vec2(640, -220), 80., 62.);
  d = min(d, cap(q, vec2(640, -220), vec2(420, -330), 62., 46.));
  d = min(d, cap(q, vec2(420, -330), vec2(60, -300), 46., 30.));
  return min(d, cap(q, vec2(60, -300), vec2(-260, -380), 30., 6.));
}
void main() {
  vec2 p = sheet(), q = (p - uB.xy) / uB.z;
  vec2 w = vec2(fbm(q * .012 + vec2(-uT * .9, 0.)), fbm(q * .012 + vec2(7., uT * .7))) - .5;
  if (uA.x > .5) {
    float n = fbm(q * vec2(.0045, .009) + w * 1.6 + vec2(-uT * .5, 3.));
    float k = smoothstep(.56, .78, n) * smoothstep(240., 520., length(q - vec2(-60, 40))) * .9;
    vec2 r = q + w * 120. + (vec2(noise(q * .03 + uT), noise(q * .03 + 9.)) - .5) * 34.;
    float m = length(r - vec2(290, 40)) - 92.;
    m = min(m, length(r - vec2(230, 150)) - 72.); m = min(m, length(r - vec2(80, 275)) - 58.);
    m = min(m, length(r - vec2(330, -130)) - 58.); m = min(m, length(r - vec2(-90, 340)) - 46.);
    m = min(m, length(r - vec2(-70, 318)) - 44.); m = min(m, length(r - vec2(40, 300)) - 40.); m = min(m, length(r - vec2(190, -185)) - 50.);
    float trail = smoothstep(.54, .76, fbm(vec2(q.x * .011 - uT * 1.1, q.y * .03 - q.x * .012) + w * 1.3)) * smoothstep(-20., 90., q.x) * smoothstep(250., 130., abs(q.y - q.x * .12));
    k = max(k, trail * .8);
    m = min(m, length(r - vec2(205, -40)) - 56.); m = min(m, length(r - vec2(150, 85)) - 46.);
    float puff = smoothstep(34., -34., m);
    vec3 c = vec3(.012, .007, .03) + vec3(.03, .018, .07) * smoothstep(.45, .7, fbm(r * .014 + 5.));
    float a = max(k, puff * .97);
    o = vec4(mix(vec3(.012, .008, .026), c, puff) * a, a); return;
  }
  vec2 s = q + w * 34.;
  float d = coil(s), e = far_(s);
  vec3 c = vec3(0); float a = 0.;
  // the loop behind, paler for the air between
  float af = smoothstep(5., -9., e); c = vec3(.035, .026, .072) * af; a = af;
  c += vec3(.09, .11, .26) * smoothstep(12., 0., abs(e + 4.)); a = max(a, smoothstep(12., 0., abs(e + 4.)) * .5);
  // wisps standing off the body
  float wisp = exp(-max(d, 0.) / 70.) * smoothstep(.36, .72, fbm(q * .02 + w * 3. + vec2(-uT * 1.4, uT * .3)));
  c = c * (1. - wisp) + vec3(.02, .012, .045) * wisp; a = a + wisp * (1. - a);
  float body = smoothstep(18., -14., d), d0 = coil(q + w * 8.);
  if (body > 0.) {
    vec2 g = vec2(coil(s + vec2(3, 0)) - d, coil(s + vec2(0, 3)) - d); g /= max(length(g), 1e-4);
    float lit = dot(g, vec2(-.35, -.94)), round_ = smoothstep(-105., -8., d);
    vec3 col = vec3(.006, .004, .016) + vec3(.03, .018, .07) * smoothstep(.45, .75, fbm(q * .009 + w * 2.6 + vec2(-uT * .6, 0.)));
    col += vec3(.1, .085, .32) * round_ * smoothstep(-.1, .8, lit) + vec3(.09, .04, .02) * round_ * smoothstep(.2, .9, -lit);
    // scales, faint, one row under the next
    vec2 sc = q / vec2(46., 34.); sc.x += .5 * mod(floor(sc.y), 2.); vec2 f = fract(sc) - vec2(.5, .2);
    col += vec3(.07, .055, .17) * smoothstep(.07, .01, abs(length(f) - .46)) * step(0., f.y) * smoothstep(-6., -40., d) * smoothstep(-.2, .7, lit) * smoothstep(-100., -55., d);
    // cold light from above, warm from the candles below
    col = mix(col, vec3(.085, .07, .23), smoothstep(-46., -30., d) * step(.3, lit));
    col += vec3(.3, .38, .9) * smoothstep(6., 1.5, abs(d0 + 16.)) * smoothstep(.2, .7, dot(g, vec2(-.35, -.94)));
    col += vec3(.3, .14, .05) * smoothstep(9., 3., abs(d0 + 15.)) * smoothstep(.55, .9, dot(g, vec2(-.6, .8)));
    c = c * (1. - body) + col * body; a = a + body * (1. - a);
  }
  o = vec4(c, a);
}`;
export const loadSerpent = (F) => F.shader("SB_SERPENT", BODY);

export function headSerpent(P, t, gape = 1) {
  const drop = (y) => y * (0.55 + 0.45 * gape);
  // smoke torn off the crest, streaming back
  [[[40, -140], [330, -300], 90, -40], [[110, -120], [430, -220], 84, -24], [[160, -70], [470, -110], 72, 20], [[-20, -150], [170, -330], 66, -34], [[180, 40], [420, 120], 76, 30], [[80, 130], [280, 290], 60, 26]].forEach(([a, b, w, bend], i) => {
    const tip = [a[0] + (b[0] - a[0]) * 0.67, a[1] + (b[1] - a[1]) * 0.67];
    blade(P, [a, tip, w * 0.8, bend * 0.67], { pal: SMOKE, t, wind: 4, i, ink: 3 });
    for (let j = 0; j < 4; j++) P.fill(oval(tip[0] + (j - 1) * 24 + 8 * Math.sin(t * 3 + i + j), tip[1] - 6 * j + 10 * Math.sin(t * 2 + j * 2), 30 - 3 * j, 22 - 2 * j), { col: "#160f2c", a1: 0.8 - 0.14 * j, soft: 18, wob: 8 });
  });
  const skin = { col: "#130c26", col2: "#030208", hard: 0.55, jag: 14, tex: 0.35, ink: INK, inkW: 5 };
  // the throat, then the lower jaw
  const maw = [[-292, 34], [-150, 22], [0, 16], [128, 34], [40, drop(120)], [-90, drop(196)], [-214, drop(244)], [-180, drop(130)]];
  P.fill(maw, { col: "#240a34", col2: "#04010a", grad: [-160, 40, 40, 140], hard: 0.45, ink: INK, inkW: 4 });
  P.fill(oval(-40, 74, 130, 70), { clip: maw, col: [0.05, 0.1, 0.3], add: 1, soft: 70, wob: 0 });
  const jaw = [[126, 36, 1], [30, drop(112)], [-90, drop(188)], [-222, drop(238), 1], [-242, drop(268)], [-206, drop(298)], [-70, drop(282)], [92, drop(206)], [226, 96], [240, 10]];
  P.fill(jaw, { ...skin, grad: [-60, 120, -20, 280] });
  P.fill([[-200, drop(268)], [-60, drop(240)], [80, drop(164)], [210, 66], [200, 110], [70, drop(214)], [-80, drop(286)], [-200, drop(296)]], { clip: jaw, col: "#2e2150", a1: 0.5 });
  for (let i = 0; i < 6; i++) P.line([[-190 + 58 * i, drop(288 - 30 * i)], [-168 + 58 * i, drop(272 - 30 * i)], [-160 + 58 * i, drop(250 - 30 * i)]], [0, 4, 0], "#6a5aa8", { clip: jaw });
  P.line([[-222, drop(238)], [-90, drop(188)], [30, drop(112)], [126, 36]], [2, 5, 4, 2], "#7d5ea8");
  const tooth = (q, o = {}) => P.fill(q, { col: "#f4f1ff", col2: "#8b86b8", grad: [q[0][0] - 8, q[0][1], q[0][0] + 14, q[0][1] + 8], hard: 0.6, ink: INK, inkW: 3, wob: 0.2, ...o });
  // lower fang and small teeth
  tooth([[-222, drop(246), 1], [-222, drop(190)], [-240, drop(140), 1], [-196, drop(182)], [-184, drop(232), 1]]);
  for (let i = 0; i < 6; i++) { const x = -166 + 42 * i, y = drop(220 - 27 * i), h = (i % 2 ? 30 : 48) - 3 * i; tooth([[x - 10, y + 4, 1], [x - 2, y - h * 0.5], [x + 9, y - h, 1], [x + 8, y - h * 0.4], [x + 10, y - 7, 1]]); }
  // upper head: a long wedge, the snout hooked over the lip
  const skull = [[-296, 46, 1], [-334, 4], [-330, -38], [-286, -76], [-200, -100], [-100, -142], [30, -184], [96, -176, 1], [160, -140], [258, -58], [246, 20], [128, 40, 1], [0, 20], [-150, 28]];
  P.fill(skull, { ...skin, grad: [-60, -170, 0, 20] });
  P.fill([[-334, 4], [-290, -20], [-180, -30], [-40, -22], [80, -10], [180, -20], [128, 44], [0, 24], [-150, 32], [-296, 46]], { clip: skull, col: "#1a0f32" });
  P.fill([[-324, -40], [-280, -72], [-196, -94], [-110, -128], [-150, -96], [-260, -60]], { clip: skull, col: "#2a1f52" });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const x = -40 + 30 * i + 14 * r, y = -44 + 17 * r - 5 * i * (r < 2 ? 1 : 0); if (x > 60 || r > 1) P.line([[x, y - 10], [x + 15, y], [x, y + 10]], [0, 3, 0], "#5a4894", { clip: skull }); }
  P.line([[-296, 40], [-150, 24], [0, 16], [128, 36]], [3, 6, 5, 2], "#8a6ab8");
  P.line([[-330, -36], [-286, -74], [-200, -98], [-100, -140], [30, -182], [96, -176], [160, -140]], [1, 5, 4, 6, 7, 5, 2], [0.45, 0.6, 1.5]);
  // teeth, and two long curved fangs
  for (let i = 0; i < 7; i++) { const x = -160 + 40 * i, y = 24 - 2 * i + (i > 4 ? 12 : 0), h = (i % 2 ? 26 : 46) - 2.4 * i; tooth([[x - 11, y - 2, 1], [x + 11, y - 2, 1], [x + 9, y + h * 0.5], [x - 1, y + h, 1], [x - 3, y + h * 0.45]]); }
  tooth([[-288, 36, 1], [-282, 100], [-246, 168, 1], [-258, 100], [-244, 34, 1]], { z: 1 });
  tooth([[-226, 30, 1], [-220, 72], [-196, 112, 1], [-200, 70], [-188, 28, 1]]);
  // nostril
  P.fill([[-308, -30], [-286, -46], [-274, -36], [-290, -28]], { col: "#000000" });
  P.line([[-312, -36], [-290, -54], [-270, -44]], [0, 4, 0], "#8a78c8");
  eyeSerpent(P);
}
// the eye: pale, sick green, a slit, under a heavy brow
export function eyeSerpent(P) {
  P.fill([[-170, -66], [-110, -116], [-20, -122], [44, -84], [-30, -44], [-110, -40]], { col: "#06030c" });
  const eye = [[-150, -66, 1], [-106, -98], [-40, -108], [20, -92, 1], [-30, -64], [-96, -56]];
  P.fill(oval(-66, -80, 110, 60), { col: [0.2, 0.42, 0.14], add: 1, soft: 60, wob: 0 });
  P.fill(eye, { col: [1.25, 1.75, 0.8], col2: [0.34, 0.66, 0.3], grad: [-70, -62, -60, -100], hard: 0.55, ink: INK, inkW: 4 });
  P.fill(oval(-84, -81, 9, 34), { clip: eye, col: "#05100a", wob: 0 });
  P.fill(oval(-100, -88, 8, 6), { clip: eye, col: [2, 2.2, 1.9], wob: 0 });
  P.fill([[-176, -78, 1], [-112, -124], [-20, -136], [62, -108, 1], [22, -94, 1], [-44, -112], [-108, -100]], { col: "#0c0718", ink: INK, inkW: 4 });
  P.line([[-164, -90], [-110, -122], [-30, -132], [54, -108]], [0, 6, 5, 0], "#7462b4");
}
// the forked tongue
export function tongue(P, t) {
  const s = 14 * Math.sin(t * 9), root = [[20, 66], [-90, 128], [-200, 110 + s], [-290, 132]];
  P.line(root, [20, 12, 7, 5], INK); P.line(root, [12, 7, 3.4, 2.4], "#7a2f7e");
  for (const d of [-1, 1]) { const q = [[-290, 132], [-326, 134 + 14 * d], [-366, 126 + 34 * d + s]]; P.line(q, [6, 4, 0], INK); P.line(q, [2.6, 1.8, 0], "#b04a9a"); }
}
// a glass on its side in the air, its silver thread being pulled out of it into the mouth
export function prey(P, t, { x = -420, y = 226, s = 1 } = {}) {
  const at = (u, v) => [x + s * (u * 0.9 + v * 0.44), y + s * (-u * 0.44 + v * 0.9)];
  P.fill(oval(x, y, 190 * s), { col: [0.1, 0.24, 0.55], add: 1, soft: 180 * s, wob: 0 });
  const bulb = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.2832; return at(74 * Math.cos(a), 74 * Math.sin(a)); });
  P.fill(bulb, { col: "#4a78c0", col2: "#10204a", grad: [...at(-40, -40), ...at(50, 60)], hard: 0.4, ink: INK, inkW: 4, a1: 0.82 });
  P.fill([at(52, -26), at(120, -24), at(120, 24), at(52, 26)], { col: "#3c66aa", col2: "#152a58", grad: [...at(80, -24), ...at(80, 24)], ink: INK, inkW: 4 });
  P.fill([at(118, -34), at(150, -30), at(150, 30), at(118, 34)], { col: "#b0804a", col2: "#4a2a18", grad: [...at(120, -30), ...at(140, 30)], ink: INK, inkW: 3.6 });
  P.line([at(-56, -24), at(-40, -52), at(-8, -62)], [0, 9 * s, 0], [1.2, 1.5, 1.9]);
  P.line([at(46, 40), at(20, 58), at(-6, 62)], [0, 4 * s, 0], [0.7, 1, 1.5]);
  // the thread: a coil still in the glass, then drawn thin across the air to the throat
  const thread = Array.from({ length: 40 }, (_, i) => { const u = i / 39; if (u < 0.45) { const a = u * 28 + t * 5; return at(-30 + 200 * u + 10 * Math.cos(a), 30 * Math.sin(a) * (1 - u)); } const v = (u - 0.45) / 0.55, [x0, y0] = at(62, 0); return [x0 + (-40 - x0) * v, y0 + (88 - y0) * v + 26 * Math.sin(v * 9 - t * 8) * Math.sin(3.14 * v)]; });
  P.line(thread, [13, 10, 6], [0.25, 0.55, 1.3], { add: 1, soft: 9, wob: 0 });
  P.line(thread, [7, 5.4, 3], [1.9, 2.3, 2.8], { wob: 0 });
  P.fill(oval(...at(-6, 0), 16 * s), { col: [2, 2.4, 3], soft: 14 * s, wob: 0 });
  for (let i = 0; i < 9; i++) { const u = (hash(i) + t * 0.8) % 1, [a, b] = thread[Math.floor(u * 39)]; P.fill(oval(a + 30 * (hash(i + 3) - 0.5), b + 34 * (hash(i + 7) - 0.5), 3.4 * (1 - u) + 1), { col: [1.8, 2.1, 2.6], wob: 0 }); }
}
// the swallowed lights glowing in the coils and silver threads hung down them; drawn in the body shader's own units
const GUT = [[250, -62], [430, -52], [566, 80], [540, 244], [430, 336], [250, 398]];
export function innards(P, t) {
  GUT.forEach(([x, y], i) => {
    const k = 0.8 + 0.2 * Math.sin(t * 5 + i * 2);
    P.fill(oval(x, y, 74), { col: [0.26 * k, 0.45 * k, 0.95 * k], add: 1, soft: 52, wob: 0 });
    P.line([[x - 5, y - 24], [x + 10, y - 8], [x - 9, y + 8], [x + 4, y + 25]], [0, 9, 8, 0], [1.5, 1.9, 2.5], { wob: 0 });
  });
  [[190, 40, 150], [330, 30, 190], [610, 210, 170], [500, 380, 130], [360, 448, 150], [130, 500, 110]].forEach(([x, y, L], i) => {
    const q = Array.from({ length: 12 }, (_, j) => { const u = j / 11; return [x + 16 * Math.sin(u * 9 + t * 4 + i) * u, y + L * u]; });
    P.line(q, [2, 4, 4], [0.9, 1.2, 1.8], { wob: 0 });
    P.fill(oval(q[11][0], q[11][1], 7, 10), { col: [1.8, 2.2, 2.8], soft: 6, wob: 0 });
  });
}
// the whole beast. at: the head's place and size; gape: how far the jaws stand open
export function serpent(F, t, { x = 700, y = 300, s = 1, gape = 1, front, lick = true } = {}, cam) {
  F.sky("SB_SERPENT", { t, b: [x, y, s, 0], a: "#000000", blend: "over", ...cam });
  F.cels((P) => P.with((u, v) => [x + s * u, y + s * v, s], () => { innards(P, t); headSerpent(P, t, gape); if (lick) tongue(P, t); front?.(P); }), cam);
}
// the same beast before anyone has looked at it: a shape against the window and one eye open
export function lurk(F, t, { x, y, s }, cam) {
  F.cels((P) => {
    const sw = (i) => 7 * Math.sin(t * 2 + i), body = [[x + 70, y - 6], [x + 128, y + 34 + sw(1)], [x + 96, y + 112 + sw(2)], [x - 4, y + 142], [x - 22 + sw(3), y + 216], [x + 70, y + 262], [x + 180, y + 250]];
    P.line(body.map(([a, b]) => [a - 2, b - 4]), [80, 86, 78, 68, 62, 58, 50], [0.14, 0.2, 0.6], { wob: 0.3 });
    P.line(body, [70, 76, 68, 58, 52, 48, 42], "#06030e", { wob: 0.3 });
  }, cam);
  F.cels((P) => P.with((u, v) => [x + s * u, y + s * v, s], () => { headSerpent(flat(P, "#06030e"), t, 0.3); P.line([[-330, -36], [-286, -74], [-200, -98], [-100, -140], [30, -182], [96, -176], [160, -140]], [2, 10, 8, 12, 14, 10, 4], [0.3, 0.45, 1.25]); eyeSerpent(P); }), cam);
}
export const wisps = (F, t, { x = 700, y = 300, s = 1 } = {}, cam) => F.sky("SB_SERPENT", { t, b: [x, y, s, 0], a: "#ff0000", blend: "over", ...cam });
