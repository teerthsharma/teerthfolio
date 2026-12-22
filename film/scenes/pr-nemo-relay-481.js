// HALCYON, the stillness form. Beaten on one knee on a floating ring; the heart slows, the flame goes smooth, it walks through
// the comets with its eyes shut, touches twenty-three falling stones on one line, then looks, and the sky is emptied.
import * as H from "../cast/halcyon.js";
import { morph } from "../cast/halcyon-morph.js";
import { back } from "../cast/halcyon-back.js";
import { side } from "../cast/halcyon-side.js";
import { SKY, chips, cracks, hoop, petals, pillar, ringFloor, rock } from "../cast/halcyon-ring.js";
import { comet, stone } from "../cast/halcyon-stones.js";
import { oval, INK } from "../cast/halcyon-rig.js";
import { act, burst, clamp, hash, inCubic, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

export const dur = 18.6;
export const fps = 24;
const PUP = [640, 598]; // the pup in the plates
const HITS = [[1.12, 7], [2.45, 30, 0.22], [7.65, 10], [8.55, 5], [9.15, 5], [9.65, 5], [12.45, 22, 0.3], [13.6, 12], [14.17, 36, 0.35]];

const sky = (F, t, { k = 1, hz = 430, sun = [930, 200], run = 0, clear = 0, cam = {} } = {}) => F.sky("LSKY", { t, k, aa: hz, b: [sun[0], sun[1], run, clear], ...cam });
const full = (P, col, a1 = 1) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col, wob: 0, a1 });
// focus lines: the ink of an impact frame
const rays = (P, x, y, col, inner = 260, n = 46) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + 0.09 * hash(i), r = inner * (0.8 + 0.8 * hash(i + 5)), c = Math.cos(a), s = Math.sin(a); P.line([[x + c * r, y + s * r], [x + c * 1100, y + s * 1100]], [0, 14 + 40 * hash(i + 9)], col, { wob: 0 }); } };
// a shard of far rock or a broken column hanging in the open air
const afar = (P, t, list) => list.forEach(([x, y, r], i) => rock(P, x, y + 7 * Math.sin(t * 0.9 + i * 2), r, i * 5 + 2, { col: "#a487c0", shade: "#7b5f9e", top: "#d9bfe4", ink: "#5b3d7e" }));
const farPillars = (P, list) => list.forEach(([x, y, h, w], i) => pillar(P, x, y, h, w, i + 20, { far: true, col: i % 2 ? "#9b7cbc" : "#ab8cc8" }));
const dark = { col: "#4a2a6b", shade: "#220c3a", rim: "#ff8fcb" };
const contact = (P, x, y, rx) => P.fill(oval(x, y, rx, rx * 0.16, 14), { col: "#35154f", a1: 0.55, soft: rx * 0.12 });

// ---- the wide ring, shared by the first look at it and the last strike
const STANDS = [[235, 530, 190, 26, 1], [395, 478, 120, 19, 2], [885, 478, 250, 22, 3], [1040, 525, 130, 28, 4]];
function arena(P, t, { dim = false, rocks = true } = {}) {
  farPillars(P, [[80, 440, 150, 16], [170, 455, 90, 13], [1120, 430, 190, 20], [1225, 450, 110, 15], [330, 420, 70, 9]]);
  if (rocks) afar(P, t, [[250, 215, 44], [1010, 330, 30], [1180, 190, 56], [90, 300, 22], [430, 130, 16]]);
  ringFloor(P, { cx: 640, cy: 570, rx: 520, ry: 108, dim, shadows: STANDS.map(([x, y, h, w]) => [x, y, w * 1.1, h * 0.8]) });
  for (const [x, y, h, w, s] of STANDS) pillar(P, x, y, h, w, s, dim ? dark : {});
}
const foreground = (P, t, loose = true) => {
  pillar(P, 40, 800, 470, 82, 9, { ...dark, col: "#2c1248", shade: "#160628", tilt: 0.05 });
  pillar(P, 1265, 810, 230, 96, 11, { ...dark, col: "#2c1248", shade: "#160628", tilt: -0.08 });
  if (loose) rock(P, 1150, 118 + 8 * Math.sin(t), 74, 3, { col: "#53336f", shade: "#2e1448", top: "#8a67a6" });
};

// ---- the line of twenty-three: A the nearest stone on screen, V the vanishing point, z its depth 1..7
const depth = (i) => 7 ** (i / 22);
const onLine = (A, V, z) => [V[0] + (A[0] - V[0]) / z, V[1] + (A[1] - V[1]) / z];
function thread(P, A, V, z0, z1) {
  if (z1 <= z0) return;
  const a = onLine(A, V, z0), b = onLine(A, V, z1), q = [a, b];
  P.line(q, [30 / z0, 30 / z1], "#ff77bc", { a1: 0.55, soft: 14, wob: 0 });
  P.line(q, [9 / z0 + 1, 9 / z1 + 1], "#fff6fb", { wob: 0 });
}
function scaffold(P, t, A, V, R, lit) {
  for (let i = 22; i >= 0; i--) {
    const z = depth(i), [x, y] = onLine(A, V, z), age = lit(i), fall = age > 0 ? 0 : 10 * Math.sin(t * 3 + i) / z;
    stone(P, { x, y: y + fall, r: R / z, seed: i + 4, rot: i * 0.9 + (age > 0 ? 0 : t * 0.8), touched: age > 0 ? clamp(age / 0.4, 0.01, 1) : 0 });
  }
}
// flat cel dust with an ink edge, rolling out and thinning
const puff = (P, x, y, r, a, seed = 0) => {
  if (a < 0 || a > 0.5) return;
  const g = r * (0.5 + outCubic(a * 3)), fade = 1 - ramp(0.25, 0.5, a);
  const lobes = [0, 1, 2, 3].map((i) => oval(x + (i - 1.5) * g * 0.62 + 8 * (hash(seed + i) - 0.5), y - g * 0.3 * (1 + (i % 2)) - 40 * a, g * (0.55 + 0.25 * hash(seed + i + 3)) * fade, g * 0.3 * fade, 9));
  // inked first, painted over after: one outline round the whole cloud
  for (const q of lobes) P.fill(q, { col: "#d9bbe4", ink: "#2e1446", inkW: 5 });
  for (const q of lobes) P.fill(q, { col: "#d9bbe4" });
};
// a hard jagged star, for the frame two things meet
const jag = (P, [x, y], r, rot, col, o = {}) => P.fill(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.2832 + rot, d = r * (i % 2 ? 0.42 : 0.75 + 0.5 * hash(i + 3)); return [x + Math.cos(a) * d, y + Math.sin(a) * d, 1]; }), { col, wob: 0, ...o });
// the rock breaking where it struck: a flash, then its faces flying, wider than the body is tall
const debris = (P, a, [x, y]) => {
  if (a < 0 || a > 0.42) return;
  if (a < 0.085) { jag(P, [x, y], 170, 0, "#2e1446"); jag(P, [x, y], 130, 0.16, "#ffd9ee"); jag(P, [x, y], 72, 0.4, "#ffffff"); }
  const d = 70 + 210 * outCubic(a * 2.6), small = 1 - ramp(0.2, 0.42, a);
  for (let i = 0; i < 11; i++) {
    const th = (i / 11) * 6.2832 + 0.3 * hash(i), e = d * (0.6 + 0.6 * hash(i + 4));
    stone(P, { x: x + Math.cos(th) * e, y: y + Math.sin(th) * e * 0.8 + 320 * a * a, r: (14 + 14 * hash(i + 9)) * small, seed: i, rot: a * 9 + i });
  }
  burst(P, a, x, y, 26, 520, "#ffd9ee", 61);
};
// a comet coming down on the floor just left: one lopsided spray of broken stone along its heading and dust hugging the ground
const floorHit = (P, x, y, a, dir, seed) => {
  const f = Math.floor(a * 24 + 1e-6);
  if (f < 0 || f > 10) return;
  if (f < 2) { jag(P, [x + dir * 16, y - 30], 112 + 16 * f, seed + f * 0.3, "#ff77bc", { ink: "#2b0f31", inkW: 5 }); jag(P, [x + dir * 10, y - 22], 66, seed + 0.2, "#fff6fb"); }
  const g = outCubic(f / 10), fade = 1 - ramp(0.55, 1, f / 10);
  // one low cloud of round billows with a flat foot, piled higher along the heading
  if (fade > 0.05) {
    const q = [[x - dir * 90 * (0.4 + g), y + 20, 1]];
    [20, 32, 24, 46, 62, 36].forEach((h, i) => {
      const w = (30 + 18 * hash(seed + i)) * (0.5 + g), px = x + dir * (-76 + 42 * i) * (0.45 + 1.4 * g), top = y + 8 - h * (0.6 + g) * fade;
      q.push([px - dir * w * 0.55, top + 8], [px, top], [px + dir * w * 0.55, top + 8], [px + dir * w * 0.7, top + 22 * fade, 1]);
    });
    P.fill([...q, [x + dir * 190 * (0.45 + g), y + 22, 1]], { col: "#a47cbe", ink: "#2e1446", inkW: 4, shade: "#6c4688", shadeW: 26, rim: "#ffdcef", rimW: 8 });
  }
  for (let i = 0; i < 8; i++) {
    const h = hash(seed + i * 3), vx = dir * (40 + 340 * hash(seed + i * 5 + 2)) * (i % 3 ? 1 : -0.7), up = 30 + 150 * h, u = f / 10, r = (10 + 22 * hash(seed + i * 7)) * fade;
    if (r > 4) stone(P, { x: x + vx * u, y: y - 4 * up * u * (1 - u) - 6, r, seed: i + 30, rot: u * 7 + i });
  }
};

// a touch landing: a four-pointed star
const spark = (P, x, y, age, s) => {
  if (age < 0 || age > 0.22) return;
  const r = s * (0.5 + 2 * outCubic(age / 0.12)) * (1 - ramp(0.1, 0.22, age));
  if (r < 2) return;
  const q = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.2832 + 0.2, d = i % 2 ? r * 0.16 : r; return [x + Math.cos(a) * d, y + Math.sin(a) * d, 1]; });
  P.fill(q, { col: [2.2, 2, 2.2], wob: 0 });
};

// the walk's drawings, and the dark that leaves only her and the comet cores lit
const gait = (s) => Math.round(twos(s) * 12) / 8;
const step = (s) => H.walk(gait(s) % 1);
const night = (P) => full(P, [0.07, 0.02, 0.17], 0.6);
// the step before the one she left, thinning as it is dragged after her, then only its shreds: three drawings
function afterImage(P, t, td, { x, y, k, s0, dir, yaw = 0.26, profile = false }) {
  const n = Math.floor((t - td + 0.12) * 12 + 1e-6);
  if (n < 0 || n > 2) return;
  if (n < 2) {
    const thin = [0.82, 0.48][n], drag = dir * [0.1, 0.34][n], old = s0 - 0.25, o = { x, y, k, t: old, tint: "#f08ad0", alpha: [0.75, 0.5][n] };
    P.with((px, py) => [x + (px - x) * thin + drag * (y - py) + dir * 34 * n, py, thin], () => (profile ? side(P, { ...o, phase: gait(old) }) : H.figure(P, { ...o, pose: step(old), wind: 2.4, yaw })));
  }
  for (let i = 0; i < 9; i++) {
    const h = y - k * (80 + 82 * i), from = x + k * 230 * (hash(i + 3) - 0.5) + dir * (30 + 70 * n + 50 * hash(i)), len = k * (130 + 200 * hash(i + 8)) * [0.6, 1, 0.55][n];
    if (i % 3 !== n) P.line([[from - dir * len, h], [from, h - 3]], [0, k * (26 - 7 * n)], i % 2 ? "#ff9ccb" : "#fff0fa", { a1: 0.85, wob: 0 });
  }
}

// after letting go: sunk under the force of it, then up through it, then held wide. [seconds after the release, pose]
const P_ = H.POSES;
const SINK = { ...P_.over, neck: [628, 596], hip: [646, 940], eL: [392, 640], hL: [262, 690], aL: -1.9, eR: [894, 640], hR: [1026, 690], aR: 1.9 };
const RISE = { ...P_.stand, neck: [640, 404], hip: [640, 772], eL: [380, 520], hL: [236, 452], aL: -1.4, eR: [872, 646], hR: [736, 612], aR: -0.16, gR: "touch", kL: [530, 928], fL: [486, 1088], kR: [756, 928], fR: [802, 1088] };
const WIDE = { ...RISE, neck: [640, 440], hip: [638, 806], eL: [388, 566], hL: [250, 616], aL: -2.0, kL: [496, 932], fL: [432, 1088], kR: [786, 932], fR: [842, 1088] };
// both fists chambered at the hips, elbows out, the knees loaded
const GATHER = { ...P_.power, neck: [640, 500], hip: [640, 872], eL: [414, 690], hL: [508, 792], aL: 2.4, gL: "fist", eR: [866, 690], hR: [772, 792], aR: -2.4, gR: "fist" };
const FOLLOW = [[0, P_.sweep], [0.09, SINK], [0.46, SINK], [0.68, RISE], [0.86, RISE], [1.14, WIDE]];
const follow = (a) => {
  const i = Math.max(1, FOLLOW.findIndex(([at]) => at > a)), j = a >= FOLLOW.at(-1)[0] ? FOLLOW.length - 1 : i;
  const [a0, p0] = FOLLOW[j - 1], [a1, p1] = FOLLOW[j];
  return H.mixPose(p0, p1, outCubic(ramp(a0, a1, a)));
};
// a smear: the path a hand has just swung through, fat where it is now
const swing = (P, q, w) => { P.line(q, [0, w * 0.5, w], "#c4d3f2", { a1: 0.6, soft: 4, wob: 0 }); for (const [d, k] of [[-0.42, 0.14], [0, 0.22], [0.42, 0.12]]) P.line(q.map(([x, y], i) => [x + d * w * (i / 2), y + d * w * (i / 2)]), [0, w * k * 0.6, w * k], "#fff6fb", { wob: 0 }); };
// the twenty-three thrown up into one arch over the sky; i 0..22
const arch = (i, cx = 640, cy = 600, rx = 590, ry = 520) => { const a = (i / 22) * Math.PI; return [cx - rx * Math.cos(a), cy - ry * Math.sin(a)]; };

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its ice. Petals, a bud of light round it, and what stands up out of the light is not a pup
  [0, (F, t) => {
    const k = smooth(0.75, 1.7, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 500, k), zoom: mix(1, 1.75, k) };
    F.sky("PLATE", { t, tex: F.plate(t), a: "#c59bff", aa: 1.0 * smooth(0.95, 1.7, t), b: [PUP[0], PUP[1], 0, 0], ...cam });
    const g = outCubic(ramp(0.82, 0.98, t)), u = Math.floor(ramp(0.98, 1.5, t) * 6) / 6, d = twos(t);
    if (g > 0) F.cels((P) => {
      H.aura(P, { x: PUP[0], y: 690, k: mix(0.08, 0.3, ramp(1.05, 1.45, t)), t, calm: 1, power: g, alpha: 0.75 * ramp(0.95, 1.2, t) });
      P.fill(oval(PUP[0], PUP[1], 110 * g, 96 * g, 16), { col: "#fff0fa", soft: 40, a1: 0.5 * g });
      if (t < 1.5) { contact(P, PUP[0], 668, 70); morph(P, u, { t: d }); }
      else { contact(P, PUP[0], 668, 92); P.with(act(t, { x: PUP[0], foot: 668, top: 310, snap: 4, keys: [[1.5, 0, 0, 0], [1.5, 0, 0.11, 0], [1.66, 0, -0.02, 0]] }), () => H.figure(P, { x: PUP[0], y: 668, k: 0.3, t: d, wind: 2 - 1.2 * ramp(1.46, 1.8, t) })); }
      hoop(P, PUP[0], 668, 60 + 420 * ramp(1.3, 1.75, t), 16 + 110 * ramp(1.3, 1.75, t), 9 * (1 - ramp(1.3, 1.75, t)), "#fff2fa", { a1: ramp(1.44, 1.5, t), front: true });
      petals(P, t, 46, { x: PUP[0], y: 520, rx: 110 + 330 * ramp(0.9, 1.7, t), ry: 260, rise: 340, a1: g });
    }, cam);
    const white = inCubic(ramp(1.64, 1.8, t));
    return { bloom: 0.4 + 0.5 * g, flash: white, flashC: [1, 0.9, 0.96], vig: 0.28 * k, grain: 0.02 * k, fringe: 0.008 * k, sat: 1 + 0.08 * k, knee: 1.05 };
  }],
  // the ring in its empty sky. A comet finds the small figure on it, and the lens is right there when it does
  [1.8, (F, t) => {
    const hit = 2.45, at = [590, 560], close = t >= 2.3, HP = [606, 344];
    const cam = close ? { x: at[0] - 50, y: at[1] - 165, zoom: 1.8 + 0.08 * ramp(2.3, 2.9, t), roll: 0.03 } : { x: 640, y: 370 - 12 * ramp(1.8, 2.3, t), zoom: mix(1.14, 1.04, outCubic(ramp(1.8, 2.3, t))), roll: 0.02 };
    if (t >= hit && t < hit + 0.083) {
      // two tones only; a white gap keeps the comet off the head
      const col = "#3a0f4c", pale = "#ffe9f5", c = [HP[0] + 30, HP[1] - 22];
      F.cels((P) => {
        full(P, pale); rays(P, HP[0], HP[1], col, 170);
        H.figure(P, { x: at[0], y: at[1] + 6, k: 0.2, t: 2.4, pose: H.POSES.recoil, flat: col });
        // the comet's rock, faceted, sunk into the side of the head, its wake behind it
        for (const [o, w, len] of [[-26, 10, 150], [0, 18, 230], [26, 9, 130]]) P.line([[c[0] + 0.68 * o, c[1] + 0.74 * o], [c[0] + 0.74 * len + 0.68 * o, c[1] - 0.68 * len + 0.74 * o]], [w, 0], col, { wob: 0 });
        const q = [[-40, -12], [-18, -38], [16, -40], [40, -14], [34, 22], [6, 40], [-24, 30], [-42, 10]].map(([x, y]) => [c[0] + x, c[1] + y, 1]);
        P.fill(q, { col, ink: pale, inkW: 4, wob: 0 });
        for (const i of [1, 3, 5, 7]) P.line([[c[0] - 4, c[1] - 6], [q[i][0], q[i][1]]], [3.4, 1], pale, { wob: 0 });
        jag(P, HP, 40, 0.3, pale, { ink: col, inkW: 5 });
      }, cam);
      return { bloom: 0, grain: 0.04, vig: 0 };
    }
    sky(F, t, { k: 0.55, sun: close ? [640, 300] : [930, 200], cam: { ...cam, zoom: close ? 1.2 : 1 } });
    F.cels((P) => {
      arena(P, t);
      for (const [x, y, r, s] of [[370, 170, 13, 1], [770, 90, 17, 4], [1110, 300, 11, 6], [170, 90, 10, 2]]) { const u = t - 1.8; comet(P, { x: x - 130 * u, y: y + 120 * u, r, ang: 2.35, len: r * 9, seed: s, t }); }
      if (t < hit) { const u = hit - t; contact(P, at[0], at[1], 46); H.aura(P, { x: at[0], y: at[1], k: 0.2, t, thin: true, power: 0.5 }); P.with(act(t, { x: at[0], foot: at[1], top: at[1] - 230, snap: 4, keys: [[1.8, 0, 0, 0], [1.95, 0.03, 0.08, 0], [2.22, -0.13, -0.02, -0.03]] }), () => H.figure(P, { x: at[0], y: at[1], k: 0.2, t: twos(t), wind: 2, pose: H.mixPose(H.POSES.stand, H.POSES.back, smooth(2.1, 2.3, twos(t))), pitch: -0.34 * smooth(2.0, 2.2, twos(t)), yaw: 0.3 * smooth(2.0, 2.2, twos(t)) })); comet(P, { x: at[0] + 40 + 600 * u, y: at[1] - 250 - 560 * u, r: 26 + 22 * (1 - u), ang: 2.4, len: 300, seed: 9, t }); }
      else {
        const a = t - hit - 0.083, n = Math.min(4, Math.floor(a * 12 + 1e-6));
        const x = at[0] - [16, 52, 92, 118, 130][n], lift = [20, 34, 4, 0, 0][n];
        const pose = [H.POSES.recoil, H.mixPose(H.POSES.recoil, H.POSES.skid, 0.45), H.POSES.skid, H.mixPose(H.POSES.skid, H.POSES.kneel, 0.5), H.POSES.kneel][n];
        cracks(P, at[0], at[1] + 4, 1.2, outCubic(a * 6), 3);
        debris(P, a, HP);
        const r = 40 + 520 * outCubic(a * 2.2);
        hoop(P, at[0], at[1], r, r * 0.22, 16 * (1 - ramp(0.1, 0.4, a)), "#fff4fb", { front: true });
        for (let i = 0; i < 4; i++) puff(P, at[0] + 6 - 40 * i, at[1] + 14, 18 - 2 * i, a - 0.05 * i, i * 7);
        // the skid scored into the stone
        for (const d of [0, 9]) P.line([[at[0] + 10, at[1] + 4 + d], [x + 20, at[1] + 10 + d]], [0, 5, 2], "#1f0c36");
        contact(P, x, at[1] + 10, 54);
        // a settle that dies away, on twos
        const bob = n === 4 ? 7 * Math.cos(twos(t) * 30) * Math.exp(-(a - 0.33) * 8) : 0;
        P.with(act(t, { x, foot: at[1] + 8 - lift, top: at[1] - 230, snap: 4, keys: [[2.5, -0.14, 0, 0], [2.68, 0.07, 0.09, 0], [2.82, 0.02, 0.01, 0]] }), () => H.figure(P, { x, y: at[1] + 8 - lift + bob, k: 0.2, t: twos(t), pose, hurt: 1, wind: 3.6 - 3 * Math.min(0.6, a) }));
      }
      foreground(P, t);
    }, cam);
    return { flash: 1 - smooth(1.8, 2.0, t), flashC: [1, 0.9, 0.96], bloom: 0.45 };
  }],
  // one knee. The flame is torn
  [2.9, (F, t) => {
    const u = ramp(2.9, 4.8, t), cam = { x: 640 - 30 * u, y: 400 - 8 * u, zoom: mix(1.02, 1.14, u), roll: -0.1 }, breathe = Math.sin(t * 3.4);
    sky(F, t, { k: 0, hz: 470, sun: [590, 280], cam: { x: cam.x, y: cam.y, zoom: 1 } });
    F.cels((P) => {
      farPillars(P, [[1000, 480, 170, 22], [1150, 500, 100, 18], [90, 490, 120, 16]]);
      afar(P, t, [[960, 250, 40], [180, 140, 26], [800, 130, 15]]);
      ringFloor(P, { cx: 640, cy: 640, rx: 900, ry: 200, dim: true, shadows: [[1080, 590, 60, 420]] });
      pillar(P, 1080, 590, 330, 56, 5, dark);
      pillar(P, 1215, 660, 130, 48, 6, dark);
      cracks(P, 440, 648, 2.6, 1, 11);
      for (const [x, y, r, s] of [[1180, 10, 30, 3], [820, -60, 16, 8], [1330, 250, 20, 5]]) comet(P, { x: x - 250 * (t - 2.9), y: y + 185 * (t - 2.9), r, ang: 2.5, len: r * 10, seed: s, t });
      P.boil = Math.floor(t * 8) % 3;
      H.aura(P, { x: 430, y: 664, k: 0.46, t, broken: true });
      contact(P, 450, 650, 200);
      // the whole body hangs forward over the planted fist
      const lean = (x, y) => [x + (650 - y) * (0.24 + 0.008 * breathe), y + (650 - y) * 0.05];
      const d = twos(t), rise = smooth(3.15, 3.6, d) * (1 - smooth(3.8, 3.98, d)), fell = smooth(3.85, 4.0, d) * (1 - smooth(4.35, 4.75, d));
      const pose = H.mixPose(H.mixPose(H.POSES.kneel, H.POSES.skid, 0.75 * rise), { ...H.POSES.kneel, neck: [600, 622], eR: [948, 850], hR: [1024, 1040] }, fell);
      P.with(lean, () => P.with(act(t, { x: 420, foot: 646, top: 90, snap: 3.5, breath: 3, keys: [[2.9, 0, 0, 0], [3.2, -0.02, 0.05, 0], [3.4, -0.09, -0.06, -0.02], [3.95, 0.1, 0.09, 0.02], [4.45, 0, 0.01, 0]] }), () => H.figure(P, { x: 400, y: 646, k: 0.52, t: d, pose, hurt: 1, droop: 1, pitch: 0.16 + 0.02 * breathe - 0.5 * rise + 0.22 * fell, roll: 0.08 - 0.16 * rise, yaw: 0.3 * rise, rim: "#ff8fc8", wind: 1.8 })));
      chips(P, 460, 640, 1.3, t);
      pillar(P, 1270, 830, 200, 120, 13, { col: "#26103f", shade: "#12051f", rim: "#ff6fb8", tilt: -0.12 });
    }, cam);
    return { bloom: 0.5, vig: 0.55, tint: [0.92, 0.84, 1], bars: 0.06 };
  }],
  // close on the bowed face: three beats, each slower than the last
  [4.8, (F, t) => {
    const BEATS = [4.86, 5.38, 6.2], u = ramp(4.8, 6.5, t), thump = BEATS.reduce((a, b) => (t >= b ? a + 0.05 * Math.exp(-(t - b) * 11) : a), 0);
    const cam = { x: 680, y: 524, zoom: mix(1.66, 1.92, u) + thump, roll: 0.03 };
    sky(F, t, { k: 0.1 + 0.3 * u, hz: 560, sun: [1010, 300], cam: { x: 690, y: 390, zoom: 1.25 } });
    F.cels((P) => {
      H.aura(P, { t, broken: true });
      BEATS.forEach((b, i) => { const a = t - b; if (a < 0 || a > 0.7) return; const r = 120 + 520 * outCubic(a * 1.4); hoop(P, 618, 440, r, r, 7 * (1 - a / 0.7), i === 2 ? "#fff6fb" : "#ff9ccb", { a1: 1 - a / 0.7 }); });
      const d = twos(t), ease = smooth(6.2, 6.42, d), gasp = smooth(5.38, 5.46, d) * (1 - smooth(5.7, 6.0, d));
      P.with(act(t, { x: 640, foot: 1130, top: 40, snap: 3.5, breath: 2.5, keys: [[4.8, 0, 0, 0], [4.86, 0.025, 0.04, 0], [5.38, -0.03, -0.015, 0], [5.8, 0.02, 0.035, 0], [6.2, -0.008, -0.02, 0]] }), () => H.figure(P, { t: d, pose: H.POSES.kneel, hurt: ease > 0.5 ? 0 : 1, droop: 0.95 - 0.5 * ease, pitch: 0.16 + 0.2 * gasp - 0.2 * ease, roll: -0.1 * gasp, brow: -4 - 3 * ease, rim: "#ff9fd0", wind: mix(1.6, 0.4, u) }));
    }, cam);
    return { bars: 0.11, vig: 0.6, bloom: 0.5, sat: mix(0.82, 1.04, u), tint: [mix(0.84, 1, u), mix(0.78, 1, u), 1] };
  }],
  // it stands; the torn flame closes into one smooth bud
  [6.5, (F, t) => {
    const u = smooth(6.7, 7.65, twos(t, 24)), calm = smooth(6.6, 7.65, t), snap = 7.65, z = mix(0.74, 0.54, outCubic(ramp(6.5, 8.2, t)));
    const cam = { x: mix(760, 880, u), y: mix(640, 580, smooth(6.6, 7.9, t)), zoom: z + (t > snap ? 0.02 * Math.exp(-(t - snap) * 6) : 0), roll: -0.07 };
    sky(F, t, { k: mix(0.05, 0.85, calm), hz: 600, sun: [950, 270], cam: { zoom: 1 } });
    // seen from below: what is low is near, and wide
    const low = (x, y) => { const k = Math.max(0.78, 1 + 0.34 * (y - 700) / 700); return [640 + (x - 640) * k, y, k]; };
    F.cels((P) => {
      for (const [x, y, h, w, s] of [[1420, 1060, 760, 74, 4], [1780, 1150, 620, 130, 5], [1180, 1000, 330, 40, 6]]) pillar(P, x, y, h, w, s, calm > 0.5 ? {} : dark);
      ringFloor(P, { cx: 700, cy: 1190, rx: 1300, ry: 210, thick: 90, dim: calm < 0.5, shadows: [[1420, 1060, 80, 900]] });
      cracks(P, 640, 1140, 2.6, 1, 11);
      P.with(low, () => {
        if (t < 7.2) H.aura(P, { t, broken: true });
        else H.aura(P, { t, calm: smooth(7.25, 7.65, t), power: t < snap ? 0.35 : 1 });
        contact(P, 640, 1178, 260);
        P.with(act(t, { x: 640, foot: 1130, top: 0, keys: [[6.5, 0, 0, 0], [6.7, 0.07, 0.07, 0], [7.25, -0.025, -0.02, 0], [7.55, 0, 0.055, 0], [7.68, 0, -0.035, 0]] }), () => H.figure(P, { t: twos(t), pose: H.mixPose(H.POSES.kneel, H.POSES.stand, u), hurt: 1 - u, wind: mix(2.2, 0.9, calm), rim: "#ffcbe8", brow: -4, yaw: 0.18 * u, pitch: -0.34 * u + 0.16 * (smooth(7.4, 7.55, t) - smooth(7.62, 7.75, t)), under: u }));
      });
      chips(P, 640, 1100, 2.4, t * (1 - calm * 0.8));
      if (t > snap) { const a = t - snap, r = 200 + 1600 * outCubic(a * 1.6); hoop(P, 640, 1130, r, r * 0.2, 26 * (1 - ramp(0.1, 0.55, a)), "#fff4fb", { front: true }); }
      pillar(P, -130, 1260, 820, 150, 2, { col: "#2c1248", shade: "#160628", rim: "#ff8fcb", tilt: 0.06 });
      petals(P, t, 40, { x: 640, y: 560, rx: 900, ry: 700, rise: 130, s: 1.8, a1: smooth(7.6, 7.75, t) });
    }, cam);
    return { bloom: 0.5 + 0.7 * Math.exp(-Math.abs(t - snap) * 7), flash: t >= snap && t < snap + 0.045 ? 0.6 : 0, flashC: [1, 0.92, 0.97] };
  }],
  // it walks, eyes shut, through the rain. Every miss leaves what was there a moment ago
  [8.2, (F, t) => {
    const u = ramp(8.2, 10.1, t), d = twos(t), cam = { x: 640, y: 356, zoom: mix(1.0, 1.07, u), roll: 0.045 };
    // [time, from x, to x, the comet's heading]; the body is gone before the rock arrives
    const DODGE = [[8.55, 640, 370, 2.25], [9.15, 370, 890, 0.9]];
    const xAt = (s) => DODGE.reduce((x, [td, , to]) => mix(x, to, outCubic(ramp(td - 0.17, td - 0.03, s))), 640);
    const yAt = (s) => mix(636, 700, ramp(8.2, 9.38, s)), kAt = (s) => mix(0.41, 0.5, ramp(8.2, 9.38, s));
    sky(F, t, { k: 0.3, hz: 400, sun: [640, 190], cam: { ...cam, zoom: 1, roll: 0 } });
    F.cels((P) => {
      night(P);
      farPillars(P, [[120, 430, 130, 14], [1180, 425, 160, 18], [520, 395, 60, 8], [760, 395, 80, 9]]);
      afar(P, t, [[900, 200, 34], [250, 270, 24], [1120, 120, 20]]);
      ringFloor(P, { cx: 640, cy: 640, rx: 800, ry: 250, dim: true, shadows: [[835, 432, 18, 260], [1015, 505, 34, 340], [1235, 650, 66, 520]] });
      for (const [x, y, h, w, sd] of [[455, 430, 110, 15, 1], [835, 432, 140, 16, 2], [280, 505, 220, 28, 3], [1015, 505, 170, 30, 4], [60, 640, 430, 54, 5], [1235, 650, 360, 58, 6]]) pillar(P, x, y, h, w, sd, dark);
      // the far rain stays in the upper air, over nobody's head
      for (const [x, y, r, sd, v] of [[1060, 30, 18, 6, 300], [200, 10, 14, 8, 260], [720, -60, 12, 12, 330], [1330, 90, 28, 14, 380], [460, -40, 9, 21, 220], [1230, -30, 11, 23, 250]]) comet(P, { x: x - v * (t - 8.2) * 0.5, y: y + v * (t - 8.2) * 0.3, r, ang: 2.6, len: r * 9, seed: sd, t });
      const x = xAt(t), y = yAt(t), k = kAt(t);
      H.aura(P, { x, y, k: k * 0.92, t, thin: true, power: 0.75 });
      for (const [td, from, to, ang] of DODGE) {
        afterImage(P, t, td, { x: from, y: yAt(td - 0.17), k: kAt(td - 0.17), s0: td - 0.17, dir: Math.sign(to - from) });
        const a = t - td - 0.045, c = Math.cos(ang), sn = Math.sin(ang), ty = yAt(td) - 10;
        if (a < 0 && a > -0.6) comet(P, { x: from + c * 1500 * a, y: ty + sn * 1500 * a, r: 44, ang, len: 460, seed: td * 7, t });
        if (a >= 0) { cracks(P, from, yAt(td) + 4, 1.4, outCubic(a * 6), td * 9); floorHit(P, from, yAt(td) + 4, a, Math.sign(c), td * 13); }
      }
      contact(P, x, y + 6, 260 * k);
      const lean = DODGE.reduce((v, [td, from, to]) => v + Math.sign(to - from) * 0.2 * Math.exp(-((t - td + 0.07) ** 2) / 0.006), 0);
      P.with((px, py) => [px + lean * (y - py), py], () => P.with(act(t, { x, foot: y, top: y - 1150 * k, snap: 4, keys: [[8.2, 0.02, 0, 0], [8.38, -0.09, 0.09, 0], [8.58, 0.04, -0.02, 0], [8.98, 0.09, 0.09, 0], [9.18, -0.04, -0.02, 0]] }), () => H.figure(P, { x, y, k, t: d, pose: step(d), roll: lean * 0.5, wind: 1.4, yaw: 0.26 + lean, brow: -4 })));
      rock(P, 130 + 14 * Math.sin(t), 690, 90, 7, { col: "#3c1a5c", shade: "#22093a", top: "#7c4a94" });
    }, cam);
    F.cels((P) => petals(P, t, 26, { x: 640, y: 360, rx: 760, ry: 420, rise: 70, s: 1.1 }));
    return { bloom: 0.45, bars: 0.05 };
  }],
  // in profile, low, walking on as the next one comes down across the foreground
  [9.38, (F, t) => {
    const td = 9.65, d = twos(t), from = 1000, to = 700, pace = 607, left = from - pace * (td - 0.17 - 9.38), u = ramp(9.38, 10.1, t);
    const x = mix(from, to, outCubic(ramp(td - 0.17, td - 0.03, t))) - pace * (d - 9.38), y = 650, k = 0.46;
    const cam = { x: 640, y: 366, zoom: mix(1.03, 1.08, u), roll: -0.03 };
    sky(F, t, { k: 0.25, hz: 560, sun: [960, 240], cam: { zoom: 1 } });
    F.cels((P) => {
      night(P);
      farPillars(P, [[120, 620, 180, 18], [520, 600, 90, 12], [900, 610, 130, 15]]);
      ringFloor(P, { cx: 640, cy: 680, rx: 1100, ry: 160, dim: true });
      pillar(P, 1140, 760, 560, 80, 4, dark);
      pillar(P, 990, 690, 280, 40, 6, dark);
      comet(P, { x: 1500 - 1900 * (t - 9.38), y: -330 + 640 * (t - 9.38), r: 70, ang: 2.82, len: 560, seed: 33, t });
      H.aura(P, { x: x + 20, y, k: k * 0.95, t, thin: true, power: 0.75 });
      afterImage(P, t, td, { x: left, y, k, s0: td - 0.17, dir: -1, profile: true });
      contact(P, x, y + 6, 150);
      P.with(act(t, { x, foot: y, top: y - 560, snap: 4, keys: [[9.38, 0, 0, 0], [9.46, 0.05, 0.05, 0], [9.56, -0.11, -0.01, -0.02], [9.8, -0.02, 0.02, 0]] }), () => side(P, { x, y, k, t: d, phase: gait(d) }));
      const a = t - td - 0.045, c = Math.cos(2.45), sn = Math.sin(2.45);
      if (a >= 0) { cracks(P, left, y + 4, 1.6, outCubic(a * 6), 87); floorHit(P, left, y + 4, a, -1, 4.1); }
      // the one that misses passes close to the lens
      else if (a > -0.6) comet(P, { x: left + c * 1400 * a, y: y - 20 + sn * 1400 * a, r: 62, ang: 2.45, len: 520, seed: 71, t });
      petals(P, t, 20, { x: 640, y: 360, rx: 700, ry: 420, rise: 60, s: 1.4 });
    }, cam);
    return { bloom: 0.45, bars: 0.04, vig: 0.4 };
  }],
  // two fingers, and what falls is pearl
  [10.1, (F, t) => {
    const T = [10.32, 10.6, 10.84], STONES = [[905, 452, 66, 5], [925, 268, 54, 9], [800, 128, 46, 12]], fall = (i) => [STONES[i][0], STONES[i][1] + 42 * Math.min(t - T[i], 0)];
    const near = (i) => [STONES[i][0] - STONES[i][2] * 0.4, STONES[i][1] + STONES[i][2] * 0.1];
    // the tips of the two fingers travel stone to stone: drawn back, swung, touched, carried past
    const at = (i, dx = 0, dy = 0) => [near(i)[0] + dx, near(i)[1] + dy];
    const PATH = [[10.1, [720, 640]], [10.19, [590, 580]], [10.25, [680, 450]], [10.32, at(0)], [10.4, at(0, 66, -18)], [10.5, at(0, -50, 96)], [10.56, at(0, -20, -150)], [10.6, at(1)], [10.67, at(1, 56, -40)], [10.75, at(1, -70, 100)], [10.8, at(2, -30, 130)], [10.84, at(2)], [10.92, at(2, 30, -56)], [11.0, at(2, 6, -12)]];
    const tipAt = (s) => { const j = PATH.findIndex(([w]) => w > s); if (j < 0) return PATH.at(-1)[1]; if (!j) return PATH[0][1]; const [a, p] = PATH[j - 1], [b, q] = PATH[j], g = smooth(a, b, s); return [mix(p[0], q[0], g), mix(p[1], q[1], g)]; };
    const now = twos(t, 24), tip = tipAt(now), was = tipAt(now - 0.07), mid = tipAt(now - 0.035), x = 360, y = 1150;
    const body = act(t, { x, foot: y, top: 30, snap: 5, keys: [[10.1, 0, 0, 0], [10.14, -0.06, 0.05, 0], [10.24, 0.06, -0.01, 0], [10.44, -0.04, 0.04, 0], [10.53, 0.05, -0.015, 0], [10.7, -0.05, 0.04, 0], [10.79, 0.04, -0.03, 0]] });
    // the arm aims where the bend of the body will carry it back onto the stone
    const off = body(tip[0], tip[1]), pose = H.reach(H.POSES.stand, "R", [640 + 2 * tip[0] - off[0] - x, 1130 + 2 * tip[1] - off[1] - y]);
    const cam = { x: 640 + 30 * ramp(10.1, 11, t), y: 352, zoom: mix(1.03, 1.13, ramp(10.1, 11, t)), roll: -0.07 };
    sky(F, t, { k: 0.85, hz: 600, sun: [1000, 250], cam: { x: cam.x, y: cam.y, zoom: 1.15 } });
    F.cels((P) => {
      farPillars(P, [[80, 690, 420, 44], [1180, 660, 330, 50], [640, 640, 130, 18]]);
      afar(P, t, [[1180, 110, 40], [110, 210, 30], [640, 60, 18]]);
      pillar(P, 1190, 800, 300, 70, 8, dark);
      H.aura(P, { x, y, t, thin: true, power: 0.7 });
      if (Math.hypot(tip[0] - was[0], tip[1] - was[1]) > 80) swing(P, [was, [mid[0] - (tip[1] - was[1]) * 0.18, mid[1] + (tip[0] - was[0]) * 0.18], tip], 78);
      P.with(body, () => H.figure(P, { x, y, t: twos(t), pose, yaw: 0.34 + (tip[0] - 760) / 900, pitch: -0.04 + (tip[1] - 320) / 1100, roll: (tip[0] - 760) / 2400, brow: -4, wind: 1.4, rim: "#ffe0f0" }));
      STONES.forEach((_, i) => { if (i && t > T[i - 1]) { const a = fall(i - 1), g = outCubic(ramp(T[i - 1], T[i], t)); P.line([a, [mix(a[0], fall(i)[0], g), mix(a[1], fall(i)[1], g)]], [9, 7], "#fff6fb", { wob: 0 }); } });
      STONES.forEach(([, , r, s], i) => { const q = fall(i); stone(P, { x: q[0], y: q[1], r, seed: s, rot: Math.min(t, T[i]) * 1.4 + i, touched: t < T[i] ? 0 : clamp((t - T[i]) / 0.35, 0.01, 1) }); });
      T.forEach((tt, i) => spark(P, near(i)[0], near(i)[1], t - tt, 40));
      petals(P, t, 22, { x: 640, y: 360, rx: 700, ry: 420, rise: 40, s: 1.3 });
    }, cam);
    return { bloom: 0.55, bars: 0.08 };
  }],
  // one unbroken line, side on: the lens runs beside the walk, then draws back and all twenty-three are there to count
  [11.0, (F, t) => {
    const k = 0.34, feet = 730, X = (i) => 220 + 84 * i, Y = (i) => feet - 630 * k - 1.4 * i, when = (i) => 11.14 + 0.82 * (i / 22);
    const idx = (s) => 22 * ramp(11.14, 11.96, s), phase = (s) => (s - 11.14) / 0.25;
    // the step that reaches with the left hand walks closer, so the arm can cross the chest
    const behind = (s) => 164 + 12 * Math.sin(3.1416 * phase(s));
    const wx = (s) => X(idx(s)) - behind(s) - 260 * Math.max(0, 11.14 - s);
    const cam = { x: wx(t) + 215, y: 505, zoom: mix(1.36, 1.12, ramp(11.6, 12.0, t)), roll: -0.02 };
    sky(F, t, { k: 0.75, hz: 470, sun: [470, 300], cam: { zoom: 1 } });
    // far stone, moving slower than the ground
    F.cels((P) => {
      farPillars(P, Array.from({ length: 11 }, (_, i) => [60 + 230 * i + 90 * hash(i), 600, 90 + 110 * hash(i + 4), 10 + 9 * hash(i + 8)]));
      afar(P, t, [[500, 190, 26], [960, 130, 40], [1500, 220, 22], [1900, 150, 32]]);
    }, { x: 640 + (cam.x - 640) * 0.28, y: 400, zoom: 1 });
    F.cels((P) => {
      // the causeway
      P.fill([[-900, 668, 1], [3400, 668, 1], [3400, 1500, 1], [-900, 1500, 1]], { col: "#341856", col2: "#1a0a30", grad: [0, 700, 0, 1000], step: 80, wob: 0 });
      P.line([[-900, 668], [3400, 668]], [9, 9], "#f0a8d8", { wob: 0, step: 80 });
      P.line([[-900, 744], [3400, 744]], [4, 4], "#6a3c8a", { wob: 0, step: 80 });
      for (let i = -4; i < 20; i++) { const x = 180 * i; P.line([[x, 672], [x - 60, 744]], [3, 4], "#6a3c8a", { wob: 0 }); P.line([[x - 100, 748], [x - 280, 1000]], [4, 7], "#4a2568", { wob: 0 }); }
      for (let i = 0; i < 23; i++) P.fill(oval(X(i) - 10, 690, 24, 6, 8), { col: t >= when(i) ? "#c4579c" : "#0e0420", a1: 0.8, step: 40 });
      const x = wx(t), tip = [X(idx(t)), Y(idx(t))];
      let pose = { ...H.walk(gait(t) % 1), sw: 84 };
      if (t > 11.1) pose = H.reach(pose, t > 11.14 && Math.floor(phase(t)) % 2 ? "L" : "R", [640 + (tip[0] - 12 - x) / k, 1130 + (tip[1] - feet) / k]);
      H.aura(P, { x, y: feet, k, t, thin: true, power: 0.75 });
      contact(P, x, feet + 4, 100);
      P.line([[X(0), Y(0)], [X(22), Y(22)]], [3, 3], "#d9a8e8", { a1: 0.7, wob: 0 });
      if (t > 11.14) { const q = [[X(0), Y(0)], tip]; P.line(q, [22, 22], "#ff77bc", { a1: 0.6, soft: 12, wob: 0 }); P.line(q, [7, 7], "#fff6fb", { wob: 0 }); }
      for (let i = 0; i < 23; i++) { const age = t - when(i); stone(P, { x: X(i), y: Y(i) + (age > 0 ? 0 : 6 * Math.sin(t * 3 + i)), r: 28, seed: i + 4, rot: i * 0.9 + (age > 0 ? 0 : t * 0.8), touched: age > 0 ? clamp(age / 0.4, 0.01, 1) : 0 }); }
      H.figure(P, { x, y: feet, k, t: twos(t), pose, yaw: 0.3, brow: -4, wind: 2 });
      if (t > 11.14 && t < 11.98) spark(P, tip[0] - 4, tip[1] - 3, 0.05, 11);
      petals(P, t, 24, { x: cam.x, y: 420, rx: 900, ry: 460, rise: 50 });
    }, cam);
    return { bloom: 0.45, bars: 0.05 };
  }],
  // from low behind: one arm swung up, and the twenty-three leave their line for one arch over the whole sky. It locks
  [12.0, (F, t) => {
    const lock = 12.45, a = t - lock, d = twos(t), cam = { x: 640, y: mix(384, 360, outCubic(ramp(12.0, 12.45, t))), zoom: 1.07 - 0.05 * outCubic(ramp(12.15, 12.45, t)) + (a > 0 ? 0.03 * Math.exp(-a * 8) : 0), roll: -0.035 };
    sky(F, t, { k: mix(0.2, 0.55, ramp(lock, 12.7, t)), hz: 600, sun: [640, 330], run: a > 0 ? 80 + 1300 * outCubic(a * 1.6) : 0, clear: a > 0 ? 0.45 * (1 - ramp(0.2, 0.45, a)) : 0, cam: { zoom: 1 } });
    F.cels((P) => {
      farPillars(P, [[150, 640, 210, 24], [330, 628, 110, 14], [960, 628, 120, 15], [1150, 645, 240, 28]]);
      ringFloor(P, { cx: 640, cy: 730, rx: 900, ry: 140, dim: true });
      // the far columns are sheared by the lock
      for (const [px, h, s] of [[70, 300, -1], [1215, 360, 1]]) { const g = outCubic(ramp(lock + 0.03, lock + 0.4, t)); pillar(P, px, 700, h * 0.55, 44, 21 + s, dark); P.with((qx, qy) => { const c = Math.cos(0.5 * g * s), n = Math.sin(0.5 * g * s), ox = qx - px, oy = qy - (700 - h * 0.55); return [px + ox * c - oy * n + s * 90 * g, 700 - h * 0.55 + ox * n + oy * c + 60 * g * g]; }, () => pillar(P, px, 700 - h * 0.55 - 10, h * 0.5, 38, 31 + s, dark)); if (a > 0) burst(P, a, px, 700 - h * 0.55, 14, 420, "#ffd9ee", 80 + s); }
      const spot = (i, s) => { const g = outCubic(ramp(12.14 + 0.16 * (i / 22), lock, s)), from = [110 + 48 * i, 500 - 1.5 * i], to = arch(i); return [mix(from[0], to[0], g), mix(from[1], to[1], g) - 90 * Math.sin(Math.PI * g), g]; };
      if (a > 0) {
        const q = Array.from({ length: 23 }, (_, i) => arch(i)), w = 1 + 1.4 * Math.exp(-a * 7);
        P.line(q, [30 * w, 40 * w, 30 * w], "#ff77bc", { a1: 0.6, soft: 18, wob: 0 });
        P.line(q, [8 * w, 12 * w, 8 * w], "#fff6fb", { wob: 0 });
        for (const lag of [0, 0.1]) if (a > lag) { const r = 200 + 900 * outCubic((a - lag) * 2); hoop(P, 640, 600, r, r * 0.88, 30 * (1 - ramp(0.1, 0.45, a - lag)), "#fff4fb"); }
      }
      for (let i = 0; i < 23; i++) {
        const [px, py, g] = spot(i, t), r = mix(22, (34 + 30 * Math.abs(Math.cos((i / 22) * Math.PI))) * (0.75 + 0.55 * hash(i + 2)), g) * (a > 0 ? 1 + 0.25 * Math.exp(-a * 10) : 1);
        const fade = 1 - ramp(0.04, 0.16, t - 12.14 - 0.16 * (i / 22)), lag = 0.02 + 0.06 * hash(i + 11);
        if (g > 0 && fade > 0 && hash(i + 7) > 0.3) P.line([spot(i, t - lag).slice(0, 2), spot(i, t - lag / 2).slice(0, 2), [px, py]], [0, r * 0.2, r * (0.3 + 0.4 * hash(i + 13))], "#ff9ccb", { a1: fade * (0.25 + 0.4 * hash(i + 17)), wob: 0 });
        stone(P, { x: px, y: py, r, seed: i + 4, rot: i * 0.9 + (a > 0 ? 0 : t * 6), touched: 1 });
        if (a > 0 && i % 4 === 1) spark(P, px, py - r * 0.5, a, 34);
      }
      // [the near arm, the far arm, lean, crouch]: held low, the fast drawing, past the top, settled
      const n = d < 12.16 ? 0 : d < 12.24 ? 1 : d < 12.36 ? 2 : 3;
      const armR = [[[905, 620], [905, 815], 3.4], [[935, 500], [1085, 440], 1.5], [[905, 345], [985, 160], 0.4], [[915, 365], [1015, 195], 0.55]][n];
      const armL = [[[375, 620], [375, 815], 2.9], [[400, 600], [330, 720], 3.7], [[350, 530], [235, 600], 4.3], [[362, 545], [250, 625], 4.2]][n];
      const x = 640, y = 712, k = 0.43, S = ([px, py]) => [x + (px - 640) * k, y + (py - 1130) * k];
      H.aura(P, { x, y, k: 0.46, t, calm: 1, power: a > 0 ? 1.2 : 0.7 });
      contact(P, x, y + 4, 170);
      if (d >= 12.16 && d < 12.34) swing(P, [S([920, 840]), S([1200, 640]), S(armR[1])], 62);
      P.with(act(t, { x, foot: y, top: y - 520, snap: 4, keys: [[12.0, 0, 0, 0], [12.01, -0.07, 0.11, 0], [12.17, 0.07, -0.05, 0], [12.45, 0.03, 0.03, 0], [12.6, 0, 0, 0]] }), () => back(P, { x, y, k, t: d, wind: a > 0 ? 3.2 - 3 * Math.min(0.6, a) : 1.2, armR, armL }));
      petals(P, t, 34, { x: 640, y: 380, rx: 760, ry: 420, rise: 120, s: 1.3 });
    }, cam);
    return { bloom: 0.45 + 0.6 * (a > 0 ? Math.exp(-a * 7) : 0), flash: a >= 0 && a < 0.042 ? 0.5 : 0, flashC: [1, 0.93, 0.97], bars: 0.04, vig: 0.4 };
  }],
  // the feet, set. What the stones felt goes out along the floor
  [12.9, (F, t) => {
    const a = t - 12.9, cam = { x: 640, y: 372 - 14 * a, zoom: 1.0 + 0.12 * outCubic(a * 3), roll: -0.09 };
    sky(F, t, { k: 0.45, hz: 330, sun: [640, 250], cam: { zoom: 1 } });
    F.cels((P) => {
      farPillars(P, [[110, 350, 130, 16], [260, 340, 70, 10], [1060, 345, 110, 13], [1200, 355, 170, 20]]);
      const sweep = Array.from({ length: 23 }, (_, i) => arch(i, 640, 390, 600, 340));
      P.line(sweep, [5, 7, 5], "#fff6fb", { wob: 0 });
      sweep.forEach(([px, py], i) => stone(P, { x: px, y: py, r: 22 + 16 * hash(i + 2), seed: i + 4, rot: i * 0.9 + a, touched: 1 }));
      ringFloor(P, { cx: 640, cy: 600, rx: 1100, ry: 260, thick: 90 });
      for (const lag of [0, 0.12, 0.24]) { const g = a - lag; if (g > 0) { const r = 90 + 1900 * outCubic(g * 1.4); hoop(P, 480, 620, r, r * 0.2, 30 * (1 - ramp(0.1, 0.55, g)), "#fff6fb", { front: true }); } }
      // the floor breaks before the flame stands on it, so no crack shows between her feet
      cracks(P, 480, 626, 1.7, outCubic(a * 5), 4);
      H.aura(P, { x: 480, y: 624, k: 0.42, t, thin: true, power: 0.8 });
      contact(P, 480, 626, 180);
      const low = (px, py) => { const g = 1 + 0.26 * (py - 420) / 700; return [480 + (px - 480) * g, py, g]; };
      P.with(low, () => P.with(act(t, { x: 480, foot: 620, top: 140, snap: 4, keys: [[12.9, 0, 0, 0], [12.91, 0.03, 0.11, 0], [13.1, -0.02, -0.02, 0]] }), () => H.figure(P, { x: 480, y: 620, k: 0.43, t: twos(t), pose: H.mixPose(H.POSES.stand, H.POSES.power, outCubic(a * 4)), wind: 2.2 - 3 * a, rim: "#ffcbe8", pitch: -0.14 })));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) puff(P, 480 + s * (170 + 150 * i + 420 * outCubic(a * 2)), 668 + 8 * i, 60 - 12 * i, a - 0.06 * i, s * 5 + i);
      chips(P, 480, 660, 1.4, t);
      petals(P, 12.9, 30, { x: 640, y: 360, rx: 700, ry: 400, rise: 40, s: 1.5 });
    }, cam);
    return { bloom: 0.45, bars: 0.1, vig: 0.45 };
  }],
  // stillness. Then the eyes
  [13.3, (F, t) => {
    const openAt = 13.56, open = ramp(openAt, openAt + 0.1, t), cam = { x: 644, y: 250 + 14 * open, zoom: mix(2.9, 3.25, smooth(12.9, 13.56, t)) + 0.55 * outCubic(ramp(openAt, 13.75, t)) };
    sky(F, Math.min(t, 13.0) + Math.max(0, t - openAt) * 3, { k: mix(0.75, 0.25, smooth(12.9, 13.45, t)) + 0.75 * open, hz: 640, sun: [640, 260], cam: { x: 640, y: 300, zoom: 1.3 } });
    F.cels((P) => {
      H.aura(P, { t: open > 0 ? t : 13, calm: 1, power: 1 + 0.4 * open });
      P.with(act(t, { x: 640, foot: 1130, top: 40, snap: 4, breath: 1.6, keys: [[13.3, 0, 0, 0], [13.34, 0.006, 0.022, 0]] }), () => H.figure(P, { t: open > 0 ? twos(t) : 0.5, open, brow: mix(-4, 5, open), pitch: -0.04 * open, glow: 1 + 0.25 * open + 0.7 * Math.exp(-Math.max(0, t - openAt - 0.1) * 5) * open, wind: open > 0 ? 2.6 : 0.15, rim: "#fff0f8" }));
    }, cam);
    if (open > 0) F.sky("SPEED", { t, a: "#fff2fa", aa: 0.85 * (1 - ramp(13.7, 13.95, t)), b: [640, 340, 0.42, 0], blend: "over" });
    return { bars: mix(0.11, 0.13, open), bloom: 0.6 + 0.8 * open, flash: t >= openAt + 0.04 && t < openAt + 0.085 ? 0.85 : 0, flashC: [1, 0.92, 0.97], vig: mix(0.55, 0.3, open), zoomBlur: 0.09 * Math.exp(-Math.max(0, t - openAt) * 9) * (t > openAt) };
  }],
  // the ring of air behind it runs out and takes everything in the sky with it
  [13.95, (F, t) => {
    const go = 14.17, at = [640, 712];
    if (t < 14.03) {
      F.cels((P) => { full(P, "#2c0b45"); rays(P, 640, 420, "#ffe9f5", 330, 34); hoop(P, 640, 420, 300, 300, 40, "#ffe9f5"); H.figure(P, { x: 640, y: 660, k: 0.36, t: 14, pose: GATHER, flat: "#ffe9f5", line: "#ff77bc" }); });
      return { bloom: 0, vig: 0, grain: 0.04 };
    }
    // one held drawing of the full sky, then it goes. The lens is on the floor and close
    const a = Math.max(0, t - go), run = t < go ? 0 : 1350 * outCubic(a / 1.2) + 20, cam = { x: 640, y: mix(372, 360, outCubic(a / 1.3)), zoom: mix(1.1, 1.0, outCubic(a / 1.2)), roll: -0.05 };
    const O = [640, 420], reached = (dist) => go + 1.2 * (1 - Math.cbrt(1 - Math.min(0.98, dist / 1350)));
    sky(F, t, { k: 0.05 + 0.95 * ramp(0, 0.7, a), hz: 520, sun: O, run, clear: ramp(0, 0.05, a), cam: { ...cam, zoom: 1 } });
    F.cels((P) => {
      P.with((x, y) => [x, y + 76], () => arena(P, t, { rocks: false }));
      for (let i = 0; i < 26; i++) {
        const x = 30 + ((i * 397) % 1220) + 40 * (hash(i) - 0.5), y = -10 + 390 * hash(i + 70), r = 14 + 30 * hash(i + 90) ** 2, age = t - reached(Math.hypot(x - O[0], y - O[1])), dir = Math.atan2(y - O[1], x - O[0]);
        if (t < go || age < 0) { if (i % 3) comet(P, { x, y, r, ang: Math.atan2(O[1] + 80 - y, O[0] - x), len: r * 8, seed: i, t: go }); else rock(P, x, y, r * 2, i, { col: "#46206a", shade: "#220c3a", top: "#a05cb8" }); continue; }
        // broken into big inked pieces that the ring shoves out of the picture
        burst(P, age, x, y, 8, 340, "#fff6fb", i * 29);
        for (let j = 0; j < 4; j++) {
          const th = dir + (j - 1.5) * 0.34, d = (500 + 420 * hash(i * 5 + j)) * outCubic(age * 1.1), R = r * (0.7 + 0.8 * hash(i + j * 11)) * (1 - 0.5 * ramp(0.3, 1.1, age)), turnA = age * 6 * (hash(i + j) - 0.5) + j;
          if (age > 1.1) continue;
          const q = [0, 1.7, 3.1, 4.6].map((o, n) => [x + Math.cos(th) * d + Math.cos(turnA + o) * R * (n % 2 ? 0.55 : 1.15), y + Math.sin(th) * d + Math.sin(turnA + o) * R * (n % 2 ? 0.55 : 1.15), 1]);
          P.fill(q, { col: j % 2 ? "#5a2c7a" : "#8b4ca8", ink: INK, inkW: 3, shade: "#2f1248", shadeW: R * 0.5, rim: "#ffd9ee", rimW: 4 });
          P.line([[x + Math.cos(th) * d * 0.6, y + Math.sin(th) * d * 0.6], [q[0][0], q[0][1]]], [0, R * 0.3], "#ff9ccb", { a1: 0.7 * (1 - ramp(0.2, 0.8, age)) });
        }
      }
      // the wall of air: a thick rose band with a pearl inner face, inked on both edges
      if (t >= go) for (const [lag, w] of [[0, 1], [0.3, 0.55]]) {
        const g = a - lag;
        if (g <= 0) continue;
        const r = 90 + 1100 * outCubic(g / 1.25), W = w * (40 + 60 * outCubic(g * 3)) * (1 - ramp(0.8, 1.3, g));
        if (W < 2) continue;
        for (let i = 0; i < 44; i++) { const th = (i / 44) * 6.2832 + hash(i), r0 = r + W * 0.3, r1 = r0 + W * (0.9 + 2.2 * hash(i + 8)), c = Math.cos(th), s = Math.sin(th) * 0.82; P.line([[O[0] + c * r0, O[1] + s * r0], [O[0] + c * r1, O[1] + s * r1]], [W * 0.3, 0], i % 3 ? "#ff77bc" : "#fff6fb", { wob: 0 }); }
        hoop(P, O[0], O[1], r, r * 0.82, W + 14, INK);
        hoop(P, O[0], O[1], r, r * 0.82, W, "#ff77bc");
        hoop(P, O[0], O[1], r - W * 0.24, (r - W * 0.24) * 0.82, W * 0.5, "#fff6fb");
        hoop(P, at[0], at[1], r * 1.1, r * 0.2, W * 0.5, "#ffd9ee", { front: true });
      }
      H.aura(P, { x: at[0], y: at[1], k: 0.52, t, calm: 1, power: t < go ? 0.7 : 1.2 });
      contact(P, at[0], at[1] + 4, 190);
      const d = twos(t), since = Math.max(0, d - go), breathe = since > 1.14 ? 1 : 0;
      const pose = t < go ? H.mixPose(H.POSES.power, GATHER, outCubic(ramp(14.02, 14.09, t))) : follow(since);
      // wide lens from below: what is low is near
      const low = (x, y) => { const g = 1 + 0.34 * (y - 420) / 700; return [640 + (x - 640) * g, y, g]; };
      const S = ([px, py]) => [at[0] + (px - 640) * 0.53, at[1] + (py - 1130) * 0.53];
      P.with(low, () => {
        // the two arcs the hands swung out of the gather
        if (t >= go && since < 0.09) { swing(P, [S([668, 650]), S([520, 330]), S(P_.sweep.hL)], 74); swing(P, [S([606, 690]), S([880, 350]), S(P_.sweep.hR)], 74); }
        P.with(act(t, { x: at[0], foot: at[1], top: at[1] - 640, snap: 4, keys: [[14.03, 0, 0, 0], [14.05, -0.02, 0.07, 0], [14.17, 0, -0.04, 0], [14.3, 0.02, 0.04, 0], [14.66, -0.03, -0.035, 0], [15.0, 0.015, 0.01, 0]] }), () => H.figure(P, { x: at[0], y: at[1] + 6 * breathe * Math.sin(t * 9), k: 0.53, t: d, pose, open: 1, brow: 15, set: true, glow: 1.6, pitch: t < go ? 0.08 : -0.12 - 0.15 * (since > 0.05 && since < 0.45 ? 1 : 0), wind: t < go ? 0.4 : 2 + 4.5 * Math.cos(since * 10) * Math.exp(-since * 0.9), rim: "#fff0f8" }));
      });
      foreground(P, t, false);
      if (t >= go) {
        // broken stone going past the lens
        for (const [dx, dy, r, s] of [[-1, -0.5, 96, 2], [1, -0.62, 76, 5], [-0.9, 0.55, 62, 8], [1, 0.4, 108, 11], [0.34, -1, 46, 13]]) {
          const u = outCubic((a - 0.04) / 1.5), far = 200 + 700 * u;
          if (u > 0) stone(P, { x: O[0] + dx * far, y: O[1] + dy * far * 0.8, r: r * (0.6 + u), seed: s, rot: a * 3 + s });
        }
        petals(P, t, 44, { x: 640, y: 380, rx: 200 + 700 * outCubic(a), ry: 200 + 260 * outCubic(a), rise: 120, s: 1.2, avoid: [640, 340, 120] });
      }
    }, cam);
    return { bloom: t < go ? 0.35 : a < 0.083 ? 0.6 : 0.25, flash: t >= go && a < 0.042 ? 0.2 : 0, flashC: [1, 0.92, 0.97], vig: 0.2 };
  }],
  // after: an empty sky, one line of pearl across it, and the one who drew it
  [15.45, (F, t) => {
    const u = ramp(15.45, 16.6, t), cam = { x: 640 + 26 * u, y: 360 - 10 * u, zoom: mix(1.0, 1.07, u) }, A = [96, 118], V = [700, 338];
    sky(F, t, { k: 1, hz: 470, sun: V, run: 3000, clear: 1, cam: { ...cam, zoom: 1 } });
    F.cels((P) => {
      farPillars(P, [[130, 500, 120, 14], [430, 486, 60, 8], [1180, 496, 150, 18]]);
      ringFloor(P, { cx: 640, cy: 700, rx: 760, ry: 190, shadows: [[190, 640, 44, 300]] });
      pillar(P, 190, 640, 210, 34, 3, {});
      thread(P, A, V, 1, depth(22));
      scaffold(P, t, A, V, 36, () => 9);
      const g = (t * 1.1) % 1, [gx, gy] = onLine(A, V, 7 ** (1 - g));
      spark(P, gx, gy, 0.09, 6 + 24 * g);
      pillar(P, 1290, 790, 420, 74, 17, { col: "#2c1248", shade: "#160628", rim: "#ff9fd0" });
      H.aura(P, { x: 930, y: 668, k: 0.45, t, thin: true, power: 0.8 });
      contact(P, 930, 670, 140);
      const d = twos(t), n = d < 15.8 ? 0 : d < 15.9 ? 1 : d < 16.0 ? 2 : 3;
      const armL = [[[362, 470], [246, 340], 5.3], [[352, 530], [236, 540], 4.6], [[392, 600], [316, 708], 3.8], [[414, 588], [384, 716], 3.48]][n];
      P.with(act(t, { x: 930, foot: 668, top: 130, breath: 2, keys: [[15.45, -0.04, 0, 0], [15.75, -0.055, -0.01, 0], [15.95, 0.02, 0.05, 0], [16.3, 0, 0.012, 0]] }), () => back(P, { x: 930, y: 668, k: 0.45, t: d, wind: 1.1, armL }));
      petals(P, t, 30, { x: 640, y: 360, rx: 700, ry: 420, rise: 34, s: 1.3 });
    }, cam);
    return { bloom: 0.55, bars: 0.07 };
  }],
  // daylight. The figure stands on the ice, folds into light, and is the pup again
  [16.6, (F, t) => {
    const a = t - 16.6, shrink = smooth(0.24, 0.98, a), back2 = smooth(0.5, 1.18, a), d = twos(t);
    const cam = { x: mix(PUP[0], 640, back2), y: mix(500, 360, back2), zoom: mix(1.75, 1, back2) };
    F.sky("PLATE", { t, tex: F.plate(Math.max(0, a - 0.6)), aa: 0, ...cam });
    if (a < 1.18) F.cels((P) => {
      if (a < 0.22) { H.aura(P, { x: PUP[0], y: 690, k: 0.3, t, calm: 1, power: 1 }); contact(P, PUP[0], 668, 92); P.with(act(t, { x: PUP[0], foot: 668, top: 310, snap: 4, keys: [[16.6, 0, 0, 0], [16.66, 0, -0.04, 0], [16.76, 0, 0.1, 0]] }), () => H.figure(P, { x: PUP[0], y: 668, k: 0.3, t: d, wind: 0.8 })); }
      else {
        const u = Math.max(0, 8 - Math.floor(ramp(0.22, 0.98, a) * 9)) / 9;
        H.aura(P, { x: PUP[0], y: mix(690, 660, shrink), k: mix(0.3, 0.07, shrink), t, calm: 1, power: 1 - shrink, alpha: 0.75 });
        P.fill(oval(PUP[0], PUP[1], 110 * shrink, 96 * shrink, 16), { col: "#fff0fa", soft: 40, a1: 0.4 * (1 - shrink) });
        contact(P, PUP[0], 668, 70);
        // the last drawings before the pup shrink onto its footprint, so the change is not a swap of sizes
        const q = u > 0.1 ? clamp((0.55 - u) / 0.44) : 0, sx = 1 - 0.3 * q, sy = 1 - 0.42 * q;
        P.with((px, py) => [PUP[0] + (px - PUP[0]) * sx, 650 + (py - 650) * sy, sy], () => morph(P, u, { t: d }));
      }
      // strips of plum cloth, white rope and pearl hair lift off the body and blow away as petals
      for (let i = 0; i < 16; i++) {
        const g = a - 0.2 - 0.032 * i;
        if (g < 0 || g > 0.4) continue;
        const s = i % 2 ? 1 : -1, y0 = 650 - 9 * i - (i % 3 === 2 ? 120 : 0) * (i > 9), px = PUP[0] + s * (30 + 520 * g * g + 130 * g), py = y0 - 260 * g - 180 * g * g, L = (i % 3 === 2 ? 34 : 24) * (1 - g / 0.42), th = s * (0.6 + g * 6) + i;
        const c = Math.cos(th), n = Math.sin(th), q = [[px - c * L, py - n * L, 1], [px - n * L * 0.6, py + c * L * 0.6], [px + c * L * 0.8 - n * L * 0.3, py + n * L * 0.8 + c * L * 0.3], [px + c * L * 0.6, py + n * L * 0.6, 1], [px + n * L * 0.35, py - c * L * 0.35]];
        P.fill(q, { col: ["#c96aae", "#ff9fd0", "#fff6fb"][i % 3], ink: "#8c3a78", inkW: 1.8 });
        P.line([[PUP[0] + s * 20, y0 - 20], [(PUP[0] + px) / 2, py + 24], [px, py]], [0, 4, 0], "#fff0fa", { a1: 0.9 * (1 - g / 0.42) });
      }
      const r = 40 + 520 * outCubic((a - 0.94) * 2.4);
      if (a > 0.94) hoop(P, PUP[0], 660, r, r * 0.26, 9 * (1 - ramp(0.94, 1.18, a)), "#fff2fa");
      petals(P, t, 40, { x: PUP[0], y: 480, rx: 120 + 560 * ramp(0.2, 1.1, a), ry: 300, rise: 200, a1: 1 - ramp(0.8, 1.16, a), avoid: a < 0.45 ? [PUP[0], 425, 62] : undefined });
    }, cam);
    const gone = smooth(0.3, 1.18, a);
    return { flash: 0.85 * (1 - smooth(0, 0.12, a)), flashC: [1, 0.93, 0.97], bloom: 0.7 * (1 - gone), vig: 0.2 * (1 - gone), grain: 0.02 * (1 - gone), fringe: 0.006 * (1 - gone), sat: 1, knee: 1.05 };
  }],
];

export async function load(F) {
  await F.loadPlates("pr-nemo-relay-481");
  F.shader("LSKY", SKY);
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 16.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, bloom: 0.45, vig: 0.28, grain: 0.02, knee: 0.95, ...SHOTS[i][1](F, t) });
}
