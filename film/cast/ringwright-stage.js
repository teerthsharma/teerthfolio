// The clap, 3.75 to 6.3, as one crane-out in real space: from her eyes, lit by one low amber light, back and sideways past black
// steles, and on the clap up out of a sunken city of writing whose rings surface and light one after another, each taller.
import { glsl } from "../gl.js";
import { at, march, stand } from "../space.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix, rgb } from "../painter.js";
import * as C from "./ringwright.js";
import { glyph, GLYPH } from "./ringwright-script.js";

const CUT = 5.45 + 0.05, HOLD = 5.54; // the two impact drawings stand between CLAP and HOLD
const CLAP = 5.45, FEET = 1205; // figure px
const EYES = 491, HANDS = 812; // figure y
const R0 = 26, Q = 1.66, BEAT = 0.064; // the first ring of steles, the growth a ring, seconds from one ring to the next

// the radius of the light on the floor: ring i is reached .03 + i beats after the cut
export const front = (t) => { const d = t - CUT; return d <= 0 ? 0 : d < 0.03 ? (R0 * d) / 0.03 : R0 * Q ** ((d - 0.03) / BEAT); };
const passed = (r) => CUT + (r < R0 ? (0.03 * r) / R0 : 0.03 + (BEAT * Math.log(r / R0)) / Math.log(Q));

// cubic through keys [t, ...values], tangents from the neighbours
function spline(t, K) {
  let i = 0;
  while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], p = K[i - 1] ?? a, n = K[i + 2] ?? b, h = b[0] - a[0], u = Math.min(1, Math.max(0, (t - a[0]) / h)), u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((_, j) => { j++; const m0 = ((b[j] - p[j]) / (b[0] - p[0])) * h, m1 = ((n[j] - a[j]) / (n[0] - a[0])) * h; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1; });
}

// the lens in the city: [t, metres to her, sheet y of her feet, of the horizon, fov, roll, dais height, sideways]
const IN = [
  [3.75, 7.0, 640, 440, 42, 0, 2, -0.7],
  [4.45, 7.0, 640, 440, 42, 0, 2, -0.4],
  [5.1, 7.8, 650, 450, 42, 0.02, 2, 0.8],
  [CUT, 8.4, 660, 455, 42, 0.04, 2, 1.6],
];
const OUT = [
  [CUT, 5.6, 770, 552, 46, -0.1, 2, 1.5],
  [5.68, 6.4, 732, 505, 53, -0.075, 5.5, 1.0],
  [5.9, 7.9, 682, 434, 60, -0.03, 12.5, 0.3],
  [6.12, 8.7, 662, 392, 63, 0.008, 17, -0.3],
  [6.34, 9.2, 664, 376, 63, 0.022, 18.5, -0.7],
];
// how large she is drawn: sheet px a figure px
const SIZE = [[CUT, 0.72], [5.68, 0.6], [5.9, 0.525], [6.12, 0.51], [6.34, 0.525]];
export function camera(t) {
  const [D, feet, hy, fov, roll, yd, sx] = spline(t, t < CUT ? IN : OUT), L = 360 / Math.tan((fov * Math.PI) / 360);
  const eye = [sx, yd + ((feet - hy) * D) / L, Math.sqrt(D * D - sx * sx)], up = Math.atan((hy - 360) / L), c = Math.cos(up) / D;
  return { eye, to: [eye[0] - 10 * c * eye[0], eye[1] + 10 * Math.sin(up), eye[2] - 10 * c * eye[2]], roll, fov, yd };
}

// the lens on her before the clap: [t, size, figure x, y, the sheet point they are at, roll]
const CLOSE = [
  [3.75, 8.6, 586, 494, 610, 350, -0.14],
  [4.0, 7.8, 588, 494, 622, 350, -0.13],
  [4.17, 4.6, 636, 500, 640, 345, -0.07],
  [4.36, 3.05, 648, 526, 640, 345, -0.02],
  [4.47, 3.6, 644, 512, 640, 340, 0.0],
  [4.66, 1.9, 640, 520, 632, 300, 0.035],
  [4.86, 1.02, 640, 560, 618, 290, 0.06],
  [5.16, 0.74, 640, 640, 606, 330, 0.07],
  [CUT, 0.66, 640, 660, 622, 345, 0.05],
];

// queued drawings from `from` on, multiplied by a light
function grade(P, from, tint) {
  const lit = (c) => rgb(c).map((v, i) => v * tint[i]);
  for (const d of P.queue.slice(from)) for (const k of ["col", "col2", "ink", "rim", "shade"]) if (d[k] !== undefined) d[k] = lit(d[k]);
}
// the same drawings as line art: every fill one tone, every line the other
function flatten(P, from, fill, line) {
  for (const d of P.queue.slice(from)) Object.assign(d, { col: d.line ? line : fill, col2: undefined, ink: line, rim: undefined, shade: undefined, tex: 0, a1: d.soft || d.add ? 0 : d.a1, add: 0 });
}
// a shape to keep drawings inside, set under the transforms it is made in
function stencil(P, pts) {
  const q = P.bend(curve(pts, true, 36));
  return { inside: P.put(q).r, outside: P.put([[-3000, -3000], [5000, -3000], [5000, 5000], [-3000, 5000], [-3000, -3000], ...q, q[0]]).r };
}
function keep(P, from, s) {
  for (const d of P.queue.slice(from)) { if (!d.clip) d.clip = s.inside; else if (!d.cut) d.cut = s.outside; else d.a1 = 0; }
}
// drawn twice: in the dark's blue, and again in amber where the light falls
const AMBER = [1.08, 0.92, 0.7];
function relit(P, dark, light, draw) {
  let from = P.queue.length;
  draw(); grade(P, from, dark);
  from = P.queue.length; draw(); grade(P, from, AMBER); keep(P, from, light);
}
// the lit side of her, its edge following brow, nose and chin
const LIT = [[-500, -300, 1], [570, -300, 1], [628, 330], [692, 458], [684, 546], [704, 618], [768, 690], [806, 860], [830, 1500, 1], [-500, 1500, 1]];
// where the light stops on her face: a warm lip on the edge, and pen hatching going over into the dark
function terminator(P, slide) {
  const face = C.SILHOUETTE[2], line = LIT.slice(2, 8).map(([x, y]) => [x + slide, y]);
  P.line(line, [0, 4, 5, 5, 4, 0], [1.0, 0.45, 0.2], { clip: face, a1: 0.6, wob: 0 });
  for (let i = 0; i < 26; i++) {
    const u = (i / 26) * (line.length - 1.001), k = Math.floor(u), x = mix(line[k][0], line[k + 1][0], u - k) + 9 + 6 * hash(i), y = mix(line[k][1], line[k + 1][1], u - k), l = 14 + 22 * hash(i + 3);
    P.line([[x + l, y - l * 0.55], [x + l * 0.5, y - l * 0.22], [x, y]], [0, 2.6, 0.8], "#27305c", { clip: face, a1: 0.75, wob: 0 });
  }
}
// the edge of a shape that a light from (dx, dy) catches
const edge = (P, q, dx, dy, col, o) => P.fill(q, { col, clip: q, cut: q.map(([x, y, c]) => [x - dx, y - dy, c]), wob: 0, ...o });

const ACT = [[0, 0, 0, 0], [4.8, -0.03, -0.02, 0], [5.2, -0.08, -0.05, 0], [CLAP, 0.05, 0.09, 0], [5.7, -0.035, -0.035, 0], [5.95, 0.03, 0.025, 0], [6.14, -0.025, -0.02, 0]];
const down = (x, y) => [x, y + C.DROP]; // the figure's upper body in figure px, as figure() sets it with no lean

// her, whole: sat on the dais, hands in the sign. She is more points than one layer holds, so she is painted in two
function caster(F, t, mode, s) {
  const d = twos(t, 24);
  const apart = t < CLAP ? mix(110, 215, outCubic(ramp(4.55, 5.1, d))) * (1 - inCubic(ramp(5.14, CLAP, d))) : 0;
  const expression = d < 4.45 ? "power" : d < CLAP ? "focus" : d < 5.82 ? "shout" : "grin";
  const open = d < 4.6 ? Math.max(0.06, outBack(ramp(3.83, 4.02, d))) : undefined;
  const after = d >= HOLD;
  const o = {
    t: twos(t), expression, pose: "none", lean: 0, wind: t < HOLD ? 1.5 : 2.5 + 3 * Math.exp(-(t - HOLD) * 2.5),
    yaw: t < CLAP ? mix(0.09, -0.05, smooth(3.95, 4.5, d)) : -0.04, pitch: after ? (d < 5.82 ? -0.14 : 0.02) : 0, roll: after && d >= 5.82 ? (d < 6.1 ? 0.05 : -0.035) : 0, look: d < 4.2 ? [-6, 3] : [0, 0], ...(open !== undefined && { open }),
    close: t < 4.6 ? smooth(4.0, 4.43, d) : 1, glow: 1 + 1.6 * Math.exp(-Math.abs(t - 4.45) * 7) + (t > CLAP ? 0.4 : 0), dusk: 0,
  };
  const face = { ...C.FACE[expression], rim: C.RIM, ...o };
  const bend = act(t, { x: 640, foot: FEET, top: 320, snap: 4, keys: ACT, wind: t > 4.6 ? 1 : 0 });
  const layer = (draw) => F.cels((P) => P.with(bend, () => draw(P)), s);
  const sign = (P) => P.with(down, () => P.with((x, y) => [x, y + 16], () => C.sign(P, { ...face, t, apart, close: t < CLAP ? 0 : 1 })));

  if (mode) { // the impact drawings: a heavy keyline holds her off the city
    const paper = "#f6ecd4", dusk = "#05100e";
    return layer((P) => {
      for (const q of C.BODY) P.fill(q, { col: mode === 1 ? paper : dusk, ink: mode === 1 ? paper : dusk, inkW: 30, wob: 0 });
      const from = P.queue.length;
      C.figure(P, o); sign(P);
      flatten(P, from, mode === 1 ? dusk : paper, mode === 1 ? paper : dusk);
      eyes(P, face, mode);
    });
  }
  if (t >= HOLD) { // the city's light round her, a dark keyline inside it
    layer((P) => {
      for (const q of C.BODY) P.fill(q, { col: [0.25, 1.15, 1.0], add: 0.7, soft: 90, a1: 0.34, wob: 0 });
      for (const q of C.BODY) P.fill(q, { col: "#021411", soft: 34, a1: 0.55, wob: 0 });
      C.figure(P, o);
    });
    return layer((P) => {
      // the floor's light catches her from below
      for (const q of [C.SILHOUETTE[4], C.BODY[C.BODY.length - 1]]) edge(P, q, 0, 12, [0.4, 1.25, 1.1], { a1: 0.6 });
      sign(P);
    });
  }
  // before the clap: a warm side and a blue side
  const k = smooth(4.55, 5.3, t), dark = [mix(0.45, 0.56, k), mix(0.53, 0.66, k), mix(0.68, 0.82, k)];
  const slide = -80 * (1 - outCubic(ramp(3.75, 4.12, t)));
  const lights = (P) => stencil(P, LIT.map(([x, y, c]) => [x + slide, y, c]));
  layer((P) => {
    if (t > 4.6) for (const q of C.BODY) edge(P, q.map(([x, y, c]) => [x + 4, y - 1, c]), 22, -6, [0.2, 0.95, 0.9], { a1: 0.6 * k });
    relit(P, dark, lights(P), () => C.figure(P, o));
  });
  layer((P) => {
    edge(P, C.SILHOUETTE[2], 15, -5, [0.3, 1.2, 1.15], { a1: 0.7 });
    terminator(P, slide);
    sign(P);
    eyes(P, face, 0, dark, lights(P)); // they burn out of it
  });
}
// her eyes again over the dark, with the hair that crosses them put back under the same light
function eyes(P, face, mode, dark, light) {
  P.with(down, () => P.with(C.warp, () => P.with(C.turn(face), () => {
    const from = P.queue.length;
    C.eyes(P, face);
    if (mode) return flatten(P, from, mode === 1 ? [1.5, 1.35, 1.0] : "#05100e", mode === 1 ? "#05100e" : "#f6ecd4");
    relit(P, dark, light, () => { C.fringe(P, face); C.sideLocks(P, face); C.brows(P, face); });
  })));
}

// writing that lifts off the floor where the light has passed
function letters(P, view, t, z, nearer) {
  if (t < HOLD) return;
  for (let i = 0; i < 80; i++) {
    const h = hash(i + 40), a = hash(i + 41) * 6.283, r = 6 + 60 * hash(i + 42) ** 1.5, age = t - passed(r);
    if (age < 0) continue;
    const q = at(view, [r * Math.sin(a), 0.4 + age * (8 + 22 * h) * (0.3 + r / 50), r * Math.cos(a)]);
    if (q.z < 1 || q.z < z !== nearer || q.x < -60 || q.x > 1340 || q.y < -60 || q.y > 780) continue;
    const k = Math.min(24, (0.4 + 0.8 * h) * (0.6 + r / 40) * q.k);
    if (k >= 4) glyph(P, q.x, q.y, k, h * 6 + age * 4 * (h - 0.5) + view.roll, i * 3, i % 4 ? [0.6, 2.1, 1.9] : [2.4, 1.4, 0.4], Math.max(1, k * 0.11), { a1: 1 - smooth(0.4, 0.75, age) });
  }
}
// where a figure px is on the sheet under a camera for F.cels
const onSheet = (s, x, y) => { const c = Math.cos(s.roll) * s.zoom, n = Math.sin(s.roll) * s.zoom, dx = x - s.x, dy = y - s.y; return [640 + s.sx + c * dx - n * dy, 360 + s.sy + n * dx + c * dy]; };

// the circle leaves her hands as a hoop of writing, tips flat and drops to the floor, where the light takes over
function hoop(P, view, t, h, front_) {
  const u = ramp(HOLD - 0.03, HOLD + 0.2, t), R = 2.2 + 42 * ramp(HOLD - 0.04, HOLD + 0.2, t) ** 2;
  if (t < HOLD - 0.04 || u >= 1) return;
  const c = [0, mix(view.yd + 1.31 * h, 0.1, u * u), mix(0.35, 0, u)], tip = 1.5708 * outCubic(u * 1.6);
  const pt = (a, r) => at(view, [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a) * Math.cos(tip), c[2] + r * Math.sin(a) * Math.sin(tip)]);
  const ring = (r) => Array.from({ length: 31 }, (_, i) => pt((i / 30) * 3.1416 + (front_ ? 0 : 3.1416), r));
  for (const [r, w, col, o] of [[R, 0.34, [0.2, 1.3, 1.1], { add: 1, soft: 20, a1: 0.6 }], [R, 0.08, [2.4, 2.8, 2.6], {}], [R * 0.82, 0.04, [2.4, 1.5, 0.45], {}]]) {
    const q = ring(r);
    if (q.every((v) => v.z > 0.5)) P.line(q.map((v) => [v.x, v.y]), q.map((v) => Math.min(30, Math.max(2, v.k * w)) * (1 - 0.6 * u)), col, { wob: 0, ...o });
  }
  for (let i = 0; i < 26; i++) { const an = (i / 26) * 6.283 + t * 3, q = pt(an, R * 0.91); if (q.z > 0.8 && Math.sin(an) > 0 === front_) glyph(P, q.x, q.y, Math.min(34, q.k * 0.16 * (1 + R * 0.1)), (i / 26) * 6.283 + t * 3 + 1.57, i * 5, [1.6, 2.6, 2.3], Math.max(1.4, Math.min(4, q.k * 0.02))); }
}

export function crane(F, t) {
  if (t >= HOLD) { const a = t - HOLD, k = 16 * Math.exp(-a / 0.2), f = Math.floor(t * 24); F.jolt = [F.jolt[0] + k * (hash(f + 3) * 2 - 1), F.jolt[1] + k * (hash(f + 91) * 2 - 1)]; }
  const mode = t >= CLAP && t < HOLD ? (t < CUT - 0.01 ? 1 : 2) : 0;
  const view = camera(mode ? CUT : t), yd = view.yd, after = t >= CLAP;
  // her size: before the clap the lens is on her, after it she stands on the dais in the city
  let s, h = 1;
  if (after) {
    const [size] = spline(Math.max(CUT, t), SIZE);
    h = (size * 300) / at(view, [0, yd, 0]).k;
    s = stand(F, view, [0, yd, 0], { ax: 640, foot: FEET, px: 900, m: 3 * h });
  } else {
    const [zoom, x, y, sx, sy, roll] = spline(t, CLOSE);
    s = { x, y, zoom, roll, sx: sx - 640 + F.jolt[0], sy: sy - 360 + F.jolt[1], z: at(view, [0, yd, 0]).z };
  }
  const turn = 0.5 * (1 - ramp(CUT, 6.55, t)) ** 1.7;
  const hands = onSheet(s, 640, HANDS);
  const uni = {
    t, ink: 2, step: 0.9,
    a: [mode ? 0 : front(t), Math.max(0, t - CUT), t < CLAP ? 1 : 0, h],
    b: [mode ? 0 : turn, 1 - smooth(CLAP - 0.05, CLAP, t), t < CLAP ? 2 - outCubic(ramp(4.5, 5.15, t)) - 0.16 * ramp(5.0, CLAP, t) : 0, mode],
    c: [0, yd + 1.6, 0, yd],
    d: after ? [640 + F.jolt[0], mix(130, 112, ramp(5.9, 6.3, t)) + F.jolt[1], mix(196, 248, ramp(5.76, 6.3, t)), smooth(5.76, 6.06, t)] : [...onSheet(s, 640, 640), s.zoom, 0],
  };
  march(F, "RW_CITY", view, uni);
  if (!mode) F.cels((P) => { letters(P, view, t, s.z, false); if (t >= HOLD) hoop(P, view, t, h, false); });
  caster(F, t, mode, s);
  if (t > 4.5 && t < CLAP) march(F, "RW_NEAR", view, { ...uni, far: Math.max(0.1, s.z - 0.6) });

  F.cels((P) => {
    if (mode) { // a star where the hands meet
      const n = 16, k = mode === 1 ? 1 : 1.5;
      P.fill(Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + 0.2 * mode, r = (i % 2 ? 16 : i % 4 ? 70 : 180) * k; return [hands[0] + r * Math.cos(a), hands[1] + r * Math.sin(a), 1]; }), { col: mode === 1 ? [2.6, 2.5, 2.1] : "#f08a3a", ink: "#05100e", inkW: 5, wob: 0 });
      return;
    }
    letters(P, view, t, s.z, true);
    if (t >= HOLD) hoop(P, view, t, h, true);
    // the pupils' rings shut on the bell: a flare across each eye and a glint on it
    const b = t - 4.44;
    if (b >= 0 && b < 0.2) for (const x of [-70, 70]) {
      const [gx, gy] = onSheet(s, 640 + x - 12, EYES - 14), fade = 1 - b / 0.2, len = 80 + 420 * b, r = 110 * fade * fade;
      P.line([[gx - len, gy + 3], [gx, gy], [gx + len, gy - 3]], [0, 15 * fade, 0], [2.4, 1.6, 0.5], { add: 1, wob: 0, a1: fade });
      P.fill(Array.from({ length: 8 }, (_, i) => { const k = i % 2 ? r * 0.08 : r; return [gx + k * Math.cos(i * 0.785), gy + k * Math.sin(i * 0.785), 1]; }), { col: [2.7, 2.5, 1.9], wob: 0 });
    }
    // writing is pulled out of the dark into the place where her hands will meet
    if (t > 4.62 && t < CLAP) {
      const k = smooth(4.62, 5.0, t), tight = smooth(5.2, CLAP, t);
      for (let i = 0; i < 26; i++) {
        const a = hash(i + 7) * 6.283, u = (hash(i + 8) + twos(t, 24) * (1.3 + 0.6 * hash(i + 9)) * (1 + tight)) % 1, r = mix(420, 36, u * u), len = 30 + 130 * u * u, col = i % 3 ? [0.45, 1.8, 1.65] : [2.1, 1.2, 0.32];
        const p = (q) => { const an = a + 2.1 * (1 - q / 600) ** 2; return [hands[0] + q * Math.cos(an), hands[1] + q * (Math.sin(an) < 0 ? 0.36 : 0.66) * Math.sin(an)]; };
        if (i % 3 !== 1) P.line([p(r + len), p(r + len * 0.66), p(r + len * 0.33), p(r)], [0, 1 + 2 * u, 1.5 + 3.5 * u, 1], col, { wob: 0, a1: k * (0.35 + 0.55 * u) });
        else glyph(P, ...p(r), 10 + 14 * u, a * 3 + t * 4, i * 5, col, 2.2, { a1: k });
      }
      for (let j = 0; j < 5; j++) {
        const r = 50 + 22 * j, from = t * (j % 2 ? -7 : 9) + j * 2;
        P.line(Array.from({ length: 12 }, (_, i) => { const an = from + i * 0.24; return onSheet(s, 640 + r * Math.cos(an), HANDS + r * 0.8 * Math.sin(an)); }), [0, (11 - j) * s.zoom, 0], j % 2 ? [2.2, 1.2, 0.35] : [0.5, 2.1, 1.9], { wob: 0, a1: k });
      }
      const core = (18 + 60 * tight) * s.zoom;
      P.fill(Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * 6.283 - t * 5, q = i % 2 ? core * 0.2 : core; return [hands[0] + q * Math.cos(an), hands[1] + q * Math.sin(an), 1]; }), { col: [2.2, 2.3, 1.8], a1: k, wob: 0 });
    }
    if (t >= HOLD) { // the core they hold, and what it throws
      const a = t - HOLD, r = s.zoom * (46 + 190 * Math.exp(-a * 10));
      P.fill(Array.from({ length: 16 }, (_, i) => { const an = (i / 16) * 6.283 + t * 2, k = i % 2 ? r * 0.16 : r; return [hands[0] + k * Math.cos(an), hands[1] + k * Math.sin(an), 1]; }), { col: [1.6, 2.6, 2.3], a1: 0.9, wob: 0 });
      burst(P, a, hands[0], hands[1], 40, 900, [1.4, 2.6, 2.3], 9);
      burst(P, a, hands[0], hands[1], 22, 480, [2.4, 1.6, 0.5], 57);
      burst(P, t - 6.06, hands[0], hands[1], 26, 560, [2.5, 1.7, 0.45], 133); // the core answers the circle closing
    }
  });
  if (t >= HOLD && t < 5.76) F.sky("SPEED", { t, a: "#d8fff6", aa: 0.45 * (1 - ramp(0.06, 0.22, t - HOLD)), b: [hands[0], hands[1], 0.6, 0], blend: "over" });

  const a = t - HOLD;
  return {
    bars: mix(0.075, 0.05, smooth(HOLD, 5.9, t)), bloom: mode ? 0 : 0.9, grain: mode ? 0.05 : 0.028, vig: mode ? 0.15 : t < CLAP ? 0.42 : 0.3,
    flash: a >= 0 && a < 0.04 ? 0.08 : 0, flashC: [0.8, 1, 0.95],
    zoomBlur: a >= 0 ? 0.028 * Math.exp(-a * 14) : 0, zoomAt: [hands[0] / 1280, 1 - hands[1] / 720],
    fringe: a >= 0 && a < 0.3 ? 0.024 : 0.01, knee: 0.82,
  };
}

// ---- the city: the dais on its shaft, and ring after ring of steles on the sunken floor. uA: the radius of the light, seconds since
// the clap, how dark it still is, the hero's size. uB: the turn of the city, the amber light, the near slabs, 1 and 2 the impact
// drawings. uC: her face, the dais height. uD: the circle in the sky (sheet x, y, radius, how much is written)
const STONES = glsl`
#define TAU 6.2831853
#define RINGS 6.
// a standing stone: w wide at the foot, h tall. kind < .5 a tapered shaft under a point, < .8 a slab pierced by a ring, else broken off
float slab(vec3 q, float w, float h, float th, float kind) {
  float u = clamp(q.y / h, 0., 1.), hw = w * .5 * (1. - (kind < .5 ? .34 : .1) * u);
  float d = max(max(abs(q.x) - hw, abs(q.z) - th * .5), max(q.y - h, -q.y - h)) - th * .04;
  if (kind < .5) d = max(d, (q.y - h + abs(q.x) * 1.5) * .55);
  else if (kind < .8) d = max(d, w * .24 - length(vec2(q.x, q.y - h + w * .62)));
  else d = max(d, (q.y - h + w * .5 + (q.x * (fract(kind * 37.) - .5)) * 2.6 + .08 * w * sin(q.x * 19. / w)) * .5);
  return d;
}
// the black steles the lens passes: x, z, turn, width; and their heights
const vec4 FG[3] = vec4[3](vec4(-2.7, 2.6, .5, .85), vec4(3.45, 2.2, -.45, 1.05), vec4(5.0, -.4, .2, .8));
const float FH[3] = float[3](4.9, 4.4, 6.0);
float fg(vec3 p, out vec3 q, out float W, out float H) {
  float d = 1e5; q = vec3(0); W = 1.; H = 1.;
  if (uB.z < .5) return d;
  for (int k = 0; k < 3; k++) {
    vec3 l = p - vec3(FG[k].x + sign(FG[k].x) * (uB.z - 1.) * 2.6, 0., FG[k].y); l.xz = rot(FG[k].z) * l.xz;
    float e = slab(l, FG[k].w, FH[k], .2, k == 1 ? .7 : k == 0 ? .2 : .9);
    if (e < d) { d = e; q = l; W = FG[k].w; H = FH[k]; }
  }
  return d;
}
// black stone, brushed and hatched, one hard amber edge on the side of the light, a column of carved letters
vec4 nearSkin(vec3 p, vec3 n, vec3 fq, float W, float H, float fres) {
  float side = dot(n, normalize(vec3(-.8, .1, .6)));
  vec3 c = side > .55 ? vec3(.07, .035, .022) : side > -.1 ? vec3(.008, .034, .046) : vec3(.0015, .007, .012);
  c *= .65 + .7 * noise(vec2(fq.x * 17. + fq.z * 23., fq.y * 1.6));
  c *= 1. - .45 * step(.62, fract((fq.x + fq.z + fq.y * .55) * 9. + noise(fq.xy * 3.) * .7)) * step(side, .55);
  float hw = W * .5 * (1. - .2 * clamp(fq.y / H, 0., 1.));
  float rag = noise(vec2(fq.y * 6.5, fq.x * 4.)), hit = .35 + .85 * exp(-pow((fq.y - 2.7) / 1.5, 2.));
  float lip = smoothstep(.04, .026, abs(abs(fq.x) - hw + .04) + .05 * (rag - .45)) * step(fq.x, 0.) + step(.74, fres) * step(.5, rag);
  c = mix(c, vec3(1.25, .62, .12) * uB.y * hit, clamp(lip, 0., 1.) * .92);
  vec2 g = vec2(fq.x / (W * .34) + .5, fq.y / (W * .4));
  float gl = glyph((fract(g) - .5) * 1.22, floor(g.y) * 7. + 3.) * step(0., g.x) * step(g.x, 1.) * step(.05, abs(fq.z)) * step(fq.y, H - W);
  c = mix(c, vec3(.62, .3, .05) * uB.y, gl);
  return vec4(c, 1);
}
`;
export const NEAR = GLYPH + STONES + glsl`
#define STEPS 56
float map(vec3 p) { vec3 q; float W, H; return fg(p, q, W, H); }
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) { vec3 q; float W, H; fg(p, q, W, H); return nearSkin(p, n, q, W, H, 1. - clamp(dot(n, -rd), 0., 1.)); }
vec4 air(vec3 rd, float t) { return vec4(0); }`;

export const CITY = GLYPH + STONES + glsl`
#define STEPS 120
#define R0 ${R0}.
#define Q ${Q}
float ringR(float i) { return R0 * pow(Q, i); }
float ringH(float i) { return i < .5 ? 5.5 : i < 1.5 ? 14. : 36. * pow(1.9, i - 2.); }   // each ring far taller: an amphitheatre, not a grid
float ringN(float i) { return floor(TAU * ringR(i) / (6. * pow(1.8, i))); }
vec3 turned(vec3 p) { p.xz = rot(uB.x) * p.xz; return p; }
float sd(float j, float i, float k) { return hash(vec2(j + i * 131.7 + .5, k)); }
// x: the angle off the nearest stele of ring i, y: its number, z: its bearing from straight behind her
vec3 cellOf(float a, float i, float N) { float D = TAU / N, o = hash(vec2(i, 17.)) * D, j = floor((a + o) / D + .5); return vec3(a + o - j * D, mod(j, N), j * D - o); }
float tall(float j, float i) { float h = sd(j, i, 3.); return ringH(i) * (.6 + .65 * h * h) * (sd(j, i, 11.) > .86 ? 1.35 : 1.); }
float wide(float j, float i) { return ringH(i) * (.16 + .13 * sd(j, i, 5.)); }
// an avenue runs straight back behind her, and here and there a stone is missing
bool gone(vec3 c, float i) { return abs(c.z) < .17 || sd(c.y, i, 19.) < .24 - .04 * i; }
float city(vec3 p, out vec4 s) {
  s = vec4(0, 0, -1, 0);
  float r = length(p.xz);
  if (r < 20.) return 21. - r;
  float i = clamp(floor(log(r / R0) / log(Q) + .5), 0., RINGS - 1.);
  float R = ringR(i), N = ringN(i), w = ringH(i) * .3;
  vec3 c = cellOf(atan(p.x, -p.z), i, N);
  vec3 q = vec3(r * sin(c.x), p.y, r * cos(c.x) - R);
  float d = 1e5;
  if (!gone(c, i)) {
    d = max(max(abs(q.x) - w, abs(q.z) - w * .5), q.y - ringH(i) * 1.8);
    if (d < w * .2) {
      float H = tall(c.y, i), W = wide(c.y, i), kind = sd(c.y, i, 7.);
      // the stones surface as the light reaches their ring
      float up = clamp((uA.y - ${BEAT} * i - .035 * sd(c.y, i, 23.)) / .15, 0., 1.), v = up - 1.;
      q.y += H * .72 * (uB.w > .5 ? 0. : -(2.7 * v * v * v + 1.7 * v * v));
      q.xz = rot((sd(c.y, i, 29.) - .5) * .6) * q.xz;
      q.x += (q.y - H * .5) * (sd(c.y, i, 31.) - .5) * .07;
      if (kind > .86) { // a gate: two legs under a beam
        d = box(vec3(abs(q.x) - W * .52, q.y - H * .43, q.z), vec3(W * .17, H * .43, W * .2), W * .02);
        d = min(d, box(q - vec3(0, H * .9, 0), vec3(W * .9, H * .055, W * .24), W * .02));
        d = min(d, box(q - vec3(0, H * .99, 0), vec3(W * .5, H * .03, W * .2), W * .02));
      } else d = slab(q, W, H, W * .34, kind);
      d = min(d, box(q - vec3(0, W * .14, 0), vec3(W * .72, W * .16, W * .36), W * .02));
    }
  }
  float top = q.y - ringH(i) * 2.6; // above every stone of this ring and the next, a ray that climbs may stride
  float side = r * sin(max(3.14159 / N - abs(c.x), 0.)) + w * .55;
  float band = i < RINGS - 1. ? R * sqrt(Q) - r : 1e5;
  if (i > 0.) band = min(band, r - R / sqrt(Q));
  s = vec4(q.x, q.y, i, c.y);
  return min(d, max(min(side, band + R * .05), top));
}
float dais(vec3 p) {
  float R = 1.85 * uA.w;
  vec3 q = p - vec3(0, uC.w, 0);
  float d = cyl(q - vec3(0, -.32, 0), R, .3) - .04;
  d = min(d, torus(q - vec3(0, -.62, 0), R * 1.12, .09));
  float hh = max(.01, (uC.w - .5) * .5);
  d = min(d, cyl(q - vec3(0, -.5 - hh, 0), R * .36, hh));
  float k = floor((-q.y - 1.) / 3.);
  if (k >= 1. && p.y > .5) d = min(d, torus(vec3(q.x, q.y + 1. + (k + .5) * 3., q.z), R * .44, .12));
  return d;
}
float map(vec3 p) {
  vec4 s;
  return min(min(p.y, dais(p)), city(turned(p), s));
}

// 1 on floor that a stele of the two rings inside keeps from the light at the heart; the light wheels
float shade(vec3 p) {
  float r = length(p.xz), i0 = floor(log(r / R0) / log(Q)), s = 0.;
  for (int k = 0; k < 2; k++) {
    float i = i0 - float(k);
    if (i < 0. || i > RINGS - 1.) continue;
    float R = ringR(i), along = r - R;
    float turn = (.7 - uA.y * 1.3) * along / R;
    vec3 c = cellOf(atan(p.x, -p.z) - turn, i, ringN(i));
    if (gone(c, i)) continue;
    float len = tall(c.y, i) * 1.5, W = wide(c.y, i) * .5 * (1. + 1.1 * along / R);
    s = max(s, step(abs(c.x) * R, W) * step(along, len) * step(0., along));
  }
  return s;
}
const vec3 TEAL = vec3(.32, 1.75, 1.55), GOLD = vec3(2.3, 1.22, .28), HAZE = vec3(.055, .3, .29);
vec4 skin(vec3 p, vec3 n, vec3 rd, float t) {
  vec4 s;
  vec3 pc = turned(p), nc = turned(n);
  float dc = city(pc, s), df = p.y, dd = dais(p);
  float m = min(min(dc, df), dd);
  float r = length(p.xz), ang = atan(pc.x, -pc.z), Rf = uA.x, on = step(.001, Rf), px = t / (360. * uLens), lit_ = 1. - uA.z;
  float fres = 1. - clamp(dot(n, -rd), 0., 1.);
  float inkA = 1. - .85 * smoothstep(40., 280., t);
  if (uB.w > .5) {
    // the impact drawings: the city's black skyline on paper, then the same in light on black
    bool one = uB.w < 1.5;
    vec3 paper = vec3(.965, .925, .83), dark = vec3(.012, .05, .046), amber = vec3(.94, .54, .23);
    if (m == df) { float g = step(abs(fract(log(r / 2.) / log(1.28)) - .5), .07); return vec4(one ? mix(paper, dark, g) : mix(dark, amber, g), 0); }
    float edge = step(.55, fres);
    return vec4(one ? mix(dark, amber, edge * step(.2, n.x)) : mix(paper * .92, amber, edge), one ? 0. : 1.);
  }
  vec3 c = vec3(0);
  vec3 face_ = normalize(uC.xyz - p); // to her
  if (m == dc) {
    float i = s.z, j = s.w, W = wide(j, i), H = tall(j, i);
    float age = uA.y - .03 - ${BEAT} * i - .03 * sd(j, i, 9.), lit = on * step(0., age), flash = lit * exp(-age / .07);
    float inward = dot(nc, -vec3(pc.x, 0., pc.z) / length(pc.xz));
    float face = step(.55, inward);
    float bear = mod(j * TAU / ringN(i) - hash(vec2(i, 17.)) * TAU / ringN(i) + 3.14159, TAU) - 3.14159;
    bool amber = sd(j, i, 13.) > .74 && abs(bear) > .6;           // none of them behind her hair
    float wave = uA.y - .44 - .062 * i - .02 * sd(j, i, 43.), gild = step(0., wave) * exp(-wave / .12) * (i < .5 ? .5 : 1.);
    float haze = 1. - exp(-.078 * i * i);                            // each ring paler than the one before
    vec3 stone = face > .5 ? vec3(.012, .083, .09) : inward > -.3 ? vec3(.005, .045, .058) : vec3(.0025, .02, .032);
    stone = mix(vec3(.0015, .008, .012), stone, lit);
    stone *= .75 + .5 * noise(vec2(s.x / W * 7. + j, s.y / W * .45));
    stone *= 1. - .38 * step(.66, fract((s.x + s.y * .6) / W * 7. + noise(vec2(s.x, s.y) / W * 2.))) * (1. - face);
    float high = clamp(p.y / H, 0., 1.);                              // pale at the foot, dark at the head: tall
    c = mix(stone, HAZE * (face > .5 ? 1.15 : .8) * mix(1.6, .55, sqrt(high)), haze * lit);
    vec3 hue = mix(amber ? GOLD : TEAL, GOLD, min(1., gild * 1.6));
    float mark = 0.;
    if (face > .5) {
      float cell = W * .46, row = cell * 1.16, foot = W * .45;
      vec2 g = vec2(s.x / cell + .5, (s.y - foot) / row);
      float gl = glyph((fract(g) - .5) * vec2(1.18, 1.15), floor(g.y) * 7. + j * 31. + i * 5.) * step(0., g.x) * step(g.x, 1.);
      gl *= step(s.y, H - W * 1.05) * step(foot, s.y);
      float rr = length(vec2(s.x, s.y - H + W * .58));
      vec2 sp = vec2(s.x, s.y - H + W * .58);
      float sign_ = sd(j, i, 37.), lw = W * .032;
      float d_ = sign_ < .3 ? abs(rr - W * .24)
        : sign_ < .5 ? abs(abs(sp.x) + abs(sp.y) * .8 - W * .25) * .75
        : sign_ < .65 ? min(abs(rr - W * .25), abs(rr - W * .09))
        : sign_ < .82 ? max(min(abs(sp.y - W * .1), abs(sp.y + W * .1)), abs(sp.x) - W * .22)
        : max(abs(rr - W * .22), -sp.y - W * .04 + abs(sp.x) * .5);
      mark = max(gl, smoothstep(lw + px, lw, d_));
      mark = max(mark, smoothstep(W * .012 + px, W * .012, abs(abs(s.x) - W * .34)) * step(s.y, H - W * .7) * step(.5, sd(j, i, 41.)));
    }
    vec2 bq = vec2(s.x, s.y) / W;
    c *= mix(1., (.74 + .46 * noise(vec2(bq.x * 8. + j, bq.y * .9))) * (1.16 - .34 * clamp(s.y / H, 0., 1.)), lit);   // brushed, darker to the head
    float crack = smoothstep(.028, .008, abs(noise(bq * vec2(2.3, 1.1) + j * 7.) - .5)) * step(.56, noise(bq * vec2(.9, .5) + j));
    c *= 1. - .5 * crack * lit;
    c = mix(c, vec3(.95, .52, .09) * (face > .5 ? 1. : .45), gild * .72 * lit);
    c = mix(c, hue * (.5 * (1. - .4 * haze) + 1.7 * flash + 1.1 * gild), mark * lit);
    c += vec3(.014, .085, .095) * step(.62, fres) * (1. - lit);
    // struck: the whole stone goes white for a frame
    c = mix(c, vec3(.9, 1.8, 1.65) * (face > .5 ? 1. : .4), smoothstep(.5, .98, flash) * .42);
    // a hot edge down the side, and along the top
    vec3 hot = mix(amber ? vec3(1.6, .8, .16) : vec3(.3, 1.3, 1.15), vec3(2.6, 1.6, .4), min(1., gild * 1.6));
    c = mix(c, hot * (1. - .35 * haze), max(step(.66, fres), step(.45, n.y)) * lit * .85);
    c = mix(c, hot * .5, lit * exp(-max(p.y, 0.) / (W * .5)) * .6 * step(i, 1.5));   // lit from the floor it stands on
    c = mix(c, HAZE * 1.8, lit * exp(-max(p.y, 0.) / (2. + H * .09)) * min(1., i * .3));      // mist lies round the far ones
  } else if (m == df) {
    float past = Rf - r, behind = on * step(0., past), fresh = exp(-max(past, 0.) / (Rf * .3 + 10.));
    c = vec3(.0012, .006, .01);
    c = mix(c, mix(vec3(.007, .062, .075), vec3(.03, .25, .23), fresh), behind);
    // a great circle inside each ring of stones, a band of writing inside that, and spokes
    float i = clamp(floor(log(max(r, 1.) / R0) / log(Q) + .5), -3., RINGS - 1.), R = ringR(i);
    float wd = max(px * 1.4, R * .011);
    float line = smoothstep(wd, wd * .5, abs(r - R * .83)) + smoothstep(wd * .5, wd * .2, abs(r - R * .9));
    float hb = R * .058, nn = floor(TAU * R * .72 / (hb * 1.9)), cell = (ang / TAU + .5) * nn + (mod(i, 2.) - .5) * uT;
    float gl = glyph(vec2(fract(cell) - .5, (r - R * .72) / (2. * hb)) * vec2(1.2, 1.15), floor(cell) + i * 61.);
    float spokes = smoothstep(px * 1.6, px * .5, abs(fract(ang / TAU * 16.) - .5) * TAU / 16. * r) * step(R * .9, r);
    vec3 hue = mod(i, 2.) < .5 ? GOLD : TEAL;
    float mark = max(gl * step(3., r), max(line, spokes * .45));
    c = mix(c, hue * (.55 + 1.5 * fresh), mark * behind);
    c += hue * mark * .014 * (1. - behind);
    c *= 1. - .6 * shade(pc) * behind;
    // the front, and the streaks it drags
    float line_ = on * exp(-abs(past) / (.14 + Rf * .012)), halo = on * exp(-abs(past) / (.8 + Rf * .09));
    c += vec3(.2, 1.2, 1.05) * step(.72, noise(vec2(ang * 57., 3.))) * behind * exp(-max(past, 0.) / (Rf * .25 + 1.)) * .8;
    c += vec3(2.3, 2.7, 2.5) * line_ + vec3(.2, 1.1, .95) * halo * .6;
    float gr = R0 * pow(Q, (uA.y - .44) / .062);
    c += GOLD * step(.44, uA.y) * (exp(-abs(r - gr) / (.5 + gr * .018)) + .12 * exp(-max(gr - r, 0.) / (gr * .25)) * step(r, gr));
    c *= .86 + .28 * noise(p.xz * vec2(.6, 2.1));
  } else if (m == dd) {
    float R = 1.85 * uA.w, past = Rf - r, qy = p.y - uC.w, a_ = atan(p.x, p.z);
    vec3 base = mix(vec3(.004, .02, .026), vec3(.01, .075, .08), lit_);
    if (qy < -.8) {
      // the shaft: courses of writing, collars that catch the light
      c = dot(n, normalize(vec3(-.8, 0, .6))) > .2 ? base * .7 : base * .22;
      vec2 g = vec2(a_ / TAU * 18., qy / .8);
      float gl = glyph((fract(g) - .5) * vec2(1.2, 1.25), floor(g.x) * 5. + floor(g.y) * 3.) * step(.45, hash(floor(g)));
      c = mix(c, (mod(floor(g.y), 7.) < 1. ? vec3(1.5, .8, .18) : vec3(.18, 1.0, .9)) * lit_ * .8, gl);
      if (length(p.xz) > R * .4) c = mix(vec3(.02, .1, .1), vec3(1.4, .8, .2), step(.3, n.y)) * lit_;
    } else if (n.y > .7 && qy > -.1) {
      float u = length(p.xz) / R;
      c = base;
      float nn = 26., cell = a_ / TAU * nn + uT * .25;
      float gl = glyph(vec2(fract(cell) - .5, (u - .74) / .2) * vec2(1.15, 1.2), floor(cell) + 40.);
      float rings = max(smoothstep(.016, .008, abs(u - .9)), smoothstep(.012, .006, abs(u - .59)));
      vec3 hue = mix(vec3(.5, .24, .05), vec3(2.4, 1.4, .35), lit_);
      c = mix(c, hue, max(gl * .9, rings) * mix(.3, 1., lit_));
      c += vec3(.3, 1.3, 1.15) * exp(-u * u * 7.) * .45 * lit_;
    } else {
      c = dot(n, face_) > .1 ? base * .7 : base * .3;
      c = mix(c, mix(vec3(.3, .14, .03), vec3(.3, 1.35, 1.2), lit_), smoothstep(.035, .015, abs(qy + .2)) * step(R * .7, length(p.xz)));
      c = mix(c, vec3(.2, .8, .7) * lit_, step(.6, fres) * lit_ * .7);
    }
  }
  return vec4(c, inkA);
}
vec3 heaven(vec3 rd) {
  float y = rd.y, lit_ = 1. - uA.z, a = atan(rd.x, -rd.z);
  vec3 hor = mix(vec3(.035, .16, .18), vec3(.13, .56, .5), lit_), zen = mix(vec3(.001, .004, .009), vec3(.003, .024, .05), lit_);
  float k = exp(-max(y, 0.) * mix(8., 3.6, lit_));
  k = mix(k, floor(k * 6. + noise(vec2(a * 9., y * 40.))) / 6., .45);        // laid in as washes
  vec3 c = mix(zen, hor, k * k);
  float n = fbm(vec2(a * 2.2 + uT * .06, y * 17.));
  c = mix(c, hor * 1.35, smoothstep(.56, .585, n) * exp(-abs(y - .17) * 9.) * lit_ * .75);   // dry brush strokes of cloud
  c += mix(vec3(.02, .09, .09), vec3(.5, .95, .8), lit_) * exp(-a * a * 4.5 - y * y * 22.) * mix(1., .75, lit_); // light behind her
  vec2 g = vec2(a * 40., y * 40.), i = floor(g); vec2 f = fract(g) - .5 - (hash2(i) - .5) * .6;
  if (hash(i + 3.) > .95) c += vec3(.6, .95, .9) * max(0., 1. - (abs(f.x) + abs(f.y)) * 5.) * smoothstep(.08, .2, y) * (.3 + .7 * lit_);
  return c;
}
// the circle of writing that closes over the city, behind its farthest stones
vec3 crown(vec3 c) {
  if (uD.w <= 0.) return c;
  vec2 d = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uD.xy;
  float r = length(d), R = uD.z, a = atan(d.x, d.y), turn = abs(a) / 3.14159;
  float on = smoothstep(uD.w, uD.w - .02, turn), band = R * .14, u = (r - R) / band;
  c += vec3(.08, .55, .5) * exp(-abs(r - R) / 38.) * on * .7;
  if (abs(u) < .5) {
    c = mix(c, vec3(.004, .055, .07), on * .9);
    float cell = a / TAU * 52. + uT * .7;
    c = mix(c, vec3(.9, 2.1, 1.85), glyph(vec2(fract(cell) - .5, u) * vec2(1.2, 1.3), floor(cell) + 7.) * on);
  }
  c = mix(c, vec3(1.1, 2.3, 2.0), smoothstep(3.6, 2., abs(abs(r - R) - band * .62)) * on);
  c = mix(c, vec3(2.3, 1.35, .35), smoothstep(2.8, 1.4, abs(r - R * .8)) * on);
  c = mix(c, vec3(.7, 1.9, 1.7), smoothstep(2., .8, abs(r - R * 1.19)) * on);
  float beat = uA.y - .56;
  if (beat > 0.) c += vec3(1.5, 1.25, .6) * smoothstep(9., 2., abs(r - R * (1.2 + beat * 2.6))) * max(0., 1. - beat * 3.);
  c += vec3(.5, 1.3, 1.1) * on * step(0., beat) * exp(-beat / .1) * exp(-abs(r - R) / 16.);
  return c;
}
// pillars of light going up from some of the far stones once it has passed them, to either side of her
vec3 pillars(vec3 rd, float tmax) {
  vec3 g = vec3(0);
  if (uA.x < 30.) return g;
  float l2 = max(dot(rd.xz, rd.xz), 1e-4);
  for (int k = 0; k < 4; k++) {
    float fk = float(k), i = 2. + fk, R = ringR(i) * 1.22, a = (k < 2 ? .46 : .72) * (mod(fk, 2.) < .5 ? 1. : -1.);
    float age = uA.y - .16 - .09 * fk;
    if (age <= 0.) continue;
    vec2 C = R * vec2(sin(a), -cos(a));
    float tc = dot(C - uEye.xz, rd.xz) / l2;
    if (tc <= 0. || tc > tmax) continue;
    float d = length(uEye.xz + rd.xz * tc - C), y = uEye.y + rd.y * tc, wd = .2 + R * .006;
    float body = step(0., y) * exp(-y / (R * 1.4)) * smoothstep(age * 1400., age * 1100., y);
    vec3 hue = mod(fk, 3.) < .5 ? vec3(2.0, 1.15, .3) : vec3(.3, 1.5, 1.35);
    g += hue * body * (exp(-d * d / (wd * wd)) * .9 + exp(-d / (wd * 5.)) * .2) + vec3(1.6, 2.2, 2.0) * body * step(d, wd * .28);
  }
  return g;
}
vec4 air(vec3 rd, float t) {
  if (uB.w > .5) {
    if (t < 1e4) return vec4(0);
    bool one = uB.w < 1.5;
    vec3 paper = vec3(.965, .925, .83), dark = vec3(.012, .05, .046), amber = vec3(.94, .54, .23);
    vec2 s = vUv * vec2(1280, 720) - vec2(640, 300); float a = atan(s.y, s.x), r = length(s);
    float ln = step(.62, noise(vec2(a * 40., uB.w * 9.)) * .65 + noise(vec2(a * 101., 3.)) * .35) * step(300. + 180. * noise(vec2(a * 17., 1.)), r);
    return vec4(one ? mix(paper, dark, ln) : mix(dark, amber, ln), 1);
  }
  float lit_ = 1. - uA.z;
  // before the clap: one low amber light rising from the left behind her, and a cold pool that her dark robe stands against
  vec3 shaft = vec3(0);
  if (uB.y > 0.) {
    vec2 rel = vec2(vUv.x, 1. - vUv.y) * vec2(1280, 720) - uD.xy, dir = vec2(.66, -.75);
    float along = dot(rel, dir), across = dot(rel, vec2(-dir.y, dir.x)), wd = max(60., 190. + along * .16);
    float streak = noise(vec2(across * .035, along * .004 - uT * .5));
    float beam = smoothstep(wd, wd * .93, abs(across)), core = smoothstep(wd * .45, wd * .4, abs(across + wd * .12));
    shaft = vec3(.2, .09, .012) * beam * (.65 + .7 * streak) + vec3(.17, .09, .015) * core * step(.42, streak);
    float pool = exp(-dot(rel * vec2(.85, 1.2), rel * vec2(.85, 1.2)) / 150000.);
    shaft += vec3(.04, .27, .29) * floor(pool * 4. + fbm(rel * .011 + uT * .05) * .9) / 4.;
    shaft *= uB.y;
  }
  if (t >= 1e4) return vec4(crown(heaven(rd)) + pillars(rd, 1e4) + shaft, 1.);
  float fog = 1. - exp(-max(t - 60., 0.) * .0022);
  vec3 fc = mix(vec3(.004, .022, .03), HAZE * 1.25, lit_);
  vec3 add = pillars(rd, t) + shaft;
  float a = max(fog * .8, .02);
  return vec4(fc + add / a, a);
}`;
