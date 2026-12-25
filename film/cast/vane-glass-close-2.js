// The rest of VANE's glass and place: crack() 0.90-2.20 the island was painted on glass, harbour() 10.30-11.60 one line and the sky
// opening, tower() 12.25-13.25 the glass drawers. Each paints the whole picture at film time t and returns the post options.
import { clamp, hash, inCubic, outCubic, ramp, smooth } from "../fx.js";
import { curve, mix, mixc } from "../painter.js";
import { glsl } from "../gl.js";
import { at as project } from "../space.js";
import { plate } from "./vane-change.js";
import * as Glass from "./vane-set-2.js";
import * as Out from "./vane-set-3.js";
import * as Hall from "./vane-set.js";
import { cracks, mosaic, shatter, twoTone } from "./vane-glass-close.js";
import { closeUp } from "./vane.js";

export function load(F) { Out.load(F); F.air.VANE_FLIP = F.g.pass(FLIP); }

const INK = "#02060c", RIM = "#46e6d8";
const oval = (x, y, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const glow = (P, x, y, rx, ry, col, a1 = 0.9) => P.fill(oval(x, y, rx, ry, 28), { col, add: 1, soft: Math.min(rx, ry) * 0.7, a1, wob: 0 });
const sharp = (q) => q.map(([x, y]) => [x, y, 1]);
const frameOf = (t, t0) => Math.floor((t - t0) * 24 + 1e-6);

// a limb, a finger, a fold of cloth: the outline round a spine with a width at each joint
function tube(spine, widths) {
  const c = curve(spine, false, 14), n = c.length, L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const u = (i / (n - 1)) * (widths.length - 1), k = Math.min(widths.length - 2, Math.floor(u)), w = mix(widths[k], widths[k + 1], u - k) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w, 1]);
    R.push([p[0] - nx * w, p[1] - ny * w, 1]);
  });
  const e = c[n - 1], f = c[n - 2], d = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, tx = (e[0] - f[0]) / d, ty = (e[1] - f[1]) / d, w = widths.at(-1) / 2;
  const cap = [0.5, 1, 0.5].map((v, i) => { const s = i - 1; return [e[0] + tx * w * (i === 1 ? 1 : 0.72) - ty * w * s * -0.8 * v * 2, e[1] + ty * w * (i === 1 ? 1 : 0.72) + tx * w * s * -0.8 * v * 2, 1]; });
  return [...L, ...cap, ...R.reverse()];
}

// ---- 0.90: the island was painted on glass --------------------------------------------------------------------------------------------
export const CRACK = 0.9, TURN = 1.21, GLOVE = 1.7, CLOTH = 1.95, LAND = 2.12, CRACK_END = 2.2;
const CLOSE = { x: 640, y: 614, zoom: 4.4 };
// between the pup's closed eyes, and between the gold eyes on the back of the same piece; how much further apart the gold ones are
const PUP_EYES = [652, 380], GOLD_EYES = [640, 340], APART = 2.92;
// the piece that keeps the pup's face, then the frame's edge
const J = [[452, 128], [842, 34], [948, 318], [868, 596], [552, 712], [404, 502], [304, 214],
  [330, 0], [748, 0], [1280, 180], [1280, 640], [690, 720], [230, 720], [0, 380], [1130, 0], [1280, 470], [0, 650], [0, 90], [1000, 720], [0, 0], [1280, 0], [1280, 720], [0, 720],
  [360, 46], [912, 6]];
// long slivers: a second crack leaves a corner a few degrees off the first and dies at the edge or in the glass
const SLIVERS = [[0, [120, 0]], [1, [1010, 0]], [2, [1280, 96]], [2, [1190, 392]], [3, [1150, 720]], [5, [96, 720]], [6, [0, 214]], [6, [52, 318]], [3, [1280, 560]], [0, [268, 0]]];
const SHARD = J.slice(0, 7);
const LOOPS = [[0, 1, 24, 23], [23, 24, 8, 7], [1, 14, 8], [1, 2, 9, 20, 14], [2, 15, 9], [2, 3, 10, 15], [3, 18, 21, 10], [3, 4, 11, 18], [4, 5, 12, 11], [5, 16, 22, 12], [5, 6, 13, 16], [6, 17, 13], [6, 0, 7, 19, 17]];
const PIECES = mosaic(J, LOOPS, 21);
const RING = SHARD.map((_, i) => [i, (i + 1) % 7]), SPOKES = [[0, 23], [1, 24], [23, 7], [24, 8], [1, 14], [2, 9], [2, 15], [3, 10], [3, 18], [4, 11], [5, 12], [5, 16], [6, 13], [6, 17], [23, 24]];

// the shard turning: the pup on its face, the gold eye on its back, both pinned between the eyes, then the piece grows to the frame
const FLIP = glsl`#version 300 es
precision highp float; uniform sampler2D uFront, uBack, uSmall; uniform vec2 uP[7], uC, uJolt; uniform vec3 uK; uniform float uOver; in vec2 vUv; out vec4 o;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uJolt, at = vec2(652, 380);
  vec2 k = vec2(uK.x * uK.y, uK.x), q = at + (p - uC) / k;
  float best = 1e9, s = 1.; vec2 way = vec2(0);
  for (int i = 0, j = 6; i < 7; j = i++) {
    vec2 a = uC + (uP[i] - at) * k, b = uC + (uP[j] - at) * k, e = b - a, w = p - a, v = w - e * clamp(dot(w, e) / dot(e, e), 0., 1.);
    float d = dot(v, v); if (d < best) { best = d; way = v; }
    bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
  }
  float d = s * sqrt(best), lit = dot(s * normalize(way + 1e-5), vec2(-.5, -.866));
  if (d > 0.) { // the thickness of the piece and its dark edge
    float a = smoothstep(16., 13., d - 10. * max(0., -lit));
    o = vec4(mix(vec3(.05, .34, .36), vec3(.003, .016, .024), smoothstep(9., 11., d)) * a, a); return;
  }
  // the back is the same drawing twice: the whole head while the piece is small, then full size
  bool small = uOver > .5 && uK.z > .5;
  vec2 r = uOver > .5 ? vec2(640, 340) + (q - at) * (small ? 1. : ${APART.toFixed(2)}) : q;
  vec2 st = vec2(r.x / 1280., 1. - r.y / 720.);
  vec3 c = uOver > .5 ? (small ? texture(uSmall, st).rgb : texture(uBack, st).rgb) : texture(uFront, st).rgb;
  if (min(st.x, st.y) < 0. || max(st.x, st.y) > 1.) c = vec3(.008, .035, .06);
  c *= .55 + .45 * uK.y;
  c = mix(c, lit > 0. ? vec3(.75, 1.1, 1.05) : vec3(.04, .2, .24), smoothstep(-9., -6., d));
  c = mix(c, vec3(.003, .016, .024), smoothstep(-2.6, -1., d));
  o = vec4(c, 1);
}`;

// on the back of the pup's own face: both eyes, half-lidded and gold. far shrinks the drawing about the point between them
function eyeSide(F, t, far = 1) {
  F.sky("MIST", { t, a: "#0a343d", aa: 0.7, b: [0, 0, 300, 1.2], blend: "over" });
  F.cels((P) => P.with((x, y) => [617 + (x - 617) / far, 387 + (y - 387) / far, 1 / far], () => closeUp(P, { t, lid: 0.55, look: [-2, 2], brow: 2, light: -1 })), { x: 617, y: 387, zoom: 1.17 });
}
function dim(F, t, k = 0.34) {
  Hall.hall(F, t, { view: { eye: [-1.4, 0.95, 5.7], to: [-0.9, 2.0, 0], fov: 34 }, etch: 0, soft: 7, dim: k });
}
function broken(F, t, f, eye = eyeSide) {
  eye(F, t, APART);
  const small = Glass.keep(F, "eyeSmall");
  F.begin();
  eye(F, t);
  const back = Glass.keep(F, "eye");
  F.begin();
  plate(F, t, false, CLOSE);
  F.cels((P) => cracks(P, J, RING, () => 1, { w: 12, seed: 21 }));
  const front = Glass.keep(F, "isleCrack");
  F.begin();
  dim(F, t);
  shatter(F, {
    front, pieces: PIECES, thick: 38,
    move: (piece, i, c) => {
      const g = Math.max(0, f - 6 - (i % 3)) / 24, dx = c[0] - 652, dy = c[1] - 380, l = Math.hypot(dx, dy) || 1, s = i % 2 ? 1 : -1;
      return { x: (dx / l) * (24 + 2400 * g), y: (dy / l) * (18 + 1500 * g) + 1700 * g * g, z: 500 * g - 420 * g * (i % 3 === 0), rx: s * (0.06 + 2.4 * g), ry: -s * (0.05 + 1.9 * g), rz: s * 1.2 * g, lift: Math.min(1, (f - 5) / 3), gone: g > 0.3 };
    },
  });
  const turn = ramp(7, 12, f), over = turn >= 0.5, e = smooth(11, 17, f);
  const flip = F.air.VANE_FLIP;
  F.g.gl.useProgram(flip.p);
  F.g.gl.uniform2fv(flip.u.uP, SHARD.flat());
  F.g.draw(flip, F.paint, {
    uFront: front, uBack: back, uSmall: small, uC: [mix(PUP_EYES[0], GOLD_EYES[0], e), mix(PUP_EYES[1], GOLD_EYES[1], e)],
    uK: [mix(1, APART, e), Math.max(0.07, Math.abs(Math.cos(Math.PI * turn))), APART / mix(1, APART, e) > 1.01 ? 1 : 0], uOver: over ? 1 : 0, uJolt: F.jolt,
  }, "over");
  F.cels((P) => {
    if (e > 0.5) for (const [a, b, w] of [[[40, 640], [300, 724], 9], [[96, 610], [270, 668], 4]]) P.line([a, b], [0, w, 0], "#eafffb", { wob: 0 });
    for (let i = 0; i < 22; i++) { const [a, b] = J[i % 7], age = (f - 7) / 24; if (age < 0 || age > 0.25) continue; const dx = a - 652, dy = b - 380, v = 0.8 + 2 * hash(i), x = a + dx * age * 4 * v + 60 * (hash(i + 2) - 0.5), y = b + dy * age * 4 * v + 900 * age * age, r = 5 + 13 * hash(i + 5) ** 2; P.fill([[x + r * 1.6, y, 1], [x - r * 0.5, y - r, 1], [x - r * 0.6, y + r * 0.7, 1]], { col: i % 3 ? "#2c8c94" : "#d6fff9", ink: "#021016", inkW: 1.8, wob: 0 }); }
  });
}
function cracking(F, t, f) {
  plate(F, t, false, CLOSE);
  F.cels((P) => {
    // one head runs all the way round him, then the cracks shoot out to the frame
    const u = (f + 1) * 1.4;
    cracks(P, J, RING, (n) => u - n, { w: 12, seed: 21 });
    cracks(P, J, SPOKES, (n) => (u - 4.6 - 0.22 * n) * 0.6, { w: 9, seed: 21 });
    SLIVERS.forEach(([n, to], k) => {
      const grow = Math.min(1, Math.max(0, (u - 5 - 0.3 * k) * 0.22)), [x, y] = J[n];
      if (!grow) return;
      const q = [0, 0.34, 0.66, 1].map((v, m) => [mix(x, to[0], v * grow) + 16 * (hash(k * 5 + m) - 0.5) * (m % 3 ? 1 : 0), mix(y, to[1], v * grow) + 16 * (hash(k * 7 + m) - 0.5) * (m % 3 ? 1 : 0), 1]);
      P.line(q, [8, 4, 2, 0], "#0b3b44", { wob: 0 });
      P.line(q.map(([a, b]) => [a + 3, b - 2, 1]), [3, 1.6, 0.8, 0], "#f2fffc", { wob: 0 });
    });
    const n = Math.floor(u), k = u - n;
    if (n < 7) Glass.flare(P, mix(J[n][0], J[(n + 1) % 7][0], k), mix(J[n][1], J[(n + 1) % 7][1], k), 0.8);
  });
}

// ---- 15.50: the seat breaks along the very cracks the island broke on; the long shard over his face turns, and on it sleeps the pup --------
export const BACK = 15.5;
const ROOM = { eye: [-3.1, 0.95, 5.7], to: [-2.8, 2.0, 0], fov: 30 };
// puts the pup's eyes exactly where his were
const WOKE = { x: 640.7, y: 655.5, zoom: 2.75 }, WIDE = { x: 640, y: 360, zoom: 1 }, EYE_AT = [638, 250];
const awake = (P, k) => {
  for (const [x, y, r] of [[620, 613, 7.6], [660, 618, 7.2]]) {
    P.fill(oval(x, y, r * 1.45, r * 1.15, 14), { col: "#b9d3d8", wob: 0 });
    P.fill(oval(x, y + 1, r, r * 1.1 * k, 14), { col: "#0a1c28", ink: "#04121c", inkW: 1.6, wob: 0 });
    P.fill(oval(x - 1.5, y + 3.5 * k, 2.4, 2 * k, 14), { col: "#ffffff", wob: 0 });
  }
};
// seat(F, t): the picture that breaks (him come back, 112 in the pane)
export function back(F, t, { seat }) {
  const f = Math.floor((t - BACK) * 24 + 1e-6), lids = f < 13 ? 0 : f < 15 ? 0.35 : 1;
  if (f >= 19) {
    const k = smooth(19, 27, f), cam = { x: mix(WOKE.x, WIDE.x, k), y: mix(WOKE.y, WIDE.y, k), zoom: WOKE.zoom * (WIDE.zoom / WOKE.zoom) ** k };
    plate(F, t, false, cam);
    if (f < 24) F.cels((P) => awake(P, 1), cam);
    return { bloom: 0.25 * (1 - k), vig: 0.2 * (1 - k), grain: 0, fringe: 0, sat: 1 };
  }
  plate(F, t, false, WOKE);
  const island = Glass.keep(F, "isle");
  F.begin();
  seat(F, t);
  const picture = Glass.keep(F, "seat112");
  if (f >= 3) {
    F.begin();
    Hall.hall(F, t, { view: ROOM, etch: 0, soft: 6, dim: 0.3 });
    const turn = ramp(5, 12, f), grow = 1 + 3.6 * smooth(15, 19, f), phi = Math.PI * turn * turn * (3 - 2 * turn);
    const shard = { pts: SHARD.map((p) => [EYE_AT[0] + (p[0] - EYE_AT[0]) * grow, EYE_AT[1] + (p[1] - EYE_AT[1]) * grow]) };
    // the thirteen round it drop out of the frame; the fourteenth, the long one over his face, turns over and stays
    shatter(F, {
      front: picture, back: island, pieces: [...PIECES, shard], thick: 38,
      move: (piece, i, c) => {
        if (i === PIECES.length) return { z: -Math.sin(phi) * 200, ry: phi > Math.PI / 2 ? phi - Math.PI : phi, back: phi > Math.PI / 2, lift: f < 16 ? 0.8 : 0 };
        const g = Math.max(0, f - 3 - (i % 3)) / 24, dx = c[0] - EYE_AT[0], dy = c[1] - EYE_AT[1], l = Math.hypot(dx, dy) || 1, s = i % 2 ? 1 : -1;
        return { x: (dx / l) * (20 + 2200 * g), y: (dy / l) * (14 + 1200 * g) + 2400 * g * g, z: 300 * g, rx: s * (0.05 + 2.2 * g), ry: -s * (0.04 + 1.7 * g), rz: s * g, lift: 0.9, gone: g > 0.34 };
      },
    });
    if (lids) F.cels((P) => awake(P, lids), WOKE);
  }
  F.cels((P) => {
    if (f < 3) cracks(P, J, [...RING, ...SPOKES], () => (f ? 1 : 0.6), { w: f < 2 ? 9 : 5, seed: 21 });
    Glass.flare(P, ...EYE_AT, [1.8, 1.2, 0.7, 0.3][f] ?? 0);
  });
  if (f < 1) { twoTone(F); return { bloom: 0.3, vig: 0.25, grain: 0.04 }; }
  const day = ramp(9, 17, f);
  return { bloom: 0.5 - 0.25 * day, vig: 0.42 - 0.22 * day, grain: 0.018, fringe: 0.003 };
}

// ---- the glove closes on the arm of the chair
const LEATHER = { col: "#3a3042", col2: "#100c15", ink: "#000207", inkW: 6, tex: 0.34, wob: 0.4 };
const WOODS = { top: "#2f7078", face: "#123640", deep: "#04121a" };
// finger: knuckle, middle joint, tip for both drawings: lifted, then closed hard
const FINGERS = [
  { w: [104, 92, 74], open: [[640, 270], [800, 196], [950, 168]], shut: [[650, 318], [812, 368], [820, 510]] },
  { w: [112, 96, 76], open: [[656, 338], [850, 290], [1010, 284]], shut: [[660, 390], [834, 462], [808, 610]] },
  { w: [108, 92, 72], open: [[646, 414], [836, 400], [986, 428]], shut: [[640, 466], [788, 548], [738, 672]] },
  { w: [88, 76, 60], open: [[614, 488], [770, 506], [890, 550]], shut: [[604, 528], [724, 608], [666, 700]] },
];
function leather(P, q, lit) {
  P.fill(q, { ...LEATHER, grad: [q[0][0], q[0][1] - 40, q[0][0] + 40, q[0][1] + 190], hard: 0.4, shade: "#06040a", shadeW: 26, rim: "#2f9a92", rimW: 3.5, rimDir: [0.75, 0.66] });
  if (lit) {
    P.line(lit, [0, 30, 20, 0], "#6a5c70", { clip: q, a1: 0.55, soft: 9, wob: 0.3 });
    P.line(lit.map(([x, y]) => [x - 2, y - 7]), [0, 6, 4, 0], "#a797a8", { clip: q, a1: 0.45, soft: 3, wob: 0.2 });
  }
}
function glove(F, t, f) {
  dim(F, t, 0.55);
  const shut = f >= 3, settle = [0, 0, 0, 1.05, 0.98, 1][Math.min(5, f)];
  F.cels((P) => {
    glow(P, 820, 250, 520, 420, [0.05, 0.3, 0.32]);
    // the arm of the chair: a heavy carved rail ending in a volute, lit along its top
    const rail = [[-60, 440, 1], [640, 372], [900, 384], [1046, 470], [1050, 610], [956, 700], [840, 690, 1], [-60, 800, 1]];
    P.fill(rail, { col: WOODS.face, col2: WOODS.deep, grad: [600, 440, 660, 760], hard: 0.5, ink: INK, inkW: 10, tex: 0.7, rim: RIM, rimW: 14, rimDir: [0.8, -0.6] });
    P.fill([[-60, 440, 1], [640, 372], [900, 384], [1046, 470], [900, 462], [660, 452], [-60, 540, 1]], { col: "#4aa0a4", col2: "#173f4a", grad: [960, 400, 100, 540], ink: INK, inkW: 6, tex: 0.7 });
    P.line([[-60, 440], [640, 373], [900, 385], [1040, 468]], [3, 5, 6, 3], "#c9fbf0", { wob: 0.2 });
    for (const dy of [0, 34, 74]) P.line([[-60, 590 + dy], [340, 542 + dy], [760, 512 + dy]], [6, 8, 2], "#02090d", { wob: 0.4 });
    P.line([[-60, 582], [340, 534], [760, 504]], [2, 4, 0], "#4aa0a4", { wob: 0.3 });
    const volute = Array.from({ length: 30 }, (_, i) => { const a = -2.2 + i * 0.42, r = 128 * (1 - i / 36); return [918 + r * Math.cos(a), 560 + r * Math.sin(a)]; });
    P.line(volute, [0, 17, 13, 8, 0], "#02090d", { wob: 0.3 });
    P.line(volute.map(([x, y]) => [x - 6, y - 7]), [0, 5, 4, 2, 0], "#6fd0cc", { wob: 0.3 });
  });
  F.cels((P) => {
    const squeeze = shut ? settle : 0;
    // the sleeve, its red lining turned back at the wrist
    const sleeve = [[-80, -90, 1], [190, -90], [430, 190], [462, 250, 1], [262, 446, 1], [180, 410], [-80, 250, 1]];
    P.fill(sleeve, { col: "#1a5560", col2: "#061a22", grad: [320, 40, 100, 340], hard: 0.6, ink: INK, inkW: 9, tex: 0.4, rim: RIM, rimW: 12, rimDir: [0.8, -0.55] });
    for (const q of [[[60, -60], [230, 130], [290, 290]], [[-60, 90], [110, 210], [200, 370]]]) { P.line(q, [0, 34, 0], "#03141b", { clip: sleeve }); P.line(q.map(([x, y]) => [x + 22, y - 14]), [0, 9, 0], "#4aa8ac", { clip: sleeve }); }
    const cuffQ = [[452, 186, 1], [506, 256], [476, 320], [304, 486], [246, 492, 1], [232, 424], [430, 228]];
    P.fill(cuffQ, { col: "#e2481f", col2: "#6a150b", grad: [500, 240, 280, 470], hard: 0.6, ink: INK, inkW: 8, tex: 0.25 });
    P.line([[456, 214], [360, 320], [262, 442]], [4, 9, 4], "#ffb08a", { wob: 0.2 });
    // the back of the hand over the rail
    const back = [[474, 236], [568, 252], [664, 268], [706, 330], [690, 420], [654, 500], [596, 560], [500, 560], [418, 530], [330, 460, 1], [300, 430, 1]];
    leather(P, sharp(back).map(([x, y], i) => [x, y, i > 8 ? 1 : 0]), [[460, 262], [560, 286], [650, 316]]);
    for (const [a, b] of [[[490, 390], [640, 402]]]) { // one seam
      P.line([a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 16], b], [2, 9, 2], "#04070d", { wob: 0.2 });
      P.line([[a[0] + 6, a[1] + 10], [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 4], [b[0] - 4, b[1] + 10]], [0, 3.4, 0], "#5d7f8c", { wob: 0.2 });
    }
    // fingers, the far one first
    FINGERS.forEach((d, n) => {
      const pts = d.open.map((o, i) => { const s = d.shut[i]; return shut ? [mix(o[0], s[0], squeeze), mix(o[1], s[1], squeeze)] : [o[0] + 4 * f, o[1] - 7 * f * (i / 2)]; });
      const [a, b, c] = pts, root = [a[0] - 74, a[1] - 8];
      const q = tube([root, a, b, c], [d.w[0] * 0.9, d.w[0], d.w[1], d.w[2]]);
      leather(P, q, [[root[0] + 30, root[1] - 26], [a[0], a[1] - 30], [b[0] + 6, b[1] - 24], [mix(b[0], c[0], 0.6) + 22, mix(b[1], c[1], 0.6)]]);
      for (const [p, w] of [[a, d.w[0]], [b, d.w[1]]]) P.line([[p[0] - w * 0.2, p[1] - w * 0.32], [p[0] + w * 0.04, p[1] - w * 0.04], [p[0] - w * 0.1, p[1] + w * 0.3]], [0, 7, 0], "#02040a", { clip: q, wob: 0.2 });
      if (shut && n < 3) P.line([[a[0] - 8, a[1] - 42], [a[0] + 20, a[1] - 46], [a[0] + 44, a[1] - 30]], [0, 8, 0], "#a797a8", { a1: 0.5, soft: 4, clip: q });
      // the wood's edge throws its shadow back on the leather, the leather on the wood
      P.line([[c[0] - 40, c[1] + 24], [c[0] + 6, c[1] + 40]], [0, shut ? 16 : 0, 0], "#01070a", { a1: 0.5, soft: 6 });
    });
    const thumbShut = shut ? squeeze : 0;
    const thumb = tube([[392, 430], [488, 540], [mix(560, 540, thumbShut), mix(660, 624, thumbShut)], [mix(590, 560, thumbShut), mix(760, 700, thumbShut)]], [150, 122, 92, 70]);
    leather(P, thumb, [[420, 420], [520, 510], [566, 590], [580, 660]]);
    P.line([[420, 470], [472, 456], [524, 480]], [0, 8, 0], "#02040a", { clip: thumb });
    // the wrist strap and its stud
    const strap = tube([[500, 206], [430, 300], [330, 420], [268, 490]], [44, 48, 44, 40]);
    P.fill(strap, { col: "#0c1119", ink: "#000207", inkW: 6, rim: RIM, rimW: 5, rimDir: [0.7, 0.7] });
    P.line([[494, 224], [424, 310], [330, 424], [280, 478]], [1.8, 1.8], "#6a5c70", { wob: 0 });
    P.fill(oval(392, 348, 16, 16), { col: "#54485c", col2: "#19141f", grad: [404, 336, 380, 362], hard: 0.6, ink: INK, inkW: 4, wob: 0 });
  }, { x: 640, y: 360 + (f < 3 ? 0 : [-9, 5, -2][f - 3] ?? 0), zoom: 1 + 0.008 * f });
  F.cels((P) => { Hall.motes(P, t, { n: 40, seed: 7 }); if (f === 3 || f === 4) for (let i = 0; i < 9; i++) { const x = 640 + 280 * hash(i), y = 380 + 280 * hash(i + 4), a = -1 + 2 * hash(i + 9); P.line([[x + 40 * Math.cos(a), y + 40 * Math.sin(a)], [x + (90 + 30 * (f - 3)) * Math.cos(a), y + (90 + 30 * (f - 3)) * Math.sin(a)]], [6, 0], "#bff6ee", { a1: 0.8 }); } });
}

// ---- the coat comes down over his knee
// the skirt in the air and at rest: the same points, so that the cloth travels from one to the other
const REST = [[1400, -20], [1060, 120], [800, 214], [610, 230], [496, 290], [462, 420], [458, 560], [420, 716], [590, 690], [740, 668], [880, 614], [1020, 576], [1200, 512], [1400, 500]];
const AIR = [[1400, -520], [1100, -420], [800, -400], [520, -420], [330, -300], [230, -160], [150, -10], [90, 130], [330, 120], [520, 110], [720, 60], [900, 90], [1100, -60], [1400, -40]];
// a trough of the cloth: from where the knee holds it, down to where it hangs
const FOLDS = [[[566, 300], [556, 460], [500, 656], 60], [[666, 282], [724, 450], [712, 640], 54], [[810, 268], [930, 390], [968, 560], 48], [[1020, 190], [1170, 300], [1270, 470], 44]];
function cloth(F, t, f) {
  dim(F, t, 0.6);
  const land = Math.round((LAND - CLOTH) * 24), k = f < land ? 0.3 + 0.7 * inCubic((f + 1) / (land + 1)) : [1.05, 0.985, 1, 1][Math.min(3, f - land)];
  const hit = f >= land, billow = hit ? [0.8, -0.45, 0.18, 0][Math.min(3, f - land)] : 1 - k;
  const drop = Math.min(1.04, k), pts = REST.map(([x, y], i) => { const [a, b] = AIR[i], low = i >= 5 && i < 12, late = low ? k ** 1.7 : k; return [mix(a, x, drop) + 20 * billow * Math.sin(i * 2.1), mix(b, y, late) + (low ? 50 : 8) * billow * Math.sin(i * 1.7 + 2), i === 7 || i === 0 ? 1 : 0]; });
  // what is drawn on the cloth rides with it
  const ride = (x, y) => [x + 14 * billow * Math.sin(y * 0.02), y - (1 - Math.min(1.04, k)) * 560];
  F.cels((P) => {
    glow(P, 380, 300, 620, 460, [0.07, 0.4, 0.42]);
    P.fill([[-60, 612, 1], [1340, 640, 1], [1340, 780, 1], [-60, 780, 1]], { col: "#0c2a34", col2: "#02090e", grad: [640, 610, 640, 740], ink: INK, inkW: 7, tex: 0.6 });
    P.line([[-60, 614], [640, 624], [1340, 642]], [4, 6, 4], "#3f8a90");
    const trou = { col: "#24364a", col2: "#070b14", ink: INK, inkW: 9, tex: 0.3, rim: RIM, rimW: 12, rimDir: [-0.7, -0.7] };
    // one crossed leg seen close: the thigh runs back up to the right, the shin drops from the knee into a boot
    const thigh = tube([[1460, 120], [1000, 286], [690, 380], [520, 400]], [380, 290, 220, 190]);
    P.fill(thigh, { ...trou, grad: [900, 240, 1000, 520], hard: 0.5 });
    const shin = tube([[548, 404], [452, 510], [380, 640], [330, 790]], [204, 176, 124, 120]);
    P.fill(shin, { ...trou, grad: [560, 460, 320, 640], hard: 0.5 });
    for (const q of [[[430, 500], [480, 540], [530, 530]], [[400, 560], [430, 600], [470, 606]], [[660, 440], [720, 500], [820, 508]]]) { P.line(q, [0, 15, 0], "#02050b"); P.line(q.map(([x, y]) => [x + 2, y - 13]), [0, 6, 0], "#4f7a94"); }
    const boot = [[282, 618, 1], [428, 660, 1], [412, 800, 1], [180, 800, 1], [214, 736], [268, 700]];
    P.fill(boot, { col: "#0c131f", col2: "#020409", grad: [420, 660, 220, 780], ink: INK, inkW: 9, rim: RIM, rimW: 12, rimDir: [-0.8, -0.5] });
    P.line([[284, 626], [426, 668]], [12, 12], "#3f6a80");
    P.line([[286, 690], [330, 720], [392, 716]], [0, 7, 0], "#8fc4d0", { clip: boot });
  });
  F.cels((P) => {
    P.fill(pts.map(([x, y, c]) => [x + 34, y + 44, c]), { col: "#010508", a1: hit ? 0.6 : 0.2, soft: 22, wob: 0 });
    P.fill(pts, { col: "#247682", col2: "#072430", grad: [760, pts[2][1] - 20, 420, pts[2][1] + 430], hard: 0.55, jag: 24, ink: INK, inkW: 11, tex: 0.45, shade: "#04141d", shadeW: 46, rim: RIM, rimW: 18, rimDir: [-0.55, -0.83], wob: 0.5 });
    P.with(ride, () => {
      for (const [a, m, b, w] of FOLDS) {
        P.fill(tube([a, m, b], [2, w * 1.25, 2]), { clip: pts, clipZ: 1, col: "#0a2a36", wob: 0.5 });
        P.line([a, m, b], [0, w * 0.34, 0], "#03121a", { wob: 0.4 });
        P.line([[a[0] + 20, a[1] + 6], [m[0] + w * 0.8, m[1]], [b[0] + 18, b[1] - 6]], [0, 14, 0], "#4aaab2", { wob: 0.4 });
      }
      // the coat's own front: its stitched edge and the small clock that buttons it
      const seam = [[1400, 40], [1070, 170], [810, 258], [632, 280], [566, 346]];
      P.line(seam, [8, 8], INK);
      P.line(seam.map(([x, y]) => [x - 3, y - 9]), [3, 4, 3], "#c9fbf0");
      for (let i = 0; i < 22; i++) { const u = i / 22 * 3.6, n = Math.floor(u), v = u - n, [ax, ay] = seam[n], [bx, by] = seam[n + 1]; const x = mix(ax, bx, v), y = mix(ay, by, v) + 20; P.line([[x, y], [x - 17, y + 7]], [3.4, 3.4], "#5ec2c6", { a1: 0.8 }); }
      for (const [x, y, r] of [[1008, 236, 30], [748, 318, 24]]) {
        P.fill(oval(x + 7, y + 9, r, r), { col: "#021016", a1: 0.7, soft: 4, wob: 0 });
        P.fill(oval(x, y, r, r), { col: "#e6fff8", col2: "#4f8a90", grad: [x + r * 0.5, y - r, x - r * 0.5, y + r], hard: 0.6, ink: INK, inkW: 7, wob: 0 });
        P.fill(oval(x, y, r * 0.66, r * 0.66), { col: "#08222c", wob: 0 });
        P.line([[x, y], [x - r * 0.1, y - r * 0.56]], [4.4, 2], "#ff6a3c", { wob: 0 });
        P.line([[x, y], [x + r * 0.4, y - r * 0.14]], [4.4, 2], "#e6fff8", { wob: 0 });
      }
      // two hard creases round the knee
      for (const q of [[[500, 352], [560, 310], [650, 300]], [[500, 420], [548, 376], [616, 362]]]) { P.line(q, [0, 12, 0], "#05181f"); P.line(q.map(([x, y]) => [x + 2, y - 11]), [0, 5, 0], "#5ec2c6"); }
    });
    // the lining: a broad red band where the hem rolls over, widest where the corner drags
    const hem = [5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => pts[i]), wide = [10, 46, 108, 66, 54, 46, 42, 36, 34];
    const inner = hem.map(([x, y], i) => [x + (i < 3 ? 30 + 14 * i : -8), y - wide[i]]);
    const band = [...hem.map(([x, y], i) => [x, y, i === 2 ? 1 : 0]), ...inner.map(([x, y]) => [x, y, 0]).reverse()];
    P.fill(band, { col: "#ee4c24", col2: "#64130a", grad: [hem[1][0], hem[1][1] - 60, hem[6][0], hem[6][1] + 20], hard: 0.45, ink: INK, inkW: 9, tex: 0.35 });
    P.line(inner.map(([x, y]) => [x, y - 2]), [0, 8, 12, 8, 10, 7, 9, 6, 3], INK);
    P.line(hem.map(([x, y]) => [x + 3, y - 11]), [0, 4, 6, 5, 6, 4, 5, 4, 3], "#ffb690");
    for (let i = 2; i < 8; i++) P.line([[inner[i][0], inner[i][1] + 8], [hem[i][0] - 26, hem[i][1] - 14]], [0, 17, 0], "#7a190b", { clip: band });
    for (let i = 0; i < 60; i++) { const x = 420 + 900 * hash(i), y = mix(pts[2][1], pts[2][1] + 260, hash(i + 7)); P.line([[x, y], [x + 16, y - 9]], [2.6, 0], "#7ad0cc", { clip: pts, a1: 0.35 }); }
  }, { x: 640, y: 360 - (hit ? [16, -9, 4][f - land] ?? 0 : 0), zoom: 1 });
  F.cels((P) => {
    if (!hit) for (let i = 0; i < 12; i++) { const x = 380 + 80 * i + 30 * hash(i), y = mix(AIR[2][1], REST[2][1], k) - 30 - 90 * hash(i + 3); P.line([[x, y - 150 - 90 * hash(i)], [x - 6, y]], [0, 7, 0], i % 3 ? "#63b4b8" : "#dffdf8", { a1: 0.8 }); }
    else for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1, age = (f - land) / 24, x = 640 + s * (250 + 320 * hash(i) + 700 * age), y = 650 - 30 * hash(i + 4) - 300 * age * hash(i + 6);
      P.line([[x, y], [x + s * (30 + 70 * hash(i + 2)) * (1 - 3 * age), y - 8 * hash(i + 3)]], [7 * (1 - 3 * age), 0], i % 3 ? "#8fc4c2" : "#e4fffb", { a1: 1 - 3.5 * age });
    }
    Hall.motes(P, t, { n: 40, seed: 11 });
  });
}

// eye(F, t, far): another man's eyes on the back of the piece; they then hold to the end of the shot
export function crack(F, t, { eye } = {}) {
  const look = { bloom: 0.45, vig: 0.42, grain: 0.02, fringe: 0.003 };
  if (t < TURN - 1e-6) { cracking(F, t, frameOf(t, CRACK)); return { bloom: 0.25, vig: 0.22, grain: 0.015, fringe: 0, sat: 1 }; }
  if (eye || t < GLOVE - 1e-6) { broken(F, t, frameOf(t, CRACK), eye); return look; }
  if (t < CLOTH - 1e-6) { glove(F, t, frameOf(t, GLOVE)); return look; }
  cloth(F, t, frameOf(t, CLOTH));
  return look;
}

// ---- the tower: one glass building in ten blocks, and the blocks come out of it like drawers ------------------------------------------
// its own metres: x across, y up, z toward the lens. A lens: where it stands, how far up it tips, and how the tower is turned to it
function lens({ eye, pitch, yaw, f, cx = 640, cy = 360 }) {
  const c = Math.cos(pitch), s = Math.sin(pitch), a = Math.cos(yaw), b = Math.sin(yaw);
  return (x, y, z) => {
    const X = x * a + z * b - eye[0], Z = eye[2] - (-x * b + z * a), Y = y - eye[1], d = Math.max(0.6, Z * c + Y * s);
    return [cx + (X * f) / d, cy - ((Y * c - Z * s) * f) / d, 1, f / d];
  };
}
const W = 3.2, H = 0.66, D = 1.5, BASE = 0.3, N = 9, TALL = 17;
const quad = (p, pts) => pts.map(([x, y, z]) => p(x, y, z));
const face = (p, x0, x1, y0, y1, z) => quad(p, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]);
const tinted = (light) => (c) => mixc("#02070d", c, 0.2 + 0.8 * light);

function drawer(P, p, { y, w = W, h = H, kind = "full", light = 1, i = 0, at = (x, yy, z) => [x, yy, z] }) {
  const q = (x, yy, z) => p(...at(x, yy, z)), tint = (c) => mixc("#02070d", c, 0.18 + 0.82 * light);
  const k = q(0, y + h / 2, D / 2)[3], ink = Math.max(1.4, Math.min(9, k * 0.028)), x = w / 2, z = D / 2, y0 = y + 0.035, y1 = y + h - 0.035;
  const poly = (pts, o) => P.fill(quad(q, pts), { wob: 0, ...o });
  // underside, the flank we can see, and the slab of its front
  poly([[-x, y0, z], [x, y0, z], [x, y0, -z], [-x, y0, -z]], { col: tint("#0a2a33"), col2: tint("#04141b"), grad: [...q(0, y0, z), ...q(0, y0, -z)].filter((_, n) => n % 4 < 2), ink: INK, inkW: ink * 0.8 });
  const side = q(x, y0, z)[0] - q(x, y0, -z)[0] < 0 ? x : -x;
  poly([[side, y0, z], [side, y0, -z], [side, y1, -z], [side, y1, z]], { col: tint("#17505c"), col2: tint("#08222c"), grad: [...q(side, y1, z).slice(0, 2), ...q(side, y0, -z).slice(0, 2)], hard: 0.5, ink: INK, inkW: ink });
  P.line([q(side, y1 - 0.1, z - 0.1), q(side, y1 - 0.1, -z + 0.1)], [ink * 0.5, ink * 0.3], tint("#49b4b4"), { a1: 0.8, wob: 0 });
  const outer = face(q, -x, x, y0, y1, z);
  P.fill(outer, { col: tint("#6fc4c2"), col2: tint("#1d5560"), grad: [outer[2][0], outer[2][1], outer[0][0], outer[0][1]], ink: INK, inkW: ink * 1.3, wob: 0 });
  const ix = x - 0.11, a = y0 + 0.075, b = y1 - 0.075, pane_ = face(q, -ix, ix, a, b, z);
  if (kind === "empty") {
    hollow(P, q, ix, a, b, z, ink);
  } else {
    const painted = kind === "painted";
    P.fill(pane_, { col: tint(painted ? "#2c7f84" : "#1c6a76"), col2: tint(painted ? "#104450" : "#052430"), grad: [pane_[3][0], pane_[3][1], pane_[1][0], pane_[1][1]], hard: painted ? 0.2 : 0.55, ink: INK, inkW: ink, wob: 0, tex: painted ? 0.9 : 0 });
    // four cards of memory standing in it; a painted front has only their likeness, flat on the glass
    const back = painted ? z : z - 0.42;
    for (let n = 0; n < 4; n++) {
      const u0 = -ix + 0.14 + (n * (2 * ix - 0.2)) / 4, u1 = u0 + (2 * ix - 0.2) / 4 - 0.12, top = a + (b - a) * (0.66 + 0.14 * hash(i * 7 + n));
      const card = face(q, u0, u1, a + 0.03, top, back);
      P.fill(card, { clip: pane_, col: tint(painted ? "#7fd2c6" : "#aaf6ea"), col2: tint(painted ? "#2f7c80" : "#177078"), grad: [card[2][0], card[2][1], card[0][0], card[0][1]], hard: painted ? 0.15 : 0.6, ink: INK, inkW: ink * 0.6, wob: painted ? 2.4 : 0, tex: painted ? 1 : 0 });
      for (let m = 0; m < 3; m++) { const yy = mix(a + 0.03, top, 0.24 + 0.26 * m); P.line([q(u0 + 0.06, yy, back), q(u1 - 0.06, yy, back)], [ink * 0.45, ink * 0.45], tint(painted ? "#123f48" : "#0a4650"), { clip: pane_, wob: painted ? 2 : 0 }); }
      if (!painted && light > 0.5) glow(P, ...q((u0 + u1) / 2, (a + top) / 2, back).slice(0, 2), k * 0.3, k * 0.26, [0.03, 0.2, 0.2], 0.55);
    }
    if (painted) {
      // the brush shows: strokes that run over the painted cards, and its shine is paint
      for (let n = 0; n < 11; n++) { const u = -ix + 0.1 + (n / 11) * 2 * ix + 0.1 * hash(n), v = mix(a, b, 0.15 + 0.7 * hash(n + 5)); P.line([q(u, v, z), q(u + 0.14, v + 0.07 * (hash(n + 2) - 0.3), z), q(u + 0.27, v + 0.04, z)], [0, ink * (0.8 + hash(n + 8)), 0], tint(n % 2 ? "#bfeee0" : "#0d3a44"), { clip: pane_, a1: 0.6, wob: 2 }); }
    } else {
      for (const [u, t_, al] of [[-0.62, 0.3, 0.2], [-0.2, 0.08, 0.28], [0.5, 0.17, 0.14]]) P.fill(quad(q, [[u * ix, a, z], [u * ix + t_, a, z], [u * ix + t_ + 0.5, b, z], [u * ix + 0.5, b, z]]), { clip: pane_, col: "#d8fffa", a1: al * light, wob: 0 });
    }
    P.line([q(-ix, b - 0.035, z), q(ix, b - 0.035, z)], [ink * 0.7, ink * 0.7], tint("#d9fff8"), { a1: 0.8, wob: 0 });
    P.line([q(-ix + 0.035, a, z), q(-ix + 0.035, b, z)], [ink * 0.5, ink * 0.5], tint("#8fe6de"), { wob: 0 });
    handle(P, q, y0 + (y1 - y0) * 0.6, z, ink, k, tint, pane_);
  }
  P.line([outer[3], outer[2]], [ink * 0.9, ink * 0.9], tint("#e8fffb"), { wob: 0 });
  P.line([outer[1], outer[2]], [ink * 0.6, ink * 0.6], tint(RIM), { wob: 0 });
}
// the pull: a bar of pale metal on two posts, throwing its shadow down the glass
function handle(P, q, y, z, ink, k, tint, pane_) {
  const bar = Math.max(2.6, k * 0.07), out = 0.17;
  P.line([q(-0.44, y - 0.14, z), q(0.52, y - 0.14, z)], [bar * 1.1, bar * 1.1], "#01080d", { a1: 0.55, clip: pane_, wob: 0 });
  for (const x of [-0.42, 0.42]) {
    P.line([q(x, y - 0.02, z), q(x, y, z + out)], [bar * 1.5, bar * 1.3], INK, { wob: 0 });
    P.line([q(x, y - 0.02, z), q(x, y, z + out)], [bar * 0.8, bar * 0.7], tint("#5d9ca0"), { wob: 0 });
  }
  const run = [q(-0.54, y, z + out), q(0.54, y, z + out)];
  P.line(run, [bar + ink * 1.6, bar + ink * 1.6], INK, { wob: 0 });
  P.line(run, [bar, bar], tint("#a8dcd8"), { wob: 0 });
  P.line(run.map(([a, b]) => [a, b - bar * 0.24]), [bar * 0.3, bar * 0.3], tint("#f2fffd"), { wob: 0 });
  P.line(run.map(([a, b]) => [a, b + bar * 0.26]), [bar * 0.3, bar * 0.3], tint("#35666e"), { wob: 0 });
}
// nothing in it: black, the far wall of the box small inside it, and the four corners running back to it
function hollow(P, q, ix, a, b, z, ink) {
  const front = face(q, -ix, ix, a, b, z);
  P.fill(front, { col: "#000102", ink: INK, inkW: ink * 1.4, wob: 0 });
  const deep = face(q, -ix + 0.06, ix - 0.06, a + 0.05, b - 0.05, -D / 2);
  P.fill(deep, { clip: front, col: "#010709", wob: 0 });
  P.line([...deep, deep[0]], [ink * 0.55, ink * 0.55], "#123a42", { clip: front, wob: 0 });
  front.forEach((c, n) => P.line([c, deep[n]], [ink * 0.7, ink * 0.35], "#1c525c", { clip: front, wob: 0 }));
  P.line([front[0], front[1]], [ink * 0.6, ink * 0.6], "#3f8a90", { wob: 0 });
}

// the painted front breaks: six bits of it in face coordinates (-1..1 across, 0..1 up)
const BITS = [[[-1, 0], [-0.42, 0], [-0.2, 0.44], [-1, 0.62]], [[-0.42, 0], [0.34, 0], [0.12, 0.38], [-0.2, 0.44]], [[0.34, 0], [1, 0], [1, 0.46], [0.12, 0.38]], [[-1, 0.62], [-0.2, 0.44], [-0.34, 1], [-1, 1]], [[-0.2, 0.44], [0.12, 0.38], [0.42, 1], [-0.34, 1]], [[0.12, 0.38], [1, 0.46], [1, 1], [0.42, 1]]];
function frontFalls(P, p, y, g) {
  const ix = W / 2 - 0.11, a = y + 0.11, b = y + H - 0.11, z = D / 2 + 0.02;
  BITS.forEach((bit, n) => {
    const world = bit.map(([u, v]) => [u * ix, mix(a, b, v)]), cx = world.reduce((s, v) => s + v[0], 0) / world.length, cy = world.reduce((s, v) => s + v[1], 0) / world.length;
    const h = hash(n + 3), turn = (h - 0.5) * 7 * g, tip = 5.5 * g * (0.5 + h), c = Math.cos(turn), s = Math.sin(turn);
    const move = ([x, yy]) => { const u = x - cx, v = yy - cy, U = u * c - v * s, V = u * s + v * c; return p(cx + U + cx * 0.5 * g, cy + V * Math.cos(tip) - 9 * g * g - 0.2 * g, z + 1.5 * g * (0.4 + h) + V * Math.sin(tip)); };
    const q = world.map(move);
    P.fill(q.map(([x, yy]) => [x, yy, 1]), { col: n % 2 ? "#2c7f84" : "#3f979a", col2: "#0e3a46", grad: [q[0][0], q[0][1], q[2][0], q[2][1]], ink: INK, inkW: 4, tex: 0.8, wob: 0 });
    // the painted goods go with it
    const card = [[cx - 0.2, cy - 0.1], [cx + 0.2, cy - 0.1], [cx + 0.2, cy + 0.08], [cx - 0.2, cy + 0.08]].map(move);
    P.fill(card.map(([x, yy]) => [x, yy, 1]), { clip: q.map(([x, yy]) => [x, yy, 1]), col: "#e8cf8a", col2: "#2f7c80", grad: [card[2][0], card[2][1], card[0][0], card[0][1]], ink: INK, inkW: 2.4, tex: 1, wob: 2 });
    P.line([q[0], q[1], q[2]], [1, 6, 1], "#e8fffb", { wob: 0 });
  });
}

// the roof: a low cap, a mast and its red lamp
function crown(P, p, y, light) {
  const tint = tinted(light), x = W / 2 + 0.1, z = D / 2 + 0.1;
  P.fill(face(p, -x, x, y, y + 0.14, z), { col: tint("#5ea6a8"), col2: tint("#1b4650"), grad: [...p(x, y + 0.14, z).slice(0, 2), ...p(-x, y, z).slice(0, 2)], ink: INK, inkW: 3, wob: 0 });
  P.fill(face(p, -x * 0.5, x * 0.5, y + 0.14, y + 0.5, 0), { col: tint("#2a6670"), col2: tint("#0a222c"), grad: [...p(x, y + 0.5, 0).slice(0, 2), ...p(-x, y, 0).slice(0, 2)], ink: INK, inkW: 3, wob: 0 });
  const mast = [p(0, y + 0.5, 0), p(0, y + 1.5, 0)];
  P.line(mast, [6, 2], INK, { wob: 0 });
  P.line(mast, [2.4, 1], tint("#bff8f0"), { wob: 0 });
  glow(P, ...mast[1].slice(0, 2), 26, 26, [0.9 * light, 0.14 * light, 0.05 * light], 0.9);
}
function plinthOf(P, p, light) {
  const tint = tinted(light), x = W / 2 + 0.34, z = D / 2 + 0.34;
  P.fill(face(p, -x, x, 0, BASE, z), { col: tint("#2f666e"), col2: tint("#0a222c"), grad: [...p(x, BASE, z).slice(0, 2), ...p(-x, 0, z).slice(0, 2)], ink: INK, inkW: 4, tex: 0.5, wob: 0 });
  P.fill(quad(p, [[-x, 0, z], [-x, BASE, z], [-x, BASE, -z], [-x, 0, -z]]), { col: tint("#08202a"), ink: INK, inkW: 3, wob: 0 });
  P.fill(quad(p, [[-x, BASE, z], [x, BASE, z], [x, BASE, -z], [-x, BASE, -z]]), { col: tint("#3c7c82"), ink: INK, inkW: 3, wob: 0 });
  P.line([p(-x, BASE, z), p(x, BASE, z)], [3.4, 3.4], tint("#c9fbf0"), { wob: 0 });
}
// the count, etched into the glass of one block's face: dark behind each figure so that it is part of the wall
function etched(P, p, count, y, t, flash) {
  const z = D / 2 + 0.01, a = y + 0.06, b = y + H - 0.06, plate_ = face(p, -0.76, 0.76, a, b, z);
  P.fill(plate_, { col: "#02141c", a1: 0.82, ink: "#bff8f0", inkW: 2, wob: 0 });
  if (flash > 0) glow(P, ...p(0, y + H / 2, z).slice(0, 2), 300, 120, [0.3, 0.9, 0.85], flash);
  const h = p(0, b, z)[1] - p(0, a, z)[1], mid = y + H / 2, s = 0.28;
  Out.engrave(P, (u, v) => p(u * s * 0.9, mid - v * s, z).slice(0, 2), count, Math.min(9, Math.abs(h) * 0.055), t, { glow: 1 });
}

// the whole of it standing
function building(P, p, light) {
  crown(P, p, BASE + N * H, light);
  for (let i = N - 1; i >= 0; i--) drawer(P, p, { y: BASE + i * H, i, light, kind: i ? "full" : "painted" });
  plinthOf(P, p, light);
}

// ---- 10.25: the harbour shut and dark, one line, six drawings of nothing, and the cloud parts along it -----------------------------------
export const HARBOUR = 10.25, HARBOUR_END = HARBOUR + 20 / 12;
const EL = 0.3, SLOPE = -0.035;
export function harbour(F, t) {
  const f = frameOf(t, HARBOUR), n = Math.floor(f / 2), u = ramp(HARBOUR, HARBOUR_END, t);
  const o_ = clamp((n - 7) / 10, 0, 1), open = 1.7 * mix(o_, o_ * o_ * (3 - 2 * o_), 0.6), lit = clamp((n - 8) / 8, 0, 1), found = clamp((n - 9) / 6, 0, 1);
  const view = Out.harbourView(0.42 + 0.14 * u);
  Out.harbour(F, t, { view, open, el: EL, slope: SLOPE });
  const end = (az) => { const q = project(view, [view.eye[0] + az * 1000, view.eye[1] + (EL + SLOPE * az) * 1000, view.eye[2] - 1000]); return [q.x, q.y]; };
  const [ax, ay] = end(-0.75), [bx, by] = end(0.75), yAt = (x) => ay + ((by - ay) * (x - ax)) / (bx - ax);
  const horizon = 470;
  F.cels((P) => {
    if (lit > 0) {
      // the moon stands in the opening, and its light comes down in hard shafts onto the water
      const mx = 930, my = yAt(930) - 18;
      glow(P, mx, my, 190 * lit, 110 * lit, [0.2, 0.62, 0.62], 0.8);
      P.fill(oval(mx, my, 46 * lit, 46 * lit, 40), { col: "#effffa", col2: "#8fd0c8", grad: [mx + 20, my - 24, mx - 24, my + 28], hard: 0.6, wob: 0 });
      for (const [dx, dy, r] of [[-15, -8, 10], [14, 11, 13], [-5, 23, 6]]) P.fill(oval(mx + dx, my + dy, r * lit, r * lit), { col: "#9fd4cc", a1: 0.7, wob: 0 });
      for (const [x, w, al] of [[190, 70, 0.14], [330, 190, 0.1], [610, 46, 0.16], [730, 130, 0.09], [930, 210, 0.13], [1130, 60, 0.12]]) {
        const top = yAt(x) + 10, lean = (x - 930) * 0.24;
        P.fill(sharp([[x - w * 0.3, top], [x + w * 0.3, top], [x + lean + w, horizon + 16], [x + lean - w, horizon + 16]]), { col: [0.32, 0.9, 0.86], add: 1, a1: al * lit, soft: 7, wob: 0 });
      }
      // and lies on the water in broken bars, brightest under the moon
      for (let i = 0; i < 150; i++) {
        const v = hash(i + 2) ** 1.4, y = horizon + 6 + 240 * v, spread = 40 + 380 * v;
        const x = (i % 3 ? 930 : 330) + (hash(i + 7) - 0.5) * spread * (i % 3 ? 1 : 0.8), len = (8 + 46 * hash(i + 5)) * (0.4 + v);
        const on = hash(i + Math.floor(t * 8) * 0.31) > 0.25 ? 1 : 0.35;
        P.line([[x - len, y], [x, y + 0.6], [x + len, y]], [0, 1.4 + 3.6 * v, 0], i % 5 ? "#7fe0d8" : "#eafffb", { a1: lit * on * (i % 3 ? 0.9 : 0.55), wob: 0 });
      }
      glow(P, 640, horizon + 4, 720, 34, [0.1, 0.4, 0.42], 0.75 * lit);
    }
    // nothing stands there until the light reaches it: then a tower of lit glass, from its foot to past the clouds' edge
    if (found > 0) {
      const p = lens({ eye: [2.2, 2.2, 26], pitch: 0.075, yaw: -0.46, f: 1600, cx: 330, cy: 309 });
      glow(P, 330, 300, 260, 380, [0.06, 0.34, 0.36], found);
      building(P, p, 0.2 + 0.8 * found);
    }
    // the quay it stands on, and its reflection broken under it
    P.fill(sharp([[40, 566], [596, 562], [640, 592], [6, 600]]), { col: "#051a22", ink: INK, inkW: 4, wob: 0.3 });
    P.line([[40, 566], [596, 562]], [2, 3, 2], mixc("#10333c", "#8fe6de", lit), { wob: 0 });
    for (let i = 0; i < 26; i++) { const y = 606 + i * 4.5, w = 112 - i * 2.4 + 20 * hash(i), dx = 8 * Math.sin(i * 1.9 + Math.floor(t * 8)); P.line([[318 - w + dx, y], [318 + w + dx, y + 1]], [0, 2.2, 0], "#4fb8b8", { a1: (0.1 + 0.55 * lit) * (1 - i / 30), wob: 0 }); }
  });
  F.cels((P) => {
    if (n < 1 || n > 13) return;
    const ext = (x) => [x, yAt(x), 1];
    if (n === 1) { // one smear: the whole width in one drawing, thick behind, a needle ahead
      P.line([ext(1340), ext(600), ext(-60)], [34, 18, 0], [0.5, 1.2, 1.2], { add: 1, soft: 14, a1: 0.7, wob: 0 });
      P.line([ext(1340), ext(640), ext(-60)], [13, 9, 1], [2.3, 2.7, 2.6], { wob: 0 });
      Glass.flare(P, 60, yAt(60), 0.9);
      return;
    }
    const fade = 1 - smooth(8, 13, n);
    P.line([ext(-60), ext(640), ext(1340)], [11, 11, 11], [0.3, 0.9, 0.9], { add: 1, soft: 10, a1: 0.5 * fade, wob: 0 });
    P.line([ext(-60), ext(640), ext(1340)], [3.4, 4.2, 3.4], [2.3, 2.7, 2.6], { a1: fade, wob: 0 });
  });
  F.cels((P) => { // the glass comes home down the line it went out on, toward the lens
    if (f < 32) return;
    for (const [m, al] of [[2, 0.3], [1, 0.6], [0, 1]]) {
      const k = clamp((f - 31 - m * 1.3) / 8, 0, 1), e = k * k, gx = mix(120, 640, e), gy = mix(yAt(120), 430, e), r = 10 + 190 * e;
      if (!k) continue;
      P.line([[mix(120, gx, 0.45), mix(yAt(120), gy, 0.45)], [gx, gy]], [0, r * 0.28], [0.9, 1.9, 1.8], { a1: al, wob: 0 });
      if (!m) Glass.flare(P, gx, gy, 0.4 + 2.2 * e);
    }
  });
  F.cels((P) => { // the near plane: two mooring posts and the chain between them, black, so that the water is far
    for (const [x, top, w] of [[52, 602, 46], [1212, 640, 56]]) {
      P.fill(sharp([[x - w, 760], [x - w * 0.8, top], [x - w * 0.35, top - 16], [x + w * 0.4, top - 14], [x + w * 0.82, top + 4], [x + w, 760]]), { col: "#010609", ink: "#000204", inkW: 5, rim: mixc("#10333c", "#46e6d8", lit), rimW: 5, rimDir: [x < 640 ? 0.9 : -0.9, -0.45], wob: 0.4 });
      P.line([[x - w * 0.8, top + 22], [x + w * 0.85, top + 24]], [7, 7], mixc("#04151b", "#1c5058", lit));
    }
    P.line([[70, 632], [360, 716], [660, 740], [960, 724], [1196, 672]], [8, 9, 9, 9, 8], "#010609", { wob: 0 });
  });
  return { bloom: 0.5 + 0.2 * lit, vig: 0.46 - 0.1 * lit, grain: 0.02, fringe: n === 1 ? 0.01 : 0.002, flash: f === 2 ? 0.04 : 0 };
}

// ---- 12.17: the tower from below ------------------------------------------------------------------------------------------------------
export const TOWER = 12 + 2 / 12;
// frames: the front cracks, falls; the black is held six drawings; the stack drops one drawer in three drawings
const CRACKS_AT = 4, FALLS = 6, THUD = 24;
export const towerShake = [TOWER + THUD / 24, 30, 0.2];
const belowLens = (push) => lens({ eye: [0.1, 0.25, 8 - push], pitch: 0.3, yaw: -0.46, f: 1360, cx: 580, cy: 255 });

function night(F, t) {
  const view = { eye: [0, 30, 0], to: [-60, 165, -400], fov: 46 };
  Out.harbour(F, t, { view, open: 1.5, el: 0.42, slope: -0.1 });
  F.cels((P) => {
    P.fill(sharp([[-60, -60], [1340, -60], [1340, 780], [-60, 780]]), { col: "#00080e", a1: 0.45, wob: 0 });
    glow(P, 560, 250, 420, 420, [0.04, 0.24, 0.27], 0.85);
    const mx = 160, my = 150;
    glow(P, mx, my, 150, 150, [0.2, 0.6, 0.6], 0.6);
    P.fill(oval(mx, my, 62, 62, 40), { col: "#e4fff8", col2: "#7fc4bc", grad: [mx + 30, my - 34, mx - 34, my + 36], hard: 0.6, wob: 0 });
  });
}
function dustRing(P, p, age) {
  if (age < 0 || age > 0.5) return;
  const e = outCubic(age / 0.28), fade = 1 - smooth(0.2, 0.5, age);
  const R = 2.0 + 4.4 * e; // out past both edges of the frame
  // two billows rolling out along the ground, one scalloped silhouette each
  for (const [r, h, col, col2] of [[0.93, 0.3, "#3c737c", "#163c46"], [1.04, 0.17, "#a8d8d6", "#3f7680"]]) {
    const foot = Array.from({ length: 13 }, (_, i) => { const a = -0.15 + (i / 12) * 3.44; return p(Math.cos(a) * R * r * 1.15, 0.02, Math.sin(a) * R * r * 0.85); });
    const top = foot.slice(0, -1).flatMap(([x, y, , k], i) => {
      const [x1, y1] = foot[i + 1], up = k * h * fade * (0.35 + 1.1 * hash(i * 3 + r * 9));
      return [0, 1, 2, 3, 4, 5].map((j) => { const u = j / 6, lift = Math.sqrt(Math.sin(Math.PI * (0.08 + 0.84 * u))) * up; return [mix(x, x1, u), mix(y, y1, u) - lift, j ? 0 : 1]; });
    });
    const q = [...top, ...foot.slice().reverse().map(([x, y]) => [x, y + 8, 0])];
    P.fill(q, { col, col2, grad: [640, foot[6][1] - 70, 640, foot[6][1] + 10], hard: 0.6, ink: "#02141a", inkW: 4, a1: fade, wob: 2 });
  }
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.2832 + hash(i), r0 = R * 1.05, r1 = R * (1.25 + 0.3 * hash(i + 4));
    P.line([p(Math.cos(a) * r0 * 1.15, 0.15, Math.sin(a) * r0 * 0.85), p(Math.cos(a) * r1 * 1.15, 0.1 + 0.5 * hash(i + 7) * e, Math.sin(a) * r1 * 0.85)], [9 * fade, 0], i % 3 ? "#8fc4c2" : "#e4fffb", { a1: fade, wob: 1 });
  }
}
export function tower(F, t) {
  const f = frameOf(t, TOWER), n = Math.floor(f / 2), p = belowLens(0.28 * ramp(0, THUD, f) + (f >= THUD ? 0.1 : 0));
  night(F, t);
  const fall = H * (f < THUD - 4 ? 0 : f < THUD - 2 ? 0.25 : f < THUD ? 0.62 : 1), sq = f < THUD ? 0 : [1, -0.4, 0.18, 0][Math.min(3, n - THUD / 2)];
  F.cels((P) => {
    // the ground: a stone quay tipped away
    P.fill(sharp([[-60, 690], [1340, 640], [1340, 780], [-60, 780]]), { col: "#06202a", col2: "#01070b", grad: [640, 650, 640, 730], ink: INK, inkW: 5, tex: 0.5 });
    plinthOf(P, p, 1);
    // the stack over the lowest drawer, from the top down so that each sits on the one under it
    let y = BASE + H - fall;
    const stack = [];
    for (let i = 1; i < TALL; i++) {
      const h = H * (i < 3 ? 1 - 0.28 * sq : 1);
      stack.push({ y, h, w: W * (i < 3 ? 1 + 0.09 * sq : 1), i });
      y += h;
    }
    for (const b of stack.reverse()) drawer(P, p, b);
    etched(P, p, f < THUD ? 144 : 112, BASE + 3 * H - fall - H * 0.5 * sq, t, f >= THUD ? [0.3, 0.45, 0.25, 0.1][Math.min(3, n - THUD / 2)] : 0);
    // the lowest drawer: painted full, then nothing in it, then the stack stands where it was
    if (f < THUD) drawer(P, p, { y: BASE, h: H - fall, i: 0, kind: f >= FALLS ? "empty" : "painted" });
    if (f >= CRACKS_AT && f < FALLS) { // the crack in the paint
      const x = (u) => u * (W / 2 - 0.11), v_ = (v) => BASE + 0.11 + v * (H - 0.22), z = D / 2 + 0.03;
      for (const line of [[[-1, 0.66], [-0.5, 0.52], [-0.2, 0.44], [0.12, 0.38], [0.55, 0.5], [1, 0.46]], [[-0.34, 1], [-0.2, 0.44], [-0.42, 0]], [[0.42, 1], [0.12, 0.38], [0.34, 0]]]) {
        const q = line.map(([u, v]) => [...p(x(u), v_(v), z).slice(0, 2), 1]);
        P.line(q, [2, 9, 9, 2], INK, { wob: 0.5 });
        P.line(q.map(([a, b]) => [a - 2, b - 3, 1]), [1, 3.4, 3.4, 1], "#e8fffb", { wob: 0.5 });
      }
    }
    if (f >= FALLS && f < THUD - 4) frontFalls(P, p, BASE, (f - FALLS) / 24);
  });
  F.cels((P) => {
    if (f >= THUD - 4 && f < THUD) for (let j = 0; j < 8; j++) { const x = -W * 0.55 + (j * W * 1.1) / 7, a = p(x, BASE + 4 * H - fall, D / 2), b = p(x, BASE + 2 * H - fall, D / 2); P.line([a, b], [5, 0], "#7fd8d2", { a1: 0.55, wob: 0 }); }
    if (f >= THUD) dustRing(P, p, (f - THUD) / 24);
    Hall.thrown(P, (f - FALLS) / 24, ...p(0, BASE + H / 2, D / 2).slice(0, 2), { n: 14, speed: 420, r: 0.5, life: 0.45 });
    Hall.motes(P, f >= THUD ? t : TOWER, { n: 36, seed: 4 });
  });
  return { bloom: 0.45, vig: 0.44, grain: 0.02, fringe: f === THUD ? 0.012 : 0.002, flash: f === THUD ? 0.07 : 0 };
}
