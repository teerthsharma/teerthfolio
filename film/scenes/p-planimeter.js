// Vernier, the examiner: an exam hall at orange sunset. The pup becomes the one who measures, the class hangs as chess pieces on
// strings, a dial clicks into place, one king moves, the board falls in order, and every paper is stamped exact or refused.
import * as V from "../cast/vernier.js";
import { desks, paper, piece, ROOM, square, word } from "../cast/vernier-pieces.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18;
export const fps = 24;
const PUP = [641, 618]; // where the pup rests in the plates: between its flippers
const INK = "#1a0a12";
const REVEAL = 2.5, CLICK = 9, SLAM = 10.5, LAST = 12.375;
const SLAMMED = 14.583;
const HITS = [[REVEAL, 30, 0.22], [5.42, 8], [CLICK, 9], [SLAM, 36, 0.24], [11.25, 6], [11.55, 8], [11.85, 10], [LAST, 40, 0.28], [13.05, 10], [13.33, 8], [13.5, 7], [13.8, 7], [14.08, 9], [14.29, 10], [14.46, 12], [SLAMMED, 34, 0.24], [16.55, 14]];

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
  float x = p.x - cx, m = fract(x / 92.), H = 150.;
  if (p.y < hz && p.y > hz - H) {
    float dx = (m - .5) * 92., top = hz - H + 66.;
    bool glass = abs(dx) < 28. && !(p.y < top && length(vec2(dx, p.y - top)) > 28.) && p.y < hz - 14.;
    vec3 stone = vec3(.14,.028,.05) + vec3(.34,.11,.03) * step(34., dx) * step(dx, 40.);
    if (p.y < hz - H + 22.) stone = p.y < hz - H + 5. || abs(p.y - (hz - H + 19.)) < 2. ? vec3(.85,.4,.13) : vec3(.22,.05,.06);
    col = glass ? mix(vec3(1.,.56,.17), vec3(1.,.82,.42), (p.y - top) / H) * (1. - .7 * step(abs(dx), 2.) - .7 * step(abs(p.y - hz + 52.), 2.)) : stone;
  }
  if (p.y >= hz) {
    float z = (near - hz) / (p.y - hz + .001), rank = (z - 1.) / .2, file = 4. + (p.x - cx) * z / cell;
    float ck = mod(floor(rank) + floor(file), 2.);
    vec3 f = mix(vec3(.11,.018,.032), vec3(.72,.30,.11), ck);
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
// a measuring circle laid on the floor: ticks and a needle
function floorDial(P, x, y, R, t, a1) {
  if (a1 <= 0 || R < 8) return;
  const o = { add: 0.7, wob: 0, a1 }, gold = [1.9, 1.3, 0.45];
  for (const k of [1, 0.72]) P.line([...ring(x, y, R * k, R * k * 0.28, 40), [x + R * k, y]], [3, 3], gold, o);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.2832 + t * 1.6, k = i % 6 ? 0.9 : 0.8; P.line([[x + R * k * Math.cos(a), y + R * 0.28 * k * Math.sin(a)], [x + R * Math.cos(a), y + R * 0.28 * Math.sin(a)]], [2.4, 2.4], gold, o); }
  P.line([[x, y], [x + R * 0.7 * Math.cos(t * 7), y + R * 0.2 * Math.sin(t * 7)]], [6, 1], gold, o);
}
// a school desk seen small, on the board: the class. each one set a little differently
function desk(P, x, y, c, i) {
  const k = (hash(i + 17) - 0.5) * 0.24 * c, w = c * (0.4 + 0.16 * hash(i + 23));
  for (const s of [-1, 1]) P.line([[x + s * w * 0.8, y - c * 0.36], [x + s * w * 0.84, y]], [c * 0.05, c * 0.045], "#1c0912");
  P.fill(poly([[x - w, y - c * 0.4 + k * 0.4], [x + w, y - c * 0.4 - k * 0.4], [x + w * 0.82 + k * 0.5, y - c * 0.55 - k * 0.4], [x - w * 0.82 + k * 0.5, y - c * 0.55 + k * 0.4]]), { col: i % 3 ? "#8d3b25" : "#a4492a", ink: INK, inkW: Math.max(1.2, c / 80), rim: "#ffc066", rimW: c * 0.035, rimDir: [-0.3, -0.95], step: 60 });
  P.fill(poly([[x - w, y - c * 0.4 + k * 0.4], [x + w, y - c * 0.4 - k * 0.4], [x + w, y - c * 0.32 - k * 0.4], [x - w, y - c * 0.32 + k * 0.4]]), { col: "#35101c", ink: INK, inkW: Math.max(1, c / 100), step: 60 });
  if (i % 2) leaf(P, x + w * 0.5, y - c * 0.47, c * 0.16, 1.4 + hash(i), 0.3);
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

// the island's pup stands in the hall, stretches up to full size, and the examiner's things snap onto it one at a time
const AT = { x: 640, y: 634, h: 540 };
const WEAR = [["coat", 2.0, 760], ["cape", 2.125, 640], ["hair", 2.25, 200], ["calliper", 2.333, 420]];
const SNAP = [1.18, 0.93, 1.04]; // too big, too small, settled: one drawing each
// squash and stretch about the soles
const sole = (P, at, sy, draw) => P.with((x, y) => [at.x + (x - at.x) * (2 - sy), at.y + (y - at.y) * sy, 1], draw);
const change = (F, t) => {
  const d = twos(t), out = smooth(1.62, 1.88, t), room = smooth(2.05, 2.45, t), // wide while he grows, then in
    cam = { x: 640, y: mix(520, mix(336, 366, room), out), zoom: mix(1.75, mix(0.94, 1.1, room), out) + 0.05 * ramp(REVEAL, 3.1, t), roll: -0.05 * smooth(REVEAL, 3.1, t) };
  F.sky("ROOM", { t, k: 1, x: cam.x, y: cam.y - 30, zoom: 1 + (cam.zoom - 1) * 0.5 });
  F.cels((P) => {
    desks(P);
    floorDial(P, 640, AT.y - 4, mix(180, 520, outCubic(ramp(1.5, 2.9, t))), t, 1 - ramp(2.8, 3.1, t));
    if (t < REVEAL) {
      flurry(P, t, 46, { y: 480, r0: 210, r1: 620, age: mix(1, 0.5, inCubic(ramp(1.6, 2.45, t))), spin: 4, size: 34 });
      if (t < 1.8) sole(P, AT, 1 - 0.2 * ramp(1.7, 1.8, t), () => V.pup(P, AT.x, AT.y - 6, 1.45));
      else if (t < 1.875) sole(P, AT, 1 + 0.25 * outCubic(ramp(1.8, 1.875, t)), () => V.pup(P, AT.x, AT.y - 6, 1.45)); // drawn up like taffy
      else {
        const wear = {};
        for (const [key, T] of WEAR) { const k = frameOf(t, T); if (k >= 0) wear[key] = SNAP[k] ?? 1; }
        const land = frameOf(t, 1.875), sy = land < 3 ? [1.1, 0.88, 1.04][land] : 1 - 0.07 * smooth(2.38, 2.48, d);
        const c = frameOf(t, 2.0); // the coat: two halves, apart, nearly shut, then past and back
        if (c >= 0 && c < 4) wear.coat = c < 2 ? { gap: [230, 80][c] } : [1.07, 0.96][c - 2];
        shadow(P, AT, 1.3, 0.22, 0.45);
        sole(P, AT, sy, () => V.figure(P, { ...AT, t: d, wear, expression: "shut", lift: 1, wind: t < 2.25 ? 3.4 : 2.4, pitch: 0.12 }));
        for (const [, T, cy] of WEAR) burst(P, t - T, AT.x, AT.y + (cy - V.FEET) * AT.h / (V.FEET - V.TOP), 14, 420, "#fff0c0", T * 40);
      }
    } else { // eyes snap open, the free hand flies out, the calliper clicks shut
      const a = Math.max(0, t - 2.625), sy = 1 + 0.07 * Math.exp(-a * 8) * Math.cos(a * 24);
      shadow(P, AT, 1.3, 0.22, 0.6);
      const k = frameOf(t, 2.625), over = k < 2 ? 0 : k < 4 ? 1 : 2; // the hand and cape fly past, come back, settle
      sole(P, AT, sy, () => V.figure(P, { ...AT, t: d, expression: t < 2.83 ? "reveal" : "power", gesture: [1.35, 0.8, 1][over], gap: mix(132, 84, inCubic(ramp(2.667, 2.79, t))), wind: [6.5, 0.4, mix(3, 1.6, ramp(2.8, 3.1, d))][over], roll: [-0.14, 0.04, -0.04][over], pitch: [-0.14, 0.02, -0.05][over] }));
      flurry(P, t, 40, { y: 330, r0: 250, r1: 700, age: 0.6 + outCubic((t - REVEAL) * 1.6), spin: 0.8, size: 44, seed: 30 });
      burst(P, t - REVEAL, 640, 360, 40, 760, "#fff0c0", 5);
      const [gx, gy] = V.figurePoint(V.EYE_R[0] - 40, V.EYE_R[1] - 36, AT);
      V.glint(P, gx, gy, Math.max(0, 1 - Math.abs(t - 2.81) * 7), 110);
    }
  }, cam);
  if (t >= REVEAL) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.9 * (1 - ramp(2.75, 3.05, t)), b: [640, 340, 0.45, 0], blend: "over" });
  return { bars: 0.08, bloom: t < REVEAL ? 0.55 : 1.0, zoomBlur: t >= REVEAL ? 0.05 * Math.exp(-(t - 2.625) * 18) : 0 };
};

// from the floor, close: the calliper at the eye, the class hung above the evening
const stature = (F, t) => {
  const d = twos(t), u = ramp(3.1, 4.7, t), e = outCubic(u), cam = { x: mix(610, 648, e), y: mix(410, 344, e), zoom: mix(1.1, 1.04, e), roll: -0.11 + 0.03 * e };
  const at = { x: 455, y: 1020, h: 930 }, low = (x, y) => { const k = 0.82 + 0.26 * (y / 720); return [at.x + (x - at.x) * k, y, Math.min(1.1, k)]; };
  F.sky("ROOM", { t, x: 690 - 50 * u, y: 190 - 20 * e, zoom: 1.18 });
  F.cels((P) => {
    for (let i = 0; i < 9; i++) { const h = hash(i + 61), x = 700 + i * 82 + 40 * h, y = 250 + 300 * hash(i + 62) + 9 * Math.sin(t * 1.6 + i); piece(P, ["pawn", "rook", "bishop", "knight"][i % 4], x, y, 66 + 70 * h, { tone: "ebony", strings: -200, t }); }
    P.with(low, () => V.figure(P, { ...at, t: d, expression: "calm", yaw: mix(-0.36, -0.12, smooth(3.6, 4.3, d)), pitch: -0.1, roll: 0.05, pose: "stand", wind: 2.2, look: [-3, 2], glow: 1.3, glint: Math.max(0, 1 - Math.abs(t - 4.3) * 4) }));
  }, cam);
  F.cels((P) => { // near things, out of the light
    piece(P, "king", 1150, 960, 640, { tone: "ebony", strings: -40, t });
    for (let i = 0; i < 9; i++) leaf(P, 1220 - i * 62 + 30 * Math.sin(t + i), (90 + 150 * hash(i) + 60 * t * (0.4 + hash(i + 2))) % 800, 20 + 26 * hash(i + 4), i + t, t * 3 + i);
  }, { ...cam, zoom: 1 + 0.14 * u });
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
    V.calliper(P, { x: mix(920, 726, outCubic(a * 2.4)), y: mix(100, 272, outCubic(a * 2.4)), k: 2.35, rot: mix(-0.5, -0.1, outCubic(a * 2.4)), gap: mix(136, 90, snap), hand: true });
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
  const a = t - 6.1, s = slowed(a), u = outCubic(a / 2), cam = { x: 640, y: mix(384, 356, u), zoom: mix(1.3, 1.02, u), roll: mix(0.11, 0.045, u) };
  F.sky("VOID", { t: 6.1 + s, aa: 0.5 + 0.5 * smooth(0.2, 1.2, a), k: cam.roll, b: [BOARD.horizon, BOARD.near, BOARD.cell, BOARD.cx], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    const at = { x: 640, y: 570, h: 372 };
    CLASS.forEach(([f, r], i) => {
      const [x, y, c] = square(f, r, BOARD), lift = (10 + 26 * hash(i + 4)) * (c / 120) + 7 * Math.sin(7 * s + i) * (c / 120);
      // long evening shadows, thrown away from the low sun
      P.fill([[x - c * 0.4, y], [x + c * 0.4, y], [x + c * 0.5 + (x - 640) * 0.55, y + c * 1.15], [x - c * 0.3 + (x - 640) * 0.55, y + c * 1.15]], { col: "#14030c", a1: 0.6, soft: 4 });
      desk(P, x, y, c, i);
      piece(P, ["pawn", "rook", "bishop", "knight", "queen", "pawn", "pawn"][i % 7], x + 9 * Math.sin(5 * s + i * 2) * (c / 190), y - c * 0.55 - lift, c * (0.9 + 0.2 * hash(i)), { tone: i % 3 ? "ebony" : "ivory", strings: -90, t: s * 4 });
      if (i === 7) { shadow(P, at, 1.6, 0.14, 0.65); floorDial(P, at.x, at.y, 150, s * 2, 0.8); const d = twos(t), up = outBack(ramp(6.3, 6.75, d)), look = smooth(7.0, 7.25, d) - smooth(7.5, 7.75, d), raise = outBack(ramp(7.5, 7.85, d)); V.figure(P, { ...at, t: d, expression: d < 6.75 ? "calm" : "power", pose: "move", lift: up, hand: [mix(250, 330, raise), mix(640, 462, raise)], yaw: -0.3 * look, roll: -0.08 * look, look: [-8 * look, 0], wind: 2.4 + 3 * Math.max(0, 1 - Math.abs(d - 6.9) * 3), glow: 1.6 }); }
    });
    for (let i = 0; i < 30; i++) {
      const x = 1280 * hash(i + 40) + 30 * s, y = 60 + 560 * hash(i + 41) + 26 * s * (hash(i) - 0.3);
      if (Math.abs(x - 640) > 130 || Math.abs(y - 330) > 140) leaf(P, x, y, 9 + 16 * hash(i + 42), i * 2 + s, i + s * 2); // none across the face
    }
  }, cam);
  return { bars: 0.06, bloom: 1.1, sat: mix(1.05, 0.82, smooth(0.3, 1.4, a)) };
};

// the eye: the dial spins down and clicks; then nothing moves at all
const click = (F, t) => {
  const still = Math.min(t, CLICK), a = still - 8, u = smooth(8.0, CLICK, still), cx = (V.EYE_L[0] + V.EYE_R[0]) / 2 + 12;
  const cam = { x: mix(cx, V.EYE_R[0] - 6, u), y: V.EYE_R[1] + 2, zoom: mix(3.3, 5.0, inCubic(a) * 0.6 + u * 0.4) + (t >= CLICK ? 0.8 * outCubic((t - CLICK) * 14) : 0), roll: mix(-0.06, 0.02, u) };
  const k = frameOf(t, CLICK);
  if (k === 0 || k === 1) { // the click: the same eye, lids and all, on a card
    F.cels((P) => V.bust(P, { t, expression: "power", dial: 1, glow: 1.1 }), { x: V.EYE_R[0] - 30, y: V.EYE_R[1] - 14, zoom: k ? 4.7 : 4.3, roll: -0.04 });
    F.sky("SPEED", { t, a: "#fff0c8", aa: 0.95, b: [640, 360, 0.55, 0], blend: "over" });
    return { bloom: 0.8, bars: 0.13 };
  }
  F.cels((P) => {
    all(P, "#3a0a14");
    V.bust(P, { t: twos(still), expression: "power", dial: t >= CLICK ? 1 : 0.97 * outCubic(a / 1.1), glow: t >= CLICK ? 1.5 : 0.7, wind: 1.2, glint: t >= CLICK ? outCubic((t - CLICK) * 8) * (1 - 0.4 * ramp(9.2, 9.5, t)) : 0 });
  }, cam);
  if (t >= CLICK && t < 9.3) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.7 * (1 - ramp(9.05, 9.3, t)), b: [640, 360, 0.6, 0], blend: "over" });
  return { bars: 0.13, bloom: 0.9 };
};

// cut puppet strings: they drop, curling as they go, and lie by the piece a moment
function snapped(P, x, y, h, a) {
  if (a <= 0 || a >= 0.55) return;
  const u = inCubic(a * 2.6), o = { a1: 1 - ramp(0.3, 0.55, a), wob: 0 };
  for (const s of [-1, 1]) {
    const top = mix(-110, y - h * 0.16, u), foot = mix(y - h * 0.66, y + 4, u), X = x + s * h * 0.2, c = s * h * (0.1 + 0.3 * u);
    P.line([[X + s * h * 0.12 * (1 - u), top], [X + c, mix(top, foot, 0.35)], [X - c * 0.5, mix(top, foot, 0.7)], [X + c * 0.5, foot], [X + c * 0.9, foot - h * 0.07 * u], [X + c * 0.55, foot - h * 0.09 * u]], [2.4, 2.4, 2.4, 2.2, 1.8, 1], "#ffd9a0", o);
  }
}
// five flat wedges of dust thrown out along the floor, kept below the foot of whatever landed
const dust = (P, x, y, age, reach) => {
  if (age <= 0 || age > 0.5) return;
  const out = outCubic(age * 3.6), a1 = 1 - ramp(0.25, 0.5, age);
  [[-1, 0.02, 1], [-0.78, 0.3, 0.7], [-0.3, 0.48, 0.5], [0.34, 0.46, 0.55], [0.8, 0.27, 0.75], [1, 0, 0.95]].forEach(([dx, dy, len], i) => {
    const near = reach * (0.2 + 0.3 * out), far = near + reach * 0.62 * len * (0.3 + 0.7 * out), w = reach * 0.075 * len * (1 - 0.6 * age);
    const X = (r) => x + dx * r, Y = (r) => y + 6 + dy * r * 0.45;
    const at = (u, up) => [X(mix(near, far, u)), Y(mix(near, far, u)) - w * up, 1];
    P.fill([at(0, 0), at(0.4, 0.9), at(0.55, 0.6), at(0.74, 1.5), at(0.86, 0.9), at(1.04, 1.1), at(0.94, 0.3), at(1.1, -0.1), at(0.72, -0.4)], { col: i % 2 ? "#f2d9ae" : "#fff0d2", ink: INK, inkW: 2.6, shade: "#c99a6a", shadeW: w * 0.7, light: [0, -1], a1, wob: 0 });
  });
};

// one king moves: held high, then down in three smeared drawings
const MOVE = { horizon: 214, near: 716, cell: 262, cx: 640 };
const DROP = SLAM - 2 / 24;
const move = (F, t) => {
  const land = square(4, 0.9, MOVE), d = twos(t, 24);
  const drop = t < SLAM ? frameOf(t, DROP) : -1; // 0, 1: the two smears
  const lift = t < DROP ? mix(190, 320, outCubic(ramp(9.5, 9.9, d))) : drop >= 0 ? [160, 14][drop] : 0;
  const after = Math.max(0, t - SLAM), fall = after ? 1 : 0; // the camera holds still through the drop, so the drop reads
  const cam = { x: 640, y: mix(296, 432, fall) + (after ? 22 * Math.exp(-after * 7) * Math.cos(after * 34) : 0), zoom: mix(mix(0.98, 0.93, ramp(9.5, DROP, t)), 1.08, fall) - 0.05 * outCubic((after - 0.12) * 4), roll: -0.09 };
  F.sky("VOID", { t: t < SLAM ? 9.5 + 0.15 * (t - 9.5) : t, aa: 0.8, k: cam.roll, b: [MOVE.horizon, MOVE.near, MOVE.cell, MOVE.cx], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    const R = Math.max(0, after - 0.11) * 2600; // the shock, and when it reaches each piece
    if (after) {
      const mark = [[3.5, 0.4], [4.5, 0.4], [4.5, 1.4], [3.5, 1.4]].map(([f, r]) => square(f, r, MOVE).slice(0, 2));
      P.fill(poly(mark), { col: "#14030a", a1: 0.75, wob: 0 });
      P.line(poly([mark[0], mark[1], mark[2]]), [8, 8, 8], "#ffc066", { wob: 0 });
      for (let i = 0; i < 11; i++) {
        const g = (i / 11) * 6.2832 + hash(i) * 0.4, len = 190 + 260 * hash(i + 4);
        const q = [0.08, 0.4, 0.7, 1].map((u, j) => [land[0] + Math.cos(g) * len * u + (j % 2 ? 22 : -16) * hash(i + j), land[1] + Math.sin(g) * len * u * 0.36 + (j % 2 ? -9 : 8), 1]);
        P.line(q.map(([x, y]) => [x + 3, y + 4, 1]), [6, 4, 0], "#ffb860", { wob: 0 });
        P.line(q, [13, 8, 0], "#12020a", { wob: 0 });
      }
      if (R > 4) for (const [w, col] of [[12, [2.4, 1.7, 0.7]], [4, [3, 2.8, 2]]]) P.line([...ring(land[0], land[1], R, R * 0.34, 44), [land[0] + R, land[1]]], [w, w], col, { add: 0.6, wob: 0, a1: 1 - ramp(0.16, 0.36, after) });
    } else {
      const mark = [[3.5, 0.4], [4.5, 0.4], [4.5, 1.4], [3.5, 1.4]].map(([f, r]) => square(f, r, MOVE).slice(0, 2));
      P.fill(poly(mark), { col: [2.2, 1.5, 0.45], add: 0.65, a1: 0.45 + 0.15 * Math.sin(t * 9), wob: 0 });
      P.line(poly([...mark, mark[0]]), [6, 6], [2.6, 2.0, 0.8], { wob: 0 });
    }
    for (const [f, r, kind] of [[1.2, 5, "rook"], [3.1, 6, "pawn"], [5.2, 5.4, "pawn"], [6.9, 5, "bishop"], [1.6, 2.6, "knight"], [6.6, 2.4, "queen"], [2.0, 0.9, "bishop"], [6.2, 0.8, "rook"]]) {
      const [x, y, c] = square(f, r, MOVE), hit = after ? after - 0.11 - Math.hypot(x - land[0], (y - land[1]) * 2.4) / 3400 : -1;
      const hop = hit > 0 ? Math.sin(Math.min(1, hit * 4) * Math.PI) * c * 0.42 : 0;
      cast(P, x, y, c * 0.3 * (1 - hop / c), c * 0.9);
      piece(P, kind, x, y - hop, c * 1.35, { tone: "ebony", tilt: hit > 0 ? 0.3 * Math.sign(x - land[0]) * Math.sin(Math.min(1, hit * 3.5) * Math.PI) : 0, strings: hit > 0 ? null : -90, t: t * 0.3 });
      snapped(P, x, y, c * 1.35, hit);
    }
    cast(P, land[0], land[1], mix(130, 50, lift / 310), 60);
    const k = 1.55, x = land[0] - 52 * k, y = land[1] - 118 * k - lift, base = land[1] - lift;
    const off = outCubic(ramp(10.667, 10.82, t)), sy = drop >= 0 ? [1.3, 1.5][drop] : !after ? 1 : t < 10.667 ? 0.78 : t < 10.71 ? 1.1 : 1;
    if (drop >= 0) { // the smear: gold pulled from where the king was held down to where it is
      const hi = land[1] - 320 - 300 * k, lo = base - 110 * k;
      P.fill(poly([[land[0] - 6, hi - 40], [land[0] + 8, hi - 40], [land[0] + 96, lo], [land[0] - 96, lo]]), { col: "#e7b24a", ink: INK, inkW: 3, wob: 0 });
      P.fill(poly([[land[0] - 22, hi + 60], [land[0] - 8, hi + 60], [land[0] - 30, lo], [land[0] - 66, lo]]), { col: "#fff0b8", wob: 0 });
      for (let i = -3; i <= 3; i++) if (i) P.line([[land[0] + i * 52, hi - 60 * hash(i)], [land[0] + i * 48, lo - 40 - 60 * hash(i + 9)]], [0, 12 + 8 * hash(i)], [2.6, 2.1, 1.1], { wob: 0 });
    }
    const hx = x - 70 * off, hy = y - 80 * off;
    V.sleeve(P, [hx - 640, hy + 560], [hx - 372, hy + 384], [hx - 108, hy + 212], {}, [290, 210, 128]);
    if (off > 0) piece(P, "king", land[0], land[1], 232 * k, { tone: "gold", ink: 5 });
    P.with((X, Y) => [land[0] + (X - land[0]) * (sy > 1.2 ? 1.6 - 0.45 * sy : 1 + (1 - sy) * 0.6), base + (Y - base) * sy, 1], () => V.pinch(P, { x: hx, y: hy, k, held: off > 0 ? null : "king", tone: "gold" }));
    V.glint(P, land[0] - 6, base - 222 * k, Math.max(0, 1 - Math.abs(t - 10.12) * 5), 130);
    dust(P, land[0], land[1] + 6, after - 0.11, 460);
  }, cam);
  return { bars: 0.08, bloom: 1.05, zoomBlur: after && frameOf(t, SLAM) === 3 ? 0.04 : 0 };
};

// the board falls in order: the gold king strikes, the gaps close, rows branch off, and the great king lands last
const N = 11;
const fallAt = (i) => 10.95 + 0.18 * i - 0.0139 * (i * (i - 1)) / 2;
const chain = (i) => { const u = i / (N - 1); return [mix(170, 700, u ** 1.1), mix(452, 676, u ** 1.35), mix(180, 390, u ** 1.4)]; };
const KINDS = ["pawn", "bishop", "knight", "rook", "queen"];
const BOARD_FALL = (() => {
  const q = Array.from({ length: N }, (_, i) => { const [x, y, h] = chain(i), end = i === N - 1; return { x, y, h, at: fallAt(i), dur: end ? 0.25 : 0.2, far: end ? 1.5 : 1.1, dir: 1, i, kind: !i || end ? "king" : KINDS[i % 5], tone: !i ? "gold" : i % 2 && !end ? "ivory" : "ebony" }; });
  // side rows run back toward the horizon from links of the main line
  [[1, 40], [2, 420], [4, 880], [5, 1120]].forEach(([root, ex], r) => {
    const [x, y, h] = chain(root);
    for (let n = 1; n <= 6; n++) { const u = n / 6; q.push({ x: mix(x, ex, u), y: mix(y - 16, 386, u ** 0.8), h: mix(h * 0.66, 50, u ** 0.7), at: fallAt(root) + 0.06 + (n - 1) * 0.03, dur: 0.2, far: 1.2, dir: ex > x ? 1 : -1, i: n + r, kind: KINDS[(n + r) % 5], tone: n % 2 ? "ebony" : "ivory" }); }
  });
  for (let i = 0; i < 9; i++) q.push({ x: 250 + i * 110, y: 382 + 5 * (i % 2), h: 52, at: 11.4 + i * 0.05, dur: 0.2, far: 1.3, dir: i < 4 ? -1 : 1, i, kind: KINDS[i % 3], tone: "ebony" });
  for (let i = 0; i < 15; i++) q.push({ x: 110 + i * 78, y: 368, h: 38, at: 11.6 + i * 0.045, dur: 0.2, far: 1.3, dir: 1, i, kind: KINDS[i % 4], tone: "ivory" });
  return q.sort((a, b) => a.y - b.y);
})();
const HIT = 11.2; // the close-up of the strike ends here
const LOWCUT = [11.55, 12.0];
const fall = (F, t) => {
  const u = smooth(HIT, 12.3, t), after = Math.max(0, t - LAST), close = t < HIT, first = chain(0);
  const low = t >= LOWCUT[0] && t < LOWCUT[1], v = ramp(...LOWCUT, t), a = chain(3), b = chain(8);
  const cam = close ? { x: first[0] + 62, y: first[1] - 90, zoom: mix(3.0, 3.35, ramp(10.9, HIT, t)), roll: -0.05 }
    : low ? { x: mix(a[0] + 40, b[0] + 30, v), y: mix(a[1] - 120, b[1] - 170, v), zoom: mix(2.15, 1.9, v), roll: -0.17 }
    : { x: mix(650, 690, u), y: mix(352, 376, u) + (after ? 16 * Math.exp(-after * 7) * Math.cos(after * 34) : 0), zoom: mix(1.12, 1.0, u), roll: mix(-0.09, -0.06, u) };
  F.sky("VOID", { t, aa: 0.9, k: cam.roll, b: [356, 780, 230, 560], x: cam.x, y: cam.y, zoom: cam.zoom });
  F.cels((P) => {
    if (close) { // the gold king tips into the first piece
      const [x, y, h] = first, a = t - 10.95, k = inCubic(ramp(0, 0.16, a)), hit = a - 0.14;
      for (const [dx, dy, size, q, set] of [[118, 2, 0.78, hit, "pawn"], [0, 0, 1, a, "king"]]) {
        const king = set === "king", tip = king ? 0.62 * k + (hit > 0 ? 0.12 * ramp(0, 0.1, hit) : 0) : 0.75 * inCubic(ramp(0, 0.22, hit));
        cast(P, x + dx, y + dy, h * size * 0.25, h * size * 0.6);
        piece(P, set, x + dx, y + dy, h * size, { tone: king ? "gold" : "ivory", tilt: tip, strings: q < 0 ? -110 : null, t: t * 3, ink: 2 });
        snapped(P, x + dx, y + dy, h * size, q);
      }
      burst(P, hit, x + 96, y - h * 0.62, 12, 150, "#fff0c0", 5);
      V.glint(P, x + 96, y - h * 0.62, hit >= 0 ? Math.max(0, 1 - hit * 8) : 0, 60);
      return;
    }
    for (const q of BOARD_FALL) {
      const { x, y, h } = q, a = t - q.at, k = ramp(0, q.dur, a);
      const tilt = q.dir * (q.far * k * k - (a > q.dur ? 0.08 * Math.sin(Math.min(1, (a - q.dur) * 5) * Math.PI) : 0));
      cast(P, x, y, h * 0.25, h * (0.5 + 0.5 * k));
      piece(P, q.kind, x, y, h, { tone: q.tone, tilt, strings: a < 0 ? -110 : null, t: t * 3 });
      snapped(P, x, y, h, a);
      if (h > 90) burst(P, a - q.dur * 0.6, x + q.dir * h * 0.75, y - h * 0.3, 9, h * 1.3, "#ffe0a0", q.i * 13);
    }
    dust(P, 940, 668, after, 420);
    burst(P, after ? after : -1, 940, 660, 30, 780, "#ffd890", 3);
    if (low) return;
    // he lifts the calliper as the line starts, follows it with his head, takes each blow in the cape, bows it off at the end
    const d = twos(t), up = outBack(ramp(HIT + 0.05, HIT + 0.35, d));
    let n = 0, hit = 0; // blows so far, and how fresh the last one is
    for (let i = 0; i < N; i++) if (d >= fallAt(i) + 0.08) { n = i; hit = Math.exp(-(d - fallAt(i) - 0.08) * 9); }
    const nod = t >= LAST ? Math.sin(Math.PI * ramp(12.5, 12.75, d)) : 0, k = n / (N - 1);
    V.figure(P, { x: 1095, y: 738 + (after ? 14 * Math.exp(-after * 7) * Math.cos(after * 30) : 0), h: 520, t: d, expression: d < HIT + 0.3 ? "calm" : "power", lift: mix(0.1, 1, up), gap: 98 - 22 * k, yaw: mix(-0.62, 0.08, k), pitch: -0.06 + 0.12 * k + 0.3 * nod, roll: -0.09 + 0.1 * k + (n % 2 ? 0.035 : -0.015) * hit, dy: 9 * hit, wind: 1.6 + 3.4 * hit, look: [mix(-10, -1, k), 0], blink: d >= 12.58 && d < 12.7 ? 1 : 0 });
  }, cam);
  if (low) F.cels((P) => { // big ones go over between us and the line
    for (const [kind, x, y, h, at, dir, tone] of [["rook", 70, 800, 520, 11.56, 1, "ebony"], ["bishop", 1240, 830, 640, 11.72, -1, "ebony"]]) {
      const k = inCubic(ramp(at, at + 0.4, t));
      piece(P, kind, x, y, h, { tone, tilt: dir * 1.25 * k, strings: null, ink: 5 });
      burst(P, t - at - 0.3, x + dir * h * 0.6, 690, 14, 420, "#ffe0a0", at * 9);
    }
  });
  if (after) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.8 * (1 - ramp(12.45, 12.7, t)), b: [900, 600, 0.45, 0], blend: "over" });
  return { bloom: 1.0, zoomBlur: after && frameOf(t, LAST) === 3 ? 0.04 : 0, zoomAt: [0.72, 0.2] };
};

// ---- the wall: 44 x 12 papers, 528; every one stamped, 495 exact and 33 refused
const COLS = 44, ROWS = 12, PW = 92, PH = 124, C0 = 22, R0 = 10, WW = COLS * PW, WH = ROWS * PH;
const NEAR_NO = [R0 * COLS + C0 + 1, (R0 + 1) * COLS + C0 - 1];
const REFUSED = new Set([...NEAR_NO, ...Array.from({ length: COLS * ROWS }, (_, i) => i).filter((i) => i !== R0 * COLS + C0 && !NEAR_NO.includes(i)).sort((a, b) => hash(a * 7 + 3) - hash(b * 7 + 3)).slice(0, 31)]);
const stampAt = (c, r) => 12.93 + 0.23 * Math.hypot(c - C0, (r - R0) * 1.25) ** 0.62;
// a wall standing on a floor, turned a little away: view maps wall units to the sheet, eye level y = 360
const standing = ({ zoom, mx, my, ox = 0, oy = 0, yaw = 0 }) => (x, y) => { const X = (x - mx) * zoom + ox, Y = (y - my) * zoom + oy, k = 1 / (1 + yaw * X); return [640 + X * k, 360 + Y * k, zoom * k]; };
function floorUnder(P, view) {
  const l = view(-500, WH + 30), r = view(WW + 500, WH + 30), q = poly([[l[0], l[1]], [r[0], r[1]], [1900, r[1]], [1900, 1100], [-600, 1100], [-600, l[1]]]);
  P.fill(q, { col: "#8a3320", col2: "#2c0a12", grad: [640, l[1], 640, 760], wob: 0, step: 999 });
  for (let i = -9; i <= 9; i++) P.line([[640 + i * 62, 360], [640 + i * 420, 1100]], [3, 5], "#2a0910", { clip: q, a1: 0.7, wob: 0 });
  for (const s of [1.12, 1.32, 1.66]) P.line([[640 + (l[0] - 640) * s, 360 + (l[1] - 360) * s], [640 + (r[0] - 640) * s, 360 + (r[1] - 360) * s]], [3, 2], "#2a0910", { clip: q, a1: 0.6, wob: 0 });
  P.line([[l[0], l[1]], [r[0], r[1]]], [9, 6], "#ffb055", { wob: 0 });
}
function wall(P, view, t, live) {
  P.with(view, () => {
    const box = (m) => poly([[-m, -m], [WW + m, -m], [WW + m, WH + 30], [-m, WH + 30]]);
    P.fill(box(100), { col: "#2a0b12", ink: INK, inkW: 3, rim: "#ffae4a", rimW: 8, rimDir: [-0.6, -0.8], step: 999, wob: 0 });
    P.fill(box(36), { col: "#4a101a", col2: "#16040c", grad: [0, 0, WW, WH], step: 999, wob: 0 });
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const x = c * PW + PW / 2, y = r * PH + PH / 2, [X, Y, k] = view(x, y);
      if (X < -90 * k || X > 1280 + 90 * k || Y < -100 * k || Y > 720 + 100 * k) continue;
      const age = live ? t - stampAt(c, r) : 9, id = r * COLS + c, no = REFUSED.has(id), rot = (hash(c * 31 + r) - 0.5) * 0.09, press = outCubic(age * 9), g = 1 + (1 - press) * 0.9;
      if (k > 0.45) paper(P, x, y, 80, { rot, stamp: age >= 0 ? (no ? "refused" : "exact") : null, press, mark: 1.13 });
      else {
        const w = 40, h = 55;
        P.fill([[x - w, y - h, 1], [x + w, y - h + 2 * w * rot, 1], [x + w, y + h, 1], [x - w, y + h - 2 * w * rot, 1]], { col: age >= 0 ? "#fdf1d6" : "#c99f7e", ink: INK, inkW: Math.max(0.8, 2.6 * k), step: 999, wob: 0 });
        P.line([[x - 2, y - 36], [x + 24, y - 37]], [11, 11], "#b8485a", { wob: 0 });
        if (age < 0) continue;
        if (no) P.line([[x - 40 * g, y + 14], [x + 40 * g, y + 14 - 80 * g * rot]], [44 * g, 44 * g], "#140408", { wob: 0 });
        else P.fill(poly([[x - 20 * g, y + 14 - 20 * g], [x + 20 * g, y + 14 - 20 * g], [x + 20 * g, y + 14 + 20 * g], [x - 20 * g, y + 14 + 20 * g]]), { col: "#d0101f", wob: 0, step: 999 });
      }
      if (age >= 0 && age < 0.22 && (id === R0 * COLS + C0 || NEAR_NO.includes(id))) P.line([...ring(x, y + 24, 40 + 260 * age, 28 + 180 * age, 18), [x + 40 + 260 * age, y + 24]], [5, 5], [2.6, 1.6, 0.6], { add: 0.7, wob: 0, a1: 1 - age / 0.22 });
    }
  });
}
const sunbars = (P, a1) => { for (const x of [-180, 260, 700, 1140]) P.fill(poly([[x, -100], [x + 190, -100], [x + 560, 820], [x + 370, 820]]), { col: [0.85, 0.36, 0.06], add: 0.8, a1, soft: 4 }); };
const verdicts = (F, t) => {
  // the floor is in from the first frame, and the pull-back stops while EXACT still reads
  const u = smooth(13.25, 14.55, t), zoom = 1.5 * (0.68 / 1.5) ** u;
  const view = standing({ zoom, mx: C0 * PW + 46, my: mix(R0 * PH + 104, WH + 30 - 240 / 0.68, u), yaw: mix(0.0003, 0.00026, u) });
  F.sky("ROOM", { t, x: 640, y: 372, zoom: 1.04 });
  F.cels((P) => {
    floorUnder(P, view);
    wall(P, view, t, true);
    sunbars(P, 0.22);
    const d = twos(t), walk = ramp(13.6, 14.25, d);
    if (walk > 0) {
      const at = { x: mix(-200, 368, outCubic(walk)), y: 692 - (walk < 1 ? 14 * Math.abs(Math.sin(walk * 12.6)) : 0), h: 450 };
      if (at.x > 80) { shadow(P, { ...at, y: 692 }, 1.3, -0.2, 0.6); P.fill(ring(at.x, 694, 140, 15), { col: "#14030c", a1: 0.8, soft: 5 }); }
      // he stops, looks back along the wall, then down it; the cape arrives after him
      const back = smooth(14.3, 14.45, d) - smooth(14.6, 14.75, d), swing = d > 14.25 ? Math.exp(-(d - 14.25) * 4) * Math.cos((d - 14.25) * 14) : 1;
      V.figure(P, { ...at, t: d, expression: "power", lift: 0, gesture: 1, yaw: 0.36 - 0.6 * back + 0.14 * smooth(14.6, 14.75, d), pitch: 0.04 - 0.1 * back, roll: -0.03 + 0.08 * back, wind: 2.2 + 3.2 * swing, look: [5 - 12 * back, -2], glow: 1.5 });
    }
  });
  F.cels((P) => { for (let i = 0; i < 12; i++) leaf(P, 440 + (880 * hash(i + 70) + 90 * t) % 880, (800 * hash(i + 71) + 140 * t * (0.5 + hash(i))) % 820 - 50, 12 + 26 * hash(i + 72), i + t * 2, t * 4 + i); });
  const a = t - SLAMMED;
  if (a >= -1e-6) F.cels((P) => { // comes down large and bites
    const g = 0.9 + 0.45 * (1 - outCubic(a * 8 + 0.2)), c = Math.cos(-0.13) * g, s = Math.sin(-0.13) * g;
    P.with((x, y) => [905 + x * c - y * s, 270 + x * s + y * c, g], () => {
      const box = (w, h) => poly([[-w, -h], [w, -h], [w, h], [-w, h]]);
      P.fill(box(392, 124), { col: "#f6e6c4", ink: INK, inkW: 5, wob: 2 });
      P.fill(box(372, 106), { col: "#8d0f1e", wob: 2 });
      P.fill(box(350, 86), { col: "#1c060c", wob: 2 });
      word(P, "REFUSED", -310, -52, 128, 21, "#fbefd2");
    });
    burst(P, a, 905, 270, 26, 700, "#fff0c0", 91);
  });
  return { bloom: 0.7, vig: 0.5, zoomBlur: frameOf(t, SLAMMED) === 1 ? 0.03 : 0 };
};

// dismissed: from low behind, hands folded, the finished wall ahead; then a look back over the shoulder
const dismissed = (F, t) => {
  const u = ramp(14.95, 16.1, t), d = twos(t), turned = d >= 15.4, s = smooth(15.4, 15.75, d);
  const view = standing({ zoom: 0.66 + 0.02 * u, mx: C0 * PW + 46, my: WH + 30 - 220 / 0.66, yaw: -0.0002 });
  const cam = { x: 640 + 16 * u, y: 360 - 6 * u, zoom: 1 + 0.05 * u, roll: -0.035 };
  F.sky("ROOM", { t, x: 640, y: 330, zoom: 1.2 });
  F.cels((P) => {
    floorUnder(P, view);
    wall(P, view, t, false);
    sunbars(P, 0.2);
  }, { ...cam, zoom: 1 + 0.02 * u });
  F.cels((P) => {
    const at = { x: 520, y: 668, h: 640 };
    shadow(P, at, 1.3, -0.16, 0.6);
    const half = d < 15.5; // one in-between drawing on the way round
    const look = { expression: "power", t: d, yaw: mix(0.66, 0.52, s), pitch: 0.04, roll: 0.09, dx: 22, look: [7, 0], blink: d > 15.8 && d < 15.9 ? 1 : 0 };
    const lag = turned ? 3 * Math.exp(-(d - 15.4) * 5) : 0; // the cape and tails arrive after the head
    V.figure(P, { ...at, back: true, t: d, wind: 1.6 + lag, u: half ? 0.5 : 1, headTurned: turned ? look : null });
    if (turned && !half) { const e = V.eyePoint(look, 1), [gx, gy] = V.figurePoint(e[0] - 30, e[1] - 24, at); V.glint(P, gx, gy, Math.max(0, 1 - Math.abs(t - 15.95) * 6), 70); }
    for (let i = 0; i < 14; i++) leaf(P, (i % 2 ? 40 : 940) + 300 * hash(i + 90) + 26 * Math.sin(t * 2 + i), -80 + 500 * hash(i + 91) + (t - 14.95) * (130 + 190 * hash(i + 92)), 22 + 34 * hash(i + 93) ** 2, i + Math.sin(t + i), t * (2 + hash(i)) + i);
  }, cam);
  return { bars: 0.07 };
};

// daylight: the examiner's things peel off one at a time while he folds down into the pup
const PEEL = [["calliper", 16.417, 420, 760, -520, 2.2], ["cape", 16.5, 640, -900, -240, -0.9], ["hair", 16.583, 200, 420, -720, 1.1], ["coat", 16.667, 760, -800, 130, -0.7]];
const back = (F, t) => {
  const a = t - 16.1, out = smooth(0.35, 1.05, a), x = mix(PUP[0], 640, out), y = mix(PUP[1] - 90, 360, out), zoom = mix(1.75, 1, out);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, x, y, zoom });
  const d = twos(t, 24), s = smooth(16.6, 16.86, d), done = frameOf(t, 16.875);
  if (t < 17.04) F.cels((P) => {
    const at = { x: PUP[0], y: PUP[1] + 4, h: mix(290, 165, s) };
    floorDial(P, PUP[0], PUP[1], 210 * (1 - ramp(0.3, 0.9, a)), t, 1 - ramp(0.6, 0.9, a));
    // the light stays behind him, on the rim only
    P.fill(ring(at.x, at.y - at.h * 0.46, at.h * 0.44, at.h * 0.6), { col: [1.9, 1.45, 0.7], a1: 0.55 * smooth(0.3, 0.5, a) * (1 - ramp(0.8, 0.95, a)), add: 0.5, soft: 26, wob: 0 });
    if (done < 0) {
      const wear = {};
      for (const [key, T, , dx, dy, turn] of PEEL) {
        const u = ramp(T, T + (key === "coat" ? 0.01 : 0.25), d);
        if (u < 1) wear[key] = d < T ? 1 : [dx * outCubic(u), dy * outCubic(u), turn * u, 1.1 * (1 - 0.45 * u)];
      }
      shadow(P, at, 1.1, 0.2, 0.3);
      V.figure(P, { ...at, t: twos(t), wear, expression: t < 16.45 ? "calm" : "shut", lift: 1 - 0.75 * smooth(16.2, 16.42, d), pitch: 0.12 * smooth(16.3, 16.45, d), wind: 1.6 + 2 * s });
    } else sole(P, at, [0.78, 1.16, 0.95][done] ?? 1, () => V.pup(P, PUP[0] + 7, PUP[1] - 10, 0.93)); // the size the island's pup is drawn at
    const torn = t - 16.667;
    if (torn >= 0 && torn < 0.3) for (let i = 0; i < 22; i++) {
      const g = (i / 22) * 6.2832 + hash(i), r = 70 + outCubic(torn * 3) * (90 + 190 * hash(i + 2)), w = (22 - 60 * torn) * (0.5 + hash(i + 3));
      const x = at.x + r * Math.cos(g), y = at.y - at.h * 0.3 + r * 0.7 * Math.sin(g);
      if (w > 2) P.fill([[x - w, y, 1], [x + w * 0.2, y - w * 0.8, 1], [x + w, y + w * 0.5, 1]], { col: i % 3 ? "#6d1522" : "#f1e4c6", ink: INK, inkW: 2, wob: 0 });
    }
    for (const [, T, cy] of PEEL) burst(P, t - T, at.x, at.y + ((cy - V.FEET) * at.h) / (V.FEET - V.TOP), 9, 200, "#fff0c0", T * 31);
    for (let i = 0; i < 26; i++) { const h = hash(i + 5), an = hash(i + 6) * 6.283, v = 150 + outCubic(a * 0.9) * (90 + 460 * h); leaf(P, PUP[0] + v * Math.cos(an), PUP[1] - 120 + v * 0.55 * Math.sin(an) + 260 * a * a, (10 + 24 * h) * (1 - ramp(0.45, 1.0, a)), an + a * 4, a * 9 + i, { a1: smooth(0.22, 0.42, a) * (1 - ramp(0.6, 1.0, a)) }); }
  }, { x, y, zoom });
  // one poof covers the change from the drawn pup to the island's own
  else F.cels((P) => { burst(P, t - 17.04, PUP[0], PUP[1] - 40, 16, 150, "#fff0c0", 77); V.glint(P, PUP[0] + 30, PUP[1] - 80, 1 - (t - 17.04) * 8, 60); }, { x, y, zoom });
  const k = 1 - out, f = frameOf(t, 16.1);
  return { flash: f === 0 ? 0.9 : f === 1 ? 0.45 : 0, flashC: [1, 0.9, 0.72], bloom: 0.9 * k, vig: 0.4 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k) };
};

const SHOTS = [[0, island], [1.55, change], [3.1, stature], [4.7, measure], [6.1, wide], [8.0, click], [9.5, move], [10.9, fall], [12.7, verdicts], [14.95, dismissed], [16.1, back]];
const HOME = dur - 0.8;

// every queued layer from `from` on becomes one black shape
function blacken(P, from) {
  P.queue.splice(from, Infinity, ...P.queue.slice(from).filter((q) => !q.add && !(q.soft > 2) && (q.a1 ?? 1) > 0).map((q) => ({ ...q, col: "#0c0207", col2: undefined, ink: "#0c0207", shade: undefined, rim: undefined, tex: 0, a1: 1 })));
}
// one impact: two drawings on ivory, one on oxblood; a black shape, twenty wedges to it
function card(P, k, x, y, shape, over) {
  const [field, ray] = k < 2 ? ["#fbefd2", "#7a1422"] : ["#5a0f1a", "#fbefd2"];
  all(P, field);
  for (let i = 0; i < 20; i++) {
    const g = (i / 20) * 6.2832 + hash(i + k) * 0.18, w = 0.03 + 0.05 * hash(i + 4), r = 330 + 150 * hash(i + 9 + k);
    P.fill(poly([[x + r * Math.cos(g), y + r * Math.sin(g)], [x + 1300 * Math.cos(g - w), y + 1300 * Math.sin(g - w)], [x + 1300 * Math.cos(g + w), y + 1300 * Math.sin(g + w)]]), { col: ray, wob: 0, step: 999 });
  }
  const from = P.queue.length;
  shape(P);
  blacken(P, from);
  over?.(P, field);
}
const CARDS = [
  [REVEAL, 640, 330, (P) => V.figure(P, { ...AT, t: REVEAL, expression: "reveal", gesture: 1, wind: 5, roll: -0.04 }), (P) => {
    // the collar's gaps would read as a second pair of eyes
    P.fill(poly([[560, 432], [720, 432], [712, 516], [640, 540], [568, 516]].map(([x, y]) => V.figurePoint(x, y, AT))), { col: "#0c0207", wob: 0 });
    for (const e of [V.EYE_L, V.EYE_R]) { const [x, y] = V.figurePoint(e[0], e[1], AT); const d = e === V.EYE_L ? 1 : -1; // slanted down to the nose
      P.fill([[x - 19 * d, y - 8, 1], [x + 17 * d, y + 1, 1], [x + 2 * d, y + 7]], { col: "#fff3cf", wob: 0 }); }
  }],
  [SLAM, 640, 560, (P) => {
    V.sleeve(P, [-200, 120], [40, 200], [229, 339], {}, [230, 180, 110]);
    V.pinch(P, { x: 360, y: 230, k: 1.5, held: null });
    piece(P, "king", 760, 590, 520, { tone: "gold", strings: null });
    P.fill(poly([[-300, 592], [1600, 592], [1600, 650], [-300, 650]]), { col: "#000000", wob: 0 });
  }, (P, field) => { // slivers part the fingers, and the floor cracks under the king
    V.pinch(P, { x: 360, y: 230, k: 1.5, sliver: field });
    for (const [dx, dy] of [[-240, 44], [-110, 64], [70, 58], [220, 40]]) P.line([[760, 590], [760 + dx * 0.35 + 14, 590 + dy * 0.45], [760 + dx * 0.6 - 10, 590 + dy * 0.55], [760 + dx, 590 + dy]].map(([u, v]) => [u, v, 1]), [13, 8, 4, 0], field, { wob: 0 });
  }],
  [LAST, 760, 560, (P) => {
    piece(P, "king", 300, 578, 660, { tilt: 1.74, strings: null });
    P.fill(poly([[-300, 592], [1600, 592], [1600, 650], [-300, 650]]), { col: "#000000", wob: 0 });
    for (const [x, y, dx, dy, w] of [[480, 570, -190, -150, 38], [560, 585, -40, -90, 24], [1010, 580, 90, -190, 34], [1120, 588, 210, -100, 30]]) P.fill(poly([[x - w, y + 6], [x + dx, y + dy], [x + w, y + 10]]), { col: "#000000", wob: 0 });
  }, (P, field) => { // the floor cracks where the king comes to rest
    for (const x of [490, 1040]) for (const [dx, dy] of [[-130, 46], [-30, 60], [110, 40]]) P.line([[x, 590], [x + dx * 0.35 + 14, 590 + dy * 0.45], [x + dx * 0.6 - 10, 590 + dy * 0.55], [x + dx, 590 + dy]].map(([a, b]) => [a, b, 1]), [12, 7, 4, 0], field, { wob: 0 });
  }],
];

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
  for (const [T, x, y, shape, over] of CARDS) {
    const k = frameOf(t, T);
    if (k < 0 || k > 2) continue;
    F.jolt = shake(t, HITS);
    F.cels((P) => card(P, k, x, y, shape, over));
    return F.end({ t, bloom: 0, vig: 0, grain: 0.02, fringe: 0.004, sat: 1, bars: 0.08 });
  }
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.jolt = shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
