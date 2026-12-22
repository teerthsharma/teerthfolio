// The Resolvent: Marel the Assayer and the Claimant in a ruined courtyard at dusk. The Claimant says its two weights differ and its
// empty army kneels. She lets go of what she hid, a sunrise larger than the sky stands up behind her, and the balance slams level.
import { armour, armourBack, piece } from "../cast/marel-armour.js";
import { claimant } from "../cast/marel-claimant.js";
import { courtyard, greatBalance, cracks, chip, dustRing, fissures, DUSK } from "../cast/marel-court.js";
import { lifted, palm } from "../cast/marel-hand.js";
import { light } from "../cast/marel-light.js";
import * as M from "../cast/marel.js";
import { glsl } from "../gl.js";
import { weight } from "../cast/marel-balance.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [636, 612]; // where the pup's belly meets the ground in the plates
const HOME = 16.7;
// the closing plates counted back from the end, so that the last frame is the opening drawing: the pup facing us, eyes open
const last = (F, t) => F.plate((((t - (dur - 1 / 8)) % 3) + 3) % 3);
const OPEN = 8.92, SLAM = 11.92, BREAK = 12.75; // the three hits
const HITS = [[2.14, 8], [4.62, 7], [4.95, 9], [5.28, 12], [OPEN, 16, 0.2], [9.62, 14, 0.4], [11.75, 18, 0.12], [SLAM, 40, 0.3], [BREAK, 30, 0.4], [13.15, 10]];

// the plate with the pup painted out of it (uK 1), for as long as the pup is her or light; uA and uB as PLATE takes them.
// The patch is cut from the plate itself, in its own 1920 px: the dock's blocks are even across, and so is the floor beside them.
const HIDE = glsl`
uniform sampler2D uTex;
vec3 at(vec2 q) { vec2 uv = q / vec2(1920, 1080); uv.y = 1. - uv.y; return texture(uTex, uv).rgb; }
void main() {
  vec2 p = sheet(), q = p * 1.5;
  vec2 e = min(q - vec2(838, 708), vec2(1082, 972) - q);
  vec2 src = vec2(q.y > 737. && q.y < 828. ? 836. : 750. + mod(q.x - 838., 70.), q.y);
  vec3 c = mix(at(q), at(src), uK * smoothstep(-3., 3., min(e.x, e.y)));
  float n = fbm9(p * .008 + vec2(0., uT * .5)), l = dot(c, vec3(.3, .59, .11));
  float k = smoothstep(1.15 - uA.a * 1.5, 1.45 - uA.a * 1.5, length((p - uB.xy) / 700.) + .55 * n);
  o = vec4(mix(c, uA.rgb * (.08 + .75 * l * l + .35 * n * n), k * step(.001, uA.a)), 1);
}`;

export async function load(F) {
  M.loadSunrise(F);
  F.shader("HIDE", HIDE);
  F.shader("DUSK", DUSK);
  await F.loadPlates("p-resolvent");
}

// sun: [x, y, how hard it shoves the cloud]. hole: [x, y, radius] to open it over what is under
const dusk = (F, t, gold, cam = {}, horizon = 500, sun = [0, 0, 0], hole = [0, 0, 0]) => F.sky("DUSK", { t, k: gold, a: hole, b: [horizon, ...sun], ...cam, ...(hole[2] && { blend: "over" }) });
// a painter that only paints inside a circle
const within = (P, x, y, r) => {
  const clip = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
  return { fill: (q, o) => P.fill(q, { clip, ...o }), line: (q, w, c, o) => P.line(q, w, c, { clip, ...o }) };
};
const petals = (F, t, o, cam) => F.cels((P) => M.petals(P, { t, ...o }), cam);

// a painter that drops whatever would land in an ellipse: petals off her face
const clearOf = (P, x, y, rx, ry) => ({ fill: (q, o) => { const [a, b] = q.reduce(([a, b], p) => [a + p[0] / q.length, b + p[1] / q.length], [0, 0]); if (((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 > 1) P.fill(q, o); } });
// petals wound round a point, going up
function spiral(P, t, x, y, k, n = 40, R = 170) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + 3), a = i * 2.4 + t * (5 + 3 * h), u = (h + t * 0.7) % 1, r = R * (0.35 + 0.65 * Math.sin(u * 3.1)) * k, s = (7 + 9 * hash(i)) * k;
    petal(P, x + Math.cos(a) * r, y - u * 340 + Math.sin(a) * r * 0.25, s, a * 1.7, i);
  }
}
function petal(P, X, Y, s, th, i) {
  const q = (p, v, c) => [X + s * (p * Math.cos(th) - v * Math.sin(th)), Y + s * (p * Math.sin(th) + v * Math.cos(th)), c];
  P.fill([q(-1.5, 0, 1), q(-0.3, -0.8), q(1.2, -0.5), q(0.9, 0, 1), q(1.2, 0.5), q(-0.3, 0.8)], { col: i % 3 ? "#fff0dc" : "#f2a28a", ink: "#7a3522", inkW: 1.2, wob: 0 });
}
// her drawn poses: [elbow, wrist] of each flipper, the fist on the staff [x, y, angle] and the open flipper's angle
const POSE = {
  stand: { L: [[404, 632], [350, 606]], R: [[874, 620], [890, 728]], st: [318, 590, 0, 400, 502], ha: 1.35 },
  heart: { L: [[404, 632], [350, 606]], R: [[896, 636], [752, 566]], st: [318, 590, 0, 400, 502], ha: -2.5 },
  rest: { L: [[392, 598], [356, 566]], R: [[906, 582], [988, 496]], st: [310, 550, -0.15, 378, 542], ha: -0.32 },
  free: { L: [[344, 530], [262, 450]], R: [[948, 540], [1066, 430]], st: [248, 420, -0.04, 360, 560], ha: -0.32 },
  gather: { L: [[414, 652], [548, 606]], R: [[882, 652], [712, 572]], st: [528, 602, -0.56, 410, 430], ha: -2.6 },
  high: { L: [[344, 448], [318, 346]], R: [[934, 432], [1002, 316]], st: [306, 330, 0.55, 410, 300], ha: -1.1 },
  // the anticipation before she lets go: both flippers low and wide, the staff upright and clear of her face
  coil: { L: [[380, 660], [300, 640]], R: [[916, 668], [968, 604]], st: [274, 636, -0.2, 420, 440], ha: -0.5 },
  // the butt of the staff driven into the floor, the balance upright over it; drop is the one drawing on the way down
  hit: { L: [[366, 600], [272, 640]], R: [[944, 560], [1060, 500]], st: [250, 640, -0.12, 420, 400], ha: -0.7 },
  drop: { L: [[350, 520], [286, 494]], R: [[950, 470], [1052, 370]], st: [264, 480, -0.04, 400, 390], ha: -0.9 },
};
const blend = (a, b, u) => (typeof a === "number" ? mix(a, b, u) : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], u)) : Object.fromEntries(Object.keys(a).map((k) => [k, blend(a[k], b[k], u)])));
// a value or a pose that goes from one drawing to the next: [when it starts, what it becomes, how long it takes]
const to = (t, from, ...keys) => keys.reduce((v, [t0, next, d = 0.25]) => (t <= t0 ? v : blend(v, next, outBack(ramp(t0, t0 + d, t)))), from);
// a ring of force: an inked band with a white-hot core, thinning as it goes
function ringOut(P, x, y, age, life, r0, r1, w, flat = 1) {
  if (age < 0 || age >= life) return;
  const u = age / life, R = mix(r0, r1, outCubic(u)), q = Array.from({ length: 33 }, (_, i) => [x + R * Math.cos((i / 32) * 6.283), y + R * flat * Math.sin((i / 32) * 6.283)]);
  P.line(q, q.map(() => w * (1 - u) * 1.9), "#4a2405", { a1: 0.6 * (1 - u), wob: 0 });
  P.line(q, q.map(() => w * (1 - u)), [2.4, 1.9, 0.8], { a1: 1 - u * u, wob: 0 });
}
// the ground answers: light standing up out of the breaks in the floor, wide at the root and gone to a point
function shafts(P, t, k, lines) {
  if (k <= 0) return;
  lines.forEach((q, i) => {
    P.line(q.slice(0, 7), [9 * k, 6 * k, 0], "#2a1402", { step: 999 });
    P.line(q.slice(0, 7), [4.5 * k, 3 * k, 0], [2.3, 1.7, 0.7], { step: 999 });
    for (const j of [2 + (i % 4)]) {
      const [x, y] = q[j], h = (70 + 250 * hash(i * 3 + j)) * k * (0.8 + 0.2 * Math.sin(t * 9 + i + j)), w = (9 + 12 * hash(i + j)) * k, lean = (hash(i + j + 7) - 0.5) * 40;
      P.fill([[x - w, y, 1], [x - w * 0.3 + lean * 0.4, y - h * 0.45], [x + lean, y - h, 1], [x + w * 0.3 + lean * 0.4, y - h * 0.45], [x + w, y, 1]], { col: [1.9, 1.3, 0.35], add: 0.85, a1: 0.75, soft: 3, wob: 0 });
      P.fill([[x - w * 0.3, y, 1], [x + lean * 0.4, y - h * 0.4, 1], [x + w * 0.3, y, 1]], { col: [2.0, 1.55, 0.55], add: 0.6, a1: 0.6, soft: 3, wob: 0 });
    }
  });
}
// the shadow where her tail meets the paving: a tight dark core in a soft skirt, h her height
function contact(P, x, y, h, k = 1) {
  for (const [rx, ry, a1, soft] of [[0.3, 0.05, 0.55, 0.03], [0.17, 0.02, 0.92, 0.008]]) P.fill(Array.from({ length: 20 }, (_, i) => [x + h * rx * k * Math.cos(i * 0.314), y + h * ry * k * Math.sin(i * 0.314)]), { col: "#140a02", a1: a1 * k, soft: h * soft, wob: 0 });
}
// a suit toppling about its heel
const topple = (x, y, a, fn, P) => { const c = Math.cos(a), n = Math.sin(a); P.with((X, Y) => [x + (X - x) * c - (Y - y) * n, y + (X - x) * n + (Y - y) * c], fn); };
// the plates of a suit: kind, where it sat (in heights from the middle of it)
const PLATES = [[0, 0.02, -0.4], [1, 0, -0.1], [2, -0.2, -0.24], [2, 0.21, -0.23], [3, -0.27, 0.08], [3, 0.27, 0.06], [4, -0.11, 0.3], [4, 0.13, 0.32]];

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its dock. Petals come from nowhere and the evening creeps in from the edges
  [0, (F, t) => {
    const k = smooth(0.35, 1.0, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 450, k), zoom: mix(1, 1.6, k) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#e29c30", aa: 0.36 * smooth(0.4, 1.0, t), b: [PUP[0], PUP[1] - 60, 0, 0], ...cam });
    if (t > 0.45) F.cels((P) => spiral(P, t, PUP[0], PUP[1] + 10, smooth(0.45, 1.15, t), 30, 150), cam);
    const c = smooth(0.2, 0.9, t);
    return { bloom: 0.5 * c, vig: 0.45 * c, grain: 0.035 * c, fringe: 0.012 * c, sat: mix(1, 1.05, c), knee: 0.95 };
  }],
  // the pup becomes a shape of light, the shape becomes hers while the courtyard opens behind it, and there she is
  [1.0, (F, t) => {
    const k = ramp(1.06, 1.76, t), shown = t >= 2.12, cam = { x: PUP[0], y: 450 - 22 * k, zoom: mix(1.6, 1.68, ramp(1.0, 2.6, t)) };
    // the courtyard wipes the dock away from the pup outward, and is all there is by 1.3
    const R = 1000 * ramp(1.02, 1.3, t) ** 1.3, C = [PUP[0], PUP[1] - 180];
    F.sky("HIDE", { t, tex: F.plate(t), k: smooth(1.02, 1.1, t), a: "#e29c30", aa: 0.36, b: [PUP[0], PUP[1] - 120, 0, 0], ...cam });
    if (R > 0) dusk(F, t, 0.55, cam, 520, [...C, 0.3], [...C, R]);
    M.sunrise(F, { t, x: C[0], y: C[1], radius: 125, level: outBack(ramp(1.1, 1.9, t)), alpha: 0.55 - 0.3 * smooth(1.9, 2.3, t), cam });
    F.cels((P) => {
      if (R > 0) courtyard(R < 780 ? within(P, ...C, R) : P, { t, horizon: 520, cold: 0.35, open: 1 });
      P.fill([[PUP[0] - 190, PUP[1]], [PUP[0], PUP[1] - 26], [PUP[0] + 190, PUP[1]], [PUP[0], PUP[1] + 26]], { col: [1.8, 1.2, 0.35], add: 0.7, soft: 40, wob: 0 });
      if (shown) P.with(act(t, { x: PUP[0], foot: PUP[1], top: PUP[1] - 405, keys: [[0, 0, 0.1, 0], [2.14, 0, -0.02, 0], [2.42, -0.05, 0.015, 0.04]], snap: 4, wind: 0.4 }), () => M.marel(P, { t: twos(t), expr: "calm", ...to(twos(t), POSE.gather, [2.14, POSE.stand, 0.3], [2.42, POSE.rest, 0.3]), open: t < 2.36 ? 0 : 0.82, at: [PUP[0], PUP[1], 405], rim: "#ffd86a", wind: 2.4 * (1 - ramp(2.14, 2.7, t)) + 1 }));
      // petals riding the rim of the opening
      if (R > 0 && R < 900) for (let i = 0; i < 26; i++) { const a = i * 0.2417 + t * 2.5; petal(P, C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R, 8 + 6 * hash(i), a + 1.8, i); }
      light(P, PUP[0], PUP[1], { t, k, a: smooth(1.02, 1.1, t) * (1 - smooth(2.13, 2.24, t)) });
      if (shown) burst(P, t - 2.12, PUP[0], PUP[1] - 190, 34, 420, "#fff0c0", 5);
      spiral(shown ? clearOf(P, PUP[0], PUP[1] - 302, 76, 68) : P, t, PUP[0], PUP[1] + 10, 1.25 - 0.5 * ramp(2.14, 2.6, t), shown ? 24 : 22, shown ? 180 : 250);
    }, cam);
    if (shown) F.cels((P) => M.petals(clearOf(P, 640, (PUP[1] - 302 - cam.y) * cam.zoom + 360, 128, 114), { t, n: 46, seed: 21, burst: [PUP[0], 400, t - 2.12], size: 1.3 }));
    return { bloom: 0.7 - 0.3 * smooth(2.14, 2.3, t), knee: 0.98, flash: t >= 2.12 && t < 2.15 ? 0.7 : 0, flashC: [1, 0.94, 0.72], fade: smooth(2.66, 2.75, t) * 0.9 };
  }],
  // the Claimant, from below, with the balance that leans its way
  [2.75, (F, t) => {
    const u = ramp(2.75, 4.1, t), d = twos(t), cam = { x: 640 + 24 * u, y: mix(420, 340, outCubic(u)), zoom: 1.12, roll: -0.085 };
    dusk(F, t, 0, cam, 560);
    F.cels((P) => courtyard(P, { t, horizon: 560, cold: 1 }), cam);
    F.cels((P) => {
      greatBalance(P, { x: 370, y: 190, s: 1.25, tilt: 0.3 + 0.012 * Math.sin(t * 3), ground: 640, t: d, rim: "#c98aff", shelled: true });
      P.with(act(t, { x: 920, foot: 830, top: 30, keys: [[0, 0.05, 0.06, 0], [2.95, -0.07, -0.01, -0.02], [3.55, -0.03, 0.02, 0]], snap: 3 }), () => claimant(P, { t: d, at: [920 - 10 * u, 830, 800], rim: "#d9a0ff", glow: 1 + 0.5 * smooth(3.3, 3.6, t), arm: to(d, -0.1, [2.95, 0.55, 0.25], [3.6, 0.4, 0.4]), armR: to(d, 0, [3.5, 0.22, 0.4]), nod: to(d, 0.12, [2.95, -0.04, 0.25], [3.45, -0.2, 0.25]) }));
      for (const [x, y, h, i] of [[90, 860, 420, 3], [250, 900, 360, 8], [1240, 880, 430, 6]]) P.with(act(t, { x, foot: y, top: y - h, keys: [[0, 0, 0, 0], [3.0 + i * 0.05, x < 640 ? 0.07 : -0.07, 0.03, 0]], snap: 3 }), () => armour(P, { at: [x, y, h], face: x < 640 ? 1 : -1, seed: i, rim: "#8a62b8" }));
    }, cam);
    petals(F, t, { n: 18, seed: 4, drift: 130, size: 1.1 });
    return { tint: [0.9, 0.86, 1.04], bloom: 0.5, knee: 0.9, fade: 1 - smooth(2.75, 2.87, t) };
  }],
  // the army goes down on one knee to it, seen from behind the ranks: the far rank first, the nearest last and hardest
  [4.1, (F, t) => {
    const u = ramp(4.1, 5.7, t), d = twos(t), cam = { x: 668 + 26 * u, y: 402 - 16 * u, zoom: 1.0 + 0.07 * u, roll: 0.045 };
    const CX = 720; // where it stands
    dusk(F, t, 0.18, cam, 440);
    F.cels((P) => {
      courtyard(P, { t, horizon: 440, cold: 1, low: 1 });
      // its dais: two steps in the middle of the court
      for (const [w, y0, h] of [[250, 452, 34], [180, 420, 34]]) P.fill([[CX - w, y0 + h, 1], [CX - w * 0.86, y0, 1], [CX + w * 0.86, y0, 1], [CX + w, y0 + h, 1]], { col: "#35264a", col2: "#181022", grad: [CX, y0, CX, y0 + h], hard: 0.6, ink: "#0d0614", inkW: 3.5, rim: "#d9a0ff", rimW: 6, rimDir: [0, -1] });
      P.fill([[CX, 80], [CX + 190, 424], [CX - 190, 424]], { col: [0.28, 0.08, 0.42], add: 1, soft: 90, a1: 0.7, wob: 0 });
      const lift = to(d, 0, [4.2, -0.25, 0.3], [4.55, 0.55, 0.16], [4.92, 0.8, 0.16], [5.28, 1.05, 0.16], [5.5, 0.75, 0.2]);
      P.with(act(t, { x: CX, foot: 430, top: 58, keys: [[0, 0, 0.03, 0], [4.3, 0, 0.08, 0], [4.56, 0, -0.04, 0], [5.05, 0, 0.05, 0], [5.3, 0.025, -0.05, 0]], snap: 4 }), () => claimant(P, { t: d, at: [CX, 430, 372], rim: "#d9a0ff", glow: 1.4, arm: lift, armR: lift, nod: to(d, 0, [4.2, -0.12, 0.3], [5.28, 0.14, 0.2]) }));
    }, cam);
    const down = (t0) => outCubic(ramp(t0 - 0.2, t0 + 0.08, d));
    // [x, ground, height]: two wings with an aisle between, every one leaning in to him
    const rank = (list, t0, rim) => F.cels((P) => list.forEach(([x, y, h], i) => {
      const k = down(t0 + i * 0.045), lean = clamp((CX - x) / 380, -1, 1);
      P.fill([[x - h * 0.34, y], [x, y - h * 0.05], [x + h * 0.4, y], [x, y + h * 0.05]], { col: "#07040c", a1: 0.75, soft: h * 0.04 });
      armourBack(P, { at: [x, y, h], kneel: k, lean, rim, kind: (i + Math.round(t0 * 10)) % 4 });
      if (k > 0.9 && d < t0 + 0.5) for (const s of [-1, 1]) P.fill([[x, y], [x + s * h * 0.3, y - h * 0.09], [x + s * h * 0.55, y - h * 0.02], [x + s * h * 0.3, y + h * 0.04]], { col: "#c9a8d8", a1: 0.7 * (1 - ramp(t0, t0 + 0.5, t)), soft: h * 0.05 });
    }), cam);
    const mist = (y, a) => F.sky("MIST", { t, a: "#6a3c72", aa: a, b: [0, 0, y, 1.4], ...cam, blend: "over" });
    rank([[250, 468, 118], [352, 474, 122], [452, 480, 126], [994, 480, 126], [1096, 474, 122], [1196, 468, 118]], 4.55, "#ffb06a");
    mist(488, 0.4);
    rank([[150, 546, 214], [340, 558, 222], [1100, 560, 222], [1290, 550, 214]], 4.92, "#ffcf8a");
    mist(590, 0.2);
    rank([[262, 694, 340], [1180, 700, 346]], 5.28, "#e2b0ff");
    petals(F, t, { n: 24, seed: 11, drift: 240, size: 1.2 });
    return { tint: [0.95, 0.9, 1.02], bloom: 0.5, knee: 0.9 };
  }],
  // Marel, unmoved, three quarters to it; a breath, the wind, and the chin comes down
  [5.7, (F, t) => {
    const u = ramp(5.7, 7.4, t), d = twos(t), cam = { x: 806 - 46 * u, y: 296 - 16 * u, zoom: 1.36 + 0.22 * u, roll: -0.035 };
    const bg = { x: 700 - 46 * u, y: 390, zoom: 1.2 + 0.09 * u, roll: -0.035 }, breath = Math.sin(d * 3.6), chin = smooth(6.4, 6.9, d);
    dusk(F, t, 0.4, bg);
    F.cels((P) => courtyard(P, { t, horizon: 500 }), bg);
    F.cels((P) => {
      P.with(act(t, { x: 1010, foot: 535, top: 285, keys: [[0, 0, 0, 0], [6.25, -0.09, 0.03, 0], [6.9, -0.04, 0, 0]], snap: 3 }), () => claimant(P, { t: d, at: [1010, 535, 250], rim: "#d9a0ff", blow: 0.12, arm: to(d, 0, [6.2, 0.75, 0.35]), armR: to(d, 0, [6.45, 0.3, 0.35]), nod: to(d, 0.1, [6.2, -0.2, 0.3]) }));
      for (const [x, h, i] of [[890, 110, 1], [950, 125, 4], [1110, 130, 2]]) P.with(act(t, { x, foot: 548, top: 548 - h, keys: [[0, 0, 0, 0], [6.3 + i * 0.08, 0.06, 0.04, 0]], snap: 4 }), () => armour(P, { at: [x, 548, h], kneel: 1, face: 1, seed: i }));
    }, bg);
    F.cels((P) => P.with((x, y) => [x, y - 5 * breath * clamp((720 - y) / 320, 0, 1)], () => P.with(act(t, { x: 640, foot: 1090, top: -10, keys: [[0, 0, 0, 0], [5.95, -0.025, -0.008, 0], [6.5, 0.045, 0.022, 0.01]], wind: 0.3, snap: 3 }), () => M.marel(P, { t: d, expr: "calm", staff: false, rim: "#ffc457", tq: 0.95 - 0.2 * chin, yaw: 0.3, roll: 0.06 - 0.09 * chin, pitch: -0.02 + 0.13 * chin, wind: 1.9 + 1.4 * Math.sin(d * 4.2), open: d > 6.55 && d < 6.72 ? 0.05 : 0.8 - 0.1 * chin, look: [5 + 2 * chin, -3 * chin], brow: -0.35 * chin }))), cam);
    petals(F, t, { n: 16, seed: 31, drift: 260, size: 1.8 });
    return { bloom: 0.45, knee: 0.92 };
  }],
  // the hand opens: the two weights lift out of it
  [7.4, (F, t) => {
    const u = ramp(7.4, 8.4, t), open = outCubic(ramp(7.45, 7.95, twos(t))), rise = outCubic(ramp(7.65, 8.3, t));
    const cam = { x: 690 + 40 * u, y: 420 - 34 * u, zoom: 1.08 + 0.14 * u, roll: -0.09 + 0.04 * u }, bg = { x: 800, y: 380, zoom: 1.9 };
    dusk(F, t, 0.3 + 0.45 * u, { zoom: 1.5 }, 560);
    F.cels((P) => courtyard(P, { t, horizon: 560, open: 1 }), bg);
    const dip = to(twos(t), 0, [7.4, 34, 0.1], [7.55, -30, 0.22], [7.9, 0, 0.35]);
    F.cels((P) => P.with((x, y) => [x, y + dip * clamp((x - 200) / 600)], () => { palm(P, { open }); lifted(P, { t, rise }); }), cam);
    F.sky("SPEED", { t, a: "#ffe6a0", aa: 0.5 * rise, b: [760, mix(470, 340, rise), 0.5, 0], ...cam, blend: "over" });
    petals(F, t, { n: 18, seed: 8, fall: -150 - 200 * u, drift: 40, size: 2.2 });
    return { bloom: 0.4 + 0.2 * u, knee: 0.97 };
  }],
  // the eyes, shut. A held breath. They open gold
  [8.4, (F, t) => {
    const d = twos(t, 24), o = ramp(OPEN - 0.04, OPEN + 0.08, d), cam = { x: 620, y: 218 - 8 * o, roll: -0.05, zoom: t < OPEN ? mix(3.25, 3.45, ramp(8.4, OPEN, t)) : mix(3.95, 3.7, outCubic((t - OPEN) * 3)) };
    dusk(F, t, 0.3 + 0.7 * o, { zoom: 1.6 }, 560);
    if (o > 0) M.sunrise(F, { t, x: 640, y: 420, radius: 260, alpha: o });
    F.cels((P) => P.with(act(t, { x: 640, foot: 1090, top: -10, keys: [[0, 0, 0, 0], [8.55, 0, 0.022, 0], [8.9, 0, -0.022, 0]], wind: 0.3, snap: 5 }), () => M.marel(P, { t: d, expr: o > 0 ? "power" : "calm", raise: 0, staff: false, rim: "#ffd05a", open: o > 0 ? 1.08 * outBack(o) : 0, glow: o, hot: o, brow: -0.9 * o, wind: 0.4 + 3 * o, tq: -0.75, low: 1, yaw: -0.2, roll: 0.13 - 0.03 * o })), cam);
    petals(F, t, { n: 8, seed: 15, size: 2.6, fall: 14 + 200 * o, drift: 20 + 300 * o });
    const a = t - OPEN;
    return { bars: 0.11, bloom: 0.4 + 0.3 * o, knee: 1, flash: a >= 0 && a < 0.08 ? 0.75 - 5 * a : 0, flashC: [1, 0.93, 0.66], sat: o > 0 ? 1.1 : 0.85, zoomBlur: a > 0.12 ? 0.08 * Math.exp(-(a - 0.12) * 8) : 0 };
  }],
  // she lets go, seen from low and close: the sunrise climbs behind the wall and outgrows the picture
  [9.35, (F, t) => {
    const a = t - 9.35, d = twos(t), loose = to(d, 0, [9.62, 1, 0.22]), go = smooth(0.25, 1.15, a), rise = smooth(9.37, 10.62, t), out = outCubic(ramp(0, 1.25, a));
    const cam = { x: 640, y: mix(440, 372, out) + to(d, 0, [9.36, 26, 0.18], [9.62, 0, 0.16]), zoom: mix(1.2, 1.0, out) + to(d, 0, [9.36, -0.14, 0.18], [9.62, 0, 0.14]), roll: -0.07 };
    const sun = [mix(640, 540, rise), mix(650, 230, rise)];
    dusk(F, t, 0.3 + 0.7 * rise, cam, 610, [...sun, rise]);
    M.sunrise(F, { t, x: sun[0], y: sun[1], radius: mix(140, 420, rise), rays: mix(0.15, 1, rise), corona: smooth(0.25, 1.1, a), horizon: 618, alpha: smooth(0, 0.12, a), cam });
    F.cels((P) => courtyard(P, { t, horizon: 610, lit: rise, open: 1 }), cam);
    F.cels((P) => {
      for (let i = 0; i < 22; i++) {
        const u = (hash(i + 5) + a * (0.35 + 0.45 * hash(i + 9))) % 1, X = 60 + 1180 * hash(i), Y = 780 - 640 * u, q = (6 + 28 * hash(i + 3) ** 2) * smooth(0.1, 0.6, a) * (1 - u * 0.5);
        if (q < 2) continue;
        P.line([[X, Y + q * 6], [X, Y]], [0, q * 0.45], [2, 1.5, 0.6], { a1: 0.6, step: 999 });
        chip(P, X, Y, q, i + 3, i + a * 6 * (hash(i + 7) - 0.5));
      }
      const fy = 1052 - 46 * go + 7 * Math.sin(a * 5) + to(d, 0, [9.36, 8, 0.16], [9.62, 0, 0.18]);
      ringOut(P, 450, 560, d - 9.62, 0.5, 90, 1100, 46);
      P.with((x, y) => [430 + (x - 430) * (1 + (y - 520) * 0.00042), y], () => P.with(act(t, { x: 430, foot: fy, top: fy - 920, keys: [[0, 0, 0.02, 0], [9.42, 0.012, 0.04, 0], [9.62, -0.015, -0.035, 0], [10.0, 0, 0, 0]], wind: 0.4, snap: 4 }), () => M.marel(P, { t: d * 2.2, expr: "power", ...to(d, POSE.rest, [9.36, POSE.coil, 0.2], [9.52, blend(POSE.coil, POSE.free, 0.45), 0.1], [9.66, POSE.free, 0.2]), smear: 0, at: [430, fy, 920], rim: "#ffe08a", back: 0.45, wind: 1.6 + 2.6 * go + 0.8 * Math.sin(a * 6), tilt: 0.06 * Math.sin(a * 4), release: 0.05 + 0.9 * clamp(loose, 0, 1.1), pitch: to(d, 0, [9.36, 0.14, 0.14], [9.62, -0.16, 0.2], [10.0, -0.06, 0.3]), dy: to(d, 0, [9.36, 16, 0.14], [9.56, 8, 0.08], [9.66, -12, 0.18], [10.0, 0, 0.3]), mouth: d >= 9.66 && d < 10.05 ? 0.75 : d >= 9.56 && d < 9.66 ? 0.3 : 0, open: d >= 9.42 && d < 9.56 ? 0.05 : d >= 9.56 && d < 9.66 ? 0.55 : 1.1, roll: -0.04 + 0.03 * Math.sin(a * 3) })));
    }, cam);
    petals(F, t, { n: 34, seed: 40, fall: -190, drift: 110, size: 1.5 });
    return { bars: 0.11 * (1 - smooth(0.25, 0.9, a)), bloom: 0.55, knee: 0.93, flash: a < 0.04 ? 0.5 : t >= 9.62 && t < 9.7 ? (t < 9.66 ? 0.8 : 0.4) : 0, flashC: [1, 0.9, 0.6] };
  }],
  // and from across the court: its light runs down the floor at them
  [10.6, (F, t) => {
    const a = t - 9.35, b = t - 10.6, d = twos(t), push = smooth(10.75, 11.4, t);
    const cam = { x: 640 - 14 * push, y: 360 + 14 * push, zoom: mix(1.14, 1, outCubic(b / 0.45)) + 0.11 * push };
    const sun = [500, 195], blown = smooth(10.66, 11.2, t), breath = Math.sin(a * 5);
    dusk(F, t, 1, cam, 545, [...sun, 1]);
    M.sunrise(F, { t, x: sun[0], y: sun[1], radius: 370 + 40 * push, corona: 1, horizon: 552, cam });
    F.cels((P) => courtyard(P, { t, horizon: 545, lit: 1, open: 1 }), cam);
    F.cels((P) => {
      // the light coming down the floor, and every shadow laid away from it
      const edge = 556 + 300 * outCubic(ramp(0, 0.6, b));
      P.fill([[-500, 556, 1], [1800, 556, 1], [1800, edge, 1], [-500, edge, 1]], { col: [1.0, 0.62, 0.12], add: 0.75, a1: 0.55, soft: 26, wob: 0, step: 999 });
      if (b < 0.7) P.line([[-200, edge + 12], [640, edge - 8], [1500, edge + 10]], [0, 16, 0], [2.2, 1.7, 0.7], { a1: 1 - ramp(0.45, 0.7, b), soft: 4 });
      for (const [x, y, w] of [[355, 712, 130], [790, 590, 62], [1085 - 62 * blown, 610, 66 - 22 * blown], [905, 668, 46], [1045, 706, 54]]) {
        const dx = x - 420, dy = Math.max(46, y - 320), L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        P.fill([[x - w, y, 1], [x + w, y, 1], [x + ux * 210 + w * 1.9, y + uy * 210, 1], [x + ux * 210 - w * 1.9, y + uy * 210, 1]], { col: "#1c1002", a1: 0.66, soft: 7, wob: 0 });
      }
    }, cam);
    F.cels((P) => {
      // stones torn off the floor and thrown out from her
      for (let i = 0; i < 30; i++) {
        const th = -3.3 + 3.45 * hash(i), u = (hash(i + 5) + a * (0.4 + 0.5 * hash(i + 9))) % 1, r = 210 + 800 * u, X = 380 + Math.cos(th) * r * 1.2, Y = 520 + Math.sin(th) * r * 0.75, q = (4 + 30 * hash(i + 3) ** 2.4) * (1 - u * 0.45);
        if (q < 2) continue;
        P.line([[X - Math.cos(th) * q * 5, Y - Math.sin(th) * q * 3.6], [X, Y]], [0, q * 0.45], [2, 1.5, 0.6], { a1: 0.6, step: 999 });
        chip(P, X, Y, q, i + 3, i + a * 6 * (hash(i + 7) - 0.5));
      }
      shafts(P, t, smooth(10.6, 11.2, t), fissures(372, 716, 0.75 * smooth(10.55, 11.3, t)));
      greatBalance(P, { x: 790, y: 404, s: 0.56, tilt: 0.3 - 0.1 * smooth(10.6, 11.35, t) + 0.02 * Math.sin(t * 30) * ramp(10.6, 11.35, t), ground: 590, t: d, rim: "#ffd86a", shelled: true });
      // the Claimant gives ground: its cloak streams away and it is less tall than it was
      P.with(act(t, { x: 1040, foot: 610, top: 330, keys: [[0, -0.05, 0, 0], [10.72, 0.13, 0.05, 0.03], [11.15, 0.07, 0.03, 0.02]], snap: 4 }), () => claimant(P, { t: d, at: [1085 - 62 * blown, 612 - 6 * blown, mix(350, 212, blown)], rim: "#ffd86a", bow: 0.55 * blown, blow: blown, glow: 1.2 - 0.7 * blown, arm: to(d, -0.1, [10.7, 0.8, 0.25]), armR: to(d, 0, [10.85, 0.6, 0.25]), nod: to(d, -0.1, [10.75, 0.35, 0.2]), strip: 0.45 * ramp(10.8, 11.4, t) }));
      for (const [x, y, h, i, t0] of [[905, 668, 165, 1, 10.7], [1045, 708, 196, 7, 10.88]]) {
        const fall = inCubic(ramp(t0, t0 + 0.34, d)), land = d - t0 - 0.34, hop = land > 0 ? 0.12 * Math.exp(-land * 9) * Math.abs(Math.sin(land * 20)) : 0;
        P.fill([[x - h * 0.4, y], [x + h * 0.25, y - h * 0.06], [x + h * (0.5 + 0.5 * fall), y], [x + h * 0.2, y + h * 0.07]], { col: "#120a02", a1: 0.6, soft: 8 });
        topple(x + h * 0.22, y, 1.45 * fall - hop, () => armour(P, { at: [x + 30, y, h], kneel: 0.55 * (1 - fall), face: -1, seed: i, rim: "#ffd86a", apart: 0.25 * fall }), P);
        if (land > 0 && land < 0.5) for (const s of [-1, 1]) P.fill([[x + h * 0.5, y], [x + h * (0.5 + s * 0.4), y - h * 0.16 * (1 - land)], [x + h * (0.5 + s * 0.75), y - 4], [x + h * (0.5 + s * 0.4), y + 9]], { col: "#f0d490", a1: 0.8 * (1 - land * 2), soft: 6 });
      }
      // she floats a hand's breadth off the floor, arms still opening
      const up = to(d, 8, [10.68, 0, 0.16], [10.98, 10, 0.3]) + 2 * Math.sin(a * 5);
      contact(P, 355, 720, 530, 1 - up / 90);
      P.with((x, y) => [355 + (x - 355) * (1 + (y - 480) * 0.0005 - 0.008 * breath), 718 - up + (y - 718) * (1 + 0.016 * breath)], () => P.with(act(t, { x: 355, foot: 718 - up, top: 190 - up, keys: [[0, 0, 0, 0], [10.72, 0.05, 0.09, 0], [11.04, -0.075, -0.03, -0.025]], wind: 0.4, snap: 4 }), () => M.marel(P, { t: d * 2.2, expr: "power", ...to(d, POSE.free, [10.66, POSE.rest, 0.22], [10.98, POSE.high, 0.3]), at: [355, 718, 530], rim: "#ffe08a", back: 0.5, wind: 2.6 + 1.2 * Math.sin(a * 6.5), tilt: 0.06 * Math.sin(a * 4), release: 0.78 + 0.22 * smooth(10.6, 11.3, t) + 0.06 * Math.sin(a * 7), pitch: 0.13 * smooth(10.8, 11.3, d), tq: 0.5 * smooth(10.8, 11.3, d), roll: 0.03 * Math.sin(a * 3) })));
    }, cam);
    petals(F, t, { n: 60, seed: 2, burst: [380, 500, a * 0.8], size: 1.1, fall: 20 });
    petals(F, t, { n: 24, seed: 40, fall: -130, drift: 90 });
    return { bloom: 0.62, knee: 0.93 };
  }],
  // the strike: the staff at the top of its swing, one drawing of it falling, and the floor taking it
  [11.4, (F, t) => {
    const d = twos(t, 24), c = t - 11.75, smear = d >= 11.66 && d < 11.74, down = d >= 11.74;
    const cam = { x: down ? 480 : 565, y: down ? 430 : 300, zoom: down ? 1.04 - 0.04 * outCubic(c / 0.12) : mix(0.9, 0.93, ramp(11.4, 11.66, t)), roll: -0.05 };
    const feet = 704 - (down ? 0 : smear ? 12 : 16 + 10 * outCubic(ramp(11.4, 11.66, t))), tremble = d < 11.66 ? 3 * Math.sin(t * 75) : 0;
    const pose = down ? POSE.hit : smear ? POSE.drop : POSE.high, BX = 341, BY = 673; // where the butt lands
    dusk(F, t, 1, cam, 560);
    M.sunrise(F, { t, x: 560, y: 360, radius: down ? 400 : 330, corona: down ? 1 : 0.6, horizon: 570, cam });
    F.cels((P) => courtyard(P, { t, horizon: 560, lit: 1, open: 1 }), cam);
    F.cels((P) => {
      claimant(P, { t: d, at: [1045, 610, 240], rim: "#ffd86a", blow: down ? 1 : 0.6, bow: 0.3, arm: down ? 1 : 0.5, armR: down ? 0.9 : 0.3, nod: 0.25, strip: 0.5 });
      greatBalance(P, { x: 935, y: 456, s: 0.55, tilt: down ? 0.34 - 0.2 * ramp(0, 0.12, c) : 0.36 + 0.02 * Math.sin(t * 46), ground: 610, t: d, rim: "#ffe08a", shelled: true });
      if (down) { shafts(P, t, 0.5 + 0.6 * ramp(0, 0.12, c), fissures(BX, BY, 0.5 + 1.6 * c * 4)); ringOut(P, BX, BY, c, 0.3, 40, 430, 34, 0.24); dustRing(P, BX, BY, c * 1.4, false); }
      if (down) {
        ringOut(P, BX, BY, c, 0.14, 20, 220, 30, 0.3);
        P.fill([[BX - 54, BY, 1], [BX - 12, BY - 90], [BX, BY - 340 * outCubic(c / 0.07), 1], [BX + 12, BY - 90], [BX + 54, BY, 1], [BX, BY + 16]], { col: [2.2, 1.7, 0.7], add: 0.8, a1: 1 - ramp(0.05, 0.14, c), soft: 5, wob: 0 });
        burst(P, c, BX, BY - 20, 26, 520, "#fff0b8", 61);
        for (let i = 0; i < 16; i++) chip(P, BX + (hash(i + 2) - 0.5) * (260 + 900 * c * 4), BY - (20 + 190 * hash(i + 4)) * outCubic(c / 0.16), 4 + 15 * hash(i) ** 2, i + 7, i + t * 9);
        P.fill(Array.from({ length: 18 }, (_, i) => [BX + 60 * Math.cos(i * 0.349), BY + 6 + 16 * Math.sin(i * 0.349)]), { col: "#3a1c04", a1: 0.72, soft: 9, wob: 0 });
      }
      contact(P, 540, 706, 640, 1 - (704 - feet) / 90);
      P.with((x, y) => [x + tremble, y], () => P.with(act(t, { x: 540, foot: feet, top: feet - 640, keys: [[0, -0.05, -0.02, -0.02], [11.45, -0.075, -0.035, -0.03], [11.74, 0.07, 0.1, 0.02], [11.83, 0.04, 0.07, 0.01]], wind: 0.3, snap: 6, coil: 0 }), () => M.marel(P, { t: d * 2.2, expr: "power", ...pose, smear: 0, orb: !smear && !down, at: [540, feet, 640], rim: "#ffe08a", back: 0.45, wind: down ? 3.6 : 2.4, release: down ? 0.9 : smear ? 0.7 : 0.45, pitch: down ? 0.14 : smear ? 0.04 : -0.14, mouth: down || smear ? 0.9 : 0, open: 1.12, brow: -1.3 })));
      // the fall of the staff, drawn as streaks above the fist and beside the butt
      if (smear) for (const [x, y0, y1, w] of [[288, 40, 330, 9], [330, 10, 250, 13], [372, 70, 300, 7], [318, 420, 560, 8], [356, 440, 580, 6]]) P.line([[x, y0], [x + 3, y1]], [0, w], [2.2, 1.7, 0.7], { a1: 0.9, wob: 0 });
    }, cam);
    if (smear || (down && c < 0.08)) F.sky("SPEED", { t, a: "#fff2c0", aa: 0.55, b: [350, 560, 0.5, 0], blend: "over" });
    petals(F, t, { n: 26, seed: 6, fall: down ? -420 : 40, drift: 40 });
    return { bloom: 0.55, knee: 0.96 };
  }],
  // the balance, close: it swings through, rocks back and lies level; the floor splits from its plinth
  [11.875, (F, t) => {
    const a = t - SLAM, hit = a >= 0, f = Math.round(t * 24), b = t - 12.0, broke = t - 12.03, neg = f === 289;
    // the swing frame by frame: down, through, past level, back, level
    const KEY = { 285: 0.05, 286: -0.08, 287: 0.042, 288: -0.014 };
    const tilt = KEY[f] ?? (f < 285 ? 0.4 : 0);
    const swing = f >= 285 && f <= 287 ? [KEY[f - 1] ?? 0.42, KEY[f]] : null;
    const punch = hit ? 0.075 * Math.exp(-a * 5) : 0, cam = { x: 640, y: 360, zoom: 1.02 + punch + (hit ? 0.025 * ramp(SLAM, 12.7, t) : 0.15), roll: 0 };
    const S = 1.65, PY = 178, GY = 572, H = 470, pan = (side, th) => [640 + side * 150 * S * Math.cos(th), PY + side * 150 * S * Math.sin(th) + 108 * S];
    // the pans carry on up after the beam has stopped, and drop back onto slack cords
    const hop = (p) => (p > 0 ? 44 * Math.exp(-p * 4.5) * Math.abs(Math.sin(p * 14)) : 0);
    dusk(F, t, 1, cam, H);
    M.sunrise(F, { t, x: 640, y: 330, radius: hit ? 390 + 60 * outCubic(a * 4) : 340, corona: hit ? 1 : 0.5, cam });
    F.cels((P) => courtyard(P, { t, horizon: H, lit: 1, open: 1, low: 1 }), cam);
    F.cels((P) => {
      if (b >= 0) cracks(P, { x: 640, y: GY + 46, g: outCubic((b + 0.04) / 0.4), a: b });
      dustRing(P, 640, GY + 40, b, false);
      ringOut(P, 640, GY + 30, a, 0.55, 120, 900, 34, 0.22);
      // the shade across the court takes it full in the chest and loses its cloak to it
      const d = twos(t);
      P.with(act(t, { x: 1092, foot: 610, top: 300, keys: [[0, 0.02, 0, 0], [SLAM, 0.17, 0.06, 0.05], [12.35, 0.1, 0.1, 0.04]], snap: 5 }), () => claimant(P, { t: d * 2, at: [1092 + 40 * outCubic(ramp(SLAM, 12.5, d)), 610, 310], rim: "#ffe08a", blow: hit ? 1 : 0.4, bow: hit ? 0.45 : 0.2, arm: hit ? 1.1 : 0.5, armR: hit ? 1 : 0.4, nod: hit ? 0.45 : 0.1, glow: hit ? 0.5 : 1, strip: 0.4 + 0.6 * ramp(SLAM, 12.45, t) }));
    }, cam);
    F.cels((P) => {
      // smears: the shape of each pan dragged along the way it has just come
      if (swing) for (const side of [-1, 1]) {
        const [x, y] = pan(side, swing[1]), was = (pan(side, swing[0])[1] - y) * 2;
        P.fill([[x - 122, y + 4, 1], [x - 80, y + was * 0.7], [x - 20, y + was], [x + 24, y + was * 0.92], [x + 90, y + was * 0.6], [x + 122, y + 4, 1], [x + 60, y + 52], [x - 60, y + 52]], { col: "#a8480c", col2: "#4a1c04", grad: [x, y + was, x, y + 30], a1: 0.78, soft: 5, wob: 0 });
        for (const dx of [-86, -30, 40, 94]) P.line([[x + dx, y + was * 1.15], [x + dx, y + was * 0.2]], [0, 7, 1], [1.8, 1.4, 0.6], { a1: 0.8 });
      }
      greatBalance(P, { x: 640, y: PY, s: S, tilt, ground: GY, t: hit ? twos(t) : t * 11, rim: "#ffe08a", glow: hit ? 0.2 + 0.35 * Math.exp(-a * 4) : 0, shelled: broke < 0, broke, neg, lift: [hop(t - 12.02), hop(t - 12.08)] });
      dustRing(P, 640, GY + 40, b, true);
      if (hit) {
        // the flags it lifts off the floor, thrown up and out and coming to hang there
        for (let i = 0; i < 34; i++) {
          const side = hash(i + 2) < 0.5 ? -1 : 1, u = outCubic(a / (0.35 + 0.4 * hash(i + 6))), x = 640 + side * (90 + 560 * hash(i + 8)) * (0.4 + 0.6 * u), y = GY + 40 + 60 * hash(i + 3) - (60 + 380 * hash(i + 4)) * u + 120 * Math.max(0, a - 0.45);
          chip(P, x, y, 5 + 24 * hash(i) ** 2.2, i + 7, i + a * 8 * (hash(i + 1) - 0.5));
        }
        ringOut(P, 640, PY + 60, a - 0.04, 0.4, 160, 960, 30);
        burst(P, a, 888, 390, 34, 500, "#3a1048", 9);
        for (const side of [-1, 1]) {
          const x = 640 + side * 250;
          burst(P, a, x, 385, 12, 280, "#fff0b8", x);
          if (a < 0.2) {
            const g = 60 + 180 * outCubic(a * 5), w = 17 * (1 - a * 4);
            P.line([[x + side * 0.5 * g, PY - 0.7 * g], [x + side * 0.75 * g, PY], [x + side * 0.5 * g, PY + 0.7 * g]], [0, w, 0], [2.6, 2.2, 1.2], { wob: 0 });
            P.line([[x - 120, 392 + 0.2 * g], [x, 384 + 0.35 * g], [x + 120, 392 + 0.2 * g]], [0, w, 0], [2.4, 1.9, 0.9], { wob: 0 });
          }
        }
      }
    }, cam);
    if (hit && !neg) F.sky("SPEED", { t, a: "#fff2c0", aa: 0.7 * (1 - ramp(0.1, 0.5, a)), b: [640, PY, 0.5, 0], blend: "over" });
    petals(F, t, { n: 30, seed: 6, ...(hit ? { burst: [640, 250, a + 0.25], size: 1.5 } : { fall: -30, drift: 30 }) });
    return { bloom: neg ? 0.2 : 0.5, knee: 0.97, neg: neg ? 1 : 0, flash: a >= 0 && a < 0.04 ? 0.5 : 0, flashC: [1, 0.95, 0.74], zoomBlur: a >= 0.125 ? 0.04 * Math.exp(-(a - 0.125) * 10) : 0, zoomAt: [0.5, 0.7] };
  }],
  // and the courtyard breaks under the weight of it
  [12.7, (F, t) => {
    const a = t - 12.7, g = 0.6 + 0.4 * outCubic(a / 0.5), d = twos(t), cam = { x: 650 - 16 * a, y: 420 - 10 * a, zoom: 1.2 - 0.07 * outCubic(a / 1.5), roll: 0.085 };
    const wave = Math.exp(-Math.max(0, a - 0.08) * 5) * ramp(0, 0.08, a), back = outCubic(ramp(BREAK, BREAK + 0.2, d));
    // her own shock: crushed down for two frames, thrown up and back, then she finds her feet
    const b = t - BREAK, [sx, sy, mx, my] = b < 0 ? [1, 1, 0, 0] : b < 0.083 ? [1.13, 0.85, 0, 0] : b < 0.167 ? [0.92, 1.1, -46, -26] : [1, 1 + 0.025 * Math.exp(-(b - 0.167) * 5), -46 * (1 - smooth(0.25, 1.1, b)), -12 * (1 - smooth(0.167, 0.42, b))];
    const shock = b < 0 ? 0 : Math.exp(-Math.max(0, b - 0.16) * 3.5);
    dusk(F, t, 0.95, cam, 420, [330, 300, 0.7]);
    M.sunrise(F, { t, x: 330, y: 300, radius: 330, corona: 0.8, cam });
    F.cels((P) => courtyard(P, { t, horizon: 420, lit: 1, open: 1 }), cam);
    F.cels((P) => cracks(P, { x: 620, y: 610, g, a }), cam);
    F.cels((P) => {
      shafts(P, t, g * (1 - 0.6 * ramp(0.6, 1.5, a)), fissures(620, 610, g).filter((_, i) => i % 3 !== 1));
      // its army blown off its feet: thrown hard along a falling arc, spinning, a smear behind it for the first drawings.
      // [take-off x, floor, height, vx, vy, spin, seed, limbs]
      const u = Math.max(0, t - BREAK), G = 1900, UP = 900; // what is thrown out of the picture stays out: it falls slower
      const dust = (x, y, s, r) => {
        const fade = 1 - ramp(0.08, 0.6, s);
        if (s >= 0 && fade > 0) for (const [dx, q] of [[-0.9, 0.7], [0, 1], [0.95, 0.75]]) P.fill(Array.from({ length: 14 }, (_, i) => [x + dx * r * (1 + s) + r * q * (1 + s) * Math.cos(i * 0.449), y + r * q * 0.34 * Math.sin(i * 0.449)]), { col: "#f0d29a", a1: 0.6 * fade, soft: r * 0.3, wob: 0 });
      };
      const streak = (pos, s, w) => {
        const fade = 1 - ramp(0.27, 0.4, s);
        if (s < 0.04 || fade <= 0) return;
        const [x1, y1] = pos(s), [x0, y0] = pos(Math.max(0, s - 0.14)), L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
        P.fill([[x0, y0, 1], [x1 + nx * w * 1.3, y1 + ny * w * 1.3, 1], [x1 - nx * w * 1.3, y1 - ny * w * 1.3, 1]], { col: "#4a2008", a1: 0.72 * fade, soft: 3, wob: 0 });
        for (const o of [-1.25, 1.2]) P.line([[x0 + nx * w * o, y0 + ny * w * o], [x1 + nx * w * o, y1 + ny * w * o]], [0, w * 0.34], "#3a1604", { a1: 0.85 * fade, wob: 0 });
      };
      for (const [x0, floor, h, vx, vy, spin, i, flail] of [[650, 600, 250, 120, -1400, -8, 3, [[-190, -430], [-130, -40], [120, -470], [70, 40]]], [770, 540, 160, 600, -1250, 11, 8, [[-60, -200], [30, -150], [60, -230], [110, -170]]], [600, 610, 150, 80, -350, 13.4, 5, [[-170, -230], [-90, 30], [170, -380], [120, -90]]]]) {
        const lands = vy > -500, T = lands ? 0.58 : 9, pos = (s) => [x0 + vx * Math.min(s, T), floor - h * 0.5 + vy * Math.min(s, T) + ((lands ? G : UP) / 2) * Math.min(s, T) ** 2];
        const [x, my] = pos(u), th = spin * Math.min(u, T), c = Math.cos(th), n = Math.sin(th), Vy = vy + (lands ? G : UP) * u, V = Math.hypot(vx, Vy), ux = vx / V, uy = Vy / V, long = 0.3 * (1 - ramp(0.17, 0.33, u)) * ramp(0, 0.06, u);
        dust(x0, floor, u, h * 0.3);
        if (lands) dust(x, my + h * 0.14, u - T, h * 0.34);
        streak(pos, u, h * 0.2);
        P.with((X, Y) => { const dx = (X - x) * c - (Y - my) * n, dy = (X - x) * n + (Y - my) * c, a = (dx * ux + dy * uy) * long; return [x + dx + ux * a, my + dy + uy * a]; }, () => armour(P, { at: [x, my + h * 0.5, h], face: x0 < 700 ? -1 : 1, seed: i, rim: "#ffe08a", flail }));
      }
      // and one suit flies to plates: few, large, gone over the top or down on the floor
      dust(860, 610, u, 62);
      for (const [kind, vx, vy, k] of [[0, -60, -1500, 0], [1, 300, -1250, 1], [2, 800, -900, 2], [4, 520, -300, 3]]) {
        const pos = (s) => { const q = Math.min(s, vy > -500 ? 0.55 : 9); return [790 + vx * q, 470 + vy * q + ((vy > -500 ? G : UP) / 2) * q * q]; }, [x, y] = pos(u);
        streak(pos, u, 26);
        piece(P, kind, x, y, 260, Math.min(u, 0.55) * (9 + 3 * k) + k * 1.3, "#ffe08a");
      }
      // the Claimant skids back, both arms flung up, its mask cracking and its cloak going to rags
      for (let i = 0; i < 5; i++) { const x = 720 + 80 * i + 80 * back, r = (26 + 26 * hash(i)) * back * (1 - ramp(13.3, 14.0, t)); if (r > 2) P.fill(Array.from({ length: 14 }, (_, j) => [x + r * 1.7 * Math.cos(j * 0.449), 664 + r * 0.45 * Math.sin(j * 0.449)]), { col: "#d9b878", a1: 0.65, soft: r * 0.5, wob: 0 }); }
      P.with(act(t, { x: 910, foot: 660, top: 180, keys: [[0, 0, 0, 0], [12.74, 0.09, 0.02, 0.03], [13.15, 0.05, 0.05, 0.02], [13.7, 0.02, 0.08, 0]], snap: 4 }), () => claimant(P, { t: d * (1 + 2 * wave), at: [830 + 80 * back, 660, 500], blow: 0.45 + 0.2 * wave, rim: "#ffe08a", bow: 0.16 * back + 0.24 * smooth(13.2, 13.9, d), split: smooth(12.75, 13.15, d), arm: to(d, 0.2, [12.72, 1.15, 0.2], [13.35, 0.6, 0.6]), armR: to(d, 0.1, [12.8, 0.9, 0.22], [13.45, -0.05, 0.6]), nod: to(d, 0.1, [12.72, 0.4, 0.18], [13.3, -0.15, 0.6]), strip: ramp(12.6, 13.3, t) * (1 - 0.2 * ramp(13.6, 14.2, t)), glow: 1 - smooth(13.3, 13.9, d) }));
      contact(P, 384 + mx, 706, 500, 1 - Math.max(0, -my) / 90);
      P.with((x, y) => [384 + mx + (x - 384) * sx, 704 + my + (y - 704) * sy], () => P.with(act(t, { x: 384, foot: 704, top: 204, keys: [[0, 0.03, 0.07, 0], [12.86, -0.08, -0.03, -0.03], [13.35, 0.03, 0.035, 0.02], [13.8, 0, 0.01, 0]], wind: 0.4, snap: 3 }), () => M.marel(P, { t: d, expr: "power", ...to(d, POSE.hit, [12.78, POSE.free, 0.22], [13.25, POSE.rest, 0.45], [13.75, POSE.stand, 0.45]), at: [384, 704, 500], rim: "#ffe08a", back: 0.55, wind: 2.6 + 7 * shock, tilt: -0.12 * shock, release: (b < 0 ? 0.55 : b < 0.083 ? 0.25 : 1 + 0.5 * shock) - 0.55 * smooth(13.2, 14.0, d), roll: -0.09 * shock, pitch: b >= 0 && b < 0.083 ? 0.22 : -0.14 * shock, open: b >= 0 && b < 0.083 ? 0.05 : 1.04 + 0.16 * shock, mouth: b >= 0.083 ? 0.45 * shock : 0, tq: 0.55 * shock })));
    }, cam);
    petals(F, t, { n: 44, seed: 13, burst: [430, 500, a + 0.2], fall: 40, size: 1.2 });
    return { bloom: 0.6, knee: 0.95, flash: t >= BREAK && t < BREAK + 0.04 ? 0.22 : 0, flashC: [1, 0.9, 0.6] };
  }],
  // quiet. Two weights leave their two pans, meet over the post and are one
  [14.2, (F, t) => {
    const u = ramp(14.2, 15.0, t), cam = { x: 640, y: 366 + 6 * u, zoom: 1.02 + 0.045 * u };
    dusk(F, t * 0.4, 0.85, { zoom: 1.3, y: 320 }, 560);
    M.sunrise(F, { t: t * 0.4, x: 640, y: 450, radius: 230, rays: 0.55 });
    F.cels((P) => courtyard(P, { t, horizon: 560, lit: 0.8, open: 1, low: 1 }), { x: 640, y: 420, zoom: 1.15 });
    F.cels((P) => {
      greatBalance(P, { x: 640, y: 196, s: 1.72, tilt: 0, ground: 650, t: 0, rim: "#ffe08a", empty: true });
      // where the two weights hang (the pans sit a hair off true)
      const x0 = 640 - 258 - 4.3, x1 = 640 + 258 + 4.3, wy = 196 + 96 * 1.72, r = 24 * 1.72, fit = t - 14.64, MY = 268, home = ramp(14.82, 14.95, t);
      const at = (x, u) => [mix(x, 640, u * u * (3 - 2 * u)), mix(wy, MY, u) - 150 * Math.sin(u * 3.1416)];
      if (fit < 0) {
        const go = ramp(14.28, 14.64, t), dip = Math.sin(3.1416 * ramp(14.22, 14.36, t));
        for (const x of [x0, x1]) {
          const q = Array.from({ length: 10 }, (_, i) => at(x, clamp(go - 0.34 * (1 - i / 9))));
          if (go > 0.03) { P.line(q, q.map((_, i) => r * 1.9 * (i / 9)), "#8a3d06", { a1: 0.85, wob: 0 }); P.line(q, q.map((_, i) => r * 1.35 * (i / 9)), [1.5, 0.9, 0.2], { wob: 0 }); P.line(q, q.map((_, i) => r * 0.5 * (i / 9)), [2.4, 2.0, 1.0], { wob: 0 }); }
          const [X, Y] = at(x, go);
          weight(P, X, Y + 7 * dip, r, { glow: 0.2 + 0.6 * go });
        }
      } else {
        const k = Math.exp(-fit * 4), R = r * (1 + 0.85 * outBack(ramp(0, 0.16, fit))), Y = MY - 10 * ramp(0, 0.24, fit);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283 + t * 0.7, L = R * (i % 2 ? 3.0 : 4.4) * (0.55 + 0.45 * outCubic(fit / 0.2)); P.fill([[640 + Math.cos(a - 0.07) * R, Y + Math.sin(a - 0.07) * R, 1], [640 + Math.cos(a) * L, Y + Math.sin(a) * L, 1], [640 + Math.cos(a + 0.07) * R, Y + Math.sin(a + 0.07) * R, 1]], { col: [2.0, 1.4, 0.4], add: 0.7, soft: 3, wob: 0 }); }
        P.fill(Array.from({ length: 16 }, (_, i) => [640 + Math.cos(i / 2.55) * R * 2.3, Y + Math.sin(i / 2.55) * R * 2.3]), { col: [1.4, 0.9, 0.22], add: 1, soft: R * 1.6, a1: 0.45 + 0.45 * k, wob: 0 });
        ringOut(P, 640, Y, fit, 0.45, R, 760, 34);
        if (home <= 0) weight(P, 640, Y, R, { glow: 0.45 + 0.5 * k });
        else for (const x of [x0, x1]) {
          const at2 = (u) => [mix(640, x, u), mix(Y, wy, u * u) - 70 * Math.sin(u * 3.1416)], [X, y] = at2(home);
          if (home < 1) { const q = Array.from({ length: 8 }, (_, i) => at2(clamp(home - 0.4 * (1 - i / 7)))); P.line(q, q.map((_, i) => r * 1.3 * (i / 7)), "#8a3d06", { a1: 0.8, wob: 0 }); P.line(q, q.map((_, i) => r * 0.85 * (i / 7)), [2.2, 1.6, 0.6], { wob: 0 }); }
          weight(P, X, y, r, { glow: 0.3 });
          if (t >= 14.95) burst(P, t - 14.95, X, wy + r, 8, 130, "#fff0b8", x);
        }
        burst(P, fit, 640, Y, 26, 420, "#fff0b8", 77);
      }
    }, cam);
    petals(F, t * 0.55, { n: 18, seed: 27, size: 1.5, drift: 30 });
    return { bloom: 0.55, knee: 0.97, flash: t >= 14.64 && t < 14.68 ? 0.3 : 0, flashC: [1, 0.93, 0.66] };
  }],
  // she stands by the level balance among the petals, and shuts her eyes on a small smile
  [15.0, (F, t) => {
    const u = ramp(15.0, 15.6, t), d = twos(t), cam = { x: 640 - 24 * u, y: 392 - 8 * u, zoom: 1.04 + 0.07 * u, roll: 0.03 };
    dusk(F, t * 0.4, 0.9, cam, 520);
    M.sunrise(F, { t: t * 0.4, x: 800, y: 430, radius: 300, rays: 0.6, cam });
    F.cels((P) => courtyard(P, { t, horizon: 520, lit: 0.9, open: 1 }), { ...cam, x: cam.x + 40 });
    F.cels((P) => {
      greatBalance(P, { x: 940, y: 290, s: 1.05, tilt: 0, ground: 626, t: d, rim: "#ffe08a" });
      contact(P, 488, 696, 560);
      P.with(act(t, { x: 488, foot: 694, top: 134, keys: [[0, 0.015, 0, 0], [15.12, -0.015, -0.015, 0], [15.34, -0.045, 0.028, 0.02]], wind: 0.4, snap: 3 }), () => M.marel(P, { t: d, expr: "calm", ...to(d, POSE.rest, [15.08, POSE.heart, 0.36]), at: [488, 694, 560], rim: "#ffd86a", back: 0.2, tq: 0.85, yaw: 0.36, pitch: to(d, -0.08, [15.3, 0.06, 0.2]), roll: -0.07, look: [7, -5], open: d < 15.32 ? 0.8 : 0, wind: 2.2 }));
    }, cam);
    petals(F, t * 0.7, { n: 30, seed: 33, size: 1.6, drift: 90 });
    const w = ramp(15.53, 15.6, t);
    return { bloom: 0.55, knee: 0.97, flash: w * 0.55, flashC: [1, 0.95, 0.8] };
  }],
  // daylight. She stands on the pup's spot, becomes light, the light draws in to the pup's shape, and there is the pup
  [15.6, (F, t) => {
    const k = 1 - smooth(15.92, 16.32, t), back = smooth(16.05, 16.62, t), cam = { x: mix(PUP[0], 640, back), y: mix(440, 360, back), zoom: mix(1.62, 1, back) };
    F.sky("HIDE", { t, tex: last(F, t), k: t < 16.38 ? 1 : 0, aa: 0, ...cam });
    if (t < 16.66) F.cels((P) => {
      const white = smooth(15.78, 15.9, t);
      if (white < 1) {
        P.fill(Array.from({ length: 20 }, (_, i) => [PUP[0] + 14 + 128 * Math.cos(i * 0.314), PUP[1] + 2 + 24 * Math.sin(i * 0.314)]), { col: "#4a2a78", a1: 0.55 * (1 - white), soft: 14, wob: 0 });
        P.with(act(t, { x: PUP[0], foot: PUP[1], top: PUP[1] - 405, keys: [[0, -0.03, 0, 0], [15.66, 0.01, 0.07, 0]], wind: 0.4, snap: 4 }), () => M.marel(P, { t: twos(t), expr: "calm", ...POSE.heart, at: [PUP[0], PUP[1], 405], rim: "#f0b4ff", open: 0, wind: 1.6 }));
      }
      light(P, PUP[0], PUP[1], { t, k, a: white * (1 - smooth(16.37, 16.5, t)) });
      burst(P, t - 16.36, PUP[0], PUP[1] - 58, 30, 280, "#ffe9b0", 23);
      spiral(white < 1 ? clearOf(P, PUP[0], PUP[1] - 300, 76, 70) : P, t, PUP[0], PUP[1] + 10, (1 - smooth(16.0, 16.5, t)) * 0.95, 30, 170);
    }, cam);
    F.cels((P) => M.petals(t < 15.9 ? clearOf(P, 640, (PUP[1] - 300 - cam.y) * cam.zoom + 360, 124, 114) : P, { t, n: t < 16.45 ? 34 : 0, seed: 50, burst: [PUP[0], PUP[1] - 130, t - 15.6 + 0.15], size: 1 - ramp(16.0, 16.45, t), fall: 90 }));
    const c = 1 - smooth(15.9, 16.55, t);
    return { flash: 0.55 * (1 - ramp(15.6, 15.7, t)), flashC: [1, 0.95, 0.8], bloom: 0.3 * c, vig: 0, grain: 0.03 * c, fringe: 0.008 * c, sat: 1, knee: 1.05 };
  }],
  // the live world, untouched
  [HOME, (F, t) => {
    F.sky("PLATE", { t, tex: last(F, t), aa: 0 });
    return { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.4 ? [0, 0] : shake(clamp(t, 0, dur), HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
