// The Gravewarden: the pup on its dock becomes the keeper of the unlanded dead. Its planet of graves circles a black hole with
// an eye; the blade goes in, every grave lights, the dead efforts rise, bow and pour into the one blade; one cut opens the world.
import * as K from "../cast/gravewarden.js";
import * as D from "../cast/gravewarden-dead.js";
import { back as backView } from "../cast/gravewarden-back.js";
import { EYE } from "../cast/gravewarden-eye.js";
import { eye } from "../cast/gravewarden-face.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [660, 548]; // the pup's body in the plates
const FEET = 608;
const RED = "#c20d1c";
const HITS = [[2.17, 24, 0.22], [3.05, 8], [8.0, 34, 0.28], [13.9, 30, 0.22], [14.25, 16, 0.35]];

// a blood sky with a bone-white burst behind the head, so the black mane reads, and torn black cloud round it
const HALO = `
void main() {
  vec2 p = sheet(), n = vec2(.333, .943); p -= n * sign(dot(p - vec2(640, 380), n)) * uB.z; // the two halves part along the cut
  vec2 c = p - uB.xy; float r = length(c * vec2(.8, 1.05)) / 520.;
  vec2 q = p * .0045; q.x -= uT * .5; vec2 w = vec2(fbm(q * vec2(.6, 1.4)), fbm(q + 7.));
  float smoke = fbm9(q * vec2(1.3, 2.6) + 2.2 * w), torn = smoke + .3 * ridge(q * vec2(1.7, 3.) + w + 3.);
  float halo = smoothstep(1.25, 0., r + .6 * (smoke - .5));
  vec3 col = mix(vec3(.07, .004, .012), uA.rgb * .42, smoothstep(0., .42, halo));
  col = mix(col, uA.rgb * .82, smoothstep(.45, .48, halo));
  col = mix(col, vec3(.98, .42, .2), smoothstep(.68, .71, halo));
  col = mix(col, vec3(1., .9, .72), smoothstep(.82, .85, halo));
  col = mix(col, vec3(.028, .003, .007), smoothstep(.66, .685, torn) * (1. - smoothstep(.5, .8, halo)) * .95);
  float a = atan(c.y, c.x), ray = smoothstep(.62, .72, noise(vec2(a * 19., floor(uT * 8.)))) * smoothstep(.45, 1.1, r);
  col = mix(col, vec3(.02, .002, .006), ray * .55 * uK);
  vec2 i = floor(p / 29.), h = hash2(i); if (h.x < .06) col += vec3(1., .8, .62) * smoothstep(2.6, .4, length(p - (i + .5 + (h - .5) * .8) * 29. - vec2(9. * sin(uT + h.y * 6.), 0.))) * (1. - halo);
  o = vec4(col * (.9 + .2 * fbm(p * vec2(.5, .2))), 1);
}`;

// near-black skies with a bone rim. uA.a picks one: 0 a cold crescent, 1 columns of red rising, 2 rings drawn down to a point
const NIGHT = `
void main() {
  vec2 p = sheet(), c = p - uB.xy; float r = length(c), m = uA.a;
  float n = fbm9(p * vec2(.004, .007) + vec2(uT * .08, 0.) + 1.6 * fbm(p * .003));
  vec3 col = mix(vec3(.012, .002, .006), uA.rgb * .2, smoothstep(.52, .55, n));
  col = mix(col, uA.rgb * .38, smoothstep(.66, .68, n));
  if (m < .5) {
    float moon = smoothstep(2., -2., r - uB.z), bite = smoothstep(2., -2., length(c - vec2(-.2, .12) * uB.z) - uB.z * .97);
    col += uA.rgb * .5 * exp(-max(r - uB.z, 0.) / 90.);
    col = mix(col, vec3(.92, .84, .68), moon * (1. - bite));
  } else if (m < 1.5) {
    float s = fbm(vec2(p.x * .016 + 3., p.y * .0022 + uT * 1.4)), low = smoothstep(0., 720., p.y);
    col = mix(col, uA.rgb * .62, smoothstep(.6, .63, s) * low);
    col = mix(col, vec3(1., .42, .24), smoothstep(.73, .75, s) * low);
  } else {
    float a = atan(c.y, c.x), w = r / uB.z + .16 * fbm(vec2(a * 3., r * .01)) + a * .159 - uT * .7;
    float band = smoothstep(.8, .83, fract(w * 2.)) * smoothstep(uB.z * 3.4, uB.z * .9, r);
    col = mix(col * .55, uA.rgb * .2, band);
    col += vec3(.95, .86, .7) * smoothstep(7., 3., abs(r - uB.z * 1.55 - 14. * fbm(vec2(a * 4., uT)))) * smoothstep(-.2, .4, -sin(a));
  }
  vec2 i = floor(p / 37.), h = hash2(i); if (h.x < .07) col += vec3(1., .82, .66) * smoothstep(2.4, .3, length(p - (i + .5 + (h - .5) * .8) * 37.));
  o = vec4(col * (.9 + .2 * fbm(p * vec2(.5, .2))), 1);
}`;

// the cut: a torn wound through uB.xy at angle uB.w, uB.z px half wide, with the dock's daylight inside it
const RIFT = `
uniform sampler2D uTex;
void main() {
  vec2 p = sheet(), c = p - uB.xy, dir = vec2(cos(uB.w), sin(uB.w));
  float along = dot(c, dir), d = dot(c, vec2(-dir.y, dir.x));
  float torn = (fbm(vec2(along * .018, 3. + step(0., d) * 9.)) - .5) * (30. + uB.z * .35);
  float w = uB.z * (1. - .55 * smoothstep(120., 900., abs(along))) , e = abs(d) - w - torn;
  // the wound looks straight through onto the gate and the mountain, at their own size, with the pup held out of it
  vec2 uv = (p - vec2(0., 170. * (1. - smoothstep(250., 800., uB.z)))) / vec2(1280, 720); uv.y = 1. - uv.y;
  vec2 q = vec2(uv.x, 1. - uv.y) * vec2(1280, 720); // pup painted out: the pad's grey inside the pad, the sand below it
  vec2 src = mix(vec2(q.x, clamp(q.y + 100., 655., 715.)), vec2(q.x, 436.), smoothstep(1.03, .97, length((q - vec2(657, 471)) / vec2(180, 72))));
  vec3 land = mix(texture(uTex, uv).rgb, texture(uTex, vec2(src.x / 1280., 1. - src.y / 720.)).rgb, smoothstep(1.08, .94, length((q - vec2(655, 540)) / vec2(108, 96))));
  vec3 day = land + vec3(.3, .24, .18) * smoothstep(-16., 0., e) * (1. - smoothstep(150., 600., uB.z));
  float in_ = smoothstep(1.5, -1.5, e), lip = smoothstep(7., 5., e) * (1. - in_);
  float tear = 14. + 16. * step(.5, noise(vec2(along * .06, step(0., d) * 7.))) * noise(vec2(along * .11, 2.));
  float ink = smoothstep(tear + 8., tear + 6., e) * (1. - in_) * (1. - lip), glow = exp(-max(e, 0.) / 46.) * (1. - in_) * uK;
  vec3 col = day * in_ + vec3(1.35, 1.2, 1.05) * lip + vec3(.03, .004, .008) * ink + uA.rgb * 1.6 * glow * (1. - lip - ink);
  o = vec4(col, clamp(in_ + lip + ink + glow * .7, 0., 1.));
}`;

export const load = async (F) => {
  F.shader("GRAVEHALO", HALO); F.shader("WARDENEYE", EYE); F.shader("RIFT", RIFT); F.shader("NIGHT", NIGHT);
  await F.loadPlates("p-epsilon-hollow");
};

const halo = (F, t, b = [640, 250], cam = {}, k = 1, part = 0) => F.sky("GRAVEHALO", { t, a: RED, b: [b[0], b[1], part, 0], k, ...cam });
const eyeSky = (F, t, x, y, R, open, cam = {}, look = 0, k = 1) => F.sky("WARDENEYE", { t, a: RED, aa: look, b: [x, y, R, open], k, ...cam });
const night = (F, t, mode, b, cam = {}) => F.sky("NIGHT", { t, a: RED, aa: mode, b, ...cam });
const embers = (F, t, k = 1) => F.sky("EMBERS", { t, a: "#ff2a1c", k, blend: "add" });
// the plate loop orbits the dock; only its first four drawings keep the pup on its spot, so those are played to and fro
const still = (F, t) => F.plates[[0, 1, 2, 3, 2, 1][Math.floor(t * 8) % 6]];
const plate = (F, t, cam = {}, aa = 0) => F.sky("PLATE", { t, tex: still(F, t), a: "#a80816", aa, b: [PUP[0], PUP[1] - 40, 0, 0], ...cam });
// seen from below: the feet spread and the head draws back
const lowAngle = (k) => (x, y) => { const s = 1 + (k * (y - 360)) / 360; return [640 + (x - 640) * s, y, s]; };

// a flat black shape of whatever is drawn, edged in red: the pup's shadow standing up as someone else
function shadow(P, draw, col = "#0a0306", rim = "#ff2430") {
  const fill = P.fill, line = P.line;
  P.fill = (pts, o = {}) => { if (!o.add && (o.a1 ?? 1) > 0.9 && !o.clip) fill.call(P, pts, { col, rim, rimW: 7, rimDir: [0, -1], wob: 3 }); };
  P.line = () => {};
  try { draw(); } finally { P.fill = fill; P.line = line; }
}

// a two-tone drawing: whatever `draw` paints as one flat shape of ink on bone (or bone on ink)
function twoTone(F, bone, cam, draw, eyes) {
  const ink = bone ? "#080204" : "#f4e6cc", paper = bone ? "#f4e6cc" : "#080204";
  F.cels((P) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: paper, wob: 0 }));
  F.cels((P) => {
    shadow(P, () => draw(P), ink, "#c20d1c");
    for (const [ex, ey, w] of eyes) P.fill([[ex - w, ey - w * 0.3, 1], [ex, ey - w * 0.1], [ex + w, ey - w * 0.3, 1], [ex, ey + w * 0.34]], { col: paper, wob: 0 });
  }, cam);
}

// ---- the place: the surface of the dead planet ----------------------------------------------------------------------------------
// a small far grave: one stone, one cut, lit red when woken
function marker(P, x, y, h, id, lit, col = "#2a151a", bloom = 1) {
  const lean = (hash(id + 3) - 0.5) * 0.45, q = (u, v, c) => [x + u * h - v * h * lean, y + v * h, c];
  const o = { col, ink: K.INK, inkW: Math.min(3, 1 + h * 0.03), rim: "#c8333a", rimW: Math.max(1.5, h * 0.08), rimDir: [0, -1], wob: 0.4 };
  if (id % 3 === 0) { P.line([q(0, 0.1), q(0, -1.2)], [h * 0.2, h * 0.18], col, { ink: K.INK }); P.line([q(-0.34, -0.84), q(0.34, -0.84)], [h * 0.18, h * 0.18], col, { ink: K.INK }); }
  else P.fill([q(-0.36, 0.1, 1), q(-0.36, -0.68), q(0, -1), q(0.36, -0.68), q(0.36, 0.1, 1)], o);
  if (lit <= 0) return;
  P.line([q(0, -0.78), q(0, -0.26)], [h * 0.07, h * 0.09], K.BLOOD.hot, { a1: lit });
  P.line([q(-0.16, -0.62), q(0.16, -0.62)], [h * 0.07, h * 0.07], K.BLOOD.hot, { a1: lit });
  if (bloom > 0) P.fill([q(-0.7, -0.5), q(0, -1.3), q(0.7, -0.5), q(0, 0.2)], { col: [0.5, 0.014, 0.014], add: 1, soft: h * 0.5, a1: lit * bloom, wob: 0 });
}
// a curved black ridge of the little world, crest at y, falling away by `drop` to the sides
function ridge(P, y, drop, col, seed, rim = "#e8303a") {
  const q = [];
  for (let i = 0; i <= 12; i++) { const u = i / 6 - 1; q.push([640 + u * 760, y + drop * u * u + 14 * (hash(seed + i) - 0.5)]); }
  P.fill([...q, [1420, 900, 1], [-140, 900, 1]], { col, col2: "#050102", grad: [640, y, 640, y + 150], ink: "#030001", inkW: 4, rim, rimW: 7, rimDir: [0, -1], tex: 0.6 });
}
const ground = (P, y, seed = 1) => {
  ridge(P, y, 60, "#1a090d", seed);
  for (let i = 0; i < 26; i++) { const x = 1340 * hash(i + seed * 3) - 30, gy = y + 40 + 110 * hash(i + 9), w = 10 + 40 * hash(i + 17); P.line([[x, gy], [x + w * 0.5, gy - 4 * hash(i)], [x + w, gy + 3]], [0, 3.6, 0], i % 3 ? "#3d1a1f" : "#7a2a2e"); }
};
// graveyard in three depths behind the hero; lit(x, y) says how awake each grave is
function yard(P, t, o = {}) {
  const { y = 560, lit = () => 0, horrors = true, seed = 0, bloom = 1 } = o;
  ridge(P, y - 70, 40, "#12060a", seed + 4, "#8a1c24");
  for (let i = 0; i < 34; i++) { const x = -20 + 39 * i + 18 * (hash(i + seed) - 0.5), u = (x - 640) / 760; marker(P, x, y - 66 + 40 * u * u, 22 + 26 * hash(i + seed + 2), i + seed, lit(x, y - 66) * (0.45 + 0.55 * bloom), "#1d0d12", bloom); }
  if (horrors) for (const [x, dy, s, kind, flip] of [[150, -10, 0.78, 0, 1], [1140, 0, 0.9, 2, -1], [380, -42, 0.42, 1, 1], [930, -46, 0.46, 0, -1]]) D.horror(P, { x, y: y + dy, s, kind, flip, seed: kind + 2, lit: lit(x, y + dy), t, rim: "#a81c26" });
  ridge(P, y, 56, "#1a090d", seed + 9);
  for (let i = 0; i < 15; i++) { const x = 20 + 90 * i + 40 * (hash(i + seed + 20) - 0.5), u = (x - 640) / 760; if (Math.abs(x - 640) < 130) continue; marker(P, x, y + 24 + 56 * u * u + 30 * hash(i + 8), 44 + 46 * hash(i + seed + 6), i + 1, lit(x, y + 30), bloom < 1 ? "#190c11" : "#3a2428", bloom); }
}
function foreStones(P, t, glow) {
  K.headstone(P, { x: 70, y: 770, w: 150, h: 270, ang: -0.16, side: 1, seed: 51, t, glow, tone: 1 });
  K.headstone(P, { x: 1218, y: 790, w: 170, h: 250, ang: 0.2, top: "broken", side: -1, seed: 52, t, glow, tone: 1 });
}

// black fire standing round the feet; it also hides the pup painted into the plate behind the hero's legs
function aura(P, t, x, y, k) {
  if (k <= 0) return;
  const q = [[x - 130 * k, y + 8, 1]];
  for (let i = 0; i < 13; i++) { const u = i / 12, h = (i % 2 ? 128 - 90 * Math.abs(u - 0.5) : 92 - 40 * Math.abs(u - 0.5)) * k * (0.9 + 0.25 * hash(i + Math.floor(t * 12))); q.push([x + (u - 0.5) * 210 * k, y - h, i % 2]); }
  q.push([x + 134 * k, y + 8, 1], [x + 50 * k, y + 22 * k], [x - 60 * k, y + 20 * k]);
  P.fill(q, { col: "#0a0306", col2: "#2a050b", grad: [x, y - 90 * k, x, y], rim: "#ff2430", rimW: 7, rimDir: [0, -1], wob: 4 });
}

// the pup as the plate shows it: round head with its two red earmuffs, and both flippers
const PUPSHAPE = [[630, 503], [632, 490], [644, 488], [650, 497], [660, 495], [670, 497], [676, 488], [688, 490], [690, 503], [702, 522], [706, 548], [710, 572], [722, 586], [731, 610, 1], [712, 607], [694, 590], [678, 599], [656, 601], [634, 594], [620, 578], [596, 579], [577, 571, 1], [592, 560], [614, 556], [612, 535], [618, 515]];

// ---- the pup's graves, the ones that burst up round it and sink again
const RING = [[470, 596, 46, 112, -0.2], [832, 600, 52, 128, 0.18], [552, 556, 34, 76, -0.08], [756, 552, 32, 72, 0.12], [396, 648, 64, 150, -0.3], [924, 652, 60, 138, 0.28]];
function ringStones(P, t, up, soil = 0) {
  RING.forEach(([x, y, w, h, a], i) => {
    const k = up(i);
    if (k <= (soil ? 0.01 : 0.21)) return; // not yet through the ground
    const out = ramp(0.2, 0.55, k); // the stone's top clears the ground at k 0.2
    if (!soil && out > 0) P.fill([[x - w * 0.9 * out, y + 8], [x, y + 8 - 14 * out], [x + w * 0.9 * out, y + 8], [x, y + 8 + 10 * out]], { col: "#14070a", ink: K.INK, inkW: 3 * out });
    const rise = soil ? (px, py) => [x + (px - x) * k, y + (py - y) * k, k] : (px, py) => [px, Math.min(y + 8, py + (1 - k) * h * 1.25)];
    P.with(rise, () => K.headstone(P, { x, y, w, h, ang: a, top: i % 3 === 1 ? "broken" : "arch", side: x < PUP[0] ? -1 : 1, seed: 60 + i, t, glow: 1.6, tone: i > 3 ? 1 : 0 }));
  });
}
// black wisps and bone chips spiralling round a point
function swirl(P, t, x, y, r, n, k, h = 260) {
  if (k <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (t * (0.6 + 0.5 * hash(i)) + hash(i + 7)) % 1, a = hash(i + 2) * 6.283 + t * 5 + u * 3, R = r * (1.15 - 0.6 * u);
    const at = (d) => [x + Math.cos(a - d) * R, y - h * (u - d * 0.08) + Math.sin(a - d) * R * 0.3];
    P.line([at(0.9), at(0.45), at(0)], [0, 11 * k * (1 - u), 2], i % 4 ? K.INK : K.BLOOD.hot, { a1: k });
    if (i % 3 === 0) { const [cx, cy] = at(-0.15), c = 7 * k * (1 - u); P.fill([[cx - c, cy, 1], [cx, cy - c * 1.5, 1], [cx + c, cy + 2, 1], [cx - 2, cy + c, 1]], { col: K.BONE.base, ink: K.INK, inkW: 2 }); }
  }
}

// stone chips and clods thrown up and outward where the blade goes in
function debris(P, age, x, y) {
  for (let i = 0; i < 38; i++) {
    const big = i >= 30, h = hash(i + 140), an = -1.571 + (big ? (i % 2 ? 1 : -1) * (0.55 + 0.7 * hash(i + 171)) : (hash(i + 171) - 0.5) * 2.5);
    const v = big ? 560 + 420 * h : 420 + 760 * h, r = (big ? 34 + 30 * hash(i + 190) : 9 + 26 * hash(i + 190) ** 2) * (1 - 0.4 * age);
    const X = x + Math.cos(an) * v * age * 0.9, Y = y + Math.sin(an) * v * age + 1500 * age * age, th = age * 11 * (hash(i + 7) - 0.5) + i;
    const p = (k, m) => [X + Math.cos(th + k) * r * m, Y + Math.sin(th + k) * r * m, 1];
    P.fill([p(0, 1), p(1.5, 0.7), p(2.9, 1.1), p(4.6, 0.6)], { col: i % 3 ? "#4a2a2c" : K.BONE.low, ink: K.INK, inkW: 3, rim: "#ff5a40", rimW: 6, rimDir: [0, -1] });
  }
}
// the plant: held high and wide of the face, one smear down, then both fists driven low on the grip
const HIGH = { L: [[540, 246], [452, 262], [396, 172]], R: [[740, 246], [902, 222], [892, 96]], hl: ["palm", -0.3], hr: ["grip"], blade: { x: 894, y: 98, ang: Math.PI + 0.2, len: 384 } };
const MID = { L: [[540, 246], [478, 316], [700, 238]], R: [[740, 246], [838, 300], [724, 220]], hl: ["grip"], hr: ["grip"], blade: { x: 712, y: 228, ang: Math.PI + 0.12, len: 384 } };
const DOWN = { L: [[540, 246], [458, 392], [628, 362]], R: [[740, 246], [822, 420], [654, 408]], hl: ["grip"], hr: ["grip"], blade: { x: 640, y: 370, ang: Math.PI, len: 384 } };
// the army in the wide: three giants, then a sparse front rank of small dead
const GIANTS = [["angler", 858, 548, 0.62, -1, 9.3], ["kraken", 262, 600, 1.08, 1, 9.05], ["serpent", 1110, 606, 1.02, -1, 9.18]];
const RISERS = [[88, 692, 0.6], [486, 700, 0.5], [1214, 716, 0.66]];

// the ranks he looks out on: x, foot, size, when the head goes down (front rank first)
const ARMY = [
  [800, 506, 0.45, 10.8], [960, 500, 0.42, 10.86], [1120, 506, 0.46, 10.92], [1262, 500, 0.4, 10.98],
  [756, 634, 0.82, 10.4], [976, 644, 0.9, 10.5], [1206, 638, 0.86, 10.6],
];

// the blade very close: tilted across the frame, the face in the polish turned to steel with the carving showing through it
const tilted = (x, y) => { const c = Math.cos(-0.33), s = Math.sin(-0.33), dx = (x - 640) * 1.14, dy = (y - 366) * 1.06; return [640 + dx * c - dy * s, 366 + dx * s + dy * c, 1]; };
function mirrorEdge(P, t, open, flare) {
  P.with(tilted, () => {
    const band = [[-190, 250, 1], [330, 224], [760, 214], [1150, 224], [1470, 262, 1], [1470, 482, 1], [900, 508], [420, 516], [-190, 502, 1]];
    const back = [[-190, 178, 1], [210, 184, 1], [262, 144, 1], [300, 188, 1], [620, 164, 1], [690, 120, 1], [736, 172, 1], [1080, 168, 1], [1210, 196], [1470, 262, 1], [1470, 290], [-190, 290]];
    P.fill(back, { col: "#3a282c", col2: "#140b0e", grad: [640, 170, 640, 280], ink: K.INK, inkW: 8, rim: K.RIM, rimW: 14, rimDir: [0, -1], tex: 0.6 });
    P.fill([[-190, 460], [1470, 450], [1470, 700, 1], [-190, 700, 1]], { col: K.BONE.low, col2: K.BONE.dark, grad: [640, 500, 660, 640], hard: 0.85, jag: 26, ink: K.INK, inkW: 8, tex: 0.7 });
    for (let g = 0; g < 11; g++) for (let i = 0; i < 4; i++) { const x = -90 + g * 150 + i * 24, y = 560 + 20 * (g % 2); P.line([[x, y], [x - 9, y + 74]], [3, 10, 3], "#1c0c0c"); P.line([[x, y + 4], [x - 8, y + 70]], [1, 3.5, 1], K.BLOOD.hot, { a1: 0.6 + 0.4 * flare }); }
    P.fill(band, { col: "#c9cdda", col2: "#4c4a60", grad: [640, 240, 700, 510], hard: 0.55, ink: K.INK, inkW: 7 });
    const on = { clip: band };
    // the reflection, all in steel: cheek, muzzle, mane and the one eye
    P.fill([[520, 150], [700, 190], [1000, 210], [1090, 340], [1040, 560], [560, 560], [430, 420]], { ...on, col: "#a9aebd" });
    P.fill([[880, 260], [1060, 300], [1030, 560], [860, 560], [960, 420]], { ...on, col: "#666a80" });
    P.fill([[522, 392], [604, 360], [694, 372], [726, 424], [692, 480], [556, 482], [506, 440]], { ...on, col: "#c6cad6", ink: K.INK, inkW: 5 });
    P.fill([[596, 376], [660, 370], [674, 396], [640, 420], [606, 400]], { ...on, col: "#17101a" });
    P.line([[640, 420], [640, 446], [604, 458], [580, 444]], [6, 6, 4, 0], K.INK, on);
    for (const [a, b] of [[[584, 426], [440, 402]], [[588, 444], [446, 450]]]) P.line([a, [(a[0] + b[0]) / 2, a[1] - 6], b], [0, 5, 0], "#2a2436", on);
    P.fill([[430, 190], [1100, 190], [1090, 320, 1], [1000, 250, 1], [950, 284, 1], [880, 236], [812, 252, 1], [720, 226], [650, 270, 1], [610, 244], [520, 330, 1], [500, 260]], { ...on, col: "#1c1420" });
    eye(P, 790, 352, 90, { open, tilt: 40, glow: 1.3 + flare, side: -1, look: [-12, 0] });
    P.line([[650, 300], [764, 290], [920, 236]], [8, 40, 6], K.INK, on);
    P.line([[700, 450], [830, 466], [950, 430]], [0, 8, 0], "#5a5e74", on);
    // the carving lies over the reflection: tallies and a cross cut in the steel
    for (let g = 0; g < 3; g++) for (let i = 0; i < 5; i++) { const x = 96 + g * 120 + i * 17; P.line(i < 4 ? [[x, 330], [x - 7, 400]] : [[x - 74, 386], [x - 2, 342]], [2, 7, 2], "#2c2438", on); }
    for (let g = 0; g < 3; g++) for (let i = 0; i < 4; i++) { const x = 846 + g * 76 + i * 14, y = 430 - g * 8; P.line([[x, y], [x - 6, y + 54]], [1, 5, 1], "#2c2438", on); P.line([[x + 4, y], [x - 2, y + 54]], [0, 1.6, 0], "#e8ecf6", on); }
    P.line([[440, 494], [700, 488], [1100, 440]], [0, 6, 0], "#2c2438", on);
    for (const q of [[[1190, 268], [1180, 470]], [[1130, 340], [1250, 332]]]) { P.line(q, [9, 16, 9], "#2c2438", on); P.line(q, [2, 4, 2], K.BLOOD.hot, on); }
    for (const [x, w] of [[386, 36], [434, 10], [1056, 26]]) P.line([[x + 110, 214], [x, 512]], [w, w], "#ffffff", { ...on, a1: 0.45 });
    P.line([[-190, 502], [420, 516], [900, 508], [1470, 482]], [8, 12, 12, 8], "#fff4da");
    P.line([[-190, 520], [420, 534], [900, 526], [1470, 500]], [5, 8, 8, 5], K.BLOOD.base);
  });
  if (flare > 0) { // the flame torn off the outer corner
    const [ox, oy] = tilted(892, 340), k = 0.5 + 0.5 * flare, wv = 14 * Math.sin(t * 9), at = (x, y, c = 0) => [ox + x * k, oy + (y - x * 0.3) * k, c];
    const q = [at(-6, -4, 1), at(60, -62), at(150, -70 + wv), at(230, -150 + wv), at(360, -196 - wv, 1), at(270, -106), at(350, -100 + wv, 1), at(220, -50), at(270, -10 - wv, 1), at(120, -6), at(10, 26, 1)];
    P.fill(q, { col: "#c00813", add: 1, soft: 14, a1: 0.85, wob: 7 });
    P.fill(q, { col: [1.5, 0.08, 0.05], wob: 5 });
    P.line([at(8, 0), at(100, -40), at(180, -82 + wv), at(290, -164)], [6, 18, 9, 0], [3, 1.5, 0.9], { wob: 3 });
  }
  // the mane, still streaming across the frame
  for (let i = 0; i < 6; i++) {
    const y = -40 + 22 * i + 34 * hash(i + 5), w = (j) => 16 * Math.sin(t * 9 - j * 2 + i * 1.7);
    P.line([[-90, y - 20], [300 + 60 * hash(i), y + w(1)], [720, y + 20 + w(2)], [960 + 420 * hash(i + 2), y - 40 + w(3)]], [40 - 4 * i, 26, 12, 0], i % 3 ? "#0e0709" : "#3a1c24", { a1: 1 });
  }
}

// the swing: carried, wound back, over the head, falling to the left
// with no left hand given the free flipper swings out as counterweight, so no arm ever crosses the face
const pose = (R, L, ang, len, behind = false) => ({ R: [[740, 246], ...R], L: L ? [[540, 246], ...L] : K.POSES.raise.L, hl: L ? ["grip"] : K.POSES.raise.hl, hr: ["grip"], blade: { x: R[1][0], y: R[1][1], ang, len, behind } });
const SWING = [
  K.POSES.carry,
  pose([[860, 300], [816, 196]], [[520, 400], [770, 224]], 0.95, 340),
  pose([[880, 190], [826, 66]], null, 0.42, 320),
  pose([[872, 100], [770, -26]], null, -0.5, 300),
  pose([[668, 300], [506, 262]], [[484, 300], [478, 268]], -1.38, 430),
];
// the plant held lower than on its world, so the pommel stays clear of the bowed face
const LOWPLANT = { ...K.POSES.plant, L: [[540, 246], [488, 396], [630, 362]], R: [[740, 246], [794, 420], [652, 410]], blade: { x: 640, y: 396, ang: Math.PI, len: 326 } };
// the crescent the slab leaves between two drawings, in the figure's own space
function smear(P, from, to, x, y, s) {
  const at = (u, k) => { const gx = mix(from.x, to.x, u), gy = mix(from.y, to.y, u), an = mix(from.ang, to.ang, u), r = mix(from.len, to.len, u) * k; return [gx + Math.sin(an) * r, gy - Math.cos(an) * r]; };
  K.placed(P, x - 640 * s, y - 700 * s, s, () => {
    const outer = Array.from({ length: 9 }, (_, i) => at(i / 8, 1.04)), inner = Array.from({ length: 9 }, (_, i) => at(1 - i / 8, 1 - 0.62 * (1 - i / 8)));
    const q = [[...outer[0], 1], ...outer.slice(1, 8), [...outer[8], 1], ...inner];
    P.fill(q, { col: "#fff1d8", col2: "#e0121c", grad: [...at(1, 0.8), ...at(0, 0.8)], hard: 0.6, jag: 30, ink: "#7a0610", inkW: 4, a1: 0.95 });
    for (const k of [0.66, 0.82, 0.97]) P.line(Array.from({ length: 7 }, (_, i) => at(i / 6, k)), [0, 7, 3], k > 0.9 ? "#ff2430" : "#ffffff");
  });
}
// the figure whose feet are at (x, y) at scale s bends into its poses
const acting = (P, t, x, y, s, keys, draw) => P.with(act(t, { x, foot: y + 10 * s, top: y - 710 * s, keys, snap: 4 }), draw);
// an in-between of two poses; k past 0..1 is the wind-up or the overshoot
function between(a, b, k) {
  const pts = (p, q) => p.map(([x, y], i) => [mix(x, q[i][0], k), mix(y, q[i][1], k)]), near = k < 0.5 ? a : b;
  const blade = { behind: near.blade.behind };
  for (const n of ["x", "y", "ang", "len"]) blade[n] = mix(a.blade[n], b.blade[n], k);
  return { R: pts(a.R, b.R), L: pts(a.L, b.L), hl: near.hl, hr: near.hr, blade };
}
// a move on twos from a to b starting at t0: wind-up, the fast drawing (smeared), overshoot, held
function move(d, t0, a, b) {
  const i = Math.floor((d - t0) * 12 + 1e-3);
  if (i < 0) return { pose: a };
  if (i === 0) return { pose: between(a, b, -0.14) };
  if (i === 1) return { pose: between(a, b, 0.55), from: a.blade };
  return { pose: between(a, b, i === 2 ? 1.12 : i === 3 ? 0.97 : 1) };
}
function swung(P, m, x, y, s, fig) {
  K.figure(P, { ...fig, x, y, s, pose: m.pose });
  if (m.from) smear(P, m.from, m.pose.blade, x, y, s);
}
// the blade across the body before the reveal, and levelled at the eye
const GATHER = { L: [[540, 246], [512, 352], [604, 338]], R: [[740, 246], [800, 350], [700, 356]], hl: ["grip"], hr: ["grip"], blade: { x: 694, y: 352, ang: -0.95, len: 320 } };
const SHOULDER = { ...K.POSES.rest, R: [[740, 246], [920, 322], [962, 244]], blade: { x: 968, y: 238, ang: 1.18, len: 320 } };
// the slab swung up from rest: wind-up, two smeared drawings through the arc, a small overshoot, held
function hoist(d) {
  const i = Math.min(5, Math.floor((d - 4.16) * 12 + 1e-3)), k = [-0.12, 0.38, 0.74, 1.05, 0.98, 1];
  if (i < 0) return { pose: K.POSES.rest };
  return { pose: between(K.POSES.rest, SHOULDER, k[i]), from: i === 1 || i === 2 ? between(K.POSES.rest, SHOULDER, k[i - 1]).blade : undefined };
}
const POINT = { ...K.POSES.rest, R: [[740, 246], [858, 262], [934, 196]], blade: { x: 940, y: 192, ang: 1.12, len: 350 } };

// the light left in the cut: it thins and breaks into lengths
function beam(P, hit) {
  if (hit < 0 || hit > 0.45) return;
  const c = Math.cos(-0.34), s = Math.sin(-0.34), at = (u, k = 0) => [620 + c * u - s * k, 386 + s * u + c * k], w = 44 * Math.exp(-hit * 6), gap = Math.max(0, hit - 0.07) * 560;
  for (let i = 0; i < 6; i++) {
    const u0 = -1150 + i * 383 + gap * (0.4 + 0.6 * hash(i + 2)) * 0.5, u1 = -767 + i * 383 - gap * (0.4 + 0.6 * hash(i + 9)) * 0.5;
    if (u1 <= u0) continue;
    const line = [at(u0), at((u0 + u1) / 2, 4 * (hash(i + 4) - 0.5) * gap * 0.1), at(u1)], ws = [hit > 0.07 ? 0 : w, w, hit > 0.07 ? 0 : w];
    P.line(line, ws.map((v) => v * 4), [2.4, 0.16, 0.2], { add: 1, soft: w * 1.6, a1: 0.5, wob: 0 });
    P.line(line, ws, [2.6, 2.4, 2.3], { wob: 0 });
  }
}
// pieces of the night knocked off both lips of the wound, still flying while the hero holds
function shards(P, hit, wide) {
  if (hit < 0.03 || hit > 0.95) return;
  const c = Math.cos(-0.34), s = Math.sin(-0.34);
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? 1 : -1, u = (hash(i + 210) - 0.5) * 1400, k = side * (wide * 0.7 + (80 + 520 * hash(i + 230)) * outCubic(hit * 1.3)), r = (6 + 24 * hash(i + 250) ** 2) * (1 - hit);
    const x = 640 + c * u - s * k + c * u * 0.2 * hit, y = 380 + s * u + c * k + 140 * hit * hit, th = i + hit * 9 * (hash(i + 3) - 0.5);
    const p = (a, m) => [x + Math.cos(th + a) * r * m, y + Math.sin(th + a) * r * m, 1];
    P.fill([p(0, 1.4), p(2.1, 0.7), p(3.6, 1), p(5, 0.5)], { col: i % 3 ? "#14070a" : "#c4101c", ink: K.INK, inkW: 2.5, rim: "#ff6a50", rimW: 4, rimDir: [0, -side] });
  }
}

// scalloped puffs in the dock's own light: every outline first, so that puffs which touch run together into one cloud
function puffs(P, list) {
  const q = (x, y, r, i, k, dx = 0, dy = 0) => Array.from({ length: 30 }, (_, m) => { const a = (m / 30) * 6.283, v = r * k * (0.84 + 0.22 * Math.abs(Math.sin(a * 2.5 + i * 2))); return [x + dx + Math.cos(a) * v, y + dy + Math.sin(a) * v * 0.88]; });
  for (const [x, y, r, i] of list) P.fill(q(x, y, r, i, 1), { col: "#e58aa2", ink: "#8d3f66", inkW: 4, wob: 2 });
  for (const [x, y, r, i] of list) P.fill(q(x, y, r, i, 0.94), { col: "#e58aa2", wob: 2 });
  for (const [x, y, r, i] of list) P.fill(q(x, y, r, i, 0.76, -r * 0.1, -r * 0.16), { col: "#f7b4ba", wob: 2 });
  for (const [x, y, r, i] of list) P.fill(q(x, y, r, i + 1, 0.42, -r * 0.24, -r * 0.34), { col: "#ffdcd6", wob: 2 });
}
// the design coming off: the collar stones and the slab break to chips, small puffs round the folding figure, one drawing of
// a cloud the size of the pup, then it bursts apart off the pup. [dx, dy from the pup, radius], a drawing every twelfth
const PUFFS = [
  [[-128, 46, 30], [-92, 62, 20], [134, 50, 34], [100, 66, 18], [112, -92, 22]],
  [[-98, -24, 30], [-76, 44, 26], [92, -46, 36], [86, 40, 30], [6, -104, 22], [-60, -78, 18]],
  [[-58, 4, 46], [56, 0, 50], [-34, -44, 42], [30, -50, 46], [-40, 40, 40], [38, 42, 42], [0, 0, 74]],
  [[-108, -8, 34], [106, -18, 36], [-66, -76, 28], [58, -84, 30], [-78, 58, 24], [88, 52, 28]],
  [[-134, -18, 22], [132, -32, 24], [-84, -96, 18], [74, -106, 20], [-104, 64, 14], [114, 58, 17]],
  [[-152, -26, 11], [150, -44, 12], [-96, -112, 9], [88, -122, 10]],
];
function unravel(P, t, age) {
  const x = PUP[0];
  // the stones break and fall inward
  for (const [side, px, py] of [[-1, x - 70, 360], [1, x + 74, 364]]) for (let i = 0; i < 6; i++) {
    const an = hash(i + side * 9 + 20) * 6.283, k = smooth(0.04, 0.26, age), r = (5 + 9 * hash(i + 90)) * (1 - k * 0.6);
    const cx = mix(px + Math.cos(an) * 46, x, k), cy = mix(py + Math.sin(an) * 60, 500, k), th = i + age * 12 * side;
    if (age < 0.25) P.fill([0, 2.2, 3.9].map((o, j) => [cx + Math.cos(th + o) * r * (j % 2 ? 0.6 : 1.4), cy + Math.sin(th + o) * r, 1]), { col: i % 3 ? K.BONE.base : K.BONE.dark, ink: "#3a2230", inkW: 2.4 });
  }
  puffs(P, (PUFFS[Math.floor(age * 12 + 1e-3)] ?? []).map(([dx, dy, r], i) => [x + dx, PUP[1] + dy, r, i]));
  burst(P, age - 0.4, x, PUP[1], 26, 320, K.BONE.lit, 55);
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup at rest; then the ground under it goes black and the colour drains to blood
  [0, (F, t) => {
    const k = smooth(0.6, 1.15, t), cam = { x: mix(640, PUP[0], k * 0.8), y: mix(360, PUP[1] - 60, k * 0.8), zoom: 1 + 0.35 * k };
    plate(F, t, cam, 1.05 * smooth(0.65, 1.25, t));
    if (t > 0.6) F.cels((P) => {
      const g = outCubic(ramp(0.6, 1.1, t));
      P.fill([[PUP[0] - 190 * g, FEET], [PUP[0] - 60 * g, FEET - 34 * g], [PUP[0] + 90 * g, FEET - 30 * g], [PUP[0] + 200 * g, FEET + 4], [PUP[0] + 70 * g, FEET + 36 * g], [PUP[0] - 100 * g, FEET + 32 * g]], { col: "#0a0306", a1: 0.62, rim: "#ff2430", rimW: 6, rimDir: [0, -1], wob: 5, soft: 3 });
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, L = 260 * g; P.line([[PUP[0] + 90 * Math.cos(a), FEET + 22 * Math.sin(a)], [PUP[0] + L * 0.7 * Math.cos(a + 0.15), FEET + L * 0.2 * Math.sin(a + 0.15)], [PUP[0] + L * Math.cos(a), FEET + L * 0.28 * Math.sin(a)]], [6, 3, 0], K.BLOOD.hot); }
      ringStones(P, twos(t), (i) => outBack(ramp(0.82 + 0.04 * i, 1.12 + 0.04 * i, t)) * 0.55);
    }, cam);
    embers(F, t, k);
    return { bloom: 0.3 + 0.4 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1, knee: mix(1.05, 0.72, k) };
  }],
  // the graves stand up round it, the shadow takes the pup and grows, its eyes open
  [1.15, (F, t) => {
    const d = twos(t), grow = smooth(1.3, 2.08, d), up = smooth(1.2, 1.68, t), cam = { x: PUP[0], y: mix(PUP[1] - 60, 350, up), zoom: mix(1.4, 1.16, up), roll: -0.035 * grow };
    plate(F, t, cam, 1.05);
    F.cels((P) => {
      ringStones(P, d, (i) => mix(0.55, 1, outBack(ramp(1.15 + 0.05 * i, 1.6 + 0.05 * i, d))));
      swirl(P, t, PUP[0], FEET + 10, mix(90, 190, grow), 26, smooth(1.15, 1.35, t), mix(150, 420, grow));
      // the pup's shadow swells once, then it is the keeper: squat, hauled up narrow, standing
      const x = PUP[0], y = FEET + 4, stretch = smooth(1.12, 1.3, d);
      const tall = (px, py) => [x + (px - x) * (py > 562 ? 1 + 0.5 * stretch : 1), y + (py - y) * (1 + 0.45 * stretch)];
      let eyes = [[637, 541], [682, 541]].map(([ex, ey]) => tall(ex, ey)), size = 11;
      if (d < 1.3) P.with(tall, () => P.fill(PUPSHAPE, { col: "#0a0306", a1: smooth(1.15, 1.3, t), rim: "#ff2430", rimW: 7, rimDir: [0, -1], wob: 3 + 6 * stretch }));
      else {
        const [s, wide, high] = d < 1.38 ? [0.54, 1.08, 0.64] : d < 1.46 ? [0.56, 0.84, 1.07] : [mix(0.56, 0.66, outBack(smooth(1.5, 2.08, d))), 1, 1];
        const bend = (px, py) => [x + (px - x) * wide, y + (py - y) * high];
        P.with(bend, () => shadow(P, () => K.figure(P, { t: d, x, y, s, pose: "stand", wind: 2.4 + 3 * (1 - smooth(1.46, 1.7, d)) })));
        eyes = [579, 701].map((px) => bend(...K.onFigure({ x, y, s }, px, 77)));
        size = 19 * s;
      }
      // the angular eyes of the two-tone drawing, outer corners high
      const o = outBack(ramp(1.3, 1.46, t));
      if (o > 0) for (const [i, [ex, ey]] of eyes.entries()) {
        const m = i ? 1 : -1, lid = (k) => [[ex + m * size * 1.7 * k, ey - size * 0.85 * o * k, 1], [ex, ey - size * 0.35 * o * k], [ex - m * size * 1.15 * k, ey + size * 0.2 * o * k, 1], [ex + m * size * 0.3 * k, ey + size * 0.65 * o * k]];
        P.fill(lid(2), { col: [0.7, 0.01, 0.01], add: 1, soft: size * 1.6, wob: 0 });
        P.fill(lid(1), { col: [3.2, 0.3, 0.2], wob: 0 });
        P.line([[ex, ey - size * 0.35 * o], [ex, ey + size * 0.55 * o]], [1, size * 0.3, 1], "#1a0206", { wob: 0 });
      }
      swirl(P, t + 0.37, PUP[0], FEET + 40, mix(120, 250, grow), 10, smooth(1.3, 1.6, t), 200);
    }, cam);
    embers(F, t, 1.2);
    // two two-tone frames: the shape in ink on bone, then in blood on black
    if (t >= 2.11 && t < 2.19) {
      const bone = t < 2.15;
      F.cels((P) => {
        P.fill([[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]], { col: bone ? "#f4e6cc" : "#080204" });
        for (let i = 0; i < 22; i++) { const an = (i / 22) * 6.283 + 0.2 * hash(i), c = Math.cos(an), n = Math.sin(an), R = 330 + 140 * hash(i + 5); P.line([[640 + c * R, 360 + n * R], [640 + c * 1000, 360 + n * 1000]], [0, 16 + 26 * hash(i + 2)], bone ? "#080204" : "#c20d1c"); }
        shadow(P, () => K.figure(P, { t: d, x: 640, y: 760, s: 1.04, pose: "stand", wind: 2.4 }), bone ? "#080204" : "#c20d1c", bone ? "#c20d1c" : "#f4e6cc");
        for (const px of [579, 701]) { const [ex, ey] = K.onFigure({ x: 640, y: 760, s: 1.04 }, px, 77); P.fill([[ex - 24, ey - 4, 1], [ex, ey - 8], [ex + 24, ey - 4, 1], [ex, ey + 7]], { col: bone ? "#f4e6cc" : "#080204", wob: 0 }); }
      });
      return { bloom: 0, grain: 0.06, vig: 0 };
    }
    return { bloom: 0.9, zoomBlur: 0.1 * smooth(2.0, 2.17, t) };
  }],
  // it breaks out of the shadow: the hero, in its own sky
  [2.2, (F, t) => {
    const a = t - 2.2, d = twos(t), cam = { x: 640, y: 330, zoom: mix(1.28, 1.08, outCubic(a / 0.5)), roll: -0.07 };
    halo(F, t, [640, 230], cam, 2);
    const m = move(d, 2.1, GATHER, K.POSES.raise);
    F.cels((P) => { ground(P, 650, 3); P.with(lowAngle(0.16), () => acting(P, t, 640, 690, 0.9, [[0, 0.03, 0.1, 0], [2.25, -0.09, -0.04, -0.03], [2.5, -0.03, 0.02, -0.01]], () => swung(P, m, 640, 690, 0.9, { t: d, expr: "shout", glow: 1.8, wind: 2.6 - a }))); burst(P, a, 640, 380, 46, 760, "#0a0306", 5); burst(P, a - 0.03, 640, 380, 20, 620, K.BONE.base, 71); }, cam);
    F.sky("SPEED", { t, a: "#ffe6d0", aa: 0.75 * (1 - ramp(0.1, 0.45, a)), b: [640, 340, 0.3, 0], blend: "over" });
    embers(F, t, 1.4);
    return { bloom: 1, flash: a < 0.03 ? 0.75 : 0, flashC: [1, 0.86, 0.76], zoomBlur: 0.14 * Math.exp(-a * 9) };
  }],
  // the eyes, very close: shut, then open
  [2.75, (F, t) => {
    const a = t - 2.75, d = twos(t), open = d < 3.0 ? 0 : d < 3.08 ? 0.5 : 1; // shut, half, open: two drawings
    const cam = { x: 640 + 14 * a, y: 270 - 22 * a, zoom: mix(3.15, 4.3, a / 1.1), roll: mix(0.11, 0.05, a / 1.1) };
    halo(F, t, [640, 200], { ...cam, zoom: 1.6 });
    F.cels((P) => {
      K.head(P, { t: d, expr: "power", pitch: 0.13 * (1 - smooth(2.95, 3.25, d)) - 0.02, roll: -0.05 * smooth(3.0, 3.4, d), yaw: -0.14 * (1 - smooth(3.1, 3.6, d)), open: Math.max(0.04, open * 0.8), glow: 1.15 + 0.75 * smooth(3.05, 3.3, t), wind: 1.4, pupil: mix(1.6, 0.72, smooth(3.1, 3.4, d)), shine: t < 3.5 ? mix(520, 80, ramp(2.75, 3.5, d)) : null });
      for (let i = 0; i < 6; i++) { // loose strands blown across the brow and the far cheek
        const w = (j) => 11 * Math.sin(d * 8 - j * 1.8 + i * 2);
        const q = i < 4 ? [[900, 120 + 14 * i], [800, 160 + 17 * i + w(1)], [710, 150 + 13 * i + w(2)], [600 - 34 * i, 176 + 6 * i + w(3)]]
          : [[900, 150 + 40 * i], [820, 120 + 40 * i + w(1)], [790, 160 + 40 * i + w(2)], [745 - 6 * i, 150 + 38 * i + w(3)]];
        P.line(q.map(([px, py]) => [px, py + 30]), [10 - i, 6, 3, 0], i % 2 ? "#3a1c24" : "#0e0709", { z: 40 });
      }
    }, cam);
    embers(F, t, 0.5);
    return { bars: 0.13, bloom: 0.75, fade: 0.25 * (1 - smooth(2.75, 2.95, t)) };
  }],
  // the keeper on its world, seen from the ground; the gaze climbs from the boots
  [3.85, (F, t) => {
    const a = t - 3.85, d = twos(t), u = smooth(0, 0.5, a), cam = { x: mix(712, 640, u), y: mix(540, 334, u), zoom: mix(1.72, 1.02, u) + 0.03 * ramp(0.5, 1.85, a), roll: 0.045 };
    night(F, t, 0, [930, 210, 170, 0], { x: 640, y: mix(440, 360, u), zoom: mix(1.2, 1, u) });
    F.cels((P) => {
      yard(P, t, { y: 610, lit: () => 0.25, seed: 2 });
      // it looks over its dead, hoists the slab onto its shoulder and turns to us
      const m = hoist(d), turned = smooth(4.6, 5.0, d);
      P.with(lowAngle(0.24), () => acting(P, t, 700, 668, 0.9, [[0, 0.04, 0.02, 0], [3.95, -0.06, 0.03, -0.02], [4.25, -0.1, 0.09, 0.02], [4.45, 0.11, -0.04, -0.03], [5.15, 0.03, 0.02, 0]], () => swung(P, m, 700, 668, 0.9, { t: d, tuck: smooth(4.2, 4.36, d), expr: d > 5.15 ? "shout" : "power", yaw: -0.34 + 0.4 * turned, pitch: 0.08 * (1 - turned), glow: 1.55 + 0.35 * smooth(5.0, 5.2, d), wind: 1.5 })));
      ground(P, 674, 8);
      foreStones(P, t, 0.8);
    }, cam);
    embers(F, t);
    return { bars: 0.05 };
  }],
  // pull away: a dead little world, and the eye it goes round, which opens
  [5.7, (F, t) => {
    const a = t - 5.7, u = smooth(0.1, 1.55, a), z = mix(3.6, 1, u), cam = { x: mix(420, 640, u), y: mix(276, 360, u), zoom: z, roll: mix(0.05, -0.03, u) };
    const open = outCubic(ramp(6.85, 7.25, t));
    eyeSky(F, t, 872, 250, 168, 0.08 + 0.92 * open, { x: mix(560, 640, u), y: mix(330, 360, u), zoom: mix(1.9, 1.03, u) + 0.03 * a }, -smooth(7.15, 7.4, t));
    F.cels((P) => {
      D.planet(P, { x: 420, y: 522, r: 196, t, lit: 0.2, rot: a * 0.05, light: [0.75, -0.65] });
      // it swings the slab down off its shoulder, and levels it at the eye as the eye opens
      const d = twos(t), m = d < 6.8 ? move(d, 6.0, SHOULDER, K.POSES.rest) : move(d, 6.83, K.POSES.rest, POINT);
      acting(P, t, 420, 328, 0.17, [[0, 0.03, 0, 0], [6.05, -0.07, 0.06, -0.02], [6.4, -0.01, 0, 0], [6.9, 0.13, 0.05, 0.03]], () => swung(P, m, 420, 328, 0.17, { t: d, expr: d > 6.9 ? "shout" : "power", yaw: 0.3 * smooth(6.6, 7.0, d), glow: 1.7, wind: 1.6 }));
      for (let i = 0; i < 22; i++) { const h = hash(i + 4), an = h * 6.283 + t * (0.12 + 0.1 * hash(i + 9)), R = 250 + 110 * hash(i + 2), x = 420 + R * Math.cos(an), y = 522 + R * 0.34 * Math.sin(an), r = 3 + 8 * hash(i + 6); if (y > 470 || Math.abs(x - 420) > 195) P.fill([[x - r, y, 1], [x - r * 0.2, y - r * 1.1, 1], [x + r, y - r * 0.2, 1], [x + r * 0.3, y + r, 1]], { col: "#2a1518", ink: K.INK, inkW: 2, rim: "#ff5040", rimW: 3, rimDir: [0.7, -0.7] }); }
    }, cam);
    embers(F, t, 0.6);
    return { bloom: 1.05, vig: 0.5 };
  }],
  // both hands: the blade hangs clear of the ground, then drops into the world
  [7.55, (F, t) => {
    const a = t - 7.55, hit = t - 8.0, d = twos(t, 24), step = d < 7.93 ? 0 : d < 7.99 ? 1 : 2, pose = [HIGH, MID, DOWN][step];
    const recoil = hit > 0 ? 22 * Math.exp(-hit * 8) * Math.cos(hit * 28) : 0;
    const x = 660, y = 668, s = 0.8, fig = { t: d, x, y: y + recoil + (step ? 0 : -6 * outCubic(a / 0.35)), s, pose, expr: step === 2 && d < 8.4 ? "shout" : "power", glow: 1.9, bowed: step === 2 ? (d < 8.4 ? 0.8 : 0.15) : 0, pitch: step === 2 && d >= 8.4 ? -0.06 : 0, sweep: step === 2 ? 0.1 + 0.36 * Math.exp(-hit * 3) : -0.14 * step - 0.1, wind: hit > 0 ? 1.4 + 3 * Math.exp(-hit * 5) : 1.2 };
    const cam = { x: 640, y: (step ? 366 : 340) + (hit > 0 ? 10 * Math.exp(-hit * 8) : 0), zoom: (step ? 0.98 : 0.93) + 0.02 * a, roll: -0.06 };
    // the broken earth that takes the buried point
    const mound = (P) => P.fill([[x - 150, 712, 1], [x - 96, 678, 1], [x - 58, 690, 1], [x - 22, 666, 1], [x + 20, 682, 1], [x + 62, 668, 1], [x + 98, 694, 1], [x + 156, 712, 1], [x + 40, 744], [x - 60, 742]], { col: "#14070a", col2: "#050102", grad: [x, 670, x, 730], ink: K.INK, inkW: 4, rim: "#ff4030", rimW: 7, rimDir: [0, -1] });
    const drive = [[0, 0, 0, 0], [7.66, -0.02, -0.05, 0], [7.97, 0.02, 0.1, 0], [8.42, -0.03, 0.01, -0.01]];
    night(F, t, 1, [640, 360, 0, 0], { ...cam, zoom: 1.05 });
    F.cels((P) => {
      yard(P, t, { y: 560, lit: () => smooth(0, 0.25, hit), horrors: false, seed: 6 });
      ground(P, 640, 11);
      if (hit > 0) {
        const g = 0.35 + 0.65 * outCubic(ramp(0.04, 0.46, d - 8.0));
        // the struck ground lights up, and black cracks run out through it
        P.fill(Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 6.283) * 640 * g * (0.8 + 0.3 * hash(i + 5)), 690 + Math.sin((i / 18) * 6.283) * 56 * g]), { col: "#b3121c", col2: "#ff6a3a", grad: [x + 330, 690, x, 690], soft: 16, a1: 0.95 });
        for (let i = 0; i < 9; i++) {
          const an = -0.12 + (i / 8) * 3.38, L = (300 + 420 * hash(i + 33)) * g, q = [[x, 682, 1]];
          for (let k = 1; k <= 4; k++) q.push([x + (Math.cos(an) * L * k) / 4 + 50 * (hash(i * 7 + k) - 0.5), 684 + Math.max(-8, (Math.sin(an) * L * k) / 14) + 26 * (hash(i * 9 + k) - 0.5), 1]);
          P.line(q, [40, 26, 16, 8, 0], K.INK);
          P.line(q, [8, 5, 3, 1, 0], K.BLOOD.hot);
        }
      }
      acting(P, t, x, y, s, drive, () => {
        K.figure(P, fig);
        if (step === 1) smear(P, HIGH.blade, DOWN.blade, x, y, s);
      });
      if (step === 2) { mound(P); debris(P, hit, x, 682); burst(P, hit, x, 680, 30, 700, "#1c0b0f", 13); }
    }, cam);
    embers(F, t, hit > 0 ? 1.6 : 0.7);
    if (hit >= 0.035 && hit < 0.12) {
      twoTone(F, hit < 0.075, cam, (P) => { acting(P, t, x, y, s, drive, () => K.figure(P, { ...fig, wind: 3 })); mound(P); }, [-61, 61].map((dx) => [x + dx * s, fig.y - 599 * s, 20]));
      return { bloom: 0, grain: 0.06, vig: 0, bars: 0.045 };
    }
    return { bars: 0.045, flash: hit >= 0 && hit < 0.035 ? 1 : 0, flashC: [1, 0.85, 0.75], zoomBlur: hit > 0 ? 0.1 * Math.exp(-hit * 8) : 0, zoomAt: [0.5, 0.7] };
  }],
  // the wide: every grave wakes, ring after ring, and the dead stand up
  [8.75, (F, t) => {
    const a = t - 8.75, d = twos(t), u = outCubic(a / 1.45), cam = { x: 640, y: mix(440, 352, u), zoom: mix(1.45, 1.0, u) };
    const front = a * 900, lit = (x, y) => smooth(0, 90, front - Math.hypot(x - 640, (y - 560) * 2.4));
    eyeSky(F, t, 640, 150, 132, 1, { x: 640, y: mix(400, 360, u), zoom: mix(1.2, 1, u) }, 0, 0.7);
    F.cels((P) => {
      yard(P, t, { y: 500, lit: (x, y) => 0.6 * lit(x, y), seed: 12, bloom: 0, horrors: false });
      // a hot band low in the sky: the giants are black cut-outs against it
      P.fill(Array.from({ length: 24 }, (_, i) => [640 + Math.cos((i / 24) * 6.283) * 820, 452 + Math.sin((i / 24) * 6.283) * 92]), { col: "#e2531f", a1: 0.85 * ramp(8.95, 9.35, t), soft: 70, wob: 0 });
      ridge(P, 540, 46, "#0c0408", 31, "#7a141e");
      for (let i = 0; i < 46; i++) { const row = i % 3, x = 30 + 82 * Math.floor(i / 3) + 26 * row + 40 * (hash(i + 70) - 0.5), y = 566 + 62 * row + 22 * (hash(i + 90) - 0.5) + 24 * ((x - 640) / 640) ** 2; if (Math.abs(x - 640) < 190 || hash(i + 11) < 0.2) continue; marker(P, x, y, 24 + 22 * row + 14 * hash(i + 5), i + 30, lit(x, y) * (0.5 + 0.25 * row), "#140a0f", 0); }
      // the ring of waking itself
      if (front < 900) { const q = Array.from({ length: 33 }, (_, i) => { const an = (i / 32) * 6.283; return [640 + Math.cos(an) * front, 588 + (Math.sin(an) * front) / 3.4]; }); P.line(q, Array(2).fill(12), "#d01020", { add: 1, soft: 14 }); P.line(q, Array(2).fill(3), K.BLOOD.hot); }
      // a furnace of pale light at its back and clear black ground under it, so the keeper is the first thing found
      const sun = (rx, ry, col, soft) => P.fill(Array.from({ length: 20 }, (_, i) => [640 + Math.cos((i / 20) * 6.283) * rx, 420 + Math.sin((i / 20) * 6.283) * ry]), { col, add: 1, soft, wob: 0 });
      sun(150, 190, [0.9, 0.42, 0.22], 90); sun(92, 130, [1.1, 0.8, 0.5], 50);
      const g = 0.7 + 0.3 * Math.sin(t * 9);
      P.line([[640, 330], [640, 180], [640, 0]], [44 * g, 18 * g, 0], "#c20d1c", { add: 1, soft: 30, a1: smooth(8.8, 9.2, t) * 0.6 });
      P.fill([[420, 640], [510, 596], [640, 586], [770, 596], [860, 640], [640, 690]], { col: "#070204", a1: 0.92, soft: 14 });
      // low red fog between the ranks, for the black bodies to stand against
      for (const [fx, fy, rx] of [[240, 530, 280], [1040, 530, 280], [200, 606, 300], [1080, 606, 300], [150, 694, 320], [1130, 694, 320]]) P.fill(Array.from({ length: 16 }, (_, i) => [fx + Math.cos((i / 16) * 6.283) * rx, fy + Math.sin((i / 16) * 6.283) * 34]), { col: "#a0101c", a1: 0.62 * lit(fx, fy), soft: 30, wob: 6 });
      // the giants heave out of the graves: unmatched in size, depth and time
      for (const [kind, x, y, s, face, at] of GIANTS) {
        P.fill(Array.from({ length: 16 }, (_, i) => [x + Math.cos((i / 16) * 6.283) * 170 * s, y - 180 * s + Math.sin((i / 16) * 6.283) * 190 * s]), { col: "#b0101a", a1: 0.75 * ramp(at, at + 0.4, d), soft: 80 * s, wob: 0 });
        const up = outCubic(ramp(at, at + 0.62, d)), tip = -face * 0.3 * (1 - outBack(ramp(at + 0.15, at + 0.75, d))), c = Math.cos(tip), n = Math.sin(tip);
        // heaves up, rears its head back, then roars toward the keeper
        const heave = act(t, { x, foot: y, top: y - 340 * s, snap: 3, keys: [[0, 0, 0.1, 0], [at + 0.2, -face * 0.12, -0.06, 0], [at + 0.6, face * 0.15, 0.07, face * 0.03], [at + 1.0, face * 0.03, 0, 0]] });
        P.with((px, py) => [x + (px - x) * c - (py - y) * n, y + (px - x) * n + (py - y) * c], () => P.with(heave, () => D.beast(P, { kind, x, y, s, face, rise: up, t: d })));
        burst(P, t - at - 0.04, x, y + 20, 18, 520 * s, "#5a3034", x);
        for (let i = 0; i < 9; i++) { // rubble off its flanks
          const age = t - at - 0.1 - 0.5 * hash(i + x), r = (3 + 7 * hash(i + 3)) * s;
          if (age < 0 || age > 0.5) continue;
          const rx = x + (i % 2 ? 1 : -1) * (100 + 60 * hash(i + y)) * s, ry = y - (40 + 130 * hash(i + 8)) * s * up + 620 * age * age;
          P.fill([[rx - r, ry, 1], [rx, ry - r * 1.2, 1], [rx + r, ry + 2, 1], [rx - 2, ry + r, 1]], { col: "#4a2a2c", ink: K.INK, inkW: 2.4, rim: "#ff5040", rimW: 3, rimDir: [0, -1] });
        }
      }
      for (const [i, [x, y, s]] of RISERS.entries()) D.shade(P, { x, y, s, seed: i * 3 + 1, rise: outCubic(ramp(9.25 + 0.05 * i, 9.65 + 0.05 * i, d)), face: x < 640 ? 1 : -1, ang: 0.16 * (hash(i + 8) - 0.5), t: d });
      // head bowed over the grip, then one flipper sweeps up and calls them
      const m = move(d, 9.0, K.POSES.plant, { ...K.POSES.plant, L: [[540, 246], [412, 232], [318, 104]], hl: ["palm", -0.3] });
      acting(P, t, 640, 612, 0.52, [[0, 0, 0.05, 0], [9.02, 0.07, 0.09, 0.02], [9.2, -0.1, -0.05, -0.03], [9.8, -0.04, 0, -0.01]], () => K.figure(P, { t: d, x: 640, y: 612, s: 0.52, pose: m.pose, expr: d > 9.15 ? "shout" : "power", bowed: d < 9.0 ? 0.8 : 0, yaw: -0.24 * smooth(9.1, 9.4, d), glow: 1.9, wind: 1.8 }));
    }, cam);
    embers(F, t, 1.4);
    return { bloom: 0.95, bars: 0.04 };
  }],
  // over its shoulder: three giants under the eye bow one after the other, nearest first, to a flat line of lowered heads
  [10.2, (F, t) => {
    const a = t - 10.2, d = twos(t), cam = { x: 640 + 26 * a, y: 360 - 6 * a, zoom: 1.04 + 0.03 * a, roll: -0.04 };
    eyeSky(F, t, 930, 150, 112, 1, { ...cam, zoom: 1.02 }, -0.8, 0.8);
    F.cels((P) => {
      // a painted horizon: blood ground under a thin rim of bone, for the black bodies to be read against
      const land = Array.from({ length: 17 }, (_, i) => [-120 + 97.5 * i, 392 - 10 * Math.sin(i * 0.9) - 8 * hash(i + 11), 0]);
      P.fill([...land, [1440, 900, 1], [-120, 900, 1]], { col: "#a3141f", col2: "#2a050b", grad: [640, 420, 640, 700], hard: 0.6, ink: K.INK, inkW: 4 });
      P.fill(Array.from({ length: 24 }, (_, i) => [720 + Math.cos((i / 24) * 6.283) * 860, 372 + Math.sin((i / 24) * 6.283) * 34]), { col: "#ff7a2a", a1: 0.75, soft: 40, wob: 0 });
      P.line(land, land.map(() => 3.4), "#f4e2c0");
      for (const [i, [x, y, s, at]] of ARMY.entries()) D.bower(P, { x, y, s, kind: i + 1, seed: i, bow: smooth(at, at + 0.32, d), t: d });
      ridge(P, 686, 24, "#2a060c", 47, "#a01c26");
    }, cam);
    // behind its shoulder the flipper goes up, holds, and presses down: the ranks kneel under it
    const hand = d < 10.24 ? [[1065, 563], [1132, 487]] : d < 10.32 ? [[1088, 462], [1070, 330]] : d < 10.4 ? [[1086, 430], [1044, 294]] : d < 10.49 ? [[1104, 465], [1196, 374]] : d < 10.57 ? [[1078, 580], [1208, 518], 0.6] : [[1074, 570], [1202, 498], 0.55];
    const press = act(t, { x: 650, foot: 830, top: 100, snap: 3, keys: [[0, 0, 0, 0], [10.27, -0.05, -0.04, -0.02], [10.45, 0.08, 0.05, 0.02], [11.1, 0.03, 0.02, 0]] });
    F.cels((P) => P.with((x, y) => [318 + (x - 640) * 1.04, 118 + (y - 100) * 1.04, 1.04], () => P.with(press, () => backView(P, { t: d, wind: 1.3, hand, smear: d >= 10.4 && d < 10.49 }))), { x: 640 + 8 * a, y: 360, zoom: 1 + 0.015 * a, roll: -0.02 });
    embers(F, t, 1.1);
    return { bars: 0.08, bloom: 0.8 };
  }],
  // they pour into the one blade
  [11.75, (F, t) => {
    const a = t - 11.75, d = twos(t), k = ramp(0, 1.3, a), cam = { x: 640, y: mix(420, 318, outCubic(k)), zoom: mix(1.2, 1.0, outCubic(k)) + 0.14 * inCubic(k), roll: 0.11 - 0.05 * k };
    night(F, t, 2, [640, 250, 250, 0], cam);
    // each effort leaves in turn: the body shrinks to nothing as one stroke of it is drawn into the slab
    const host = Array.from({ length: 8 }, (_, i) => {
      const side = i % 2 ? 1 : -1, n = Math.floor(i / 2), start = 11.8 + 0.07 * i;
      const x = 640 + side * (250 + 115 * n + 40 * hash(i)), y = 690 - 56 * (n % 2) + 18 * n, s = 1.2 - 0.1 * n, p = ramp(start, start + 0.6, t);
      const left = 1 - 0.9 * smooth(0.08, 0.7, p);
      return { x, y, s, left, seed: i, side, k: p, to: [640 + side * 14, 468 - 76 * n + 22 * side] };
    });
    const got = host.reduce((v, h) => v + smooth(0.45, 0.66, h.k), 0);
    F.cels((P) => {
      ridge(P, 650, 60, "#4a0a14", 22, "#a01c26");
      for (const h of [...host].reverse()) {
        if (h.k < 0.72) D.shade(P, { x: h.x, y: h.y, s: h.s * h.left, seed: h.seed, bow: 0.5 * (1 - smooth(0, 0.3, a - 0.03 * h.seed)), face: -h.side, t: d, mound: false });
        D.ribbon(P, { from: [h.x, h.y - 205 * h.s * h.left], w: 128 * h.s * (1 - 0.3 * h.k), k: h.k, seed: h.seed, t, pour: h.to });
      }
      const full = outBack(ramp(12.84, 13.02, t)), form = 0.66 + 0.34 * (got / 8), gulp = host.reduce((v, h) => Math.max(v, h.k > 0.45 && h.k < 0.75 ? 1 - Math.abs(h.k - 0.6) / 0.15 : 0), 0);
      // the fist shoves the slab up, takes the weight of every arrival, and jerks as the last one lands
      const push = outBack(ramp(11.78, 12.08, d)), heft = act(t, { x: 690, foot: 900, top: 80, snap: 4, body: 0.6, keys: [[0, -0.09, 0.08, 0], [11.8, 0.04, -0.02, 0], [12.08, -0.09, 0.05, 0], [12.33, 0.09, 0.04, 0], [12.62, -0.07, 0.08, 0], [12.88, 0.02, -0.07, 0]] });
      P.with((x, y) => [x, y + 150 * (1 - push) + 32 * gulp], () => P.with(heft, () => {
      K.blade(P, { x: 640, y: 560, ang: 0, len: 470 + 70 * full, form, t, glow: 1 + 1.6 * k + 0.8 * gulp + 2.4 * full, specks: false });
      // the last one home: every carving flares and the stone grows
      if (full > 0) for (const [dx, w] of [[-10, 17], [34, 6], [-46, 6]]) P.line([[640 + dx, 500], [640 + dx, 260], [640 + dx, 40]], [0, w * full, 0], [2.6, 0.7, 0.4], { add: 1, soft: w, a1: 0.8 });
      // one red tally lights on the stone for every effort it takes in
      for (let i = 0; i < Math.round(got); i++) {
        const yy = 470 - i * 36 * form * (1 + 0.15 * full), w = 34 * form * (1 + 0.3 * full);
        P.line([[640 - w, yy + 7], [640, yy], [640 + w, yy - 7]], [4, 13, 4], "#c4101c", { add: 1, soft: 9 });
        P.line([[640 - w, yy + 7], [640, yy], [640 + w, yy - 7]], [2, 7, 2], K.BLOOD.hot);
      }
      // one gauntlet closed on the grip, its arm coming in from below right
      const arm = K.limb([[1010, 860], [816, 690], [682, 590]], [240, 150, 78]);
      P.fill(arm, { col: "#32202a", col2: "#110709", grad: [700, 600, 880, 800], hard: 0.6, jag: 16, ink: K.INK, inkW: 5, rim: K.RIM, rimW: 14, rimDir: [0.6, -0.8] });
      P.fill(K.limb([[752, 640], [712, 612]], [132, 112]), { col: K.BONE.base, col2: K.BONE.low, grad: [700, 590, 760, 660], hard: 0.9, ink: K.INK, inkW: 4 });
      K.placed(P, 640, 588, 1.75, () => K.mitt(P, 1));
      }));
      if (t > 12.86) burst(P, t - 12.86, 640, 160, 26, 460, "#ff6a50", 90);
    }, cam);
    embers(F, t, 1.2 + k);
    return { bloom: 0.9 + 0.5 * k, zoomBlur: 0.07 * inCubic(k), zoomAt: [0.5, 0.72] };
  }],
  // everything is in it: the edge of the blade, and one eye caught in the polish, narrowing
  [13.15, (F, t) => {
    const a = t - 13.15, d = twos(t), flare = ramp(13.49, 13.55, d), open = flare > 0 ? 1.1 : mix(1, 0.78, smooth(13.2, 13.42, d));
    const cam = { x: 640 + 26 * a, y: 360, zoom: 1.04 + 0.12 * a + 0.06 * flare, roll: -0.09 };
    halo(F, t, [330, 150], { ...cam, zoom: 1.5 }, 1.5);
    F.cels((P) => mirrorEdge(P, t, open, flare), cam);
    embers(F, t, 1.3);
    return { bars: 0.14, bloom: 0.85 + 0.4 * flare, vig: 0.65, flash: d >= 13.49 && d < 13.53 ? 0.3 : 0, flashC: [1, 0.3, 0.2] };
  }],
  // one cut, and the world behind the world
  [13.65, (F, t) => {
    const hit = t - 13.9, d = twos(t, 24);
    const wide = 16 * smooth(0, 0.05, hit) + 92 * smooth(0.06, 0.33, hit) + 34 * smooth(0.33, 0.7, hit) + 950 * ramp(0.36, 1.1, hit) ** 2;
    const part = hit > 0 ? wide * 0.7 : 0;
    const back = hit < 0 ? smooth(13.66, 13.76, t) : 0; // the camera gives the raised slab room, then snaps in on the cut
    const cam = { x: 640 + 90 * back, y: mix(340, 244, back), zoom: mix(1.1, 0.8, back) + (hit < 0 ? 0 : -0.08 * (1 - outCubic(hit / 0.3))) + 0.04 * smooth(0.3, 1.3, hit), roll: 0.08 * (1 - smooth(0.6, 1.3, hit)) };
    const apart = (x, y) => { const s = Math.sign((x - 640) * 0.333 + (y - 380) * 0.943); return [x + 0.333 * s * part, y + 0.943 * s * part]; };
    halo(F, t, [860, 250], cam, 2, part);
    F.cels((P) => P.with(apart, () => yard(P, t, { y: 560, lit: () => 1, seed: 23, bloom: 0.5 })), cam);
    if (hit > 0) F.sky("RIFT", { t, tex: still(F, t), a: RED, b: [640, 380, wide, -0.34], k: 1 - smooth(0.8, 1.3, hit), blend: "over" });
    F.cels((P) => { beam(P, hit); shards(P, hit, wide); }, cam);
    const follow = [[0, 0.04, 0.02, 0], [13.72, 0.1, 0.09, 0.02], [13.86, -0.14, 0.03, -0.04], [14.12, -0.08, 0.08, -0.02], [14.62, 0, 0.01, 0]];
    F.cels((P) => {
      const land = smooth(0.5, 1.0, hit);
      if (hit < 0) {
        // crouch, wind back, then three drawings of the swing on ones
        const step = d < 13.7 ? 0 : d < 13.78 ? 1 : d < 13.82 ? 2 : d < 13.86 ? 3 : 4, pose = SWING[step], sq = step === 1 ? 0.9 : step === 4 ? 0.96 : 1;
        P.with((x, y) => [x + (680 - y) * (step === 1 ? 0.07 : step >= 2 ? -0.05 : 0), 680 + (y - 680) * sq], () => acting(P, t, 870, 680, 0.83, follow, () => {
          if (step >= 2) smear(P, SWING[step - 1].blade, pose.blade, 870, 680, 0.83);
          K.figure(P, { t: d, x: 870, y: 680, s: 0.83, pose, expr: "shout", glow: 1.9, wind: 2 });
        }));
      } else {
        const x = mix(870 + 30 * (1 - outCubic(hit / 0.2)), PUP[0], land), y = mix(690, FEET + 6, land);
        // the follow-through swings past, comes back and rings
        const over = -0.42 * Math.exp(-hit * 13) * Math.cos(hit * 18) + 0.07 * Math.sin(hit * 55) * Math.exp(-hit * 6);
        const pose = { ...K.POSES.cut, blade: { ...K.POSES.cut.blade, ang: K.POSES.cut.blade.ang + over, y: K.POSES.cut.blade.y + 40 * over * -1 } };
        aura(P, t, x, y, land);
        if (hit < 0.09) smear(P, SWING[4].blade, pose.blade, x, y, 0.85);
        P.with(lowAngle(0.18 * (1 - land)), () => acting(P, t, x, y, mix(0.85, 0.66, land), follow, () => K.figure(P, { t: d, x, y, s: mix(0.85, 0.66, land), pose, expr: hit > 0.62 ? "power" : "shout", glow: 1.9, wind: 2.4 - land + 2.4 * Math.exp(-hit * 5) })));
        if (hit < 0.9) ground(P, 694 + 260 * smooth(0.45, 0.85, hit), 27);
      }
    }, cam);
    F.cels((P) => { burst(P, hit - 0.3, 640, 380, 46, 900, "#1c0b0f", 33); burst(P, hit - 0.32, 640, 380, 18, 720, K.BONE.base, 93); }, cam);
    embers(F, t, 1 - smooth(0.8, 1.3, hit));
    if (hit >= 0.035 && hit < 0.12) {
      const bone = hit < 0.075, x = 870 + 30 * (1 - outCubic(hit / 0.2));
      twoTone(F, bone, cam, (P) => K.figure(P, { t: d, x, y: 690, s: 0.85, pose: "cut", wind: 3.4 }), [-61, 61].map((dx) => [x + dx * 0.85, 690 - 623 * 0.85, 20]));
      F.cels((P) => {
        const c = Math.cos(-0.34), n = Math.sin(-0.34), line = [-900, 0, 900].map((u) => [640 + c * u, 380 + n * u]);
        P.line(line, [0, 44, 0], bone ? "#080204" : "#f4e6cc", { wob: 0 });
        P.line(line, [0, 16, 0], bone ? "#f4e6cc" : "#c20d1c", { wob: 0 });
      }, cam);
      return { bloom: 0, grain: 0.06, vig: 0, bars: 0.07 };
    }
    return { bars: 0.07 * (1 - smooth(0.8, 1.3, hit)), flash: hit >= 0 && hit < 0.035 ? 1 : 0, flashC: [1, 0.9, 0.82], bloom: 1.0, vig: 0.45 * (1 - smooth(0.7, 1.1, hit)), zoomBlur: hit > 0 ? 0.1 * Math.exp(-hit * 7) : 0 };
  }],
  // daylight on the dock: the keeper stands where the pup stood, plants the blade, shuts its eyes, and gives the shape back
  [15.15, (F, t) => {
    const a = t - 15.15, d = twos(t), in_ = smooth(0, 0.9, a), z = 1 + 0.22 * in_;
    const out = smooth(16.45, 17.15, t), cam = { x: mix(640, PUP[0], in_ * (1 - out)), y: mix(360, PUP[1] - 110, in_ * (1 - out)), zoom: mix(z, 1, out) };
    const age = d - 16.22, n = age < 0 ? -1 : Math.floor(age * 12 + 1e-3);
    // until the cloud covers the spot, the dock has no pup on it: the RIFT shader, opened past the frame's edges
    if (n < 2) F.sky("RIFT", { t, tex: still(F, t), a: RED, b: [640, 380, 3000, 0], k: 0, ...cam });
    else plate(F, t, cam);
    F.cels((P) => {
      if (t < 17.1) ringStones(P, d, (i) => 1 - smooth(15.8 + 0.03 * i, 16.08 + 0.03 * i, d), 1); // under before the cloud opens
      aura(P, d, PUP[0], FEET + 6, [0.72, 0.4][n] ?? (n < 0 ? 1 : 0));
      // his weight on the sand, and the stones' own
      const soft = (sx, sy, rx, a1) => P.fill(Array.from({ length: 16 }, (_, i) => [sx + Math.cos((i / 16) * 6.283) * rx, sy + Math.sin((i / 16) * 6.283) * rx * 0.17]), { col: "#4a1c3a", a1, soft: 7, wob: 0 });
      if (n < 1) { soft(PUP[0] + 26, FEET + 14, 170, 0.5); soft(PUP[0] + 130, FEET + 46, 210, 0.3); }
      for (const [i, [rx, ry, w]] of RING.entries()) if (t < 17.1) { const k = 1 - smooth(15.8 + 0.03 * i, 16.08 + 0.03 * i, d); if (k > 0.05) soft(rx + w * 0.3 * k, ry + 6, w * 0.95 * k, 0.45); }
      if (n < 2) {
        const shut = d >= 15.75, going = n >= 0;
        const { pose } = move(d, 15.42, K.POSES.rest, LOWPLANT), size = n < 0 ? mix(0.66, 0.6, in_) : n ? 0.23 : 0.45;
        // folding: first it buckles wide and low, then it is down to the pup's size
        const [wide, high] = n < 0 ? [1, 1] : n ? [1.14, 0.84] : [1.12, 0.74];
        // lit by the sand: a pink bounce on every edge. It settles, drives the point in, draws up tall and drops into the pup
        P.with((px, py) => [PUP[0] + (px - PUP[0]) * wide, FEET + 6 + (py - FEET - 6) * high], () => acting(P, t, PUP[0], FEET + 6, size, [[0, 0, 0.07, 0], [15.2, -0.05, -0.02, -0.02], [15.55, 0.02, 0.09, 0], [15.85, 0, 0.02, 0], [16.05, 0, -0.07, 0], [16.22, 0, 0.16, 0]], () => K.figure(P, { t: d, x: PUP[0], y: FEET + 6, s: size, rim: "#ff8fb0", pose: going ? { ...pose, blade: undefined } : pose, collar: going ? 0 : 0.96, expr: "calm", open: shut ? 0.05 : undefined, pitch: shut ? 0.16 : 0, bowed: shut ? 1 : 0, glow: 1.2 - 0.6 * ramp(0, 0.3, age), wind: 1.3 - 0.8 * smooth(0, 1, a) })));
      }
      if (age >= 0 && t < 17.1) unravel(P, t, age);
    }, cam);
    const calm = smooth(16.3, 17.0, t);
    return { bloom: 0.55 * (1 - calm), vig: 0.3 * (1 - calm), grain: 0.03 * (1 - calm), fringe: 0.01 * (1 - calm), sat: 1, knee: 1.05 };
  }],
  // the dock, untouched
  [17.2, (F, t) => { plate(F, t); return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 }; }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16 ? [0, 0] : shake(t, HITS);
  F.end({ t, bloom: 0.85, vig: 0.5, ...SHOTS[i][1](F, t) });
}
