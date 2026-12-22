// Vernier, the examiner: an exam hall at orange sunset. The pup becomes the one who measures, the class hangs as chess pieces on
// strings, a dial clicks into place, one king moves, the board falls in order, and every paper is stamped exact or refused.
import * as V from "../cast/vernier.js";
import { desks, paper, piece, ROOM, square } from "../cast/vernier-pieces.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [641, 618]; // where the pup rests in the plates: between its flippers
const INK = "#1a0a12";
const REVEAL = 2.5, CLICK = 9, SLAM = 10.5, LAST = 12.375;
const HITS = [[REVEAL, 30, 0.22], [5.42, 8], [CLICK, 9], [SLAM, 36, 0.24], [11.25, 6], [11.55, 8], [11.85, 10], [LAST, 40, 0.28], [13.05, 10], [13.33, 8], [13.5, 7], [16.55, 14]];

// the measured sky: a low sun inside dial graticules, a colonnade of tall windows, a chessboard to the horizon.
// uB: horizon, the near edge of rank 0, the width of a square there, the board's centre x (the same projection as square()); uK: roll
const VOID = `
void main() {
  vec2 eye = uCam.xy + vec2(640., 360.), s0 = sheet() - eye; float cr = cos(uK), sr = sin(uK);
  vec2 p = vec2(cr * s0.x + sr * s0.y, -sr * s0.x + cr * s0.y) + eye;
  float hz = uB.x, near = uB.y, cell = uB.z, cx = uB.w;
  vec3 col = mix(vec3(.10,.018,.05), vec3(.44,.07,.07), smoothstep(hz - 560., hz - 190., p.y));
  col = mix(col, vec3(1.,.43,.1), smoothstep(hz - 250., hz - 20., p.y));
  float cl = fbm9(p * vec2(.0028,.013) + vec2(uT * .02, 0.));
  col = mix(col, vec3(.22,.035,.08), smoothstep(.52,.56,cl) * .8 * smoothstep(hz - 40., hz - 260., p.y));
  col = mix(col, vec3(1.,.62,.24), smoothstep(.57,.6,cl) * smoothstep(.68,.62,cl) * .7 * smoothstep(hz - 30., hz - 220., p.y));
  vec2 s = p - vec2(cx, hz - 120.); float r = length(s), a = atan(s.y, s.x);
  col += vec3(1.,.5,.14) * exp(-r / 190.) * .55;
  col = mix(col, vec3(1.25,.93,.52), smoothstep(104., 101., r));
  float g = 0.;
  for (int i = 0; i < 4; i++) {
    float R = 150. + float(i * i) * 34. + float(i) * 62., spin = uT * (.05 + .03 * float(i)) * (i % 2 == 0 ? 1. : -1.);
    g += smoothstep(2.6, .8, abs(r - R)) * .55;
    float n = 48. + 24. * float(i), k = (a + spin) / 6.2832 * n, major = step(mod(floor(k + .5), 6.), .5);
    g += smoothstep(.16, .08, abs(fract(k + .5) - .5)) * step(R, r) * step(r, R + 9. + 15. * major) * .8;
  }
  col += vec3(1.,.72,.34) * g * uA.a * smoothstep(hz, hz - 120., p.y);
  float x = p.x - cx, m = fract(x / 92.), h = 112. + 34. * step(.6, fract(x / 368.));
  if (p.y < hz && p.y > hz - h) {
    float dx = (m - .66) * 92., top = hz - h + 34.;
    bool glass = m > .34 && m < .98 && !(p.y < top && length(vec2(dx, p.y - top)) > 29.) && p.y < hz - 14.;
    vec3 stone = vec3(.13,.028,.065) + vec3(.35,.12,.03) * step(m, .05);
    col = glass ? mix(vec3(1.,.56,.17), vec3(1.,.82,.42), (p.y - top) / h) * (1. - .7 * step(abs(dx), 2.) - .7 * step(abs(p.y - hz + 52.), 2.)) : stone;
  }
  if (p.y >= hz) {
    float z = (near - hz) / (p.y - hz + .001), rank = (z - 1.) / .2, file = 4. + (p.x - cx) * z / cell;
    float ck = mod(floor(rank) + floor(file), 2.);
    vec3 f = mix(vec3(.10,.022,.05), vec3(.72,.30,.11), ck);
    float edge = min(abs(fract(rank + .5) - .5) / (.02 * z), abs(fract(file + .5) - .5) / (.006 * z));
    f = mix(vec3(1.,.66,.3), f, clamp(edge, 0., 1.) * .5 + .5);
    f = mix(f, vec3(.45,.14,.09), smoothstep(5., 16., z));
    f *= .86 + .28 * fbm(vec2(file, rank) * vec2(2.2, 7.));
    f += vec3(1.,.55,.18) * exp(-abs(p.x - cx) / (60. + (p.y - hz) * .35)) * smoothstep(near, hz, p.y) * .6;
    float sh = smoothstep(.0, .12, abs(fract((p.x - cx) * z / (cell * 2.6) + z * .07) - .5) - .28);
    f *= 1. - .35 * sh;
    col = mix(f, vec3(1.,.52,.18), smoothstep(34., 0., p.y - hz) * .8);
  }
  vec2 q = vec2(p.x + uT * 9., p.y - uT * 6.) / 30.; float n = hash(floor(q));
  col += vec3(1.,.74,.38) * step(.93, n) * smoothstep(.13, .03, length(fract(q) - .5)) * .8;
  col *= .93 + .14 * fbm(p * vec2(.03, .07));
  o = vec4(col, 1);
}`;

const frameOf = (t, T) => Math.floor(t * fps + 1e-6) - Math.round(T * fps);
// one white frame, then two two-tone frames
const impact = (t, T) => { const k = frameOf(t, T); return { flash: k === 0 ? 0.92 : 0, neg: k === 1 || k === 2 ? 1 : 0, flashC: [1, 0.93, 0.8] }; };
const ring = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });
const poly = (pts) => pts.map(([x, y]) => [x, y, 1]);
const all = (P, col, o = {}) => P.fill(poly([[-300, -300], [1580, -300], [1580, 1020], [-300, 1020]]), { col, wob: 0, step: 999, ...o });

// a paper in the air, turning edge over edge
function leaf(P, x, y, w, a, flipA, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), f = Math.cos(flipA), h = w * 1.38;
  P.with((X, Y) => { const u = (X - x) * (0.25 + 0.75 * Math.abs(f)), v = Y - y; return [x + u * c - v * s, y + u * s + v * c, 1]; }, () => {
    P.fill(poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]), { col: f > 0 ? "#fbefd4" : "#d9a97c", ink: INK, inkW: Math.min(2.6, w / 22), step: 999, wob: 0, ...o });
    if (f > 0) for (let i = 0; i < 4; i++) P.line([[x - w * 0.34, y - h * 0.08 + i * h * 0.11], [x + w * (0.12 + 0.2 * hash(i + w)), y - h * 0.08 + i * h * 0.11]], [w * 0.035, w * 0.035], i ? "#8a6068" : "#c8102e", { wob: 0 });
  });
}
function flurry(P, t, n, { x = 640, y = 360, r0 = 80, r1 = 700, age = 1, spin = 2, size = 40, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const h = hash(i + seed), a = hash(i + seed + 7) * 6.283 + t * spin * (0.5 + h), r = mix(r0, r1, hash(i + seed + 3)) * age;
    leaf(P, x + r * Math.cos(a), y + r * 0.55 * Math.sin(a) - 90 * h * age, size * (0.5 + h), a * 1.7, t * (3 + 4 * h) + i);
  }
}
// the long evening shadow of the figure, thrown toward the viewer and to the right
function shadow(P, at, skew = 1.15, squash = 0.24, a1 = 0.55) {
  for (const q of V.SILHOUETTE) P.fill(q.map(([x, y, c]) => { const [X, Y] = V.figurePoint(x, y, at), up = Math.max(0, at.y - Y); return [X + up * skew, at.y + up * squash, c]; }), { col: "#16040e", a1, soft: 3, wob: 0 });
}
// the figure as one shape of light
function light(P, at, col, a1, soft = 0, add = 0) {
  const k = at.h / (V.FEET - V.TOP);
  P.with((x, y) => [at.x + (x - 640) * k, at.y + (y - V.FEET) * k, k], () => { for (const q of V.SILHOUETTE) P.fill(q, { col, a1, soft, add, wob: soft ? 0 : 5 }); });
}
// the pup's own shape, to grow the hero out of
function pupShape(P, x, y, s, col, a1, soft = 4, add = 0) {
  P.fill(ring(x, y - 44 * s, 68 * s, 46 * s), { col, a1, soft, add, wob: 3 });
  P.fill(ring(x, y - 76 * s, 48 * s, 45 * s), { col, a1, soft, add, wob: 3 });
  for (const d of [-1, 1]) P.fill(ring(x + d * 74 * s, y - 14 * s, 36 * s, 13 * s), { col, a1, soft, add, wob: 3 });
}
// a measuring circle laid on the floor: ticks and a needle
function floorDial(P, x, y, R, t, a1) {
  if (a1 <= 0 || R < 8) return;
  const o = { add: 0.7, wob: 0, a1 }, gold = [1.9, 1.3, 0.45];
  for (const k of [1, 0.72]) P.line([...ring(x, y, R * k, R * k * 0.28, 40), [x + R * k, y]], [3, 3], gold, o);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832 + t * 1.6, k = i % 6 ? 0.9 : 0.8; P.line([[x + R * k * Math.cos(a), y + R * 0.28 * k * Math.sin(a)], [x + R * Math.cos(a), y + R * 0.28 * Math.sin(a)]], [2.4, 2.4], gold, o); }
  P.line([[x, y], [x + R * 0.7 * Math.cos(t * 7), y + R * 0.2 * Math.sin(t * 7)]], [6, 1], gold, o);
}
// a school desk seen small, on the board: the class
function desk(P, x, y, c) {
  for (const s of [-1, 1]) P.line([[x + s * c * 0.38, y - c * 0.36], [x + s * c * 0.4, y]], [c * 0.05, c * 0.045], "#1c0912");
  P.fill(poly([[x - c * 0.48, y - c * 0.4], [x + c * 0.48, y - c * 0.4], [x + c * 0.4, y - c * 0.52], [x - c * 0.4, y - c * 0.52]]), { col: "#8d3b25", ink: INK, inkW: Math.max(1.2, c / 80), rim: "#ffc066", rimW: c * 0.035, rimDir: [-0.3, -0.95], step: 60 });
  P.fill(poly([[x - c * 0.48, y - c * 0.4], [x + c * 0.48, y - c * 0.4], [x + c * 0.48, y - c * 0.32], [x - c * 0.48, y - c * 0.32]]), { col: "#35101c", ink: INK, inkW: Math.max(1, c / 100), step: 60 });
}
const cast = (P, x, y, w, len) => P.fill([[x - w, y], [x + w, y], [x + w + len, y + len * 0.2], [x - w * 0.3 + len, y + len * 0.22]], { col: "#14030c", a1: 0.5, soft: 6 });

// ---- the island, and the world turning ------------------------------------------------------------------------------------------------
const island = (F, t) => {
  const u = smooth(0.9, 1.55, t), x = mix(640, PUP[0], u), y = mix(360, PUP[1] - 70, u), zoom = 1 + 1.25 * u;
  F.sky("PLATE", { t, tex: F.plate(t), a: "#ff5a14", aa: 1.1 * smooth(0.95, 1.55, t), b: [PUP[0], PUP[1] - 50, 0, 0], x, y, zoom });
  if (t > 0.95) F.cels((P) => {
    const k = smooth(0.95, 1.5, t);
    P.fill([[PUP[0] - 56, PUP[1] - 8], [PUP[0] + 56, PUP[1] - 8], [PUP[0] + 420 * k, PUP[1] + 80 * k], [PUP[0] + 250 * k, PUP[1] + 100 * k]], { col: "#3a0a14", a1: 0.55 * k, soft: 5 });
    floorDial(P, PUP[0], PUP[1] - 4, 190 * outBack(ramp(1.0, 1.4, t)), t, k);
  }, { x, y, zoom });
  return { bloom: 0.9 * u, vig: 0.45 * u, grain: 0.035 * u, fringe: 0.012 * u, sat: 1 + 0.05 * u, knee: mix(1.05, 0.72, u), bars: 0.08 * u };
};

// the pup rises as light and unfolds into the examiner
const AT = { x: 640, y: 668, h: 640 };
const change = (F, t) => {
  const d = twos(t), grow = inCubic(ramp(1.75, 2.45, t)), cam = { x: 640, y: mix(470, 360, smooth(1.55, 2.45, t)), zoom: mix(2.0, 1.06, smooth(1.55, 2.45, t)) + 0.05 * ramp(REVEAL, 3.1, t), roll: -0.05 * smooth(REVEAL, 3.1, t) };
  F.sky("ROOM", { t, k: 1, x: cam.x, y: cam.y - 30, zoom: 1 + (cam.zoom - 1) * 0.5 });
  const at = { x: 640, y: mix(590, AT.y, smooth(1.8, 2.45, t)), h: mix(200, AT.h, grow) };
  F.cels((P) => {
    desks(P);
    floorDial(P, 640, at.y - 4, mix(180, 520, outCubic(ramp(1.5, 2.9, t))), t, 1 - ramp(2.8, 3.1, t));
    if (t < REVEAL) {
      flurry(P, t, 46, { y: 480, r0: 150, r1: 620, age: mix(1, 0.35, inCubic(ramp(1.6, 2.45, t))), spin: 4, size: 34 });
      const m = smooth(1.8, 2.15, t);
      pupShape(P, 640, 590, 1.1 + 0.9 * grow, [1.5, 1.1, 0.55], (1 - m) * 0.7, 30, 0.8);
      pupShape(P, 640, 590, 1 + 0.8 * grow, [2.2, 2.0, 1.6], 1 - m);
      light(P, at, [1.7, 1.2, 0.5], 0.75 * m, 34, 0.8);
      light(P, at, [2.3, 2.1, 1.6], m);
    } else {
      shadow(P, AT, 1.3, 0.22, 0.6);
      V.figure(P, { ...AT, t: d, expression: t < 2.8 ? "shout" : "power", pose: "stand", wind: mix(3.4, 1.4, ramp(REVEAL, 3.1, t)), glint: 0 });
      flurry(P, t, 40, { y: 330, r0: 240, r1: 700, age: 0.6 + outCubic((t - REVEAL) * 1.6), spin: 0.8, size: 44, seed: 30 });
      burst(P, t - REVEAL, 640, 360, 40, 760, "#fff0c0", 5);
    }
  }, cam);
  if (t >= REVEAL) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.9 * (1 - ramp(2.65, 3.05, t)), b: [640, 340, 0.45, 0], blend: "over" });
  return { ...impact(t, REVEAL), bars: 0.08, bloom: 1.1, zoomBlur: t >= REVEAL ? 0.14 * Math.exp(-(t - REVEAL) * 10) : 0.05 * grow };
};

// low angle, full length: the calliper comes up and the evening lies behind
const stature = (F, t) => {
  const d = twos(t), u = ramp(3.1, 4.7, t), cam = { x: 640, y: mix(372, 340, outCubic(u)), zoom: mix(1.02, 1.09, u), roll: -0.07 };
  const at = { x: 500, y: 706, h: 676 }, low = (x, y) => { const k = 0.74 + 0.4 * (y / 720); return [at.x + (x - at.x) * k, y, Math.min(1.1, k)]; };
  F.sky("ROOM", { t, x: 700 - 30 * u, y: 215, zoom: 1.12 });
  F.cels((P) => {
    desks(P, { rows: [[610, 0.4], [662, 0.62]] });
    for (let i = 0; i < 7; i++) { const x = 800 + i * 80, y = 600 + 18 * (i % 2); piece(P, ["pawn", "rook", "bishop", "knight"][i % 4], x, y - 8 * Math.sin(t * 2 + i), 74 + 9 * (i % 3), { tone: "ebony", strings: -60, t }); }
    shadow(P, at, 1.45, 0.14, 0.6);
    P.with(low, () => V.figure(P, { ...at, t: d, expression: "calm", yaw: -0.3, pitch: -0.08, roll: 0.03, pose: "stand", wind: 1.8, look: [-3, 2], glint: Math.max(0, 1 - Math.abs(t - 4.35) * 4) }));
  }, cam);
  F.cels((P) => { // near things, out of the light
    piece(P, "king", 1150, 900, 560, { tone: "ebony", strings: -40, t });
    for (let i = 0; i < 9; i++) leaf(P, 1090 - i * 110 + 30 * Math.sin(t + i), (90 + 150 * hash(i) + 60 * t * (0.4 + hash(i + 2))) % 800, 26 + 30 * hash(i + 4), i + t, t * 3 + i);
  }, { ...cam, zoom: 1 + 0.12 * u });
  return { bars: 0.07 };
};

// the paper on the desk, exactly fifty; the jaws close on it
const measure = (F, t) => {
  const a = t - 4.7, d = twos(t, 24), snap = inCubic(ramp(5.15, 5.42, d)), cam = { x: 640 + 30 * a, y: 370 - 14 * a, zoom: 1.02 + 0.09 * outCubic(a / 1.4), roll: 0.09 - 0.02 * a };
  F.cels((P) => {
    all(P, "#6b2418", { col2: "#2c0a12", grad: [200, 0, 1100, 720], tex: 0.6 });
    for (let i = 0; i < 26; i++) { const y = -120 + i * 38; P.line([[-200, y], [400, y + 14 * Math.sin(i * 2.3)], [900, y - 10 * Math.sin(i)], [1500, y + 20 * hash(i)]], [1.5, 3 + 3 * hash(i), 2, 1], "#2b0a10", { a1: 0.55 }); }
    // the window's light, long across the desk, with its bars
    for (const x of [-60, 380, 820]) P.fill(poly([[x, -200], [x + 300, -200], [x + 760, 900], [x + 460, 900]]), { col: [0.9, 0.42, 0.1], add: 0.75, a1: 0.5, soft: 4 });
    // paper lies turned on the desk
    P.fill(poly([[318, 40], [880, -6], [960, 760], [380, 800]]), { col: "#170409", a1: 0.5, soft: 14 });
    paper(P, 610, 520, 520, { rot: -0.07 });
    paper(P, 110, 560, 270, { rot: 0.5, score: false });
    piece(P, "pawn", 1150, 240, 190, { tone: "ebony" }); cast(P, 1150, 240, 50, 260);
    V.glint(P, 515, 198, Math.max(0, 1 - Math.abs(t - 5.45) * 4), 150);
    V.calliper(P, { x: mix(840, 628, outCubic(a * 2.4)), y: mix(120, 306, outCubic(a * 2.4)), k: 2.35, rot: mix(-0.5, -0.1, outCubic(a * 2.4)), gap: mix(132, 66, snap), hand: true });
    burst(P, t - 5.42, 540, 220, 18, 330, "#ffe6a0", 11);
    for (let i = 0; i < 12; i++) leaf(P, (hash(i) * 1500 + 30 * a) % 1400 - 60, 780 - 90 * hash(i + 3) - 8 * a, 5 + 7 * hash(i + 9), i, i + a);
  }, cam);
  return { bars: 0.1, bloom: 0.8 };
};

// the world slows: the class is a board of pieces on strings, and the examiner is small in the middle of it
const BOARD = { horizon: 372, near: 742, cell: 196, cx: 640 };
const CLASS = [[-0.2, 6], [1.6, 6.4], [6.4, 6.4], [8.2, 6], [1, 4.2], [2.6, 4.6], [5.6, 4.4], [7.2, 4], [0.2, 2.4], [2.1, 2], [6.1, 2.2], [8, 2.6], [0.9, 0.4], [7.3, 0.2]];
const slowed = (a) => (a < 1.3 ? a - 0.36 * a * a : 0.69 + 0.07 * (a - 1.3));
const wide = (F, t) => {
  const a = t - 6.1, s = slowed(a), u = outCubic(a / 2), cam = { x: 640, y: mix(318, 356, u), zoom: mix(1.3, 1.02, u), roll: mix(0.11, 0.045, u) };
  F.sky("VOID", { t: 6.1 + s, aa: 0.5 + 0.5 * smooth(0.2, 1.2, a), k: cam.roll, b: [BOARD.horizon, BOARD.near, BOARD.cell, BOARD.cx], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    const at = { x: 640, y: square(4, 1.4, BOARD)[1], h: 262 };
    CLASS.forEach(([f, r], i) => {
      const [x, y, c] = square(f, r, BOARD), lift = (10 + 26 * hash(i + 4)) * (c / 120) + 7 * Math.sin(7 * s + i) * (c / 120);
      cast(P, x, y, c * 0.34, c * 1.1);
      desk(P, x, y, c);
      piece(P, ["pawn", "rook", "bishop", "knight", "queen", "pawn", "pawn"][i % 7], x + 9 * Math.sin(5 * s + i * 2) * (c / 190), y - c * 0.55 - lift, c * (0.9 + 0.2 * hash(i)), { tone: i % 3 ? "ebony" : "ivory", strings: -90, t: s * 4 });
      if (i === 7) { shadow(P, at, 1.6, 0.16, 0.65); floorDial(P, at.x, at.y, 150, s * 2, 0.8); V.figure(P, { ...at, t: twos(6.1 + s * 1.3), expression: "power", pose: "move", wind: 2.4, glow: 1.6 }); }
    });
    for (let i = 0; i < 30; i++) leaf(P, 1280 * hash(i + 40) + 30 * s, 60 + 560 * hash(i + 41) + 26 * s * (hash(i) - 0.3), 9 + 16 * hash(i + 42), i * 2 + s, i + s * 2);
  }, cam);
  return { bars: 0.06, bloom: 1.1, sat: mix(1.05, 0.82, smooth(0.3, 1.4, a)) };
};

// the eye: the dial spins down and clicks; then nothing moves at all
const click = (F, t) => {
  const still = Math.min(t, CLICK), a = still - 8, u = smooth(8.0, CLICK, still), cx = (V.EYE_L[0] + V.EYE_R[0]) / 2 + 12;
  const cam = { x: mix(cx, V.EYE_R[0] - 6, u), y: V.EYE_R[1] + 2, zoom: mix(3.3, 8.4, inCubic(a) * 0.6 + u * 0.4) + (t >= CLICK ? 1.3 * outCubic((t - CLICK) * 14) : 0), roll: mix(-0.06, 0.02, u) };
  F.cels((P) => {
    all(P, "#3a0a14");
    V.bust(P, { t: twos(still), expression: "power", dial: t >= CLICK ? 1 : 0.97 * outCubic(a / 1.1), glow: t >= CLICK ? 1.5 : 0.7, wind: 1.2, glint: t >= CLICK ? outCubic((t - CLICK) * 8) * (1 - 0.4 * ramp(9.2, 9.5, t)) : 0 });
  }, cam);
  if (t >= CLICK && t < 9.3) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.7 * (1 - ramp(9.05, 9.3, t)), b: [640, 360, 0.6, 0], blend: "over" });
  const k = frameOf(t, CLICK);
  return { neg: k === 0 || k === 1 ? 1 : 0, bars: 0.13, bloom: 0.9 };
};

// one king moves
const MOVE = { horizon: 214, near: 716, cell: 262, cx: 640 };
const move = (F, t) => {
  const land = square(4, 0.9, MOVE), d = twos(t, 24);
  const lift = t < 10.33 ? mix(310, 222, outCubic(ramp(9.5, 10.0, d))) + 8 * ramp(10.0, 10.33, t) : mix(230, 0, inCubic(ramp(10.33, SLAM, d)));
  const after = Math.max(0, t - SLAM), cam = { x: 640, y: 372 + 8 * ramp(SLAM, 10.9, t), zoom: mix(1.0, 1.09, ramp(9.5, SLAM, t)) - 0.07 * outCubic(after * 5) + (after ? 0.04 : 0), roll: -0.09 };
  F.sky("VOID", { t: t < SLAM ? 9.5 + 0.15 * (t - 9.5) : t, aa: 0.8, k: cam.roll, b: [MOVE.horizon, MOVE.near, MOVE.cell, MOVE.cx], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    for (const [f, r, kind] of [[1.2, 5, "rook"], [3.1, 6, "pawn"], [5.2, 5.4, "pawn"], [6.9, 5, "bishop"], [1.6, 2.6, "knight"], [6.6, 2.4, "queen"], [0.7, 0.9, "bishop"], [7.4, 0.8, "rook"]]) {
      const [x, y, c] = square(f, r, MOVE), hop = after ? Math.max(0, Math.sin(Math.min(1, after * 4 / (1 + r * 0.1)) * Math.PI)) * c * 0.22 : 0;
      cast(P, x, y, c * 0.3, c * 0.9);
      piece(P, kind, x, y - hop, c * 1.35, { tone: "ebony", strings: -90, t: after ? t * 3 : t * 0.3 });
    }
    const mark = [[3.5, 0.4], [4.5, 0.4], [4.5, 1.4], [3.5, 1.4]].map(([f, r]) => square(f, r, MOVE).slice(0, 2));
    P.fill(poly(mark), { col: [2.2, 1.5, 0.45], add: 0.65, a1: 0.45 + 0.15 * Math.sin(t * 9), wob: 0 });
    P.line(poly([...mark, mark[0]]), [6, 6], [2.6, 2.0, 0.8], { wob: 0 });
    cast(P, land[0], land[1], mix(120, 46, lift / 310), 60);
    if (after) {
      for (let i = 0; i < 3; i++) { const R = 640 * outCubic((after - i * 0.07) * 1.9); if (R > 4) P.line([...ring(land[0], land[1], R, R * 0.3, 40), [land[0] + R, land[1]]], [9 - i * 2, 9 - i * 2], [2.4, 1.7, 0.7], { add: 0.6, wob: 0, a1: 1 - ramp(0.1, 0.45, after) }); }
      floorDial(P, land[0], land[1], 320 * outBack(ramp(SLAM, 10.8, t)), t, 0.9);
    }
    const k = 1.55, x = land[0] - 52 * k, y = land[1] - 118 * k - lift;
    P.fill([[x - 78 * k, y + 104 * k, 1], [x - 270, y + 90], [-260, y - 90, 1], [-260, y + 620, 1], [x - 200, y + 420], [x - 45 * k, y + 176 * k, 1]], { col: "#6d1522", col2: "#3f0a17", grad: [0, y, 0, y + 400], ink: INK, inkW: 4, rim: "#ffab45", rimW: 9, rimDir: [0.2, -0.98], tex: 0.3 });
    P.line([[x - 96, y + 222], [x - 290, y + 260], [-150, y + 250]], [0, 24, 0], "#22050e");
    P.line([[x - 90, y + 168], [x - 270, y + 140], [-150, y + 80]], [0, 16, 0], "#98252c");
    if (lift > 20) for (const [sx, sy] of [[-40, 0], [40, 0]]) P.line([[land[0] + sx, y + 190 * k - 340], [land[0] + sx * 1.3, y - 700]], [1.5, 1.5], "#ffd9a0", { a1: 0.3, wob: 0 });
    V.pinch(P, { x, y, k, held: "king", tone: "gold" });
    V.glint(P, land[0] - 6, y + 118 * k - 218 * k, Math.max(0, 1 - Math.abs(t - 10.15) * 5), 120);
    burst(P, after ? after : -1, land[0], land[1], 46, 700, "#ffd890", 9);
  }, cam);
  if (after) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.85 * (1 - ramp(10.62, 10.9, t)), b: [640, 560, 0.4, 0], blend: "over" });
  return { ...impact(t, SLAM), bars: 0.08, bloom: 1.1, zoomBlur: after ? 0.13 * Math.exp(-after * 9) : 0 };
};

// the board falls in order, from the far end to the lens
const N = 10;
const fallAt = (i) => 10.98 + 1.22 * (1 - (1 - i / (N - 1)) ** 1.35);
const LINE = (i) => { const u = i / (N - 1); return [mix(60, 700, u ** 1.15), mix(424, 676, u ** 1.35), mix(96, 390, u ** 1.5)]; };
const fall = (F, t) => {
  const u = smooth(10.9, 12.5, t), after = Math.max(0, t - LAST), cam = { x: mix(540, 690, u), y: mix(330, 376, u), zoom: mix(1.15, 1.0, u), roll: mix(-0.11, -0.065, u) };
  F.sky("VOID", { t, aa: 0.9, k: cam.roll, b: [356, 780, 230, 560], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    for (let i = 0; i < 6; i++) piece(P, ["pawn", "bishop", "rook"][i % 3], 420 + i * 118, 392 + 5 * (i % 2), 52, { tone: "ebony", strings: -90, t });
    for (let i = 0; i < N; i++) {
      const [x, y, h] = LINE(i), a = t - fallAt(i), end = i === N - 1, k = ramp(0, end ? 0.175 : 0.24, a), tilt = (end ? 1.5 : 1.08) * k * k - (a > 0.24 ? 0.07 * Math.sin(Math.min(1, (a - 0.24) * 5) * Math.PI) : 0);
      cast(P, x, y, h * 0.25, h * (0.5 + 0.5 * k));
      piece(P, end ? "king" : ["pawn", "bishop", "knight", "rook", "queen"][i % 5], x, y, h, { tone: i % 2 && !end ? "ivory" : "ebony", tilt, strings: a < 0 ? -110 : null, t: t * 3 });
      if (a >= 0 && a < 0.5) { // its strings let go and whip upward
        const rise = outCubic(a * 2.4);
        for (const s of [-1, 1]) P.line([[x + s * h * 0.2, -110], [x + s * h * (0.2 + 0.3 * rise), mix(y - h, 40, rise)], [x + s * h * (0.45 * rise), mix(y - h * 0.66, -40, rise)]], [1.8, 1.6, 0], "#ffd9a0", { a1: 1 - a * 2, wob: 0 });
      }
      if (!end) burst(P, a - 0.2, x + h * 0.75, y - h * 0.3, 9, h * 1.3, "#ffe0a0", i * 13);
    }
    burst(P, after ? after : -1, 940, 660, 50, 780, "#ffd890", 3);
    if (after) for (let i = 0; i < 16; i++) P.fill(ring(620 + i * 46, 694 - 30 * hash(i), (30 + 60 * hash(i + 2)) * outCubic(after * 4), (18 + 30 * hash(i + 5)) * outCubic(after * 4)), { col: "#e89a5a", a1: 0.7 * (1 - ramp(0.1, 0.6, after)), soft: 9 });
    V.figure(P, { x: 1110, y: 905, h: 690, t: twos(t), expression: "calm", pose: "move", held: null, yaw: -0.34, pitch: 0.05, roll: -0.04, wind: 2, look: [-5, 1] });
  }, cam);
  if (after) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.8 * (1 - ramp(12.45, 12.7, t)), b: [900, 600, 0.45, 0], blend: "over" });
  return { ...impact(t, LAST), bloom: 1.05, zoomBlur: after ? 0.1 * Math.exp(-after * 9) : 0, zoomAt: [0.72, 0.2] };
};

// ---- the wall: 33 x 16 papers, 528; every one stamped, 495 exact and 33 refused, one in each column
const COLS = 33, ROWS = 16, PW = 92, PH = 124, C0 = 16, R0 = 7;
const refusedRow = (c) => (c === C0 + 1 ? R0 : c === C0 - 1 ? R0 + 2 : c === C0 ? (R0 + 9) % ROWS : Math.floor(hash(c * 7 + 3) * ROWS));
const stampAt = (c, r) => 12.93 + 0.27 * Math.hypot(c - C0, (r - R0) * 1.25) ** 0.62;
const verdicts = (F, t) => {
  const u = smooth(13.25, 14.55, t), zoom = 2.5 * (0.372 / 2.5) ** u, mx = mix(C0 * PW + 56, (COLS * PW) / 2, u), my = mix(R0 * PH + 62, (ROWS * PH) / 2, u);
  const view = (x, y) => { const X = (x - mx) * zoom, Y = (y - my) * zoom, k = 1 / (1 + 0.00009 * X * (1 - 0.3 * u)), c = Math.cos(-0.035), s = Math.sin(-0.035); return [640 + (X * c - Y * s) * k, 360 + (X * s + Y * c) * k, zoom * k]; };
  F.cels((P) => {
    all(P, "#4a101a", { col2: "#16040c", grad: [0, 0, 1280, 720], tex: 0.5 });
    P.with(view, () => {
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
        const x = c * PW + PW / 2, y = r * PH + PH / 2, [X, Y, k] = view(x, y);
        if (X < -90 * k || X > 1280 + 90 * k || Y < -100 * k || Y > 720 + 100 * k) continue;
        const age = t - stampAt(c, r), no = r === refusedRow(c), rot = (hash(c * 31 + r) - 0.5) * 0.09, stamp = age >= 0 ? (no ? "refused" : "exact") : null, press = outCubic(age * 9);
        if (k > 0.8) paper(P, x, y, 80, { rot, stamp, press });
        else {
          const w = 40, h = 55, q = [[x - w, y - h, 1], [x + w, y - h + 2 * w * rot, 1], [x + w, y + h, 1], [x - w, y + h - 2 * w * rot, 1]];
          P.fill(q, { col: stamp ? "#fdf1d6" : "#c99f7e", ink: INK, inkW: Math.max(0.8, 2.6 * k), step: 999, wob: 0 });
          P.line([[x - 4, y - 36], [x + 24, y - 38]], [13, 13], "#d6182a", { wob: 0 });
          P.line([[x - 28, y - 12], [x + 22, y - 12]], [4, 4], "#8a6a72", { wob: 0 });
          if (stamp) {
            const g = 1 + (1 - press) * 0.9, col = no ? "#2b3f8c" : "#c8102e";
            P.line([[x - 30 * g, y + 22 + 7 * g], [x + 30 * g, y + 22 - 7 * g]], [29 * g, 29 * g], col, { wob: 0 });
            if (no) for (const s of [-1, 1]) P.line([[x - 11, y + 22 + 11 * s], [x + 11, y + 22 - 11 * s]], [6, 6], "#fdf1d6", { wob: 0 });
            else P.line([[x - 14, y + 22], [x - 4, y + 31], [x + 15, y + 11]], [6, 6, 6], "#fdf1d6", { wob: 0 });
          }
        }
        if (age >= 0 && age < 0.22) P.line([...ring(x, y + 24, 40 + 260 * age, 28 + 180 * age, 18), [x + 40 + 260 * age, y + 24]], [5, 5], no ? [0.9, 1.3, 2.6] : [2.6, 1.6, 0.6], { add: 0.7, wob: 0, a1: 1 - age / 0.22 });
      }
    });
    // the sunset lies across the wall in the window's bars
    for (const x of [-180, 260, 700, 1140]) P.fill(poly([[x, -100], [x + 190, -100], [x + 560, 820], [x + 370, 820]]), { col: [0.85, 0.36, 0.06], add: 0.8, a1: 0.28, soft: 4 });
    const k = smooth(13.55, 14.2, t);
    if (k > 0) {
      const at = { x: mix(-120, 190, outCubic(k)), y: 790, h: 540 };
      shadow(P, at, 1.2, 0.05, 0.5);
      V.figure(P, { ...at, t: twos(t), expression: "power", yaw: 0.36, pitch: 0.06, roll: -0.03, wind: 2.2, look: [4, -3], glow: 1.5 });
    }
  });
  F.cels((P) => { for (let i = 0; i < 14; i++) leaf(P, (1400 * hash(i + 70) + 90 * t) % 1400 - 60, (800 * hash(i + 71) + 140 * t * (0.5 + hash(i))) % 820 - 50, 12 + 30 * hash(i + 72), i + t * 2, t * 4 + i); });
  return { bloom: 0.75, vig: 0.55 };
};

// dismissed: the eyes rest, the papers come down
const dismissed = (F, t) => {
  const u = ramp(14.95, 16.1, t), d = twos(t), turn = smooth(15.0, 15.55, d), cam = { x: 610 - 16 * u, y: 318, zoom: mix(1.24, 1.34, u), roll: 0.035 };
  F.sky("ROOM", { t, x: 500 + 30 * u, y: 320, zoom: 1.35 });
  F.cels((P) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) paper(P, 80 + c * 84, 120 + r * 130, 68, { rot: (hash(c + r * 7) - 0.5) * 0.1, stamp: c === (r * 2 + 1) % 6 ? "refused" : "exact" });
  }, { x: 640, y: 360, zoom: 1 + 0.06 * u });
  F.cels((P) => V.bust(P, { t: d, expression: "calm", yaw: mix(0.34, -0.14, turn), pitch: mix(-0.02, 0.07, turn), roll: -0.03 * turn, dx: 40, wind: 0.9, blink: d > 15.6 && d < 15.75 ? 1 : 0, glint: Math.max(0, 1 - Math.abs(t - 15.9) * 6) }), cam);
  F.cels((P) => { for (let i = 0; i < 16; i++) leaf(P, 90 + 1150 * hash(i + 90) + 26 * Math.sin(t * 2 + i), -80 + 500 * hash(i + 91) + (t - 14.95) * (130 + 190 * hash(i + 92)), 22 + 36 * hash(i + 93) ** 2, i + Math.sin(t + i), t * (2 + hash(i)) + i); });
  return { bars: 0.07 };
};

// daylight: the examiner folds down into the pup, and the island is the island
const back = (F, t) => {
  const a = t - 16.1, out = smooth(0.35, 1.05, a), x = mix(PUP[0], 640, out), y = mix(PUP[1] - 90, 360, out), zoom = mix(1.75, 1, out);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, x, y, zoom });
  const s = inCubic(ramp(0.38, 0.62, a)), white = smooth(0.2, 0.4, a), gone = smooth(0.62, 0.95, a);
  if (gone < 1) F.cels((P) => {
    const at = { x: PUP[0], y: PUP[1] + 4, h: mix(330, 120, s) };
    floorDial(P, PUP[0], PUP[1], 210 * (1 - ramp(0.3, 0.9, a)), t, 1 - gone);
    if (a < 0.4) { shadow(P, at, 1.1, 0.2, 0.3); V.figure(P, { ...at, t: twos(t), expression: "calm", wind: 1.6 }); }
    const m = smooth(0.42, 0.6, a);
    if (white > 0) { light(P, at, [1.6, 1.3, 0.8], white * (1 - m) * 0.6, 24, 0.7); light(P, at, [2.1, 2.0, 1.7], white * (1 - m)); }
    pupShape(P, PUP[0], PUP[1], mix(1.4, 0.95, gone), [2.1, 2.0, 1.7], m * (1 - gone), 8 + 30 * gone);
    for (let i = 0; i < 26; i++) { const h = hash(i + 5), an = hash(i + 6) * 6.283, v = outCubic(a * 0.9) * (90 + 460 * h); leaf(P, PUP[0] + v * Math.cos(an), PUP[1] - 140 + v * 0.55 * Math.sin(an) + 260 * a * a, (10 + 24 * h) * (1 - ramp(0.45, 1.0, a)), an + a * 4, a * 9 + i, { a1: 1 - ramp(0.6, 1.0, a) }); }
  }, { x, y, zoom });
  const k = 1 - out, f = frameOf(t, 16.1);
  return { flash: f === 0 ? 0.9 : f === 1 ? 0.45 : 0, flashC: [1, 0.9, 0.72], bloom: 0.9 * k, vig: 0.4 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k) };
};

const SHOTS = [[0, island], [1.55, change], [3.1, stature], [4.7, measure], [6.1, wide], [8.0, click], [9.5, move], [10.9, fall], [12.7, verdicts], [14.95, dismissed], [16.1, back]];
const HOME = dur - 0.8;

export async function load(F) {
  F.shader("ROOM", ROOM);
  F.shader("VOID", VOID);
  await F.loadPlates("p-planimeter");
}
export function draw(F, t) {
  F.begin();
  if (t >= HOME) { // the untouched plate: the site dissolves into the live world here
    F.jolt = [0, 0];
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0 });
    return F.end({ t, bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 });
  }
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.jolt = shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
