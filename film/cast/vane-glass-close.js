// VANE's glass. shatter() breaks ANY picture into thick slabs that keep their piece of it, turn in real perspective and show their
// cut edge. On it: pane() (the seat was a pane). load(F) after F.loadPlates.
import { glsl } from "../gl.js";
import { clamp, hash } from "../fx.js";
import { mix } from "../painter.js";
import * as Hall from "./vane-set.js";
import * as Glass from "./vane-set-2.js";
import { gi, head, placed } from "./vane-foe-close-2.js";
import { TIP } from "./vane-foe-close.js";
import { emptyChair } from "./vane-man-close.js";
import { portrait } from "./vane.js";

const FOCAL = 1400, MAXP = 24;

const SLAB = glsl`#version 300 es
precision highp float;
uniform sampler2D uFront, uBack; uniform vec2 uRes, uJolt, uC; uniform vec2 uP[${MAXP}]; uniform int uN;
uniform mat3 uR; uniform vec3 uT; uniform float uTh, uLift, uBackOn, uShadow, uFocal; uniform vec3 uCrop;
in vec2 vUv; out vec4 o;
// signed distance to the piece (inside negative) and the way out
vec3 poly(vec2 p) {
  float best = 1e12, s = 1.; vec2 bv = vec2(0), b = uP[uN - 1];
  for (int i = 0; i < uN; i++) {
    vec2 a = uP[i], e = b - a, w = p - a, v = w - e * clamp(dot(w, e) / max(dot(e, e), 1e-6), 0., 1.);
    float d = dot(v, v); if (d < best) { best = d; bv = v; }
    bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
    b = a;
  }
  float d = sqrt(best);
  return vec3(s * d, s * bv / max(d, 1e-4));
}
vec3 pick(sampler2D t, vec2 p) { vec2 q = vec2(p.x / 1280., 1. - p.y / 720.); return texture(t, 1. - abs(mod(q, 2.) - 1.)).rgb; }
void main() {
  vec2 s = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes * vec2(1280, 720) - uJolt;
  float px = 1280. / uRes.x;
  if (uShadow > 0.) { // what it throws on whatever is behind it
    vec2 q = s - vec2(46., 62.) * uLift - uT.xy - uC;
    float d = poly(q + uC).x;
    float a = uShadow * smoothstep(26., -14., d);
    if (a <= 0.) discard;
    o = vec4(vec3(0, .008, .012) * a, a); return;
  }
  vec3 E = vec3(640., 360., -uFocal);
  vec3 ro = transpose(uR) * (E - vec3(uC, 0.) - uT), rd = transpose(uR) * vec3(s - E.xy, uFocal);
  float t0 = -ro.z / rd.z, t1 = (uTh - ro.z) / rd.z, tn = min(t0, t1), tf = max(t0, t1);
  if (tn <= 0.) discard;
  vec3 a = ro + rd * tn, b = ro + rd * tf;
  vec2 q = a.xy + uC;
  vec3 h = poly(q);
  vec3 L = normalize(vec3(-.5, -.75, -.55)), V = normalize(transpose(uR) * vec3(0, 0, -1));
  if (h.x <= px * .5) {
    // a face. d: how deep inside its edge
    float d = -h.x; vec2 n = h.yz;
    vec3 wn = uR * vec3(0, 0, t0 < t1 ? -1. : 1.);
    float bev = 15. * uLift, lit = dot((uR * vec3(n, 0)).xy, vec2(-.5, -.866));
    vec2 st = q - n * max(0., bev - d) * .9; // the bevel bends the picture under it
    bool back = uBackOn > .5;
    vec3 c = back ? pick(uBack, (st - uC) * uCrop.z + uCrop.xy) : pick(uFront, st);
    float face = dot(wn, L), turn = 1. - abs(wn.z);
    c *= mix(1., .72 + .46 * max(face, 0.) + .1, uLift * .9);
    // the sheen that slides over a turning pane: two hard bars
    float u = dot(q - uC, vec2(.85, .52)) + 900. * (wn.x * .8 + wn.y * .6);
    float bar = smoothstep(34., 30., abs(u - 40.)) * .55 + smoothstep(9., 6., abs(u + 26.));
    c += vec3(.12, .34, .36) * bar * uLift * smoothstep(0., .06, turn);
    float band = smoothstep(bev + px, bev - px, d) * step(.001, uLift);
    vec3 edge = lit > .1 ? mix(c * 1.25 + vec3(.04, .16, .17), vec3(.72, 1.05, 1.), smoothstep(.45, .8, lit))
                         : mix(c * .42 + vec3(0, .012, .018), vec3(.0, .03, .04), smoothstep(.3, .8, -lit));
    c = mix(c, edge, band * .92);
    c = mix(c, vec3(.003, .014, .022), smoothstep(px * 1.2, 0., abs(d - bev)) * step(.001, uLift) * .85);
    c = mix(c, vec3(.85, 1.15, 1.1), smoothstep(1.9 + px, 1.9 - px, abs(d - bev - 5.)) * step(.001, uLift) * smoothstep(.2, .7, lit));
    float al = smoothstep(px * .5, -px * .5, h.x);
    float ink = smoothstep(2.4, 1.2, d) * min(1., uLift * 3.);
    c = mix(c, vec3(.002, .01, .016), ink);
    o = vec4(c * al, al);
    return;
  }
  // the cut side of the slab: walk the ray through its thickness
  for (int i = 1; i <= 14; i++) {
    float k = float(i) / 14.;
    vec3 p = mix(a, b, k);
    vec3 g = poly(p.xy + uC);
    if (g.x > 0.) continue;
    vec3 wn = uR * vec3(g.yz, 0);
    float lit = dot(vec3(g.yz, 0), L), z = clamp(p.z / uTh, 0., 1.), along = dot(p.xy, vec2(-g.z, g.y));
    vec3 c = mix(vec3(.012, .12, .15), vec3(.05, .34, .36), smoothstep(-.3, .2, lit));
    c = mix(c, vec3(.62, 1.05, .98), smoothstep(.35, .75, lit));
    c *= 1. - .45 * smoothstep(.55, .6, z);
    c = mix(c, vec3(.9, 1.3, 1.25), step(.6, fract(along / 310. + .3)) * step(.14, z) * step(z, .3) * .85);
    c = mix(c, vec3(.002, .012, .018), smoothstep(.9, .96, z));
    if (wn.z > 0.) c *= .8;
    o = vec4(c, 1);
    return;
  }
  discard;
}`;

// the break's first drawing: the picture in paper and ink, lines and all
const TONE = glsl`#version 300 es
precision highp float;
uniform sampler2D uTex; in vec2 vUv; out vec4 o;
void main() { float l = dot(texture(uTex, vUv).rgb, vec3(.3, .59, .11)); o = vec4(mix(vec3(.003, .012, .02), vec3(.82, .93, .9), smoothstep(.2, .23, l)), 1); }`;
export function twoTone(F) {
  const picture = Glass.keep(F, "tone");
  F.sky("VANE_TONE", { tex: picture });
}

export function load(F) {
  Hall.load(F);
  Glass.load(F);
  F.air.VANE_SLAB = F.g.pass(SLAB);
  F.air.VANE_TONE = F.g.pass(TONE);
}

// the turn of a slab: about x, then y, then z
function rot(x, y, z) {
  const [a, b, c, d, e, f] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return [c * e, c * f, -d, b * d * e - a * f, b * d * f + a * e, b * c, a * d * e + b * f, a * d * f - b * e, a * c]; // column-major
}
const centroid = (q) => {
  let A = 0, x = 0, y = 0;
  q.forEach((p, i) => { const n = q[(i + 1) % q.length], c = p[0] * n[1] - n[0] * p[1]; A += c; x += (p[0] + n[0]) * c; y += (p[1] + n[1]) * c; });
  return [x / (3 * A), y / (3 * A)];
};

/* pieces: [{ pts }] in sheet px. move(piece, i, c) -> { x, y, z (away, px), rx, ry, rz, lift 0..1, back, gone, th, crop: [x, y, zoom] }.
   front and back are targets (Glass.keep). Drawn over whatever is on the paint, farthest first. */
export function shatter(F, { front, back = front, pieces, move, thick = 34 }) {
  const gl = F.g.gl, prog = F.air.VANE_SLAB, u = prog.u;
  const list = pieces.map((p, i) => {
    const c = centroid(p.pts);
    return { pts: p.pts, c, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, lift: 0, back: false, th: thick, crop: [...c, 1], ...move(p, i, c) };
  }).filter((s) => !s.gone).sort((a, b) => b.z - a.z);
  const base = { uRes: [F.paint.w, F.paint.h], uJolt: F.jolt, uFocal: FOCAL, uFront: front, uBack: back };
  const draw = (s, shadow) => {
    gl.useProgram(prog.p);
    const flat = new Float32Array(MAXP * 2);
    s.pts.forEach((p, i) => flat.set(p, i * 2));
    gl.uniform2fv(u.uP, flat);
    gl.uniform1i(u.uN, s.pts.length);
    gl.uniformMatrix3fv(u.uR, false, rot(s.rx, s.ry, s.rz));
    F.g.draw(prog, F.paint, { ...base, uC: s.c, uT: [s.x, s.y, s.z], uTh: Math.max(1, s.th * Math.min(1, s.lift * 2)), uLift: s.lift, uBackOn: s.back ? 1 : 0, uShadow: shadow, uCrop: s.crop }, "over");
  };
  for (const s of list) if (s.lift > 0.05 && s.shadow !== false) draw(s, 0.55 * Math.min(1, s.lift));
  for (const s of list) draw(s, 0);
}

// a crack: a polyline through the joints, kinked. The same pair of joints always breaks the same way, whichever side asks
export function crackLine(a, b, seed = 0, kinks = 3, amp = 0.055) {
  const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [p, q] = flip ? [b, a] : [a, b];
  const dx = q[0] - p[0], dy = q[1] - p[1], key = hash(seed + p[0] * 0.013 + p[1] * 0.029 + q[0] * 0.007 + q[1] * 0.017);
  const out = [p];
  for (let i = 1; i <= kinks; i++) {
    const k = i / (kinks + 1), s = (hash(key * 91 + i * 7.3) - 0.5) * 2 * amp * (i % 2 ? 1 : 0.6);
    out.push([p[0] + dx * k - dy * s, p[1] + dy * k + dx * s]);
  }
  out.push(q);
  return flip ? out.reverse() : out;
}
// pieces from joints and the loops that walk round them; an edge along the outside of the frame stays straight
export function mosaic(joints, loops, seed = 0) {
  const outside = (a, b) => [0, 1].some((i) => Math.abs(a[i] - b[i]) < 1 && (a[i] <= 0 || a[i] >= (i ? 720 : 1280)));
  return loops.map((loop) => ({
    pts: loop.flatMap((j, n) => { const a = joints[j], b = joints[loop[(n + 1) % loop.length]]; return outside(a, b) ? [a] : crackLine(a, b, seed, 2).slice(0, -1); }),
  }));
}
export function cracks(P, joints, edges, grown, { w = 7, seed = 0 } = {}) {
  edges.forEach(([i, j], n) => {
    const k = clamp(grown(n));
    if (k <= 0) return;
    const line = crackLine(joints[i], joints[j], seed, 2), end = k * (line.length - 1), at = Math.floor(end);
    const q = line.slice(0, at + 1).map((p) => [...p, 1]);
    if (at < line.length - 1) q.push([mix(line[at][0], line[at + 1][0], end - at), mix(line[at][1], line[at + 1][1], end - at), 1]);
    if (q.length < 2) return;
    P.line(q, [w * 1.9, w * 1.5, w * 1.1], "#011016", { wob: 0 });
    P.line(q.map(([x, y]) => [x - 1.5, y - 2.5, 1]), [w * 0.62, w * 0.5, w * 0.34], [1.25, 2.1, 2.0], { wob: 0 });
    P.line(q, [w * 3.2, w * 2.4, w * 1.6], [0.2, 0.8, 0.82], { add: 1, soft: w * 1.6, a1: 0.35, wob: 0 });
  });
}

// ---- 7.35: the seat, the man and the hall were a pane -------------------------------------------------------------------------------
// two frames of crack, the slabs gone by the ninth, twelve drawings held on the empty seat, then his eye
export const PANE = 7.3, EYE = PANE + 33 / 24, PANE_END = EYE + 6 / 24;
export { TIP };
// the clock window stands behind the chair, right of the middle
const ROOM = { eye: [-3.1, 0.95, 5.7], to: [-2.8, 2.0, 0], fov: 30 };
const BUST = { x: 396, y: 340, zoom: 1 };
const HIM = { hand: false, yaw: -0.24, pitch: 0.11, roll: 0.06, smirk: 0.6, look: [-6, 2], brow: -1, t: 0.4, light: -1, lid: [1.1, 0.74] };

const oval = (x, y, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const glow = (P, x, y, rx, ry, col, a1 = 0.9) => P.fill(oval(x, y, rx, ry, 28), { col, add: 1, soft: Math.min(rx, ry) * 0.6, a1, wob: 0 });

// the hall, the window and KEY A's own chair: the two-shot without the man. seatPicture() is the same with him
export function emptySeat(F) {
  Hall.hall(F, 6.72, { view: ROOM, etch: 0, soft: 2, dim: 1 });
  F.cels((P) => { glow(P, 980, 330, 420, 400, [0.045, 0.25, 0.26]); glow(P, 150, 80, 420, 300, [0, 0.06, 0.09], 0.7); });
  F.cels((P) => P.with((x, y) => [838 + (x - 704) * 0.86, 606 + (y - 590) * 1.22, 0.95], () => emptyChair(P)));
}
export function seatPicture(F) {
  emptySeat(F);
  F.cels((P) => portrait(P, HIM), BUST);
}

// six cracks run from the point to the frame: six big slabs
const RIM_PTS = [[700, 0], [1280, 210], [1150, 720], [560, 720], [0, 500], [270, 0]];
const J = [TIP, ...RIM_PTS, [1280, 0], [1280, 720], [0, 720], [0, 0]];
const LOOPS = [[0, 1, 7, 2], [0, 2, 8, 3], [0, 3, 4], [0, 4, 9, 5], [0, 5, 10, 6], [0, 6, 1]];
const PIECES = mosaic(J, LOOPS, 4);
const LONG = [1, 2, 3, 4, 5, 6].map((i) => [0, i]);
// parted and hanging for two drawings, then each drops out of the frame, its own way
function fallen(f) {
  return (piece, i, c) => {
    const dx = c[0] - TIP[0], dy = c[1] - TIP[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    const part = f < 4 ? 0.5 : 1, s = Math.max(0, f - 3 - (i % 3) * 0.3) / 4.4, e = s * (0.4 + 0.6 * s), h = hash(i + 2), w = i % 2 ? 1 : -1;
    return {
      x: ux * 30 * part + ux * (760 + 300 * h) * e,
      y: uy * 24 * part + uy * 340 * e + 1500 * e * e,
      z: -40 * part * h + (h - 0.62) * 560 * e,
      rx: 0.07 * part * w + w * (0.5 + 1.2 * h) * e, ry: -0.08 * part * Math.sign(ux) - Math.sign(ux) * (0.4 + 1.1 * hash(i + 9)) * e, rz: 0.02 * part * w + w * 0.8 * h * e,
      lift: Math.min(1, 0.45 + 0.55 * part), th: 62, gone: s > 1.1,
    };
  };
}
// a few splinters struck off the point
function chips(P, f) {
  if (f < 2 || f > 8) return;
  const age = (f - 2) / 24;
  for (let i = 0; i < 12; i++) {
    const v = 200 + 700 * hash(i + 9), th = hash(i + 15) * 6.283, x = TIP[0] + Math.cos(th) * v * age, y = TIP[1] + Math.sin(th) * v * age + 1500 * age * age, r = (6 + 22 * hash(i + 21) ** 3) * (1 + 1.4 * age * hash(i)), s = th + age * 14 * (hash(i + 1) - 0.5);
    const q = [[x + r * 1.7 * Math.cos(s), y + r * 1.7 * Math.sin(s), 1], [x + r * Math.cos(s + 2.3), y + r * Math.sin(s + 2.3), 1], [x + r * 0.6 * Math.cos(s + 4.2), y + r * 0.6 * Math.sin(s + 4.2), 1]];
    P.fill(q, { col: i % 3 ? "#2c8c94" : "#d6fff9", col2: "#06303c", grad: [x + r, y - r, x - r, y + r], hard: 0.8, ink: "#021016", inkW: 1.8, wob: 0 });
  }
}

// ---- the other man's eye, close, widening -------------------------------------------------------------------------------------------
// k 0..1: the lids going back. Drawn over his own head (cast/vane-pane-key-2.js), so that it is the same man
export function foeEye(F, t, k) {
  const z = 6.4 * (1 + 0.05 * k), cx = 640, cy = 338;
  // eye at head (656, 270)
  F.sky("MIST", { t, a: "#0a343d", aa: 0.9, b: [0, 0, 200, 1.2], blend: "over" });
  F.cels((P) => placed(P, { x: cx - 72 * z, y: cy, k: z }, (Q) => { gi(Q); head(Q, { t: 0.3, anger: 0.8 }); }));
  F.cels((P) => {
    const INK = "#04030a", open = mix(0.42, 1.14, k), tw = k > 0.7 ? Math.sin(t * 90) * 1.6 : 0;
    const M = (q) => q.map(([u, v, c]) => [cx + u, cy + v, c]);
    const top = -132 * open + 16, bot = 56 + 26 * open;
    const ball = M([[-262, 34, 1], [-150, top * 0.72], [-10, top], [130, top * 0.82], [256, -8, 1], [150, bot * 0.72], [0, bot], [-150, bot * 0.8]]);
    // the socket in shadow, then the white
    P.fill(M([[-348, 24], [-200, top - 76], [20, top - 100], [240, top - 50], [336, -20], [216, bot + 54], [-6, bot + 76], [-226, bot + 40]]), { col: "#2b3150", a1: 0.92, soft: 18, wob: 0 });
    P.fill(ball, { col: "#b9d3d6", col2: "#5d7f8c", grad: [cx, cy + bot, cx, cy + top], hard: 0.4, wob: 0.3 });
    const r = mix(92, 70, k), ix = cx - 14 + tw, iy = cy - 2 + 6 * k;
    P.fill(oval(ix, iy, r, r, 30), { clip: ball, col: "#ff6a28", col2: "#6a0f03", grad: [ix, iy + r, ix, iy - r], hard: 0.35, ink: INK, inkW: 9, wob: 0 });
    for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.2832 + 0.1 * hash(i), r0 = r * 0.4, r1 = r * (0.62 + 0.28 * hash(i + 3)); P.line([[ix + r0 * Math.cos(a), iy + r0 * Math.sin(a)], [ix + r1 * Math.cos(a), iy + r1 * Math.sin(a)]], [3.2, 0], i % 3 ? "#7a1c06" : "#ffd08a", { clip: ball, wob: 0 }); }
    const pr = mix(34, 16, k);
    P.fill(oval(ix, iy, pr, pr * 1.1, 20), { clip: ball, col: INK, wob: 0 });
    // the window gone empty, caught in the wet of it: a chair's back and nothing on it
    P.fill(oval(ix - r * 0.38, iy - r * 0.34, r * 0.24, r * 0.3, 14), { clip: ball, col: "#d8fffa", wob: 0 });
    P.line([[ix + r * 0.2, iy + r * 0.52], [ix + r * 0.46, iy + r * 0.36]], [2, 9, 2], "#8ff0e6", { clip: ball, wob: 0 });
    // lid shadow across the top of the ball
    P.fill(M([[-270, top - 40], [270, top - 40], [270, top * 0.45], [0, top * 0.72], [-270, top * 0.3]]), { clip: ball, col: "#0b0f24", a1: 0.62, wob: 0 });
    // lids: a heavy upper one with its crease, a thin lower one
    const up = M([[-286, 44], [-170, top * 0.82 - 4], [-12, top - 8], [138, top * 0.86 - 6], [268, -16]]);
    P.line(up, [3, 24, 34, 28, 4], INK, { wob: 0.3 });
    P.line(M([[-264, top * 0.6 - 40], [-30, top - 58], [190, top * 0.7 - 50], [282, -48]]), [0, 12, 10, 0], INK, { wob: 0.3 });
    P.line(M([[-220, 58], [-60, bot + 6], [90, bot], [232, 12]]), [0, 8, 10, 2], INK, { wob: 0.3 });
    P.line(M([[-180, bot + 34], [0, bot + 52], [170, bot + 22]]), [0, 5, 0], "#4a5478", { wob: 0.3 });
    // the brow dragged up
    const bh = -40 * k;
    P.fill(M([[-360, top - 70 + bh, 1], [-160, top - 150 + bh], [80, top - 140 + bh], [330, top - 66 + bh, 1], [150, top - 90 + bh], [-90, top - 98 + bh]]), { col: "#16182a", ink: INK, inkW: 7, wob: 0.6 });
    for (let i = 0; i < 26; i++) { const u = -330 + 26 * i, v = top - 100 + bh - 38 * Math.sin((i / 26) * 3.14); P.line([[cx + u, cy + v + 20], [cx + u + 34, cy + v - 14 - 18 * hash(i)]], [5, 0], "#16182a", { wob: 0 }); }
  });
}

// f frames into the shot: the cracks, the slabs hang, fall, then nothing but the empty seat, then the eye. front/behind paint the
// whole picture with and without them
export function pane(F, t, { front = seatPicture, behind = emptySeat, eye = foeEye } = {}) {
  const f = Math.floor((t - PANE) * 24 + 1e-6);
  if (t >= EYE - 1e-6) {
    const k = [0.04, 0.5, 0.86, 1.06, 1, 1][Math.min(5, Math.floor((t - EYE) * 24 + 1e-6))];
    eye(F, t, k);
    return { bloom: 0.5, vig: 0.55, grain: 0.02, fringe: 0.003 };
  }
  if (f < 2) front(F, t);
  else if (f > 8) behind(F, t);
  else {
    front(F, t);
    const picture = Glass.keep(F, "pane");
    F.begin();
    behind(F, t);
    shatter(F, { front: picture, pieces: PIECES, move: fallen(f), thick: 62 });
  }
  if (f < 11) F.cels((P) => {
    if (f < 2) cracks(P, J, LONG, () => (f ? 1 : 0.55), { w: f ? 9 : 12, seed: 4 });
    Glass.flare(P, ...TIP, [1.7, 1.3, 0.9, 0.5][f] ?? 0);
    chips(P, f);
    if (f >= 2) Hall.motes(P, t, { n: 24, seed: 4 });
  });
  if (f < 1) { twoTone(F); return { bloom: 0.3, vig: 0.25, fringe: 0.006, grain: 0.04 }; }
  return { bloom: 0.55, vig: 0.55, grain: 0.03, fringe: f < 4 ? 0.007 : 0.003 };
}
