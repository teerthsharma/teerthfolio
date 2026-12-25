// Vernier, the examiner: an exam hall at orange sunset. The pup becomes the one who measures, the class hangs as chess pieces on
// strings, a dial clicks into place, one king moves, the board falls in order, and every paper is stamped exact or refused.
import * as V from "../cast/vernier.js";
import { desks, paper, piece, ROOM, square, word } from "../cast/vernier-pieces.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, rgb } from "../painter.js";
import { at as project, march, space, stand } from "../space.js";
import * as H from "../cast/vernier-stage.js";
import { strike } from "../strike.js";

export const dur = 18;
export const fps = 24;
const PUP = [641, 618]; // where the pup rests in the plates: between its flippers
const INK = "#1a0a12";
const REVEAL = 2.5, CLICK = 9, SLAM = 10.5, LAST = 12.375;
const SLAMMED = 14.583;
const HELD = 9.5 + 2 / 24; // the eye stays two drawings past the old cut
const HITS = [[REVEAL, 30, 0.22], [5.42, 8], [CLICK, 9], [SLAM, 36, 0.24], [11.25, 6], [11.55, 8], [11.85, 10], [LAST, 40, 0.28], [13.05, 10], [13.33, 8], [13.5, 7], [13.8, 7], [14.08, 9], [14.29, 10], [14.46, 12], [SLAMMED, 34, 0.24], [16.55, 14]];
// the shock that follows each drawn impact: under the gold king, then at the jaws
const STRIKES = [
  { t: SLAM + 3 / 24, x: 813, y: 600, flat: 0, col: "#ffd9a0", ink: "#12031a" },
  { t: H.LAND + 2 / 24, x: 790, y: 295, flat: 0, col: "#ffd9a0", ink: "#12031a" },
];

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
// the figure standing at `at`, acting: keys are [time, lean, crouch, hips]
const acting = (P, t, at, keys, draw, o = {}) => P.with(act(t, { x: at.x, foot: at.y, top: at.y - at.h, keys, ...o }), draw);
// one drawing at the fastest point of a swing: a brass crescent from angle a0 to a1 about (x, y), thickest at its leading end
function sweep(P, x, y, r, w, a0, a1, col = "#f0bd55") {
  const at = (u, k) => { const a = mix(a0, a1, u), R = r + k * w * Math.sin(u * 2.2); return [x + R * Math.cos(a), y + R * Math.sin(a)]; };
  const U = [0, 0.2, 0.4, 0.6, 0.8, 1];
  P.fill([...U.map((u) => at(u, 0.5)), ...U.map((u) => at(1 - u, -0.5))], { col, ink: INK, inkW: 3, wob: 0 });
  P.line(U.map((u) => at(u, 0.2)), [0, w * 0.1, w * 0.18, w * 0.22, w * 0.2, 4], "#fff4cf", { wob: 0 });
  for (const k of [0.9, -0.95]) P.line(U.slice(0, 5).map((u) => at(u * 0.9, k)), [0, 6, 8, 6, 0], "#fff4cf", { wob: 0 });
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
        acting(P, t, AT, [[1.875, 0, 0, 0], [2.0, -0.06, 0.06, -0.02], [2.17, 0.06, -0.02, 0.02], [2.33, -0.04, 0.05, -0.02]], () => sole(P, AT, sy, () => V.figure(P, { ...AT, t: d, wear, expression: "shut", lift: 1, wind: t < 2.25 ? 3.4 : 2.4, pitch: 0.12 })), { snap: 4.5 });
        for (const [, T, cy] of WEAR) burst(P, t - T, AT.x, AT.y + (cy - V.FEET) * AT.h / (V.FEET - V.TOP), 14, 420, "#fff0c0", T * 40);
      }
    } else { // eyes snap open, the free hand flies out, the calliper clicks shut
      const a = Math.max(0, t - 2.625), sy = 1 + 0.07 * Math.exp(-a * 8) * Math.cos(a * 24);
      shadow(P, AT, 1.3, 0.22, 0.6);
      const k = frameOf(t, 2.625), over = k < 2 ? 0 : k < 4 ? 1 : 2; // the hand and cape fly past, come back, settle
      acting(P, t, AT, [[2.55, -0.05, 0.07, -0.02], [2.7, 0.1, -0.04, 0.03], [2.95, 0.02, 0.01, 0]], () => sole(P, AT, sy, () => V.figure(P, { ...AT, t: d, expression: t < 2.83 ? "reveal" : "power", gesture: [1.35, 0.8, 1][over], gap: mix(132, 84, inCubic(ramp(2.667, 2.79, t))), wind: [6.5, 0.4, mix(3, 1.6, ramp(2.8, 3.1, d))][over], roll: [-0.14, 0.04, -0.04][over], pitch: [-0.14, 0.02, -0.05][over] })), { snap: 4.5 });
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
    // held low, eyes shut; a small dip; up to the eye past it and back; then the free hand opens and the eyes come up
    const lift = d < 3.33 ? mix(0.22, 0.08, smooth(3.1, 3.3, d)) : d < 3.42 ? 0.55 : d < 3.5 ? 1.08 : 1, show = outBack(ramp(4.05, 4.35, d));
    P.with(low, () => acting(P, t, at, [[3.1, 0.03, 0.06, 0.02], [3.42, -0.055, -0.015, -0.02], [4.05, -0.02, 0.05, 0], [4.2, 0.06, -0.01, 0.02]], () => V.figure(P, { ...at, t: d, expression: d < 3.3 ? "shut" : d < 4.17 ? "calm" : "power", lift, gesture: show, yaw: mix(-0.36, -0.12, smooth(3.6, 4.3, d)) + (d < 3.42 ? 0.1 : 0), pitch: d < 3.42 ? 0.12 : -0.1, roll: d < 3.42 ? -0.06 : mix(0.05, 0.11, smooth(4.05, 4.25, d)), pose: "stand", wind: 2.2, look: [-3, 2], glow: 1.3, glint: Math.max(0, 1 - Math.abs(t - 4.3) * 4), blink: d >= 3.75 && d < 3.84 ? 1 : 0 }), { snap: 4 }));
    if (d >= 3.33 && d < 3.5) { const [gx, gy] = V.figurePoint(790, 540, at); sweep(P, gx, gy, 135, 44, 1.25, -0.8); }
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
    const tool = { x: mix(920, 726, outCubic(a * 2.4)) + 16 * Math.sin(Math.PI * ramp(5.0, 5.3, d)), y: mix(100, 272, outCubic(a * 2.4)) + 10 * snap, k: 2.35, rot: mix(-0.5, -0.1, outCubic(a * 2.4)) + 0.07 * Math.sin(Math.PI * ramp(5.0, 5.25, d)) - 0.04 * snap, gap: mix(mix(122, 154, smooth(4.95, 5.14, d)), 90, snap) };
    const [wx, wy] = V.calliperWrist(tool);
    V.sleeve(P, [wx + 640, wy + 250], [wx + 290, wy + 170], [wx - 8, wy + 6], {}, [300, 240, 150]);
    V.calliper(P, { ...tool, hand: true });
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
      if (i === 7) { shadow(P, at, 1.6, 0.14, 0.65); floorDial(P, at.x, at.y, 150, s * 2, 0.8); const d = twos(t), up = outBack(ramp(6.3, 6.75, d)), look = smooth(7.0, 7.25, d) - smooth(7.5, 7.75, d), raise = outBack(ramp(7.5, 7.85, d)); const gather = smooth(7.2, 7.42, d) * (d < 7.5 ? 1 : 0); acting(P, t, at, [[6.1, 0, 0.07, 0], [6.4, -0.04, -0.02, -0.02], [6.95, 0.03, 0.01, 0.02], [7.3, 0.11, 0.13, 0.045], [7.55, -0.12, -0.045, -0.045]], () => V.figure(P, { ...at, t: d, expression: d < 6.75 ? "calm" : "power", pose: "move", lift: up, hand: [mix(250, 300, raise) + 90 * gather, mix(640, 380, raise) + 90 * gather], yaw: -0.3 * look, roll: -0.08 * look - 0.07 * gather, pitch: 0.14 * gather - 0.08 * raise, look: [-8 * look, 0], wind: 2.4 + 3 * Math.max(0, 1 - Math.abs(d - 6.9) * 3), glow: 1.6 }), { snap: 3.5 }); }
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
  const still = Math.min(t, CLICK), a = still - 8, u = smooth(8.0, CLICK, still), tick = Math.floor(a * 8 + 1e-6) / 8;
  const squint = t >= CLICK ? 0 : [0, 0.14, 0.28, 0.4][Math.max(0, Math.min(3, Math.floor((still - 8.5) * 8) + 1))];
  const cam = { x: mix(V.EYE_R[0] + 42, V.EYE_R[0] + 30, u), y: V.EYE_R[1] - 9, zoom: mix(4.05, 5.0, inCubic(a) * 0.6 + u * 0.4) + (t >= CLICK ? 0.8 * outCubic((t - CLICK) * 14) : 0), roll: mix(-0.06, 0.02, u) };
  const k = frameOf(t, CLICK), shrink = frameOf(t, 9.25), pupil = t < CLICK ? 1 : shrink < 0 ? 1.3 : Math.max(0.4, 1.15 - 0.15 * shrink);
  if (k === 0 || k === 1) { // the click: the same eye, lids and all, on a card
    F.cels((P) => V.bust(P, { t, expression: "power", dial: 1, glow: 1.1 }), { x: V.EYE_R[0] - 30, y: V.EYE_R[1] - 14, zoom: k ? 4.7 : 4.3, roll: -0.04 });
    F.sky("SPEED", { t, a: "#fff0c8", aa: 0.95, b: [640, 360, 0.55, 0], blend: "over" });
    return { bloom: 0.8, bars: 0.13 };
  }
  F.cels((P) => {
    all(P, "#3a0a14");
    P.with(act(t, { x: 640, foot: 1000, top: 100, snap: 4, keys: [[8, 0, 0, 0], [8.45, 0.012, 0.018, 0], [9.0, -0.012, -0.012, 0]] }), () => {
      V.bust(P, { t: twos(still), expression: "power", pupil, blink: squint, dial: t >= CLICK ? 1 : 0.93 * outCubic(tick / 1.1) + (Math.floor(a * 8) % 2 ? 0.012 : 0), glow: t >= CLICK ? 1.5 : 0.5 + 0.5 * u, wind: 1.2, glint: t >= CLICK ? outCubic((t - CLICK) * 8) * (1 - 0.4 * ramp(9.2, 9.5, t)) : 0 });
      // fur, at the distance it can be seen from
      for (let i = 0; i < 34; i++) {
        const x = V.EYE_R[0] - 120 + 150 * hash(i + 300), y = V.EYE_R[1] + 36 + 76 * hash(i + 301);
        for (const k of [0, 5]) P.line([[x + k, y], [x + k - 2, y + 5], [x + k - 7, y + 9]], [0, 1.3, 0], "#b7a6bd", { a1: 0.55, wob: 0 });
      }
    });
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
    const rot = after ? 0.26 * off : drop >= 0 ? 0.1 : -0.2 * smooth(9.75, 10.3, d) + 0.05 * smooth(9.5, 9.7, d);
    const hx = x - 70 * off, hy = y - 80 * off, swing = [-108 * Math.cos(rot) - 212 * Math.sin(rot), 212 * Math.cos(rot) - 108 * Math.sin(rot)];
    V.sleeve(P, [hx - 640, hy + 560], [hx - 372, hy + 384], [hx + swing[0], hy + swing[1]], {}, [290, 210, 128]);
    if (off > 0) piece(P, "king", land[0], land[1], 232 * k, { tone: "gold", ink: 5 });
    P.with((X, Y) => [land[0] + (X - land[0]) * (sy > 1.2 ? 1.6 - 0.45 * sy : 1 + (1 - sy) * 0.6), base + (Y - base) * sy, 1], () => V.pinch(P, { x: hx, y: hy, k, rot, held: off > 0 ? null : "king", tone: "gold" }));
    V.glint(P, land[0] - 6, base - 222 * k, Math.max(0, 1 - Math.abs(t - 10.12) * 5), 130);
    dust(P, land[0], land[1] + 6, after - 0.11, 460);
  }, cam);
  return { bars: 0.08, bloom: 1.05, zoomBlur: after && frameOf(t, SLAM) === 3 ? 0.04 : 0 };
};

// the board falls, in real space: the camera starts on the floor under the gold king, is overtaken by the fall as it runs between the
// two armies, goes under the black knight and swings up to the examiner, who stops the colossal king between the jaws of his calliper
const RUSH_HITS = [[SLAM, 36, 0.24], [11.02, 34, 0.14], [11.62, 24, 0.14], [H.LAND, 56, 0.2]];
const PIECES = [-1, 1].flatMap((s) => Array.from({ length: H.NP }, (_, j) => { const z = H.rowZ(j, s); return { s, j, z, x: s * H.ROW_X, dir: H.fallDir(s, j), h: H.heightOf(j, s), down: H.reached(z + 11) }; }));
// a cel of dust: a scalloped heap, lit on top, inked round
function heap(P, x, y, r, seed) {
  const at = (g, k) => [x + r * k * Math.cos(g) * 1.35, y - r * k * Math.sin(g) * 0.9], pts = [[x - r * 1.35, y + r * 0.08, 1]];
  for (const [g, k] of [[2.55, 0.86], [1.7, 1.14], [0.8, 0.94]]) pts.push(at(g + 0.42, k * 0.82), at(g + 0.18, k * (1 + 0.14 * hash(seed + g))), at(g - 0.2, k), [...at(g - 0.45, k * 0.72), 1]);
  pts.push([x + r * 1.35, y + r * 0.08, 1], [x + r * 0.3, y + r * 0.2], [x - r * 0.6, y + r * 0.17]);
  P.fill(pts, { col: "#e8a47c", ink: INK, inkW: Math.max(1.5, Math.min(3.2, r * 0.05)), shade: "#86406e", shadeW: r * 0.34, light: [0.3, -1], wob: 0 });
  if (r > 16) P.line([at(2.4, 0.56), at(1.85, 0.86), at(1.3, 0.72)], [0, r * 0.09, 0], "#fff0cf", { wob: 0 });
}
// dust thrown out along the floor where something heavy lands: heaps that swell, then shrink away
function puff(P, v, c, age, size, seed, [near, far]) {
  if (age < 0 || age > 0.5) return;
  const out = outCubic(age * 3.2), k = (0.3 + 0.7 * out) * (1 - ramp(0.2, 0.5, age));
  for (const i of [0, 4, 1, 3, 2]) {
    const a = project(v, [c[0] + (i - 2) * size * (0.35 + 0.65 * out), size * 0.9 * age * hash(i + seed), c[2] + (hash(i + seed + 1) - 0.5) * size]);
    if (a.z < Math.max(7, near) || a.z >= far) continue;
    const r = Math.min(96, a.k * size * (0.75 - 0.14 * Math.abs(i - 2) + 0.25 * hash(i + seed + 2)) * k);
    if (r > 4) heap(P, a.x, a.y, r, seed + i);
  }
}
// floor slabs thrown up in a ring round a landing, tumbling, each with its thickness
function slabs(P, v, [cx, cz], age, reach, seed, big = 1) {
  if (age < 0 || age > 0.5) return;
  const out = outCubic(age * 3), up = Math.sin(Math.PI * Math.min(1, age * 2));
  for (let i = 0; i < 16; i++) {
    const g = ((i + 0.6 * hash(i + seed)) / 16) * 6.2832, r = reach * (0.7 + 0.6 * hash(i + seed + 1)) * (0.7 + 0.5 * out), half = (0.3 + 0.35 * hash(i + seed + 2)) * big;
    const x = cx + r * Math.cos(g), z = cz + r * Math.sin(g), y = up * (0.35 + 1.5 * hash(i + seed + 3)) * big * big, tip = (hash(i + seed + 4) - 0.5) * 5 * age;
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => project(v, [x + a * half * Math.cos(tip), y + a * half * Math.sin(tip), z + b * half]));
    if (q.some((p) => p.z < 3)) continue;
    const deep = q[0].k * 0.24 * (1 - ramp(0.35, 0.5, age)), top = q.map((p) => [p.x, p.y, 1]);
    P.fill([top[0], top[1], [q[1].x, q[1].y + deep, 1], [q[0].x, q[0].y + deep, 1]], { col: "#1c0718", ink: INK, inkW: 2.4, wob: 0 });
    P.fill(top, { col: i % 2 ? "#f09a3a" : "#5a1c4a", ink: INK, inkW: 2.4, rim: "#ffe0a0", rimW: 4, rimDir: [-0.3, -0.95], wob: 0 });
  }
}
// dust rolling away both ways across the sheet from under a landing
function roll(P, x, y, age, size, seed) {
  if (age < 0 || age > 0.5) return;
  const out = outCubic(age * 2.6), k = (0.55 + 0.45 * out) * (1 - ramp(0.25, 0.5, age));
  for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) heap(P, x + s * size * (1.6 + i * 1.5 + 3.4 * out), y - size * 0.3 * i * out, size * (1 - 0.2 * i) * k, seed + i + s);
}
// the blow of one piece on the next: a jagged two-tone star, gone in three drawings
function hitStar(P, x, y, r, seed) {
  const star = (k) => Array.from({ length: 16 }, (_, i) => { const g = (i / 16) * 6.2832 + hash(seed), q = r * k * (i % 2 ? 0.34 : 0.7 + 0.5 * hash(seed + i)); return [x + q * Math.cos(g), y + q * Math.sin(g), 1]; });
  P.fill(star(1), { col: "#ffb640", ink: INK, inkW: 3, wob: 0 });
  P.fill(star(0.58), { col: "#fff6dc", wob: 0 });
}
// the puppet strings: taut from the dark overhead to every standing piece; when the fall reaches it they part and the ends whip up
function strings(P, v, t, W) {
  for (const q of PIECES) {
    const age = W > q.z ? t - H.reached(q.z) : -1;
    if (age > 0.2) continue;
    for (const side of [-1, 1]) {
      const u = age < 0 ? 0 : outCubic(age * 5);
      const a = project(v, [q.x + side * 0.6, mix(q.h * 0.88, 32, u), q.z]), b = project(v, [q.x + side * 1.6, 32, q.z]);
      if (a.z < 5 || b.z < 5 || a.z > 60) continue;
      const w = Math.max(0.8, Math.min(2.8, a.k * 0.028)), sway = Math.sin(t * 3 + q.j * 2 + side) * a.k * 0.08 + (age < 0 ? 0 : side * Math.sin(age * 50) * a.k * 0.6 * (1 - u));
      P.line([[b.x, b.y], [mix(b.x, a.x, 0.55) + sway, mix(b.y, a.y, 0.55)], [a.x, a.y]], [w * 0.3, w, w * 1.2], "#ffd9a0", { a1: 0.75, wob: 0 });
    }
  }
}
// dust motes, each drawn from where it was to where it is: the lens's own speed
function motes3(P, v, was) {
  for (let i = 0; i < 70; i++) {
    const p = [(hash(i + 500) - 0.5) * 15, 0.3 + 8 * hash(i + 501), -10 + 60 * hash(i + 502)];
    const a = project(v, p), b = project(was, p);
    if (a.z < 3 || a.z > 28 || b.z < 1) continue;
    const w = Math.max(0.9, Math.min(3.6, a.k * 0.03)), len = Math.hypot(a.x - b.x, a.y - b.y), k = Math.min(1, 120 / Math.max(1, len));
    P.line([[mix(a.x, b.x, k) - 0.5, mix(a.y, b.y, k)], [a.x + 0.5, a.y]], [0, w], i % 4 ? "#ffd9a0" : "#fff4dc", { a1: 0.8, wob: 0 });
  }
}
// wedges of dust driven along the floor from under him
function blow(P, x, y, age, reach) {
  if (age <= 0 || age > 0.5) return;
  const out = outCubic(age * 3.6), a1 = 1 - ramp(0.25, 0.5, age);
  [[-1, 0.02, 1], [-0.8, 0.26, 0.7], [0.8, 0.24, 0.75], [1, 0, 0.95]].forEach(([dx, dy, len], i) => {
    const near = reach * (0.3 + 0.3 * out), far = near + reach * 0.7 * len * (0.3 + 0.7 * out), w = reach * 0.07 * len * (1 - 0.6 * age);
    const at = (u, up) => [x + dx * mix(near, far, u), y + dy * mix(near, far, u) * 0.3 - w * up, 1];
    P.fill([at(0, 0), at(0.4, 0.9), at(0.55, 0.6), at(0.74, 1.5), at(0.86, 0.9), at(1.04, 1.1), at(0.94, 0.3), at(1.1, -0.1), at(0.72, -0.4)], { col: i % 2 ? "#e99a66" : "#ffc489", ink: INK, inkW: 2.6, shade: "#8d3f62", shadeW: w * 0.7, light: [0, -1], a1, wob: 0 });
  });
}
// an impact frame's figure: every shape one of two inks, by how light it was
function duotone(P, from, [light, dark]) {
  const lum = (c) => { const [r, g, b] = rgb(c ?? "#000000"); return 0.3 * r + 0.59 * g + 0.11 * b; };
  P.queue.splice(from, Infinity, ...P.queue.slice(from).filter((q) => !q.add && !(q.soft > 2) && (q.a1 ?? 1) > 0.6).map((q) => ({ ...q, col: q.line || lum(q.col) < 0.45 ? dark : light, col2: undefined, ink: dark, shade: undefined, rim: undefined, tex: 0, a1: 1 })));
}
// eyes shut as he lowers the calliper; he raises it without looking; open once the great king has stopped on it
const SHUT = 11.79, RAISE = 11.9, OPEN = 12.5;
const AT_END = { x: 640, y: 700, h: 620 }, TIP = [142 * Math.cos(0.59) - 214 * Math.sin(0.59), 142 * Math.sin(0.59) + 214 * Math.cos(0.59)]; // wrist from the jaws
const acted = (t) => act(t, { x: 640, foot: 700, top: 80, snap: 4, keys: [[10.625, 0, 0, 0], [11.04, -0.03, 0.03, -0.01], [11.62, -0.07, 0.05, -0.02], [11.88, 0.02, 0.07, 0], [12.08, 0.015, -0.02, 0], [12.42, -0.02, 0.055, -0.01], [12.58, -0.03, 0, 0]] });
// where the great king meets him, in the figure's own coordinates: the jaws must be there on every drawing
function reachFor(t, v, s) {
  const c = project(v, H.CONTACT), roll = -(s.roll ?? 0), dx = c.x - project(v, H.SEAL).x, dy = c.y - project(v, H.SEAL).y;
  let x = 640 + (dx * Math.cos(roll) - dy * Math.sin(roll)) / s.zoom, y = 700 + (dx * Math.sin(roll) + dy * Math.cos(roll)) / s.zoom;
  const f = acted(t), [x0, y0] = f(x, y), x1 = 2 * x - x0, y1 = 2 * y - y0; // undo the acting, to first order
  const k = AT_END.h / (V.FEET - V.TOP);
  return [640 + (x1 - AT_END.x) / k + TIP[0], V.FEET + (y1 - AT_END.y) / k + TIP[1]];
}
function examiner(P, t, wrist) {
  const d = twos(t, 24), shut = d >= SHUT && d < OPEN - 1e-6, blow = d >= H.LAND ? Math.exp(-(d - H.LAND) * 4) : 0;
  const lift = d < 10.75 ? 0.2 : d < 11.3 ? outBack(ramp(10.75, 10.96, d)) : mix(1, 0.12, smooth(11.45, 11.95, d));
  const u = outBack(ramp(RAISE, 12.17, d));
  const ready = 34 * smooth(12.22, 12.3, d) * (1 - ramp(H.LAND - 0.05, H.LAND, d)), coming = smooth(11.9, 12.35, d);
  const tool = d >= RAISE ? { wrist: [mix(930, wrist[0], u) - ready * 0.4, mix(720, wrist[1], u) + ready], elbow: [mix(960, (838 + wrist[0]) / 2 + 150, u), mix(690, (506 + wrist[1]) / 2 + 90, u)], rot: mix(0.1, 0.59, u) } : null;
  P.with(acted(t), () => V.figure(P, {
    ...AT_END, t: twos(t), expression: shut ? "shut" : d < 10.9 ? "calm" : "power", lift, tool, gesture: d < 11.3 ? 0 : d < OPEN ? 0.45 * smooth(11.4, 11.7, d) : mix(0.45, 1, outBack(ramp(OPEN, OPEN + 0.14, d))),
    wind: 1.6 + 2.6 * smooth(11.0, 11.6, d) + 4 * coming + 3 * blow, pitch: shut ? 0.03 + 0.13 * coming - 0.1 * (d >= H.LAND ? 1 : 0) : d >= OPEN ? -0.07 : 0.02, roll: shut ? -0.04 - 0.07 * coming : d >= OPEN ? 0.08 : 0, yaw: d >= OPEN ? -0.1 : d > 11.3 && d < SHUT ? 0.22 : 0, glow: d >= OPEN ? 2 : 1.3,
    glint: Math.max(0, 1 - Math.abs(t - 10.94) * 6, 1 - Math.abs(t - OPEN - 0.06) * 5),
  }), { snap: 4 });
}
// the measure taken: a dial struck in the air where the king stopped
function stopDial(P, x, y, t) {
  const a = t - H.LAND;
  if (a < 0) return;
  const R = 30 + 56 * outBack(Math.min(1, a * 5)), o = { add: 0.6, wob: 0 }, gold = [2.2, 1.5, 0.55];
  for (let i = 0; i < 9; i++) { const g = -3.1416 * (i / 8) * 1.3 + 0.45, r0 = R * 1.18, r1 = R * (1.5 + 0.7 * hash(i)) + 150 * outCubic(a * 4); P.line([[x + r0 * Math.cos(g), y + r0 * Math.sin(g)], [x + r1 * Math.cos(g), y + r1 * Math.sin(g)]], [8 * (1 - ramp(0.1, 0.45, a)), 0], "#fff4cf", { wob: 0 }); }
  for (const k of [1, 0.66]) P.line([...ring(x, y, R * k, R * k, 40), [x + R * k, y]], [3.4, 3.4], gold, o);
  for (let i = 0; i < 36; i++) { const g = (i / 36) * 6.2832 + t * 1.4, k = i % 6 ? 0.88 : 0.76; P.line([[x + R * k * Math.cos(g), y + R * k * Math.sin(g)], [x + R * Math.cos(g), y + R * Math.sin(g)]], [3, 3], gold, o); }
}
const rush = (F, t) => {
  F.jolt = shake(t, RUSH_HITS);
  const k = frameOf(t, H.LAND), struck = k === 0 || k === 1, T = struck ? H.LAND : t, punch = t >= H.LAND ? 1 - 0.13 * Math.exp(-(T - H.LAND) * 3) : 1;
  const lens = (q) => ({ ...q, fov: q.fov * punch }), v = lens(struck ? H.CARD_VIEW : H.view(T)), was = lens(H.view(T - 1 / 32));
  const s = stand(F, v, H.SEAL, { ax: 640, foot: 700, px: 620, m: mix(11.8, H.SEAL_M, smooth(11.25, 11.95, T)) }), feet = project(v, H.SEAL), jaws = project(v, H.CONTACT), wrist = reachFor(T, v, s);
  const W = H.wave(T), after = T - H.LAND, first = T - 11.02, great = H.greatTilt(T);
  const light = after >= 0 ? [...H.CONTACT, 1.5 * Math.exp(-after * 5)] : first >= 0 && first < 0.2 ? [-5.5, 4, 5, 1.3 * (1 - first * 4)] : [0, 4.5, W - 2, W > 5 && W < 44 ? 0.6 : 0];
  const set = { t, a: [W, H.goldTilt(T), great, H.knightTilt(T)], b: [struck ? k + 1 : 0, after > 0.03 ? 4 + after * 80 : 0, jaws.x, jaws.y], c: light, d: H.GREAT, ink: 2.9 };
  march(F, "VN_HALL", v, set);
  const whole = feet.z > 3, far = [whole ? feet.z : 0, 1e9];
  if (!struck) F.cels((P) => {
    strings(P, v, t, W);
    // the great king's own strings, three ropes of light, and they part as it goes
    for (const side of [-1, 0, 1]) {
      const u = outCubic(ramp(11.66, 11.95, t)), a = project(v, H.greatAt(mix(H.GREAT_H * 0.96, 70, u), great)), b = project(v, [H.GREAT[0] + side * 4, 70, H.GREAT[1]]);
      if (u < 1 && a.z > 5 && b.z > 5) P.line([[b.x, b.y], [mix(b.x, a.x, 0.5) + side * Math.sin(u * 20) * 40 * u, mix(b.y, a.y, 0.5)], [a.x, a.y]], [1, 2.6, 3.4], "#ffe9b8", { a1: 0.85, wob: 0 });
    }
    for (const q of PIECES) puff(P, v, [q.x + q.dir[0] * q.h * 0.8, 0, q.z + q.dir[1] * q.h * 0.8], t - q.down, 0.9, q.j * 11 + 40 * q.s, far);
    if (!whole) return;
    // the force leaves him along the floor
    blow(P, feet.x, feet.y - 12, after - 0.02, 620);
    slabs(P, v, [H.SEAL[0], H.SEAL[2] - 1], after - 0.04, 6, 820, 1.45); // behind him: none may cross his face
    roll(P, feet.x, 646, after - 0.04, 54, 90);
    if (after > 0.05) for (let i = 0; i < 20; i++) { const a = after - 0.05, g = -3.1416 * hash(i + 700), r = (260 + 640 * hash(i + 701)) * outCubic(a * 1.8); leaf(P, jaws.x + Math.cos(g) * r * 1.3, jaws.y + 120 + Math.sin(g) * r * 0.8 + 260 * a * a, 12 + 24 * hash(i + 702), g + a * 5, a * 9 + i); }
    // a low light round him, his shadow, and the dark under his soles
    P.fill(ring(feet.x, feet.y - feet.k * 3.6, feet.k * 3.4, feet.k * 4.6, 24), { col: [1.5, 0.78, 0.24], add: 1, soft: feet.k * 2.2, a1: 0.3, wob: 0 });
    P.fill([[feet.x - 1.6 * feet.k, feet.y], [feet.x + 1.2 * feet.k, feet.y - 0.2 * feet.k], [feet.x + 4.6 * feet.k, feet.y + 0.45 * feet.k], [feet.x + 3.2 * feet.k, feet.y + 0.8 * feet.k], [feet.x - 1.2 * feet.k, feet.y + 0.4 * feet.k]], { col: "#12031a", a1: 0.7, soft: Math.max(2, feet.k * 0.16), wob: 0 });
    P.fill(ring(feet.x, feet.y, feet.k * 2.6, feet.k * 0.5, 20), { col: "#0c0216", a1: 0.8, soft: 4, wob: 0 });
  });
  if (whole) {
    if (struck) {
      F.cels((P) => { const rim = P.queue.length; examiner(P, t, wrist); duotone(P, rim, k ? ["#5a0f1a", "#5a0f1a"] : ["#fbefd2", "#fbefd2"]); for (const q of P.queue.slice(rim)) if (!q.line) q.inkW = 9 / s.zoom; const from = P.queue.length; examiner(P, t, wrist); duotone(P, from, k ? ["#0c0207", "#fbefd2"] : ["#fbefd2", "#0c0207"]); for (const d of [-1, 1]) { const e = d < 0 ? V.EYE_L : V.EYE_R, [x, y] = V.figurePoint(e[0], e[1], AT_END); P.fill([[x - 17 * d, y - 7, 1], [x + 15 * d, y + 1, 1], [x + 2 * d, y + 6]], { col: k ? "#fff3cf" : "#c8102e", wob: 0 }); } }, s);
    } else {
      // far off, a heavy dark contour holds him out of the hall
      if (s.zoom < 0.75) F.cels((P) => { const from = P.queue.length; examiner(P, t, wrist); blacken(P, from); for (const d of P.queue.slice(from)) if (!d.line) d.inkW = 7 / s.zoom; }, s);
      F.cels((P) => examiner(P, t, wrist), s);
    }
    march(F, "VN_HALL", v, { ...set, far: feet.z - 1.6 });
  }
  if (!struck) F.cels((P) => {
    const near = [0, whole ? feet.z : 1e9];
    // the gold king has just been set down: its ring runs out along the floor
    const set_ = t - SLAM, R = 2.6 + 9 * outCubic(set_ * 1.8);
    if (set_ < 0.4) for (const [dr, w] of [[0, 0.085], [-0.8, 0.035]]) {
      const pts = Array.from({ length: 49 }, (_, i) => project(v, [-4.4 + Math.cos(i / 48 * 6.2832) * (R + dr), 0.05, Math.sin(i / 48 * 6.2832) * (R + dr)]));
      for (let i = 0; i < 48; i++) if (pts[i].z > 3 && pts[i + 1].z > 3) P.line([[pts[i].x, pts[i].y], [pts[i + 1].x, pts[i + 1].y]], [Math.min(14, pts[i].k * w), Math.min(14, pts[i + 1].k * w)], "#ffc45a", { a1: 1 - ramp(0.18, 0.4, set_), wob: 0 });
    }
    const g1 = project(v, [-6.3, 6.2, 4.4]);
    if (first >= 0 && first < 0.16 && g1.z > 3) hitStar(P, g1.x, g1.y, 110 * (1 - first * 3.5), 3);
    puff(P, v, [1.5, 0, 25], t - 11.62, 1.3, 71, near); // the knight comes down
    motes3(P, v, was);
    slabs(P, v, [-4.4, 0], set_, 3.6, 800, 1.2);
    const gold = project(v, [-4.4, 0, 0]);
    if (gold.z > 3) roll(P, gold.x, Math.min(640, gold.y), set_, 46, 83);
    const crown = project(v, H.CONTACT);
    stopDial(P, crown.x, crown.y, t);
    V.glint(P, crown.x, crown.y, 1 - Math.abs(t - H.LAND - 0.1) * 7, 120);
    const top = project(v, [-4.4, 8.4, 0]);
    if (t < 10.9) V.glint(P, top.x, top.y, 1 - Math.abs(t - 10.69) * 8, 110);
  });
  return { bars: 0.08, bloom: struck ? 0 : 0.6, vig: struck ? 0 : 0.42, sat: struck ? 1 : 1.12, knee: 0.95, zoomBlur: k === 2 ? 0.03 : 0, zoomAt: [jaws.x / 1280, 1 - jaws.y / 720], flash: k === 2 ? 0.22 : 0, flashC: [1, 0.92, 0.74] };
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
// the strike: drawn back across the body, one brass crescent, and the arm out along the wall; the stamps run from where it lands
const STRIKE = 155 / 12, PULL = 13.5, FLY = 14, CATCH = 14.25, FACE = 14.75;
const sheetOf = (P, x, y, w, rot, side, gap) => { // the refused sheet, or one half of it (side -1, 1), torn down a jagged line
  const h = w * 1.3, c = Math.cos(rot), s = Math.sin(rot);
  P.with((X, Y) => [x + side * gap + (X - x) * c - (Y - y) * s, y + (X - x) * s + (Y - y) * c, 1], () => {
    const tear = Array.from({ length: 11 }, (_, i) => [x + (i && i < 10 ? (i % 2 ? 1 : -1) * w * (0.03 + 0.03 * hash(i + 5)) : 0), y - h / 2 + (i / 10) * h, 1]);
    const q = side ? [...tear, [x + side * w / 2, y + h / 2, 1], [x + side * w / 2, y - h / 2, 1]] : poly([[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]]);
    P.fill(q, { col: "#fbf0d8", col2: "#e7c393", grad: [x - w / 2, y - h / 2, x + w / 2, y + h / 2], ink: INK, inkW: 5, tex: 0.25, wob: 0 });
    for (let i = 0; i < 9; i++) { const yy = y - h * 0.1 + i * h * 0.062; P.line([[x - w * 0.4, yy], [x + w * (0.05 + 0.33 * hash(i + 2)), yy]], [w * 0.012, w * 0.012], "#8a6a70", { clip: q, wob: 0 }); }
    word(P, "50", x + w * 0.04, y - h * 0.43, w * 0.24, w * 0.035, "#d6182a", { clip: q });
    const stamp = poly([[x - w * 0.49, y + h * 0.1], [x + w * 0.49, y - h * 0.02], [x + w * 0.49, y + h * 0.2], [x - w * 0.49, y + h * 0.32]]);
    P.line([...stamp, stamp[0]], [w * 0.028, w * 0.028], "#8d0f1e", { clip: q, wob: 0 });
    P.with((X, Y) => [X, Y - (X - x) * 0.166, 1], () => word(P, "REFUSED", x - w * 0.405, y + h * 0.15, w * 0.161, w * 0.03, "#8d0f1e", { clip: q }));
    if (side) P.line(tear, [5, 5], "#fffaf0", { wob: 0 });
  });
};
const verdicts = (F, t) => {
  const d = twos(t), u = smooth(PULL, 14.2, t), zoom = 1.5 * (0.68 / 1.5) ** u;
  const view = standing({ zoom, mx: C0 * PW + 46, my: mix(R0 * PH + 104, WH + 30 - 240 / 0.68, u), yaw: mix(0.0003, 0.00026, u) });
  const tearing = t >= CATCH - 1e-6, rake = { x: 640, y: 360, zoom: 1.09, roll: mix(-0.085, 0, u) };
  F.sky("ROOM", { t, x: 640, y: 372, zoom: 1.04 });
  F.cels((P) => {
    floorUnder(P, view);
    wall(P, view, t, true);
    all(P, "#2a0716", { a1: tearing ? 0.66 : 0.34 }); // the wall sits back, two values under him
    sunbars(P, 0.14);
  }, tearing ? { ...rake, zoom: 1.3 } : rake);
  if (!tearing) F.cels((P) => {
    const at = { x: mix(322, 290, u), y: mix(788, 704, u), h: mix(700, 480, u) };
    const BACK = { wrist: [505, 625], elbow: [730, 745], rot: -0.6 }, OUT = { wrist: [1075, 640], elbow: [950, 640], rot: 1.05 }, HIGH = { wrist: [1062, 560], elbow: [970, 660], rot: 1.3 }, DOWN = { wrist: [930, 760], elbow: [950, 640], rot: 0.25 };
    const tool = d < STRIKE ? BACK : d < 13.33 ? OUT : d < 13.75 ? HIGH : DOWN;
    const up = smooth(14.0, 14.2, d), swung = d >= STRIKE && d < 13.75;
    shadow(P, at, 1.3, -0.14, 0.6);
    P.fill(ring(at.x, at.y + 4, at.h * 0.32, at.h * 0.035), { col: "#14030c", a1: 0.8, soft: 5 });
    acting(P, t, at, [[12.7, -0.03, 0.02, 0], [12.75, -0.12, 0.09, -0.05], [13.0, 0.13, 0.03, 0.05], [13.4, 0.07, -0.015, 0.02], [13.8, -0.01, 0.015, 0], [14.05, -0.05, 0.02, -0.02]], () => V.figure(P, {
      ...at, t: d, expression: "power", mouth: d >= STRIKE && d < 13.25 ? "open" : null, lift: 0, tool,
      free: swung ? { wrist: [150, 620], elbow: [300, 640], hand: "open" } : null,
      yaw: swung ? 0.34 : mix(0.02, 0.3, up), pitch: d < STRIKE ? 0.1 : -0.04, roll: d < STRIKE ? -0.1 : swung ? 0.08 : -0.03 * up, look: [d < STRIKE ? 8 : 5, d < STRIKE ? 1 : -2], blink: d < STRIKE ? 0.3 : 0, glow: 1.5, wind: d < STRIKE ? 1.2 : 1.8 + 3.6 * Math.exp(-(d - STRIKE) * 2.6),
    }), { snap: 4.5, wind: 1.6 });
    if (d >= STRIKE - 1e-6 && d < STRIKE + 0.08) {
      const [wx, wy] = V.figurePoint(...OUT.wrist, at), U = [0, 0.2, 0.4, 0.6, 0.8, 1];
      P.line(U.map((v) => [wx + 172 * Math.cos(mix(-2.85, -1.65, v)), wy + 172 * Math.sin(mix(-2.85, -1.65, v))]), [0, 3, 6, 10, 13, 1], "#fff0c0", { wob: 0 });
    }
    const hitAge = t - 13.0;
    if (hitAge >= 0 && hitAge < 0.2) { V.glint(P, 650, 300, 1 - hitAge * 4, 190); }
    burst(P, hitAge, 650, 300, 30, 900, "#fff0c0", 41);
    // the air of the swing lifts the loose papers off the wall and past us
    for (let i = 0; i < 26; i++) {
      const a = t - 13.0 - 0.14 * hash(i + 200);
      if (a <= 0 || a > 1.2) continue;
      const g = -0.5 + 2.4 * hash(i + 201) - (i % 3 ? 0 : 2.4), v = 420 + 720 * hash(i + 202), out = 1 - Math.exp(-a * 2.6);
      const lx = 650 + Math.cos(g) * v * out, ly = 300 + Math.sin(g) * v * out * 0.6 + 200 * a * a;
      if (Math.hypot(lx - at.x - 30, ly - at.y + at.h * 0.72) > at.h * 0.3) leaf(P, lx, ly, 14 + 80 * a * (0.4 + hash(i + 203)), g + a * 5, a * 9 + i);
    }
    const f = ramp(FLY, CATCH, t); // one comes back off the wall, turning, straight at us
    if (f > 0) sheetOf(P, mix(1000, 640, f), mix(150, 370, f) - 90 * Math.sin(Math.PI * f), mix(80, 500, inCubic(f) * 0.5 + f * 0.5), mix(-1.5, -0.05, outCubic(f)), 0, 0);
  });
  F.cels((P) => { for (let i = 0; i < 9; i++) leaf(P, 440 + (880 * hash(i + 70) + 90 * t) % 880, (800 * hash(i + 71) + 140 * t * (0.5 + hash(i))) % 820 - 50, 12 + 26 * hash(i + 72), i + t * 2, t * 4 + i); });
  if (tearing && t < FACE - 1e-6) F.cels((P) => { // caught in both hands, above the verdict, and torn down the middle
    const rip = t < SLAMMED ? 0 : [0.16, 0.62, 1][Math.max(0, Math.min(2, frameOf(t, SLAMMED)))];
    const w = 500, gap = 265 * rip, tilt = 0.2 * rip, y = 370 + 40 * rip;
    for (const side of rip ? [-1, 1] : [0]) sheetOf(P, 640, y, w, -0.05 + side * tilt, side, gap);
    for (const side of [-1, 1]) {
      const sx = 640 + side * (gap + w * 0.46), sy = y - 140 + side * 14;
      V.sleeve(P, [640 + side * 800, 900], [sx + side * 240, sy + 320], [sx + side * 70, sy + 96], {}, [250, 200, 130]);
      V.mitt(P, sx, sy, 2.1, -side);
    }
    if (!rip) P.line([[640, y - 325], [655, y - 240], [632, y - 190]], [9, 6, 0], INK, { wob: 0 });
    const a = t - SLAMMED;
    burst(P, a, 640, y - 180, 34, 760, "#fff0c0", 91);
    for (let i = 0; a > 0 && i < 22; i++) { // shreds off the tear, falling along it
      const x = 640 + (hash(i + 410) - 0.5) * (40 + 500 * a), yy = y - 300 + 600 * hash(i + 412) + 900 * a * a, r = 9 + 20 * hash(i + 413);
      P.fill(poly([[x - r, yy], [x + r * 0.3, yy - r * 0.8], [x + r, yy + r * 0.5]]), { col: i % 4 ? "#fbefd4" : "#c8102e", ink: INK, inkW: 2, wob: 0 });
    }
  });
  else if (tearing) F.cels((P) => { // he looks out, the halves still falling past him
    const at = { x: 640, y: 930, h: 880 }, a = t - FACE;
    for (const side of [-1, 1]) sheetOf(P, 640, 430 + 500 * a, 440, side * (0.3 + a), side, 420 + 500 * a);
    acting(P, t, at, [[FACE, 0, 0.05, 0], [14.85, 0, -0.02, 0]], () => V.figure(P, { ...at, t: d, expression: "power", gesture: 1, pitch: 0.08, roll: -0.05, wind: 3, glow: 1.8, glint: Math.max(0, 1 - Math.abs(t - 14.83) * 6) }), { snap: 5 });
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
    const half = turned && d < 15.5 - 1e-6, round = turned && !half, mid = d < 15.66; // head leads, then three-quarter, then front
    const look = { expression: "power", t: d, yaw: mid ? 0.62 : mix(0.34, 0.2, s), pitch: 0.04, roll: 0.07, look: [7, 0], blink: d > 15.8 && d < 15.9 ? 1 : 0 };
    const turn = round && mid ? 0.82 : 1;
    const lag = turned ? 3 * Math.exp(-(d - 15.4) * 5) : 0; // the cape and tails arrive after the head
    acting(P, t, at, [[14.95, -0.025, 0.035, -0.01], [15.1, 0.02, 0, 0.012], [15.42, -0.055, 0.035, -0.025], [15.75, 0.015, 0.01, 0.005]], () => P.with((X, Y) => [at.x + (X - at.x) * turn, Y, 1], () => V.figure(P, { ...at, ...(round ? { ...look, lift: 0 } : { back: true, u: half ? 0.5 : 1, headTurned: half ? look : null }), t: d, wind: 1.6 + lag })), { breath: 2, snap: 3 });
    if (round) { const e = V.eyePoint(look, 1), [gx, gy] = V.figurePoint(e[0] - 30, e[1] - 24, at); V.glint(P, gx, gy, Math.max(0, 1 - Math.abs(t - 15.95) * 6), 70); }
    for (let i = 0; i < 14; i++) leaf(P, (i % 2 ? 40 : 940) + 300 * hash(i + 90) + 26 * Math.sin(t * 2 + i), -80 + 500 * hash(i + 91) + (t - 14.95) * (130 + 190 * hash(i + 92)), 22 + 34 * hash(i + 93) ** 2, i + Math.sin(t + i), t * (2 + hash(i)) + i);
  }, cam);
  return { bars: 0.07 };
};

// daylight: the examiner's things peel off one at a time while he folds down into the pup
const BREAK = 16.667; // coat, cape and hair burst into shards on one frame
const back = (F, t) => {
  const a = t - 16.1, out = smooth(0.35, 1.05, a), x = mix(PUP[0], 640, out), y = mix(PUP[1] - 90, 360, out), zoom = mix(1.75, 1, out);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, x, y, zoom });
  const d = twos(t, 24), s = smooth(16.6, 16.86, d), done = frameOf(t, BREAK);
  if (t < 17.04) F.cels((P) => {
    const at = { x: PUP[0], y: PUP[1] + 4, h: mix(290, 165, s) };
    floorDial(P, PUP[0], PUP[1], 210 * (1 - ramp(0.3, 0.9, a)), t, 1 - ramp(0.6, 0.9, a));
    // the light stays behind him, on the rim only
    P.fill(ring(at.x, at.y - at.h * 0.46, at.h * 0.44, at.h * 0.6), { col: [1.9, 1.45, 0.7], a1: 0.55 * smooth(0.3, 0.5, a) * (1 - ramp(0.8, 0.95, a)), add: 0.5, soft: 26, wob: 0 });
    if (done < 0) {
      const u = ramp(16.417, 16.667, d), wear = { coat: 1, cape: 1, hair: 1, calliper: d < 16.417 ? 1 : [420 * outCubic(u), -520 * outCubic(u), 2.2 * u, 1.1 - 0.5 * u] };
      shadow(P, at, 1.1, 0.2, 0.3);
      acting(P, t, at, [[16.1, 0, 0, 0], [16.25, -0.06, 0.02, -0.02], [16.45, 0.06, 0.07, 0.02], [16.65, -0.02, 0.04, 0]], () => V.figure(P, { ...at, t: twos(t), wear, expression: t < 16.45 ? "calm" : "shut", lift: 1 - 0.75 * smooth(16.2, 16.42, d), pitch: 0.12 * smooth(16.3, 16.45, d), wind: 1.6 + 2 * s }), { snap: 4 });
    } else sole(P, at, [0.78, 1.16, 0.95][done] ?? 1, () => V.pup(P, PUP[0] + 7, PUP[1] - 10, 0.93)); // the size the island's pup is drawn at
    const torn = t - BREAK;
    if (torn >= 0 && torn < 0.3) for (let i = 0; i < 40; i++) {
      const g = (i / 40) * 6.2832 + hash(i), r = 110 + outCubic(torn * 3) * (60 + 210 * hash(i + 2)), w = (26 - 60 * torn) * (0.5 + hash(i + 3));
      const x = at.x + r * Math.cos(g), y = PUP[1] - 90 + r * 0.7 * Math.sin(g);
      if (w > 2) P.fill([[x - w, y, 1], [x + w * 0.2, y - w * 0.8, 1], [x + w, y + w * 0.5, 1]], { col: ["#6d1522", "#f1e4c6", "#140f18"][i % 3], ink: INK, inkW: 2, wob: 0 });
    }
    burst(P, t - 16.417, at.x + 40, at.y - at.h * 0.7, 9, 200, "#fff0c0", 31);
    for (let i = 0; i < 26; i++) { const h = hash(i + 5), an = hash(i + 6) * 6.283, v = 150 + outCubic(a * 0.9) * (90 + 460 * h); leaf(P, PUP[0] + v * Math.cos(an), PUP[1] - 120 + v * 0.55 * Math.sin(an) + 260 * a * a, (10 + 24 * h) * (1 - ramp(0.45, 1.0, a)), an + a * 4, a * 9 + i, { a1: smooth(0.22, 0.42, a) * (1 - ramp(0.6, 1.0, a)) }); }
  }, { x, y, zoom });
  // one poof covers the change from the drawn pup to the island's own
  else F.cels((P) => { burst(P, t - 17.04, PUP[0], PUP[1] - 40, 16, 150, "#fff0c0", 77); V.glint(P, PUP[0] + 30, PUP[1] - 80, 1 - (t - 17.04) * 8, 60); }, { x, y, zoom });
  const k = 1 - out, f = frameOf(t, 16.1), g = frameOf(t, BREAK);
  return { flash: f === 0 || g === 0 ? 0.9 : f === 1 || g === 1 ? 0.45 : 0, flashC: [1, 0.9, 0.72], bloom: 0.9 * k, vig: 0.4 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k) };
};

const SHOTS = [[0, island], [1.55, change], [3.1, stature], [4.7, measure], [6.1, wide], [8.0, click], [HELD, move], [10.625, rush], [12.7, verdicts], [14.95, dismissed], [16.1, back]];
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
  shape(P, k);
  blacken(P, from);
  over?.(P, field, k);
}
// the king's drawing grown about its foot: biggest on the frame of contact
const grown = (P, k, draw) => { const g = [1.14, 1.08, 1.11][k]; P.with((X, Y) => [760 + (X - 760) * g, 590 + (Y - 590) * g, g], draw); };
const CARDS = [
  [REVEAL, 640, 330, (P) => V.figure(P, { ...AT, t: REVEAL, expression: "reveal", gesture: 1, wind: 5, roll: -0.04 }), (P) => {
    // the collar's gaps would read as a second pair of eyes
    P.fill(poly([[560, 432], [720, 432], [712, 516], [640, 540], [568, 516]].map(([x, y]) => V.figurePoint(x, y, AT))), { col: "#0c0207", wob: 0 });
    for (const e of [V.EYE_L, V.EYE_R]) { const [x, y] = V.figurePoint(e[0], e[1], AT); const d = e === V.EYE_L ? 1 : -1; // slanted down to the nose
      P.fill([[x - 19 * d, y - 8, 1], [x + 17 * d, y + 1, 1], [x + 2 * d, y + 7]], { col: "#fff3cf", wob: 0 }); }
  }],
  [SLAM, 640, 560, (P, k) => grown(P, k, () => {
    for (let i = 0; i < 14; i++) { // floor slabs jumping out either side of him
      const side = i % 2 ? 1 : -1, x = 760 + side * (150 + 40 * k + 330 * hash(i + 60)), y = 585 - (20 + 150 * hash(i + 61)) * [0.35, 0.8, 1][k], r = 14 + 26 * hash(i + 62), a = side * (0.2 + 0.5 * hash(i + 63)) * (k + 1) * 0.5;
      P.fill(poly([[-r, -r * 0.4], [r, -r * 0.4], [r, r * 0.4], [-r, r * 0.4]].map(([u, w]) => [x + u * Math.cos(a) - w * Math.sin(a), y + u * Math.sin(a) + w * Math.cos(a)])), { col: "#000000", wob: 0 });
    }
    V.sleeve(P, [62, 868], [322, 698], [577, 531], {}, [230, 180, 110]);
    piece(P, "king", 760, 590, 520, { tone: "gold", strings: null });
    P.fill(poly([[-300, 592], [1600, 592], [1600, 650], [-300, 650]]), { col: "#000000", wob: 0 });
  }), (P, field, k) => grown(P, k, () => { // the white glove still closed on him, and the floor cracks under the king
    const from = P.queue.length;
    V.pinch(P, { x: 682, y: 326, k: 1.5, held: null, rim: null });
    P.queue.splice(from, Infinity, ...P.queue.slice(from).map((q) => ({ ...q, col: q.line ? "#0c0207" : "#fbefd2", col2: undefined, ink: "#0c0207", inkW: q.line ? q.inkW : 6, shade: undefined, tex: 0, a1: 1 })));
    const dusty = P.queue.length;
    for (const side of [-1, 1]) for (let i = 2; i >= 0; i--) heap(P, 760 + side * (130 + 70 * k + i * (62 + 22 * k)), 596, (58 - 13 * i) * [0.75, 1, 1.15][k], i + side * 7);
    P.queue.splice(dusty, Infinity, ...P.queue.slice(dusty).map((q) => ({ ...q, col: q.line ? "#7a1422" : field, ink: "#0c0207", inkW: q.line ? q.inkW : 5, shade: undefined })));
    for (const [dx, dy] of [[-240, 44], [-110, 64], [70, 58], [220, 40]]) P.line([[760, 590], [760 + dx * 0.35 + 14, 590 + dy * 0.45], [760 + dx * 0.6 - 10, 590 + dy * 0.55], [760 + dx, 590 + dy]].map(([u, v]) => [u, v, 1]), [13, 8, 4, 0], field, { wob: 0 });
  })],
];

export async function load(F) {
  F.shader("ROOM", ROOM);
  F.shader("VOID", VOID);
  space(F, "VN_HALL", H.HALL);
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
    return F.end({ t, bloom: 0, vig: 0, grain: 0.02, fringe: 0.004, sat: 1, bars: T === SLAM ? 0.02 : 0.08 });
  }
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.jolt = shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t), ...strike(F, t, STRIKES) });
}
