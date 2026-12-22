// Breakwater. The pup becomes a stonebreaker, beats its own chest, and a basalt giant climbs out of the ground to take down the
// wall that keeps a harbour from its sea. The square of 4,096 by 4,096 stones falls to one thin line of trees; then the pup again.
import * as C from "../cast/breakwater.js";
import { colossus, colossusHands, wreck } from "../cast/breakwater-colossus.js";
import * as S from "../cast/breakwater-space.js";
import { at } from "../space.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";

export const dur = 19.5;
export const fps = 24;
const PUP = [646, 606], FEET = 652; // the pup in the plates
// the short decays are spent long before 11.9, so nothing after the peak shakes differently
const HITS = [[1.5, 12], [5.66, 34, 0.22], [6.3, 14, 0.5], [8.8, 30, 0.25], [9.44, 15, 0.1], [9.73, 18, 0.08], [10.05, 9, 0.08], [10.42, 11, 0.08], [10.82, 13, 0.08], [11.15, 26, 0.22], [11.15, 20, 0.07], [11.9, 40, 0.35]];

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
    const kind = Math.floor(hash(seed + i + 11) * 3), ridge = kind === 0 ? [[x + w * 0.5, y - h - r]] : kind === 1 ? [[x + w * 0.14, y - h - r * 0.85], [x + w * 0.86, y - h - r * 0.85]] : [[x + w * 0.74, y - h - r * 1.2], [x + w, y - h - r * 0.35]];
    P.fill(poly([[x - 8 * k, y - h + 3], ...ridge, [x + w + 8 * k, y - h + 3]]), { ...o, rimW: 7 * k });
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
// cracks, patches of newer and older stone, and the wall's foot lost in the haze
function age(P, x0, top, base) {
  for (let i = 0; i < 9; i++) {
    const x = x0 + 1360 * hash(i + 161), y = top + 20 + (base - top) * 0.6 * hash(i + 170);
    P.fill(C.ring(x, y + 60, 60 + 90 * hash(i + 3), 0.6), { col: i % 3 ? "#1c0a14" : "#d0804a", a1: i % 3 ? 0.35 : 0.2, soft: 50 });
    if (i % 2) P.line(zig(x, y, x + 120 * (hash(i + 5) - 0.5), y + 90 + 100 * hash(i + 6), 6, 34, i * 11), [0, 5, 4, 0], "#12040a");
  }
  P.fill(rect(x0 - 200, base - 90, 1800, 110), { col: "#e8742a", a1: 0.3, soft: 60, step: 40 });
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
// torn foam: a long ragged sheet, its claws swept the way the water runs, flecks ripped off it
function foam(P, t, x, y, r, seed) {
  const f = Math.floor(t * 12), sheet = (k, dy) => [[x - 1.7 * r * k, y + dy + 0.12 * r], ...Array.from({ length: 5 }, (_, i) => { const x0 = x + r * k * (-1.4 + 0.58 * i), h = hash(seed + i * 3 + f * 0.1), g = hash(seed + i * 7 + 2), top = Math.sin((i + 0.7) / 5.4 * 3.14); return [[x0, y + dy - r * k * (0.2 + 0.3 * h) * top], [x0 + r * k * 0.3, y + dy - r * k * (0.45 + 0.45 * g) * top], [x0 + r * k * (0.6 + 0.35 * g), y + dy - r * k * (0.2 + 0.55 * g) * top, 1], [x0 + r * k * 0.4, y + dy - r * k * 0.12 * h, 1]]; }).flat(), [x + 1.9 * r * k, y + dy + 0.08 * r, 1], ...[1.3, 0.75, 0.2, -0.35, -0.9, -1.4].map((u, i) => [x + u * r * k, y + dy + r * k * (i % 2 ? 0.2 : 0.3 + 0.35 * hash(seed + i + 70)), i % 2 ? 0 : 1])];
  P.fill(sheet(1, 0), { col: [1.12, 0.78, 0.4], ink: "#7a2c12", inkW: 3, step: 8 });
  P.fill(sheet(0.66, -r * 0.1), { col: [1.3, 1.12, 0.76], step: 8 });
  for (let i = 0; i < 12; i++) { const u = (t * 1.4 + hash(seed + i + 50)) % 1, X = x + r * 3 * (hash(seed + i + 3) - 0.4) * (0.4 + u), Y = y - r * 0.3 - r * 4 * u * (1 - u) * (0.4 + hash(seed + i + 5)), k = (5 * hash(seed + i + 7) + 2) * (1 - u); P.fill([[X - 2.4 * k, Y + k * 0.6, 1], [X + k, Y - k, 1], [X + k * 0.6, Y + k * 0.7, 1]], { col: [2.2, 1.8, 1], a1: 1 - u }); }
}
// the sea through the gap: one sheet, fanning from the gap toward the lens. yF: how far down it has run, spread: how wide
const depthOf = (y) => ramp(352, 720, y);
const half = (y, spread) => mix(175, 640, depthOf(y) ** 1.15) * spread;
function sheetOfWater(P, t, yF, spread, k, lag, o) {
  const end = yF - lag, ys = Array.from({ length: 9 }, (_, i) => mix(352, end, i / 8));
  const side = (s) => ys.map((y, i) => [645 + s * (half(y, spread) * k + 14 * Math.sin(i * 2.3 - t * 7 + s)), y]);
  const w = half(end, spread) * k;
  const front = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [645 - w + 2 * w * u, end + 54 * Math.sin(u * 3.1416) + (i % 2 ? 34 : -8) * (0.5 + hash(i + lag)) * depthOf(end) + 10 * Math.sin(t * 9 + i), i % 2]; });
  P.fill([...side(-1), ...front, ...side(1).reverse()], o);
}
function torrent(P, t, yF, spread) {
  sheetOfWater(P, t, yF, spread, 1, 0, { col: "#b4501c", col2: "#e8862a", grad: [645, 352, 645, 720], ink: "#4a150a", inkW: 5, rim: [2.2, 1.8, 0.9], rimW: 12, rimDir: [0, 1], step: 16 });
  sheetOfWater(P, t, yF, spread, 0.68, 34, { col: "#e08024", col2: "#ffb640", grad: [645, 352, 645, 720], step: 16 });
  sheetOfWater(P, t, yF, spread, 0.3, 74, { col: "#ffb848", col2: [1.45, 1.1, 0.55], grad: [645, 352, 645, 720], step: 16 });
  for (let i = 0; i < 46; i++) { // the current: streaks running out of the gap, longer and faster as they near
    const u = (t * (0.9 + 0.6 * hash(i + 2)) + hash(i)) % 1, q = hash(i + 7) * 2 - 1, y0 = mix(356, yF, u * u), y1 = Math.min(yF, y0 + 14 + 90 * u * u);
    if (y1 - y0 > 8) P.line([[645 + q * half(y0, spread) * 0.94, y0], [645 + q * half(y1, spread) * 0.94, y1]], [0, 2 + 9 * u, 0], i % 3 ? [2.2, 1.8, 0.95] : "#8a2e14");
  }
  for (let j = 0; j < 5; j++) { // swells riding down the sheet: a shadowed face under a bright lip, wider and taller as they near
    const u = (t * 0.55 + j / 5) % 1, y = mix(372, yF - 30, u * u), w = half(y, spread) * 0.92, h = 4 + 30 * u;
    if (y > yF - 40) continue;
    const q = Array.from({ length: 11 }, (_, i) => [645 - w + (w * i) / 5, y + h * 1.4 * Math.sin((i / 10) * 3.1416) - (i % 2) * h * 0.7, 0]);
    P.fill([...q, ...[...q].reverse().map(([x, yy], i) => [x, yy + h * (i % 2 ? 1.7 : 0.8) * Math.sin(((i + 0.5) / 11) * 3.1416)])], { col: "#a8461a", a1: 0.85, step: 16 });
    P.line(q, [0, ...Array(9).fill(2 + 7 * u), 0], [2.2, 1.75, 0.85]);
  }
  P.line(Array.from({ length: 9 }, (_, i) => [470 + 44 * i, 357 + 7 * hash(i + Math.floor(t * 12))]), [0, 9, 14, 11, 16, 12, 14, 9, 0], [2.3, 1.9, 1.1]);
}
// water standing against the foot of a house it has taken
function skirt(P, t, x0, x1, y, k, seed) {
  const n = 12, q = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, claw = i % 3 === 1; return [x0 - 30 * k + (x1 - x0 + 60 * k) * u + (claw ? 10 * k : 0), y - (claw ? 30 : 4) * k * (0.5 + hash(i + seed)) - 5 * k * Math.sin(u * 17 - t * 8 + seed), claw ? 1 : 0]; });
  const low = Array.from({ length: n + 1 }, (_, i) => [x1 + 70 * k - ((x1 - x0 + 140 * k) * i) / n, y + (i % 2 ? 62 : 30) * k * Math.sin(((i + 1) / (n + 2)) * 3.1416), i % 2]);
  P.fill([...q, ...low], { col: "#b85218", col2: "#6a2210", grad: [x0, y - 10 * k, x0, y + 50 * k], ink: "#3a0e08", inkW: 3, step: 16 });
  P.fill([...q, ...[...q].reverse().map(([x, yy], i) => [x, yy + (i % 2 ? 18 : 9) * k])], { col: "#ffb446", step: 16 });
  P.line(q.map(([x, yy]) => [x, yy + 2]), [0, ...Array.from({ length: n - 1 }, (_, i) => (i % 3 ? 3 : 7) * k), 0], [2.3, 1.85, 1.0]);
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

// both fists land on the top edge of the square, which cracks from where they hit
function impactSquare(P, inv) {
  const bg = inv ? "#160404" : "#fff1d0", fg = inv ? "#fff6e0" : "#160404";
  impactBack(P, bg, fg, 640, 340);
  const face = poly([[434, 322], [846, 322], [846, 660], [434, 660]]), side = poly([[846, 322], [902, 284], [902, 622], [846, 660]]), top = poly([[434, 322], [490, 284], [902, 284], [846, 322]]);
  for (const q of [face, side, top]) P.fill(q, { col: bg, ink: bg, inkW: 30 });
  for (const q of [face, side, top]) P.fill(q, { col: fg, ink: bg, inkW: 6 });
  // irregular courses
  for (let r = 0, y = 384; y < 660; r++, y += 58 + 14 * hash(r)) {
    P.line([[434, y], [846, y + 3]], [7, 7], bg);
    for (let x = 434 + 40 + 60 * hash(r + 3); x < 830; x += 84 + 50 * hash(x)) P.line([[x, y], [x - 4, y + 58]], [6, 6], bg, { clip: face });
  }
  for (const s of [-1, 1]) {
    // u across the arm, v back up it from the knuckles, which sit on the block's top edge
    const dx = s * 0.6, dy = -0.8, at = (u, v) => [640 + s * 128 - dy * u + dx * v, 326 + dx * u + dy * v];
    const m = (q) => q.map(([u, v, c]) => [...at(u, v), c]);
    const arm = m([[-74, 170, 1], [74, 170, 1], [112, 330], [150, 900, 1], [-150, 900, 1], [-112, 330]]);
    const hand = m([[-112, 44], [-92, 4], [-66, 0, 1], [-52, 24, 1], [-34, 2], [-4, -4, 1], [10, 24, 1], [26, 2], [56, 0, 1], [68, 24, 1], [86, 6], [112, 32], [124, 112], [94, 184, 1], [-94, 184, 1], [-124, 116]]);
    for (const q of [arm, hand]) P.fill(q, { col: bg, ink: bg, inkW: 28, step: 20 });
    for (const q of [arm, hand]) P.fill(q, { col: fg, ink: bg, inkW: 5, step: 20 });
    for (const [a, b] of [[[-52, 24], [-56, 78]], [[10, 24], [8, 80]], [[68, 24], [70, 74]]]) P.line([at(...a), at(...b)], [13, 6], bg);
    P.line([at(-128, 112), at(128, 112)], [52, 52], bg);
    P.line([at(-124, 112), at(124, 112)], [30, 30], fg);
    for (let i = 0; i < 4; i++) P.fill(C.ring(...at(-84 + 56 * i, 112), 12), { col: bg });
    for (const v of [194, 220, 246]) P.line([at(-82, v), at(0, v + 12), at(82, v - 4)], [8, 14, 8], bg);
    for (const q of [[[-40, 290], [-62, 420], [-52, 560]], [[44, 300], [70, 440]]]) P.line(q.map((p) => at(...p)), [0, 13, 0], bg);
  }
  // cracks: from each fist down through the stones, forking
  for (const [k, s] of [-1, 1].entries()) {
    const x = 640 + s * 120;
    [[x - s * 100, 560, 14], [x + s * 30, 650, 9], [x + s * 90, 450, 7]].forEach(([x1, y1, w], j) => {
      const q = zig(x, 326, x1, y1, 7, 56, k * 40 + j * 11 + 3);
      for (const [W, col] of [[w * 2.1, "#160404"], [w, [2.4, 1.2, 0.15]]]) {
        P.line(q, q.map((_, i) => W * (1 - i / 8)), col, { clip: face });
        P.line(zig(q[3][0], q[3][1], q[3][0] + (j - 1) * 80 + 30, q[3][1] + 90, 4, 30, j + k), [W * 0.6, W * 0.5, W * 0.35, W * 0.2, 0], col, { clip: face });
      }
    });
  }
}

// ---- him ------------------------------------------------------------------------------------------------------------------------
// the pup's outline as it lies in the plates, clockwise from the crown
const PUPQ = [[630, 560], [650, 567], [661, 577], [675, 583], [688, 595], [703, 598], [701, 607], [690, 603], [679, 610], [665, 620], [671, 633], [675, 652], [665, 654], [653, 641], [645, 625], [630, 628], [610, 623], [598, 612], [594, 596], [598, 575], [610, 564]];
// his outline, h tall at (x, y)
const outline = (x, y, h) => C.OUTLINE.map(([u, v]) => [x + (u * h) / 1000, y + (v * h) / 1000]);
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
  // the muzzle stays with the eyes: two pale pads, the nose over them, three whiskers a side
  const [mx, my] = go([618, 609], [646, 470]), k = mix(0.55, 1.25, u);
  for (const s of [-1, 1]) {
    P.fill(C.ring(mx + s * 9 * k, my, 11 * k, 0.8), { col: "#e9d3b0", ink: C.INK, inkW: 2 });
    for (const dy of [-5, 1, 7]) P.line([[mx + s * 15 * k, my + dy * k * 0.6], [mx + s * 34 * k, my + (dy - 3) * k], [mx + s * 50 * k, my + (dy * 1.8 - 2) * k]], [2.6 * k, 1.8 * k, 0], [2.4, 1.9, 1.2]);
  }
  P.fill(C.ring(mx, my - 8 * k, 7 * k, 0.75), { col: C.INK, rim: [2, 1.2, 0.5], rimW: 2 });
}
// half way through the change: him already, coat, mane and arms, still growing out of the pup's spot
function grown(P, t, v, expression) {
  const h = 250 * mix(0.55, 1, ramp(0.4, 1, v));
  halo(P, h, 1);
  C.figure(P, t, { x: PUP[0], y: FEET, h, expression });
}
// a rim of fire round him, under the drawing
function halo(P, h, a) {
  if (a <= 0) return;
  P.fill(C.ring(PUP[0], FEET - h * 0.5, h * 0.55, 1.25, 20), { col: [1, 0.4, 0.05], add: 1, soft: h * 0.4, a1: 0.45 * a });
  P.line(closed(outline(PUP[0], FEET, h)), Array(C.OUTLINE.length + 1).fill(h * 0.07), [1.4, 0.6, 0.08], { add: 0.7, soft: h * 0.05, a1: 0.7 * a });
}
function pool(P, a) {
  if (a <= 0) return;
  P.fill(C.ring(PUP[0], PUP[1] + 4, 96, 0.7, 24), { col: [1, 0.5, 0.1], add: 1, soft: 50, a1: 0.6 * a });
  P.fill(C.ring(PUP[0], PUP[1] + 2, 66, 0.82, 24), { col: [2.2, 1.6, 0.7], a1: a, soft: 14 });
}
const embers = (F, t, k = 1) => F.sky("EMBERS", { t, a: "#ff6a1c", k, blend: "add" });
const flames = (F, t, x, y, w, h, k = 1, cam = {}) => F.sky("FIRE", { t, b: [x, y, w, h], k, ...cam, blend: "over" });

// ---- the blow (8.6 to 11.55): the standoff, the roar, the fist, the crane, his own punch, the hit, the breach -------------------------
// keys [time, values, hard]: eased between them, a hard key is fallen into
const walk = (keys, t) => {
  let n = 0;
  while (n < keys.length - 2 && t > keys[n + 1][0]) n++;
  const [t0, a] = keys[n], [t1, b, hard] = keys[n + 1], u = ramp(t0, t1, t), e = hard ? inCubic(u) : smooth(0, 1, u);
  return a.map((v, i) => mix(v, b[i], e));
};
// the giant's fists: x, y in his own units (1000 tall), and metres out from where he stands toward the lens. heave: his weight
const WIDE = {
  L: [[8.6, [-430, -1010, 0]], [8.67, [-440, -1055, 0]], [8.8, [-520, -600, -7], true], [9.08, [-515, -720, -3]], [9.32, [-450, -650, -1]]],
  R: [[8.6, [430, -1010, 0]], [8.67, [440, -1055, 0]], [8.8, [520, -600, -7], true], [9.08, [515, -720, -3]], [9.32, [450, -650, -1]]],
  heave: [[8.6, 0, 0, 0], [8.67, -0.02, -0.025, 0], [8.8, 0.015, 0.055, 0.01], [9.1, -0.01, 0.01, 0]],
};
const DIVE = {
  L: [[10.33, [-440, -740, 2]], [10.42, [-500, -390, -8], true], [10.6, [-520, -620, 0]], [10.74, [-430, -840, 8]], [10.82, [-500, -380, -8], true], [10.98, [-460, -600, 2]]],
  R: [[10.4, [450, -640, 0]], [10.82, [480, -700, 0]], [10.98, [470, -900, 10]]],
  heave: [[10.4, 0, 0, 0], [10.43, 0.03, 0.045, 0], [10.68, 0.01, -0.015, 0], [10.83, -0.03, 0.05, 0], [10.98, 0.035, -0.03, 0.01]],
};
const BREACH = { L: [-560, -520, -6], R: [470, -370, 6], heave: [[S.BLOW, 0.05, -0.04, 0.025], [11.32, -0.025, 0.02, -0.01], [11.55, 0, 0, 0]] };

// the giant stood up in the world: every point of his drawing on a plane there, his fists let out of it toward the lens
function titan(v, t, { G, hands: [L, R], heave: keys, roar = 0.2, yaw = -0.08, pitch = 0.06 }) {
  const { x, z, h: H } = G, h = clamp(H * at(v, [x, H * 0.55, z]).k, 300, 2400), s = H / h;
  const giant = { x: 0, y: 0, h, expression: roar > 0.3 ? "shout" : "calm", roar, glow: 0.9 + 0.8 * roar, wind: 1.2 + 2.6 * roar, yaw, pitch, handL: [L[0], L[1]], handR: [R[0], R[1]], elbowsUp: L[1] < -760 || R[1] < -760 };
  const hands = colossusHands(giant);
  const world = (u, w) => {
    let d = z;
    for (const [i, out] of [L[2], R[2]].entries()) { const [wx, wy, ux, uy] = hands[i], dx = u - wx - ux * 0.07 * h, dy = w - wy - uy * 0.07 * h; d += out * Math.exp(-(dx * dx + dy * dy) / (0.045 * h * h)); }
    const q = at(v, [x + u * s, -w * s, d]);
    return [q.x, q.y, clamp(q.k * s, 0.3, 4)];
  };
  const bend = act(t, { x: 0, foot: 0, top: -h, wind: 0, breath: 0.3, lag: 0.1, body: 0.6, snap: 4, keys });
  return { foot: at(v, [x, 0, z]), draw: (P) => P.with(world, () => P.with(bend, () => colossus(P, twos(t, 24), giant))) };
}

// only the union of a drawing's solid shapes, in one colour
const sil = (P, col, w = 0) => ({
  fill: (q, o = {}) => { if (!o.add && !o.soft && !o.clip && (o.a1 ?? 1) >= 0.9 && o.col !== "#0a0204") P.fill(q, { col, ink: col, inkW: w, step: o.step, wob: 0 }); },
  line: () => {},
  with: (f, d) => P.with(f, d),
});
// backlight: the silhouette first, pushed toward the light, and the drawing over it, so only its sunward edge burns
const rimmed = (P, draw, col, dx, dy, w = 4) => { P.with((x, y) => [x + dx, y + dy], () => draw(sil(P, col, w))); draw(P); };
// the drawing with the light behind it: every tone sunk toward night by k, what burns left burning
const dim = (c, k) => { const v = rgb(c); return Math.max(...v) > 1.15 ? v : [v[0] * (1 - 0.66 * k), v[1] * (1 - 0.75 * k), v[2] * (1 - 0.64 * k)]; };
const night = (P, k = 1) => ({
  fill: (q, o = {}) => P.fill(q, { ...o, col: o.col && dim(o.col, k), col2: o.col2 && dim(o.col2, k), shade: o.shade && dim(o.shade, k), ...(o.rim && { rim: [2.3, 1.2, 0.3] }) }),
  line: (q, w, c, o = {}) => P.line(q, w, c && dim(c, k), o),
  with: (f, d) => P.with(f, d),
});

// a stone fist and its forearm flung from one place on the sheet to another: from [x, y], to [x, y, how wide the knuckles]
function punch(P, t, [fx, fy], [x, y, w]) {
  const h = (w * 1000) / 240, dx = x - fx, dy = y - fy, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const p = (u, v) => [x - ux * w * u - uy * w * v, y - uy * w * u + ux * w * v];
  P.line([[fx - ux * w, fy - uy * w], [fx, fy], [x, y]], [0, w * 0.55, w * 0.7], [2.2, 0.9, 0.12], { add: 0.5, soft: w * 0.09, a1: 0.55 });
  // the forearm behind it, thickening back toward him
  const arm = [p(0.2, 0.36), p(0.75, 0.5), p(1.2, 0.46), p(2.4, 0.72), p(2.5, -0.66), p(1.5, -0.5), p(0.9, -0.54), p(0.2, -0.38)].map((q) => [...q, 1]);
  P.fill(arm, { col: "#3f3237", col2: "#6e5650", grad: [...p(1, 0.5), ...p(1, -0.5)], hard: 0.85, jag: Math.min(60, w * 0.1), ink: C.INK, inkW: Math.min(12, w * 0.022), shade: "#1a1218", shadeW: w * 0.2, rim: "#ff7a1e", rimW: Math.min(24, w * 0.04), tex: 0.7 });
  C.seam(P, [p(0.3, 0), p(0.8, 0.22), p(1.25, -0.12), p(1.8, 0.18), p(2.3, -0.05)], Math.min(20, w * 0.032), 1, { clip: arm });
  const o = { h, handL: [-300, -420], handR: [800, -708] }, [wx, wy, ax, ay] = colossusHands({ x: 0, y: 0, ...o })[0];
  const turn = Math.atan2(uy, ux) - Math.atan2(ay, ax), c = Math.cos(turn), sn = Math.sin(turn);
  P.with((px, py) => [x + (px - wx) * c - (py - wy) * sn, y + (px - wx) * sn + (py - wy) * c], () => colossus(P, t, { x: 0, y: 0, ...o, fistsOnly: true }));
}

// a stone of the wall, torn loose, that passes the lens and takes the cut with it: [time, x, y, half size]
const PASS = [[9.125, 1380, 90, 40], [9.167, 1150, 190, 120], [9.208, 950, 280, 220], [9.25, 830, 340, 350], [9.292, 650, 370, 760], [9.333, 130, 440, 520], [9.375, -520, 520, 440]];
function passing(P, t) {
  if (t < PASS[0][0] || t >= PASS[PASS.length - 1][0]) return;
  const [x, y, r] = walk(PASS.map(([u, ...v]) => [u, v]), t), th = -0.9 + (t - 9.125) * 7.5, c = Math.cos(th), sn = Math.sin(th);
  const q = (l, e = 1) => l.map(([u, v]) => [x + (u * c - v * sn) * r, y + (u * sn + v * c) * r, e]);
  const w = clamp(r * 0.022, 3, 14), o = { ink: C.INK, inkW: w, tex: 0.8 };
  for (const [dy, k] of [[-0.6, 1], [-0.15, 0.45], [0.3, 0.7], [0.62, 0.35]]) P.line([[x + r * 0.6, y + r * dy], [x + r * (1.5 + k), y + r * (dy - 0.2)], [x + r * (2.1 + 1.5 * k), y + r * (dy - 0.4)]], [r * 0.14 * k, r * 0.07 * k, 0], "#2a0c18", { a1: 0.8 });
  // broken, not cut: the edge steps in and out between its corners
  const BR = [[-1.08, -0.3], [-0.86, -0.72], [-0.5, -0.78], [-0.28, -1.02], [0.34, -0.92], [0.5, -0.7], [0.98, -0.56], [1.12, 0.04], [0.82, 0.3], [0.86, 0.66], [0.3, 0.9], [-0.04, 0.74], [-0.62, 0.86], [-0.9, 0.42]];
  const rock = q(BR.flatMap(([u, v], i) => { const [a, b] = BR[(i + 1) % BR.length], k = 0.86 + 0.26 * hash(i + 91), j = 0.93 + 0.2 * hash(i + 92); return [[u, v], [mix(u, a, 0.34) * k, mix(v, b, 0.34) * k], [mix(u, a, 0.67) * j, mix(v, b, 0.67) * j]]; }));
  P.fill(rock, { ...o, col: "#4a2a3e", col2: "#24121f", grad: [x - r, y - r, x + r, y + r], rim: [2.4, 1.2, 0.3], rimW: w * 2.6, rimDir: [-0.7, -0.7], shade: "#140912", shadeW: r * 0.34, jag: r * 0.05 });
  // broken faces: the lit top, a mid plane, the dark under side
  P.fill(q([[-0.86, -0.72], [-0.5, -0.78], [-0.28, -1.02], [0.34, -0.92], [0.5, -0.7], [0.12, -0.34], [-0.44, -0.4]]), { col: "#c2704a", clip: rock, ink: C.INK, inkW: w * 0.6, tex: 0.7 });
  P.fill(q([[0.5, -0.7], [0.98, -0.56], [1.12, 0.04], [0.82, 0.3], [0.36, -0.02], [0.12, -0.34]]), { col: "#7a3e44", clip: rock, ink: C.INK, inkW: w * 0.6, tex: 0.7 });
  P.fill(q([[-0.9, 0.42], [-0.38, 0.22], [-0.04, 0.74], [-0.62, 0.86]]), { col: "#1a0a18", clip: rock, ink: C.INK, inkW: w * 0.5 });
  P.fill(q([[0.36, -0.02], [0.82, 0.3], [0.86, 0.66], [0.3, 0.9], [0.14, 0.4]]), { col: "#2c1426", clip: rock, ink: C.INK, inkW: w * 0.5 });
  // hatching down the shadowed side, pits in the lit one
  for (let i = 0; i < 26; i++) { const u = -0.7 + 1.5 * hash(i + 71), v = 0.02 + 0.7 * hash(i + 72), l = 0.1 + 0.16 * hash(i + 73); P.line(q([[u, v], [u - l * 0.6, v + l]]), [0, w * 0.55, 0], "#12060f", { clip: rock }); }
  // splits running in from the broken edges, each with a lit lip
  for (const l of [[[-0.28, -1.0], [-0.14, -0.8], [-0.22, -0.64], [-0.06, -0.42]], [[1.08, 0.02], [0.84, 0.0], [0.72, -0.16], [0.5, -0.12]], [[0.3, -0.9], [0.36, -0.72], [0.24, -0.6]]]) { P.line(q(l), [w * 1.5, w, w * 0.8, 0].slice(4 - l.length), C.INK, { clip: rock }); P.line(q(l.map(([u, v]) => [u + 0.035, v + 0.025])), [w * 0.6, w * 0.45, w * 0.35, 0].slice(4 - l.length), "#f0b080", { clip: rock }); }
  C.seam(P, q([[-0.6, 0.02], [-0.28, -0.04], [-0.2, 0.22], [0.14, 0.4], [0.2, 0.66]]), r * 0.022, 1, { clip: rock });
  P.line(q([[-0.44, -0.4], [-0.6, 0.02], [-1.0, 0.1]]), [w * 1.2, w, 0], C.INK, { clip: rock });
  P.line(q([[0.14, 0.4], [-0.38, 0.22]]), [w, w * 0.4], C.INK, { clip: rock });
}

// the drawing in two values, its hot parts the other one: what an impact frame is made of
const bright = (c = "#000000") => { const [r, g, b] = rgb(c); return 0.3 * r + 0.6 * g + 0.1 * b > 0.62; };
const twoTone = (P, fg, bg, min = 0) => ({
  fill: (q, o = {}) => { if (!o.add && !o.soft && (o.a1 ?? 1) >= 0.9 && o.col !== "#0a0204") P.fill(q, { col: bright(o.col) ? bg : fg, ink: bg, inkW: (o.inkW ?? 0) > min ? 3 : 0, step: o.step, clip: o.clip, wob: 0 }); },
  line: (q, w, c, o = {}) => { if (!o.add && (o.a1 ?? 1) >= 0.9 && bright(c)) P.line(q, w, bg, { clip: o.clip }); },
  with: (f, d) => P.with(f, d),
});

// the ledge of broken quay he stands on, running out of the bottom of the frame. (x, y): his feet
function ledge(P, x, y, k = 1) {
  P.fill(poly([[x - 520 * k, y + 30 * k], [x - 250 * k, y - 8 * k], [x - 160 * k, y + 12 * k], [x - 100 * k, y - 4 * k], [x + 118 * k, y + 2 * k], [x + 160 * k, y + 34 * k], [x + 226 * k, y + 30 * k], [x + 268 * k, y + 80 * k], [x + 330 * k, 900], [x - 520 * k, 900]]), { col: "#2a0e14", col2: "#0b0306", grad: [x, y, x, y + 110 * k], ink: C.INK, inkW: 6, rim: [1.9, 0.9, 0.2], rimW: 9, rimDir: [0.2, -1], tex: 0.8, step: 30 });
  for (const q of [[[-110, 6], [-84, 60], [-116, 140]], [[88, 4], [120, 66], [196, 90], [214, 170]], [[-300, 40], [-220, 70], [-236, 140]]]) P.line(q.map(([u, v]) => [x + u * k, y + v * k]), [2, 7 * k, 2], "#050103");
  P.fill(C.ring(x, y + 5 * k, 128 * k, 0.13, 18), { col: "#050102", a1: 0.9, soft: 7 });
}
// him on that ledge (from behind, or front on once it is done), throwing what the giant throws. arm(t): 1 both fists high, -1 flung down
function smith(P, t, { x, y, h, arm, keys, k = h / 320, turn = 1, wind = 3, dark = 0, front = false }) {
  const d = twos(t, 24), how = front ? { brace: true, expression: "shout" } : { back: true, turn, tilt: 0.7 };
  ledge(P, x, y, k);
  rimmed(P, (Q) => P.with(act(t, { x, foot: y, top: y - h, snap: 4, keys }), () => C.figure(dark ? night(Q, dark) : Q, d, { x, y, h, ...how, wind, raise: arm(d), smear: arm(d - 1 / 12) })), [2.7, 1.5, 0.4], 7, -5, 3);
}
// the sea's gold thrown up where a fist has broken the lip: drops on their own arcs, each dragging its tail, falling back
function splash(P, age, x, y, k, seed) {
  if (age < 0 || age > 0.46) return;
  const away = ramp(0.2, 0.46, age);
  P.fill(C.ring(x, y, k * 13 * (0.5 + outCubic(age * 7)), 0.8, 24), { col: [1, 0.55, 0.1], add: 1, soft: k * 11, a1: 0.55 * (1 - away) });
  for (let i = 0; i < 15; i++) {
    const an = -1.5708 + (hash(seed + i) - 0.5) * 2.7, v = k * (45 + 80 * hash(seed + i + 9)), s = age + 0.035, w = k * (0.6 + 1.6 * hash(seed + i + 3) ** 2) * (1 - away);
    if (w < 1) continue;
    const at_ = (u) => [x + Math.cos(an) * v * u, y + Math.sin(an) * v * u + k * 170 * u * u];
    const tail = [at_(Math.max(0, s - 0.13)), at_(s - 0.06), at_(s)];
    P.line(tail, [0, w * 1.2 + 3.5, w * 2 + 5], "#5a1c10");
    P.line(tail, [0, w * 1.2, w * 2], [1.35, 0.8, 0.2]);
    P.line([at_(s - 0.05), at_(s - 0.025), at_(s - 0.004)], [0, w * 0.7, w * 0.9], [2.3, 1.95, 1.1]);
  }
}
// a ring of dust thrown out along the ground from round a point of the world
function dustRing(P, v, age, [x, z], r, seed) {
  if (age < 0 || age > 0.6) return;
  for (let i = 0; i < 30; i++) {
    const an = (i / 30) * 6.283 + hash(seed + i), rr = r * (0.3 + 0.7 * outCubic(age * 3)) * (0.75 + 0.5 * hash(seed + i + 4)), q = at(v, [x + Math.cos(an) * rr, 2 + 7 * hash(seed + i + 8) * outCubic(age * 4), z + Math.sin(an) * rr * 0.45]);
    if (q.z > 5) P.fill(C.ring(q.x, q.y, q.k * (2.2 + 7 * age * (0.5 + hash(seed + i + 2))), 0.7), { col: i % 3 ? "#a8522e" : "#e09058", a1: 0.8 * (1 - ramp(0.12, 0.6, age)), soft: 4 + q.k * 2 });
  }
}

// at the wall's foot: the whole of him against the sun, the wall at his waist, the small one on his ledge. Both fists come down
function standoff(F, t) {
  const a = t - 8.8, v = S.view("WIDE", t), G = S.G;
  S.wall(F, v, t, "WIDE");
  const sun = S.sunAt(v, "WIDE");
  F.sky("BW_RAYS", { t, a: "#ff8a24", b: [sun.x, sun.y, 460, 210], k: 0.34 + (a > 0 ? 0.3 * Math.exp(-a * 5) : 0), blend: "add" });
  const big = titan(v, t, { G, hands: [walk(WIDE.L, t), walk(WIDE.R, t)], heave: WIDE.heave, roar: a < 0 ? 0.25 : 0.45 + 0.55 * outCubic(a * 6), pitch: walk([[8.6, [0.2]], [8.8, [0.15]], [9.32, [0.02]]], t)[0] });
  F.cels((P) => S.throwing(P, v, S.loose(v, t), big.foot.z));
  F.cels((P) => rimmed(P, big.draw, [2.4, 1.25, 0.28], 0, -5, 5));
  S.wall(F, v, t, "WIDE", { far: big.foot.z - 7 });
  F.cels((P) => {
    for (const [i, x] of S.NOTCH.entries()) { const q = at(v, [x, 51, 2]); if (a >= 0 && a < 0.22) C.cracks(P, q.x, q.y, 10 * q.k, outCubic(a * 12 + 0.4) * (1 - ramp(0.08, 0.22, a)), i + 4); splash(P, a, q.x, q.y, q.k, i * 40 + 3); }
    dustRing(P, v, a, [G.x, G.z + 4], 70, 60);
    S.throwing(P, v, S.loose(v, t), 0, big.foot.z);
  });
  // the small one does it first: both fists up, held, and down, and the giant's come down with them
  const e = smooth(8.8, 9.3, t);
  F.cels((P) => smith(P, t, { x: mix(296, 262, e), y: 690 + 14 * e, h: 408 + 26 * e, turn: 0.94, wind: 2.6 + (a > 0 ? 2 * Math.exp(-a * 4) : 0), arm: (u) => (u < 8.66 ? 1 : mix(1.05, -1, inCubic(ramp(8.66, 8.8, u)))) + 0.6 * smooth(8.95, 9.2, u), keys: [[8.55, -0.085, -0.05, -0.03], [8.7, -0.09, -0.05, -0.03], [8.82, 0.11, 0.1, 0.035], [9.2, 0.02, 0.03, 0]] }));
  embers(F, t, 1.1);
  return { bars: 0.04, bloom: 0.85, knee: 0.85, flash: a >= 0 && a < 0.04 ? 0.25 : 0, flashC: [1, 0.85, 0.55], zoomBlur: a > 0 ? 0.06 * Math.exp(-a * 10) : 0, zoomAt: [0.6, 0.5], fringe: 0.012 };
}

// his face, very near and from below, a dark mass with only the eyes alight; then the jaw drops, the furnace lights him and his fist
// leaves past the lens
function roar(F, t) {
  const a = t - 9.44, rise = smooth(9.3, 9.44, t), open = a < 0 ? 0 : outBack(ramp(0, 0.14, a)), u = ramp(9.29, 9.72, t);
  F.sky("DUSK", { t, b: [650, 250, 1180, 0], k: 0.3 + 0.2 * open, zoom: 1.7, y: 300 });
  F.sky("BW_RAYS", { t: t * 2.4, a: "#ff5a10", b: [672, 300, 520, 300], k: 0.3 + 0.45 * open, blend: "add" });
  if (a > 0) F.sky("SPEED", { t, a: "#ffb060", aa: 0.75 * (1 - 0.5 * ramp(0.16, 0.32, a)), b: [665, 390, 0.62, 0], blend: "over" });
  const cam = { x: 648, y: mix(366, 330, u), zoom: walk([[9.29, [0.72]], [9.44, [0.95]], [9.52, [1.18]], [9.72, [1.42]]], t)[0], roll: mix(-0.17, 0.02, outCubic(u)) };
  const o = { x: 662, y: 2075, h: 2040, expression: a > 0 ? "shout" : "calm", roar: 0.2 + 1.05 * open, glow: 0.7 + 0.6 * rise + 0.7 * open, wind: 1.2 + 3 * open, yaw: mix(-0.42, -0.16, rise) + 0.14 * smooth(9.44, 9.66, t), pitch: mix(mix(0.5, 0.18, rise), -0.08, open), handL: [-415, -735], handR: [415, -735], elbowsUp: true };
  F.cels((P) => {
    rimmed(P, (Q) => colossus(night(Q, 1.05 - 0.8 * outCubic(a * 7)), twos(t, 24), o), [2.6, 1.3, 0.22], -10, -11, 3);
    // the breath out of him, hot and fast
    if (a > 0) for (let i = 0; i < 26; i++) { const k = (a * 2.6 + hash(i)) % 1, an = 1.5708 + (hash(i + 5) - 0.5) * 2.4, r = 90 + 560 * k; P.fill(C.ring(662 + Math.cos(an) * r * 1.3, 450 + Math.sin(an) * r * 0.55, 10 + 46 * k, 0.7), { col: "#ffc890", a1: 0.3 * (1 - k) * ramp(0, 0.08, a), soft: 14 + 30 * k }); }
  }, cam);
  const go = ramp(9.55, 9.73, t) ** 1.7;
  if (go > 0) F.cels((P) => punch(P, t, [1900, -300], [mix(1620, 760, go), mix(-60, 430, go), mix(560, 1250, go)]));
  embers(F, t, 1.6);
  return { bars: 0.05, bloom: 0.75 + (a > 0 ? 0.3 * Math.exp(-a * 5) : 0), knee: 0.9, zoomBlur: a > 0 ? 0.08 * Math.exp(-a * 9) + 0.05 * go : 0, zoomAt: [0.52, 0.48], fringe: 0.012 + (a > 0 ? 0.02 * Math.exp(-a * 6) : 0) };
}

// his fist has gone past us and away into the stones: the wall swings round as it goes, hangs, and is struck
function smash(F, t) {
  const a = t - 10.05, v = S.view("FIST", t), q = at(v, [S.C[0], S.C[1], 1.5]), items = S.loose(v, t);
  S.wall(F, v, t, "FIST");
  if (a >= 0) F.sky("BW_RAYS", { t, a: "#ffb844", b: [q.x, q.y, 380, 95], k: 0.35 + 0.8 * Math.exp(-a * 6), blend: "add" });
  F.cels((P) => {
    if (a >= 0) C.cracks(P, q.x, q.y, 540, outCubic(a * 12 + 0.35) * (1 - ramp(0.16, 0.34, a)), 11);
    const u = outCubic(ramp(9.72, 9.93, t)), s = inCubic(ramp(9.96, 10.05, t)), push = outCubic(a * 7);
    const w = a < 0 ? 1 / mix(mix(1 / 1150, 1 / 430, u), 1 / 520, s) : 520 + 40 * push;
    punch(P, t, [1560, -200], a < 0 ? [mix(mix(760, q.x + 470, u), q.x, s), mix(mix(430, q.y - 330, u), q.y, s), w] : [q.x - 44 * push, q.y + 24 * push, w]);
    if (a >= 0) burst(P, a, q.x - 130, q.y + 70, 30, 1000, [2.5, 1.5, 0.4], 11);
    S.throwing(P, v, items);
    if (a >= 0) for (let i = 0; i < 16; i++) { const an = 1.4 + 3.6 * hash(i + 2), r = (120 + 330 * hash(i + 6)) * outCubic(a * 4); P.fill(C.ring(q.x + Math.cos(an) * r * 1.2, q.y + Math.sin(an) * r * 0.7, 24 + 150 * a * (0.4 + hash(i)), 0.72), { col: "#b06040", a1: 0.7 * (1 - ramp(0.1, 0.36, a)), soft: 18 }); }
  });
  // the same blow, his size: cocked while the fist hangs, thrown as it falls
  F.cels((P) => smith(P, t, { x: 232, y: 704, h: 410, front: true, dark: 0.15, wind: 3.2, arm: (u) => (u < 9.97 ? 0.25 + 0.75 * smooth(9.74, 9.93, u) : mix(1, -1, inCubic(ramp(9.97, 10.05, u)))) + 0.4 * smooth(10.2, 10.38, u), keys: [[9.72, 0, 0, 0], [9.85, -0.08, -0.05, -0.03], [10.07, 0.11, 0.1, 0.035], [10.4, 0.02, 0.02, 0]] }));
  embers(F, t, 1.4);
  return { bars: 0.05, bloom: 0.8 + (a > 0 ? 0.4 * Math.exp(-a * 8) : 0), knee: 0.86, flash: a >= 0 && a < 0.04 ? 0.25 : 0, flashC: [1, 0.86, 0.5], zoomBlur: a > 0 ? 0.09 * Math.exp(-a * 11) : 0.05 * (1 - ramp(9.72, 9.84, t)), zoomAt: [q.x / 1280, 1 - q.y / 720], fringe: 0.014 };
}

// one move: from the hole up over the town until the whole wall and the sea behind it are in the frame, and straight back down at him
function soar(F, t) {
  const v = S.view("DIVE", t), G = S.G, items = S.loose(v, t);
  const big = titan(v, t, { G, hands: [walk(DIVE.L, t), walk(DIVE.R, t)], heave: DIVE.heave, roar: 0.5, yaw: -0.3, pitch: walk([[10.4, [0.06]], [10.9, [0.16]]], t)[0] });
  S.wall(F, v, t, "DIVE");
  const sun = S.sunAt(v, "DIVE");
  F.sky("BW_RAYS", { t, a: "#ff9424", b: [sun.x, sun.y, 560, 90], k: 0.32, blend: "add" });
  F.cels((P) => {
    // each blow sends a ring of the sea's light racing out over the face of the wall
    for (const [T, R] of [[10.42, 80], [10.82, 120]]) {
      const u = ramp(T, T + 0.34, t);
      if (u <= 0 || u >= 1) continue;
      const r = R * outCubic(u);
      let run = [];
      const stroke = () => { if (run.length > 2) { P.line(run, [0, 16 * (1 - u), 0], [1.6, 0.7, 0.1], { add: 0.6, soft: 8, a1: 1 - u }); P.line(run, [0, 6 * (1 - u) + 1, 0], [2.7, 2.1, 1.1], { a1: 1 - u * u }); } run = []; };
      for (let i = 0; i <= 56; i++) { const an = (i / 56) * 6.283, y = S.C[1] + r * Math.sin(an) * 0.7; if (y > 53 || y < 1) stroke(); else { const q = at(v, [S.C[0] + r * Math.cos(an), y, 1.8]); run.push([q.x, q.y]); } }
      stroke();
    }
    S.throwing(P, v, items, big.foot.z);
  });
  F.cels((P) => rimmed(P, big.draw, [2.4, 1.3, 0.35], 0, -4, 5));
  S.wall(F, v, t, "DIVE", { far: big.foot.z - 8 });
  F.cels((P) => {
    for (const T of [10.42, 10.82]) { const q = at(v, [S.C[0], S.C[1], 2]); splash(P, t - T, q.x, q.y, Math.min(7, q.k * 1.2), T * 100); }
    dustRing(P, v, t - 10.42, [G.x, G.z + 6], 90, 90);
    dustRing(P, v, t - 10.82, [G.x, G.z + 6], 110, 130);
    S.throwing(P, v, items, 0, big.foot.z);
    // gulls under us, to say how high this is
    gulls(P, t * 2.2, 700, 180, 9, "#2a0a10");
  });
  embers(F, t, 0.9);
  const q = at(v, [S.C[0], S.C[1], 0]), since = t - (t < 10.82 ? 10.42 : 10.82);
  return { bars: 0.04, bloom: 0.65, knee: 0.92, flash: (t >= 10.42 && t < 10.46) || (t >= 10.82 && t < 10.86) ? 0.28 : 0, flashC: [1, 0.86, 0.5], zoomBlur: (since > 0 ? 0.04 * Math.exp(-since * 12) : 0) + 0.035 * Math.max(0, Math.sin(3.1416 * ramp(10.45, 10.62, t))), zoomAt: [q.x / 1280, 1 - q.y / 720], fringe: 0.012 };
}

// the other way round: his face, the giant standing behind him with the same fist drawn back. Then that fist, into the lens
function call(F, t) {
  const go = inCubic(ramp(11.02, 11.15, t)), lean = smooth(10.9, 11.03, t), cam = { x: mix(520, 540, lean), y: mix(228, 252, lean), zoom: mix(0.8, 0.88, lean), roll: mix(0.08, 0.04, lean) };
  F.sky("DUSK", { t, b: [330, 120, 620, 0], k: 0.55, zoom: 1.4 });
  F.sky("BW_RAYS", { t: t * 2, a: "#ff6a14", b: [360, 170, 620, 220], k: 0.75, blend: "add" });
  F.cels((P) => rimmed(P, (Q) => colossus(night(Q, 0.95), twos(t, 24), { x: 500 - 20 * lean, y: 2230 + 20 * lean, h: 2300, expression: "shout", roar: 0.55, glow: 1.3, wind: 3, yaw: 0.12, pitch: 0.12, handL: [-440, -620], handR: [268 + 16 * lean, -880 - 40 * lean], elbowsUp: true }), [2.5, 1.2, 0.25], 0, -10, 5));
  F.cels((P) => rimmed(P, (Q) => C.bust(Q, t, { expression: "shout", glow: 1.4 + 1.2 * lean, wind: 3.4, strike: -0.2 - 0.24 * lean, noFist: go > 0, yaw: 0.12, pitch: -0.04 }), [2.7, 1.5, 0.4], 10, -7, 4), cam);
  if (go > 0) F.cels((P) => {
    const x = mix(1100, 570, go), y = mix(410, 420, go), k = mix(1.1, 4.1, go);
    C.limb(P, [1120, 740], [x + 30 * k, y + 110 * k], 90 + 30 * k, 62 * k, { col: C.COAT.lit, rim: [2.4, 1.3, 0.35], inkW: 8 });
    C.fist(P, { x, y, k, roll: -0.24, rim: [2.5, 1.5, 0.4], glow: 1 });
  });
  if (go > 0) F.sky("SPEED", { t, a: "#ffe0a0", aa: 0.9 * ramp(0, 0.3, go), b: [mix(1100, 570, go), mix(410, 420, go), 0.55, 0], blend: "over" });
  embers(F, t, 1.6);
  return { bars: 0.05, bloom: 0.7, knee: 0.92, zoomBlur: 0.1 * go, zoomAt: [0.45, 0.42], fringe: 0.012 + 0.02 * go };
}

// the blow, as two drawings of one value against the other: him and the giant as they are, then only the fist and what it breaks
function impact(F, t) {
  const second = t - S.BLOW >= 0.042, bg = second ? "#160404" : "#fff1d0", fg = second ? "#fff6e0" : "#160404";
  F.cels((P) => {
    impactBack(P, bg, fg, second ? 470 : 500, second ? 380 : 400);
    if (!second) {
      const gx = 920, gy = 1000, h = 1000, U = (x, y) => [gx + x, gy + y];
      colossus(twoTone(P, fg, bg, 6), t, { x: gx, y: gy, h, expression: "shout", roar: 1, handL: [-385, -610], handR: [440, -930], elbowsUp: true });
      // what makes him a face and not a lump: eyes, the open maw with its two fangs, the iron, the breaks in him
      for (const s of [-1, 1]) P.fill(poly([U(s * 26, -880), U(s * 96, -924), U(s * 92, -892), U(s * 54, -868)]), { col: bg, wob: 0 });
      P.fill(poly([U(-60, -806), U(-20, -794), U(0, -808), U(20, -794), U(60, -806), U(40, -752), U(0, -730), U(-40, -752)]), { col: bg, wob: 0 });
      for (const s of [-1, 1]) P.fill(poly([U(s * 24, -798), U(s * 44, -800), U(s * 30, -764)]), { col: fg, wob: 0 });
      P.fill(C.ring(...U(0, -632), 76, 1, 20), { col: bg, wob: 0 }); P.fill(C.ring(...U(0, -632), 48, 1, 20), { col: fg, wob: 0 }); P.fill(C.ring(...U(0, -632), 24, 1, 16), { col: [2.5, 1.5, 0.3], wob: 0 });
      for (const q of [[[-270, -668], [-160, -606], [-104, -576], [-90, -566]], [[272, -664], [168, -604], [104, -576], [90, -566]], [[0, -548], [10, -490], [-8, -440], [0, -400]], [[-118, -790], [-190, -730], [-258, -760]], [[190, -230], [150, -160], [186, -90]], [[-190, -230], [-150, -160], [-186, -90]]]) P.line(q.map((p) => U(...p)), [0, 13, 10, 0], bg);
      C.figure(twoTone(P, fg, bg), t, { x: 214, y: 716, h: 470, back: true, turn: 1, raise: -0.85, wind: 3.4 });
      P.line([[350, 500], [500, 400]], [4, 30], [2.4, 0.9, 0.08]);
    } else {
      punch(twoTone(P, fg, bg, 3), t, [1560, -40], [560, 390, 370]);
      for (const [k, [x0, y0, x1, y1]] of [[650, 352, 1240, 90], [700, 430, 1180, 230]].entries()) P.line(zig(x0, y0, x1, y1, 8, 74, k * 7 + 2), [4, 17, 8, 13, 0], bg);
      for (let i = 0; i < 9; i++) { const an = 1.9 + (i / 9) * 4.4 + 0.3 * hash(i), r = 420 + 330 * hash(i + 3); P.line(zig(470, 380, 470 + Math.cos(an) * r, 380 + Math.sin(an) * r * 0.75, 7, 70, i * 9), [30, 16, 0], fg); }
    }
    P.fill(Array.from({ length: 18 }, (_, i) => { const an = (i / 18) * 6.283 + 0.1, r = i % 2 ? 34 : 110 + 80 * hash(i + 2); return [(second ? 470 : 500) + r * Math.cos(an), (second ? 380 : 400) + r * Math.sin(an) * 0.8, 1]; }), { col: [2.5, 1.5, 0.3], ink: fg, inkW: 6, wob: 0 });
  });
  return { bars: 0.04, bloom: 0.25, grain: 0.02, fringe: 0.03 };
}

// the wall is open: all the sea's light at once, the giant black against it, and his own fists going up
function breach(F, t) {
  const a = t - S.BLOW - 0.083, v = S.view("BREACH", t), G = S.G2, items = S.loose(v, t);
  S.wall(F, v, t, "BREACH");
  const q = at(v, [S.C[0], S.C[1] + 2, 0]);
  F.sky("BW_RAYS", { t: t * 1.5, a: "#ffc662", b: [q.x, q.y, 620, 40], k: 0.16 + 0.7 * Math.exp(-a * 9), blend: "add" });
  const big = titan(v, t, { G, hands: [BREACH.L, BREACH.R], heave: BREACH.heave, roar: 1, yaw: -0.3, pitch: 0.06 });
  F.cels((P) => S.throwing(P, v, items, big.foot.z, 1e9, true));
  F.cels((P) => rimmed(P, (Q) => big.draw(night(Q, 1.05)), [2.7, 1.55, 0.45], -11, -5, 7));
  S.wall(F, v, t, "BREACH", { far: big.foot.z - 9 });
  F.cels((P) => {
    dustRing(P, v, a + 0.1, [S.C[0], 12], 80, 200);
    S.throwing(P, v, items, 0, big.foot.z, true);
  });
  // and the small one, whose fist it was: from the end of the punch up to both fists over his head
  F.cels((P) => smith(P, t, { x: mix(262, 236, ramp(11.23, 11.55, t)), y: 700, h: 386, wind: 5.5, dark: 0.3, front: true, arm: (u) => walk([[11.23, [-0.9]], [11.33, [-0.8]], [11.43, [1.05], true], [11.55, [1]]], u)[0], keys: [[S.BLOW, 0.11, 0.09, 0.035], [11.33, 0.04, 0.09, 0.02], [11.45, -0.07, -0.05, -0.02], [11.55, 0, 0, 0]] }));
  embers(F, t, 1.6);
  return { bars: 0.04, bloom: 0.55, knee: 0.98, fringe: 0.012 + 0.03 * Math.exp(-a * 9), zoomBlur: 0.05 * Math.exp(-a * 12), zoomAt: [q.x / 1280, 1 - q.y / 720], flash: a < 0.042 ? 0.18 : 0, flashC: [1, 0.9, 0.62], vig: 0.5 };
}

const climb = (F, t) => {
  const o = (t < 9.29 ? standoff : t < 9.73 ? roar : t < 10.4 ? smash : t < 10.9 ? soar : t < S.BLOW - 1e-6 ? call : t < S.BLOW + 0.083 ? impact : breach)(F, t);
  F.cels((P) => passing(P, t));
  return o;
};

// ---- the shots, in order: [start, draw] -------------------------------------------------------------------------------------------
const SHOTS = [
  // the pup at rest; the world turns, the ground splits under it, and it stands up out of the fire as someone else
  [0, (F, t) => {
    const k = smooth(0.85, 1.55, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 540, k), zoom: mix(1, 2.5, k) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#ff5a10", aa: 1.05 * smooth(0.8, 1.35, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
    const g = outCubic(ramp(0.9, 1.3, t));
    // the plate's own pup stays until fire is over it; then its outline grows into his, face and all, and they swap under one flash
    const u = ramp(1.17, 1.34, twos(t, 24));
    F.cels((P) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, r = 150 + 130 * hash(i); fissure(P, zig(PUP[0], FEET - 6, PUP[0] + r * Math.cos(a) * 1.25, FEET - 6 + r * Math.sin(a) * 0.42, 6, 26, i * 9), 6, g); } }, cam);
    if (t > 0.98) flames(F, t, PUP[0], FEET + 4, 92, 330 * outCubic(ramp(0.98, 1.3, t)), 1 - 0.55 * smooth(1.4, 1.65, t), cam);
    if (t > 1.02 && t < 1.3) flames(F, t + 5, PUP[0] - 4, FEET + 16, 62, 170 * outCubic(ramp(1.02, 1.15, t)), 1, cam);
    F.cels((P) => {
      burst(P, t - 1.5, PUP[0], FEET - 130, 40, 300, [2.2, 0.9, 0.1], 5); // behind him
      if (t >= 1.17 && t < 1.4) { const v = smooth(0, 1, u); if (v < 0.4) { const q = morph(v, 0, 250); P.fill(q, { col: "#eaf2fc", col2: "#ffd07a", grad: [640, FEET, 640, FEET - 250] }); edge(P, q); features(P, v); } else grown(P, t, v, "power"); }
      if (t >= 1.4) {
        pool(P, 1); halo(P, 250, 1);
        P.with(act(t, { x: PUP[0], foot: FEET, top: 420, snap: 4.5, keys: [[0, 0, 0.1, 0], [1.46, -0.03, -0.07, 0], [1.62, 0, 0.015, 0]] }), () => C.figure(P, t, { x: PUP[0], y: FEET, h: 250, expression: "power" }));
      }
    }, cam);
    embers(F, t, smooth(0.9, 1.4, t));
    return { bloom: 0.9 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1, knee: mix(1.05, 0.75, k), flash: t >= 1.4 && t < 1.442 ? 0.8 : 0, flashC: [1, 0.9, 0.7] };
  }],
  // the harbour under the wall: he stands on the dry bed, looking up
  [1.7, (F, t) => {
    const u = smooth(1.7, 3.55, t), cam = { x: 640, y: mix(468, 300, u), zoom: mix(1.14, 1.0, u) };
    F.sky("DUSK", { t, b: [930, 112, 440, 58], ...cam });
    F.cels((P) => {
      gulls(P, t, 420, 70, 9);
      seawall(P, -90, 220, 540, 84);
      age(P, -60, 220, 540);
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
            P.fill(C.ring(640, 560, 150, 1.2, 24), { col: [1, 0.55, 0.15], add: 1, soft: 120, a1: 0.5 });
      // settles, leans in to look up the wall, draws a breath, sets his fist
      P.with(act(t, { x: 640, foot: 644, top: 332, breath: 2.6, wind: 1.6, keys: [[1.7, 0, -0.02, 0], [1.95, 0.035, 0.075, 0.03], [2.45, -0.075, -0.05, -0.04], [2.95, 0.055, 0.095, 0.045], [3.35, -0.01, 0.02, 0]] }), () =>
        C.figure(P, twos(t), { x: 640, y: 644, h: 336, back: true, wind: 2.2, tilt: smooth(2.1, 2.8, t), turn: 0.36 + 0.5 * smooth(2.5, 3.1, t), clench: smooth(2.7, 3.2, t) }));
    }, cam);
    embers(F, t, 0.5);
    return { bloom: 0.6, bars: 0.06 };
  }],
  // the eyes, very close. Stillness, then they open
  [3.6, (F, t) => {
    const d = twos(t), open = 0.12 + 0.88 * outBack(ramp(3.95, 4.2, d)), cam = { x: 640, y: 198, zoom: mix(3.75, 4.3, outCubic(ramp(3.6, 4.7, t))), roll: -0.05 };
    F.sky("DUSK", { t, b: [430, 300, 460, 70], zoom: 1.6, y: 260 });
    F.cels((P) => P.with(act(t, { x: 640, foot: 760, top: 40, wind: 0, snap: 4, keys: [[3.6, 0, 0, 0], [3.95, -0.004, 0.018, 0], [4.22, 0.006, -0.01, 0]] }), () =>
      C.bust(P, d, { expression: "power", noFist: true, open, glow: 0.4 + 2.2 * smooth(4.0, 4.25, t) - 0.5 * ramp(4.25, 4.7, t), yaw: 0.1 - 0.12 * smooth(3.9, 4.3, d), pitch: 0.09 * (1 - smooth(3.9, 4.2, d)), wind: 0.5 + 2 * smooth(4.0, 4.3, t) })), cam);
    embers(F, t, 0.8);
    return { bars: 0.13, bloom: 0.8 + 0.5 * Math.exp(-Math.abs(t - 4.2) * 7) };
  }],
  // the iron fist goes back, waits, and comes into his own chest
  [4.7, (F, t) => {
    // cocked back past the start (anticipation), held, then three drawings of swing, each smeared from the one before
    const hit = 5.66, a = t - hit, wind = ramp(4.7, 5.35, t), s = ramp(5.46, hit, t) ** 2, cock = -0.38 * smooth(5.0, 5.36, t) * (1 - ramp(5.44, 5.52, t));
    const from = a < 0 && s > 0.1 ? 0 : undefined; // the arc the fist has come along
    const cam = { x: mix(700, 668, outCubic(wind)) + 4 * s, y: mix(380, 368, wind) + (a >= 0.115 ? 58 : 0), zoom: (mix(1.0, 0.93, outCubic(wind)) + (a > 0 ? 0.14 * Math.exp(-a * 4) : 0)) * (a >= 0.115 ? 0.92 : 1), roll: -0.07 + 0.05 * s };
    if (a >= 0.035 && a < 0.115) { F.cels((P) => impactCel(P, a >= 0.075)); return { bars: 0.09, bloom: 0.25, grain: 0.02 }; }
    F.sky("DUSK", { t, b: [230, 250, 520, 120], zoom: 1.1 });
    F.cels((P) => { seawall(P, -130, 430, 900, 150); }, { ...cam, zoom: cam.zoom * 0.98 });
    if (a > 0) flames(F, t, 660, 800, 520, 560 * outCubic(a * 3), 0.9);
    // the fist bounces off the iron and settles; the chest gives
    const b = Math.max(0, a - 0.1), rebound = a > 0.1 ? 0.34 * Math.exp(-b * 6) * Math.sin(Math.min(b * 15, 3.1416)) : 0, recoil = a > 0 ? Math.exp(-b * 8) * (a > 0.1 ? 1 : 0.4) : 0;
    F.cels((P) => {
      if (s <= 0) for (let i = 0; i < 26; i++) { const u = (t * 1.5 + hash(i)) % 1, ang = hash(i + 7) * 6.283, r = 330 * (1 - u) + 50; P.line([[640 + Math.cos(ang) * r, 640 + Math.sin(ang) * r * 0.8], [640 + Math.cos(ang) * (r - 30 * u), 640 + Math.sin(ang) * (r - 30 * u) * 0.8]], [0, 5 * u, 0], [2.2, 0.9, 0.15]); }
      P.with(act(t, { x: 640, foot: 760, top: 60, snap: 4.5, wind: 0.5, body: 0.5, keys: [[4.7, 0, 0, 0], [5.0, -0.045, 0.03, -0.02], [5.36, -0.08, -0.025, -0.03], [5.62, 0.075, 0.07, 0.03], [5.9, -0.025, 0.015, -0.01]] }), () =>
        C.bust(P, a < 0 && s <= 0 ? twos(t) : t, { expression: a > 0.05 ? "shout" : "power", strike: s + cock - rebound, from, yaw: a < 0 ? 0.14 * smooth(5.0, 5.4, t) * (1 - s) : 0, recoil, wave: ramp(0.08, 0.5, a), charge: a >= 0 ? 1 : 0.2 + 0.6 * wind, crack: a >= 0 ? outCubic(a * 6) * (0.75 + 0.7 * ramp(0.1, 0.45, a)) : 0, wind: a > 0 ? 3 : 1, pitch: a > 0 ? -0.06 - 0.05 * recoil : 0.05 }));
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
      age(P, -90, 170, 440);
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
      const gy = mix(1180, 760, rise);
      if (t > 6.4) P.with(act(t, { x: 735, foot: gy, top: gy - 640, wind: 0, breath: 0.4, lag: 0.12, body: 0.5, keys: [[6.2, 0, 0.1, 0], [6.85, -0.06, 0.05, -0.025], [7.3, 0.04, -0.045, 0.02]] }), () =>
        colossus(P, twos(t), { x: 735, y: gy, h: 640, expression: "calm", handL: "brace", handR: "brace", yaw: 0.2 * (1 - smooth(6.9, 7.4, t)), pitch: 0.2 * (1 - smooth(6.9, 7.4, t)) }));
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
      // he drops, gets his fists under it, and hauls: the giant comes up as they do
      const d = twos(t), lift = (u) => (u < 6.62 ? -0.75 * smooth(6.2, 6.45, u) : mix(-0.75, 1, inCubic(ramp(6.62, 6.98, u))));
      P.with(act(t, { x: 300, foot: 626, top: 340, snap: 4, keys: [[6.2, 0, 0, 0], [6.42, 0.05, 0.11, 0.02], [6.92, -0.07, -0.05, -0.02], [7.3, -0.04, 0.02, -0.01]] }), () =>
        C.figure(P, d, { x: 300, y: 626, h: 310, expression: d > 6.75 ? "shout" : "power", brace: true, raise: lift(d), smear: lift(d - 1 / 12), charge: 1, wind: 3, yaw: 0.25 }));
    }, cam);
    embers(F, t, 1.5);
    return { bloom: 1, bars: 0.07 };
  }],
  // worm's eye from behind the small figure: the giant stands up off centre, the whole wall no higher than its waist
  [7.6, (F, t) => {
    const a = t - 8.8, e = smooth(0, 1, ramp(7.6, 8.8, t)), stand = outCubic(ramp(7.6, 8.2, t));
    const cam = { x: 640, y: mix(392, 362, e), zoom: mix(1.1, 0.94, e), roll: 0.07 };
    F.sky("DUSK", { t, b: [150, 190, 640, 66], ...cam });
    // seen from below: the courses close in toward the top
    const lean = (x, y) => [640 + (x - 640) * (1 - 0.14 * clamp((690 - y) / 260, 0, 1.2)), y];
    // turned three quarters: the far half narrower, the chest swung toward him; seen from below, broad at the feet
    const gx = 830, look = (x, y) => { const h = clamp((716 - y) / 690, 0, 1.1); return [gx + (x - gx) * (x > gx ? 0.76 : 1.08) * (1.14 - 0.34 * h) - 46 * h, 716 - (716 - y) * mix(0.78, 1, stand)]; };
    // up from the ground, over the head, down on the top of the wall at 8.8, and thrown back off it
    const lift = smooth(7.85, 8.55, t), slam = inCubic(ramp(8.66, 8.8, t)), back = a > 0 ? Math.sin(Math.min(1, a / 0.24) * 3.1416) : 0;
    const hx = mix(mix(440, 390, lift), 520, slam), hy = mix(mix(-150, -1120, lift), -455, slam) - 190 * back;
    const giant = { x: gx, y: mix(775, 716, stand), h: 690, expression: a > 0 ? "shout" : "calm", yaw: -0.46, pitch: a > 0 ? 0.08 : mix(-0.05, 0.2, e), handL: [-hx, hy], handR: [hx, hy], elbowsUp: t > 8.25 };
    const heave = act(t, { x: gx, foot: 716, top: 26, wind: 0, breath: 0.4, lag: 0.1, body: 0.6, snap: 3.5, keys: [[7.6, 0, 0.07, 0], [8.05, -0.02, -0.02, -0.01], [8.55, -0.055, -0.04, -0.03], [8.8, 0.045, 0.085, 0.025], [9.1, -0.015, 0.025, 0]] });
    const hits = colossusHands({ ...giant, y: 716, handL: [-520, -455], handR: [520, -455], elbowsUp: true }).map(([x, y, ux, uy]) => look(...heave(x + ux * 70, y + uy * 70)));
    const top = 446;
    F.cels((P) => {
      gulls(P, t * 2, 330, 160, 8);
      P.with(lean, () => { seawall(P, -460, top, 690, 66, 1760); age(P, -100, top, 690); spill(P, t, top + 2, 21); buttresses(P, [-20, 300, 570, 1110, 1390], top, 690); });
      // where they land the wall is notched, and the sea's light stands in the notch
      if (a >= 0) for (const [i, [px]] of hits.entries()) {
        const g = outCubic(a * 12 + 0.4);
        P.fill(poly([[px - 128 * g, top - 8], [px - 84, top + 34 * g], [px - 92, top + 80 * g], [px - 34, top + 70 * g], [px - 6, top + 132 * g], [px + 30, top + 76 * g], [px + 96, top + 92 * g], [px + 82, top + 34 * g], [px + 132 * g, top - 8]]), { col: "#c8501c", col2: "#1c0408", grad: [px, top, px, top + 120], ink: C.INK, inkW: 10, rim: [2.2, 1.4, 0.5], rimW: 10, rimDir: [0, 1], step: 16 });
        for (let j = 0; j < 3; j++) fissure(P, zig(px + (j - 1) * 50, top + 60, px + (j - 1) * 150 + (i ? 30 : -30), 600 + 70 * hash(i * 3 + j), 7, 46, i * 40 + j * 9), 7, outCubic(a * 7));
      }
    }, cam);
    flames(F, t, gx, 720, 300, 40 + 150 * (1 - ramp(7.6, 8.3, t)), 0.95, cam);
    const gt = a > 0 ? t : twos(t);
    F.cels((P) => P.with(look, () => P.with(heave, () => colossus(P, gt, giant))), cam);
    if (a >= 0) {
      F.cels((P) => {
        for (const [i, [px]] of hits.entries()) {
          C.cracks(P, px, top + 20, 190, outCubic(a * 9 + 0.3) * (1 - ramp(0.25, 0.55, a)), i + 4);
          burst(P, a, px, top, 22, 620, "#ffb060", i * 50);
          for (let j = 0; j < 7; j++) { const h = hash(i * 20 + j), X = px + (h - 0.5) * (120 + 620 * a), Y = top - (260 + 380 * hash(j + i * 7)) * a + 900 * a * a; block(P, X - 33, Y - 20, 66 + 26 * h, 40 + 14 * h, j + i, { a: (h - 0.5) * 12 * a, ink: 4, col: "#8a4a3e" }); P.fill(C.ring(px + 230 * (hash(j + 3) - 0.5) * (0.5 + a * 3), top + 10 - 90 * a * hash(j + i), 16 + 120 * a * (0.4 + hash(j + 5)), 0.7), { col: "#e0a066", a1: 0.7 * (1 - ramp(0.2, 0.55, a)), soft: 12 }); }
        }
      }, cam);
      F.cels((P) => P.with(look, () => P.with(heave, () => colossus(P, gt, { ...giant, fistsOnly: true }))), cam);
    }
    F.cels((P) => {
      houses(P, 694, 30, 0.34, 51, "#22090f", "#ff8a30", [2, 1.0, 0.25]);
      mud(P, 702, "#1c080a");
      if (a > 0) for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1, d = (130 + 620 * hash(i)) * outCubic(a * 2); P.fill(C.ring(gx + s * d, 706 - 34 * hash(i + 3), 28 + 70 * hash(i + 9) * outCubic(a * 2), 0.7), { col: "#c9764a", a1: 0.75 * (1 - ramp(0.15, 0.55, a)), soft: 14 }); }
      // the quay rock under him, running out of the frame
      P.fill(poly([[-200, 640], [40, 604], [150, 616], [276, 600], [372, 632], [404, 672], [498, 698], [552, 860], [-200, 860]]), { col: "#2c1012", col2: "#0e0406", grad: [200, 600, 200, 740], ink: C.INK, inkW: 6, rim: "#ff9a3a", rimW: 11, rimDir: [0.3, -1], tex: 0.8, step: 30 });
      for (const q of [[[150, 600], [172, 660], [142, 760]], [[262, 588], [300, 668], [380, 700], [420, 780]], [[-40, 650], [50, 690], [40, 780]]]) P.line(q, [2, 7, 2], "#0a0204");
      P.fill(C.ring(244, 628, 112, 0.16, 16), { col: "#0a0204", a1: 0.85, soft: 8 });
      // both fists up, held at the top, and down: his drawing first, the giant's after it
      const d = twos(t), arms = (u) => (u < 8.5 ? smooth(7.7, 8.25, u) - 0.1 * smooth(7.6, 7.75, u) * (1 - smooth(7.75, 7.9, u)) : mix(1, -1, inCubic(ramp(8.55, 8.75, u))) + 0.5 * smooth(8.95, 9.2, u));
      P.with(act(t, { x: 244, foot: 630, top: 326, snap: 4, keys: [[7.6, 0, 0.03, 0], [7.9, -0.04, -0.04, -0.02], [8.4, -0.085, -0.05, -0.03], [8.68, 0.11, 0.1, 0.035], [9.1, 0.03, 0.04, 0]] }), () =>
        C.figure(P, d, { x: 244, y: 630, h: 326, back: true, wind: 2.6, turn: 0.55, tilt: smooth(7.7, 8.3, t), raise: arms(d), smear: arms(d - 1 / 12) }));
    }, cam);
    embers(F, t, 1.3);
    return { flash: a >= 0 && a < 0.04 ? 0.7 : 0, flashC: [1, 0.85, 0.6], zoomBlur: a > 0 ? 0.07 * Math.exp(-a * 9) : 0, zoomAt: [0.62, 0.65], bloom: 0.8, bars: 0.04 };
  }],
  // the blow: the standoff, the roar, the fist, the wall from above, the hit, the breach
  [8.6, climb],
  // the block of 4,096 by 4,096 stones: the torn stones pack between his palms, both fists, and one line is left
  [11.55, (F, t) => {
    const hit = 11.9, a = t - hit, N = 22, S = 13, X = 640 - (N * S) / 2, Y = 384, BASE = Y + (N - 1) * S, D = 34, LINE = 522;
    // the camera opens from the stones between his palms up to his face, then leans into the hit
    const cam = { x: 640, y: a < 0 ? walk([[11.55, [370]], [11.72, [352]], [11.9, [356]]], t)[0] : mix(350, 364, ramp(11.55, 13.1, t)), zoom: a < 0 ? walk([[11.55, [1.14]], [11.72, [1.0]], [11.82, [1.0]], [11.9, [1.12]]], t)[0] : mix(1.14, 1.0, outCubic(a * 1.4)) };
    // the grade of the shot before: the same low sun on the same sea
    F.sky("GOLD", { t, b: [430, 318, 74, a < 0 ? 1.1 : mix(1.25, 1.05, smooth(0.1, 1.0, a))], ...cam });
    // the harbour bed stays dry until the flood: the sea is only beyond the line
    F.cels((P) => mud(P, LINE - 4, "#4a1c14"), cam);
    const lift = a < 0 ? smooth(11.74, 11.82, t) * (1 - inCubic(ramp(11.82, hit, t))) : 0;
    // half the collapse is over in the first 0.15 s; the hit frame already shows the dent
    const press = (d) => (a < 0 ? 0 : outCubic(ramp(-0.03, 0.62, a - d))), top = mix(Y, LINE, press(0));
    // palms beside the block while it packs, up, down on its top edge, then out past both edges
    const out = outCubic(ramp(0.02, 0.15, a)), cup = smooth(11.73, 11.79, t), hy = mix(mix(mix(-340, -610, cup), -1010, lift), -700, out), hx = mix(mix(mix(mix(290, 205, ramp(11.55, 11.62, t)), 150, cup), 330, lift), 470, out);
    const crumble = 0.2;
    const giant = { x: 640, y: 940, h: 940, elbowsUp: cup > 0.5, expression: "shout", pitch: a > 0 ? 0.1 : 0.14, handL: [-hx, a >= 0 && a < 0.1 ? -610 : hy], handR: [hx, a >= 0 && a < 0.1 ? -610 : hy] };
    if (a >= 0.035 && a < 0.115) { F.cels((P) => impactSquare(P, a >= 0.075)); return { bars: 0.06, bloom: 0.25, grain: 0.02 }; }
    const gt = a < 0 ? t : twos(t);
    const crush = act(t, { x: 640, foot: 940, top: 0, wind: 0, breath: 0.3, lag: 0.1, body: 0.6, snap: 5, keys: [[11.55, 0, 0, 0], [11.66, 0, 0.035, 0], [11.8, 0, -0.045, 0], [11.9, 0, 0.07, 0]] });
    if (a < crumble) F.cels((P) => P.with(crush, () => colossus(P, gt, giant)), cam);
    else F.cels((P) => { // he comes apart where he stood, top stones last, and the chest iron drops with them
      const age = a - crumble;
      for (let i = 0; i < 62; i++) {
        const h = hash(i + 400), side = i % 3 - 1, x0 = 640 + (side ? side * (190 + 190 * hash(i + 401)) : (hash(i + 402) - 0.5) * 330), y0 = 130 + (side ? 90 : 40) + 330 * hash(i + 403);
        const at = age - 0.13 * clamp((520 - y0) / 360, 0, 1), fall = Math.max(0, at), x = x0 + (x0 - 640) * 0.5 * Math.min(fall, 0.4) + 80 * (h - 0.5) * Math.min(fall, 0.4), r = 22 + 84 * hash(i + 404) ** 2 * (1 - 0.3 * Math.abs(side));
        // it lands on the near side of the line, its top under the bank, and sinks into the bed
        const land = LINE + 22 + r * 0.95 + 100 * hash(i + 405) ** 2, y = Math.min(y0 + 4600 * fall * fall, land), sunk = smooth(12.55, 12.98, t);
        if (sunk > 0.96) continue;
        const down = (px, py) => [px, land + r * 0.6 + (py - land - r * 0.6) * (1 - sunk)];
        // slabs, not tiles: long along one axis, broken at uneven corners, turning as they drop
        const th = h * 6.283 + Math.min(fall, 0.36) * 7 * (h - 0.5), c = Math.cos(th), sn = Math.sin(th), pt = (u, v) => [x + (u * c - v * sn) * r, y + (u * sn + v * c) * r, 1], j = (k) => 0.75 + 0.5 * hash(i * 9 + k);
        const q = [pt(-1.3 * j(0), -0.2), pt(-0.7, -0.8 * j(1)), pt(0.25, -0.6 * j(2)), pt(1.2 * j(3), -0.5), pt(1.05, 0.25 * j(4)), pt(0.3, 0.85 * j(5)), pt(-0.8 * j(6), 0.65)];
        P.with(down, () => {
        P.fill(q, { col: ["#3f3237", "#4c3a38", "#2b2129"][i % 3], col2: "#6e5650", grad: [x, y + r, x, y - r], ink: C.INK, inkW: 6, shade: "#1a1218", shadeW: r * 0.45, rim: "#ff9a3a", rimW: 9, tex: 0.75 });
        P.fill([q[0], q[1], q[2], pt(0.1, -0.05), pt(-0.6, 0.05)], { col: "#8a6a5a", a1: 0.85, clip: q });
        if (i % 4 !== 3) C.seam(P, [pt(-1.05, 0), pt(-0.35, 0.3 * j(7) - 0.2), pt(0.15, -0.05), pt(0.75, 0.4)], r * 0.09, 1 - 0.6 * ramp(0.3, 0.9, age), { clip: q });
        else P.line([pt(-0.5, -0.55), pt(-0.1, 0), pt(-0.3, 0.55)], [0, 5, 0], C.INK);
        });
      }
      const cy = Math.min(357 + 4600 * Math.max(0, age - 0.06) ** 2, LINE + 110), sunk = smooth(12.55, 12.98, t);
      if (sunk < 0.96) P.with((px, py) => [px, LINE + 160 + (py - LINE - 160) * (1 - sunk)], () => C.heartIron(P, 640, cy, 70, { charge: 1 - clamp(age * 2, 0, 1) }));
      for (let i = 0; i < 22; i++) P.fill(C.ring(640 + (hash(i + 410) - 0.5) * 760, 200 + 380 * hash(i + 411) + 220 * age, 34 + 190 * age * (0.4 + hash(i + 412)), 0.75), { col: "#c9885c", a1: 0.8 * (1 - ramp(0.1, 0.55, age)), soft: 26 });
    }, cam);
    F.cels((P) => {
      // the block has a top and a side once its stones are in
      if (t >= 11.64 && press(0) < 0.5) {
        const face = (q, col) => P.fill(poly(q), { col, ink: C.INK, inkW: 5, rim: [2.1, 1.4, 0.5], rimW: 6, rimDir: [0.6, -0.8], tex: 0.7, step: 30 });
        face([[X, top], [X + D, top - D * 0.7], [X + N * S + D, top - D * 0.7], [X + N * S, top]], "#d99560");
        face([[X + N * S, top], [X + N * S + D, top - D * 0.7], [X + N * S + D, BASE + S - D * 0.7], [X + N * S, BASE + S]], "#4a1e22");
        for (let c = 1; c < 6; c++) { const x = X + (c + 0.5 * (hash(c + 640) - 0.5)) * (N * S) / 6; P.line([[x, top], [x + D * 0.4, top - D * 0.3], [x + D, top - D * 0.7]], [2, 4, 2], C.INK); }
        P.fill(rect(X - 3, top, N * S + 6, BASE + S - top), { col: "#2a0c0e", ink: C.INK, inkW: 4, step: 30 });
      }
      // courses of uneven height, stones of uneven width: masonry, the lowest course filled first
      const stones = [];
      for (let r = 0, y = 0; y < N * S - 1; r++) {
        const hr = Math.min(N * S - y, 20 + Math.floor(20 * hash(r + 600)));
        for (let x = 0, c = 0; x < N * S - 1; c++) { let w = 22 + Math.floor(38 * hash(r * 17 + c + 620)); if (N * S - x - w < 22) w = N * S - x; stones.push([x, y, w, hr, r * 31 + c]); x += w; }
        y += hr;
      }
      // the courses flatten and run out sideways: they are the line
      const flat = smooth(0.3, 0.7, a);
      for (const [sx, sy, sw, sh, i] of a < 0.76 ? stones : []) {
        const h = hash(i + 1), deep = hash(i + 8), side = sx + sw / 2 < (N * S) / 2 ? -1 : 1, low = 1 - (sy + sh) / (N * S);
        // packing: each stone flies in from the wreck of the wall, the lowest courses first
        const u = outCubic(ramp(11.45 + 0.17 * low + 0.08 * h, 11.62 + 0.17 * low + 0.08 * h, t));
        const x = X + sx + (1 - u) * side * (260 + 420 * hash(i + 90)), y = Y + sy - (1 - u) * (-60 + 260 * hash(i + 91));
        const col = deep > 0.86 ? "#e0a064" : deep < 0.16 ? "#5c2a2c" : ["#b4654a", "#96503f", "#a85a44", "#c97c52"][Math.floor(hash(i) * 4)];
        const p = press(0.04 * h), c = (sx + sw / 2) / S, dent = a < 0 ? 0 : 30 * (1 - sy / (N * S)) * (Math.exp(-(((c - 2) / 3) ** 2)) + Math.exp(-(((c - 19) / 3) ** 2))) * (1 - p);
        const X2 = x, Y2 = mix(y, LINE - 12 + 18 * deep, p) + dent, w = sw, hh = mix(sh, 8 + 16 * hash(i + 3), p);
        if (flat < 0.5) {
          const tilt = (hash(i + 5) - 0.5) * (0.05 + 0.5 * (1 - u));
          if (p < 0.3) block(P, X2, Y2, w, hh, i, { col, a: tilt, ink: 3, detail: p < 0.2 }); else P.fill(rect(X2, Y2, w, hh), { col: deep > 0.5 ? "#a8582e" : "#82401f", step: 30 });
          if (deep > 0.7 && p < 0.2) P.line([[X2 + w * 0.25, Y2 + 3], [X2 + w * 0.45, Y2 + hh * 0.55], [X2 + w * 0.36, Y2 + hh * 0.85]], [0, 2.4, 0], C.INK);
        } else P.fill(poly([[X2 - 4, Y2 + hh], [X2 + w * 0.3, Y2 - 6 * h], [X2 + w * 0.65, Y2 + 5 * deep], [X2 + w + 4, Y2 + hh * 0.7], [X2 + w * 0.6, Y2 + hh + 5]]), { col: deep > 0.5 ? "#a8582e" : "#82401f", step: 30, wob: 0.3 });
        // some are squeezed out sideways and thrown
        const age = a - 0.03 - 0.2 * hash(i + 70);
        if (hash(i + 33) > 0.5 && age > 0 && age < 0.5) block(P, x + side * (260 + 420 * h) * age, mix(y, BASE, press(0.05 * h)) - (160 + 260 * h) * age + 1100 * age * age, sw * 0.7, sh * 0.7, i, { col, ink: 2, a: (h - 0.5) * 14 * age, k: 1.3 - age });
      }
    }, cam);
    // the fists again, over the block: they are on its top edge
    if (a < 0.1) F.cels((P) => P.with(crush, () => colossus(P, gt, { ...giant, fistsOnly: true })), cam);
    F.cels((P) => {
      if (a >= 0 && a < 0.5) for (const sx of [X + 56, X + N * S - 56]) { if (a < 0.2) C.cracks(P, sx, top + 8, 190 * (1 - a), outCubic(a * 8 + 0.4) * (1 - ramp(0.12, 0.2, a)), sx); burst(P, a, sx, top, 18, 620, [2.3, 1.5, 0.5], sx); }
      // one thin line, and the trees grow out of it
      const g = smooth(0.58, 0.72, a);
      if (g > 0) {
        // a low bank: uneven along both edges, lit on top, its shine lying in the water under it
        const bank = (k, dy, amp) => Array.from({ length: 35 }, (_, i) => [-200 + 50 * i, LINE + dy + amp * hash(i + k)]);
        const wide = mix(0.18, 1, outCubic(ramp(0.58, 0.86, a)));
        P.with((px, py) => [640 + (px - 640) * wide, py], () => P.fill([...bank(520, -2 - 8 * g, -28 * g), ...bank(560, 2 + 4 * g, 18 * g).reverse()], { col: "#d0863c", col2: "#7a341a", grad: [640, LINE - 20, 640, LINE + 14], rim: [2.3, 1.7, 0.7], rimW: 8, rimDir: [0, -1], tex: 0.8, step: 16 }));
        // the sea behind it lifts and glints
        for (let i = 0; i < 26; i++) { const u = (t * 0.9 + hash(i + 500)) % 1, x = 1360 * hash(i + 501) - 40, rise = 46 * smooth(0.6, 1.25, a), y = LINE - 12 - rise * hash(i + 502); P.line([[x - 50 * u, y], [x, y - 4], [x + 50 * u, y]], [0, 6 * (1 - u) * g, 0], [2.4, 1.9, 0.9]); }
      }
      for (let i = 0; i < 56; i++) { const x = -60 + 25 * i + 12 * (hash(i + 61) - 0.5); trees(P, x, x + 25, LINE - 5, 1, 0.9 + 0.7 * hash(i + 13), (a - 0.7) * 1.8, t + i); }
      // dust off the line, drifting
      for (let i = 0; i < 18; i++) { const age = a - 0.14; if (age <= 0) break; const s = i % 2 ? 1 : -1, d = (60 + 520 * hash(i + 4)) * outCubic(age * 1.6) + 70 * age; P.fill(C.ring(640 + s * d, LINE + 18 - 30 * hash(i) - 40 * age, 20 + 44 * hash(i + 8) * outCubic(age * 1.5), 0.6), { col: "#d89258", a1: 0.75 * (1 - ramp(0.5, 1.3, a)), soft: 14 }); }
      burst(P, a, 640, Y + 20, 34, 760, [2.3, 1.5, 0.5], 21);
    }, cam);
    F.cels((P) => houses(P, 752, 19, 0.66, 140, "#1a080d", "#ffb040", [2, 1.0, 0.25]), cam);
    // the small one, at our side of it: fists up with his, and down with his
    if (a < 0) F.cels((P) => smith(P, t, { x: 176, y: 708, h: 366, front: true, arm: (u) => walk([[11.55, [1]], [11.83, [1.05]], [11.9, [-1], true]], u)[0], keys: [[11.55, 0, 0, 0], [11.8, -0.08, -0.05, -0.02], [11.9, 0.11, 0.1, 0.035]] }));
    if (a < 0) F.sky("SPEED", { t, a: "#fff0c0", aa: 0.5 * ramp(11.8, hit, t), b: [640, 300, 0.45, 0], blend: "over" });
    embers(F, t, 1);
    return { flash: a >= 0 && a < 0.035 ? 0.9 : 0, zoomBlur: a > 0 ? 0.12 * Math.exp(-a * 7) : 0, zoomAt: [0.5, 0.75], bloom: 0.75 };
  }],
  // the sea comes in gold, through the gap in the line, straight at the lens
  [13.15, (F, t) => {
    const a = t - 13.15, cam = { x: mix(600, 670, a / 1.6), y: mix(398, 356, a / 1.6), zoom: mix(1.18, 1.0, outCubic(a / 1.6)), roll: mix(0.025, -0.012, a / 1.6) };
    F.sky("GOLD", { t, b: [660, 250, 70, 1.02], ...cam });
    const yF = mix(640, 860, ramp(0, 1.05, a) ** 1.3), spread = 1 + 1.7 * smooth(0.35, 1.3, a), rise = smooth(0.55, 1.45, a);
    F.cels((P) => {
      gulls(P, t * 1.6, 380, 130, 7);
      // the broken end of the wall
      courses(P, -160, 96, 3, 8, 124, 58, (r, c) => (c < 2.4 - r * 0.1 - (r < 3 ? 2 - r * 0.6 : 0) ? {} : null));
      // the dry harbour bed, then the bank and its line of trees, torn open in the middle
      P.fill([[-200, 404, 1], [1440, 398, 1], [1440, 900, 1], [-200, 900, 1]], { col: "#5a2618", col2: "#22090c", grad: [640, 420, 640, 700], ink: C.INK, inkW: 3, tex: 0.8, step: 24 });
      for (let i = 0; i < 30; i++) { const x = 1360 * hash(i + 71) - 40, y = 440 + 260 * hash(i + 5), k = 0.5 + (y - 400) / 220; P.line([[x - 34 * k, y], [x, y + 8 * (hash(i) - 0.5) * k], [x + 30 * k, y - 3 * k]], [0, 3.5 * k, 0], i % 3 ? "#160608" : "#b0582a"); }
      const bank = { col: "#54222c", col2: "#24090f", grad: [640, 350, 640, 424], ink: C.INK, inkW: 4, rim: [2.0, 1.3, 0.45], rimW: 8, rimDir: [0, -1], tex: 0.8, step: 24 };
      P.fill(poly([[-200, 356], [200, 348], [392, 354], [416, 322], [444, 330], [452, 364], [484, 368], [462, 392], [492, 426], [-200, 432]]), bank);
      P.fill(poly([[1440, 350], [1040, 346], [896, 354], [872, 316], [846, 326], [836, 362], [802, 370], [828, 394], [796, 424], [1440, 430]]), bank);
      for (let i = 0; i < 22; i++) { const x = -170 + 25 * i, k = 0.75 + 0.6 * hash(i + 13); if (x < 380) trees(P, x, x + 25, 358, 1, k, 9, t + i); trees(P, 1415 - 25 * i, 1440 - 25 * i, 354, 1, 1.75 - k * 0.6, x < 380 ? 9 : 0, t + i); }
      torrent(P, t, yF, spread);
      // far houses, then nearer: each one the front reaches lifts, leans and stands in the water
      [[210, 420, 452, 4, 0.55, 23, -1], [880, 1090, 448, 4, 0.55, 37, 1], [250, 480, 540, 3, 0.9, 5, -1], [830, 1050, 552, 3, 0.9, 61, 1], [60, 330, 668, 3, 1.3, 44, -1], [960, 1250, 676, 3, 1.3, 9, 1]].forEach(([x0, x1, y, n, k, seed, sd]) => {
        const g = smooth(0, 110, yF - y) * smooth(-60, 60, half(y, spread) - Math.abs((x0 + x1) / 2 - 645)), x = (x0 + x1) / 2, an = sd * g * (0.1 + 0.16 * rise + 0.03 * Math.sin(t * 5 + seed)), c = Math.cos(an), sn = Math.sin(an), dy = g * (10 + 44 * rise) * k;
        P.with((px, py) => [x + (px - x) * c - (py - y) * sn, y + (px - x) * sn + (py - y) * c + dy], () => houses(P, y, n, k, seed, k > 1 ? "#1a070b" : "#2a0c10", "#ffc050", [2, 1.0, 0.25], x0, x1));
        if (g > 0.05) { skirt(P, t, x0 - 30 * k, x1 + 80 * k, y + 6 - 26 * g * rise * k, k, seed); if (g < 0.8) foam(P, t, x - sd * 60 * k, y - 4, 40 * k, seed); }
      });
      const by = Math.min(yF - 46, 610 + 30 * rise);
      boat(P, 700 + 130 * a, by + 6 * Math.sin(t * 5), mix(0.5, 1.15, depthOf(by)), 0.24 * Math.sin(t * 4) + 0.2 * rise);
      if (yF < 800) for (let i = 0; i < 7; i++) { const x = 645 + half(yF, spread) * (i / 3 - 1) * 0.92; foam(P, t, x, yF + 44 * Math.sin((i / 6) * 3.1416) - 8, mix(16, 62, depthOf(yF)) * (0.7 + 0.5 * hash(i)), 300 + i * 17); }
      // the last and nearest wave stands up in front of the lens
      if (a > 0.9) {
        const top = mix(830, 596, outCubic(ramp(0.9, 1.45, a))), q = Array.from({ length: 22 }, (_, i) => { const u = i / 21, k = i % 3; return [-160 + 1600 * u + (k === 1 ? 30 : 0), top + 60 * u + [30, -42 - 34 * hash(i), 6][k] + 8 * Math.sin(t * 8 + i), k === 2 ? 1 : 0]; });
        P.fill([...q, [1440, 900, 1], [-160, 900, 1]], { col: "#a8421a", col2: "#2a0a0e", grad: [640, top, 640, top + 200], ink: "#4a150a", inkW: 6, rim: [2.3, 1.9, 1.0], rimW: 20, rimDir: [0.2, -1], tex: 0.5, step: 16 });
        P.fill([...q.map(([x, y, c]) => [x, y + 52, c]), [1440, 900, 1], [-160, 900, 1]], { col: "#66221a", col2: "#1c060a", grad: [640, top, 640, top + 220], rim: "#ffc050", rimW: 9, rimDir: [0, -1], step: 16 });
        for (let i = 1; i < 21; i += 3) foam(P, t, q[i][0], q[i][1] + 14, 36 + 26 * hash(i), 700 + i * 13);
      }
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
      // he breathes out, his weight drops, and he looks round at what he has let in
      P.with(act(t, { x: 650, foot: 624, top: 425, breath: 2.4, keys: [[14.75, 0, -0.02, 0], [15.05, 0.02, 0.07, 0.025], [15.6, -0.035, -0.02, -0.015]] }), () => {
        P.line(closed(outline(650, 624, 214)), Array(C.OUTLINE.length + 1).fill(13), [1.6, 0.9, 0.25], { add: 0.7, soft: 12, a1: 0.7 });
        C.figure(P, twos(t), { x: 650, y: 624, h: 214, back: true, wind: 1.6, turn: 0.35 + 0.65 * smooth(14.95, 15.5, t) });
      });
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
    F.cels((P) => P.with(act(t, { x: 640, foot: 760, top: 60, wind: 0.6, body: 0.5, keys: [[16.0, 0, 0, 0], [16.2, -0.025, -0.012, -0.01], [16.65, 0.02, 0.03, 0.008], [17.05, 0.004, 0.014, 0]] }), () => C.bust(P, d, { expression: "soft", noFist: true, yaw, dx: 34 * yaw, pitch: 0.05 - 0.04 * smooth(16.6, 17.0, d), roll: 0.05 * smooth(16.6, 17.1, d), dy: 7 * Math.sin((d - 16) * 4.6), wind: 3.2, rim: "#ffc040", open: (1 - smooth(16.6, 16.72, d)) * (1 - blink), charge: 0.15 })), cam);
    embers(F, t, 0.35);
    return { bloom: 0.75, bars: 0.1, flash: 0.45 * inCubic(ramp(17.14, 17.3, t)), flashC: [1, 0.92, 0.7] };
  }],
  // the island again. He burns down to the pup, on the pup's own spot
  [17.3, (F, t) => {
    const a = t - 17.3, z = mix(2.2, 1, smooth(0.45, 1.35, a)), cam = { x: mix(PUP[0], 640, smooth(0.45, 1.35, a)), y: mix(560, 360, smooth(0.45, 1.35, a)), zoom: z };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.4)), aa: 0, ...cam });
    // the same change run backwards: under one flash he is his own outline, which shrinks to the pup's
    const u = 1 - ramp(0.3, 0.54, twos(a, 24));
    if (a < 1.16) F.cels((P) => {
      pool(P, 1 - smooth(0.36, 0.6, a));
      if (a < 0.24) {
        halo(P, 250, 1);
        P.with(act(t, { x: PUP[0], foot: FEET, top: 420, keys: [[17.3, 0, 0, 0], [17.4, 0, 0.09, 0]] }), () => C.figure(P, t, { x: PUP[0], y: FEET, h: 250, expression: "soft" }));
      } else if (a < 0.56) {
        const v = smooth(0, 1, u);
        if (v >= 0.4) grown(P, t, v, "soft");
        else pupCel(P, 0); // the pup, fully drawn, not a shape between the two
      } else if (a < 1) pupCel(P, 0);
      // one puff takes the drawing away and leaves the island's own pup: no cross-fade
      const puff = outCubic(ramp(0.9, 0.95, a)) * (1 - ramp(1.02, 1.12, a));
      // one cloud of snow-dust: a single inked edge, a shaded underside, the lit top over it; it breaks apart as it shrinks
      if (puff > 0) for (const [col, grow, dy, k] of [["#5a4c8c", 2.5, 0, 1], ["#b9ace0", 0, 0, 1], ["#f4effd", 0, -0.2, 0.82]]) for (let n = 0; n < 11; n++) { const an = n * 0.63, far = (n ? 34 + 16 * hash(n + 2) : 0) * (1 + 1.4 * ramp(1.0, 1.12, a)), r = (n ? 22 + 16 * hash(n) : 52 * (1 - ramp(1.0, 1.06, a))) * puff; if (r > 0.5) P.fill(C.ring(648 + far * 1.35 * Math.cos(an), 608 + far * 0.85 * Math.sin(an) + dy * r, r * k + grow, 0.88), { col, wob: 0 }); }
      for (let i = 0; i < 34; i++) { // the last embers leaving him
        const hh = hash(i), an = hash(i + 5) * 6.283, v = 120 + 320 * hash(i + 9), age = a - 0.35, d = v * outCubic(age), X = PUP[0] + Math.cos(an) * d, Y = PUP[1] - 60 + Math.sin(an) * d * 0.6 - 120 * age, r = (3 + 7 * hh) * (1 - ramp(0.2, 0.9, age)), th = an + age * 7 * (hh - 0.5);
        if (age > 0 && r > 0.8) P.fill([[X + r * Math.cos(th), Y + r * Math.sin(th), 1], [X + r * 0.5 * Math.cos(th + 2), Y + r * 0.5 * Math.sin(th + 2), 1], [X - r * 1.6 * Math.cos(th), Y - r * 1.6 * Math.sin(th), 1]], { col: i % 3 ? [1.8, 0.55, 0.05] : "#3a1c14", wob: 0 });
      }
    }, cam);
    const out = 1 - smooth(0.6, 1.3, a);
    return { flash: a >= 0.24 && a < 0.282 ? 0.8 : 0.3 * (1 - smooth(0, 0.14, a)), flashC: [1, 0.92, 0.7], bloom: 0.45 * out, vig: 0.3 * out, grain: 0.03 * out, fringe: 0.01 * out, sat: 1, knee: mix(1.05, 0.75, out) };
  }],
];

export const load = async (F) => {
  F.shader("DUSK", DUSK); F.shader("GOLD", GOLD); F.shader("FIRE", FIRE);
  S.load(F);
  await F.loadPlates("pr-mujoco-3396");
};
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 18.4 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
