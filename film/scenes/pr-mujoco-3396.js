// Breakwater. The pup becomes a stonebreaker, beats its own chest, and a basalt giant climbs out of the ground to take down the
// wall that keeps a harbour from its sea. The square of 4,096 by 4,096 stones falls to one thin line of trees; then the pup again.
import * as C from "../cast/breakwater.js";
import { colossus, colossusHands, gripPalm, gripThumb, wreck } from "../cast/breakwater-colossus.js";
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 19.5;
export const fps = 24;
const PUP = [646, 606], FEET = 652; // the pup in the plates
const HITS = [[1.5, 12], [5.66, 34, 0.22], [6.3, 14, 0.5], [8.8, 30, 0.25], [11.15, 26, 0.22], [11.9, 40, 0.35]];

const DUSK = `
// evening behind a wall: banded cloud lit from below, one low sun. uB: sun xy, horizon y, sun radius
void main() {
  vec2 p = sheet(); float h = clamp((uB.z - p.y) / 520., 0., 1.);
  vec3 c = mix(vec3(1., .72, .28), vec3(.86, .25, .07), smoothstep(0., .28, h));
  c = mix(c, vec3(.34, .06, .07), smoothstep(.22, .62, h)); c = mix(c, vec3(.1, .025, .075), smoothstep(.55, 1., h));
  float d = length(p - uB.xy);
  c += vec3(1., .55, .18) * exp(-d / 210.) * .6;
  c = mix(c, vec3(1.25, 1.02, .66), smoothstep(uB.w + 2., uB.w - 2., d));
  for (int i = 0; i < 2; i++) {
    float f = float(i); vec2 q = p * vec2(.0026 + .0014 * f, .011 + .004 * f) + vec2(uT * (.05 + .04 * f), f * 7.3);
    float n = fbm9(q + 1.4 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 4.)));
    float n2 = fbm9(q + 1.4 * vec2(fbm(q * 1.7), fbm(q * 1.7 + 4.)) - vec2(0., .14));
    float cl = smoothstep(.54, .56, n);
    vec3 cc = mix(vec3(.24, .045, .07), vec3(.5, .11, .07), f);
    cc = mix(cc, vec3(1., .48, .14), smoothstep(.56, .5, n2) * cl);
    c = mix(c, cc, cl * .92 * smoothstep(-.02, .12, h));
  }
  c *= .93 + .12 * fbm(p * vec2(.3, .09));
  o = vec4(c * uK, 1);
}`;

const GOLD = `
// the sea that was behind the wall. uB: sun x, horizon y, sun height over it, brightness
void main() {
  vec2 p = sheet(); float y = p.y - uB.y; vec2 sun = vec2(uB.x, uB.y - uB.z); float d = length(p - sun); vec3 c;
  if (y < 0.) {
    float h = clamp(-y / 420., 0., 1.);
    c = mix(vec3(1.12, .86, .42), vec3(.98, .55, .18), smoothstep(0., .35, h)); c = mix(c, vec3(.42, .14, .12), smoothstep(.3, 1., h));
    float a = atan(p.y - sun.y, p.x - sun.x);
    c += vec3(1., .7, .25) * smoothstep(.55, .62, noise(vec2(a * 9., uT * .25))) * exp(-d / 420.) * .42;
    vec2 q = p * vec2(.003, .014) + vec2(uT * .03, 0.);
    float n = fbm9(q + 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 4.))), n2 = fbm9(q + 1.3 * vec2(fbm(q * 2.), fbm(q * 2. + 4.)) - vec2(0., .13));
    float cl = smoothstep(.55, .57, n) * smoothstep(.0, .1, h);
    c = mix(c, mix(vec3(.55, .2, .14), vec3(1.2, .82, .34), smoothstep(.57, .5, n2)), cl * .9);
    c = mix(c, vec3(1.6, 1.4, .95), smoothstep(64., 60., d));
    c += vec3(1., .7, .3) * exp(-d / 130.) * .55;
  } else {
    float z = 100. / (y + 9.); vec2 w = vec2((p.x - 640.) * z, z * 300.);
    float n = fbm(vec2(w.x * .03, w.y * .14 - uT * .9));
    float g = fbm(vec2(w.x * .012 + n * 2., w.y * .06 - uT * .5));
    c = mix(vec3(.62, .24, .07), vec3(.3, .09, .1), smoothstep(0., 340., y));
    c = mix(c, vec3(.95, .55, .14), smoothstep(.5, .52, g)); c = mix(c, vec3(.2, .055, .1), smoothstep(.42, .4, g) * smoothstep(20., 160., y));
    float path = exp(-pow((p.x - uB.x) / (50. + y * .75), 2.));
    float gl = smoothstep(.6, .62, noise(vec2(w.x * .09, w.y * .5 - uT * 2.5)) * .55 + n * .45);
    c += vec3(1.5, 1.15, .5) * gl * path + vec3(1., .65, .25) * path * .28;
    c = mix(c, vec3(1.25, .95, .52), smoothstep(14., 0., y));
  }
  o = vec4(c * uB.w, 1);
}`;

const FIRE = `
// painted flame in three flat tones. uB: centre x, base y, half width, height
void main() {
  vec2 p = sheet(); float u = (uB.y - p.y) / max(uB.w, 1.);
  if (u < -.12 || u > 1.5) discard;
  float t = floor(uT * 12.) / 12.;
  vec2 q = vec2(p.x * .014, p.y * .0075 + uT * 3.2);
  float n = fbm(q + vec2(fbm(q * 1.9 + t), 0.)) - .5, m = fbm(q * 2.6 + 9.) - .5;
  float x = abs(p.x - uB.x + 150. * n * (.3 + u)) / max(uB.z, 1.);
  float f = (1. - x * x) - u + 1.5 * m + .5 * n - smoothstep(0., -.12, u) * 2.;
  float a = smoothstep(.02, .06, f) * uK;
  vec3 c = vec3(.62, .07, .02); c = mix(c, vec3(1.15, .38, .03), smoothstep(.2, .23, f)); c = mix(c, vec3(1.5, .95, .26), smoothstep(.5, .53, f)); c = mix(c, vec3(1.8, 1.6, 1.05), smoothstep(.82, .86, f));
  o = vec4(c * a, a);
}`;

const poly = (pts) => pts.map(([x, y]) => [x, y, 1]);
const rect = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];

// ---- the harbour ----------------------------------------------------------------------------------------------------------------
function houses(P, y, n, k, seed, col, edge, lit, x0 = -90, x1 = 1370) {
  for (let i = 0; i < n; i++) {
    const w = k * (70 + 60 * hash(seed + i)), h = k * (46 + 74 * hash(seed + i + 40)), x = x0 + (i * (x1 - x0)) / n + 30 * (hash(seed + i + 80) - 0.5), r = k * (30 + 34 * hash(seed + i + 7));
    const o = { col, ink: C.INK, inkW: 3 * k, rim: edge, rimW: 5 * k, rimDir: [-0.25, -0.97], tex: 0.6, step: 30 };
    P.fill(rect(x, y - h, w, h + 90), o);
    if (hash(seed + i + 3) > 0.5) P.fill(rect(x + w * 0.66, y - h - r * 0.95, w * 0.12, r * 0.8), o);
    P.fill(poly([[x - 8 * k, y - h + 3], [x + w * 0.5, y - h - r], [x + w + 8 * k, y - h + 3]]), { ...o, rimW: 7 * k });
    for (const u of [0.22, 0.6]) if (lit && hash(seed + i * 3 + u * 10) > 0.42) {
      const wx = x + w * u, wy = y - h + 16 * k, s = 13 * k;
      P.fill(rect(wx - 3, wy - 3, s + 6, s * 1.5 + 6), { col: C.INK, step: 30 });
      P.fill(rect(wx, wy, s, s * 1.5), { col: lit, step: 30 });
      P.line([[wx + s / 2, wy], [wx + s / 2, wy + s * 1.5]], [2 * k, 2 * k], C.INK);
    }
  }
}
function crane(P, x, y, k) {
  const l = (a, b, w) => P.line([[x + a[0] * k, y + a[1] * k], [x + b[0] * k, y + b[1] * k]], [w * k, w * k], "#1a070a");
  l([0, 0], [0, -250], 14); l([-40, 0], [0, -120], 8); l([0, -250], [170, -190], 10); l([0, -285], [170, -190], 3); l([0, -250], [0, -285], 8); l([170, -190], [170, -80], 2.5); l([0, -250], [-60, -225], 9);
  P.fill(rect(x + 154 * k, y - 80 * k, 32 * k, 26 * k), { col: "#2c0f10", ink: C.INK, inkW: 2, step: 30 });
}
// a boat left lying on the dry harbour bed
function boat(P, x, y, k, a) {
  const c = Math.cos(a), s = Math.sin(a), q = (l) => l.map(([u, v, e]) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, e]);
  P.fill(q([[-90, -18, 1], [0, -8], [96, -30, 1], [62, 16], [10, 26], [-60, 18]]), { col: "#3a1612", ink: C.INK, inkW: 3, rim: "#ff9a3a", rimW: 5, rimDir: [-0.2, -1], tex: 0.6 });
  P.line(q([[-72, -2], [0, 6], [76, -10]]), [2, 4, 2], C.INK);
  P.line(q([[0, -10], [14, -120]]), [6 * k, 4 * k], "#1a070a");
  P.line(q([[14, -120], [78, -28]]), [1.5, 1.5], "#1a070a");
}

// ---- the wall: one stone, over and over -----------------------------------------------------------------------------------------
const TONES = ["#6a3b3c", "#5c3238", "#74443e", "#532e36"];
function block(P, x, y, w, h, i, o = {}) {
  const { a = 0, k = 1, ink = 2.6, detail = true } = o, cx = x + w / 2, cy = y + h / 2, c = Math.cos(a) * k, s = Math.sin(a) * k;
  const q = (l) => l.map(([u, v]) => [cx + (u - w / 2) * c - (v - h / 2) * s, cy + (u - w / 2) * s + (v - h / 2) * c, 1]);
  const tone = o.col ?? TONES[Math.floor(hash(i + 5) * 4)];
  P.fill(q([[1, 1], [w - 1, 1], [w - 1, h - 1], [1, h - 1]]), { col: tone, ink: C.INK, inkW: ink, step: 40, tex: 0.6, wob: 0.4 });
  if (!detail) return;
  P.fill(q([[2, 2], [w - 2, 2], [w - 9, h * 0.24], [9, h * 0.24]]), { col: "#b9684a", step: 40, wob: 0.3 });
  P.fill(q([[w - 2, 2], [w - 2, h - 2], [2, h - 2], [9, h * 0.8], [w - 9, h * 0.8], [w - 9, h * 0.24]]), { col: "#2a1220", a1: 0.75, step: 40, wob: 0.3 });
}
// stones in courses; state(r, c) says where a stone is: null = gone, else { dx, dy, a, k }
function courses(P, x0, y0, cols, rows, w, h, state = () => ({})) {
  const loose = [];
  for (let r = 0; r < rows; r++) for (let c = -(r % 2); c < cols; c++) {
    const s = state(r, c), x = x0 + c * w + (r % 2) * (w / 2), y = y0 + r * h;
    if (!s) continue;
    if (s.dx === undefined) block(P, x, y, w, h, r * 31 + c);
    else loose.push([x + s.dx, y + s.dy, r * 31 + c, s]);
  }
  for (const [x, y, i, s] of loose) block(P, x, y, w, h, i, s);
}
// the whole wall of the wide shots, with what holding a sea does to it
function seawall(P, x0, top, base, w = 96, x1 = 1360) {
  const h = w * 0.56, rows = Math.ceil((base - top) / h), cols = Math.ceil((x1 - x0) / w) + 1;
  P.fill(rect(x0 - w, top, cols * w + w, base - top), { col: "#170810", step: 40 });
  courses(P, x0, top, cols, rows, w, h);
  P.line([[x0 - w, top], [x1 + 40, top]], [6, 6], [1.8, 1.05, 0.34]);
  P.fill(rect(x0 - w, top - 46, cols * w + w, 46), { col: [1, 0.55, 0.12], add: 1, soft: 30, a1: 0.3, step: 40 });
  for (let i = 0; i < 16; i++) {
    const x = x0 + 1360 * hash(i + 61), l = 60 + 190 * hash(i + 7), y = top + (base - top) * 0.55 * hash(i + 90);
    P.fill([[x - 9, y, 1], [x + 9, y, 1], [x + 3, y + l * 0.6], [x + 1, y + l, 1], [x - 6, y + l * 0.5]], { col: "#14060e", a1: 0.55, soft: 3 });
  }
}
function mud(P, y, col = "#2b0e0e") {
  P.fill([[-80, y, 1], [300, y + 14], [760, y - 6], [1360, y + 8, 1], [1360, 820, 1], [-80, 820, 1]], { col, col2: "#0f0407", grad: [640, y, 640, 720], ink: C.INK, inkW: 3, rim: "#ff8a30", rimW: 5, rimDir: [0, -1], tex: 0.8, step: 30 });
  for (let i = 0; i < 34; i++) {
    const v = hash(i + 4), yy = y + 14 + v * v * (720 - y), x = 1360 * hash(i + 17) - 40, k = 0.5 + 2 * v;
    P.line([[x - 40 * k, yy], [x, yy + 5 * k * (hash(i) - 0.5)], [x + 34 * k, yy - 2 * k]], [0, 3 * k, 0], i % 3 ? "#130508" : "#6a2414");
  }
}
function smoke(P, t, x, y, k, seed, col = "#3a1018") {
  for (let i = 0; i < 8; i++) {
    const u = (hash(seed + i) + t * 0.16) % 1;
    P.fill(C.ring(x + 90 * u * u + 30 * (hash(seed + i + 9) - 0.5), y - 190 * u * k, (10 + 40 * u) * k, 0.85), { col, a1: 0.7 * (1 - u), soft: 8 + 16 * u });
  }
}
function gulls(P, t, x, y, n, col = "#180508") {
  for (let i = 0; i < n; i++) {
    const X = x + 260 * (hash(i + 3) - 0.5) + 22 * t, Y = y + 90 * (hash(i + 30) - 0.5) - 6 * t, f = Math.sin(t * 9 + i * 2) * 6, s = 9 + 8 * hash(i);
    P.line([[X - s, Y - f], [X - s * 0.4, Y - 3], [X, Y + 1], [X + s * 0.4, Y - 3], [X + s, Y - f]], [0, 3.5, 4, 3.5, 0], col);
  }
}
// cracks in the ground with fire in them
function fissure(P, pts, w, g) {
  if (g <= 0) return;
  const n = Math.max(2, Math.ceil(pts.length * g)), q = pts.slice(0, n);
  P.line(q, [w * 0.2, w * 1.5, w], C.INK);
  P.line(q, [0, w * 3, w * 2], [1, 0.3, 0.02], { add: 1, soft: w * 2, a1: 0.45 });
  P.line(q, [0, w * 0.8, w * 0.5], [1.9, 0.62, 0.05]);
  P.line(q, [0, w * 0.3, w * 0.2], [2.5, 1.9, 0.8]);
}
const zig = (x0, y0, x1, y1, n, amp, seed) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, j = i && i < n ? amp * (hash(seed + i) - 0.5) : 0, l = Math.hypot(x1 - x0, y1 - y0) || 1; return [mix(x0, x1, u) - ((y1 - y0) / l) * j, mix(y0, y1, u) + ((x1 - x0) / l) * j, 1]; });

// piers that brace the wall, and the sea slopping over its lip
function buttresses(P, xs, top, base) {
  for (const x of xs) {
    P.fill(poly([[x - 34, top - 26], [x + 34, top - 26], [x + 70, base], [x - 70, base]]), { col: "#3a1a24", ink: C.INK, inkW: 4, rim: "#ff9a3a", rimW: 8, rimDir: [1, -0.2], tex: 0.7, step: 30 });
    P.fill(poly([[x - 46, top - 40], [x + 46, top - 40], [x + 40, top - 16], [x - 40, top - 16]]), { col: "#7c443a", ink: C.INK, inkW: 4, rim: [1.8, 1.1, 0.4], rimW: 6, rimDir: [0, -1], step: 30 });
    for (let y = top + 30; y < base; y += 58) P.line([[x - 36 - (y - top) * 0.1, y], [x + 36 + (y - top) * 0.1, y + 4]], [3, 3], C.INK);
  }
}
function spill(P, t, top, seed) {
  for (let i = 0; i < 26; i++) {
    const x = 1400 * hash(i + seed) - 60, u = (t * (0.5 + 0.5 * hash(i + 3)) + hash(i + 9)) % 1, l = 26 + 60 * hash(i + 5);
    P.line([[x, top], [x + 3, top + l * 0.5], [x + 2, top + l]], [5, 3, 0], [1.8, 1.15, 0.45], { a1: 0.9 });
    P.fill(C.ring(x + 2, top + l + 70 * u * u, 2.6 * (1 - u) + 0.6, 1.5), { col: [1.8, 1.2, 0.5], a1: 1 - u });
    if (i % 3 === 0) P.fill(C.ring(x, top - 4, 10 + 12 * u, 0.55), { col: [1.7, 1.2, 0.6], a1: 0.8 * (1 - u), soft: 4 });
  }
}
// the sea pouring through what is left of the last course: a ragged lip, three chutes between broken stumps, in three planes.
// fall 0..1: how far it has dropped, front: how far to the right the break has run
const sill = (x) => mix(486, 366, ramp(-100, 1400, x)) + 7 * Math.sin(x * 0.011);
const lip = (x) => sill(x) + 30 * hash(Math.floor(x / 52) + 9) - 10;
// torn foam: a long ragged sheet, its claws swept the way the water runs, flecks ripped off it
function foam(P, t, x, y, r, seed) {
  const f = Math.floor(t * 12), sheet = (k, dy) => [[x - 1.7 * r * k, y + dy + 0.12 * r], ...Array.from({ length: 5 }, (_, i) => { const x0 = x + r * k * (-1.4 + 0.58 * i), h = hash(seed + i * 3 + f * 0.1), g = hash(seed + i * 7 + 2), top = Math.sin((i + 0.7) / 5.4 * 3.14); return [[x0, y + dy - r * k * (0.2 + 0.3 * h) * top], [x0 + r * k * 0.3, y + dy - r * k * (0.45 + 0.45 * g) * top], [x0 + r * k * (0.6 + 0.35 * g), y + dy - r * k * (0.2 + 0.55 * g) * top, 1], [x0 + r * k * 0.4, y + dy - r * k * 0.12 * h, 1]]; }).flat(), [x + 1.9 * r * k, y + dy + 0.08 * r, 1], ...[1.3, 0.75, 0.2, -0.35, -0.9, -1.4].map((u, i) => [x + u * r * k, y + dy + r * k * (i % 2 ? 0.2 : 0.3 + 0.35 * hash(seed + i + 70)), i % 2 ? 0 : 1])];
  P.fill(sheet(1, 0), { col: [1.12, 0.78, 0.4], ink: "#7a2c12", inkW: 3, step: 8 });
  P.fill(sheet(0.66, -r * 0.1), { col: [1.3, 1.12, 0.76], step: 8 });
  for (let i = 0; i < 12; i++) { const u = (t * 1.4 + hash(seed + i + 50)) % 1, X = x + r * 3 * (hash(seed + i + 3) - 0.4) * (0.4 + u), Y = y - r * 0.3 - r * 4 * u * (1 - u) * (0.4 + hash(seed + i + 5)), k = (5 * hash(seed + i + 7) + 2) * (1 - u); P.fill([[X - 2.4 * k, Y + k * 0.6, 1], [X + k, Y - k, 1], [X + k * 0.6, Y + k * 0.7, 1]], { col: [2.2, 1.8, 1], a1: 1 - u }); }
}
const CHUTES = [[-60, 330, 1], [420, 720, 0.86], [800, 1150, 0.62], [1210, 1420, 0.5]];
const STUMPS = [[330, 420, 96, 3], [720, 800, 62, 11], [1150, 1210, 44, 19], [-130, -50, 90, 27]];
function falls(P, t, fall, front) {
  const end = Math.min(1400, front);
  if (end <= -90) return;
  const depth = (x) => mix(270, 100, ramp(-100, 1400, x)) * fall * smooth(0, 220, front - x);
  const run = (a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
  // far plane: the whole body of water behind, in shadow
  const xs = run(-100, end, 34);
  P.fill([...xs.map((x) => [x, lip(x)]), ...[...xs].reverse().map((x) => [x, lip(x) + depth(x) * 0.82])], { col: "#a8481a", ink: "#4a150a", inkW: 3, step: 20 });
  CHUTES.forEach(([x0, x1, k], c) => {
    const a = x0, b = Math.min(x1, end);
    if (b - a < 60) return;
    const top = run(a, b), w = b - a, foot = (x) => lip(x) + depth(x) * (1.02 + 0.12 * Math.sin(x * 0.05 - t * 8 + c));
    // middle plane: a chute that spreads as it falls
    P.fill([...top.map((x) => [x, lip(x) + 2]), ...[...top].reverse().map((x, i) => [x + (x - a - w / 2) * 0.22, foot(x) + (i % 2) * 14 * fall])], { col: "#ee9428", ink: "#4a150a", inkW: 4 * k, step: 16 });
    // near plane: two tongues leaping out ahead of it, brightest at the lip
    for (const [u, v] of [[0.3, 0.2], [0.7, 0.13]]) {
      const x = a + w * u, hw = w * v, y = lip(x), d = depth(x), sw = 9 * Math.sin(t * 7 + c * 2 + u * 9);
      if (d < 20) continue;
      P.fill([[x - hw * 0.5, y + 4, 1], [x + hw * 0.5, y + 4, 1], [x + hw * 0.75 + sw, y + d * 0.5], [x + hw * 1.15 + sw, y + d * 1.08, 1], [x + hw * 0.25, y + d * 0.82, 1], [x - hw * 0.15 + sw, y + d * 1.14, 1], [x - hw * 1.0 + sw, y + d * 0.92, 1], [x - hw * 0.66, y + d * 0.4]], { col: "#ffc456", col2: "#f49a2c", grad: [x, y, x, y + d], shade: "#d8701e", shadeW: 16 * k, rim: [2.2, 1.9, 1.2], rimW: 8 * k, rimDir: [-0.3, -0.95], step: 14 });
    }
    for (let i = 0; i < 14; i++) { // streaks, straight down and fast
      const x = a + w * hash(c * 31 + i), y0 = lip(x), d = depth(x), u = (t * (1.6 + hash(i + 2)) + hash(i + c * 7)) % 1;
      if (d > 20) P.line([[x, y0 + d * u * u], [x + (x - a - w / 2) * 0.06 * u, y0 + Math.min(d, d * u * u + d * 0.34)]], [0, (2 + 7 * hash(i + 9) ** 2) * k, 0], i % 4 === 0 ? "#8a2e14" : [2.2, 1.85, 1.15]);
    }
    P.line(top.map((x) => [x, lip(x) + 4]), [0, 15 * k, 0], [2.1, 1.65, 0.8]);
  });
  // what still stands: broken stumps of the wall splitting the fall
  STUMPS.forEach(([x0, x1, h, seed]) => {
    if (x0 > end) return;
    const y = lip((x0 + x1) / 2), d = depth(x0);
    P.fill([[x0 + 4, y + d * 0.9, 1], [x0, y - h * 0.5, 1], [x0 + 22, y - h * 0.46, 1], [x0 + 26, y - h, 1], [x0 + 54, y - h * 0.82, 1], [x0 + 58, y - h * 0.3, 1], [x1, y - h * 0.22, 1], [x1 + 12, y + d * 0.9, 1]], { col: "#54222a", col2: "#2a0c10", grad: [x0, y - h, x0, y + d], ink: C.INK, inkW: 4, rim: "#ffc050", rimW: 7, rimDir: [-0.2, -1], tex: 0.7, step: 20 });
    for (let r = 1; r < 6; r++) P.line([[x0 + 4, y - h * 0.5 + r * 30], [x1 + 4, y - h * 0.5 + r * 30 + 5 * (hash(seed + r) - 0.5)]], [3, 3], C.INK, { a1: d > r * 30 ? 1 : 0 });
  });
  // fallen blocks lie where they landed, their feet in the foam
  if (fall > 0.5) [[190, 118, 0.3], [600, 76, -0.5], [1000, 52, 0.6]].forEach(([x, w, a], i) => {
    if (x + w > end) return;
    const y = lip(x) + depth(x);
    block(P, x - w / 2, y - w * 0.5, w, w * 0.66, i + 3, { a, ink: 4, col: "#54222a" });
    foam(P, t, x + 6, y + w * 0.08, w * 0.42, i * 31 + 5);
  });
  if (fall > 0.05) [[70, 66], [280, 44], [520, 50], [690, 30], [900, 38], [1090, 24], [1300, 24]].forEach(([x, r], i) => { if (x < end - 60) foam(P, t, x, lip(x) + depth(x), r * (0.8 + 0.3 * fall), i * 31); });
}
// the wave through the lower town: a torn head at `front`, a heavy swell behind it that keeps rising by `rise`
const swell = (x, t, front, rise = 0) => 662 - rise - 54 * smooth(1420, 1800, front) - (x > front ? 0 : 40 + 120 * Math.exp(-(front - x) / 210) * smooth(0, 90, front - x) + 22 * Math.sin(x * 0.019 - t * 5));
function surge(P, t, front, rise = 0) {
  const end = Math.min(1380, front);
  if (end <= -60) return;
  const xs = Array.from({ length: 34 }, (_, i) => mix(-100, end, i / 33));
  P.fill([...xs.map((x) => [x, swell(x, t, front, rise)]), [end + 46, 660 - rise], [end + 20, 900, 1], [-100, 900, 1]], { col: "#c4561c", col2: "#35101a", grad: [640, 560 - rise, 640, 780], hard: 0.6, ink: "#4a150a", inkW: 4, rim: [2.2, 1.7, 0.8], rimW: 14, rimDir: [0.2, -1], tex: 0.5, step: 24 });
  // two more planes of water nearer the lens, each with its own crest
  for (const [dy, col, col2] of [[82, "#96381a", "#4a1418"], [150, "#5a1c18", "#1c080e"]]) {
    // sharp leaning crests and long troughs, not rolling hills
    const q = xs.map((x, i) => [x, swell(x + dy * 3, t * 1.3, front, rise) + dy + 18 - 44 * (0.5 + 0.5 * Math.sin(i * 0.8 - t * 5 + dy)) ** 4, (0.5 + 0.5 * Math.sin(i * 0.8 - t * 5 + dy)) > 0.93 ? 1 : 0]);
    P.fill([...q, [end + 20, 900, 1], [-100, 900, 1]], { col, col2, grad: [640, 620 - rise + dy, 640, 800], rim: "#ffc050", rimW: 9, rimDir: [0, -1], tex: 0.5, step: 24 });
    for (let i = 2; i < 32; i += 5) if (xs[i] < end - 60) P.line([q[i - 2], [xs[i], q[i][1] - 4], q[i + 2]], [0, 9, 0], [2.0, 1.5, 0.75]);
  }
  if (front > 1420) return;
  // the breaking lip: claws of foam reaching forward and down
  const fx = front - 70, fy = swell(fx, t, front, rise);
  P.fill([[fx - 190, fy + 50], [fx - 130, fy - 8], [fx - 56, fy - 58], [fx + 20, fy - 44, 1], [fx + 62, fy - 70, 1], [fx + 80, fy - 30, 1], [fx + 150, fy - 4, 1], [fx + 112, fy + 12, 1], [fx + 140, fy + 86, 1], [fx + 96, fy + 40, 1], [fx + 84, fy + 98, 1], [fx + 58, fy + 30, 1], [fx + 30, fy + 70, 1], [fx + 14, fy + 12, 1], [fx - 40, fy + 6]], { col: [1.75, 1.45, 0.95], ink: "#4a150a", inkW: 5, shade: "#e8902a", shadeW: 22, step: 16 });
  foam(P, t, fx, fy - 34, 52, 401); foam(P, t, fx + 80, fy + 70, 46, 433); foam(P, t, fx - 190, fy + 40, 30, 467);
}

// ---- the line of trees ----------------------------------------------------------------------------------------------------------
function trees(P, x0, x1, y, n, k, grow, t, rim = "#ffd070") {
  for (let i = 0; i < n; i++) {
    const g = outBack(ramp(i * 0.012, i * 0.012 + 0.35, grow));
    if (g <= 0) continue;
    const x = mix(x0, x1, (i + 0.5) / n) + 5 * k * (hash(i + 2) - 0.5), h = k * (34 + 22 * hash(i + 8)) * g, w = h * 0.3, sw = 1.6 * Math.sin(t * 2.4 + i * 0.7) * k;
    P.fill([[x + sw, y - h, 1], [x + w * 0.45, y - h * 0.62], [x + w * 0.24, y - h * 0.6, 1], [x + w * 0.72, y - h * 0.32], [x + w * 0.42, y - h * 0.3, 1], [x + w, y, 1], [x - w, y, 1], [x - w * 0.42, y - h * 0.3, 1], [x - w * 0.72, y - h * 0.32], [x - w * 0.24, y - h * 0.6, 1], [x - w * 0.45, y - h * 0.62]], { col: "#1b0d14", ink: C.INK, inkW: 1.4 * k, rim, rimW: 3 * k, rimDir: [0.7, -0.7] });
  }
}

// ---- the blow, as its own drawing: the iron fist against a star, a gap of light all round it; the second frame swaps the values
function impactBack(P, bg, fg, cx, cy) {
  P.fill(rect(-20, -20, 1320, 760), { col: bg, step: 60 });
  for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283 + 0.1 * hash(i), d = 0.012 + 0.05 * hash(i + 3), r = 300 + 170 * hash(i + 9); P.fill(poly([[cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.72], [cx + 900 * Math.cos(a - d), cy + 900 * Math.sin(a - d)], [cx + 900 * Math.cos(a + d), cy + 900 * Math.sin(a + d)]]), { col: fg, wob: 0 }); }
  const star = (k) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 6.283 + 0.2, r = k * (i % 2 ? 210 : 300 + 110 * hash(i + 40)); return [cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.78, 1]; });
  P.fill(star(1.08), { col: [2.2, 0.7, 0.05], ink: fg, inkW: 9 });
  P.fill(star(0.86), { col: bg, wob: 0 });
}
function impactCel(P, inv) {
  const bg = inv ? "#160404" : "#fff1d0", fg = inv ? "#fff6e0" : "#160404";
  impactBack(P, bg, fg, 620, 372);
  // the fist and forearm coming in from the right, the flipper's curled end and the studded bar
  const fist = [[350, 330], [372, 262, 1], [430, 236], [520, 222], [600, 240, 1], [690, 228], [780, 262], [1340, 330, 1], [1340, 560, 1], [760, 500], [690, 540], [610, 522, 1], [556, 566], [490, 540, 1], [440, 562], [388, 520, 1], [356, 470]];
  P.fill(fist, { col: bg, ink: bg, inkW: 30, step: 20 });
  P.fill(fist, { col: fg, step: 20 });
  P.line([[470, 244], [452, 540]], [58, 58], bg);
  P.line([[470, 250], [453, 534]], [34, 34], fg);
  for (let i = 0; i < 4; i++) P.fill(C.ring(466 - 4 * i, 292 + 66 * i, 17), { col: bg });
  for (const q of [[[520, 300], [640, 292], [730, 314]], [[512, 372], [640, 376], [720, 396]], [[500, 446], [610, 458], [672, 488]], [[800, 270], [782, 380], [792, 498]], [[870, 286], [856, 390], [864, 506]]]) P.line(q, [0, 13, 0], bg);
  // the chest iron it lands on
  P.fill(C.ring(250, 390, 132, 1, 24), { col: fg, ink: bg, inkW: 16 });
  P.fill(C.ring(250, 390, 74, 1, 20), { col: bg });
  P.fill(C.ring(250, 390, 40, 1, 16), { col: [2.4, 0.9, 0.08] });
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; P.fill(poly([[355 + 40 * Math.cos(a), 390 + 70 * Math.sin(a)], [355 + (150 + 150 * hash(i)) * Math.cos(a - 0.6 + 0.1 * i), 390 + (180 + 120 * hash(i + 2)) * Math.sin(a)], [372 + 46 * Math.cos(a), 398 + 74 * Math.sin(a)]]), { col: [2.5, 1.9, 0.7], ink: fg, inkW: 4 }); }
}

// both fists land on the top edge of the square, which breaks under them
function impactSquare(P, inv) {
  const bg = inv ? "#160404" : "#fff1d0", fg = inv ? "#fff6e0" : "#160404";
  impactBack(P, bg, fg, 640, 340);
  const block = poly([[452, 318], [540, 300], [590, 372], [640, 330], [690, 372], [740, 300], [828, 318], [846, 640], [434, 640]]);
  P.fill(block, { col: bg, ink: bg, inkW: 30 });
  P.fill(block, { col: fg });
  for (let i = 1; i < 9; i++) { P.line([[444, 340 + 34 * i], [836, 340 + 34 * i]], [5, 5], bg, { clip: block }); P.line([[452 + 43 * i, 300], [440 + 45 * i, 640]], [5, 5], bg, { clip: block }); }
  for (const s of [-1, 1]) {
    const m = (q) => q.map(([x, y, c]) => [640 + s * x, y, c]);
    const fist = m([[60, 262, 1], [92, 190], [158, 150], [250, 140], [330, 40, 1], [520, -40, 1], [640, 60, 1], [390, 230], [344, 318, 1], [300, 352], [262, 322, 1], [216, 368], [176, 326, 1], [126, 356], [92, 318, 1]]);
    P.fill(fist, { col: bg, ink: bg, inkW: 30, step: 20 });
    P.fill(fist, { col: fg, step: 20 });
    P.line(m([[72, 240], [344, 262]]), [58, 58], bg);
    P.line(m([[78, 240], [338, 261]]), [34, 34], fg);
    for (let i = 0; i < 4; i++) P.fill(C.ring(640 + s * (108 + 66 * i), 243 + 5 * i, 16), { col: bg });
    for (const q of [[[150, 176], [150, 214]], [[230, 168], [226, 216]], [[360, 100], [440, 190]]]) P.line(m(q), [0, 13, 0], bg);
  }
  for (const q of [[[520, 320], [560, 420], [528, 500], [556, 640]], [[760, 320], [722, 430], [756, 520], [726, 640]], [[640, 336], [622, 440], [658, 540], [636, 640]]]) P.line(q, [26, 16, 8, 4], [2.4, 1.2, 0.2]);
}

// ---- him ------------------------------------------------------------------------------------------------------------------------
// the pup's outline as it lies in the plates, clockwise from the crown
const PUPQ = [[630, 560], [650, 567], [661, 577], [675, 583], [688, 595], [703, 598], [701, 607], [690, 603], [679, 610], [665, 620], [671, 633], [675, 652], [665, 654], [653, 641], [645, 625], [630, 628], [610, 623], [598, 612], [594, 596], [598, 575], [610, 564]];
// a closed outline as n points at an even pitch, so that two of them can be mixed
function even(q, n = 64) {
  const e = q.map((p, i) => { const b = q[(i + 1) % q.length]; return Math.hypot(b[0] - p[0], b[1] - p[1]); }), L = e.reduce((a, b) => a + b, 0);
  let i = 0, at = 0;
  return Array.from({ length: n }, (_, k) => { const d = (k * L) / n; while (at + e[i] < d) at += e[i++]; const u = (d - at) / e[i], a = q[i], b = q[(i + 1) % q.length]; return [mix(a[0], b[0], u), mix(a[1], b[1], u)]; });
}
const PUPE = even(PUPQ), FIGE = even(C.OUTLINE);
// u 0: the pup, lifted by `up`. u 1: him, h tall, feet at FEET
const morph = (u, up, h) => PUPE.map(([x, y], i) => [mix(x, PUP[0] + (FIGE[i][0] * h) / 1000, u), mix(y - up, FEET + (FIGE[i][1] * h) / 1000, u)]);
const closed = (q) => [...q, q[0]];
const edge = (P, q, a = 1, w = 5) => { P.line(closed(q), Array(q.length + 1).fill(w * 2.6), [1, 0.36, 0.03], { add: 1, soft: w * 2.4, a1: 0.5 * a, wob: 0 }); P.line(closed(q), Array(q.length + 1).fill(w), C.INK, { a1: a }); P.line(closed(q), Array(q.length + 1).fill(w * 0.45), [2.4, 1.3, 0.3], { a1: a }); };
// the pup itself as a cel, the plate's colours, lifted by `up`
function pupCel(P, up, a = 1) {
  if (a <= 0) return;
  const m = (q) => q.map(([x, y, c]) => [x, y - up, c]), o = { a1: a, ink: "#1b2038", inkA: a, inkW: 2, rim: "#ff8a30", rimW: 3 * a, rimDir: [0, 1] };
  P.fill(m(PUPQ), { ...o, col: "#9fc0ea", shade: "#6c8fc4", shadeW: 16 });
  P.fill(m(C.ring(628, 592, 33, 0.94, 18)), { ...o, col: "#eaf2fc", shade: "#a9c6ee", shadeW: 12 });
  P.fill(m([[645, 620], [656, 626], [669, 651], [662, 653], [650, 640]]), { ...o, col: "#4f7fc0" });
  for (const [x, y] of [[603, 596], [637, 602]]) { P.fill(m(C.ring(x, y, 6.2)), { col: "#10142a", a1: a }); P.fill(m(C.ring(x - 2, y - 2.4, 2)), { col: "#ffffff", a1: a }); }
  P.fill(m(C.ring(619, 609, 11, 0.7)), { col: "#e9d3b0", a1: a });
  P.fill(m(C.ring(618, 604, 3.4, 0.8)), { col: "#1c1418", a1: a });
  for (const x of [597, 641]) P.fill(m(C.ring(x, 611, 5.5, 0.6)), { col: "#f2a0a8", a1: 0.8 * a, soft: 2 });
  P.line(m([[612, 612], [618, 615], [624, 613]]), [1, 2, 1], "#1c1418", { a1: a });
}
// the face and flippers that travel from the pup to him while the outline changes (u 0: pup, 1: him, 250 tall)
function features(P, u) {
  const go = (a, b) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
  for (const [a, b, s] of [[[694, 601], [612, 646], -1], [[662, 646], [680, 646], 1]]) { const [x, y] = go(a, b), w = mix(9, 34, u); P.fill([[x, y - w * 0.3], [x + s * w * 0.8, y - w * 0.24], [x + s * w * 1.25, y + w * 0.16], [x + s * w * 0.3, y + w * 0.32], [x - s * w * 0.3, y + w * 0.1]], { col: "#857574", ink: C.INK, inkW: 3, rim: [2.2, 1.2, 0.3], rimW: 4 }); }
  for (const [a, b] of [[[603, 596], [632, 449]], [[637, 602], [660, 449]]]) {
    const [x, y] = go(a, b), r = mix(6.4, 7.5, u);
    P.fill(C.ring(x, y, r * 2.6), { col: [1, 0.3, 0.02], add: 1, soft: r * 2.2, a1: 0.6 });
    P.fill(C.ring(x, y, r * 1.35, 0.85), { col: C.INK });
    P.fill(C.ring(x, y, r, 0.72), { col: [2.4, 0.85, 0.08] });
    P.fill(C.ring(x - r * 0.3, y - r * 0.25, r * 0.28), { col: [2.6, 2.3, 1.6] });
  }
  P.fill(C.ring(...go([618, 604], [646, 462]), mix(3.6, 6, u), 0.75), { col: C.INK, rim: [2, 1.2, 0.5], rimW: 2 });
}
// what of the frame lies above a torn line of flame at y
const above = (y, t) => { const f = Math.floor(t * 24); let x = PUP[0] + 196; const q = [[PUP[0] - 200, FEET - 660, 1], [PUP[0] + 200, FEET - 660, 1], [x, y, 1]];
  // tongues of every width and height, each leaning the way the fire blows
  for (let i = 0; x > PUP[0] - 190; i++) { const w = 9 + 26 * hash(i + f * 3), h = 5 + 46 * hash(i * 7 + f) ** 2; q.push([x - w * 0.2, y - h * 0.45], [x - w * 0.85, y - h, 1], [x - w * 0.6, y - h * 0.3], [x - w, y + 8 * hash(i + f + 40), 1]); x -= w; }
  return q; };
function torn(P, y, t) {
  const q = above(y, t).slice(2).filter(([x]) => Math.abs(x - PUP[0]) < 96);
  P.line(q, [0, 11, 11, 0], [1, 0.36, 0.03], { add: 0.7, soft: 9, step: 8 });
  P.line(q, [0, 4, 4, 0], [2.6, 1.9, 0.8], { step: 8 });
}
// a rim of fire round him, under the drawing
function halo(P, h, a) {
  if (a <= 0) return;
  P.fill(C.ring(PUP[0], FEET - h * 0.5, h * 0.55, 1.25, 20), { col: [1, 0.4, 0.05], add: 1, soft: h * 0.4, a1: 0.45 * a });
  P.line(closed(morph(1, 0, h)), Array(FIGE.length + 1).fill(h * 0.07), [1.4, 0.6, 0.08], { add: 0.7, soft: h * 0.05, a1: 0.7 * a });
}
function pool(P, a) {
  if (a <= 0) return;
  P.fill(C.ring(PUP[0], PUP[1] + 4, 96, 0.7, 24), { col: [1, 0.5, 0.1], add: 1, soft: 50, a1: 0.6 * a });
  P.fill(C.ring(PUP[0], PUP[1] + 2, 66, 0.82, 24), { col: [2.2, 1.6, 0.7], a1: a, soft: 14 });
}
const embers = (F, t, k = 1) => F.sky("EMBERS", { t, a: "#ff6a1c", k, blend: "add" });
const flames = (F, t, x, y, w, h, k = 1, cam = {}) => F.sky("FIRE", { t, b: [x, y, w, h], k, ...cam, blend: "over" });

// ---- the shots, in order: [start, draw] -------------------------------------------------------------------------------------------
const SHOTS = [
  // the pup at rest; the world turns, the ground splits under it, and it stands up out of the fire as someone else
  [0, (F, t) => {
    const k = smooth(0.85, 1.55, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 540, k), zoom: mix(1, 2.5, k) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#ff5a10", aa: 1.05 * smooth(0.8, 1.35, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
    const g = outCubic(ramp(0.9, 1.3, t));
    // the plate's own pup stays until fire is over it; then the outline grows into his, face and all, and a torn flame wipes it off
    const u = ramp(1.17, 1.37, twos(t, 24)), wipe = mix(FEET + 24, FEET - 272, ramp(1.38, 1.5, t));
    F.cels((P) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, r = 150 + 130 * hash(i); fissure(P, zig(PUP[0], FEET - 6, PUP[0] + r * Math.cos(a) * 1.25, FEET - 6 + r * Math.sin(a) * 0.42, 6, 26, i * 9), 6, g); } }, cam);
    if (t > 0.98) flames(F, t, PUP[0], FEET + 4, 92, 330 * outCubic(ramp(0.98, 1.3, t)), 1 - 0.55 * smooth(1.4, 1.65, t), cam);
    if (t > 1.02 && t < 1.3) flames(F, t + 5, PUP[0] - 4, FEET + 16, 62, 170 * outCubic(ramp(1.02, 1.15, t)), 1, cam);
    F.cels((P) => {
      if (t >= 1.17 && t < 1.38) { const v = smooth(0, 1, u), q = morph(v, 0, 250); P.fill(q, { col: v < 0.3 ? "#eaf2fc" : v < 0.7 ? [1.5, 1.1, 0.55] : "#3a1408", col2: v < 0.7 ? "#ffd07a" : "#8a3410", grad: [640, FEET, 640, FEET - 250] }); edge(P, q); features(P, v); }
      if (t >= 1.38) {
        pool(P, 1); halo(P, 250, 1); C.figure(P, t, { x: PUP[0], y: FEET, h: 250, expression: "power" });
        if (t < 1.5) {
          P.fill(morph(1, 0, 256), { col: "#3a1408", col2: "#8a3410", grad: [640, FEET, 640, FEET - 250], clip: above(wipe, t), ink: C.INK, inkW: 4, rim: [2.4, 1.3, 0.3], rimW: 7 });
          if (wipe > 462) features(P, 1);
          torn(P, wipe, t);
        }
      }
      burst(P, t - 1.5, PUP[0], FEET - 130, 40, 300, [2.2, 0.9, 0.1], 5);
    }, cam);
    embers(F, t, smooth(0.9, 1.4, t));
    return { bloom: 0.9 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1, knee: mix(1.05, 0.75, k), flash: t >= 1.5 && t < 1.542 ? 0.35 : 0, flashC: [1, 0.9, 0.7] };
  }],
  // the harbour under the wall: he stands on the dry bed, looking up
  [1.7, (F, t) => {
    const u = smooth(1.7, 3.55, t), cam = { x: 640, y: mix(468, 300, u), zoom: mix(1.14, 1.0, u) };
    F.sky("DUSK", { t, b: [930, 112, 440, 58], ...cam });
    F.cels((P) => {
      gulls(P, t, 420, 70, 9);
      seawall(P, -90, 220, 540, 84);
      P.fill(C.ring(640, 224, 420, 0.3, 28), { col: [1, 0.62, 0.18], add: 1, soft: 150, a1: 0.45 });
      spill(P, t, 220, 8);
      buttresses(P, [170, 505, 850, 1190], 220, 545);
      houses(P, 532, 22, 0.55, 3, "#56202a", "#e2602a", [1.7, 0.85, 0.2]);
    }, cam);
    F.sky("MIST", { t, a: "#e8742a", aa: 0.85, b: [0, 0, 515, 1.1], ...cam, blend: "over" });
    F.cels((P) => {
      mud(P, 560, "#5c2416");
      P.fill(poly([[560, 556], [720, 556], [900, 760], [380, 760]]), { col: [1, 0.5, 0.14], add: 1, soft: 40, a1: 0.28 });
      crane(P, 1010, 600, 1.6);
      P.fill(C.ring(640, 690, 330, 0.2, 28), { col: [1, 0.45, 0.1], add: 1, soft: 110, a1: 0.35 });
      boat(P, 915, 628, 0.95, 0.22); boat(P, 372, 600, 0.62, -0.3);
      houses(P, 628, 3, 1.35, 77, "#24090f", "#ff8a30", [2, 1.0, 0.25], -150, 330);
      houses(P, 640, 3, 1.35, 31, "#24090f", "#ff8a30", [2, 1.0, 0.25], 1010, 1480);
      for (let i = 0; i < 7; i++) { const x = 250 + 135 * i + 40 * hash(i), y = 682 + 36 * hash(i + 4); if (Math.abs(x - 640) > 130) P.line([[x, y], [x + 4, y - 36 - 22 * hash(i + 2)]], [13, 11], "#1a070a"); }
      smoke(P, t, 90, 470, 1, 4);
      P.fill(C.ring(636, 668, 110, 0.14, 20), { col: "#0a0204", a1: 0.8, soft: 10 });
      P.fill(C.ring(640, 560, 150, 1.2, 24), { col: [1, 0.55, 0.15], add: 1, soft: 120, a1: 0.5 });
      C.figure(P, twos(t), { x: 640, y: 668, h: 336, back: true, wind: 1.8 });
    }, cam);
    embers(F, t, 0.5);
    return { bloom: 0.6, bars: 0.06 };
  }],
  // the eyes, very close. Stillness, then they open
  [3.6, (F, t) => {
    const d = twos(t), open = 0.12 + 0.88 * outBack(ramp(3.95, 4.2, d)), cam = { x: 640, y: 198, zoom: mix(3.75, 4.3, outCubic(ramp(3.6, 4.7, t))), roll: -0.05 };
    F.sky("DUSK", { t, b: [430, 300, 460, 70], zoom: 1.6, y: 260 });
    F.cels((P) => C.bust(P, d, { expression: "power", noFist: true, open, glow: 0.4 + 2.2 * smooth(4.0, 4.25, t) - 0.5 * ramp(4.25, 4.7, t), yaw: 0.1, wind: 0.5 + 2 * smooth(4.0, 4.3, t) }), cam);
    embers(F, t, 0.8);
    return { bars: 0.13, bloom: 0.8 + 0.5 * Math.exp(-Math.abs(t - 4.2) * 7) };
  }],
  // the iron fist goes back, waits, and comes into his own chest
  [4.7, (F, t) => {
    const hit = 5.66, a = t - hit, wind = ramp(4.7, 5.35, t), s = inCubic(ramp(5.52, hit, t));
    const cam = { x: mix(700, 668, outCubic(wind)) + 4 * s, y: mix(380, 368, wind) + (a >= 0.115 ? 58 : 0), zoom: (mix(1.0, 0.93, outCubic(wind)) + (a > 0 ? 0.14 * Math.exp(-a * 4) : 0)) * (a >= 0.115 ? 0.92 : 1), roll: -0.07 + 0.05 * s };
    if (a >= 0.035 && a < 0.115) { F.cels((P) => impactCel(P, a >= 0.075)); return { bars: 0.09, bloom: 0.25, grain: 0.02 }; }
    F.sky("DUSK", { t, b: [230, 250, 520, 120], zoom: 1.1 });
    F.cels((P) => { seawall(P, -130, 430, 900, 150); }, { ...cam, zoom: cam.zoom * 0.98 });
    if (a > 0) flames(F, t, 660, 800, 520, 560 * outCubic(a * 3), 0.9);
    // the fist bounces off the iron and settles; the chest gives
    const b = Math.max(0, a - 0.1), rebound = a > 0.1 ? 0.34 * Math.exp(-b * 6) * Math.sin(Math.min(b * 15, 3.1416)) : 0, recoil = a > 0 ? Math.exp(-b * 8) * (a > 0.1 ? 1 : 0.4) : 0;
    F.cels((P) => {
      if (s <= 0) for (let i = 0; i < 26; i++) { const u = (t * 1.5 + hash(i)) % 1, ang = hash(i + 7) * 6.283, r = 330 * (1 - u) + 50; P.line([[640 + Math.cos(ang) * r, 640 + Math.sin(ang) * r * 0.8], [640 + Math.cos(ang) * (r - 30 * u), 640 + Math.sin(ang) * (r - 30 * u) * 0.8]], [0, 5 * u, 0], [2.2, 0.9, 0.15]); }
      C.bust(P, a < 0 && s <= 0 ? twos(t) : t, { expression: a > 0.05 ? "shout" : "power", strike: s - rebound, recoil, wave: ramp(0.08, 0.5, a), charge: a >= 0 ? 1 : 0.2 + 0.6 * wind, crack: a >= 0 ? outCubic(a * 6) * (0.75 + 0.7 * ramp(0.1, 0.45, a)) : 0, wind: a > 0 ? 3 : 1, pitch: a > 0 ? -0.06 - 0.05 * recoil : 0.05 });
      burst(P, a, 670, 620, 46, 640, [2.4, 1.1, 0.15], 11);
    }, cam);
    if (s > 0.02 && a < 0.35) F.sky("SPEED", { t, a: "#ffd08a", aa: a < 0 ? 0.6 : 0.9, b: [660, 620, 0.45, 0], blend: "over" });
    embers(F, t, 0.6 + wind);
    return { bars: 0.09, flash: a >= 0 && a < 0.035 ? 0.9 : 0, zoomBlur: a > 0 ? 0.14 * Math.exp(-a * 8) : 0, zoomAt: [0.52, 0.2], bloom: 0.9 };
  }],
  // the square splits from his feet to the wall; the fire comes up and something with it
  [6.2, (F, t) => {
    const a = t - 6.2, cam = { x: 640, y: 372, zoom: mix(1.12, 1.04, outCubic(a / 1.4)), roll: -0.085 }, rise = outCubic(ramp(6.4, 7.75, t));
    F.sky("DUSK", { t, b: [1120, 190, 420, 50], ...cam });
    F.cels((P) => {
      seawall(P, -130, 170, 440, 70);
      houses(P, 446, 13, 0.8, 21, "#321018", "#e2602a", [1.7, 0.85, 0.2]);
      P.fill([[-90, 440, 1], [1370, 420, 1], [1370, 820, 1], [-90, 820, 1]], { col: "#4a1c14", col2: "#22090a", grad: [640, 440, 640, 700], tex: 0.8, ink: C.INK, inkW: 3, step: 30 });
    }, cam);
    flames(F, t, 720, 520, 390, 300 * outCubic(a * 1.6), 1, cam);
    F.cels((P) => {
      for (let i = 0; i < 24; i++) { // flung cobbles, behind the giant: ragged, many sizes, each dragging its smear
        const age = a - 0.02 * (i % 9), h = hash(i + 100), vx = (hash(i + 9) - 0.5) * 620, v = 500 + 500 * h, X = 720 + (hash(i + 7) - 0.5) * 460 + vx * age, Y = 520 - v * age + 620 * age * age, r = 7 + 30 * h * h * h;
        if (age <= 0 || Y > 560) continue;
        const q = Array.from({ length: 5 }, (_, j) => { const an = j * 1.257 + age * 9 * (h - 0.5), k = r * (0.3 + 1.2 * hash(i * 6 + j)); return [X + k * Math.cos(an), Y + k * Math.sin(an) * 0.8, 1]; });
        P.line([[X - vx * 0.09, Y - (1240 * age - v) * 0.09], [X, Y]], [0, r * 1.4], "#6a2a18", { a1: 0.55, soft: 3 });
        P.fill(q, { col: ["#3c1612", "#54221a", "#2a0e10"][i % 3], ink: C.INK, inkW: 2.6, rim: "#ff9a3a", rimW: 4, rimDir: [0, 1] });
      }
      if (t > 6.4) colossus(P, twos(t), { x: 735, y: mix(1180, 760, rise), h: 640, expression: "calm", handL: "brace", handR: "brace" });
    }, cam);
    flames(F, t + 3, 720, 566, 420, 84 * outCubic(a * 2), 0.9, cam);
    F.cels((P) => {
      // the near ground, its lip broken upward around the hole
      const lip = [[-90, 560, 1], [260, 556, 1], [380, 530, 1], [430, 580, 1], [520, 548, 1], [600, 600, 1], [700, 566, 1], [800, 606, 1], [880, 552, 1], [960, 584, 1], [1040, 528, 1], [1150, 560, 1], [1370, 536, 1]];
      P.fill([...lip, [1370, 820, 1], [-90, 820, 1]], { col: "#35120f", col2: "#130507", grad: [700, 540, 500, 760], ink: C.INK, inkW: 5, rim: "#ff8a26", rimW: 12, rimDir: [0, -1], tex: 0.8, step: 30 });
      for (let r = 0; r < 4; r++) P.line([[-90, 610 + r * r * 14 + r * 18], [640, 640 + r * r * 16 + r * 18], [1370, 596 + r * r * 14 + r * 18]], [3, 4, 3], "#140507");
      for (let i = 0; i < 15; i++) P.line([[640 + (i - 7) * 70, 610], [640 + (i - 7) * 190, 820]], [2, 6], "#140507");
      fissure(P, zig(330, 676, 700, 570, 9, 44, 31), 13, outCubic(a * 3));
      for (let i = 0; i < 6; i++) fissure(P, zig(600 + 46 * i, 588 + 12 * (i % 2), 60 + 240 * i, 700 + 90 * hash(i), 6, 40, i * 13), 7, outCubic(a * 2.4 - 0.2));
      P.fill(C.ring(300, 628, 92, 0.16, 18), { col: "#0a0204", a1: 0.8, soft: 10 });
      C.figure(P, twos(t), { x: 300, y: 626, h: 270, expression: "power", brace: true, charge: 1, wind: 3, yaw: 0.25 });
    }, cam);
    embers(F, t, 1.5);
    return { bloom: 1, bars: 0.07 };
  }],
  // worm's eye from behind the small figure: the giant stands up off centre, the whole wall no higher than its waist
  [7.6, (F, t) => {
    const up = ramp(7.6, 8.8, t), a = t - 8.8, e = smooth(0, 1, up);
    const cam = { x: 640, y: mix(392, 360, e), zoom: mix(1.16, 0.92, e), roll: 0.07 };
    F.sky("DUSK", { t, b: [150, 170, 610, 66], ...cam });
    // seen from below: the courses close in toward the top
    const lean = (x, y) => [640 + (x - 640) * (1 - 0.17 * clamp((690 - y) / 380, 0, 1.2)), y];
    const gx = 810, look = (x, y) => [gx + (x - gx) * (1.2 - 0.46 * clamp((720 - y) / 660, 0, 1.1)), y];
    // both fists go up and come down on the top of the wall at 8.8
    const rear = outCubic(ramp(8.3, 8.62, t)), slam = inCubic(ramp(8.68, 8.8, t)), hx = mix(mix(430, 330, rear), 480, slam), hy = mix(mix(-80, -1150, rear), -690, slam);
    const giant = { x: gx, y: mix(1200, 738, outCubic(up)), h: 655, expression: a > 0 ? "shout" : "calm", yaw: -0.22, pitch: a > 0 ? 0.08 : 0.18, handL: [-hx, hy], handR: [hx, hy], elbowsUp: t > 8.3 };
    const hits = colossusHands({ ...giant, y: 738 }).map(([x, y, ux, uy]) => look(x + ux * 70, y + uy * 70));
    F.cels((P) => {
      gulls(P, t * 2, 330, 120, 8);
      P.with(lean, () => { seawall(P, -460, 318, 690, 84, 1760); spill(P, t, 320, 21); buttresses(P, [-20, 300, 570, 1110, 1390], 318, 690); });
      if (a > 0) for (const [i, [px]] of hits.entries()) for (let j = 0; j < 3; j++) fissure(P, zig(px + (j - 1) * 30, 322, px + (j - 1) * 120 + (i ? 30 : -30), 470 + 70 * hash(i * 3 + j), 7, 46, i * 40 + j * 9), 8, outCubic(a * 7));
    }, cam);
    flames(F, t, gx, 694, 380, 190 * (1 - 0.4 * ramp(8.8, 9.3, t)), 0.95, cam);
    F.cels((P) => P.with(look, () => colossus(P, a > 0 ? t : twos(t), giant)), cam);
    if (a >= 0) F.cels((P) => {
      for (const [i, [px]] of hits.entries()) {
        C.cracks(P, px, 330, 210, outCubic(a * 9 + 0.3) * (1 - ramp(0.25, 0.55, a)), i + 4);
        burst(P, a, px, 320, 22, 620, "#ffb060", i * 50);
        for (let j = 0; j < 7; j++) { const h = hash(i * 20 + j), X = px + (h - 0.5) * 520 * a, Y = 322 - (260 + 380 * hash(j + i * 7)) * a + 900 * a * a; block(P, X - 24, Y - 15, 48 + 20 * h, 30 + 12 * h, j + i, { a: (h - 0.5) * 12 * a, ink: 3 }); P.fill(C.ring(px + 190 * (hash(j + 3) - 0.5) * (0.5 + a * 3), 330 - 90 * a * hash(j + i), 16 + 120 * a * (0.4 + hash(j + 5)), 0.7), { col: "#e0a066", a1: 0.75 * (1 - ramp(0.2, 0.55, a)), soft: 12 }); }
      }
    }, cam);
    flames(F, t + 2, gx, 706, 430, 70, 0.9, cam);
    F.cels((P) => {
      houses(P, 672, 22, 0.42, 51, "#22090f", "#ff8a30", [2, 1.0, 0.25]);
      mud(P, 678, "#1c080a");
      if (a > 0) for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, d = (130 + 620 * hash(i)) * outCubic(a * 2); P.fill(C.ring(gx + s * d, 686 - 34 * hash(i + 3), 28 + 70 * hash(i + 9) * outCubic(a * 2), 0.7), { col: "#c9764a", a1: 0.75 * (1 - ramp(0.15, 0.55, a)), soft: 14 }); }
      // the quay rock under him, running out of the frame
      P.fill(poly([[-200, 640], [40, 604], [150, 616], [276, 600], [372, 632], [404, 672], [498, 698], [552, 860], [-200, 860]]), { col: "#2c1012", col2: "#0e0406", grad: [200, 600, 200, 740], ink: C.INK, inkW: 6, rim: "#ff9a3a", rimW: 11, rimDir: [0.3, -1], tex: 0.8, step: 30 });
      for (const q of [[[150, 600], [172, 660], [142, 760]], [[262, 588], [300, 668], [380, 700], [420, 780]], [[-40, 650], [50, 690], [40, 780]]]) P.line(q, [2, 7, 2], "#0a0204");
      P.fill(C.ring(236, 618, 96, 0.16, 16), { col: "#0a0204", a1: 0.85, soft: 8 });
      C.figure(P, twos(t), { x: 232, y: 620, h: 272, back: true, wind: 2.6 });
    }, cam);
    embers(F, t, 1.3);
    return { flash: a >= 0 && a < 0.04 ? 0.7 : 0, flashC: [1, 0.85, 0.6], zoomBlur: a > 0 ? 0.07 * Math.exp(-a * 9) : 0, zoomAt: [0.62, 0.65], bloom: 0.8, bars: 0.04 };
  }],
  // its face: the furnace
  [9.35, (F, t) => {
    const a = t - 9.35, cam = { x: 668, y: 356, zoom: mix(1.0, 1.1, outCubic(a / 0.55)), roll: 0.09 };
    F.sky("DUSK", { t, b: [180, 420, 620, 130], y: 330, zoom: 1.2 });
    F.cels((P) => colossus(P, twos(t), { x: 690, y: 1850, h: 1800, expression: "shout", yaw: -0.3, pitch: -0.04 }), cam);
    F.sky("SPEED", { t, a: "#ffb060", aa: 0.55, b: [640, 420, 0.7, 0], blend: "over" });
    embers(F, t, 1.6);
    return { bars: 0.12, bloom: 1.1 };
  }],
  // block by block, seen along the wall; behind every hole, the sea's light
  [9.9, (F, t) => {
    const a = t - 9.9, blow = 11.15, cam = { x: 640 + 12 * a, y: 352, zoom: mix(1.02, 1.08, a / 1.65), roll: -0.03 };
    const persp = (x, y) => { const k = 1 / (1 - 0.34 * ((x - 640) / 640)); return [640 + (x - 640) * k, 372 + (y - 372) * k, k]; };
    F.sky("GOLD", { t, b: [430, 318, 74, 1 + 0.25 * smooth(blow, 11.45, t)], ...cam });
    const W = 126, H = 70, X0 = -250, Y0 = 122, COLS = 11, ROWS = 8;
    const at = (r, c) => [X0 + c * W + (r % 2) * (W / 2) + W / 2, Y0 + r * H + H / 2], mid = (r, c) => persp(...at(r, c));
    const ONE = 10.05, TWO = 10.42, HOLD = 0.2, sweepX = (T) => mix(940, 100, ramp(10.72, 10.94, T));
    // when a stone leaves and how: 0 gripped, 1 falls with the stone under it, 2 swept off by the backhand, 3 brought down by the blow
    const gone = (r, c) => {
      const [mx] = mid(r, c);
      if (r === 0 && c === 6) return [ONE, 0];
      if ((r === 1 || r === 2) && (c === 6 || c === 7)) return [TWO, 0];
      if (r === 0 && (c === 5 || c === 7)) return [ONE + 0.12, 1];
      if (r <= 2) return [10.72 + 0.22 * ramp(940, 100, mx), 2];
      return r < ROWS - 1 ? [blow + 0.3 * ramp(-150, 1350, mx) + 0.012 * (ROWS - r), 3] : [1e9, 3];
    };
    const state = (r, c) => {
      const [T, how] = gone(r, c), age = t - T, h = hash(r * 13 + c * 5);
      if (age < 0) return {};
      if (how === 0 || age > (how === 1 ? 0.7 : 0.42)) return null;
      if (how === 2) return { dx: -(700 + 500 * h) * age, dy: -(120 + 260 * h) * age + 1500 * age * age, a: -(3 + 6 * h) * age };
      return { dx: (h - 0.5) * 260 * age, dy: (how === 3 ? 260 : 60) * age + (how === 3 ? 3000 : 1500) * age * age, a: (h - 0.5) * 5 * age };
    };
    F.cels((P) => {
      P.with(persp, () => courses(P, X0, Y0, COLS, ROWS, W, H, state));
      // the sea's light through the breach the blow opens
      if (t > blow) { const g = outCubic(ramp(blow, 11.4, t)); P.fill(C.ring(420, 380, 160 + 520 * g, 0.55, 28), { col: [1, 0.68, 0.24], add: 1, soft: 160, a1: 0.55 * g }); }
    }, cam);
    // he steps across for the two-handed pull, and after the blow stands back out of the way of the fall
    const d = twos(t, 24), h = 1000, y = 1010, x = mix(1085, 900, smooth(10.22, 10.4, d) * (1 - smooth(10.62, 10.76, d))) + 250 * smooth(11.2, 11.36, d);
    const wrist = (side, X, Y, gx) => colossusHands({ x: gx, y, h, handL: [X - gx, Y - y], handR: [X - gx, Y - y] })[side];
    // the hand's own length lies beyond the wrist, along the forearm, so the wrist stops short of what it takes by that much
    const short = (side, T, by, gx = 1085) => { let p = T; for (let i = 0; i < 6; i++) { const [, , ux, uy] = wrist(side, ...p, gx); p = [mix(p[0], T[0] - ux * by, 0.6), mix(p[1], T[1] - uy * by, 0.6)]; } return p; };
    const chunk = persp(X0 + 5.3 * W, Y0 + 2 * H), one = mid(0, 6);
    const walk = (way) => { let n = 0; while (n < way.length - 2 && d > way[n + 1][0]) n++; const [t0, p0] = way[n], [t1, p1, hard] = way[n + 1], e = (hard ? inCubic : (u) => smooth(0, 1, u))(ramp(t0, t1, d)); return [mix(p0[0], p1[0], e), mix(p0[1], p1[1], e)]; };
    const L = walk([[9.9, [700, 420]], [ONE, short(0, one, 130)], [ONE + HOLD, [600, 430]], [TWO, short(0, [chunk[0] - 155, chunk[1] + 40], 90, 900)], [TWO + HOLD, [360, 520]], [10.72, [930, 220]], [10.94, [260, 250]], [11.06, [480, 40]], [blow, [330, 420], true], [11.34, [640, 760]], [11.55, [650, 780]]]);
    const R = walk([[9.9, [1300, 640]], [10.22, [1300, 640]], [TWO, short(1, [chunk[0] + 155, chunk[1] + 40], 90, 900)], [TWO + HOLD, [930, 560]], [10.8, [1330, 600]], [10.98, [1200, 520]], [11.06, [1010, 40]], [blow, [850, 420], true], [11.34, [1340, 700]], [11.55, [1360, 720]]]);
    const one_ = d >= ONE - 0.02 && d < ONE + HOLD, two_ = d >= TWO - 0.02 && d < TWO + HOLD;
    const giant = { x, y, h, expression: "shout", yaw: -0.32, pitch: d > blow ? 0.1 : 0.03, handL: [L[0] - x, L[1] - y], handR: [R[0] - x, R[1] - y], elbowsUp: d > 10.98, open: [one_ || two_, two_] };
    F.cels((P) => colossus(P, twos(t), giant), cam);
    F.cels((P) => {
      const hands = colossusHands(giant), [mx, my, mk] = one, w = W * mk * 1.5, hh = H * mk * 1.9;
      // a gripped stone: palm and fingers behind it, the thumb across its near face
      if (one_) {
        const [gx, gy, ux, uy] = hands[0], bx = gx + ux * 130, by = gy + uy * 130, u = ramp(ONE, ONE + HOLD, d);
        gripPalm(P, gx, gy, ux, uy, 1);
        block(P, bx - w / 2, by - hh / 2, w, hh, 6, { a: -0.2 + 0.4 * u, k: 1 + 0.14 * u, ink: 8, col: "#96594a" });
        gripThumb(P, gx, gy, ux, uy, 1);
      }
      // two-handed: a slab of four stones torn out between both fists
      const slab = (cx, cy, k, an) => { const bw = W * chunk[2] * k * 1.15, bh = H * chunk[2] * k * 1.15, c = Math.cos(an), sn = Math.sin(an); for (const [i, j] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) { const u = (i + 0.5) * bw, v = (j + 0.5) * bh; block(P, cx + u * c - v * sn - bw / 2, cy + u * sn + v * c - bh / 2, bw, bh, 33 + i * 3 + j, { a: an, ink: 7, col: (i + j) % 2 ? "#96594a" : "#83504a" }); } };
      if (two_) {
        const u = ramp(TWO, TWO + HOLD, d), cx = (hands[0][0] + hands[0][2] * 100 + hands[1][0] + hands[1][2] * 100) / 2, cy = (hands[0][1] + hands[0][3] * 100 + hands[1][1] + hands[1][3] * 100) / 2;
        for (const i of [0, 1]) gripPalm(P, ...hands[i], i ? -1 : 1);
        slab(cx, cy, 0.95 + 0.1 * u, -0.12 * u);
        for (const i of [0, 1]) gripThumb(P, ...hands[i], i ? -1 : 1);
      }
      // thrown
      const fly = (g, from, draw) => { const age = d - g - HOLD; if (age < 0 || age > 0.5) return; const X = from[0] - 60 - 620 * age, Y = from[1] - 160 * age + 1700 * age * age; P.line([[from[0], from[1]], [X + 40, Y]], [0, 34 * (1 - age / 0.5), 0], [2.2, 1.3, 0.4], { a1: 0.5 }); draw(X, Y, age); };
      fly(ONE, [600, 470], (X, Y, age) => block(P, X - w / 2, Y - hh / 2, w, hh, 6, { a: 0.25 + 5 * age, k: 1.14 + 0.9 * age, ink: 5, col: "#83504a" }));
      fly(TWO, [chunk[0] - 40, 520], (X, Y, age) => slab(X, Y, 1.05 + 0.7 * age, -0.12 - 3 * age));
      // the backhand's arc, and the double blow's
      if (d >= 10.74 && d < 11.02) P.line([[940, 190], [(940 + sweepX(d)) / 2, 160], [sweepX(d) + 40, 215]], [0, 70 * (1 - ramp(10.92, 11.02, d)), 0], [2.4, 1.5, 0.5], { add: 0.5, soft: 14, a1: 0.8 });
      for (const [T, px, py] of [[ONE, mx, my], [TWO, chunk[0], chunk[1]], [blow, 330, 400], [blow + 0.02, 850, 400]]) {
        const age = d - T;
        if (age < 0 || age > 0.36) continue;
        burst(P, age, px, py, T >= blow ? 30 : 16, T >= blow ? 800 : 420, "#ffb060", Math.floor(px));
        if (T >= blow) C.cracks(P, px, py, 260, 1 - ramp(0.1, 0.36, age), px);
        for (let i = 0; i < 6; i++) P.fill(C.ring(px + 180 * (hash(i + T) - 0.5) * (0.4 + age * 3), py + 80 * (hash(i + 9) - 0.5), 18 + 130 * age * hash(i + 2), 0.75), { col: "#e0a066", a1: 0.7 * (1 - age / 0.36), soft: 12 });
      }
      // dust running along the foot of the wall as it comes down, left to right
      if (t > blow) for (let i = 0; i < 16; i++) { const px = -40 + 90 * i, age = t - blow - 0.24 * ramp(-150, 1350, px) - 0.08; if (age > 0) P.fill(C.ring(px, 640 - 260 * age * hash(i + 3), 40 + 240 * age * (0.5 + hash(i)), 0.7), { col: "#d89258", a1: 0.8 * (1 - ramp(0.15, 0.5, age)), soft: 20 }); }
      houses(P, 706, 14, 0.8, 90, "#1a080d", "#ffb040", [2, 1.0, 0.25]);
    }, cam);
    if (t > 10.72 && t < 10.98) F.sky("SPEED", { t, a: "#ffd890", aa: 0.6, b: [260, 230, 0.6, 0], blend: "over" });
    embers(F, t, 1);
    return { bloom: 0.75, bars: 0.07, flash: t >= blow && t < blow + 0.04 ? 0.75 : 0, flashC: [1, 0.88, 0.6], zoomBlur: t > blow ? 0.1 * Math.exp(-(t - blow) * 9) : 0, zoomAt: [0.4, 0.5] };
  }],
  // the block of 4,096 by 4,096 stones: both fists, and one line is left
  [11.55, (F, t) => {
    const hit = 11.9, a = t - hit, N = 22, S = 16, X = 640 - (N * S) / 2, Y = 294, BASE = Y + (N - 1) * S, D = 40;
    const cam = { x: 640, y: mix(348, 360, ramp(11.55, 13.1, t)), zoom: a < 0 ? mix(1.0, 1.06, ramp(11.55, hit, t)) : mix(1.14, 1.0, outCubic(a * 1.4)) };
    F.sky("GOLD", { t, b: [640, BASE - 40, mix(20, 96, smooth(12.0, 13.0, t)), a < 0 ? 0.62 : mix(0.8, 1.05, smooth(0.1, 1.0, a))], ...cam });
    const lift = a < 0 ? outCubic(ramp(11.55, 11.74, t)) * (1 - inCubic(ramp(11.76, hit, t))) : 0;
    // half the collapse is over in the first 0.15 s; the hit frame already shows the dent
    const press = (d) => (a < 0 ? 0 : outCubic(ramp(-0.03, 0.74, a - d))), top = mix(Y, BASE, press(0));
    // right after the blow the hands drive out past both edges, so nothing stands between us and the collapse
    const out = outCubic(ramp(0.02, 0.15, a)), hy = mix(mix((top - 940) / 0.94 - 108, -1120, lift), -720, out), hx = mix(mix(122, 420, lift), 480, out);
    const gone = smooth(0.2, 0.56, a);
    const giant = { x: 640, y: 940 + 1100 * inCubic(gone), h: 940, elbowsUp: true, expression: "shout", pitch: a > 0 ? 0.1 : -0.06, handL: [-hx, hy], handR: [hx, hy] };
    if (a >= 0.035 && a < 0.115) { F.cels((P) => impactSquare(P, a >= 0.075)); return { bars: 0.06, bloom: 0.25, grain: 0.02 }; }
    const gt = a < 0 ? t : twos(t);
    if (gone < 1) F.cels((P) => colossus(P, gt, giant), cam);
    F.cels((P) => {
      // the block has a top and a side: the faces fold down with the courses
      if (press(0) < 1) {
        const face = (q, col) => P.fill(poly(q), { col, ink: C.INK, inkW: 5, rim: [2.1, 1.4, 0.5], rimW: 6, rimDir: [0.6, -0.8], tex: 0.7, step: 30 });
        face([[X, top], [X + D, top - D * 0.7], [X + N * S + D, top - D * 0.7], [X + N * S, top]], "#d99560");
        face([[X + N * S, top], [X + N * S + D, top - D * 0.7], [X + N * S + D, BASE + S - D * 0.7], [X + N * S, BASE + S]], "#4a1e22");
        for (let c = 1; c < 8; c++) P.line([[X + (c * N * S) / 8, top], [X + (c * N * S) / 8 + D, top - D * 0.7]], [2.5, 2.5], C.INK);
        P.line([[X + D / 2, top - D * 0.35], [X + N * S + D / 2, top - D * 0.35]], [2.5, 2.5], C.INK);
        for (let r = 1; r < 14; r++) { const y = mix(top, BASE + S, r / 14); P.line([[X + N * S, y], [X + N * S + D, y - D * 0.7]], [2.5, 2.5], C.INK); }
        P.fill(rect(X - 3, top, N * S + 6, BASE + S - top), { col: "#2a0c0e", ink: C.INK, inkW: 4, step: 30 });
      }
      for (let r = 0; r < (a > 0.6 ? N - 1 : N); r++) for (let c = 0; c < N; c++) {
        const i = r * N + c, x = X + c * S, y = Y + r * S, h = hash(i + 1), deep = hash(i + 8);
        // stones stand at different depths: proud ones lit and casting down, sunk ones dark
        const proud = deep > 0.86, o = { detail: false, ink: 1.6, col: proud ? "#e0a064" : deep < 0.16 ? "#5c2a2c" : ["#b4654a", "#96503f", "#a85a44", "#c97c52"][Math.floor(hash(i) * 4)] };
        const p = r === N - 1 ? 0 : press(0.05 * h), dent = a < 0 ? 0 : 30 * (1 - r / N) * (Math.exp(-(((c - 2) / 3) ** 2)) + Math.exp(-(((c - 19) / 3) ** 2))) * (1 - p);
        if (p < 1) {
          if (proud) block(P, x + 3, mix(y, BASE, p) + 4 + dent, S, S * (1 - 0.7 * p), i, { detail: false, ink: 0, col: "#1c0608" });
          block(P, x - (proud ? 2 : 0), mix(y, BASE, p) - (proud ? 2 : 0) + dent, S, S * (1 - 0.7 * p), i, o);
        }
        // some are squeezed out sideways and thrown
        const age = a - 0.03 - 0.3 * hash(i + 70);
        if (hash(i + 33) > 0.86 && age > 0 && age < 0.55) { const side = c < N / 2 ? -1 : 1; block(P, x + side * (260 + 420 * h) * age, mix(y, BASE, press(0.05 * h)) - (160 + 260 * h) * age + 1100 * age * age, S, S, i, { ...o, a: (h - 0.5) * 14 * age, k: 1.3 - age }); }
      }
    }, cam);
    // the fists again, over the block: they are on its top edge
    if (a < 0.12) F.cels((P) => colossus(P, gt, { ...giant, fistsOnly: true }), cam);
    F.cels((P) => {
      if (a >= 0 && a < 0.5) for (const sx of [X + 56, X + N * S - 56]) { C.cracks(P, sx, top + 8, 190 * (1 - a), outCubic(a * 8 + 0.4) * (1 - ramp(0.25, 0.5, a)), sx); burst(P, a, sx, top, 18, 620, [2.3, 1.5, 0.5], sx); }
      // what stays: a low bank of crushed stone, and the one line of trees standing on it
      const g = smooth(0.42, 0.72, a), bank = (x) => BASE + 8 + 11 * Math.sin(x * 0.011 + 1) + 6 * Math.sin(x * 0.037) + 40 * (1 - g);
      if (g > 0) {
        const xs = Array.from({ length: 46 }, (_, i) => -100 + i * 33);
        P.fill([...xs.map((x, i) => [x, bank(x) - 9 * hash(i + 4), i % 3 ? 0 : 1]), [1420, BASE + 70, 1], [-100, BASE + 70, 1]], { col: "#5a2a2c", col2: "#220a10", grad: [640, BASE, 640, BASE + 60], a1: g, ink: C.INK, inkA: g, inkW: 4, rim: [2.0, 1.3, 0.45], rimW: 7, rimDir: [0, -1], tex: 0.8, step: 16 });
        for (let i = 0; i < 34; i++) { const x = 1360 * hash(i + 201) - 40, w = 12 + 22 * hash(i + 7); block(P, x, bank(x) - w * 0.35 + 18 * hash(i + 9), w, w * 0.62, i, { a: (hash(i + 3) - 0.5) * 1.6, ink: 2, detail: false }); }
      }
      for (let i = 0; i < 52; i++) { const x = -40 + 26 * i + 16 * (hash(i + 61) - 0.5); trees(P, x, x + 26, bank(x) - 3, 1, 0.8 + 0.8 * hash(i + 13), a - 0.62, t + i); }
      for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, d = (60 + 520 * hash(i + 4)) * outCubic(a * 1.8); if (a > 0.12) P.fill(C.ring(640 + s * d, BASE + 40 - 40 * hash(i), 24 + 56 * hash(i + 8) * outCubic(a * 1.5), 0.7), { col: "#d89258", a1: 0.8 * (1 - ramp(0.4, 0.9, a)), soft: 12 }); }
      burst(P, a, 640, Y + 20, 34, 760, [2.3, 1.5, 0.5], 21);
    }, cam);
    F.cels((P) => houses(P, 752, 19, 0.66, 140, "#1a080d", "#ffb040", [2, 1.0, 0.25]), cam);
    if (a < 0) F.sky("SPEED", { t, a: "#fff0c0", aa: 0.5 * ramp(11.75, hit, t), b: [640, 200, 0.45, 0], blend: "over" });
    embers(F, t, 1);
    return { flash: a >= 0 && a < 0.035 ? 0.9 : 0, zoomBlur: a > 0 ? 0.12 * Math.exp(-a * 7) : 0, zoomAt: [0.5, 0.75], bloom: 0.75 };
  }],
  // the sea comes in gold
  [13.15, (F, t) => {
    const a = t - 13.15, cam = { x: mix(560, 690, a / 1.6), y: mix(400, 350, a / 1.6), zoom: mix(1.2, 1.0, outCubic(a / 1.6)), roll: mix(0.03, -0.015, a / 1.6) };
    F.sky("GOLD", { t, b: [880, 250, 70, 1.02], ...cam });
    F.cels((P) => {
      gulls(P, t * 1.6, 420, 130, 7);
      // the broken end of the wall, and the one course it leaves
      courses(P, -160, 96, 3, 8, 124, 58, (r, c) => (c < 2.4 - r * 0.1 - (r < 3 ? 2 - r * 0.6 : 0) ? {} : null));
      const xs = Array.from({ length: 16 }, (_, i) => -100 + i * 100);
      P.fill([...xs.map((x) => [x, sill(x) - mix(30, 12, ramp(-100, 1400, x))]), ...[...xs].reverse().map((x) => [x, sill(x) + 4])], { col: "#54222c", ink: C.INK, inkW: 4, rim: [2.0, 1.3, 0.45], rimW: 7, rimDir: [0, -1], tex: 0.8, step: 24 });
      for (let i = 0; i < 40; i++) { const x = 60 + 34 * i + 14 * (hash(i + 61) - 0.5), k = mix(1.75, 0.75, ramp(0, 1400, x)) * (0.65 + 0.7 * hash(i + 13)), y = sill(x) - mix(28, 11, ramp(-100, 1400, x)); trees(P, x, x + 34, y, 1, k, 9, t + i); }
      const front = mix(-60, 1560, ramp(0, 1.1, a)) + 500 * ramp(1.05, 1.5, a), took = (x) => smooth(-40, 220, front - x), rise = 66 * smooth(0.45, 1.55, a);
      // a house the water has taken lifts off its footing and leans
      const afloat = (x, y, k, dy, draw) => { const g = took(x) * smooth(0.15, 1.2, a), an = k * g + 0.04 * g * Math.sin(t * 5 + x), c = Math.cos(an), sn = Math.sin(an); P.with((px, py) => [x + (px - x) * c - (py - y) * sn, y + (px - x) * sn + (py - y) * c + dy * g], draw); };
      // the dry harbour bed under the wall, dark until the water has it
      P.fill([...xs.map((x) => [x, sill(x) + 2]), [1400, 900, 1], [-100, 900, 1]], { col: "#5a2618", col2: "#22090c", grad: [640, 430, 640, 660], ink: C.INK, inkW: 3, tex: 0.8, step: 24 });
      for (let i = 0; i < 30; i++) { const x = 1360 * hash(i + 71) - 40, y = sill(x) + 40 + 260 * hash(i + 5), k = 0.5 + (y - 400) / 220; P.line([[x - 34 * k, y], [x, y + 8 * (hash(i) - 0.5) * k], [x + 30 * k, y - 3 * k]], [0, 3.5 * k, 0], i % 3 ? "#160608" : "#b0582a"); }
      falls(P, t, outCubic(a / 0.5), front);
      afloat(690, 560, -0.22, -16, () => houses(P, 560 + 90 * took(690), 4, 0.62, 23, "#2a0c10", "#ffc050", [2, 1.0, 0.25], 520, 860));
      P.fill([[480, 572, 1], [700, 562], [900, 574, 1], [930, 900, 1], [450, 900, 1]], { col: "#451a12", col2: "#22090c", grad: [640, 565, 640, 660], ink: C.INK, inkW: 3, rim: "#c8682a", rimW: 4, rimDir: [0, -1], tex: 0.8, step: 24 });
      afloat(1140, 630, 0.24, -80, () => houses(P, 626 + 40 * took(1100), 3, 1.15, 5, "#2a0c10", "#ffc050", [2, 1.0, 0.25], 930, 1400));
      afloat(150, 660, -0.3, -120, () => houses(P, 660 + 30 * took(120), 3, 1.3, 61, "#1a070b", "#ffc050", [2, 1.0, 0.25], -130, 380));
      surge(P, t, front, rise);
      boat(P, 870, mix(640, swell(870, t, front, rise) - 4, took(830)), 1.25, -0.1 + took(830) * (0.25 * Math.sin(t * 4) + 0.3 * smooth(0.6, 1.4, a)));
      // a second, nearer wave rolls in over the foreground and throws its crest up
      const next = mix(-160, 1500, ramp(0.95, 1.75, a));
      if (a > 0.95) { surge(P, t + 2, next, rise - 96); for (let i = 0; i < 4; i++) foam(P, t, next - 90 - 190 * i, swell(next - 90 - 190 * i, t + 2, next, rise - 96) - 6, 58 - 9 * i, 700 + i * 13); }
    }, cam);
    embers(F, t, 0.4);
    return { bloom: 0.5, knee: 0.85, bars: 0.06 };
  }],
  // small again, on the last stone of the quay, looking at it
  [14.75, (F, t) => {
    const u = ramp(14.75, 16.0, t), cam = { x: 640, y: mix(372, 356, u), zoom: mix(1.2, 1.04, outCubic(u)) };
    F.sky("GOLD", { t, b: [655, 340, 70, 1], ...cam });
    F.cels((P) => {
      gulls(P, t, 880, 150, 6);
      P.line([[-90, 366], [1370, 366]], [9, 9], "#2a1018");
      trees(P, -60, 560, 364, 24, 0.75, 9, t); trees(P, 750, 1340, 364, 24, 0.75, 9, t);
      // what is left of the giant: its stones heaped in the shallows, the chest iron cooling
      wreck(P, 1010, 540, 1.24, 0.9 - 0.55 * u);
      smoke(P, t, 1000, 410, 0.9, 9, "#f0b070"); smoke(P, t + 3, 1080, 480, 0.7, 19, "#f0b070");
      for (const [x, y, w] of [[1010, 540, 130], [190, 520, 90], [350, 456, 60]]) for (let i = 0; i < 4; i++) P.line([[x - w - 20 * i, y - 6 + 9 * i + 2 * Math.sin(t * 3 + i)], [x, y + 9 * i], [x + w + 14 * i, y - 6 + 9 * i]], [0, 5 - i, 0], [2.1, 1.6, 0.8]);
      // roofs of the lower town: a strip of wall still clear under each eave, mirrored in the water
      [[58, 514, 158, -0.09], [236, 548, 96, 0.12], [330, 458, 66, -0.05], [1196, 566, 178, 0.07], [806, 438, 50, -0.14], [1090, 636, 78, -0.12]].forEach(([x, y, w, a], i) => {
        const c = Math.cos(a), sn = Math.sin(a), q = (l) => l.map(([u, v]) => [x + u * c - v * sn, y + u * sn + v * c, 1]), h = w * (0.2 + 0.08 * hash(i)), r = w * (0.34 + 0.2 * hash(i + 4));
        const o = { ink: C.INK, inkW: 3.5, rim: "#ffc050", rimDir: [0.5, -0.9], tex: 0.6, step: 30 };
        for (let k = 0; k < 4; k++) { const yy = y + 6 + 8 * k, half = w * (0.44 - 0.05 * k), sw = 4 * Math.sin(t * 3 + i + k * 2); P.line([[x - half + sw, yy], [x + sw, yy + 2], [x + half + sw, yy]], [0, 6 - k, 0], "#4a1a16", { a1: 0.85 }); }
        P.fill(q([[-w * 0.4, -h], [w * 0.4, -h], [w * 0.4, 2], [-w * 0.4, 2]]), { ...o, col: "#52221c", rimW: 4 });
        for (const u of [-0.2, 0.14]) P.fill(q([[w * u, -h * 0.8], [w * u + w * 0.08, -h * 0.8], [w * u + w * 0.08, -h * 0.25], [w * u, -h * 0.25]]), { col: i % 2 ? "#160608" : [1.7, 0.85, 0.2], step: 30 });
        if (i % 3 !== 2) P.fill(q([[w * 0.14, -h - r * 0.95], [w * 0.25, -h - r * 0.95], [w * 0.25, -h - r * 0.4], [w * 0.14, -h - r * 0.4]]), { ...o, col: "#2a0c10", inkW: 2.5, rimW: 4 });
        P.fill(q([[-w * 0.56, -h + 3], [0, -h - r], [w * 0.56, -h + 3]]), { ...o, col: "#3a1418", rimW: 7 });
        P.line([[x - w * 0.62, y + 3], [x, y + 6], [x + w * 0.62, y + 1]], [0, 6, 0], [2.1, 1.6, 0.8]);
      });
      P.fill([[380, 720, 1], [470, 620, 1], [560, 604, 1], [760, 610, 1], [850, 640, 1], [920, 720, 1], [920, 820, 1], [380, 820, 1]], { col: "#3a1c20", col2: "#170a10", grad: [640, 610, 640, 720], ink: C.INK, inkW: 5, rim: [2, 1.3, 0.45], rimW: 9, rimDir: [0, -1], tex: 0.8 });
      for (const [x0, y0, x1, y1] of [[470, 622, 500, 720], [640, 610, 634, 720], [760, 612, 790, 720], [430, 668, 850, 660]]) P.line([[x0, y0], [x1, y1]], [4, 3], "#12060a");
      P.fill(C.ring(650, 624, 60, 0.15, 18), { col: "#0a0204", a1: 0.8, soft: 8 });
      P.line(closed(FIGE.map(([x, y]) => [650 + x * 0.214, 624 + y * 0.214])), Array(FIGE.length + 1).fill(13), [1.6, 0.9, 0.25], { add: 0.7, soft: 12, a1: 0.7 });
      C.figure(P, twos(t), { x: 650, y: 624, h: 214, back: true, wind: 1.6 });
    }, cam);
    embers(F, t, 0.35);
    return { bloom: 0.8, bars: 0.08 };
  }],
  // his face in that light; the eyes go quiet
  [16.0, (F, t) => {
    const u = ramp(16.0, 17.3, t), d = twos(t), cam = { x: mix(470, 512, u), y: 262, zoom: mix(1.48, 1.62, u), roll: 0.04 };
    // the sea, the far shore and he slide past each other; he breathes, turns back to us and blinks
    const blink = Math.max(0, 1 - Math.abs(twos(t, 24) - 16.62) / 0.11), yaw = -0.7 * smooth(16.0, 16.35, d) + 1.0 * smooth(16.6, 17.05, d);
    F.sky("GOLD", { t, b: [430, 300, 90, 0.96], x: mix(668, 610, u), y: 320, zoom: 1.15 });
    F.cels((P) => { trees(P, -40, 420, 400, 14, 1.5, 9, t, "#ffd070"); trees(P, 880, 1340, 400, 14, 1.5, 9, t); P.line([[-90, 416], [1370, 416]], [34, 34], "#2a1018"); gulls(P, t * 1.5, 260, 250, 5); }, { x: mix(600, 690, u), y: 330, zoom: 1.08 });
    F.cels((P) => C.bust(P, d, { expression: "soft", noFist: true, yaw, dx: 34 * yaw, pitch: 0.05 - 0.04 * smooth(16.6, 17.0, d), roll: 0.05 * smooth(16.6, 17.1, d), dy: 7 * Math.sin((d - 16) * 4.6), wind: 3.2, rim: "#ffc040", open: (1 - 0.24 * smooth(16.8, 17.1, d)) * (1 - blink), charge: 0.15 }), cam);
    embers(F, t, 0.35);
    return { bloom: 0.75, bars: 0.1, flash: 0.45 * inCubic(ramp(17.14, 17.3, t)), flashC: [1, 0.92, 0.7] };
  }],
  // the island again. He burns down to the pup, on the pup's own spot
  [17.3, (F, t) => {
    const a = t - 17.3, z = mix(2.2, 1, smooth(0.45, 1.35, a)), cam = { x: mix(PUP[0], 640, smooth(0.45, 1.35, a)), y: mix(560, 360, smooth(0.45, 1.35, a)), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.4)), aa: 0, ...cam });
    // the same change run backwards: the wipe down, eight frames of outline to the pup's, then the plate's own pup
    const u = 1 - ramp(0.34, 0.56, twos(a, 24)), wipe = mix(FEET - 272, FEET + 24, ramp(0.22, 0.34, a));
    if (a < 1.1) F.cels((P) => {
      pool(P, 1 - smooth(0.55, 0.9, a));
      if (a < 0.34) {
        halo(P, 250, 1); C.figure(P, t, { x: PUP[0], y: FEET, h: 250, expression: "soft" });
        if (a >= 0.22) {
          P.fill(morph(1, 0, 256), { col: "#3a1408", col2: "#8a3410", grad: [640, FEET, 640, FEET - 250], clip: above(wipe, t), ink: C.INK, inkW: 4, rim: [2.4, 1.3, 0.3], rimW: 7 });
          if (wipe > 462) features(P, 1);
          torn(P, wipe, t);
        }
      } else if (a < 0.56) {
        const v = smooth(0, 1, u), q = morph(v, 0, 250);
        P.fill(q, { col: v > 0.3 ? "#3a1408" : "#9fc0ea", col2: v > 0.3 ? "#8a3410" : "#eaf2fc", grad: [640, FEET, 640, FEET - 250] }); edge(P, q); features(P, v);
      } else pupCel(P, 0, 1 - ramp(0.9, 1.05, a));
      for (let i = 0; i < 34; i++) { // the last embers leaving him
        const hh = hash(i), an = hash(i + 5) * 6.283, v = 120 + 320 * hash(i + 9), age = a - 0.35, d = v * outCubic(age), X = PUP[0] + Math.cos(an) * d, Y = PUP[1] - 60 + Math.sin(an) * d * 0.6 - 120 * age, r = (3 + 7 * hh) * (1 - ramp(0.2, 0.9, age)), th = an + age * 7 * (hh - 0.5);
        if (age > 0 && r > 0.8) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 2), Y + r * 0.5 * Math.sin(th + 2), 1], [X - r * 1.6 * Math.cos(th), Y - r * 1.6 * Math.sin(th), 1]], { col: i % 3 ? [1.8, 0.55, 0.05] : "#3a1c14", wob: 0 });
      }
    }, cam);
    const out = 1 - smooth(0.6, 1.3, a);
    return { flash: 0.3 * (1 - smooth(0, 0.14, a)), flashC: [1, 0.92, 0.7], bloom: 0.45 * out, vig: 0.3 * out, grain: 0.03 * out, fringe: 0.01 * out, sat: 1, knee: mix(1.05, 0.75, out) };
  }],
];

export const load = async (F) => {
  F.shader("DUSK", DUSK); F.shader("GOLD", GOLD); F.shader("FIRE", FIRE);
  await F.loadPlates("pr-mujoco-3396");
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 18.4 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
