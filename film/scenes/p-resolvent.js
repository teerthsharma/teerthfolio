// The Resolvent: Marel the Assayer and the Claimant in a ruined courtyard at dusk. The Claimant says its two weights differ and its
// empty army kneels. She lets go of what she hid, a sunrise larger than the sky stands up behind her, and the balance slams level.
import { armour, armourBack, piece } from "../cast/marel-armour.js";
import { claimant } from "../cast/marel-claimant.js";
import { courtyard, greatBalance, cracks, chip, dustRing, fissures, DUSK } from "../cast/marel-court.js";
import { lifted, palm } from "../cast/marel-hand.js";
import { light } from "../cast/marel-light.js";
import * as M from "../cast/marel.js";
import { glsl } from "../gl.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 17.5;
export const fps = 24;
const PUP = [636, 612]; // where the pup's belly meets the ground in the plates
const HOME = 16.7;
// the closing plates counted back from the end, so that the last frame is the opening drawing: the pup facing us, eyes open
const last = (F, t) => F.plate((((t - (dur - 1 / 8)) % 3) + 3) % 3);
const OPEN = 8.92, SLAM = 11.92, BREAK = 12.75; // the three hits
const HITS = [[2.14, 8], [4.62, 7], [4.95, 9], [5.28, 12], [OPEN, 16, 0.2], [9.45, 12, 0.5], [SLAM, 40, 0.3], [BREAK, 30, 0.4], [13.15, 10]];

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
// a weight drawn as a contour in gold ink, to be lifted off one pan and laid on the other
function ghost(P, x, y, r, a) {
  if (a <= 0) return;
  const q = [[-0.9, 0.86], [-0.84, -0.56], [-0.32, -0.64], [-0.34, -1.4], [0.34, -1.4], [0.32, -0.64], [0.84, -0.56], [0.9, 0.86], [0.5, 1.04], [-0.5, 1.04], [-0.9, 0.86]].map(([u, v]) => [x + u * r, y + v * r, 1]);
  P.line(q, [13, 13], "#3a1c02", { a1: a });
  P.line(q, [7, 7], [2.3, 1.75, 0.45], { a1: a });
}
// the arc from pan to pan, as far as u
function path(P, x0, x1, y, u, a) {
  if (u <= 0.02 || a <= 0) return;
  const q = Array.from({ length: 15 }, (_, i) => { const v = (i / 14) * u; return [mix(x0, x1, v), y - 52 - 232 * Math.sin(v * 3.1416)]; });
  P.line(q, [2, 14, 12], "#3a1c02", { a1: a });
  P.line(q, [1, 8, 6], [2.3, 1.75, 0.45], { a1: a });
  const [bx, by] = q[13], [ex, ey] = q[14], L = Math.hypot(ex - bx, ey - by) || 1, ux = (ex - bx) / L, uy = (ey - by) / L;
  P.fill([[ex + ux * 26, ey + uy * 26, 1], [ex - uy * 15, ey + ux * 15, 1], [ex + uy * 15, ey - ux * 15, 1]], { col: [2.3, 1.75, 0.45], ink: "#3a1c02", inkW: 3, a1: a, inkA: a });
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
      if (shown) M.marel(P, { t: twos(t), expr: "calm", at: [PUP[0], PUP[1], 405], rim: "#ffd86a", wind: 2.4 * (1 - ramp(2.14, 2.7, t)) + 1 });
      // petals riding the rim of the opening
      if (R > 0 && R < 900) for (let i = 0; i < 26; i++) { const a = i * 0.2417 + t * 2.5; petal(P, C[0] + Math.cos(a) * R, C[1] + Math.sin(a) * R, 8 + 6 * hash(i), a + 1.8, i); }
      light(P, PUP[0], PUP[1], { t, k, a: smooth(1.02, 1.1, t) * (1 - smooth(2.13, 2.24, t)) });
      if (shown) burst(P, t - 2.12, PUP[0], PUP[1] - 190, 34, 420, "#fff0c0", 5);
      spiral(P, t, PUP[0], PUP[1] + 10, 1.25 - 0.5 * ramp(2.14, 2.6, t), shown ? 24 : 22, shown ? 180 : 250);
    }, cam);
    if (shown) petals(F, t, { n: 46, seed: 21, burst: [PUP[0], 400, t - 2.12], size: 1.3 });
    return { bloom: 0.7 - 0.3 * smooth(2.14, 2.3, t), knee: 0.98, flash: t >= 2.12 && t < 2.15 ? 0.7 : 0, flashC: [1, 0.94, 0.72], fade: smooth(2.66, 2.75, t) * 0.9 };
  }],
  // the Claimant, from below, with the balance that leans its way
  [2.75, (F, t) => {
    const u = ramp(2.75, 4.1, t), d = twos(t), cam = { x: 640 + 24 * u, y: mix(420, 340, outCubic(u)), zoom: 1.12, roll: -0.085 };
    dusk(F, t, 0, cam, 560);
    F.cels((P) => courtyard(P, { t, horizon: 560, cold: 1 }), cam);
    F.cels((P) => {
      greatBalance(P, { x: 370, y: 190, s: 1.25, tilt: 0.3 + 0.012 * Math.sin(t * 3), ground: 640, t: d, rim: "#c98aff", shelled: true });
      claimant(P, { t: d, at: [920 - 10 * u, 830, 800], rim: "#d9a0ff", glow: 1 + 0.5 * smooth(3.3, 3.6, t) });
      for (const [x, y, h, i] of [[90, 860, 420, 3], [250, 900, 360, 8], [1240, 880, 430, 6]]) armour(P, { at: [x, y, h], face: x < 640 ? 1 : -1, seed: i, rim: "#8a62b8" });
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
      claimant(P, { t: d, at: [CX, 430, 372], rim: "#d9a0ff", glow: 1.4 });
    }, cam);
    const down = (t0) => outCubic(ramp(t0 - 0.2, t0 + 0.08, d));
    // [x, ground, height]: two wings with an aisle between, every one leaning in to him
    const rank = (list, t0, rim) => F.cels((P) => list.forEach(([x, y, h], i) => {
      const k = down(t0 + i * 0.045), lean = clamp((CX - x) / 380, -1, 1);
      P.fill([[x - h * 0.34, y], [x, y - h * 0.05], [x + h * 0.4, y], [x, y + h * 0.05]], { col: "#07040c", a1: 0.75, soft: h * 0.04 });
      armourBack(P, { at: [x, y, h], kneel: k, lean, rim });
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
    F.cels((P) => { claimant(P, { t: d, at: [1010, 535, 250], rim: "#d9a0ff", blow: 0.12, arm: 0.6 * smooth(6.2, 6.9, d) }); for (const [x, h, i] of [[890, 110, 1], [950, 125, 4], [1110, 130, 2]]) armour(P, { at: [x, 548, h], kneel: 1, face: 1, seed: i }); }, bg);
    F.cels((P) => P.with((x, y) => [x, y - 5 * breath * clamp((720 - y) / 320, 0, 1)], () => M.marel(P, { t: d, expr: "calm", staff: false, rim: "#ffc457", tq: 0.95 - 0.2 * chin, yaw: 0.3, roll: 0.06 - 0.09 * chin, pitch: -0.02 + 0.13 * chin, wind: 1.9 + 1.4 * Math.sin(d * 4.2), open: d > 6.55 && d < 6.72 ? 0.05 : 0.8 - 0.1 * chin, look: [5 + 2 * chin, -3 * chin], brow: -0.35 * chin })), cam);
    petals(F, t, { n: 16, seed: 31, drift: 260, size: 1.8 });
    return { bloom: 0.45, knee: 0.92 };
  }],
  // the hand opens: the two weights lift out of it
  [7.4, (F, t) => {
    const u = ramp(7.4, 8.4, t), open = outCubic(ramp(7.45, 7.95, twos(t))), rise = outCubic(ramp(7.65, 8.3, t));
    const cam = { x: 690 + 40 * u, y: 420 - 34 * u, zoom: 1.08 + 0.14 * u, roll: -0.09 + 0.04 * u }, bg = { x: 800, y: 380, zoom: 1.9 };
    dusk(F, t, 0.3 + 0.45 * u, { zoom: 1.5 }, 560);
    F.cels((P) => courtyard(P, { t, horizon: 560, open: 1 }), bg);
    F.cels((P) => { palm(P, { open }); lifted(P, { t, rise }); }, cam);
    F.sky("SPEED", { t, a: "#ffe6a0", aa: 0.5 * rise, b: [760, mix(470, 340, rise), 0.5, 0], ...cam, blend: "over" });
    petals(F, t, { n: 18, seed: 8, fall: -150 - 200 * u, drift: 40, size: 2.2 });
    return { bloom: 0.4 + 0.2 * u, knee: 0.97 };
  }],
  // the eyes, shut. A held breath. They open gold
  [8.4, (F, t) => {
    const d = twos(t, 24), o = ramp(OPEN - 0.04, OPEN + 0.08, d), cam = { x: 620, y: 218 - 8 * o, roll: -0.05, zoom: t < OPEN ? mix(3.25, 3.45, ramp(8.4, OPEN, t)) : mix(3.95, 3.7, outCubic((t - OPEN) * 3)) };
    dusk(F, t, 0.3 + 0.7 * o, { zoom: 1.6 }, 560);
    if (o > 0) M.sunrise(F, { t, x: 640, y: 420, radius: 260, alpha: o });
    F.cels((P) => M.marel(P, { t: d, expr: o > 0 ? "power" : "calm", raise: 0, staff: false, rim: "#ffd05a", open: o > 0 ? 1.08 * outBack(o) : 0, glow: o, hot: o, brow: -0.9 * o, wind: 0.4 + 3 * o, tq: -0.75, low: 1, yaw: -0.2, roll: 0.13 - 0.03 * o }), cam);
    // she holds the two weights up before her and looks over them
    F.cels((P) => P.with((x, y) => [x + 70, y + 84 - 8 * o], () => { palm(P); lifted(P, { t: d, rise: 0.15 + 0.35 * o }); }), { roll: -0.03 });
    petals(F, t, { n: 8, seed: 15, size: 2.6, fall: 14 + 200 * o, drift: 20 + 300 * o });
    const a = t - OPEN;
    return { bars: 0.11, bloom: 0.4 + 0.3 * o, knee: 1, flash: a >= 0 && a < 0.08 ? 0.75 - 5 * a : 0, flashC: [1, 0.93, 0.66], sat: o > 0 ? 1.1 : 0.85, zoomBlur: a > 0.12 ? 0.08 * Math.exp(-(a - 0.12) * 8) : 0 };
  }],
  // she lets go, seen from low and close: the sunrise climbs behind the wall and outgrows the picture
  [9.35, (F, t) => {
    const a = t - 9.35, d = twos(t), go = smooth(0.0, 1.15, a), rise = smooth(9.37, 10.62, t), out = outCubic(ramp(0, 1.25, a));
    const cam = { x: 640, y: mix(440, 372, out), zoom: mix(1.2, 1.0, out), roll: -0.07 };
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
      const fy = 1052 - 46 * go + 7 * Math.sin(a * 5);
      P.with((x, y) => [430 + (x - 430) * (1 + (y - 520) * 0.00042), y], () => M.marel(P, { t: d * 2.2, expr: "power", at: [430, fy, 920], rim: "#ffe08a", back: 0.45, wind: 1.6 + 2.6 * go + 0.8 * Math.sin(a * 6), tilt: 0.06 * Math.sin(a * 4), release: 0.15 + 0.8 * go, pitch: -0.08 * go, roll: -0.04 + 0.03 * Math.sin(a * 3) }));
    }, cam);
    petals(F, t, { n: 34, seed: 40, fall: -190, drift: 110, size: 1.5 });
    return { bars: 0.11 * (1 - smooth(0.25, 0.9, a)), bloom: 0.55, knee: 0.93, flash: a < 0.04 ? 0.5 : 0, flashC: [1, 0.9, 0.6] };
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
      claimant(P, { t: d, at: [1085 - 62 * blown, 612 - 6 * blown, mix(350, 212, blown)], rim: "#ffd86a", bow: 0.55 * blown, blow: blown, glow: 1.2 - 0.7 * blown, arm: 0.7 * blown });
      for (const [x, y, h, i, t0] of [[905, 668, 165, 1, 10.7], [1045, 708, 196, 7, 10.88]]) {
        const fall = inCubic(ramp(t0, t0 + 0.34, d)), land = d - t0 - 0.34, hop = land > 0 ? 0.12 * Math.exp(-land * 9) * Math.abs(Math.sin(land * 20)) : 0;
        P.fill([[x - h * 0.4, y], [x + h * 0.25, y - h * 0.06], [x + h * (0.5 + 0.5 * fall), y], [x + h * 0.2, y + h * 0.07]], { col: "#120a02", a1: 0.6, soft: 8 });
        topple(x + h * 0.22, y, 1.45 * fall - hop, () => armour(P, { at: [x + 30, y, h], kneel: 0.55 * (1 - fall), face: -1, seed: i, rim: "#ffd86a", apart: 0.25 * fall }), P);
        if (land > 0 && land < 0.5) for (const s of [-1, 1]) P.fill([[x + h * 0.5, y], [x + h * (0.5 + s * 0.4), y - h * 0.16 * (1 - land)], [x + h * (0.5 + s * 0.75), y - 4], [x + h * (0.5 + s * 0.4), y + 9]], { col: "#f0d490", a1: 0.8 * (1 - land * 2), soft: 6 });
      }
      P.fill([[190, 706], [360, 686], [620, 712], [420, 738]], { col: "#100c04", a1: 0.7, soft: 12 });
      // she floats a hand's breadth off the floor, arms still opening
      const up = 14 * smooth(10.6, 11.3, t) + 6 * Math.sin(a * 5);
      P.with((x, y) => [355 + (x - 355) * (1 + (y - 480) * 0.0005 - 0.008 * breath), 718 - up + (y - 718) * (1 + 0.016 * breath)], () => M.marel(P, { t: d * 2.2, expr: "power", at: [355, 718, 530], rim: "#ffe08a", back: 0.5, wind: 2.6 + 1.2 * Math.sin(a * 6.5), tilt: 0.06 * Math.sin(a * 4), release: 0.78 + 0.22 * smooth(10.6, 11.3, t) + 0.06 * Math.sin(a * 7), pitch: 0.13 * smooth(10.8, 11.3, d), tq: 0.5 * smooth(10.8, 11.3, d), roll: 0.03 * Math.sin(a * 3) }));
    }, cam);
    petals(F, t, { n: 60, seed: 2, burst: [380, 500, a * 0.8], size: 1.1, fall: 20 });
    petals(F, t, { n: 24, seed: 40, fall: -130, drift: 90 });
    return { bloom: 0.62, knee: 0.93 };
  }],
  // the balance, close: it strains, swings through, rocks back and lies level; the floor splits from its plinth
  [11.4, (F, t) => {
    const a = t - SLAM, hit = a >= 0, f = Math.round(t * 24), b = t - 12.0, broke = t - 12.03, neg = f === 289;
    // the swing frame by frame: down, through, past level, back, level
    const KEY = { 285: 0.05, 286: -0.08, 287: 0.042, 288: -0.014 };
    const load = ramp(11.4, 11.84, t);
    const tilt = KEY[f] ?? (f < 285 ? 0.22 + 0.2 * smooth(11.4, 11.84, t) + 0.022 * Math.sin(t * 46) * load : 0);
    const swing = f >= 285 && f <= 287 ? [KEY[f - 1] ?? 0.42, KEY[f]] : null;
    const punch = hit ? 0.075 * Math.exp(-a * 5) : 0, cam = { x: 640 + (hit ? 0 : 26 * load), y: 360 - (hit ? 0 : 18 * load), zoom: 1.02 + punch + (hit ? 0.025 * ramp(SLAM, 12.7, t) : 0.15 * load * load), roll: hit ? 0 : -0.045 - 0.02 * load };
    const S = 1.65, PY = 178, GY = 572, H = 470, pan = (side, th) => [640 + side * 150 * S * Math.cos(th), PY + side * 150 * S * Math.sin(th) + 108 * S];
    // the pans carry on up after the beam has stopped, and drop back onto slack cords
    const hop = (p) => (p > 0 ? 44 * Math.exp(-p * 4.5) * Math.abs(Math.sin(p * 14)) : 0);
    dusk(F, t, 1, cam, H);
    M.sunrise(F, { t, x: 640, y: 330, radius: hit ? 390 + 60 * outCubic(a * 4) : 340, corona: hit ? 1 : 0.5, cam });
    F.cels((P) => courtyard(P, { t, horizon: H, lit: 1, open: 1, low: 1 }), cam);
    F.cels((P) => {
      if (b >= 0) cracks(P, { x: 640, y: GY + 46, g: outCubic((b + 0.04) / 0.4), a: b });
      dustRing(P, 640, GY + 40, b, false);
    }, cam);
    F.cels((P) => {
      // smears: the shape of each pan dragged along the way it has just come
      if (swing) for (const side of [-1, 1]) {
        const [x, y] = pan(side, swing[1]), was = (pan(side, swing[0])[1] - y) * 2;
        P.fill([[x - 122, y + 4, 1], [x - 80, y + was * 0.7], [x - 20, y + was], [x + 24, y + was * 0.92], [x + 90, y + was * 0.6], [x + 122, y + 4, 1], [x + 60, y + 52], [x - 60, y + 52]], { col: "#a8480c", col2: "#4a1c04", grad: [x, y + was, x, y + 30], a1: 0.78, soft: 5, wob: 0 });
        for (const dx of [-86, -30, 40, 94]) P.line([[x + dx, y + was * 1.15], [x + dx, y + was * 0.2]], [0, 7, 1], [1.8, 1.4, 0.6], { a1: 0.8 });
      }
      greatBalance(P, { x: 640, y: PY, s: S, tilt, ground: GY, t: hit ? twos(t) : t * (2 + 9 * load), rim: "#ffe08a", glow: hit ? 0.2 + 0.35 * Math.exp(-a * 4) : 0, shelled: broke < 0, broke, neg, lift: [hop(t - 12.02), hop(t - 12.08)] });
      dustRing(P, 640, GY + 40, b, true);
      // grit hopping on the plinth and the flags as the weight comes on
      if (!hit) for (let i = 0; i < 26; i++) { const x = 400 + 480 * hash(i + 2), y = GY + 6 + 56 * hash(i + 8) - (10 + 60 * hash(i + 4)) * load * Math.abs(Math.sin(t * 17 + i * 2)); chip(P, x, y, 3 + 9 * hash(i) ** 2, i + 7, i + t * 9 * (hash(i + 1) - 0.5)); }
      if (hit) {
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
      // the Claimant skids back, one arm thrown up, its mask cracking
      for (let i = 0; i < 5; i++) { const x = 800 + 60 * i + 90 * back, r = (18 + 22 * hash(i)) * back * (1 - ramp(13.3, 14.0, t)); if (r > 2) P.fill([[x - r * 1.6, 664], [x - r * 0.6, 664 - r], [x + r * 0.5, 660 - r * 0.6], [x + r * 1.5, 666]], { col: "#eccb7c", ink: "#4a3410", inkW: 2 }); }
      claimant(P, { t: d * (1 + 2 * wave), at: [940 + 90 * back, 660, 500], blow: 0.5 + 0.2 * wave, rim: "#ffe08a", bow: 0.45 * back + 0.55 * smooth(13.1, 13.9, d), split: smooth(12.75, 13.15, d), arm: outCubic(ramp(12.72, 12.95, d)), glow: 1 - smooth(13.3, 13.9, d) });
      // the army, taken off its feet: a helm, a breastplate, a shoulder, each on its own arc out of the break
      for (const [kind, x, y, h, spin, t0, x0] of [[0, 650, 170, 470, -1.5, 0, 700], [1, 850, 96, 350, 1.3, 0.04, 730], [2, 520, 80, 470, 2.2, 0.08, 690], [0, 1215, 140, 360, 1.6, 0.02, 1120]]) {
        const at = (s) => { const f = outCubic(ramp(t0 - 0.12, t0 + 0.9, s)); const on = 1.1 * Math.max(0, s - 0.45); return [mix(x0, x, f) + (x - x0) * on, mix(600, y, f) + (y - 600) * on]; };
        const [px, py] = at(a), [ox, oy] = at(a - 0.14), w = h * 0.17 * (1 - ramp(0.25, 0.8, a));
        if (w > 3) for (const [off, k, col] of [[0, 1, "#8c7440"], [-0.45, 0.16, "#fff0b8"], [0.45, 0.16, "#fff0b8"]]) P.line([[ox + off * w, oy + off * w], [px + off * w * 0.6, py + off * w * 0.6]], [0, w * k], col, { a1: 0.75, wob: 0 });
        const rot = spin * ramp(0, 1.1, a) - 0.3 + t0 * 4, q = (h / 400) * 1.15;
        piece(P, kind, px, py, h, rot, "#ffe08a");
        // the breastplate keeps its shoulders, so that it reads as a torso and not a crate
        if (kind === 1) for (const m of [-1, 1]) piece(P, 2, px + (m * 78 * Math.cos(rot) + 50 * Math.sin(rot)) * q, py + (m * 78 * Math.sin(rot) - 50 * Math.cos(rot)) * q, h, rot + m * 0.35, "#ffe08a");
      }
      P.fill([[214, 700], [364, 680], [624, 708], [464, 732]], { col: "#100c04", a1: 0.7, soft: 12 });
      P.with((x, y) => [384 + mx + (x - 384) * sx, 704 + my + (y - 704) * sy], () => M.marel(P, { t: d, expr: "power", at: [384, 704, 500], rim: "#ffe08a", back: 0.55, wind: 2.6 + 7 * shock, tilt: -0.12 * shock, release: (b < 0 ? 0.55 : b < 0.083 ? 0.25 : 1 + 0.5 * shock) - 0.55 * smooth(13.2, 14.0, d), roll: -0.09 * shock, pitch: b >= 0 && b < 0.083 ? 0.22 : -0.14 * shock, open: b >= 0 && b < 0.083 ? 0.05 : 1.04 + 0.16 * shock, mouth: b >= 0.083 ? 0.45 * shock : 0, tq: 0.55 * shock }));
      burst(P, t - 13.15, 1000, 260, 26, 360, "#f4e3c4", 17);
    }, cam);
    petals(F, t, { n: 44, seed: 13, burst: [430, 500, a + 0.2], fall: 40, size: 1.2 });
    return { bloom: 0.6, knee: 0.95, flash: t >= BREAK && t < BREAK + 0.04 ? 0.22 : 0, flashC: [1, 0.9, 0.6] };
  }],
  // quiet. Two weights on two pans: a gold ghost of one is lifted, laid on the other, and there is no difference
  [14.2, (F, t) => {
    const u = ramp(14.2, 15.0, t), cam = { x: 640, y: 366 + 6 * u, zoom: 1.02 + 0.045 * u };
    dusk(F, t * 0.4, 0.85, { zoom: 1.3, y: 320 }, 560);
    M.sunrise(F, { t: t * 0.4, x: 640, y: 450, radius: 230, rays: 0.55 });
    F.cels((P) => courtyard(P, { t, horizon: 560, lit: 0.8, open: 1, low: 1 }), { x: 640, y: 420, zoom: 1.15 });
    F.cels((P) => {
      greatBalance(P, { x: 640, y: 196, s: 1.72, tilt: 0, ground: 650, t: 0, rim: "#ffe08a" });
      // where the two weights hang (the pans sit a hair off true)
      const x0 = 640 - 258 - 4.3, x1 = 640 + 258 + 4.3, wy = 196 + 96 * 1.72, r = 24 * 1.72, go = smooth(14.38, 14.76, t), fit = t - 14.76;
      path(P, x0, x1, wy, go, 1);
      if (fit >= 0) {
        const k = Math.exp(-fit * 3);
        for (const x of [x0, x1]) {
          P.fill(Array.from({ length: 16 }, (_, i) => [x + Math.cos(i / 2.55) * r * 3, wy - 6 + Math.sin(i / 2.55) * r * 3]), { col: [1.3, 0.85, 0.22], add: 1, soft: r * 2.4, a1: 0.35 + 0.5 * k, wob: 0 });
          ghost(P, x, wy, r, 0.55 + 0.45 * k);
        }
      } else ghost(P, mix(x0, x1, go), wy - 232 * Math.sin(go * 3.1416), r, smooth(14.24, 14.36, t));
    }, cam);
    petals(F, t * 0.55, { n: 18, seed: 27, size: 1.5, drift: 30 });
    return { bloom: 0.55, knee: 0.97 };
  }],
  // she stands by the level balance among the petals, and shuts her eyes on a small smile
  [15.0, (F, t) => {
    const u = ramp(15.0, 15.6, t), d = twos(t), cam = { x: 640 - 24 * u, y: 392 - 8 * u, zoom: 1.04 + 0.07 * u, roll: 0.03 };
    dusk(F, t * 0.4, 0.9, cam, 520);
    M.sunrise(F, { t: t * 0.4, x: 800, y: 430, radius: 300, rays: 0.6, cam });
    F.cels((P) => courtyard(P, { t, horizon: 520, lit: 0.9, open: 1 }), cam);
    F.cels((P) => {
      greatBalance(P, { x: 880, y: 290, s: 1.05, tilt: 0, ground: 626, t: d, rim: "#ffe08a" });
      P.fill([[210, 690], [390, 668], [620, 694], [430, 718]], { col: "#100c04", a1: 0.7, soft: 12 });
      M.marel(P, { t: d, expr: "calm", at: [390, 694, 560], rim: "#ffd86a", back: 0.2, tq: 0.85, yaw: 0.36, pitch: -0.08, roll: -0.07, look: [7, -5], open: d < 15.32 ? 0.8 : 0, wind: 2.2 });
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
      if (white < 1) M.marel(P, { t: twos(t), expr: "calm", at: [PUP[0], PUP[1], 405], rim: "#ffd86a", open: 0, wind: 1.6 });
      light(P, PUP[0], PUP[1], { t, k, a: white * (1 - smooth(16.37, 16.5, t)) });
      burst(P, t - 16.36, PUP[0], PUP[1] - 58, 30, 280, "#ffe9b0", 23);
      spiral(P, t, PUP[0], PUP[1] + 10, (1 - smooth(16.0, 16.5, t)) * 0.95, 30, 170);
    }, cam);
    petals(F, t, { n: t < 16.45 ? 34 : 0, seed: 50, burst: [PUP[0], PUP[1] - 130, t - 15.6 + 0.15], size: 1 - ramp(16.0, 16.45, t), fall: 90 });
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
