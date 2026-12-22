// The place the sign opens: a well of standing steles cut with writing, broken arches, a ring-cut dais on black glass, and the
// written flood that runs through it. Also the rift of daylight the clap leaves.
import { mix } from "../painter.js";
import { glsl } from "../gl.js";
import { hash } from "./seal-head.js";
import { INK, ribbon } from "./ringwright-hands.js";
import { glyph, GLYPH } from "./ringwright-script.js";

export const HORIZON = 455;
const TEAL = [0.35, 1.5, 1.35], COPPER = [1.9, 0.95, 0.35];
const quad = (a, b, c, d) => [[...a, 1], [...b, 1], [...c, 1], [...d, 1]];

// a broken arch: one stretch of a circle, thick, with dentils on its inner edge
function arch(P, x, y, r, w, a0, a1, col, lit) {
  const at = (a, k) => [x + k * Math.cos(a), y + k * Math.sin(a)];
  const spine = Array.from({ length: 15 }, (_, i) => at(mix(a0, a1, i / 14), r));
  const q = ribbon(spine, [w * 0.7, w, w, w * 0.6]);
  P.fill(q, { col, ink: INK, inkW: 2, rim: lit, rimW: w * 0.22, rimDir: [x < 640 ? 0.7 : -0.7, 0.6], tex: 0.4 });
  for (let a = a0 + 0.04, i = 0; a < a1; a += 26 / r, i++) if (hash(i + r) > 0.25) P.fill(quad(at(a, r - w * 0.18), at(a + 9 / r, r - w * 0.18), at(a + 9 / r, r + w * 0.14), at(a, r + w * 0.14)), { col: hash(i * 3 + r) > 0.82 ? lit : "#020b0a", wob: 0 });
}

// a standing slab cut with rows of writing. d 0 far .. 1 near: near ones are blacker, far ones drown in the green air
function stele(P, x, base, h, w, d, seed, t) {
  const left = x < 640, rim = left ? "#4fe8d2" : "#ff9a4c", side = left ? 1 : -1;
  const col = d < 0.4 ? "#10443c" : d < 0.75 ? "#0a2a26" : "#041412", top = base - h, dep = w * 0.28 * side;
  P.fill([[x + side * w / 2, base, 1], [x + side * w / 2 + dep, base - 12, 1], [x + side * w * 0.4 + dep, top + 16, 1], [x + side * w * 0.4, top + 26, 1]], { col: rim, col2: col, grad: [x, top, x, base - h * 0.35], hard: 0.5, ink: INK, inkW: 1.6 + d });
  const q = [[x - w / 2, base, 1], [x - w * 0.4, top + 26, 1], [x - w * 0.08, top, 1], [x + w * 0.4, top + 30, 1], [x + w / 2, base, 1]];
  P.fill(q, { col, col2: "#020908", grad: [x, top + h * 0.3, x, base], hard: 0.35, ink: INK, inkW: 1.8 + 1.6 * d, rim, rimW: 3 + 5 * d, rimDir: [side, -0.35], tex: 0.55 });
  // columns of script climbing the stone, under one carved ring
  const lamp = left ? TEAL : COPPER, dim = d < 0.4 ? "#2a7c6c" : "#22705f", ry = top + w * 0.55;
  if (d > 0.4) { const ringAt = (r) => Array.from({ length: 13 }, (_, i) => [x + r * Math.cos(i * 0.49 - 1.2 + t * 0.4), ry + r * Math.sin(i * 0.49 - 1.2 + t * 0.4)]); P.line(ringAt(w * 0.17), [w * 0.04, w * 0.04], lamp, { wob: 0 }); P.line(ringAt(w * 0.09), [w * 0.02, w * 0.02], dim, { wob: 0 }); }
  const y0 = ry + w * 0.34, size = Math.max(7, w * 0.15), pitch = size * 1.3, span = base - 14 - y0, cols = d < 0.4 ? 2 : 3;
  for (let c = 0; c < cols && span > pitch; c++) {
    const gx = x + (c - (cols - 1) / 2) * w * 0.24, v = t * (26 + 22 * hash(seed + c)) * (0.5 + d), first = Math.floor(v / pitch);
    for (let r = 0; r < Math.min(18, span / pitch); r++) {
      const id = first + r, y = y0 + r * pitch - (v % pitch) + pitch, k = hash(seed + id * 3 + c * 41);
      if (k < 0.16 || y > base - 14) continue;
      glyph(P, gx, y, size, 0, k * 997, k > 0.87 ? lamp : dim, Math.max(1.1, size * 0.13));
    }
  }
  P.line([[x - w * 0.12, top + 34], [x - w * 0.02, top + h * 0.4], [x - w * 0.16, top + h * 0.62]], [2, 1.4, 0], INK, { clip: q });
}

// a stele taken off at the waist: the stump, the top toppling away from the middle, rubble, and the burst where it was struck
function broken(P, x, base, h, w, d, t, age) {
  const cut = base - h * 0.5, s = x < 640 ? -1 : 1, fall = Math.min(1.4, age), turn = s * 2.2 * fall, c = Math.cos(turn), n = Math.sin(turn);
  stele(P, x, base, h * 0.5, w, d, x, t);
  // the raw break, still hot, and the dust it throws
  P.line([[-0.62, 8], [-0.3, -16], [-0.08, 12], [0.16, -22], [0.38, 6], [0.62, -12]].map(([u, v]) => [x + u * w, cut + v, 1]), [7, 7], [2.6, 1.5, 0.45], { wob: 0 });
  for (let i = 0; i < 9 && age < 1.1; i++) { const k = hash(i + x + 21), r = (22 + 56 * k) * Math.min(1, age * 4), cx = x + (i - 4) * w * 0.3 * (1 + age), cy = cut + 20 * (hash(i + 5) - 0.5) - 90 * age * k; P.fill(Array.from({ length: 9 }, (_, j) => [cx + r * (1 + 0.2 * (j % 2)) * Math.cos(j * 0.698), cy + r * 0.7 * (1 + 0.2 * (j % 2)) * Math.sin(j * 0.698)]), { col: "#6fae9a", a1: 0.65 * (1 - age / 1.1), soft: 5, wob: 0 }); }
  if (fall < 1.2) P.with((px, py) => { const dx = px - x, dy = py - (cut - h * 0.28); return [x + dx * c - dy * n + s * 190 * fall, cut - h * 0.28 + dx * n + dy * c - 90 * fall + 430 * fall * fall]; }, () => stele(P, x, cut - 8, h * 0.52, w * 0.92, d, x + 5, t));
  for (let i = 0; i < 16; i++) {
    const k = hash(i + x), a = -2.9 + 2.7 * hash(i + x + 7), v = 190 + 480 * k, u = Math.min(1.5, age), px = x + Math.cos(a) * v * u, py = cut + Math.sin(a) * v * u + 520 * u * u, r = 10 + 34 * k * k, th = k * 9 + u * 8;
    if (py < 760) P.fill([0, 2.1, 4.2].map((j) => [px + r * Math.cos(th + j), py + r * Math.sin(th + j), 1]), { col: i % 3 ? "#1c5a4e" : "#e8a055", ink: INK, inkW: 3, rim: "#ffd08a", rimW: 8, wob: 0 });
  }
  const hit = Math.exp(-age * 4.5);
  if (hit > 0.05) P.fill(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, r = (i % 2 ? 40 : 230) * hit; return [x + r * Math.cos(a), cut + r * Math.sin(a), 1]; }), { col: [2.6, 1.9, 0.8], wob: 0 });
}

// a band of writing hanging in the air
export function scroll(P, pts, w, t, o = {}) {
  const spine = pts.map(([x, y], i) => [x + 9 * Math.sin(t * 0.9 + i * 1.7), y + 12 * Math.sin(t * 1.2 + i * 2.3)]);
  const q = ribbon(spine, pts.map((_, i) => w * (0.35 + 0.65 * Math.sin(((i + 0.3) / (pts.length - 0.4)) * 3.14))));
  P.fill(q, { col: o.col ?? "#cdb890", col2: o.col2 ?? "#3c7a68", grad: [spine[0][0], spine[0][1], spine[spine.length - 1][0], spine[spine.length - 1][1]], hard: 0.6, jag: 16, ink: INK, inkW: 2, tex: 0.3, rim: "#ffb46a", rimW: 3 });
  for (let i = 0; i < spine.length - 1; i++) for (let j = 0; j < 4; j++) {
    const u = (j + ((t * (o.speed ?? 1.4)) % 1)) / 4, a = spine[i], b = spine[i + 1], x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), k = hash(i * 9 + j - Math.floor(t * (o.speed ?? 1.4)));
    glyph(P, x, y, w * 0.56, Math.atan2(b[1] - a[1], b[0] - a[0]) + (b[0] < a[0] ? 3.1416 : 0), k * 997, "#08201c", w * 0.075, { clip: q });
  }
}

// the far wall: arches, then steles from far to near on both sides of an open middle
export function hall(P, t, o = {}) {
  const H = HORIZON;
  arch(P, 640, H + 40, 560, 54, 3.3, 4.35, "#0b332d", TEAL);
  arch(P, 640, H + 40, 560, 54, 5.05, 6.1, "#0b332d", COPPER);
  arch(P, 640, H + 70, 430, 30, 3.05, 3.9, "#10443c", TEAL);
  arch(P, 640, H + 70, 430, 30, 5.5, 6.4, "#10443c", COPPER);
  for (let i = 0; i < 16; i++) { const x = 180 + i * 62 + 26 * hash(i), h = 34 + 96 * hash(i + 4) * (0.35 + Math.abs(x - 640) / 640); stele(P, x, H + 4, h, 20 + 14 * hash(i + 8), 0.1, i * 31, t); }
  for (const [x, dy, h, w, d] of [[318, 26, 250, 58, 0.45], [962, 26, 270, 60, 0.45], [196, 62, 372, 88, 0.65], [1096, 62, 340, 86, 0.65], [46, 130, 560, 138, 0.9], [1244, 132, 590, 142, 0.9]]) {
    const age = o.broke?.[x];
    if (age === undefined || age < 0) stele(P, x, H + dy, h, w, d, x, t);
    else broken(P, x, H + dy, h, w, d, t, age);
  }
  if (o.scrolls === false) return;
  scroll(P, [[-60, 250], [150, 180], [300, 262], [430, 232], [500, 150]], 34, t);
  scroll(P, [[1340, 120], [1150, 232], [990, 170], [880, 270], [800, 330]], 30, t + 3);
  scroll(P, [[230, -30], [300, 90], [250, 190], [130, 300], [150, 400]], 24, t + 7, { col: "#8fc7b4", col2: "#1d5248" });
  for (let i = 0; i < 26; i++) { // loose leaves of the script
    const k = hash(i + 70), x = 80 + 1130 * hash(i + 71), y = 40 + 380 * hash(i + 72) + 9 * Math.sin(t * 2 + i), s = 5 + 13 * k * k, a = hash(i + 73) * 6.3 + t * (k - 0.5) * 2;
    const p = (u, v) => [x + u * s * Math.cos(a) - v * s * 0.6 * Math.sin(a), y + u * s * Math.sin(a) + v * s * 0.6 * Math.cos(a)];
    P.fill(quad(p(-1, -1), p(1, -0.8), p(0.9, 1), p(-0.9, 0.8)), { col: i % 3 ? "#d8c7a0" : "#7fd2bc", ink: INK, inkW: 1.4, wob: 0 });
    P.line([p(-0.6, -0.3), p(0.6, -0.2)], [1.6, 1.6], "#12342c", { wob: 0 });
  }
}

// the dais: flat rings in perspective at (x, y), with the rim of its drum
export function dais(P, x, y, r, t) {
  const oval = (k, dy = 0) => Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.283; return [x + r * k * Math.cos(a), y + dy + r * k * 0.24 * Math.sin(a)]; });
  P.fill(oval(1.02, r * 0.1), { col: "#020807", ink: INK, inkW: 3 });
  P.fill(oval(1), { col: "#0e3b34", col2: "#061a17", grad: [x, y - r * 0.2, x, y + r * 0.24], ink: INK, inkW: 3, rim: "#59f0d8", rimW: 5, rimDir: [-0.7, 0.7], tex: 0.5 });
  for (const [k, w, c] of [[0.86, 3, COPPER], [0.62, 2, TEAL], [0.3, 2.4, COPPER]]) P.line(oval(k), [w, w], c, { wob: 0 });
  for (let i = 0; i < 36; i++) { const a = (i / 36) * 6.283 + t * 0.35; P.line([0.68, 0.79].map((k) => [x + r * k * Math.cos(a), y + r * k * 0.24 * Math.sin(a)]), [2 + 3 * hash(i), 2 + 3 * hash(i)], i % 5 ? TEAL : COPPER, { wob: 0 }); }
}

// lines of writing flying out past the lens from (x, y), in three depths. k: how many and how bright
export function racing(P, t, o = {}) {
  const { x = 640, y = 330, k = 1, near = 200, n = 46 } = o;
  [[0.8, 8, 0.3, ["#1d8a7a", "#8a5a2c"]], [0.55, 14, 0.55, [TEAL, COPPER]], [0.2, 30, 0.95, [[0.8, 2.2, 1.9], [2.4, 1.4, 0.5]]]].forEach(([many, size, speed, cols], l) => {
    for (let i = 0; i < n * k * many; i++) {
      const h = l * 977 + i, a = hash(h + 300) * 6.283, u = (hash(h + 301) + t * speed * (0.7 + 0.6 * hash(h + 302))) % 1, s = size * (0.35 + 1.3 * u * u);
      const d = near * (0.85 + 0.15 * l) + u * u * (700 + 150 * l), c = Math.cos(a), sn = Math.sin(a), col = cols[i % 3 ? 0 : 1], words = 3 + (i % 3);
      P.line([[x + c * (d - s * 9 * u), y + sn * (d - s * 9 * u)], [x + c * d, y + sn * d]], [0, s * 0.16], col, { wob: 0, a1: 0.55 });
      for (let j = 0; j < words; j++) {
        const r = d + (j + 0.7) * s * 1.15;
        glyph(P, x + c * r, y + sn * r, s * (1 + j * 0.05), a, hash(h * 11 + j) * 997, col, Math.max(1, s * 0.13));
      }
    }
  });
}

// F.shader("RIFT", RIFT); F.sky("RIFT", { t, b: [x, halfWidth, 0, 0], blend: "over" }): the void torn open on a jagged slot, full
// of writing falling past in two depths, with a white-hot edge, a copper lip and a teal halo
export const RIFT = GLYPH + glsl`
float jag(float y, float s) { float c = y / 62.; return mix(hash(vec2(floor(c), s)), hash(vec2(floor(c) + 1., s)), fract(c)); }
float edge(float y, float s) { float belly = pow(max(0., sin(clamp((y + 80.) / 880., 0., 1.) * 3.1416)), .7); return uB.y * (.14 + belly * (.62 + .7 * jag(y + 3. * sin(uT * 9.), s * 9. + 2.))); }
// shards splitting off a lip: wide at the root, bent once, forked, gone to a point; 1 on the fill, negative on its ink line
float shards(vec2 p, float x, float s) {
  float best = 1e3;
  for (int k = -2; k <= 2; k++) {
    float i = floor(p.y / 118.) + float(k), h = hash(vec2(i, s * 7. + 3.)), g = hash(vec2(i, s * 5. + 9.));
    float y0 = (i + .2 + .6 * h) * 118., d = abs(x) - edge(y0, s) + 12., L = (70. + 120. * g) * smoothstep(0., 90., uB.y);
    if (d < 0. || d > L) continue;
    float yc = y0 + (y0 - 330.) * .001 * d + (g - .5) * 1.1 * min(d, L * .45) - (g - .5) * .9 * max(0., d - L * .45);
    best = min(best, abs(p.y - yc) - (9. + 13. * h) * (1. - d / L));
    float e = d - L * .4;
    if (e > 0. && e < L * .4) best = min(best, abs(p.y - yc - (h > .5 ? .8 : -.8) * e) - 7. * (1. - e / (L * .4)));
  }
  return best;
}
vec3 stream(vec2 p, float size, float speed, float seed) {
  float col = floor(p.x / size), h = hash(vec2(col, seed)), y = p.y / size - uT * speed * (.5 + h) * (h > .5 ? 1. : -1.), row = floor(y);
  vec2 q = vec2(fract(p.x / size) - .5, fract(y) - .5) * 1.25;
  float run = fract(y * .11 + h * 9.), lit = glyph(q, row * 5.3 + col + seed) * step(.3, run);
  float trail = smoothstep(.06, 0., abs(q.x)) * step(run, .3) * run * 2.5;
  return (h > .7 ? vec3(1.6, .72, .24) : vec3(.25, 1.5, 1.3)) * (lit + trail);
}
void main() {
  vec2 p = sheet(); float x = p.x - uB.x, s = step(0., x);
  float d = abs(x) - edge(p.y, s);
  if (d < 0.) {
    vec3 v = mix(vec3(.004, .022, .018), vec3(.02, .17, .15), fbm(p * .006 + vec2(0., uT * .3)));
    v += stream(p, 26., 2.2, 3.) * .34 + stream(p + 13., 54., 3.4, 8.) * smoothstep(20., 160., abs(x)) * .8;
    v += vec3(1.4, 1.9, 1.7) * exp(d / 7.) + vec3(.2, .9, .8) * exp(d / 40.) * .5;
    o = vec4(v, 1); return;
  }
  float lip = step(d, 9. + 14. * jag(p.y * 2.3, 5.)), ink = step(d, 2.5) + step(abs(d - 23.), 2.) * lip;
  vec3 c = mix(mix(vec3(2.2, 2.3, 1.9), vec3(1.7, .62, .2), step(4., d)), vec3(.02, .05, .05), min(ink, 1.) * step(4., d));
  float glow = exp(-d / 46.) * .8;
  o = vec4(mix(vec3(.2, 1.2, 1.1) * glow, c, lip), max(lip, glow * .6));
  float q = shards(p, x, s);
  if (q < 2.6 && d > 4.) {
    vec3 tone = hash(vec2(floor(p.y / 118.), s + 2.)) > .62 ? vec3(1.8, .8, .25) : vec3(.4, 1.7, 1.55);
    o = vec4(q < -4. ? vec3(2.1, 2.4, 2.2) : q < 0. ? tone : vec3(.01, .06, .05), 1);
  }
}`;

// F.shader("GLASS", GLASS); F.sky("GLASS", { t, a: "#14a39b", b: [daisX, daisY, 0, 0], ... }) below the horizon: black glass with
// the written rings lying on it
export const GLASS = glsl`
void main() {
  vec2 p = sheet(); float y = p.y - ${HORIZON}.; if (y < 0.) discard;
  float z = 110. / (y + 10.); vec2 w = vec2((p.x - uB.x) * z, z * 300.);
  float d = length(w - vec2(0., 110. / (uB.y - ${HORIZON - 10}.) * 300.));
  float band = floor(d / 34.), a = atan(w.x, w.y - 110. / (uB.y - ${HORIZON - 10}.) * 300.);
  float h = hash(vec2(band, 3.)), cell = a * (6. + band * 2.2) + uT * (h - .5) * 4.;
  float dash = step(.55, hash(vec2(floor(cell), band))) * step(fract(cell), .7) * smoothstep(.3, .18, abs(fract(d / 34.) - .5));
  vec3 lamp = mix(uA.rgb, vec3(1., .6, .25), smoothstep(-.6, .6, (p.x - uB.x) / 500.));
  vec3 col = mix(uA.rgb * .34, vec3(.004, .018, .016), smoothstep(0., 110., y));
  col += lamp * dash * .75 * smoothstep(4., 60., y) * exp(-d / 900.);
  col += lamp * smoothstep(2.5, 0., abs(fract(d / 170.) * 170. - 4.)) * .5;
  float streak = noise(vec2(p.x * .05, p.y * .6 + uT)); col += lamp * pow(streak, 5.) * .5 * exp(-abs(p.x - uB.x) / 420.);
  col *= .85 + .3 * fbm9(p * vec2(.006, .09));
  o = vec4(col, 1);
}`;
