// The spawn statue, Droplet: the pup turns to water. A drop falls into a crystal cave where a storm sleeps in glass, grows a body,
// hangs a thousand lenses over a dark plain, brings every ray down at once, gathers memory, files and scheduler into one sphere
// that swallows the frame, and lets go: the pup is back on its spot.
import * as D from "../cast/droplet.js";
import { shoulder } from "../cast/droplet-back.js";
import { bentArm } from "../cast/droplet-body.js";
import { CAVE, DROPS, LENSES, PLAIN, RAYS, SPHERE, TURN, WALL } from "../cast/droplet-air.js";
import { caveBack, caveFront, dais, plain, splash } from "../cast/droplet-places.js";
import { act, burst, hash, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const PUP = [636, 432]; // the pup's middle in the plates
const FR = 1 / 24;
const HY = 520; // the plain's horizon
// the lenses close enough to see working, along a dome that leaves the hero's head clear: x, y, radius
const DOME = [[70, 300, 44], [112, 168, 50], [300, 74, 38], [462, 92, 46], [620, 108, 60], [792, 118, 70], [956, 176, 64], [1088, 282, 54], [1196, 396, 42], [700, 272, 34]];
const HITS = [[1.95, 16], [2.95, 9, 0.5], [4.55, 30, 0.22], [8.45, 9], [12.6, 34, 0.3], [13.05, 20, 0.2], [13.45, 18, 0.2], [13.75, 10]];
const LOOK = { bloom: 0.75, fringe: 0.008, grain: 0.028, vig: 0.32 };

export async function load(F) {
  await F.loadPlates("spawn-seal");
  for (const [n, s] of Object.entries({ CAVE, DROPS, PLAIN, LENSES, RAYS, SPHERE, TURN, WALL })) F.shader(`D_${n}`, s);
}

const cave = (F, t, cam, { shaft = 560, floor = 560, glow = [950, 330], rip = [0, 0, -1], k = 1 } = {}) => F.sky("D_CAVE", { t, a: rip, b: [shaft, floor, ...glow], k, ...cam });
const sky = (F, t, cam, sun = [820, 300], dim = 0, k = 1) => F.sky("D_PLAIN", { t, b: [sun[0], sun[1], HY, dim], k, ...cam });
const lenses = (F, t, cam, unfold, from = [640, 430], sun = [820, 300], k = 1) => F.sky("D_LENSES", { t, k, a: [...from, 0], b: [sun[0], sun[1], HY - 6, unfold], blend: "over", ...cam });
// keep: the share of the background rays drawn; rings: where they land
const rays = (F, t, cam, prog, k = 1, keep = 1, rings = 1) => F.sky("D_RAYS", { t, a: [keep, rings, 0], b: [HY, prog, 700, -260], k, blend: "add", ...cam });
const sphere = (F, t, x, y, R, k = 1) => R > 20 && k > 0 && F.sky("D_SPHERE", { t, b: [x, y, R, k], blend: "over" });
const boilOf = (P, t) => { P.boil = Math.floor(t * 8) % 3; };
const paper = (P, col, a1 = 1) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col, a1, step: 2000, wob: 0 });
// a soft dark behind a figure, so it stands off a busy sky
const dark = (P, x, y, rx, ry, a1 = 0.75) => P.fill(D.ring(x, y, rx, ry, 24), { col: "#07020f", a1, soft: rx * 0.5, step: 40, wob: 0 });
const shadow = (P, x, y, rx) => P.fill(D.ring(x, y, rx, rx * 0.11, 18), { col: "#0e0320", a1: 0.75, soft: 9 });

// a many-pointed glint
function glint(P, x, y, r, col = "#fff4c0", a = 1) {
  if (r <= 0) return;
  P.fill(D.ring(x, y, r * 0.9, r * 0.9, 10), { col, a1: 0.55 * a, add: 1, soft: r * 0.6, wob: 0 });
  for (const [dx, dy] of [[1, 0], [0, 1]]) P.line([[x - dx * r * 2.4, y - dy * r * 2.4], [x, y], [x + dx * r * 2.4, y + dy * r * 2.4]], [0, r * 0.34, 0], [2, 1.9, 1.5], { a1: a, wob: 0 });
}
// ribbons of water winding up round a column
function ribbons(P, t, x, floor, h, wide, k) {
  for (let i = 0; i < 4; i++) {
    const q = Array.from({ length: 12 }, (_, j) => { const u = j / 11, a = u * 8 + i * 1.57 + t * 9; return [x + Math.cos(a) * wide * (0.55 + 0.5 * u) * (1.1 - 0.35 * Math.sin(u * 3)), floor - u * h * k + Math.sin(a) * 26]; });
    const col = ["#b8ffe2", "#ff9cc4", "#ffe08a", "#ffffff"][i];
    P.line(q, [0, 17 * (i < 3 ? 1 : 0.4), 22 * (i < 3 ? 1 : 0.4), 0], col, { a1: 0.92 });
    if (i < 3) P.line(q.map(([a, b]) => [a, b - 6]), [0, 3, 4, 0], "#ffffff");
  }
}
// the hero's flat shape, made of water: a lit rim, a current turning inside it, bubbles rising
function waterBody(P, t, x, y, kx, ky, { flat = null } = {}) {
  const at = (px, py) => [x + (px - 640) * kx, y + (py - 1290) * ky, kx];
  P.with(at, () => {
    if (flat) { for (const q of D.SILHOUETTE) P.fill(q, { col: flat, ink: flat, inkW: 7, step: 14 }); return; }
    for (const q of D.SILHOUETTE) P.fill(q, { col: "#ffffff", ink: D.INK, inkW: 9, step: 14 });
    for (const q of D.SILHOUETTE) P.fill(q, { col: "#d4fff0", col2: "#3fd6ae", grad: [640, 100, 640, 1150], step: 14, rim: "#ffffff", rimW: 16, rimDir: [-0.8, -0.5], shade: "#ff6ea8", shadeW: 40 });
    for (let i = 0; i < 6; i++) { // the current
      const y0 = 320 + i * 150, ph = t * 7 + i * 2.1;
      const q = Array.from({ length: 7 }, (_, j) => [530 + j * 37, y0 + 56 * Math.sin(ph + j * 0.9) - j * 9]);
      P.line(q, [0, 16, 19, 0], i % 2 ? "#ff86b4" : "#2fbf9c", { a1: 0.65, step: 16 });
      P.line(q.map(([a, b]) => [a, b - 20]), [0, 8, 9, 0], "#ffffff", { step: 16 });
    }
    for (let i = 0; i < 14; i++) { const u = (hash(i) + t * (0.7 + 0.5 * hash(i + 3))) % 1; D.lens(P, 540 + 200 * hash(i + 5), 1000 - 800 * u, 8 + 22 * hash(i + 9) ** 2, { tint: "water" }); }
  });
}
// the hero going back to water, the same drawing throughout: everything under a front that climbs from the boots slumps and spreads,
// what is above rides down on it, and the colours turn to water. foot: where it stands; h: its height; m: 0 whole .. 1 all slumped
function melting(P, x, foot, h, m) {
  const front = h * 1.05 * m, flat = 0.14;
  const warp = (px, py) => {
    const up = foot - py, under = Math.max(0, Math.min(1, (front - up) / (h * 0.4)));
    return [x + (px - x) * (1 + 0.4 * under) + 5 * under * Math.sin(py * 0.11 + px * 0.05), foot - (up < front ? up * flat : front * flat + up - front)];
  };
  const glass = (c, k) => c && mixc(c, k, 0.75 * m);
  const q = Object.create(P);
  q.fill = function (pts, o = {}) { return P.fill.call(this, pts, { ...o, col: glass(o.col, "#8ff0cf"), col2: glass(o.col2, "#4fd8b0"), shade: glass(o.shade, "#2fbf9c"), ink: glass(o.ink, "#1d5c56") }); };
  q.line = function (pts, w, col, o) { return P.line.call(this, pts, w, glass(col, "#2f9c86"), o); };
  q.put = (pts) => P.put(pts); // the point counter lives on the painter itself
  return { warp, q };
}
const puddle = (P, x, y, rx, ry, a = 1) => {
  P.fill(D.ring(x, y, rx, ry, 22), { col: "#4fd8b0", col2: "#ff86b4", grad: [x - rx, y - ry, x + rx, y + ry], hard: 0.6, jag: 18, ink: D.INK, inkW: 3, a1: a });
  P.fill(D.ring(x - rx * 0.1, y - ry * 0.2, rx * 0.66, ry * 0.5, 18), { col: "#e8fff6", a1: 0.75 * a, soft: 3 });
  P.line([[x - rx * 0.7, y + ry * 0.25], [x, y + ry * 0.62], [x + rx * 0.7, y + ry * 0.25]], [0, 4, 0], "#ffffff", { a1: a });
};

// a blow from each beat: overshoot, swing back, settle; on twos
const kick = (t, ...beats) => beats.reduce((s, b) => { const a = twos(t) - b; return a < -1e-6 ? s : s + Math.exp(-a * 5) * Math.cos(a * 15); }, 0);
// drawn key poses: [time, value] pairs, read on twos
const key = (t, k) => { const i = k.findIndex((q) => q[0] > t + 1e-6); if (i <= 0) return k[i ? k.length - 1 : 0][1]; const [a, u] = k[i - 1], [b, v] = k[i]; return mix(u, v, (t - a) / (b - a)); };
// an arm's value now, and, where it jumped since the last drawing, where from (for the smear)
const swing = (d, k) => { const arm = key(d, k), was = key(d - 1 / 12, k); return [arm, Math.abs(arm - was) > 0.55 ? was : undefined]; };
// the pup's face, carried on the water while it takes a body
function pupFace(P, x, y, r) {
  for (const s of [-1, 1]) {
    P.line([[x + s * r * 0.55 - r * 0.22, y], [x + s * r * 0.55, y - r * 0.2], [x + s * r * 0.55 + r * 0.22, y]], [0, r * 0.1, 0], D.INK);
    P.fill(D.ring(x + s * r * 0.82, y + r * 0.3, r * 0.2, r * 0.1, 10), { col: "#ff5f96", a1: 0.6, soft: r * 0.08 });
    for (let i = 0; i < 3; i++) P.line([[x + s * r * 0.2, y + r * (0.34 + 0.07 * i)], [x + s * r * 0.7, y + r * (0.34 + 0.14 * i)], [x + s * r * 1.15, y + r * (0.4 + 0.22 * i)]], [r * 0.035, r * 0.025, 0], D.INK);
  }
  P.fill(D.ring(x, y + r * 0.27, r * 0.15, r * 0.1, 10), { col: "#3d2a4a" });
  P.line([[x - r * 0.24, y + r * 0.46], [x - r * 0.12, y + r * 0.55], [x, y + r * 0.45], [x + r * 0.12, y + r * 0.55], [x + r * 0.24, y + r * 0.46]], [0, r * 0.06, r * 0.04, r * 0.06, 0], D.INK);
}
// the painter, painting outside one region only
function outside(P, cut) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => P.fill(pts, { ...o, cut });
  q.line = (pts, w, col, o = {}) => P.line(pts, w, col, { ...o, cut });
  return q;
}
// a small lens, cheap enough to hang hundreds
function bead(P, x, y, r, i) {
  P.fill(D.ring(x, y, r, r, 10), { col: ["#3fd6a4", "#f4588c", "#f4a834"][i % 3], col2: "#fff6dc", grad: [x, y - r, x, y + r], ink: D.INK, inkW: 1.3, wob: 0 });
  P.fill(D.ring(x - r * 0.34, y - r * 0.36, r * 0.27, r * 0.27, 6), { col: "#ffffff", wob: 0 });
}

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its spot. Water climbs out of the snow, closes over it, and the island turns
  [0, (F, t) => {
    const k = smooth(0.65, 1.25, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1], k), zoom: mix(1, 1.75, k * k) };
    F.sky("D_TURN", { t, tex: F.plate(t), b: [...PUP, Math.max(0, t - 0.78), smooth(0.78, 1.02, t)], ...cam });
    F.cels((P) => {
      boilOf(P, t);
      for (let i = 0; i < 34; i++) { // drops lift off the snow and are drawn in
        const a = hash(i + 3) * 6.283, born = 0.3 + 0.5 * hash(i + 9), u = ramp(born, 1.12, t); if (u <= 0 || u >= 1) continue;
        const R = (90 + 260 * hash(i + 21)) * (1 - u * u), th = a + u * 2.2;
        D.lens(P, PUP[0] + Math.cos(th) * R, PUP[1] + 26 + Math.sin(th) * R * 0.5 - 150 * Math.sin(u * 3.14) * hash(i + 5), 3 + 9 * hash(i + 30) * Math.sin(u * 3.14), { tint: ["mint", "rose", "gold"][i % 3], tail: 0.5, glow: 0.6 });
      }
      const g = outBack(ramp(0.92, 1.17, t));
      if (g > 0) D.dropling(P, { x: PUP[0], y: PUP[1] + 2, r: 68 * g, t, squash: 0.25 * Math.sin((t - 0.9) * 22) * Math.exp(-(t - 0.9) * 5), blink: t < 1.1 ? 1 : 0, glow: 1 });
      glint(P, PUP[0] + 44, PUP[1] - 52, 17 * Math.sin(ramp(1.0, 1.25, t) * 3.14));
    }, cam);
    return { bloom: 0.75 * k, vig: 0.3 * k, grain: 0.028 * k, fringe: 0.008 * k, knee: mix(1.05, 0.75, k), sat: 1 };
  }],
  // the cave. The drop falls, lands, laughs; the camera goes up to what is sealed there, and it laughs back
  [1.25, (F, t) => {
    const d = twos(t), floor = 560, R = 64, land = 1.95, u = ramp(1.25, land, t), y = t < land ? mix(-70, floor - R, u * u * 0.8 + u * 0.2) : floor - R;
    const a = t - land, go = smooth(2.45, 2.9, t), push = ramp(2.9, 3.85, t);
    const cam = {
      x: mix(mix(625, 650, smooth(1.3, 2.1, t)), 836 + 14 * push, go),
      y: mix(mix(Math.max(y, 222), 390, smooth(1.45, 2.1, t)), 382 - 6 * push, go),
      zoom: mix(mix(1.06, 1.08, smooth(1.25, 1.95, t)), 1.42 + 0.09 * push, go),
    };
    const laughing = t >= 2.95, rip = t > land ? [560, floor + 4, a] : [0, 0, -1];
    cave(F, t, cam, { rip, glow: [950, 320] });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); dais(P, 950, 312, 128, floor); }, cam);
    F.cels((P) => {
      P.with(act(t, { x: 950, foot: 450, top: 174, snap: 4, keys: [[0, 0, 0, 0], [2.5, -0.01, 0.04, 0], [2.95, -0.05, -0.04, 0], [3.25, 0.05, 0.05, 0], [3.55, -0.04, -0.02, 0]] }), () =>
        D.stormSphere(P, { x: 950, y: 312 + 4 * Math.sin(t * 2), r: 138, t: d, mood: laughing ? "laugh" : "sleep", laugh: smooth(2.95, 3.15, t) }));
      if (laughing) for (let i = 0; i < 3; i++) { // the laugh goes out in rings
        const g = ((t - 2.95) * 1.7 + i / 3) % 1, r = 150 + 190 * g;
        for (const s of [-1, 1]) P.line([-0.6, -0.2, 0.2, 0.6].map((q) => [950 + s * Math.cos(q) * r, 312 + Math.sin(q) * r * 0.9]), [0, 13 * (1 - g), 13 * (1 - g), 0], i % 2 ? "#ffd45a" : "#fff2d0", { a1: 1 - g });
      }
    }, cam);
    F.cels((P) => {
      boilOf(P, t);
      const sq = t < land ? -0.7 * u : 0.9 * Math.exp(-a * 6) * Math.cos(a * 20), up = smooth(2.7, 3.0, t);
      P.with((px, py) => { const r = -0.16 * up + key(d, [[2.1, 0], [2.6, 0.07], [2.95, -0.07], [3.3, -0.02], [3.6, 0.06]]), c = Math.cos(r), s = Math.sin(r); return [560 + (px - 560) * c - (py - floor) * s, floor + (px - 560) * s + (py - floor) * c]; }, () =>
        P.with(act(t, { x: 560, foot: floor, top: floor - 2 * R, snap: 4, keys: [[0, 0, 0, 0], [2.1, 0, 0.14, 0], [2.3, 0, -0.12, 0], [2.6, 0, 0.02, 0], [2.95, 0, 0.16, 0], [3.3, 0, -0.04, 0], [3.6, 0, 0.1, 0]] }), () =>
          D.dropling(P, { x: 560, y, r: R, squash: sq, t: d, blink: t < land + 0.12 || (t > 3.45 && t < 3.6) ? 1 : 0, laugh: t < 2.7 ? smooth(2.2, 2.4, d) : 0, glow: 0.8 })));
      splash(P, a, 560, floor + 2, 0.85);
      if (t < land) for (let i = 0; i < 5; i++) P.line([[560 + (i - 2) * 30, y - 120 - 60 * hash(i)], [560 + (i - 2) * 27, y - 62]], [0, 4, 0], i % 2 ? "#b8ffe2" : "#ffc0d8", { a1: 0.8 * u });
      caveFront(P, { low: 700 });
    }, cam);
    return { bars: 0.07 * smooth(2.4, 2.8, t), bloom: 0.95 };
  }],
  // the drop shuts its eyes, the water stands up, and there is somebody
  [3.85, (F, t) => {
    const d = twos(t), floor = 650, rise = 4.2, hit = 4.55, out = hit + 2 * FR, a = t - out;
    if (t >= hit && t < out) { // two drawings, turned inside out
      const first = t < hit + FR, bg = first ? "#fff0f6" : "#2a0a3a", fg = first ? "#2a0a3a" : "#ffd86a";
      F.cels((P) => {
        paper(P, bg);
        for (let i = 0; i < 40; i++) { const an = (i / 40) * 6.283 + 0.1 * hash(i), r0 = 250 + 160 * hash(i + 7); P.line([[640 + Math.cos(an) * r0, 360 + Math.sin(an) * r0 * 0.7], [640 + Math.cos(an) * 900, 360 + Math.sin(an) * 700]], [0, 22 * hash(i + 2) + 4], fg, { step: 200 }); }
        waterBody(P, t, 640, 690, 0.52, 0.52, { flat: fg });
      });
      return { grain: 0.05, bloom: 0, vig: 0 };
    }
    if (t < hit) {
      const z = smooth(3.85, 4.2, t), up = ramp(rise, hit, t), cam = { x: 640, y: mix(565, 348, outCubic(up)), zoom: mix(mix(1.9, 2.1, z), 0.95, outCubic(up)) };
      cave(F, t, cam, { shaft: 640, floor, glow: [640, 420], rip: [640, floor + 4, (t - 3.9) % 0.45], k: 1 - 0.3 * z * (1 - up) });
      F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); }, cam);
      F.cels((P) => {
        boilOf(P, t);
        if (up <= 0) {
          const tremble = 5 * z * Math.sin(t * 60);
          D.dropling(P, { x: 640 + tremble, y: floor - 70, r: 70 + 10 * z, squash: 0.35 * smooth(4.0, 4.18, t), t: d, blink: 1, glow: 0.8 + z });
          for (let i = 0; i < 16; i++) { const th = (i / 16) * 6.283, r = 230 - 150 * ((t * 2.4 + hash(i)) % 1); D.lens(P, 640 + Math.cos(th) * r, floor - 75 + Math.sin(th) * r * 0.7, 3 + 4 * hash(i + 4), { tint: i % 2 ? "rose" : "mint", glow: 0.7 }); }
        } else {
          const g = outCubic(ramp(rise, hit - 0.04, t)), k = mix(0.1, 0.47, g);
          ribbons(P, t, 640, floor + 30, 700, 250 * (0.4 + 0.6 * up), up);
          waterBody(P, t, 640, mix(floor, 664, up), k * (1 + 0.3 * (1 - g)), k);
          pupFace(P, 640, mix(floor, 664, up) - 1055 * k, Math.max(34, 150 * k));
          splash(P, t - rise, 640, floor + 8, 1.5);
          ribbons(P, t + 0.33, 640, floor + 40, 340, 200, up);
        }
      }, cam);
      return { bloom: 1.1, bars: 0.07 };
    }
    const settle = outCubic(ramp(out, out + 0.5, t)), cam = { x: 640, y: mix(360, 368, settle), zoom: mix(1.06, 0.99, settle) };
    cave(F, t, cam, { shaft: 640, floor, glow: [640, 300], rip: [640, floor + 4, a] });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); }, cam);
    F.sky("SPEED", { t, a: "#fff0c8", aa: 0.8 * (1 - ramp(out, out + 0.3, t)), b: [640, 300, 0.45, 0], blend: "over" });
    F.cels((P) => {
      boilOf(P, t);
      P.fill(D.ring(640, 560, 190, 210, 24), { col: "#ffb0d0", a1: 0.5, add: 0.55, soft: 120, step: 40, wob: 0 });
      puddle(P, 640, 658, 200, 26);
      const [arm, smear] = swing(d, [[4.667, 0.1], [4.75, -0.45], [4.833, -0.95], [4.917, -0.9]]);
      P.with(act(t, { x: 640, foot: 662, top: 130, snap: 4, keys: [[0, 0, 0.13, 0], [4.7, 0, -0.04, 0], [4.95, 0.09, 0.01, -0.04], [5.12, -0.05, 0.05, 0.02]] }), () =>
        D.full(P, { t: d, x: 640, y: 662, k: 0.43, palm: true, yaw: 0.16, roll: -0.04, expr: "calm", open: smooth(4.86, 5.0, d), talk: 0.2, lift: mix(1, 0.15, smooth(out, 5.2, d)), wind: mix(3, 1, settle), flare: mix(0.9, 0.2, settle), rim: "#ffd98a", pose: "both", arm, smear, armL: key(d, [[4.667, 0.2], [4.75, 0.55], [4.833, 0.45]]) }));
      splash(P, a + 0.06, 640, 660, 1.35);
      for (let i = 0; i < 22; i++) { const th = hash(i) * 6.283, r = 120 + 520 * outCubic(a * 1.6 * (0.4 + hash(i + 3))); D.lens(P, 640 + Math.cos(th) * r, 320 + Math.sin(th) * r * 0.7 + 220 * a * a, (4 + 14 * hash(i + 8)) * (1 - ramp(0.25, 0.7, a)), { tint: ["mint", "rose", "water"][i % 3], tail: 0.6 }); }
      caveFront(P, { low: 712 });
    }, cam);
    return { flash: t < out + FR ? 0.85 : 0, flashC: [0.95, 1, 0.96], bloom: 1.0, bars: 0.07, zoomBlur: 0.12 * Math.exp(-a * 12) };
  }],
  // its new hands
  [5.25, (F, t) => {
    const d = twos(t), u = ramp(5.25, 6.45, t), cam = { x: 640, y: 392 - 14 * u, zoom: mix(1.02, 1.1, outCubic(u)), roll: 0.04 - 0.02 * u };
    const bg = { x: 640, y: 330, zoom: 1.9 + 0.1 * u };
    cave(F, t, bg, { shaft: 640, floor: 640, glow: [640, 420] });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor: 500 }); }, bg);
    F.sky("MIST", { t, a: "#2a0c52", aa: 0.72, b: [0, 0, 0, 3], blend: "over" });
    F.cels((P) => {
      boilOf(P, t);
      for (let i = 0; i < 9; i++) P.fill(D.ring(640, 420, 330 - i * 30, 260 - i * 24, 24), { col: "#9ff5d4", a1: 0.035, add: 1, soft: 40, step: 40 });
      const curl = (dt) => key(d - dt, [[5.25, 0.7], [5.42, 0.7], [5.58, -0.3], [5.75, -0.06], [5.92, 0.55], [6.08, -0.12], [6.2, 0.1], [6.33, 0.74]]);
      D.newHands(P, { t: d, rise: mix(0.45, 1, outBack(ramp(5.25, 5.7, d))), rim: "#ffd27a", wet: mix(1, 0.45, smooth(5.5, 6.4, t)), curl: [curl(0), curl(1 / 12)], turn: key(d, [[5.25, 0.5], [5.45, 0.4], [5.67, -0.12], [5.92, 0.04], [6.2, 0.02], [6.4, 0.2]]) });
      for (let i = 0; i < 26; i++) { const g = (hash(i + 2) + t * (0.12 + 0.2 * hash(i + 6))) % 1, x = 100 + 1080 * hash(i + 14) + 14 * Math.sin(t * 2 + i), y = 760 - 800 * g; if (Math.abs(x - 640) < 120 || i % 3 === 0) D.lens(P, x, y, 4 + 10 * hash(i + 31), { tint: ["mint", "rose", "gold"][i % 3], tail: 0.3, glow: 0.8 }); }
      glint(P, 640, 250, 24 * Math.sin(ramp(5.9, 6.35, t) * 3.14));
    }, cam);
    return { bloom: 0.9 };
  }],
  // cheerful: it has found the thing that laughed at it
  [6.45, (F, t) => {
    const d = twos(t), u = ramp(6.45, 7.9, t), bg = { x: 600 - 20 * u, y: 340, zoom: 1.18 }, cam = { x: 500 + 14 * u, y: 236, zoom: mix(1.1, 1.22, outCubic(u)), roll: -0.09 };
    cave(F, t, bg, { shaft: 900, floor: 640, glow: [250, 230] });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor: 640 }); dais(P, 250, 250, 80, 640); }, bg);
    F.cels((P) => P.with(act(t, { x: 250, foot: 342, top: 158, snap: 4, keys: [[0, 0, 0, 0], [6.6, 0.07, 0.05, 0], [6.85, -0.06, -0.03, 0], [7.25, -0.14, 0.02, 0], [7.6, 0.05, 0.06, 0]] }), () => D.stormSphere(P, { x: 250, y: 250, r: 92, t: d, mood: t < 7.25 ? "laugh" : "glare" })), bg);
    F.sky("MIST", { t, a: "#3a1060", aa: 0.5, b: [0, 0, 420, 1.4], blend: "over", ...bg });
    const talking = t > 6.55 && t < 7.55, joy = t > 7.58;
    F.cels((P) => {
      boilOf(P, t);
      P.with(act(t, { x: 640, foot: 900, top: 40, snap: 3.5, lag: 0, wind: 0, keys: [[0, 0.03, 0.04, 0], [6.6, -0.09, -0.01, -0.02], [7.0, 0.04, 0.05, 0.02], [7.3, -0.05, -0.02, 0], [7.6, 0.08, 0.03, 0]] }), () =>
        D.droplet(P, { t: d, yaw: -0.34 + 0.06 * smooth(7.5, 7.7, d), pitch: joy ? -0.06 : 0.05, roll: mix(0.02, 0.12, smooth(7.45, 7.75, d)), dy: 1.6 * Math.sin(t * 3), look: [-6, 0], expr: "calm", open: joy ? 0 : d > 6.95 && d < 7.08 ? 0.05 : 1, talk: talking ? 0.25 + 0.75 * Math.abs(Math.sin(d * 16)) : joy ? 0.9 : 0.35, wind: 1.1, rim: "#ffd98a", crown: { drop: 30 }, wave: d >= 6.75 }));
      // "Now I have hands": the paw comes up beside the face, closes, opens
      const up = key(d, [[6.75, 0], [6.917, 0.55], [7.083, 1.08], [7.25, 1]]), px = mix(920, 850, up) + key(d, [[7.3, 0], [7.42, -10], [7.58, 14], [7.75, 4]]), py = mix(850, 478, up);
      if (d >= 6.75) {
        bentArm(P, [786, 468], [mix(910, 946, up), mix(690, 628, up)], [px, py + 24], { rim: "#ffd27a" });
        D.openHand(P, px, py + 10, { s: 0.92, m: -1, a: key(d, [[6.75, -0.6], [6.92, 0.22], [7.08, 0.06], [7.58, -0.14], [7.75, 0.18], [7.9, 0]]), wet: 0.5, t: d, curl: key(d, [[6.9, 0.3], [7.0, -0.2], [7.25, 0], [7.42, 0.72], [7.58, -0.3], [7.75, 0]]) });
      }
      glint(P, 790, 130, 15 * Math.sin(ramp(7.6, 7.9, t) * 3.14));
      caveFront(P, { low: 760 });
    }, cam);
    return { bloom: 0.85 };
  }],
  // the dark plain, one finger
  [7.9, (F, t) => {
    const d = twos(t), u = smooth(7.9, 9.2, t), cam = { x: 640, y: mix(370, 345, u), zoom: mix(1.06, 1.0, u) };
    const up = d >= 8.45, sun = [840, 318];
    sky(F, t, cam, sun);
    F.cels((P) => { boilOf(P, t); plain(P, { hy: HY, sun: sun[0], t }); }, cam);
    F.cels((P) => P.with(act(t, { x: 1015, foot: 388, top: 196, snap: 4, keys: [[0, 0, 0, 0], [8.15, -0.06, 0.04, 0], [8.55, 0.14, -0.05, 0], [8.9, 0.02, 0.02, 0]] }), () => D.stormSphere(P, { x: 1015, y: 292 + 7 * Math.sin(t * 1.9), r: 96, t: d, mood: up ? "glare" : "laugh" })), cam);
    F.cels((P) => {
      boilOf(P, t);
      const hx = 430, hy = 612, k = 0.37;
      shadow(P, hx + 40, hy + 2, 190);
      const [arm, smear] = swing(d, [[7.9, 0], [8.08, 0.05], [8.17, -0.7], [8.33, -1], [8.417, 0.4], [8.5, 1.25], [8.67, 1.25], [8.83, 1], [9.2, 1.06]]);
      const pose = act(t, { x: hx, foot: hy, top: 170, snap: 4, coil: 0.25, lag: 0, wind: 0, keys: [[0, 0, 0, 0], [8.17, -0.11, 0.11, -0.04], [8.45, 0.07, -0.03, 0.02], [8.85, 0.02, 0.01, 0.01]] });
      const [tx, ty] = pose(hx + 350 * k, hy - 1275 * k), a = t - 8.45;
      if (a >= 0) for (let i = 0; i < 3; i++) { const g = ramp(i * 0.12, 0.6 + i * 0.12, a); if (g > 0 && g < 1) P.line([...D.ring(tx, ty, 620 * outCubic(g), 340 * outCubic(g), 30), [tx + 620 * outCubic(g), ty]], [7 * (1 - g), 7 * (1 - g)], i % 2 ? "#b8ffe2" : "#fff4d0", { a1: 1 - g }); }
      P.with(pose, () =>
        D.full(P, { t: d, x: hx, y: hy, k, yaw: 0.34, look: [9, -1], pose: up ? "raise" : "rest", arm, smear, expr: up ? "power" : "calm", open: d > 8.1 && d < 8.4 ? 0.05 : 1, glow: up ? 1.4 : 1, wind: 2.6, lift: up ? 0.6 : 0.1, flare: up ? 1 : 0.4, talk: up ? 0.3 : 0.1, rim: "#ffd27a" }));
      if (a >= 0) glint(P, tx + 16, ty - 18, 17 * Math.exp(-a * 2.4) + 7);
      for (let i = 0; i < 10; i++) { const g = (hash(i) + t * (0.5 + 0.3 * hash(i + 2))) % 1, x = -200 + 1700 * g, y = 420 + 250 * hash(i + 5) + 20 * Math.sin(g * 9 + i); P.line([[x, y], [x + 50, y - 9], [x + 110, y - 3]], [0, 2.6, 0], i % 2 ? "#ffd0e0" : "#c8ffe8", { a1: 0.75 }); }
    }, cam);
    return { bloom: 0.85, bars: 0.09 };
  }],
  // the finger, against the sun
  [9.3, (F, t) => {
    if (t >= 9.79) { // and her behind it: eyes shut, then on you; the lenses open over her
      const d = twos(t), u = ramp(9.79, 10.3, t), cam = { x: 640, y: 352 - 8 * u, zoom: mix(1.02, 1.09, outCubic(u)), roll: -0.05 };
      const bg = { x: 640, y: 290 - 20 * u, zoom: 1.3 }, sun = [930, 190];
      sky(F, t, bg, sun, 0.25);
      lenses(F, t, bg, ramp(9.75, 10.3, t) * 0.6, [640, 120], sun);
      F.cels((P) => {
        boilOf(P, t);
        const [arm, smear] = swing(d, [[9.83, 1], [9.92, 0.5], [10.0, 1.25], [10.17, 1.02]]);
        P.with(act(t, { x: 480, foot: 1200, top: 120, snap: 5, lag: 0, wind: 0, keys: [[0, -0.02, 0.02, 0], [9.9, -0.05, 0.05, 0], [10.02, 0.05, -0.02, 0], [10.2, 0.02, 0, 0]] }), () =>
          D.full(P, { t: d, x: 470, y: 1165, k: 0.82, yaw: key(d, [[9.83, 0.06], [10.0, 0.34]]), look: [key(d, [[9.83, -6], [10.0, 9]]), -2], pose: "raise", arm, smear, expr: d < 10.0 ? "calm" : "power", open: key(d, [[9.83, 0.05], [9.92, 0.05], [10.0, 1.1], [10.17, 1]]), talk: 0.45 + 0.4 * Math.abs(Math.sin(d * 15)), wind: 2.4, lift: 0.35, flare: 0.8, legs: false, rim: "#ffd27a" }));
        glint(P, 830, 190, 34 * Math.sin(ramp(9.98, 10.3, t) * 3.14));
      }, cam);
      return { bloom: 0.8, bars: 0.09 };
    }
    const d = twos(t), u = ramp(9.3, 10.3, t), cam = { x: 640, y: 350 - 16 * u, zoom: mix(1.0, 1.12, outCubic(u)), roll: -0.1 };
    const bg = { x: 640, y: 250 - 30 * u, zoom: 1.32 + 0.1 * u }, sun = [700, 170];
    sky(F, t, bg, sun);
    lenses(F, t, bg, 0.34 * ramp(9.75, 10.3, t), [632, 66], sun);
    F.cels((P) => {
      boilOf(P, t);
      const wx = 590, wy = 516 - 24 * outBack(ramp(9.3, 9.6, d));
      // it swings up into frame from the elbow, passes the mark, comes back, dips and flicks
      const rot = key(d, [[9.25, -0.55], [9.333, 0.2], [9.417, -0.05], [9.5, 0.02], [9.583, 0.02], [9.667, -0.2], [9.75, 0.08]]), ex = wx, ey = wy + 420, co = Math.cos(rot), si = Math.sin(rot);
      const turn = (x, y, z = 1) => [ex + (x - ex) * co - (y - ey) * si, ey + (x - ex) * si + (y - ey) * co, z];
      if (rot < -0.3) for (const [i, r] of [610, 540, 470].entries()) P.line(Array.from({ length: 8 }, (_, j) => { const a = rot - 1.5708 - 0.85 + (j / 7) * 0.8; return [ex + r * Math.cos(a), ey + r * Math.sin(a)]; }), [0, 8, 16 - 3 * i], i === 1 ? "#ff9cc4" : "#ffffff", { a1: 0.95 });
      P.with(turn, () => {
      D.pointHand(P, wx, wy, { s: 2.2, m: -1, a: 0.04 * Math.sin(t * 2), glow: 1.6, t: d, drop: true });
      // sleeve and turned-back cuff, one outline
      const q = [[wx - 96, wy - 2, 1], [wx + 96, wy - 20, 1], [wx + 122, wy + 66], [wx + 160, wy + 150], [wx + 270, wy + 330, 1], [wx - 260, wy + 340, 1], [wx - 134, wy + 150], [wx - 104, wy + 76]];
      P.fill(q, { col: "#fbf7ff", col2: "#d8ccf4", grad: [wx, wy, wx, wy + 300], shade: "#a896dc", shadeW: 40, ink: D.INK, inkW: 5, rim: "#ffc860", rimW: 10 });
      for (const l of [[[wx - 60, wy + 100], [wx - 30, wy + 190], [wx - 110, wy + 310]], [[wx + 80, wy + 90], [wx + 60, wy + 190], [wx + 130, wy + 310]]]) P.line(l, [0, 6, 0], "#8f7ec2", { clip: q });
      P.line([[wx - 110, wy + 82], [wx, wy + 66], [wx + 130, wy + 62]], [5, 6, 5], "#8f7ec2", { clip: q });
      P.line([[wx - 104, wy + 24], [wx + 110, wy + 2]], [13, 13], "#f2b646", { clip: q });
      P.line([[wx - 102, wy + 20], [wx + 108, wy - 2]], [3, 3], "#ffecad", { clip: q });
      });
      const tx = wx + 42, ty = wy - 449;
      for (let i = 0; i < 3; i++) { const g = ramp(9.72 + i * 0.1, 10.3 + i * 0.1, t); if (g > 0 && g < 1) P.line([...D.ring(tx, ty, 700 * outCubic(g), 700 * outCubic(g), 30), [tx + 700 * outCubic(g), ty]], [9 * (1 - g), 9 * (1 - g)], i % 2 ? "#b8ffe2" : "#fff6da", { a1: 1 - g }); }
      glint(P, tx, ty, 40 * Math.sin(ramp(9.66, 10.0, t) * 3.14));
    }, cam);
    return { bloom: 0.95, bars: 0.09 };
  }],
  // a thousand lenses hung in the sun, each bending it: seen from its boots, the dome of them overhead
  [10.3, (F, t) => {
    const d = twos(t), u = ramp(10.3, 11.75, t), cam = { x: 640, y: 360 - 8 * u, zoom: mix(1.07, 1.0, outCubic(u)), roll: 0.03 * (1 - u) };
    const bg = { x: 640 - 20 * u, y: mix(226, 214, u), zoom: cam.zoom }; // the horizon sits at the foot of the frame
    const sun = [1180, -50], on = [1180, 100], glass = [1030, 548]; // the sun in the air's coords and on the sheet
    sky(F, t, bg, sun, 0.6, 0.72);
    F.cels((P) => { boilOf(P, t); plain(P, { hy: HY, sun: sun[0], t }); }, bg);
    lenses(F, t, bg, ramp(10.3, 11.35, t), [640, 430], sun);
    F.cels((P) => {
      boilOf(P, t);
      const near = DOME.map(([x, y, r], i) => ({ x, y: y + 4 * Math.sin(d * 2.4 + i), r: r * outBack(ramp(0, 0.24, t - 10.4 - 0.03 * i)), i })).filter((n) => n.r > 2);
      for (let row = 0, i = 0; row < 4; row++) for (let j = 0; j < 46; j++, i++) { // the middle tier, on a curved dome
        const u = (j + 0.5 * (row % 2) + 0.8 * (hash(i) - 0.5)) / 23 - 1, x = 640 + u * 700, y = 16 + row * 46 + (230 + row * 22) * u * u + 40 * (hash(i + 3) - 0.5), born = ramp(10.34, 11.1, t - 0.5 * Math.hypot(u, (y - 430) / 700));
        if (born > 0 && Math.hypot(x - 320, y - 300) > 215) bead(P, x, y + 2 * Math.sin(d * 3 + i), (5 + 11 * hash(i + 8) ** 2) * (1 + 0.1 * row) * outBack(born), i);
      }
      const gone = 1 - 0.75 * smooth(11.05, 11.3, t);
      for (const { x, y, r, i } of near) { // in: straight from the sun
        const g = ramp(10.52 + 0.025 * i, 10.8 + 0.02 * i, t); if (g <= 0) continue;
        const e = [mix(on[0], x, g), mix(on[1], y, g)];
        P.line([on, e], [2, r * 0.16], "#ffd870", { a1: 0.6 * gone });
        P.line([on, e], [1, r * 0.06], "#fffdf0", { a1: gone });
      }
      const swing = smooth(10.95, 11.2, d);
      for (const { x, y, r, i } of near) { // out: from each rim, tapering, every end on the glass by 11.2
        const g = outCubic(ramp(10.82 + 0.012 * i, 11.06 + 0.012 * i, t)); if (g <= 0) continue;
        const T = [glass[0] + mix(260 * hash(i + 3) - 200, 16 * Math.cos(i * 2.4), swing), glass[1] + mix(150 * hash(i + 9) - 60, 16 * Math.sin(i * 2.4), swing)];
        const l = Math.hypot(T[0] - x, T[1] - y) || 1, n = [(T[0] - x) / l, (T[1] - y) / l];
        const s = [x + n[0] * r * 0.7, y + n[1] * r * 0.7], e = [mix(s[0], T[0], g), mix(s[1], T[1], g)], w = 5 + r * 0.13, col = ["#5ff2c0", "#ff70a8", "#ffd23e"][i % 3];
        P.fill([[s[0] - n[1] * w, s[1] + n[0] * w, 1], [e[0], e[1], 1], [s[0] + n[1] * w, s[1] - n[0] * w, 1]], { col, a1: 0.85, add: 0.3, step: 60, wob: 0 });
        P.line([s, e], [w * 0.7, 0.8], "#fffbe8", { wob: 0 });
        if (g >= 1) glint(P, T[0], T[1], 4 + r * 0.05 + 5 * swing, "#fffbe8");
      }
      for (const { x, y, r, i } of near) { // each one leans with the dome and is flattened by the angle from under it
        const a = Math.atan2(x - 640, 700 - y), c = Math.cos(a), sn = Math.sin(a), q = 0.62 + 0.2 * hash(i + 2);
        P.with((px, py) => { const X = px - x, Y = py - y, U = X * c + Y * sn, V = (Y * c - X * sn) * q; return [x + U * c - V * sn, y + U * sn + V * c]; }, () =>
          D.lens(P, x, y, r * 1.1, { tint: ["water", "mint", "rose", "gold"][i % 4], glow: 0.4, a: 0.74 }));
      }
    }, cam);
    F.cels((P) => {
      boilOf(P, t);
      P.with(act(t, { x: glass[0], foot: glass[1] + 46, top: glass[1] - 46, snap: 4, keys: [[0, 0, 0, 0], [10.95, 0.1, 0.08, 0], [11.35, 0.18, 0.02, 0]] }), () => D.stormSphere(P, { x: glass[0], y: glass[1], r: 46, t: d, mood: "glare" }));
      const [arm, smear] = swing(d, [[10.3, 1], [10.5, 1], [10.67, 0.45], [10.75, 0.45], [10.833, 1.25], [11.0, 1.02], [11.17, 1.05], [11.25, 1.25], [11.33, 2], [11.5, 1.93]]);
      // wider at the boots than at the crown: looked up at
      P.with((x, y) => [300 + (x - 300) * (1 + 0.42 * (y - 370) / 420), y], () =>
        P.with(act(t, { x: 292, foot: 892, top: 250, snap: 4, lag: 0, wind: 0, keys: [[0, 0, 0.01, 0], [10.67, -0.09, 0.08, -0.03], [10.85, 0.07, -0.03, 0.03], [11.3, 0.13, 0.04, 0.04]] }), () =>
          D.full(P, { t: d, x: 292, y: 892, k: 0.54, yaw: 0.34, pitch: -0.1, look: [8, -3], pose: "raise", arm, smear, expr: "power", open: 0.6, glow: 1.3, talk: 0.15, wind: 2.8, lift: 0.6, flare: 1.1, rim: "#ffd27a" })));
    }, cam);
    return { bloom: 0.8, bars: 0.09 };
  }],
  // and then it stops being cheerful
  [11.75, (F, t) => {
    const th = Math.min(t, 12.5), d = twos(th), u = ramp(11.75, 12.55, t), cam = { x: 640, y: mix(232, 248, u), zoom: mix(1.94, 2.2, u) + 0.16 * ramp(12.42, 12.6, t) ** 2 };
    const bg = { x: 640, y: 250, zoom: 2.3 };
    sky(F, th, bg, [640, 250], 0.9);
    lenses(F, th, bg, 1, [640, 250], [640, 250]);
    F.cels((P) => {
      boilOf(P, th);
      P.with(act(t, { x: 640, foot: 760, top: 40, snap: 4, keys: [[0, 0, 0.02, 0], [11.92, -0.03, 0.09, 0], [12.08, 0.01, -0.03, 0], [12.35, 0.07, 0.02, 0]] }), () =>
        D.droplet(P, { t: d, legs: false, expr: "power", open: 0.92, grin: key(d, [[11.75, 0.2], [11.917, 0.3], [12.0, 0.75], [12.083, 1.08], [12.167, 0.95], [12.25, 0.95], [12.333, 1.3], [12.417, 1.2]]), look: [key(d, [[11.75, -7], [12.0, 0]]), 0], glow: mix(1.0, 1.45, smooth(12.0, 12.25, d)), wind: 1.6, lift: 0.4 * u, yaw: key(d, [[11.75, -0.14], [12.08, 0]]), rim: "#fff0a0", crown: { drop: 150, size: 0.6 } }));
      for (const x of [548, 732]) glint(P, x, 186, 8 * Math.sin(ramp(12.08, 12.42, t) * 3.14));
    }, cam);
    return { bloom: 0.6, bars: 0.1, vig: 0.55, zoomBlur: 0.09 * ramp(12.45, 12.6, t) };
  }],
  // every ray, at once
  [12.6, (F, t) => {
    const hit = 12.6, out = hit + 2 * FR, cam = { x: 640, y: 352, zoom: mix(1.1, 1.02, outCubic(ramp(out, 13.4, t))) + 0.04 * ramp(13.45, 13.75, t), roll: 0 };
    const sx = 860, sy = 336, sr = 124, struck = 13.05, shift = struck + 3 * FR, cracked = t >= struck;
    const cutLine = (x) => sy - 42 + (x - sx) * 0.3;
    // the lens row the rays come from, and where each one enters the glass
    const from = (i) => { const u = i / 10 - 1; return [sx + u * 360, 112 + 56 * u * u]; };
    const into = (i) => { const a = 3.14159 + 0.36 + (i / 20) * (3.14159 - 0.72); return [sx + Math.cos(a) * sr, sy + Math.sin(a) * sr]; };
    // the arm chops in three frames on the strike, with an overshoot
    // on twos it winds back, chops, and is thrown by the burst
    const d = twos(t), wind = smooth(12.7, 13.0, d) * (1 - ramp(struck - FR, struck, t)), burstAt = 13.45;
    const sweep = -0.35 * wind + outBack(ramp(struck - FR, struck + 2 * FR, t)), blow = 0.5 * kick(t, hit + 2 * FR) + kick(t, struck) + kick(t, burstAt);
    const tilt = -0.13 * wind + 0.13 * kick(t, struck) - 0.12 * kick(t, burstAt);
    const hero = { x: 280, y: 372 + 18 * wind, k: 0.66, sweep, tilt, blow: 0.25 + 0.2 * wind + 0.8 * blow, gape: cracked ? 0.6 + 0.4 * Math.abs(Math.sin(d * 9)) : 0.5 * wind, t: d };
    if (t < out) { // two drawings of nothing but the cuts
      const first = t < hit + FR, bg = first ? "#fff6e0" : "#1a0428", fg = first ? "#1a0428" : "#ffe27a";
      F.cels((P) => {
        paper(P, bg);
        for (let i = 0; i < 90; i++) { const x = -60 + 15.6 * i + 9 * hash(i), y = 560 + 6 + 150 * hash(i + 4) ** 2; P.line([[x + (700 - x) * 0.45, -60], [x, y]], [1, 2 + 5 * hash(i + 2) ** 3], fg, { step: 400, wob: 0 }); }
        P.fill(D.ring(sx, sy, sr, sr, 30), { col: fg });
        shoulder(P, { ...hero, only: fg });
      });
      return { grain: 0.05, bloom: 0, vig: 0 };
    }
    const prog = ramp(out, out + 4 * FR, t), slip = outBack(ramp(shift, shift + 0.14, t));
    sky(F, t, cam, [sx, 250], 1, 0.2);
    F.cels((P) => { boilOf(P, t); plain(P, { hy: HY, sun: sx, t }); paper(P, "#07020f", 0.45); }, cam);
    rays(F, t, cam, prog, 0.3 - 0.14 * smooth(13.0, 13.1, t), 0.16, t < 12.8 ? 1 : 0);
    F.cels((P) => { dark(P, sx, sy, 220, 220, 0.8); P.fill(D.ring(250, 420, 300, 300, 24), { col: "#c84890", a1: 0.4, soft: 160, step: 40, wob: 0 }); }, cam);
    // the glass in two whole copies, one each side of the cut; only the top one goes
    const glass = { x: sx, y: sy, r: sr, t: cracked && t < shift ? struck : twos(t), mood: cracked ? "shock" : "glare", crack: cracked ? 1 : 0, halo: false };
    const fall = ramp(13.2, burstAt, t) ** 2, away = [54 * slip + 60 * fall, -40 * slip - 34 * fall], down = [-14 * fall, 76 * fall];
    F.cels((P) => {
      const age = t - burstAt;
      if (age < 0) {
        P.fill(D.ring(sx, sy, sr * 1.4, sr * 1.4, 24), { col: "#ffb040", a1: 0.4, add: 0.7, soft: sr * 0.4, wob: 0, step: 14 });
        if (t < shift) return D.stormSphere(P, glass);
        const far = [[sx - 500, cutLine(sx - 500), 1], [sx + 500, cutLine(sx + 500), 1]];
        P.with((x, y) => [x + down[0], y + down[1]], () => D.stormSphere(outside(P, [...far, [sx + 500, sy - 600, 1], [sx - 500, sy - 600, 1]]), glass));
        P.with((x, y) => [x + away[0], y + away[1]], () => D.stormSphere(outside(P, [...far, [sx + 500, sy + 600, 1], [sx - 500, sy + 600, 1]]), glass));
        return;
      }
      // the glass is gone: shards and drops fly, and the storm has nothing to be big in
      const g = ramp(0, 0.3, age);
      P.fill(D.ring(sx, sy, 150 + 200 * g, 150 + 200 * g, 24), { col: "#ffc860", a1: 0.6 * (1 - g), add: 0.8, soft: 90, wob: 0, step: 30 });
      D.stormSphere(P, { x: sx + 8 * Math.sin(d * 40), y: sy + 40 * g, r: sr * (1 - 0.55 * outCubic(g)), t: d, mood: "shock", bare: true });
      for (let i = 0; i < 44; i++) {
        const th = hash(i + 2) * 6.283, far = sr * 0.7 + (110 + 330 * hash(i + 7)) * outCubic(age * 2.6), X = sx + Math.cos(th) * far, Y = sy + Math.sin(th) * far * 0.8 + 260 * age * age;
        if (i % 2) D.lens(P, X, Y, 5 + 17 * hash(i + 11) ** 2, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.4 });
        else { const s = 14 + 26 * hash(i + 4), a = th + age * 9 * (hash(i) - 0.5); P.fill([0, 2.3, 4.1].map((q, j) => [X + Math.cos(a + q) * s * (j ? 0.55 : 1), Y + Math.sin(a + q) * s * (j ? 0.55 : 1), 1]), { col: "#e9fff8", col2: "#9c86e4", grad: [X - s, Y - s, X + s, Y + s], ink: D.INK, inkW: 2, wob: 0 }); }
      }
    }, cam);
    F.cels((P) => {
      boilOf(P, t);
      for (let i = 0; i < 21; i++) { // down from the row, heads falling, a star where each goes in
        const s = from(i), p = into(i), e = [mix(s[0], p[0], prog), mix(s[1], p[1], prog)];
        if (!cracked || t < struck + 0.12) {
          P.line([s, e], [1, 12], "#ffd45a", { a1: 0.45, add: 1, soft: 7, step: 40 });
          P.line([s, e], [0.8, 4], [2, 1.9, 1.4], { wob: 0, step: 40 });
          if (prog < 1) glint(P, e[0], e[1], 9);
          else glint(P, p[0], p[1], 7 + 3 * Math.sin(t * 24 + i * 2), i % 2 ? "#b8ffe2" : "#ffb0cc");
        }
        bead(P, s[0], s[1] + 2 * Math.sin(t * 6 + i), 13, i);
      }
      if (t >= shift) {
        const a = t - shift;
        // a lit edge on each cut face, no longer than the ball is wide
        const A = 1.09, B = 2 * 0.3 * -42, C = 42 * 42 - sr * sr, root = Math.sqrt(B * B - 4 * A * C);
        const chord = [(-B - root) / (2 * A), (-B + root) / (2 * A)].map((u) => [sx + u * 0.98, cutLine(sx + u * 0.98)]);
        if (t < burstAt) for (const [dx, dy] of [down, away]) P.line(chord.map(([x, y]) => [x + dx, y + dy]), [2, 7, 2], "#fff6d8", { wob: 0 });
        const edge = [[sx - 190, cutLine(sx - 190) - 4], [sx + 200, cutLine(sx + 200) - 6]];
        if (a < 0.14) P.line(edge, [0, 22 * (1 - a / 0.14), 0], [2, 1.9, 1.6], { wob: 0 });
        burst(P, a, sx, sy - 50, 26, 280, "#d8fff0", 7);
        if (t < burstAt) for (let i = 0; i < 4; i++) { // steam from the wounds
          const g = ramp(0.03 * i, 0.42 + 0.03 * i, a), x = sx - 70 + 50 * i, y = sy - sr * 0.86, h = (50 + 60 * hash(i + 3)) * outCubic(g);
          if (g <= 0 || g >= 1) continue;
          const q = Array.from({ length: 6 }, (_, j) => { const v = j / 5; return [x + 16 * v * Math.sin(v * 7 + i * 2 + t * 9), y - h * v]; });
          P.line(q, [2, 20, 26, 0], "#ffe4f2", { a1: 0.6 * (1 - g), soft: 9 });
        }
      }
      const smear = t >= struck - 1e-6 && t < struck + FR ? -0.35 : undefined;
      P.with(act(t, { x: 280, foot: 720, top: 250, snap: 5, keys: [[0, 0, 0, 0], [12.75, -0.09, 0.05, 0], [13.05, 0.13, 0.03, 0.02], [13.45, -0.11, -0.02, 0], [13.65, -0.03, 0, 0]] }), () => shoulder(P, { ...hero, smear }));
    }, cam);
    const flash = t < out + FR ? 0.8 : cracked && t < struck + FR ? 0.35 : 0;
    return { bloom: 0.5, knee: 0.92, fringe: 0.003, flash, flashC: [1, 0.96, 0.82], bars: 0.09, zoomBlur: 0.1 * Math.exp(-(t - out) * 9), zoomAt: [0.68, 0.45] };
  }],
  // from under it, the glass still coming apart up there
  [13.75, (F, t) => {
    const d = twos(t), hitK = kick(t, 13.75), u = ramp(13.75, 14.1, t), cam = { x: 640 + 12 * u, y: mix(350, 336, outCubic(u)), zoom: mix(1.1, 1.02, outCubic(u)), roll: 0.14 };
    const bg = { x: 640, y: 455 - 20 * u, zoom: 1.2 }, sx = 1010, sy = 196, age = t - 13.45;
    sky(F, t, bg, [830, 420], 0.15);
    F.cels((P) => {
      boilOf(P, t);
      for (let i = 0; i < 22; i++) { // gold and rose driven out from the burst
        const a = (i / 22) * 6.283 + 0.1 * hash(i) + 0.25 * u, w = 0.05 + 0.07 * hash(i + 3), at = (th, r) => [sx + Math.cos(th) * r, sy + Math.sin(th) * r, 1];
        P.fill([at(a, 90), at(a - w, 640), at(a + w, 640)], { col: i % 2 ? "#ffd45a" : "#ff6f9e", a1: 0.42, step: 200, wob: 0 });
      }
      P.fill(D.ring(sx, sy, 150, 150, 24), { col: "#fff0b0", a1: 0.75, add: 0.3, soft: 110, step: 40, wob: 0 });
      D.stormSphere(P, { x: sx, y: sy + 40 * u, r: 58 - 18 * u, t: d, mood: "shock", bare: true });
      for (let i = 0; i < 34; i++) {
        const th = hash(i + 2) * 6.283, far = 60 + (90 + 260 * hash(i + 7)) * outCubic(age * 1.6), X = sx + Math.cos(th) * far, Y = sy + Math.sin(th) * far * 0.75 + 90 * age * age;
        D.lens(P, X, Y, 4 + 18 * hash(i + 11) ** 2, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.4 });
      }
      // thrown by the blast: a squash, a tilt of the head, the free arm flung out
      const sq = 0.07 * hitK;
      P.with((x, y) => [520 + (x - 520) * (1 + sq), 760 + (y - 760) * (1 - sq)], () => P.with(act(t, { x: 500, foot: 900, top: 200, snap: 5, lag: 0, wind: 0, keys: [[0, -0.13, 0.06, 0], [13.83, 0.07, -0.02, 0], [13.98, 0, 0.02, 0]] }), () =>
        D.full(P, { t: d, x: 500, y: 1025, k: 0.68, pose: "raise", expr: d < 13.9 ? "shout" : "power", glow: 1.8, yaw: 0.3, pitch: -0.09, look: [8, 0], wind: 3 + 5 * hitK, lift: 0.7 + 0.45 * hitK, flare: 1 + 0.9 * hitK, fling: 0.55 + 0.45 * hitK, spread: 1 + 0.08 * hitK, roll: -0.08 - 0.14 * hitK, legs: false, rim: "#fff0a0" })));
      glint(P, 776, 184, 24 + 8 * Math.sin(t * 20));
    }, cam);
    return { bloom: 0.4, knee: 0.95, bars: 0.09 };
  }],
  // memory, files, scheduler: one sphere, bigger than she is, thrown on the storm until it takes the whole frame
  [14.1, (F, t) => {
    const d = twos(t), u = ramp(14.1, 15.65, t), hit = 15.375, fly = ramp(15.125, hit, t), a = t - hit;
    const cam = { x: 640, y: 360, zoom: mix(1.0, 1.05, u) };
    const merge = smooth(14.22, 14.85, t), X = 490, Y = 142, SX = 985, SY = 450, hx = 330, hy = 690, k = 0.39;
    // where the ball is: over her hands, then down an arc onto him
    const bx = mix(X, SX - 30, fly), by = mix(Y, SY - 40, fly * fly) - 20 * Math.sin(fly * 3.14);
    const R = 52 + 88 * outCubic(ramp(14.85, 15.05, t)) + 62 * fly + 90 * outCubic(ramp(hit, 15.65, t));
    sky(F, t, cam, [bx, 330], 0.75, 0.6);
    F.cels((P) => {
      boilOf(P, t);
      plain(P, { hy: HY, sun: bx, t });
      // it lights the land under it
      for (const [w, h, a1] of [[1, 1, 0.3], [0.62, 0.6, 0.45]]) P.fill(D.ring(mix(hx, bx, fly), 686, R * 2.6 * w, 44 * h, 30), { col: "#ffd9a0", a1, wob: 0 });
      shadow(P, hx + 10, hy, 110);
      for (let i = 0; i < 60 && t < 15.0; i++) { // the lenses stream in to make it
        const g = ramp(0, 0.7, t - 14.12 - 0.25 * hash(i)); if (g >= 1) continue;
        const an = hash(i + 7) * 6.283 + g * g * 2.6, far = (280 + 560 * hash(i + 9)) * (1 - g * g) + 80 * g, x = X + Math.cos(an) * far, y = Y + Math.sin(an) * far * 0.66, r = (6 + 15 * hash(i + 11) ** 2) * (1 - 0.5 * g);
        P.line([[X + Math.cos(an - 0.22) * (far + 60), Y + Math.sin(an - 0.22) * (far + 60) * 0.66], [x, y]], [0, r * 0.7], i % 2 ? "#ffc0d8" : "#c0ffe6", { a1: 0.7 });
        D.lens(P, x, y, r, { tint: ["mint", "rose", "gold", "water"][i % 4] });
      }
      // both arms up, one reach higher, then the whole body throws
      const [arm, smear] = swing(d, [[14.1, 0.45], [14.25, 1], [14.75, 1.03], [14.92, 1.25], [15.04, 0.8], [15.125, 1.25], [15.21, 2], [15.5, 1.9]]);
      const [armL, smearL] = swing(d, [[14.1, 0.45], [14.25, 1], [14.75, 1.03], [14.92, 1.25], [15.04, 0.8], [15.125, 1.2], [15.21, 0.5]]);
      P.with(act(t, { x: hx, foot: hy, top: 330, snap: 5, coil: 0.25, lag: 0, wind: 0, keys: [[0, 0, 0.02, 0], [14.5, 0.02, -0.03, 0], [14.96, -0.14, 0.14, -0.05], [15.2, 0.18, 0.04, 0.07], [15.45, 0.09, 0.07, 0.03]] }), () =>
        D.full(P, { t: d, x: hx, y: hy, k, pose: "both", arm, armL, smear, smearL, yaw: key(d, [[15.0, 0], [15.2, 0.34]]), pitch: -0.08, look: [key(d, [[15.0, 0], [15.2, 9]]), -6], expr: d >= 14.9 ? "shout" : "calm", open: d > 14.55 && d < 14.72 ? 0 : 1, talk: 0.8, wind: 2.6 + 2 * fly, lift: 0.55 + 0.4 * fly, flare: 0.9 + 0.8 * fly, rim: "#fff0a0" }));
      if (fly > 0 && a < 0) for (let i = 0; i < 9; i++) { // the air torn behind it
        const off = (i - 4) * R * 0.22;
        P.line([[mix(X, bx, 0.15), mix(Y, by, 0.15) + off * 0.6], [bx - R * 0.6, by + off]], [0, 9 + 8 * hash(i)], ["#b8ffe2", "#ffc0d8", "#fff0b0"][i % 3], { a1: 0.85 });
      }
    }, cam);
    if (t < 14.98) {
      F.sky("D_DROPS", { t: d, a: [46, merge, 0], b: [X, Y, ramp(14.1, 14.25, t), 0], blend: "over", ...cam });
      if (merge < 0.3) F.cels((P) => D.motifs(P, { x: X, y: Y, r: 46, merge, t: d }), cam);
    } else sphere(F, t, bx, by, R * (1 + (a > 0 ? 0.08 * Math.sin(a * 40) * Math.exp(-a * 8) : 0.03 * Math.sin(d * 20))), 1);
    F.cels((P) => {
      boilOf(P, t);
      // the storm: watching it come, struck, then inside it and shrinking
      const look = smooth(15.15, hit, t), in_ = ramp(hit, 15.62, t), x = SX + 20 * look * (1 - in_) - 60 * outCubic(in_) + 7 * Math.sin(d * 60) * (a > 0 ? 1 : 0), y = SY - 45 * in_;
      const sq = a > 0 ? 0.4 * Math.exp(-a * 9) : -0.16 * look;
      P.with(act(t, { x: SX, foot: SY + 104, top: SY - 104, snap: 5, keys: [[0, 0, 0, 0], [15.17, 0.22, 0.1, 0], [15.375, -0.18, 0.2, 0]] }), () =>
        P.with((px, py) => [x + (px - x) * (1 + sq), y + (py - y) * (1 - sq)], () => D.stormSphere(P, { x, y, r: 104 * (1 - 0.55 * in_), t: d, mood: t < 14.9 ? "glare" : "shock", bare: true })));
      if (a >= 0) {
        for (let i = 0; i < 3; i++) { // the shockwave along the ground and through the air
          const g = ramp(i * 0.04, 0.26 + i * 0.04, a); if (g <= 0 || g >= 1) continue;
          const rx = 90 + 760 * outCubic(g), q = D.ring(SX, i ? 560 : SY, rx, rx * (i ? 0.2 : 0.62), 40);
          P.line([...q, q[0]], [30 * (1 - g), 30 * (1 - g)], i % 2 ? "#b8ffe2" : "#fff6d8", { a1: 1 - 0.5 * g });
        }
        burst(P, a, SX, SY, 34, 560, "#fff0c8", 3);
        for (let i = 0; i < 30; i++) { const th = hash(i + 2) * 6.283, far = 120 + (200 + 420 * hash(i + 7)) * outCubic(a * 3); D.lens(P, SX + Math.cos(th) * far, SY + Math.sin(th) * far * 0.7 + 300 * a * a, 6 + 18 * hash(i + 11) ** 2, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.5 }); }
      }
    }, cam);
    if (t >= 15.46) F.sky("D_WALL", { t, b: [SX - 40, SY - 20, mix(900, 0, ramp(15.46, 15.63, t)), 1], blend: "over" });
    return { flash: a >= 0 && a < FR ? 0.55 : 0, flashC: [1, 0.97, 0.85], bloom: 0.75 - 0.3 * ramp(15.4, 15.65, t), knee: 0.88, bars: 0.04 * (1 - smooth(15.4, 15.62, t)) };
  }],
  // the water draws back off the island. The hero stands on the spot, folds into a drop, and the drop lets go of the pup
  [15.65, (F, t) => {
    const d = twos(t), z = smooth(16.45, 17.15, t), cam = { x: mix(PUP[0], 640, z), y: mix(PUP[1] - 90, 360, z), zoom: mix(1.42, 1, z) };
    F.sky("PLATE", { t, tex: F.plate(t), aa: 0, ...(t < HOME ? cam : {}) });
    if (t >= HOME) return { vig: 0, grain: 0, bloom: 0, fringe: 0, sat: 1, knee: 1.05 };
    const melt = ramp(16.4, 16.68, d), K = 0.255;
    F.cels((P) => {
      boilOf(P, t);
      const fade = 1 - smooth(16.9, 17.12, t);
      if (fade > 0 && melt <= 0) P.fill([[PUP[0] - 70, PUP[1] + 40], [PUP[0] - 56, PUP[1] - 14], [PUP[0] - 66, PUP[1] - 40, 1], [PUP[0] - 28, PUP[1] - 34], [PUP[0], PUP[1] - 62, 1], [PUP[0] + 30, PUP[1] - 36], [PUP[0] + 68, PUP[1] - 44, 1], [PUP[0] + 56, PUP[1] - 12], [PUP[0] + 72, PUP[1] + 40], [PUP[0], PUP[1] + 56]], { col: "#c8fff0", col2: "#4fd8b0", grad: [PUP[0], PUP[1] - 50, PUP[0], PUP[1] + 50], hard: 0.5, jag: 16, ink: D.INK, inkW: 3, rim: "#ffffff", rimW: 6 });
      if (fade > 0) puddle(P, PUP[0], PUP[1] + 36, 82 * (1 + 0.1 * Math.sin(t * 9)) * (0.3 + 0.7 * fade), 38 * fade, fade);
      if (melt < 1) {
        if (melt <= 0) shadow(P, PUP[0], PUP[1] + 56, 84);
        const { warp, q } = melt > 0 ? melting(P, PUP[0], PUP[1] + 56, 320, 0.14 + 0.45 * melt) : { warp: (x, y) => [x, y], q: P };
        const [arm] = swing(d, [[15.75, 0.5], [15.92, 0.45], [16.08, 1.1], [16.17, 1], [16.25, 0]]);
        q.with(warp, () => q.with(act(t, { x: PUP[0], foot: PUP[1] + 56, top: PUP[1] - 250, snap: 5, lag: 0, wind: 0, keys: [[0, 0, 0.1, 0], [15.8, 0, -0.02, 0], [16.04, -0.09, 0, -0.03], [16.24, 0.08, 0.05, 0.03], [16.36, 0, 0.18, 0]] }), () =>
          D.full(q, { t: d, x: PUP[0], y: PUP[1] + 56, k: K, pose: "rest", arm, expr: "calm", open: d > 16.05 ? 0 : 1, talk: 0.7, wind: 1.4, lift: 0.25 * (1 - smooth(15.65, 16.3, d)), flare: 0.4, rim: "#ffe6a0" })));
        if (melt > 0) puddle(P, PUP[0], PUP[1] + 54 - 4 * melt, 62 + 46 * melt, 7 + 15 * melt, 0.92); // the water it has become so far
        glint(P, PUP[0] + 62, PUP[1] - 190, 12 * Math.sin(ramp(16.1, 16.4, t) * 3.14));
      } else if (t < 16.98) {
        D.dropling(P, { x: PUP[0], y: PUP[1] + 2, r: 68 * (1 + 0.08 * ramp(16.85, 16.98, t)), squash: 0.6 * Math.exp(-(t - 16.68) * 9) * Math.cos((t - 16.68) * 26), t: d, blink: t > 16.86 ? 1 : 0, laugh: smooth(16.7, 16.76, t), glow: 0.9 });
      }
      for (let i = 0; i < 18; i++) { const a = t - 16.4 - 0.1 * hash(i), th = hash(i + 6) * 6.283; if (a <= 0 || t < 16.68 || t > 16.95) continue; const r = 40 + 190 * outCubic(a * 2); D.lens(P, PUP[0] + Math.cos(th) * r, PUP[1] + Math.sin(th) * r * 0.6 + 240 * a * a, 8 * Math.max(0, 1 - a * 1.7), { tint: ["mint", "rose", "gold"][i % 3], tail: 0.5 }); }
      if (t >= 16.96) { const g = ramp(16.96, HOME, t), r = 60 + 70 * outCubic(g); P.line([0.05, 0.25, 0.5, 0.75, 0.95].map((u) => [PUP[0] + r * Math.cos(u * 3.1416), PUP[1] + 48 + r * 0.22 * Math.sin(u * 3.1416)]), [0, 8 * (1 - g), 0], "#6fe8c4"); }
    }, cam);
    // the sphere bursts: one whole, then nothing but its drops
    const burstAge = t - 15.65 - FR;
    if (burstAge < 0.24) F.sky("D_WALL", { t, b: [640, 360, 760 * outCubic(ramp(-FR, 0.24, burstAge)), 1], blend: "over" });
    if (burstAge >= 0 && burstAge < 0.5) F.cels((P) => {
      for (let i = 0; i < 60; i++) {
        const th = hash(i + 2) * 6.283, far = (260 + 900 * hash(i + 7)) * (0.3 + outCubic(burstAge * 3)), r = (10 + 44 * hash(i + 11) ** 2) * (1 - ramp(0.08, 0.5, burstAge));
        const X = 640 + Math.cos(th) * far, Y = 360 + Math.sin(th) * far * 0.62 + 300 * burstAge * burstAge;
        if (Math.abs(X - 640) > 150 + r || Math.abs(Y - 340) > 260) D.lens(P, X, Y, r, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.4 });
      }
    });
    const k = 1 - smooth(16.5, 17.15, t);
    return { bloom: 0.55 * k, vig: 0.25 * k, grain: 0.028 * k, fringe: 0.008 * k, knee: mix(1.05, 0.85, k), sat: 1 };
  }],
];

export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.6 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...LOOK, ...SHOTS[i][1](F, t) });
}
