// The red-dream film's shots, in film time: the sleepers on the black ice, the pup's eyes, the old ghost, his seal, the moon that opens,
// the one dream, the count, the cut, and home. Part one is two-meteors-film.js; the ghost is drawn by the same hand.
import { burst, clamp, hash, inCubic, outBack, outCubic, ramp, slash, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { flat, LOOK, motes, oval, rays, SHEET } from "./hero-kit.js";
import { lowkey } from "./hoard-aura.js";
import * as R from "./red-dream-folk.js";
import { SKULL, turn } from "./seal-head.js";
import * as S from "./two-meteors-seal.js";

const NIGHT = "#0a0618", RED_SHADE = "#1a0210";
const STILL = { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1 };
const COLD = [0.8, 0.84, 1.02], COLD_PALE = [0.88, 0.9, 1.04];

const ice = (F, t, { cam = {}, wave = [640, 360, 0, 0], stars = 1 } = {}) => F.sky("RD_ICE", { t, b: wave, aa: stars, ...cam });
const night = (F, t, { red = 0, up = 1, at = [640, 250, 420], cam = {} } = {}) => F.sky("RD_NIGHT", { t, a: [0, 0, 0], aa: red, b: [...at, 0], k: up, ...cam });
const moonSky = (F, t, { at = [640, 350, 320], spin = 0, open = 0, red = 0, lid = 0, cloud = 1, cam = {} } = {}) => F.sky("RD_MOON", { t, a: [lid, cloud, 0], aa: red, b: [...at, spin], k: open, ...cam });

// the mane and the ends of the hair rise off him; the face stays where it is
const lift = (k, t) => (x, y) => {
  const w = clamp((Math.hypot((x - 640) / 165, (y - 245) / 190) - 0.85) / 0.85) ** 1.5;
  return [x + k * w * (20 * Math.sin(t * 5.2 + y * 0.021 + x * 0.013) + (x - 640) * 0.12), y - k * w * (70 + 0.55 * Math.max(0, y - 190) + 12 * Math.sin(t * 7 + x * 0.031))];
};
const hero = (P, t, { up = 0, body = true, ...o } = {}) => { if (body) S.body(P); P.with(lift(up, t), () => S.head(P, { t: twos(t), wind: 2 + 3 * up, ...o })); };
const shadowOf = (P, t, o = {}) => hero(flat(P, o.col ?? NIGHT), t, o);

const edged = (P, t, put, up, rim) => { for (const [dx, dy, col] of [[-5, -3, rim], [5, -3, rim], [0, -6, rim], [0, 0, "#05030f"]]) P.with((x, y) => { const q = put(x, y); return [q[0] + dx, q[1] + dy, q[2]]; }, () => shadowOf(P, t, { up, col })); };

// the heads of the place's own little seals in the plate: each gets a dream of its own
const HEADS = [[397, 396], [447, 431], [502, 454], [611, 440], [668, 441], [729, 462], [817, 434], [903, 374], [849, 312]];
const ringCam = (t) => { const u = smooth(0.25, 2.2, t), v = inCubic(ramp(2.3, 2.7, t)); return { x: mix(mix(640, 646, u), 651, v), y: mix(mix(360, 392, u), 506, v), zoom: mix(mix(1, 1.1, u), 2.1, v) }; };
export function ring(F, t) {
  const cam = ringCam(t);
  F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...cam });
  F.cels((P) => HEADS.forEach(([x, y], i) => {
    const v = outBack(ramp(0.45 + 0.1 * ((i * 4) % 9), 0.85 + 0.1 * ((i * 4) % 9), t)), k = 0.75 + 0.4 * ramp(300, 462, y), side = x > 650 ? 1 : -1;
    if (v > 0) R.dream(P, x + 14 * side, mix(y - 10, y - 68 * k, v), 33 * k * v, i, { t, tail: [-0.55 * side, 1.3] });
  }), cam);
  return { ...STILL, zoomBlur: 0.12 * inCubic(ramp(2.45, 2.7, t)), bars: 0.085 * smooth(0.5, 1.2, t) };
}
export function eyes(F, t) {
  const snap = t >= 3.4, u = ramp(2.7, 3.9, t), squeeze = smooth(3.02, 3.34, t), cam = { x: 660.5, y: 534, zoom: mix(10, 11.4, outCubic(u)) * (snap ? 1 + 0.08 * (1 - outCubic(ramp(3.4, 3.7, t))) : 1), roll: -0.035 };
  ice(F, t, { cam, wave: [640, 360, 2600, 0.55 * ramp(3.4, 3.6, t)] });
  F.cels((P) => R.pupHead(P, { fine: true, t: twos(t), open: snap ? mix(0.55, 1, outBack(ramp(3.4, 3.55, t))) : 0, red: snap ? 1 : 0, fierce: squeeze }), cam);
  if (snap) F.cels((P) => { const a = 1 - ramp(3.4, 3.75, t); for (const s of [0, 1]) { const x = 640 + (s ? 1 : -1) * 250, y = 306; P.line([[x - 340, y + (s ? 6 : -6)], [x, y], [x + 340, y + (s ? -6 : 6)]], [0, 16 * a + 2, 0], [2.6, 0.3, 0.25], { add: 1, soft: 8, wob: 0 }); } });
  return { ...LOOK, bars: 0.14, bloom: 0.4, zoomBlur: 0.12 * Math.exp(-Math.max(0, t - 3.4) * 14) * snap + 0.06 * (1 - smooth(2.7, 2.9, t)), flash: snap ? 0.75 * Math.exp(-(t - 3.4) * 13) : 0, flashC: [1, 0.12, 0.1] };
}
export function change(F, t) {
  if (t < 4.35) {
    const u = ramp(3.9, 4.35, t), crouch = smooth(3.9, 4.18, t), go = inCubic(ramp(4.18, 4.35, t)), cam = { x: 662, y: 520, zoom: mix(3.1, 3.6, u) };
    ice(F, t, { cam, wave: [662, 590, 700 * outCubic(u), 0.9] });
    F.sky("RD_AURA", { t, a: [1.1, 0.03, 0.07], b: [662, 594, 80 + 70 * u, 40 + 210 * u], k: smooth(3.9, 4.05, t), blend: "over", ...cam });
    F.cels((P) => {
      P.with((x, y) => [662 + (x - 662) * (1 + 0.14 * crouch - 0.3 * go), 590 + (y - 590) * (1 - 0.18 * crouch + 0.7 * go)], () => R.pup(go > 0.4 ? flat(P, "#ffe0d8") : P, { t, red: 1, fierce: 1, open: 0.8 }));
      for (let i = 0; i < 26; i++) { const v = (hash(i) + t * 1.9) % 1, x = 662 + 170 * (hash(i + 9) - 0.5), y = 600 - 210 * v; P.line([[x, y], [x + 3 * Math.sin(i), y - 8 - 14 * u]], [0, 2.4, 0], [2.0, 0.4, 0.3], { a1: u, wob: 0 }); }
    }, cam);
    return { ...LOOK, bloom: 0.6, flash: go * go, flashC: [1, 0.9, 0.86], zoomBlur: 0.12 * go };
  }
  const f = Math.floor((t - 4.35) * 24 + 0.01);
  if (f < 4) {
    F.cels((P) => { P.fill(SHEET, { col: f % 2 ? NIGHT : "#e8101c", wob: 0 }); rays(P, 640, 330, 64, 300 + 40 * f, f % 2 ? "#e8101c" : "#ffd9c8", f * 9, 0.022); P.fill(oval(640, 300, 330 + 30 * f, 330 + 30 * f, 48), { col: f % 2 ? "#e8101c" : "#fff0e6", wob: 0 }); });
    F.cels((P) => shadowOf(P, t, { up: 1.25, col: f % 2 ? "#fff0e6" : NIGHT }), { x: 640, y: mix(230, 290, f / 3), zoom: mix(1.32, 1.05, f / 3) });
    return { bloom: 0.15, vig: 0, grain: 0.05, bars: 0.085 };
  }
  const u = ramp(4.52, 5.9, t), cam = { x: 640, y: mix(318, 292, outCubic(u)), zoom: mix(1.02, 1.16, outCubic(u)), roll: 0.025 };
  night(F, t, { at: [640, 270, 390], up: 1, red: 0.12, cam });
  F.sky("RD_AURA", { t, a: [0.14, 0.24, 0.95], b: [640, 780, 390, 700 * outBack(ramp(4.5, 4.95, t))], k: 0.75, blend: "over", ...cam });
  F.cels((P) => hero(P, t, { up: mix(1.15, 0.6, outCubic(u)), open: mix(0.34, 0.72, smooth(4.72, 4.86, t)), yaw: 0.1 - 0.05 * u, pitch: -0.1, roll: 0.035, dy: 3 }), cam);
  return { ...LOOK, zoomBlur: 0.1 * Math.exp(-(t - 4.52) * 11), flash: 0.7 * Math.exp(-(t - 4.52) * 12), flashC: [1, 0.85, 0.8] };
}
export function seal(F, t) {
  const hit = 6.36, f = Math.floor((t - hit) * 24 + 0.01), held = t >= hit - 1e-6, wind = smooth(5.9, 6.2, t), go = inCubic(ramp(6.22, hit, t)), u = ramp(hit, 7.3, t);
  const gap = held ? 0 : mix(mix(250, 340, wind), 0, go), drop = held ? 0 : mix(mix(30, 70, wind), 0, go), tilt = held ? 0 : mix(0.3, 0.55, wind) * (1 - go);
  const back = { x: 640, y: mix(338, 330, u), zoom: mix(1.28, 1.4, u) }, cam = { x: 640, y: 372 - 14 * u, zoom: mix(1, 1.09, outCubic(u)) };
  if (f === 0 || f === 1) {
    F.cels((P) => { P.fill(SHEET, { col: f ? NIGHT : "#fff2ec", wob: 0 }); rays(P, 640, 360, 70, 250 + 60 * f, f ? "#ff2a22" : NIGHT, f * 13 + 3, 0.02); const ink = f ? "#fff2ec" : NIGHT, paper = f ? NIGHT : "#fff2ec"; for (const s of [-1, 1]) { P.with((x, y) => [x, y + 122, 1], () => R.flipper(flat(P, ink), s, { cross: 1 })); for (let k = 0; k < 3; k++) { const x = 640 + s * (22 + 32 * k), y = 392 + 15 * k * k + 8 * k; P.fill([[x - 10, y + 14], [x + s * 2, y - 16, 1], [x + 10, y + 12]], { col: paper, wob: 0 }); P.line([[x, y + 30], [x - s * 3, y + 150]], [5, 0], paper, { wob: 0 }); } } P.line([[640, 378], [640, 720]], [7, 9], paper, { wob: 0 }); });
    return { bloom: 0.2, vig: 0, grain: 0.05, bars: 0.085 };
  }
  night(F, t, { at: [640, 110, 300], up: held ? 1 : 0.25, red: 0.25 + 0.3 * u });
  if (held) F.sky("RD_AURA", { t, a: [0.9, 0.03, 0.08], b: [640, 760, 420, 690 * outBack(ramp(hit, 6.6, t))], k: 0.9, blend: "over" });
  F.cels((P) => hero(P, t, { up: held ? 0.5 + 0.35 * outBack(ramp(hit, 6.7, t)) : 0.3, open: held ? mix(0.3, 0.8, smooth(6.85, 6.98, t)) : 0.5, pitch: -0.04, dy: 3 }), back);
  F.cels((P) => P.fill(SHEET, { col: "#04010e", a1: 0.3, wob: 0 }));
  F.cels((P) => {
    if (held) {
      P.fill(oval(640, 480, 250, 250, 40), { col: [1.0, 0.06, 0.06], add: 1, soft: 170, a1: 0.5, wob: 0 });
      for (const k of [0, 0.42]) { const a = (t - hit) * 1.15 - k; if (a > 0 && a < 1) P.line(Array.from({ length: 49 }, (_, i) => [640 + (120 + 640 * outCubic(a)) * Math.cos(i * 0.1309), 440 + (90 + 480 * outCubic(a)) * Math.sin(i * 0.1309)]), [13 * (1 - a), 13 * (1 - a)], [2.4, 0.5, 0.35], { wob: 0 }); }
      }
  });
  F.cels((P) => {
    for (const s of [-1, 1]) {
      const at = (x, y) => { const c = Math.cos(s * tilt), n = Math.sin(s * tilt), X = x - 640, Y = y - 540; return [640 + s * gap + X * c - Y * n, 662 + drop + X * n + Y * c, 1]; };
      if (go > 0.15 && !held) for (let i = 0; i < 7; i++) { const y = 290 + 46 * i; P.line([[640 + s * (gap + 90), y + drop], [640 + s * (gap + 250 + 130 * hash(i)), y + drop + 26]], [9, 0], [1.6, 1.1, 1.3], { a1: 0.8, wob: 0 }); }
      P.with(at, () => R.flipper(P, s, { cross: held ? outBack(ramp(hit + 0.05, 6.62, t)) : 0 }));
    }
    if (held) { const a = t - hit; P.fill(oval(640, 322, 26 + 12 * Math.sin(t * 20), 26 + 12 * Math.sin(t * 20), 16), { col: [2.2, 0.5, 0.35], add: 1, soft: 36, a1: 0.45, wob: 0 }); burst(P, a, 640, 400, 26, 900, "#ffb0a0", 4); }
  }, cam);
  motes(F, t, [2.0, 0.3, 0.25], held ? 70 : 20);
  return { ...LOOK, bloom: 0.55, bars: 0.085, zoomBlur: 0.05 * go * !held };
}
const LEDGE = [[-80, 800, 1], [-80, 722, 1], [170, 700, 1], [300, 716, 1], [430, 672, 1], [520, 690, 1], [590, 652, 1], [700, 650, 1], [762, 684, 1], [880, 668, 1], [1010, 712, 1], [1180, 694, 1], [1360, 726, 1], [1360, 800, 1]];
export function moon(F, t) {
  const u = ramp(7.3, 10, t), red = smooth(7.85, 8.6, t), open = ramp(8.45, 9.55, t), cam = { x: 640, y: mix(372, 356, outCubic(u)), zoom: mix(0.92, 1.055, u) };
  moonSky(F, t, { at: [640, 336, 332], spin: t * 0.55, open, red, cam });
  F.cels((P) => {
    P.fill(LEDGE, { col: "#05030f", rim: mix(0, 1, red) > 0.5 ? "#ff3a30" : "#7f9cff", rimW: 5, rimDir: [0, -1], ink: "#05030f", inkW: 4 });
    const small = (x, y) => [640 + (x - 640) * 0.34, 618 + (y - 235) * 0.34, 0.34];
    edged(P, t, small, 0.35 + 0.75 * red, red > 0.5 ? [1.4, 0.16, 0.12] : [0.5, 0.65, 1.2]);
    for (let i = 0; i < 30; i++) { const v = (hash(i) + (t - 7.3) * (0.1 + 0.2 * hash(i + 3))) % 1, x = 1280 * hash(i + 11), y = 700 - 640 * v, r = 2 + 6 * hash(i + 5) ** 2; if (red > hash(i + 9)) P.fill([[x - r, y, 1], [x + r * 0.3, y - r * 1.5, 1], [x + r, y + r * 0.4, 1]], { col: "#12020a", ink: "#ff3a30", inkW: 1.6, wob: 0 }); }
  }, cam);
  const rings = [8.45, 8.66, 8.86, 9.07].reduce((s, a) => s + (t >= a ? Math.exp(-(t - a) * 12) : 0), 0);
  return { ...LOOK, knee: 0.93, bloom: 0.55 + 0.25 * rings, bars: 0.07, vig: 0.45, zoomBlur: 0.035 * rings, flash: 0.9 * (1 - smooth(7.3, 7.55, t)) + 0.1 * rings, flashC: [1, 0.5, 0.45] };
}
const AHEAD = [[300, 330, 0.72], [500, 300, 0.66], [705, 318, 0.7], [905, 296, 0.65], [1070, 345, 0.75], [210, 455, 0.98], [430, 425, 0.92], [850, 432, 0.92], [1075, 478, 1.02]].map(([x, y, k], i) => ({ x, y, k, i, flip: x > 640 ? 1 : -1 }));
export function fall(F, t) {
  const u = ramp(10, 10.75, t), front = 1500 * u ** 1.3, cam = { x: 640, y: mix(350, 372, u), zoom: mix(1.0, 1.06, u) };
  const reached = (s) => clamp((front - Math.hypot(s.x - 640, (s.y - 60 * s.k + 180) * 2.1)) / 160);
  ice(F, t, { cam, wave: [640, -180, front + 1, 1] });
  F.cels((P) => {
    for (let i = 0; i < 9; i++) { const x = 110 + 135 * i + 50 * hash(i), a = smooth(0, 0.5, ramp(10, 10.45, t) - 0.3 * hash(i + 4)); P.fill([[640 + (x - 640) * 0.25, -100], [640 + (x - 640) * 0.3 + 26, -100], [x + 70, mix(-60, 640, a)], [x - 40, mix(-60, 640, a)]], { col: [1.0, 0.05, 0.06], add: 1, soft: 36, a1: 0.3 + 0.2 * hash(i), wob: 0 }); }
    for (const s of AHEAD) { const k = reached(s); R.sleeper(P, s.x, s.y, s.k * 1.15, s.i, { t, flip: s.flip, tint: k * 0.55 }); R.dream(P, s.x + 12 * s.flip, s.y - 112 * s.k, 40 * s.k, s.i, { t, red: k, tail: [-0.5 * s.flip, 1.3] }); }
  }, cam);
  F.cels((P) => shadowOf(P, t, { up: 0.55, col: "#07030f", rim: "#ff3a30" }), { x: 640, y: 30, zoom: 0.56 });
  return { ...LOOK, bloom: 0.55, flash: 0.85 * Math.exp(-(t - 10) * 9), flashC: [1, 0.2, 0.18] };
}
function taken(F, t, { t0, t1, i, flip, red0, grow }) {
  const u = ramp(t0, t1, t), red = smooth(red0, red0 + 0.3, t), r = smooth(red0 + 0.1, grow, t), x = 640 - 165 * flip, y = 548, k = 3.9, D = [640 + 195 * flip, 238], cam = { x: mix(640, 640 + 24 * flip, u), y: mix(372, 356, u), zoom: mix(1.0, 1.08, outCubic(u)), roll: 0.02 * flip };
  ice(F, t, { cam, wave: [640, -180, 2600, 1] });
  F.cels((P) => {
    R.mirrored(P, y + 4, 0.2, (M) => R.sleeper(M, x, y, k, i, { t, flip, tint: 0.5 * red }));
    R.thread(P, D[0] + 40 * flip, -60, D[0], mix(-60, D[1] - 120, outCubic(ramp(t0, red0, t))), { t, i, w: 5 });
    R.roots(P, x, y, k * 0.94, r, i, "back");
    R.sleeper(P, x, y, k, i, { t, flip, tint: 0.5 * red });
    R.roots(P, x, y, k * 0.94, r, i, "front");
    R.dream(P, D[0], D[1], 142 * (1 + 0.1 * Math.exp(-Math.max(0, t - red0 - 0.2) * 9) * (red > 0.6)), i, { t, red, tail: [-0.95 * flip, 1.15] });
  }, cam);
  motes(F, t, [1.9, 0.2, 0.2], 36);
  return { ...LOOK, bloom: 0.6, flash: 0.35 * (t > red0 + 0.2) * Math.exp(-Math.max(0, t - red0 - 0.2) * 11), flashC: [1, 0.15, 0.12] };
}
export const one = (F, t) => taken(F, t, { t0: 10.75, t1: 11.65, i: 0, flip: 1, red0: 11.02, grow: 11.62 });
export const two = (F, t) => taken(F, t, { t0: 11.65, t1: 12.15, i: 1, flip: -1, red0: 11.74, grow: 12.12 });

const rows = [[282, 0.74, 35, [185, 370, 548, 735, 915, 1095]], [426, 1.04, 48, [255, 458, 650, 842, 1040]], [614, 1.44, 64, [215, 495, 785, 1062]]];
const ALL = rows.flatMap(([y, k, r, xs], row) => xs.map((x, j) => ({ x, y: y + 16 * (hash(j + row * 9) - 0.5), k, r, row, flip: (j + row) % 2 ? 1 : -1 }))).map((s, i) => ({ ...s, i }));
const TRUE = [8]; // the one dream left lit: fifteen sleepers, one shared answer, fourteen must be false
const DARK = ALL.filter((s) => !TRUE.includes(s.i)).sort((a, b) => a.x - b.x).map((s) => s.i);
const top = (s) => [s.x + 12 * s.flip, s.y - 104 * s.k];
function field(P, t, { red, grow, cut = () => 0, out = () => 0, lit = () => 0 }) {
  for (const row of [0, 1, 2]) {
    const here = ALL.filter((s) => s.row === row);
    for (const s of here) { const [x, y] = top(s); if (cut(s) < 1) R.thread(P, mix(640, x, 0.42), -120, x, y - s.r * 0.7, { t, i: s.i, cut: cut(s), at: 0.52 + 0.14 * hash(s.i), w: 1.8 + row }); }
    for (const s of here) {
      const [x, y] = top(s), k = red(s), g = grow(s);
      R.mirrored(P, s.y + 2 * s.k, 0.2, (M) => R.sleeper(M, s.x, s.y, s.k * 1.12, s.i, { t, flip: s.flip, tint: k * 0.45 }));
      R.roots(P, s.x, s.y, s.k, g, s.i, "back"); R.sleeper(P, s.x, s.y, s.k * 1.12, s.i, { t, flip: s.flip, tint: k * 0.45 }); R.roots(P, s.x, s.y, s.k, g, s.i, "front");
      R.dream(P, x, y, s.r, s.i, { t, red: k, out: out(s), lit: lit(s), tail: [-0.5 * s.flip, 1.3] });
    }
  }
}
export function all(F, t) {
  const u = ramp(12.15, 13.4, t), cam = { x: 640, y: mix(392, 336, smooth(12.15, 13.4, t)), zoom: mix(1.1, 1.0, outCubic(u)) };
  ice(F, t, { cam, wave: [640, -180, 2600, 1] });
  F.cels((P) => {
    P.fill(oval(640, -230, 330, 330, 48), { col: [1.3, 0.1, 0.09], add: 1, soft: 130, a1: 0.8, wob: 0 });
    field(P, t, { red: (s) => smooth(12.15, 12.35, t - 0.035 * ((s.i * 7) % 15) + 0.3 * (s.i > 1)), grow: (s) => clamp(0.35 + 0.75 * ramp(12.15, 12.95, t) + 0.1 * hash(s.i) - 0.1) });
  }, cam);
  motes(F, t, [1.9, 0.2, 0.2], 70);
  return { ...LOOK, bloom: 0.6 };
}
// the face under the cap of hair, split down the nose
const seam = [[640, 108, 1], [636, 160], [646, 232], [636, 300], [650, 360], [640, 900, 1]];
const half = [...seam, [1400, 900, 1], [1400, 176, 1], [770, 172, 1], [738, 130], [690, 112]];
const other = [...seam, [-200, 900, 1], [-200, 176, 1], [508, 172, 1], [542, 130], [590, 112]];
export function count(F, t) {
  const u = ramp(13.4, 15.1, t), n = Math.min(5, Math.floor(clamp(t - 13.55, 0, 9) / 0.2)), look = [[-7, -1], [-5, 0], [-2, 1], [1, 1], [4, 0], [0, 0]][t < 13.55 ? 0 : n];
  const cam = { x: mix(640, 624, u), y: mix(262, 242, u), zoom: mix(1.62, 1.9, outCubic(u)), roll: -0.025 }, o = { yaw: 0.06 - 0.04 * u, pitch: -0.07, dy: 3 };
  moonSky(F, t, { at: [236, 178, 140], spin: 6 + t * 0.4, open: 1, red: 1, cloud: 0.8, cam: { zoom: 1 + 0.04 * u } });
  F.cels((P) => {
    S.body(lowkey(P, [0.72, 0.6, 0.7]));
    hero(lowkey(P, [0.92, 0.74, 0.76], [1, 0.84, 0.84]), t, { up: 0.34, body: false, open: 0.66, ripple: 1, look, ...o });
    P.with(turn(o), () => {
      P.fill(half, { clip: SKULL, col: "#0a0314", a1: 0.7, wob: 2 });
      P.fill(other, { clip: SKULL, col: [0.82, 0.0, 0.02], add: 0.4, a1: 0.52, wob: 2 });
      P.line([[512, 190], [506, 250], [512, 320], [548, 366], [600, 388]], [0, 9, 9, 6, 0], [2.2, 0.2, 0.16], { wob: 0 });
    });
  }, cam);
  F.cels((P) => {
    const D = [[150, 560], [262, 470], [176, 344], [1108, 372], [1030, 486], [1130, 590]];
    D.forEach(([x, y], i) => { const a = t - 13.55 - 0.2 * i, on = a >= 0 ? Math.exp(-a * 5) : 0; R.dream(P, x, y + 5 * Math.sin(t * 2 + i), 34 + 10 * on, i, { t, red: 1, lit: on, tail: [0, 0.9] }); if (a >= 0 && a < 0.4) P.line(Array.from({ length: 29 }, (_, j) => [x + (40 + 90 * a) * Math.cos(j * 0.2244), y + (36 + 80 * a) * Math.sin(j * 0.2244)]), [4, 4], [2.4, 0.9, 0.7], { a1: 1 - a / 0.4, wob: 0 }); });
  });
  motes(F, t, [1.9, 0.22, 0.2], 40);
  return { ...LOOK, bloom: 0.5, flash: 0.5 * Math.exp(-(t - 13.4) * 14), flashC: [1, 0.2, 0.18] };
}
export function flick(F, t) {
  const wind = outCubic(ramp(15.1, 15.34, t)), go = ramp(15.38, 15.46, t), f = Math.floor((t - 15.46) * 24 + 0.01);
  if (f >= 0 && f < 4) {
    F.cels((P) => { P.fill(SHEET, { col: f % 2 ? NIGHT : "#fff2ec", wob: 0 }); rays(P, 640, 360, 70, 190 + 80 * f, f % 2 ? "#ff2a22" : NIGHT, f * 11, 0.018); slash(P, 0.03 + 0.04 * f, 640, 360, -0.3, 1900, 34, [2.6, 0.12, 0.16]); });
    return { bloom: 0.25, vig: 0, grain: 0.05, bars: 0.085 };
  }
  night(F, t, { red: 0.9, up: 0.6, at: [640, 250, 380] });
  F.cels((P) => hero(lowkey(P, [0.96, 0.78, 0.8], [1, 0.86, 0.86]), t, { up: 0.55 + 0.2 * go, open: 0.72, ripple: 1, pitch: -0.05, yaw: mix(0.04, -0.14, go), roll: -0.05 * go, dy: 3 }), { x: 640, y: 268, zoom: 1.34 + 0.06 * go });
  const a = mix(mix(0.15, 0.55, wind), -1.5, go ** 1.5), px = mix(mix(930, 985, wind), 250, go), py = mix(mix(700, 590, wind), 430, go);
  const at = (x, y) => { const c = Math.cos(a), s = Math.sin(a), X = (x - 705) * 1.25, Y = (y - 540) * 1.3; return [px + X * c - Y * s, py + X * s + Y * c, 1.25]; };
  F.cels((P) => {
    if (go > 0 && f < 0) for (let i = 0; i < 4; i++) P.line(Array.from({ length: 12 }, (_, j) => { const v = (j / 11) * go; return [mix(985, 250, v), mix(380, 430, v) - (260 - 46 * i) * Math.sin(3.1416 * v)]; }), [0, 30 - 5 * i, 6], i % 2 ? [2.2, 1.4, 1.4] : [2.4, 0.2, 0.2], { a1: 0.85, wob: 2 });
    P.with(at, () => R.flipper(go > 0 && f < 0 ? flat(P, "#d9ccd4", { a1: 0.6 }) : P, 1, { tip: 0 }));
    P.with(at, () => R.flipper(P, 1, { tip: 0 }));
  });
  return { ...LOOK, bloom: 0.5, zoomBlur: 0.07 * go * (f < 0), flash: f >= 4 ? 0.6 * Math.exp(-(t - 15.63) * 14) : 0, flashC: [1, 0.3, 0.25] };
}
export function parted(F, t) {
  const u = ramp(15.65, 17.1, t), lone = smooth(16.55, 16.85, t), one = ALL[TRUE[0]], [ox, oy] = top(one);
  const cam = { x: mix(640, ox, lone), y: mix(mix(352, 366, u), oy + 34, lone), zoom: mix(1.0, 1.07, outCubic(u)) + 0.62 * outCubic(ramp(16.55, 17.1, t)) };
  const fade = smooth(15.95, 16.3, t), when = (s) => 16.15 + 0.034 * DARK.indexOf(s.i);
  ice(F, t, { cam, wave: [640, -180, 2600, 1 - 0.92 * smooth(15.9, 16.6, t)] });
  F.cels((P) => {
    field(P, t, {
      red: () => 1 - fade, grow: (s) => 1 - smooth(15.85 + 0.02 * s.i, 16.35 + 0.02 * s.i, t), cut: (s) => outCubic(ramp(15.72, 16.3, t - 0.012 * Math.abs(s.x - 640) / 100)),
      out: (s) => (TRUE.includes(s.i) ? 0 : smooth(when(s), when(s) + 0.14, t)), lit: (s) => (TRUE.includes(s.i) ? smooth(16.35, 16.75, t) : 0),
    });
    for (const s of ALL) if (!TRUE.includes(s.i)) { const a = t - when(s), [x, y] = top(s); if (a > 0 && a < 0.35) { burst(P, a, x, y, 7, 260 * s.k, "#8a80a8", s.i * 3); P.line(Array.from({ length: 25 }, (_, j) => [x + s.r * (0.8 + 1.6 * a) * Math.cos(j * 0.2618), y + s.r * (0.7 + 1.4 * a) * Math.sin(j * 0.2618)]), [3, 3], "#b8b0d8", { a1: 1 - a / 0.35, wob: 0 }); } }
    if (lone > 0) {
      const col = R.COLS[one.i % R.COLS.length], y = oy - 12 * lone, r = one.r * (1 + 0.55 * outBack(lone));
      P.fill(SHEET, { col: "#03040f", a1: 0.55 * lone, wob: 0 });
      P.fill([[ox - r * 0.7, y], [ox - r * 0.2, -80], [ox + r * 0.2, -80], [ox + r * 0.7, y]], { col, add: 1, soft: 24, a1: 0.45 * lone, wob: 0 });
      for (let i = 0; i < 22; i++) { const a = i * 0.2856 + t * 0.5, R0 = r * 1.35, R1 = r * (1.8 + 1.2 * hash(i) * outCubic(lone)); P.line([[ox + R0 * Math.cos(a), y + R0 * Math.sin(a)], [ox + R1 * Math.cos(a), y + R1 * Math.sin(a)]], [5 * lone, 0], col, { add: 1, soft: 3, wob: 0 }); }
      R.sleeper(P, one.x, one.y, one.k * 1.12 * (1 + 0.12 * lone), one.i, { t, flip: one.flip });
      R.dream(P, ox, y, r, one.i, { t, lit: 0.8, tail: [-0.5 * one.flip, 1.1] });
      const a = t - 16.62;
      if (a > 0 && a < 0.45) P.line(Array.from({ length: 41 }, (_, j) => [ox + r * (1.2 + 4 * a) * Math.cos(j * 0.157), y + r * (1.1 + 3.6 * a) * Math.sin(j * 0.157)]), [5, 5], col, { a1: 1 - a / 0.45, wob: 0 });
    }
    for (let k = 0; k < 2; k++) slash(P, t - 15.65 - 0.03 * k, 640, 200 + 56 * k, -0.13 + 0.03 * k, 1700, 30 - 12 * k, [2.6, 0.2, 0.2]);
  }, cam);
  motes(F, t, [0.8, 0.9, 1.8], 40);
  return { ...LOOK, bloom: 0.6 + 0.2 * lone, flash: 0.8 * Math.exp(-(t - 15.65) * 10) + (t > 16.62 ? 0.3 * Math.exp(-(t - 16.62) * 10) : 0), flashC: [1, 0.9, 0.88] };
}
export function close(F, t) {
  const u = ramp(17.1, 17.75, t), lid = smooth(17.14, 17.58, t), red = 1 - smooth(17.36, 17.72, t), cam = { x: 640, y: 358, zoom: mix(1.02, 0.95, u) };
  moonSky(F, t, { at: [640, 336, 332], spin: 9.4 + (t - 17.1) * 0.2, open: 1 - 0.7 * smooth(17.2, 17.65, t), red, lid, cam });
  F.cels((P) => {
    P.fill(LEDGE, { col: "#05030f", rim: red > 0.5 ? "#ff3a30" : "#7f9cff", rimW: 5, rimDir: [0, -1], ink: "#05030f", inkW: 4 });
    edged(P, t, (x, y) => [640 + (x - 640) * 0.34, 618 + (y - 235) * 0.34, 0.34], 1 - smooth(17.15, 17.7, t), red > 0.5 ? [1.4, 0.16, 0.12] : [0.5, 0.65, 1.2]);
  }, cam);
  return { ...LOOK, bloom: 0.55, bars: 0.07 };
}
// the playable pup's outline in the plate, so the light he turns into is already its size and shape
const PLATE_PUP = [[608, 507], [612, 488], [626, 473], [650, 467], [676, 473], [690, 490], [693, 508], [690, 525], [698, 540], [697, 558], [690, 568], [698, 580], [695, 586], [686, 585], [667, 563], [649, 557], [627, 544], [618, 533], [594, 546], [574, 546], [572, 542], [588, 535], [616, 529]];
export function home(F, t) {
  const a = t - 17.7, s = inCubic(ramp(0.3, 0.68, a)), pop = a - 0.68, k = mix(0.74, 0.2, s), q = 1 - smooth(0.7, 1.1, a);
  F.sky("PLATE", { t, tex: F.plate(t), a: "#14246a", aa: 0.8 * (1 - smooth(0.4, 1.0, a)), b: [650, 525, 0, 0] });
  F.cels((P) => {
    if (pop < 0) {
      P.fill(oval(648, 525 - 40 * (1 - s), 190 * (1 - 0.55 * s), 190 * (1 - 0.55 * s), 32), { col: [0.2, 0.35, 1.2], add: 1, soft: 90, a1: 0.5, wob: 0 });
      if (a > 0.3) for (let i = 0; i < 24; i++) { const v = (hash(i) + t * 2.4) % 1, x = 648 + 250 * (1 - 0.55 * s) * (hash(i + 7) - 0.5), y = 610 - 330 * v; P.line([[x, y], [x, y - 14 - 40 * hash(i + 2)]], [0, 3, 0], [1.2, 1.5, 2.4], { a1: smooth(0.3, 0.45, a) * (1 - v), wob: 0 }); }
      P.with((x, y) => [648 + (x - 640) * k, mix(668, 586, s) + (y - 700) * k, k], () => {
        const o = { up: 0.8 * (1 - outCubic(a / 0.4)), open: mix(0.6, 0.02, smooth(0.08, 0.2, a)), ripple: 1, pitch: 0.05 * smooth(0.1, 0.3, a), dy: 3 };
        hero(a < 0.36 ? P : flat(P, [0.82, 0.9, 1.15]), t, o);
        if (a >= 0.36) hero(R.faint(P, 0.55 * (1 - smooth(0.4, 0.66, a))), t, o);
      });
      return;
    }
    const g = outBack(ramp(0, 0.28, pop));
    if (pop < 0.4) P.fill(PLATE_PUP, { col: [1.15, 1.2, 1.35], a1: 1 - smooth(0.04, 0.4, pop), wob: 0 });
    burst(P, pop, 650, 525, 30, 430, "#bfd8ff", 5);
    if (g < 1) P.line(Array.from({ length: 41 }, (_, i) => [650 + (50 + 190 * g) * Math.cos(i * 0.157), 572 + (14 + 52 * g) * Math.sin(i * 0.157)]), [5 * (1 - g), 5 * (1 - g)], [1.6, 1.8, 2.6], { wob: 0 });
  });
  return { ...STILL, flash: Math.max(0.5 * (1 - smooth(0, 0.1, a)), pop >= 0 ? 0.5 * Math.exp(-pop * 10) * q : 0), flashC: [0.93, 0.95, 1], bloom: 0.75 * q, knee: 0.95, vig: 0.4 * q, grain: 0.028 * q, fringe: 0.004 * q, bars: 0.085 * (1 - smooth(0.5, 0.95, a)) };
}
