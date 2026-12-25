// The spawn statue, Droplet: the pup turns to water. A drop falls into a crystal cave where a storm sleeps in glass, grows a body,
// hangs a thousand lenses over a dark plain, brings every ray down at once, gathers memory, files and scheduler into one sphere
// that swallows the frame, and lets go: the pup is back on its spot.
import * as D from "../cast/droplet.js";
import { auraDroplet, auraFull, auraHand, auraStorm, cracks, dusk, flat, fromBelow, hush, lifted, rising, stillDrop, stillFace } from "../cast/droplet-aura.js";
import { tube } from "../cast/droplet-body.js";
import { CAVE, DROPS, LENSES, PLAIN, SPHERE, TURN, WALL } from "../cast/droplet-air.js";
import { caveBack, caveFront, dais, plain, splash } from "../cast/droplet-places.js";
import { act, burst, hash, outBack, outCubic, ramp, shake, slash, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";
import { at, march, space, stand } from "../space.js";
import { strike } from "../strike.js";
import { against, camAt, crossing, FOCUS, HERO, STAGE, STORM_R } from "../cast/droplet-stage.js";

export const dur = 18;
export const fps = 24;
const HOME = 17.2;
const PUP = [636, 432]; // the pup's middle in the plates
const FR = 1 / 24;
const HY = 520; // the plain's horizon
const HITS = [[1.95, 16], [2.95, 9, 0.5], [4.55, 30, 0.22], [6.083, 16, 0.2], [8.45, 9], [12.6, 34, 0.3], [13.05, 20, 0.2], [13.45, 18, 0.2], [13.75, 10], [15.375, 22, 0.18]];
// the orb struck (its own two drawings first, then the shock), and the swallow, whose shock is played backwards
const STRIKES = [{ t: 12.6 + 2 * FR, x: 846, y: 250, k: 1.15, col: "#fff0c8", flat: 0, chips: 18 }];
const SWALLOW = [{ t: 15.375, x: 984, y: 427, k: 0.8, col: "#b8ffe2", flat: 0, chips: 18, lines: 0 }];
const LOOK = { bloom: 0.75, fringe: 0.008, grain: 0.028, vig: 0.32 };

export async function load(F) {
  await F.loadPlates("spawn-seal");
  for (const [n, s] of Object.entries({ CAVE, DROPS, PLAIN, LENSES, SPHERE, TURN, WALL })) F.shader(`D_${n}`, s);
  space(F, "DR_STAGE", STAGE);
}

const cave = (F, t, cam, { shaft = 560, floor = 560, glow = [950, 330], rip = [0, 0, -1], k = 1 } = {}) => F.sky("D_CAVE", { t, a: rip, b: [shaft, floor, ...glow], k, ...cam });
const sky = (F, t, cam, sun = [820, 300], dim = 0, k = 1) => F.sky("D_PLAIN", { t, b: [sun[0], sun[1], HY, dim], k, ...cam });
const lenses = (F, t, cam, unfold, from = [640, 430], sun = [820, 300], k = 1) => F.sky("D_LENSES", { t, k, a: [...from, 0], b: [sun[0], sun[1], HY - 6, unfold], blend: "over", ...cam });
const sphere = (F, t, x, y, R, k = 1) => R > 20 && k > 0 && F.sky("D_SPHERE", { t, b: [x, y, R, k], blend: "over" });
const boilOf = (P, t) => { P.boil = Math.floor(t * 8) % 3; };
const paper = (P, col, a1 = 1) => P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col, a1, step: 2000, wob: 0 });
// a soft dark behind a figure, so it stands off a busy sky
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
// the painter, painting outside one region only
function outside(P, cut) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => P.fill(pts, { ...o, cut });
  q.line = (pts, w, col, o = {}) => P.line(pts, w, col, { ...o, cut });
  return q;
}

const GOLD = ["#ffd98a", 24, -8]; // the one hard rim, toward the light
// all the light of the sky, coming down on one point. w: how wide
function column(P, t, x, y, r, w) {
  if (w <= 0.02) return;
  for (const [hw, col, a1] of [[1.5, "#5ff2c0", 0.3], [1.05, "#ff70a8", 0.42], [0.7, "#ffd25a", 0.8], [0.36, "#fffbe8", 1]]) {
    const a = r * hw * w, j = (i) => 7 * Math.sin(t * 37 + i * 3 + hw * 9);
    P.fill([[x - a * 1.7 + j(3), -800, 1], [x + a * 1.7 + j(4), -800, 1], [x + a + j(1), y, 1], [x - a + j(2), y, 1]], { col, a1, wob: 0, step: 60 });
  }
}
// lines rushing to a point, for a held breath or a blow
function spokes(P, x, y, r0, col, n = 48, seed = 0, w = 16, a1 = 1) {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.1 * hash(i + seed), r = r0 * (1 + 0.7 * hash(i + seed + 7)); P.line([[x + Math.cos(a) * 1500, y + Math.sin(a) * 1500], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75]], [w * (0.3 + hash(i + seed + 2)), 0], col, { a1, step: 300, wob: 0 }); }
}
// rays raining on the glass and the ground round it, born between t0 and t1, a splash where each lands. front: the few by the lens
function rain(P, t, view, t0, t1, n, front) {
  const spot = at(view, FOCUS), R = STORM_R * spot.k;
  for (let i = front ? 0 : 1; i < n; i++) {
    const a = t - mix(t0, t1, hash(i + 71)), near = i % 14 === 0;
    if (near !== front || a < 0 || a > 0.4) continue;
    const on = i % 3 === 0, q = -3.14159 * (0.08 + 0.84 * hash(i + 4));
    const land = on ? { x: spot.x + Math.cos(q) * R, y: spot.y + Math.sin(q) * R } : at(view, [FOCUS[0] + 13 * (hash(i + 3) - 0.5), 0, FOCUS[2] + 9 * (hash(i + 5) - 0.5)]);
    const th = -3.14159 * (0.03 + 0.94 * hash(i + 9)), p = (u) => [land.x + Math.cos(th) * 1250 * (1 - u), land.y + Math.sin(th) * 900 * (1 - u)];
    const travel = near ? 0.16 : 0.11, head = Math.min(1, a / travel), tail = ramp(travel * 0.8, 0.4, a), w = near ? 64 : 2.5 + 6 * hash(i + 2) ** 2, W = (u) => mix(w, 2.5, u);
    const col = ["#5ff2c0", "#ff70a8", "#ffd25a", "#fff0b0"][i % 4], mid = mix(tail, head, 0.5);
    P.line([p(tail), p(mid), p(head)], [W(tail), W(mid), W(head)], col, { a1: near ? 0.85 : 0.6, step: 60, wob: 0 });
    P.line([p(tail), p(mid), p(head)], [W(tail) * 0.3, W(mid) * 0.34, W(head) * 0.4], "#fffbe8", { a1: near ? 1 : 0.7, step: 60, wob: 0 });
    const g = (a - travel) / 0.17, s = near ? 2.2 : 0.75;
    if (g < 0 || g >= 1) continue;
    const r = s * (8 + 40 * outCubic(g)), ring = D.ring(land.x, land.y, r, r * 0.34, 14);
    P.line([...ring, ring[0]], [4.5 * s * (1 - g), 4.5 * s * (1 - g)], col, { wob: 0 });
    for (let j = -2; j <= 2; j++) P.line([[land.x + j * r * 0.25, land.y - 3], [land.x + j * r * 0.75, land.y - r * (1.15 - 0.2 * Math.abs(j))]], [5 * s * (1 - g), 0], "#fffbe8", { wob: 0 });
    glint(P, land.x, land.y, 7 * s * (1 - g), col);
  }
}
// the held breath: every ray is in place, and she opens her eyes
function eyeCut(F, t) {
  const d = twos(t), u = ramp(12.25, 12.6, t), snap = smooth(12.375, 12.42, t), cam = { x: 640, y: 232, zoom: mix(2.34, 2.5, outCubic(u)) + 0.1 * snap };
  const lids = t < 12.375 ? 0 : t < 12.417 ? 0.4 : 0.72, beam = snap * Math.exp(-Math.max(0, t - 12.44) * 9);
  F.cels((P) => {
    paper(P, "#07011a");
    for (let i = 0; i < 46; i++) { // the rays, stopped where they meet, behind her
      const a = (i / 46) * 6.283 + 0.11 * hash(i), r0 = 130 + 60 * hash(i + 4);
      P.line([[640 + Math.cos(a) * 640, 230 + Math.sin(a) * 420], [640 + Math.cos(a) * r0, 230 + Math.sin(a) * r0 * 0.8]], [3 + 10 * hash(i + 2) ** 2, 0], ["#5ff2c0", "#ff70a8", "#ffd25a", "#fff6d8"][i % 4], { a1: 0.2 + 0.5 * snap, step: 40, wob: 0 });
    }
    rising(P, t * 0.4, { x: 640, y: 460, rx: 330, h: 340, n: 14, s: 0.5, seed: 23, hole: 170 });
    auraDroplet(P, { t: d, lids, beam, glow: 1.4 + 0.8 * snap, veil: 1, dark: 0.12, edge: ["#ffd98a", 16, -6], wind: 2.2 + 2 * snap, lift: 0.3 + 0.5 * u, look: [0, 1], crown: { drop: 34 } });
    // the light comes from under her
    P.fill(D.ring(640, 392, 170, 62, 24), { col: "#5ff2c0", a1: 0.16 + 0.22 * snap, add: 1, soft: 60, wob: 0 });
  }, cam);
  return { flash: t >= 12.417 && t < 12.417 + FR ? 0.22 : 0, flashC: [0.8, 1, 0.92], bloom: 0.8, knee: 0.86, vig: 0.56, bars: 0.12, grain: 0.03, fringe: 0.004 + 0.008 * beam };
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
      if (g > 0) stillDrop(P, { x: PUP[0], y: PUP[1] + 2, r: 68 * g, t, squash: 0.12 * Math.sin((t - 0.9) * 14) * Math.exp(-(t - 0.9) * 8), glow: 1 });
    }, cam);
    return { bloom: 0.75 * k, vig: 0.3 * k, grain: 0.028 * k, fringe: 0.008 * k, knee: mix(1.05, 0.75, k), sat: 1 };
  }],
  // the cave. The drop falls, lands and does not move; the camera goes up to what is sealed there, and it laughs at her
  [1.25, (F, t) => {
    const d = twos(t), floor = 560, R = 64, land = 1.95, u = ramp(1.25, land, t), y = t < land ? mix(-70, floor - R, u * u * 0.8 + u * 0.2) : floor - R;
    const a = t - land, go = smooth(2.45, 2.9, t), push = ramp(2.9, 3.85, t);
    const cam = {
      x: mix(mix(625, 650, smooth(1.3, 2.1, t)), 836 + 14 * push, go),
      y: mix(mix(Math.max(y, 222), 390, smooth(1.45, 2.1, t)), 382 - 6 * push, go),
      zoom: mix(mix(1.06, 1.08, smooth(1.25, 1.95, t)), 1.42 + 0.09 * push, go),
    };
    const laughing = t >= 2.95 && t < 3.55, rip = t > land ? [560, floor + 4, a] : [0, 0, -1];
    cave(F, t, cam, { rip, glow: [950, 320], k: 1 - 0.2 * smooth(3.3, 3.7, t) });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); dais(P, 950, 312, 128, floor); }, cam);
    F.cels((P) => {
      P.with(act(t, { x: 950, foot: 450, top: 174, snap: 4, keys: [[0, 0, 0, 0], [2.5, -0.01, 0.04, 0], [2.95, -0.05, -0.04, 0], [3.25, 0.05, 0.05, 0], [3.55, 0.07, 0.02, 0]] }), () =>
        auraStorm(P, { x: 950, y: 312 + 4 * Math.sin(t * 2), r: 138, t: d, mood: t < 2.95 ? "sleep" : laughing ? "laugh" : "glare", laugh: smooth(2.95, 3.15, t) }));
      if (laughing) for (let i = 0; i < 3; i++) { // the laugh goes out in rings, and dies
        const g = ((t - 2.95) * 1.7 + i / 3) % 1, r = 150 + 190 * g, fade = (1 - g) * (1 - smooth(3.35, 3.55, t));
        for (const s of [-1, 1]) P.line([-0.6, -0.2, 0.2, 0.6].map((q) => [950 + s * Math.cos(q) * r, 312 + Math.sin(q) * r * 0.9]), [0, 13 * fade, 13 * fade, 0], i % 2 ? "#ffb02e" : "#fff2d0", { a1: fade });
      }
    }, cam);
    F.cels((P) => {
      boilOf(P, t);
      const sq = t < land ? -0.7 * u : 0.55 * Math.exp(-a * 9) * Math.cos(a * 18);
      hush(P, 560, floor - 70, 150, 130, 0.55 * smooth(2.9, 3.5, t));
      rising(P, t, { x: 560, y: floor, rx: 190, h: 260, n: 16, s: 0.7, k: smooth(3.0, 3.6, t), seed: 41, hole: 78, rim: "#9fffe0" });
      stillDrop(P, { x: 560, y, r: R, squash: sq, t: d, glow: 0.8, lids: smooth(3.55, 3.68, d) });
      splash(P, a, 560, floor + 2, 0.85);
      if (t < land) for (let i = 0; i < 5; i++) P.line([[560 + (i - 2) * 30, y - 120 - 60 * hash(i)], [560 + (i - 2) * 27, y - 62]], [0, 4, 0], i % 2 ? "#b8ffe2" : "#ffc0d8", { a1: 0.8 * u });
      caveFront(P, { low: 700 });
    }, cam);
    return { bars: 0.07 * smooth(2.4, 2.8, t), bloom: 0.95 };
  }],
  // the water stands up, and there is somebody: she does not look, and the cave goes quiet round her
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
      cave(F, t, cam, { shaft: 640, floor, glow: [640, 420], rip: [640, floor + 4, (t - 3.9) % 0.45], k: 1 - 0.45 * z * (1 - up) });
      F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); }, cam);
      F.cels((P) => {
        boilOf(P, t);
        if (up <= 0) {
          rising(P, t, { x: 640, y: floor, rx: 240, h: 240, n: 22, s: 0.75, seed: 41, hole: 96, rim: "#9fffe0" });
          stillDrop(P, { x: 640, y: floor - 70, r: 70 + 10 * z, squash: 0.2 * smooth(4.0, 4.18, t), t: d, glow: 0.8 + z, lids: 1 - smooth(3.93, 4.05, d) });
          for (let i = 0; i < 16; i++) { const th = (i / 16) * 6.283, r = 230 - 150 * ((t * 2.4 + hash(i)) % 1); D.lens(P, 640 + Math.cos(th) * r, floor - 75 + Math.sin(th) * r * 0.7, 3 + 4 * hash(i + 4), { tint: i % 2 ? "rose" : "mint", glow: 0.7 }); }
        } else {
          const g = outCubic(ramp(rise, hit - 0.04, t)), k = mix(0.1, 0.47, g);
          ribbons(P, t, 640, floor + 30, 700, 250 * (0.4 + 0.6 * up), up);
          waterBody(P, t, 640, mix(floor, 664, up), k * (1 + 0.3 * (1 - g)), k);
          stillFace(P, 640, mix(floor, 664, up) - 1055 * k, Math.max(34, 150 * k));
          splash(P, t - rise, 640, floor + 8, 1.5);
          ribbons(P, t + 0.33, 640, floor + 40, 340, 200, up);
        }
      }, cam);
      return { bloom: 1.1, bars: 0.07 };
    }
    const settle = outCubic(ramp(out, out + 0.6, t)), cam = { x: 640, y: mix(350, 362, settle), zoom: mix(1.13, 1.03, settle) }, dim = smooth(out, out + 0.35, t);
    cave(F, t, cam, { shaft: 640, floor, glow: [640, 250], rip: [640, floor + 4, a], k: 1 - 0.6 * dim });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor }); paper(P, "#0c0326", 0.56 * dim); }, cam);
    F.sky("SPEED", { t, a: "#fff0c8", aa: 0.8 * (1 - ramp(out, out + 0.25, t)), b: [640, 300, 0.45, 0], blend: "over" });
    F.cels((P) => {
      boilOf(P, t);
      // a tall blade of light behind her and nothing else
      for (const [w, col, a1] of [[190, "#c2408c", 0.3], [116, "#ff86b4", 0.3], [58, "#ffd9b0", 0.24]]) P.fill([[640 - w * 0.5, -200, 1], [640 + w * 0.5, -200, 1], [640 + w, 668, 1], [640 - w, 668, 1]], { col, a1: a1 * dim, wob: 0, step: 40 });
      cracks(P, 640, 660, 430, smooth(out, out + 0.45, t), "#ffd98a", 11);
      puddle(P, 640, 662, 210, 26);
      rising(P, t, { x: 640, y: floor + 30, rx: 430, h: 560, n: 34, k: smooth(out, out + 0.3, t), seed: 9, hole: 185 });
      P.with(fromBelow(640, 668, 540, 0.19), () => auraFull(P, { t: d, x: 640, y: 668, k: 0.465, pitch: 0.05, lids: 0, dark: 0.06 * dim, veil: 0.9, smirk: 0.5, wind: mix(3.4, 2.2, settle), lift: mix(1, 0.45, settle), flare: mix(0.9, 0.45, settle), edge: GOLD, crown: { drop: 26 } }));
      splash(P, a + 0.06, 640, 664, 1.35);
      for (let i = 0; i < 22; i++) { const th = hash(i) * 6.283, r = 120 + 520 * outCubic(a * 1.6 * (0.4 + hash(i + 3))); D.lens(P, 640 + Math.cos(th) * r, 320 + Math.sin(th) * r * 0.7 + 220 * a * a, (4 + 14 * hash(i + 8)) * (1 - ramp(0.25, 0.7, a)), { tint: ["mint", "rose", "water"][i % 3], tail: 0.6 }); }
      caveFront(P, { low: 712 });
    }, cam);
    return { flash: t < out + FR ? 0.35 : 0, flashC: [0.95, 1, 0.96], bloom: 0.6, knee: 0.88, bars: 0.07, vig: 0.42, zoomBlur: 0.12 * Math.exp(-a * 12) };
  }],
  // its new hand: one, raised out of the dark, turned to the light under it, and closed once. Every drop in the air comes to it
  [5.25, (F, t) => {
    const d = twos(t), shuts = 6.0833, u = ramp(5.25, 6.25, t), cam = { x: 640, y: 392 - 20 * u, zoom: mix(1.02, 1.15, outCubic(u)), roll: 0.05 - 0.03 * u };
    const bg = { x: 640, y: 330, zoom: 1.9 + 0.1 * u }, up = 1 - (1 - ramp(5.25, 5.75, d)) ** 2, wx = 672, wy = mix(830, 556, up), hx = wx, hy = wy - 195;
    const hand = (Q, curl, water) => auraHand(Q, wx, wy, { s: 2.75, m: -1, a: key(d, [[5.25, 0.1], [5.75, 0.02]]), curl, water });
    const arm = tube([[wx - 252, 1000], [wx + 5, wy + 40]], [360, 214]), cuff = tube([[wx - 48, wy + 140], [wx + 7, wy + 16]], [258, 228]);
    if (t >= shuts && t < shuts + 2 * FR) { // it shuts: two drawings, the second turned inside out
      const first = t < shuts + FR, bg_ = first ? "#f2fff6" : "#12042a", fg = first ? "#12042a" : "#ffe27a";
      F.cels((P) => {
        paper(P, bg_);
        spokes(P, hx, hy + 20, first ? 250 : 200, fg, 70, first ? 0 : 19, 20);
        const Q = flat(P, fg);
        Q.fill(arm, {}); hand(Q, 1, 0); Q.fill(cuff, {});
        if (!first) for (const r of [210, 330]) { const q = D.ring(hx, hy + 30, r, r, 40); P.line([...q, q[0]], [10, 10], "#8fffd8", { wob: 0 }); }
      }, cam);
      return { grain: 0.05, bloom: 0, vig: 0 };
    }
    const shut = smooth(5.55, 6.083, t);
    cave(F, t, bg, { shaft: 640, floor: 640, glow: [640, 520], k: 0.6 });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor: 500 }); }, bg);
    F.sky("MIST", { t, a: "#0a0222", aa: 0.9, b: [0, 0, 0, 3], blend: "over" });
    F.cels((P) => {
      boilOf(P, t);
      P.fill(D.ring(wx, 760, 440, 200, 28), { col: "#3fd8a8", a1: 0.5, add: 0.6, soft: 170, step: 40, wob: 0 });
      P.fill(D.ring(hx, hy, 280, 280, 28), { col: "#c24a98", a1: 0.35 + 0.25 * shut, add: 0.5, soft: 150, step: 40, wob: 0 });
      const Q = dusk(P, 0.14); // white fur, a hard rim for its edge
      Q.fill(arm, { col: "#e6dcf8", col2: "#7c68b0", grad: [wx, wy, wx - 190, 930], shade: "#3a2468", shadeW: 84, ink: D.INK, inkW: 5, rim: "#ffd98a", rimW: 20, rimDir: [0.9, -0.3] });
      hand(Q, key(d, [[5.25, -0.3], [5.5, 0], [5.75, 0.2], [5.916, 0.44], [6.083, 1]]), 1 - 0.5 * shut); // one slow close
      Q.fill(cuff, { col: "#fdf9ff", col2: "#b2a2dc", grad: [wx, wy, wx - 46, wy + 160], shade: "#4a3478", shadeW: 40, ink: D.INK, inkW: 5, rim: "#ffd98a", rimW: 14, rimDir: [0.9, -0.3] });
      Q.line([[wx - 134, wy + 80], [wx - 28, wy + 99], [wx + 98, wy + 89]], [11, 12, 11], "#f2b646", { clip: cuff });
      // the drops hang where they are, then all come to the fist, and the light in it grows
      P.fill(D.ring(hx, hy + 40, 40 + 90 * shut, 40 + 90 * shut, 18), { col: "#d8fff0", a1: 0.14 * shut * (t < shuts ? 1 : 0.4), add: 1, soft: 40 + 60 * shut, wob: 0 });
      const still = Math.min(t, 5.55);
      for (let i = 0; i < 44; i++) {
        const g = (hash(i + 2) + still * (0.06 + 0.08 * hash(i + 6))) % 1, x = 120 + 1040 * hash(i + 14), y = 700 - 720 * g;
        if (Math.abs(x - wx) < 190 && y > 150) continue;
        const pull = shut ** (1 + hash(i)), X = mix(x, hx, pull), Y = mix(y, hy + 40, pull);
        if (pull > 0.02 && pull < 0.96) P.line([[mix(X, x, 0.55), mix(Y, y + 40, 0.55)], [X, Y]], [0, 6], i % 2 ? "#ffc0d8" : "#c0ffe6", { a1: 0.85 });
        if (pull < 0.96 && t < shuts) D.lens(P, X, Y, (5 + 13 * hash(i + 31)) * (1 - 0.5 * pull), { tint: ["mint", "rose", "gold"][i % 3], glow: 0.8 });
      }
      const g = ramp(shuts + 2 * FR, 6.25, t);
      if (g > 0 && g < 1) for (const [m, w] of [[1, 14], [0.62, 7]]) { const r = (140 + 700 * outCubic(g)) * m; P.line([...D.ring(hx, hy + 30, r, r, 30), [hx + r, hy + 30]], [w * (1 - g), w * (1 - g)], "#c4ffe6", { a1: 1 - g }); }
    }, cam);
    return { bloom: 0.5, knee: 0.92, bars: 0.07, vig: 0.45 };
  }],
  // found from behind, huge and still, the crown lit: it laughs at her back, small and far off
  [6.2, (F, t) => {
    const d = twos(t), u = ramp(6.2, 7.0, t), bg = { x: 640, y: 340, zoom: 1.16 + 0.07 * u }, cam = { x: 640, y: mix(372, 356, u), zoom: mix(1.0, 1.08, outCubic(u)), roll: -0.04 };
    cave(F, t, bg, { shaft: 880, floor: 600, glow: [880, 270], k: 0.62 });
    F.cels((P) => {
      boilOf(P, t); caveBack(P, { floor: 600 }); paper(P, "#0c0326", 0.44); dais(P, 880, 262, 92, 600);
      P.fill(D.ring(880, 262, 230, 230, 30), { col: "#ff70a8", a1: 0.4, add: 0.5, soft: 130, step: 40, wob: 0 });
      auraStorm(P, { x: 880, y: 262 + 4 * Math.sin(t * 2), r: 106, t: d, mood: "laugh" });
      for (let i = 0; i < 3; i++) { const g = ((t - 6.25) * 1.7 + i / 3) % 1, r = 120 + 150 * g; for (const s of [-1, 1]) P.line([-0.6, -0.2, 0.2, 0.6].map((q) => [880 + s * Math.cos(q) * r, 262 + Math.sin(q) * r * 0.9]), [0, 10 * (1 - g), 10 * (1 - g), 0], i % 2 ? "#ffb02e" : "#fff2d0", { a1: 1 - g }); }
    }, bg);
    F.cels((P) => {
      boilOf(P, t);
      cracks(P, 360, 690, 520, 1, "#ffd98a", 21);
      rising(P, t, { x: 360, y: 740, rx: 430, h: 700, n: 30, s: 1.1, seed: 61, hole: 230 });
      against(P, { x: 350, y: 1016, k: 0.69, t: d * 0.5, blow: 0.2 + 0.1 * u, rest: true });
    }, cam);
    return { bloom: 0.7, vig: 0.46, bars: 0.07 };
  }],
  // she turns her head late, and only as far as she must: eyes shut in the hard shadow, one corner of the mouth up
  [7.0, (F, t) => {
    const d = twos(t), u = ramp(7.0, 7.45, t), bg = { x: 470, y: 320, zoom: 1.7 }, cam = { x: 640 - 8 * u, y: 258, zoom: mix(1.66, 1.78, u), roll: 0.07 };
    const by = smooth(7.06, 7.34, d);
    cave(F, t, bg, { shaft: 930, floor: 640, glow: [880, 260], k: 0.4 });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor: 640 }); paper(P, "#0c0326", 0.6); }, bg);
    F.cels((P) => {
      boilOf(P, t);
      rising(P, t * 0.6, { x: 640, y: 560, rx: 430, h: 440, n: 18, s: 0.7, seed: 61, hole: 190 });
      P.with(fromBelow(640, 760, 700, 0.14), () => auraDroplet(P, { t: d, yaw: mix(0.44, -0.12, by), pitch: -0.05, roll: mix(0.09, -0.03, by), lids: 0, veil: 1, dark: 0.1, smirk: smooth(7.3, 7.4, d), wind: 2.4, lift: 0.4, edge: ["#ffd98a", 20, -7], crown: { drop: 30 } }));
    }, cam);
    return { bloom: 0.62, knee: 0.88, vig: 0.5, bars: 0.09 };
  }],
  // and the laughing stops. It sees what it is laughing at, and draws back from her
  [7.45, (F, t) => {
    const d = twos(t), u = ramp(7.45, 7.9, t), cow = outCubic(ramp(7.62, 7.82, d)), cam = { x: 640, y: 360, zoom: mix(1.18, 0.98, smooth(7.6, 7.85, t)), roll: 0.06 };
    const bg = { x: 700, y: 330, zoom: 1.4 }, sx = 690 + 190 * cow, sy = 342 - 44 * cow, r = 262 - 96 * cow;
    cave(F, t, bg, { shaft: 880, floor: 620, glow: [880, 270], k: 0.5 });
    F.cels((P) => { boilOf(P, t); caveBack(P, { floor: 620 }); paper(P, "#0c0326", 0.4 + 0.3 * cow); }, bg);
    F.cels((P) => {
      boilOf(P, t);
      dais(P, sx, sy, r * 0.8, 720);
      auraStorm(P, { x: sx + 5 * cow * Math.sin(d * 70), y: sy, r, t: d, mood: t < 7.54 ? "laugh" : t < 7.64 ? "glare" : "fear" });
      // the air from her side of the cave, pressing on the glass
      for (let i = 0; i < 26; i++) {
        const g = (hash(i + 4) + (t - 7.45) * (0.9 + 1.4 * hash(i + 9))) % 1, x = -200 + 1500 * g, y = 60 + 620 * hash(i + 2);
        if (cow <= 0 || Math.hypot(x - sx, y - sy) < r * 1.15) continue;
        P.line([[x - (90 + 160 * hash(i)) * cow, y + 6], [x, y]], [0, 3 + 4 * hash(i + 1)], i % 2 ? "#c4ffe6" : "#ffd98a", { a1: 0.6 * cow * (1 - 0.5 * u) });
      }
    }, cam);
    return { bloom: 0.7, vig: 0.5, bars: 0.07 };
  }],
  // the dark plain. One finger, raised once and no further; the light goes out of the sky round her and the storm draws back
  [7.9, (F, t) => {
    const d = twos(t), u = smooth(7.9, 9.2, t), cam = { x: 640, y: mix(372, 346, u), zoom: mix(1.08, 1.0, u) };
    const lift = smooth(8.02, 8.45, d), dim = smooth(8.02, 8.6, t), sun = [430, 330], cow = outCubic(ramp(8.45, 9.0, d));
    sky(F, t, cam, sun, 0.5 + 0.45 * dim, 0.9 - 0.45 * dim);
    F.cels((P) => {
      boilOf(P, t); plain(P, { hy: HY, sun: sun[0], t }); paper(P, "#08021c", 0.16 + 0.42 * dim);
      // what light is left stands behind her
      P.fill(D.ring(424, 290, 260, 300, 32), { col: "#ff8a6a", a1: 0.6, soft: 210, wob: 0, step: 40 });
      P.with(act(t, { x: 1015, foot: 440, top: 180, snap: 4, keys: [[0, 0, 0, 0], [8.15, -0.06, 0.04, 0], [8.55, 0.16, 0.05, 0], [8.95, 0.06, 0.03, 0]] }), () => auraStorm(P, { x: 972 + 96 * cow, y: 300 + 7 * Math.sin(t * 1.9), r: 138 - 40 * cow, t: d, mood: "fear" }));
    }, cam);
    F.cels((P) => {
      boilOf(P, t);
      const hx = 410, hy = 792, k = 0.54, a = t - 8.45, tx = hx + (1006 - 640) * k, ty = hy + (135 - 1290) * k;
      cracks(P, hx, 690, 560, smooth(8.45, 8.85, t), "#ffd98a", 3);
      rising(P, t, { x: hx, y: 700, rx: 420, h: 600, n: 34, k: smooth(8.0, 8.5, t), seed: 5, hole: 185 });
      if (a >= 0) for (let i = 0; i < 3; i++) { const g = ramp(i * 0.12, 0.6 + i * 0.12, a); if (g > 0 && g < 1) P.line([...D.ring(tx, ty, 620 * outCubic(g), 340 * outCubic(g), 30), [tx + 620 * outCubic(g), ty]], [7 * (1 - g), 7 * (1 - g)], i % 2 ? "#b8ffe2" : "#fff4d0", { a1: 1 - g }); }
      P.with(fromBelow(hx, hy, 660, 0.18), () =>
        auraFull(P, { t: d, x: hx, y: hy, k, yaw: 0.16, pitch: -0.05, arm: lifted(lift), lids: 0, veil: 0.92, dark: 0.02 + 0.08 * dim, smirk: smooth(8.5, 8.7, d), wind: 2.6, lift: 0.25 + 0.55 * dim, flare: 0.35 + 0.55 * dim, edge: GOLD, glow: 1 + 0.5 * lift, crown: { drop: 24 } }));
      for (let i = 0; i < 26 && t > 8.7; i++) { // the sky's rays take their places, one after another, all on her fingertip
        const g = outCubic(ramp(8.7 + 0.45 * hash(i + 5), 8.84 + 0.45 * hash(i + 5), t)); if (g <= 0) continue;
        const th = (i / 26) * 6.283 + 0.11 * hash(i), from = [tx + Math.cos(th) * 1400, ty + Math.sin(th) * 1000], to = [tx + Math.cos(th) * 46, ty - 14 + Math.sin(th) * 46];
        P.line([from, [mix(from[0], to[0], g), mix(from[1], to[1], g)]], [2 + 9 * hash(i + 2), 1], ["#8fffd8", "#ff86b4", "#ffd25a", "#fff6d8"][i % 4], { a1: 0.85, step: 60, wob: 0 });
      }
      if (a >= 0) glint(P, tx + 4, ty - 16, 18 * Math.exp(-a * 2.4) + 8);
    }, cam);
    return { bloom: 0.55, knee: 0.88, bars: 0.09, vig: 0.42 };
  }],
  // the finger, against the sun
  [9.3, (F, t) => {
    if (t >= 9.79) { // and her behind it: eyes still shut, while the lenses open over her
      const d = twos(t), u = ramp(9.79, 10.3, t), cam = { x: 640, y: 352 - 8 * u, zoom: mix(1.02, 1.09, outCubic(u)), roll: -0.05 };
      const bg = { x: 640, y: 290 - 20 * u, zoom: 1.3 }, sun = [520, 228];
      sky(F, t, bg, sun, 0.96, 0.46);
      lenses(F, t, bg, ramp(9.75, 10.3, t) * 0.6, [640, 120], sun);
      F.cels((P) => {
        boilOf(P, t);
        paper(P, "#08021c", 0.36);
        P.fill(D.ring(478, 250, 330, 340, 32), { col: "#ff9a5a", a1: 0.9, soft: 150, wob: 0, step: 40 });
        P.fill(D.ring(478, 250, 214, 214, 40), { col: "#ffe0a0", a1: 0.95, soft: 6, wob: 0, step: 24 });
        rising(P, t, { x: 500, y: 760, rx: 720, h: 720, n: 30, s: 1.3, seed: 11, hole: 300 });
        // from below: her chin up, looking down her nose with her eyes shut
        P.with(fromBelow(470, 800, 760, 0.22), () => auraFull(P, { t: d, x: 470, y: 1190, k: 0.86, yaw: 0.14, pitch: -0.12, roll: -0.05, arm: lifted(1), lids: 0, veil: 1, dark: 0.46, smirk: 0.35, wind: 2.8, lift: 0.55, flare: 0.6, legs: false, edge: ["#ffd98a", 18, -7], glow: 1.4 }));
        glint(P, 800, 236, 30 * Math.sin(ramp(9.98, 10.3, t) * 3.14));
      }, cam);
      return { bloom: 0.65, bars: 0.09, vig: 0.44 };
    }
    const d = twos(t), u = ramp(9.3, 10.3, t), cam = { x: 640, y: 350 - 16 * u, zoom: mix(1.0, 1.12, outCubic(u)), roll: -0.1 };
    const bg = { x: 640, y: 250 - 30 * u, zoom: 1.32 + 0.1 * u }, sun = [700, 170];
    sky(F, t, bg, sun, 0.75, 0.82);
    lenses(F, t, bg, 0.34 * ramp(9.75, 10.3, t), [632, 66], sun);
    F.cels((P) => {
      boilOf(P, t);
      const wx = 590, wy = 530 - 40 * smooth(9.3, 9.72, d), Q = dusk(P, 0.14);
      // it comes to its place slowly, and stops there
      const rot = -0.07 * (1 - smooth(9.3, 9.7, d)), ex = wx, ey = wy + 420, co = Math.cos(rot), si = Math.sin(rot);
      const turn = (x, y, z = 1) => [ex + (x - ex) * co - (y - ey) * si, ey + (x - ex) * si + (y - ey) * co, z];
      rising(P, t, { x: wx, y: 760, rx: 700, h: 700, n: 22, s: 1.1, seed: 31, hole: 210 });
      Q.with(turn, () => {
        D.pointHand(Q, wx, wy, { s: 2.2, m: -1, a: 0, glow: 1.6, t: d, drop: false });
        // sleeve and turned-back cuff, one outline
        const q = [[wx - 96, wy - 2, 1], [wx + 96, wy - 20, 1], [wx + 122, wy + 66], [wx + 160, wy + 150], [wx + 270, wy + 330, 1], [wx - 260, wy + 340, 1], [wx - 134, wy + 150], [wx - 104, wy + 76]];
        Q.fill(q, { col: "#fbf7ff", col2: "#d8ccf4", grad: [wx, wy, wx, wy + 300], shade: "#a896dc", shadeW: 40, ink: D.INK, inkW: 5, rim: "#ffc860", rimW: 14 });
        for (const l of [[[wx - 60, wy + 100], [wx - 30, wy + 190], [wx - 110, wy + 310]], [[wx + 80, wy + 90], [wx + 60, wy + 190], [wx + 130, wy + 310]]]) Q.line(l, [0, 6, 0], "#8f7ec2", { clip: q });
        Q.line([[wx - 110, wy + 82], [wx, wy + 66], [wx + 130, wy + 62]], [5, 6, 5], "#8f7ec2", { clip: q });
        Q.line([[wx - 104, wy + 24], [wx + 110, wy + 2]], [13, 13], "#f2b646", { clip: q });
        Q.line([[wx - 102, wy + 20], [wx + 108, wy - 2]], [3, 3], "#ffecad", { clip: q });
      });
      const tx = wx + 42, ty = wy - 385;
      for (let i = 0; i < 3; i++) { const g = ramp(9.62 + i * 0.1, 10.2 + i * 0.1, t); if (g > 0 && g < 1) P.line([...D.ring(tx, ty, 700 * outCubic(g), 700 * outCubic(g), 30), [tx + 700 * outCubic(g), ty]], [9 * (1 - g), 9 * (1 - g)], i % 2 ? "#b8ffe2" : "#fff6da", { a1: 1 - g }); }
      glint(P, tx, ty, 12 + 28 * Math.sin(ramp(9.62, 9.96, t) * 3.14));
    }, cam);
    return { bloom: 0.8, bars: 0.09, vig: 0.42 };
  }],
  // a thousand lenses, in one move: low before her, her finger up and her eyes shut, up through the drops, one of them crossing with
  // her turned over inside it, then behind her shoulder as every row fires into one point. Her eyes open. The finger comes down,
  // all the light of the sky with it, and from further back, she whole against the night, the glass comes apart
  [10.3, (F, t) => {
    const d = twos(t), view = camAt(t), hit = 12.6, out = hit + 2 * FR, struck = 13.05, shift = struck + 3 * FR, burstAt = 13.45, cracked = t >= struck, before = t < hit;
    if (t >= 12.25 && before) return eyeCut(F, t);
    const air = {
      t,
      a: [ramp(11.5, 12.42, t), before ? 0.55 * smooth(11.72, 12.0, t) + 0.55 * smooth(12.12, 12.55, t) : 0.34 * (1 - smooth(12.75, 13.15, t)), ramp(10.8, 11.35, t),
        before ? mix(0.5, 0.25, smooth(11.0, 11.4, t)) + 0.55 * smooth(11.72, 12.02, t) + 0.4 * smooth(12.25, 12.55, t) : mix(1.55, 0.3, smooth(13.45, 13.75, t))], // the storm bursts and the evening comes back
      c: crossing(view, t),
      d: [t < out ? 1 : 1 - smooth(12.68, 12.86, t), t < out ? 0 : 2 + 34 * outCubic(ramp(out, 13.3, t)), 1 - smooth(10.33, 10.95, t) + smooth(13.45, 13.75, t), before ? 1.3 * smooth(12.08, 12.58, t) ** 2 : 0],
    };
    const sx = 860, sy = 336, sr = 124; // the glass in its own drawing, stood on the point the light goes to
    const orb = stand(F, view, FOCUS, { ax: sx, foot: sy, px: 2 * sr, m: 2 * STORM_R });
    const feet = stand(F, view, HERO, { ax: 640, foot: 700, px: 620, m: 2 });
    const spot = at(view, FOCUS), zoomAt = [spot.x / 1280, 1 - spot.y / 720];
    // she does not move. The finger is up until the blow, down in it, and stays there; only the air throws her hair and coat
    const sweep = before ? 0 : 1;
    const blast = 0.5 * kick(t, out) + kick(t, struck) + kick(t, burstAt);
    const her = { x: 640, y: 700, k: before ? 0.5 : 0.57, t: d * 0.6, sweep, blow: before ? 0.3 + 0.35 * smooth(11.9, 12.25, t) : 0.45 + 0.7 * Math.abs(blast), glance: smooth(13.08, 13.25, d) };
    // her shadow, thrown long away from the light
    const casts = (P, k) => {
      P.fill([[590, 690], [700, 694], [430 - 260 * k, 790 + 90 * k], [200 - 260 * k, 770 + 90 * k]], { col: "#07020f", a1: 0.62 * k, soft: 8, wob: 0, step: 30 });
      P.fill(D.ring(650, 700, 170, 20, 18), { col: "#07020f", a1: 0.8, soft: 8, wob: 0 });
    };
    // her front drawing, the same before the lens and inside it
    const front = { t: d, x: 640, y: 700, k: 0.5, yaw: 0.12, pitch: -0.05, arm: lifted(1), lids: 0, veil: 0.9, dark: 0.06, smirk: 0.8, glow: 1.4, wind: 2.8, lift: 0.3 + 0.45 * smooth(10.8, 11.2, d), flare: 0.5 + 0.5 * smooth(10.8, 11.2, d), edge: ["#ffd98a", 26, -8], crown: { drop: 24 } };

    if (t >= hit && t < out) { // two drawings of nothing but the cuts, the second turned inside out
      const first = t < hit + FR, bg = first ? "#fff6e0" : "#1a0428", fg = first ? "#1a0428" : "#ffe27a";
      F.cels((P) => {
        paper(P, bg);
        for (let i = 0; i < 120; i++) {
          const a = hash(i + (first ? 0 : 7)) * 6.283, r = (first ? 190 : 150) + 220 * hash(i + 4), w = 1 + 9 * hash(i + 2) ** 3;
          P.line([[spot.x + Math.cos(a) * 1500, spot.y + Math.sin(a) * 1500], [spot.x + Math.cos(a) * r, spot.y + Math.sin(a) * r]], [w * 3, 0.5], !first && i % 3 === 0 ? ["#5ff2c0", "#ff70a8"][i % 2] : fg, { step: 400, wob: 0 });
        }
        if (!first) for (const [r, w] of [[250, 14], [430, 7]]) { const q = D.ring(spot.x, spot.y + 170, r, r * 0.2, 40); P.line([...q, q[0]], [w, w], fg, { wob: 0 }); }
      });
      F.cels((P) => { P.fill(D.ring(sx, sy, sr * 1.06, sr * 1.06, 30), { col: fg }); if (!first) P.fill(D.ring(sx, sy, sr * 0.5, sr * 0.5, 24), { col: bg }); }, orb);
      F.cels((P) => against(P, { ...her, sweep: first ? 0.45 : 1, only: fg }), feet);
      return { grain: 0.05, bloom: 0, vig: 0 };
    }

    march(F, "DR_STAGE", view, air);
    if (before) {
      F.cels((P) => rain(P, t, view, 11.7, 12.2, 110, false));
      F.cels((P) => {
        boilOf(P, t);
        auraStorm(P, { x: sx, y: sy, r: sr, t: d, mood: "fear" });
      }, orb);
      // the fall: lines rushing into the point
      const dive = smooth(11.68, 11.8, t) * (1 - smooth(11.92, 12.05, t));
      if (dive > 0) F.sky("SPEED", { t, a: "#fff0c8", aa: 0.6 * dive, b: [spot.x, spot.y, 0.55, 0], blend: "over" });
      if (feet.z > 0.6) {
        if (t < 11.4) F.cels((P) => {
          boilOf(P, t);
          P.fill(D.ring(650, 702, 190, 22, 18), { col: "#07020f", a1: 0.75, soft: 9 });
          rising(P, t, { x: 640, y: 700, rx: 420, h: 520, n: 28, k: smooth(10.5, 11.0, t), seed: 17, hole: 150 });
          P.with(fromBelow(640, 700, 560, 0.13), () => auraFull(P, front));
          glint(P, 824, 152, 9 + 22 * Math.exp(-Math.abs(t - 10.9) * 6));
        }, feet);
        else F.cels((P) => {
          boilOf(P, t);
          // seen from above she is shorter, as a standing thing is
          const tall = 0.45 + 0.55 * Math.cos(Math.atan2(view.eye[1] - 1.2, Math.hypot(view.eye[0] - HERO[0], view.eye[2] - HERO[2])));
          const high = 1 - smooth(11.72, 11.95, t);
          if (high > 0) for (const [rx, a1] of [[430, 0.3], [250, 0.45]]) P.fill(D.ring(650, 700, rx, rx * 0.3, 36), { col: "#ff9ac0", a1: a1 * high, add: 0.35, wob: 0, step: 30 });
          casts(P, smooth(11.75, 12.05, t));
          rising(P, t, { x: 640, y: 700, rx: 460, h: 480, n: 26, s: 0.9, seed: 17, hole: 150 });
          P.with((x, y) => [x, 700 + (y - 700) * tall], () => against(P, her));
          glint(P, 815, 92, 16 * Math.sin(ramp(11.9, 12.25, t) * 3.14) + 5);
        }, feet);
        march(F, "DR_STAGE", view, { ...air, far: feet.z - 0.15 }); // what is nearer than she is passes in front of her
        const drop = air.c; // the drop that crosses the lens holds her as a lens would, once she is behind it: head down, bellied
        if (drop[3] > 0) F.cels((P) => {
          boilOf(P, t);
          // the glass is filled with her face, turned over
          if (Math.abs(at(view, drop.slice(0, 3)).x - at(view, [HERO[0], 1.15, HERO[2]]).x) < 190) P.with((x, y) => { const dx = x - 640, dy = y - 365, q = 1 + 0.14 * ((dx * dx + dy * dy) / 160000); return [660 - dx / q, 400 - dy / q]; }, () => P.with((x, y) => [640 + (x - 640) * 1.45, 365 + (y - 270) * 1.45, 1.45], () => auraDroplet(P, { ...front, bust: true, edge: undefined })));
          P.fill(D.ring(660, 400, 478, 478, 48), { col: "#8fffd8", a1: 0.1, wob: 0, step: 20 });
          const arc = D.ring(660, 400, 430, 430, 48).slice(26, 40);
          P.line(arc, arc.map((_, i) => 1 + 24 * Math.sin((i / 13) * 3.14)), "#f4fff8", { a1: 0.9, wob: 0 });
        }, stand(F, view, drop.slice(0, 3), { ax: 660, foot: 400, px: 600, m: 1.22 * drop[3] }));
      }
      F.cels((P) => rain(P, t, view, 11.7, 12.2, 110, true));
      return { bloom: 0.66, knee: 0.86, fringe: 0.006, bars: 0.09, vig: 0.38, zoomBlur: 0.012 * smooth(12.42, 12.58, t), zoomAt };
    }

    // the glass in two whole copies, one each side of the cut; only the top one goes
    F.cels((P) => rain(P, t, view, 12.6, 12.85, 56, false));
    const glass = { x: sx, y: sy, r: sr, t: cracked && t < shift ? struck : d, mood: cracked ? "shock" : "fear", crack: cracked ? 1 : 0, halo: false };
    const beam = (mix(1, 0.3, smooth(12.75, 13.0, t)) + (cracked ? 0.9 * Math.exp(-(t - struck) * 8) : 0)) * (1 - ramp(13.22, burstAt, t));
    const slip = outBack(ramp(shift, shift + 0.14, t)), fall = ramp(13.2, burstAt, t) ** 2, away = [54 * slip + 60 * fall, -40 * slip - 34 * fall], down = [-14 * fall, 76 * fall];
    const cutLine = (x) => sy - 42 + (x - sx) * 0.3, into = (i) => { const a = 3.14159 + 0.5 + (i / 6) * (3.14159 - 1); return [sx + Math.cos(a) * sr, sy + Math.sin(a) * sr]; };
    F.cels((P) => {
      const age = t - burstAt;
      boilOf(P, t);
      column(P, t, sx, sy + sr * 0.7, sr, beam);
      for (let i = 0; i < 2; i++) { const g = ramp(out + 0.1 * i, out + 0.55 + 0.1 * i, t); if (g > 0 && g < 1) { const rx = sr + 560 * outCubic(g), q = D.ring(sx, sy + sr * 0.95, rx, rx * 0.16, 40); P.line([...q, q[0]], [16 * (1 - g), 16 * (1 - g)], i ? "#b8ffe2" : "#fff2cc", { a1: 1 - g }); } }
      if (age < 0) {
        P.fill(D.ring(sx, sy, sr * 1.3, sr * 1.3, 24), { col: "#ffb040", a1: 0.3, add: 0.7, soft: sr * 0.4, wob: 0, step: 14 });
        if (t < shift) auraStorm(P, glass);
        else {
          const far = [[sx - 500, cutLine(sx - 500), 1], [sx + 500, cutLine(sx + 500), 1]];
          P.with((x, y) => [x + down[0], y + down[1]], () => auraStorm(outside(P, [...far, [sx + 500, sy - 600, 1], [sx - 500, sy - 600, 1]]), glass));
          P.with((x, y) => [x + away[0], y + away[1]], () => auraStorm(outside(P, [...far, [sx + 500, sy + 600, 1], [sx - 500, sy + 600, 1]]), glass));
        }
        // the last of the light, going out: from over the frame into its upper half, a star where each goes in
        const fade = 1 - smooth(12.78, 12.98, t);
        if (fade > 0) for (let i = 0; i < 7; i++) {
          const a = 3.14159 + 0.3 + (i / 6) * (3.14159 - 0.6), p = into(i), col = ["#5ff2c0", "#ff70a8", "#ffd23e"][i % 3];
          P.line([[sx + Math.cos(a) * 900, sy + Math.sin(a) * 620], p], [3 * fade, 13 * fade], col, { a1: 0.75, soft: 3, step: 60 });
          P.line([[sx + Math.cos(a) * 900, sy + Math.sin(a) * 620], p], [1, 4.5 * fade], "#fffbe8", { wob: 0, step: 60 });
          glint(P, p[0], p[1], (7 + 3 * Math.sin(t * 24 + i * 2)) * fade, i % 2 ? "#b8ffe2" : "#ffb0cc");
        }
        if (t >= shift) {
          const a = t - shift, A = 1.09, B = 2 * 0.3 * -42, C = 42 * 42 - sr * sr, root = Math.sqrt(B * B - 4 * A * C);
          const chord = [(-B - root) / (2 * A), (-B + root) / (2 * A)].map((u) => [sx + u * 0.98, cutLine(sx + u * 0.98)]);
          for (const [dx, dy] of [down, away]) P.line(chord.map(([x, y]) => [x + dx, y + dy]), [2, 7, 2], "#fff6d8", { wob: 0 });
          burst(P, a, sx, sy - 50, 26, 320, "#d8fff0", 7);
        }
        return;
      }
      // the glass is gone: shards and drops fly, and the storm has nothing to be big in
      const g = ramp(0, 0.3, age);
      P.fill(D.ring(sx, sy, 150 + 240 * g, 150 + 240 * g, 24), { col: "#ffc860", a1: 0.6 * (1 - g), add: 0.8, soft: 90, wob: 0, step: 30 });
      auraStorm(P, { x: sx + 8 * Math.sin(d * 40), y: sy + 40 * g, r: sr * (1 - 0.55 * outCubic(g)), t: d, mood: "shock", bare: true });
      for (let i = 0; i < 52; i++) {
        const th = hash(i + 2) * 6.283, far = sr * 0.7 + (110 + 420 * hash(i + 7)) * outCubic(age * 2.6), X = sx + Math.cos(th) * far, Y = sy + Math.sin(th) * far * 0.8 + 260 * age * age;
        if (i % 2) D.lens(P, X, Y, 5 + 19 * hash(i + 11) ** 2, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.4 });
        else { const s = 14 + 30 * hash(i + 4), a = th + age * 9 * (hash(i) - 0.5); P.fill([0, 2.3, 4.1].map((q, j) => [X + Math.cos(a + q) * s * (j ? 0.55 : 1), Y + Math.sin(a + q) * s * (j ? 0.55 : 1), 1]), { col: "#e9fff8", col2: "#9c86e4", grad: [X - s, Y - s, X + s, Y + s], ink: D.INK, inkW: 2, wob: 0 }); }
      }
    }, orb);
    F.cels((P) => {
      boilOf(P, t);
      casts(P, 0.8);
      rising(P, t, { x: 640, y: 700, rx: 460, h: 480, n: 26, s: 0.9, seed: 17, hole: 150 });
      against(P, her);
      for (let i = 0; i < 16; i++) { // drops of the broken light drifting by
        const a = t - out, u = hash(i + 41), x = -200 + 1700 * hash(i + 5) + 40 * a * (hash(i) - 0.5), y = 760 * hash(i + 17) - 40 - a * (30 + 90 * u);
        if (a > 0 && Math.abs(x - 640) > 260) D.lens(P, x, y, 3 + 9 * u * u, { tint: ["mint", "rose", "gold"][i % 3], glow: 0.5, tail: 0.3 });
      }
    }, feet);
    F.cels((P) => rain(P, t, view, 12.6, 12.85, 56, true));
    F.cels((P) => { // and they cross: one cut of light on each of the sound's slashes, the third the one that parts the glass
      slash(P, (t - 12.68) * 1.5, spot.x, spot.y, 0.62, 1500, 6, [2.3, 1.6, 0.5]);
      slash(P, (t - 12.8) * 1.5, spot.x, spot.y, -0.64, 1500, 5, [0.4, 2.0, 1.4]);
    });
    F.cels((P) => slash(P, (t - struck) * 1.7, sx, sy - 42, 0.2915, 2600, 8, [2.4, 0.9, 1.3]), orb);
    const flash = cracked && t < struck + FR ? 0.12 : t >= burstAt && t < burstAt + FR ? 0.45 : 0;
    return { bloom: 0.45, knee: 0.93, fringe: 0.004, flash, flashC: [1, 0.96, 0.82], bars: 0.09, vig: 0.36, zoomBlur: 0.018 * Math.exp(-(t - out) * 30), zoomAt };
  }],
  // she has already turned away. Behind her the storm is still coming apart under the last of the light
  [13.55, (F, t) => {
    const d = twos(t), u = ramp(13.55, 14.1, t), age = t - 13.45, sx = 1035, sy = 205;
    const cam = { x: mix(794, 800, u), y: mix(260, 251, u), zoom: mix(1.12, 1.175, outCubic(u)) };
    sky(F, t, { x: 640, y: 405 - 16 * u, zoom: 1.2 }, [800, 300], 0.95, 0.4);
    F.cels((P) => {
      boilOf(P, t);
      plain(P, { hy: 566, sun: 850, t });
      paper(P, "#0c0326", 0.3);
      for (let i = 0; i < 26; i++) { // the light driven out from the break
        const a = (i / 26) * 6.283 + 0.12 * hash(i) + 0.1 * u, w = 0.02 + 0.05 * hash(i + 3), at = (th, r) => [sx + Math.cos(th) * r, sy + Math.sin(th) * r, 1];
        P.fill([at(a, 70), at(a - w, 1300), at(a + w, 1300)], { col: ["#ffd45a", "#ff6f9e", "#5ff2c0"][i % 3], a1: 0.3, step: 300, wob: 0 });
      }
      P.fill(D.ring(660, 300, 430, 400, 32), { col: "#ffb45a", a1: 0.75, add: 0.35, soft: 210, step: 40, wob: 0 });
      column(P, t, sx, sy, 62, 0.75 * (1 - 0.6 * u));
      P.fill(D.ring(sx, sy, 170, 170, 28), { col: "#fff0b0", a1: 0.8, add: 0.35, soft: 120, step: 40, wob: 0 });
      // the storm, in two
      const cut = (x) => sy - 6 + (x - sx) * 0.42, far = [[sx - 500, cut(sx - 500), 1], [sx + 500, cut(sx + 500), 1]], o = { x: sx, y: sy, r: 172 - 30 * u, t: d, mood: "shock", bare: true }, gap = 10 + 34 * outCubic(u);
      P.with((x, y) => [x + gap * 0.5, y - gap], () => auraStorm(outside(P, [...far, [sx + 500, sy + 700, 1], [sx - 500, sy + 700, 1]]), o));
      P.with((x, y) => [x - gap * 0.4, y + gap * 0.8], () => auraStorm(outside(P, [...far, [sx + 500, sy - 700, 1], [sx - 500, sy - 700, 1]]), o));
      P.line([[sx - 190, cut(sx - 190)], [sx, cut(sx) + 6], [sx + 200, cut(sx + 200)]], [0, 16, 0], "#fffbe6");
      for (let i = 0; i < 40; i++) { // the glass, still going
        const th = hash(i + 2) * 6.283, far2 = 130 + (60 + 300 * hash(i + 7)) * outCubic(age * 1.3), X = sx + Math.cos(th) * far2, Y = sy + Math.sin(th) * far2 * 0.8 + 90 * age * age;
        if (i % 3 === 0) D.lens(P, X, Y, 3 + 14 * hash(i + 11) ** 2, { tint: ["mint", "rose", "gold", "water"][i % 4], tail: 0.4 });
        else { const size = 8 + 30 * hash(i + 4) ** 2, a = th + age * 5 * (hash(i) - 0.5); P.fill([0, 2.3, 4.1].map((q, j) => [X + Math.cos(a + q) * size * (j ? 0.5 : 1), Y + Math.sin(a + q) * size * (j ? 0.5 : 1), 1]), { col: "#e9fff8", col2: "#7c5cc4", grad: [X - size, Y - size, X + size, Y + size], ink: D.INK, inkW: 2, wob: 0 }); }
      }
      rising(P, t, { x: 520, y: 760, rx: 760, h: 760, n: 38, s: 1.2, seed: 71, hole: 330 });
    });
    F.cels((P) => {
      boilOf(P, t);
      P.with(fromBelow(640, 700, 700, 0.13), () => auraDroplet(P, { t: d, yaw: -0.3, pitch: -0.1, roll: 0.07, lids: 0.6, look: [7, 1], glow: 1.7, veil: 1, dark: 0.08, smirk: smooth(13.75, 13.9, d), wind: 3.4, lift: 0.75, flare: 0.9, edge: ["#ffe0a0", 30, -10], rim: "#ffe0a0", crown: { drop: 30 } }));
    }, cam);
    F.cels((P) => { // shards go by close to the eye
      for (let i = 0; i < 7; i++) {
        const X = [60, 1210, 150, 1120, 1240, 30, 960][i] - (40 + 80 * hash(i)) * (t - 13.55), Y = [150, 520, 610, 90, 300, 420, 660][i] + (60 * hash(i + 3) - 30) * (t - 13.55), size = 26 + 46 * hash(i + 4), a = i * 2.1 + t * (hash(i) - 0.5) * 3;
        P.fill([0, 2.2, 3.9].map((q) => [X + Math.cos(a + q) * size, Y + Math.sin(a + q) * size * 0.6, 1]), { col: "#2c1150", ink: D.INK, inkW: 3, rim: "#ffe0a0", rimW: 9, rimDir: [0.8, -0.5], wob: 0 });
      }
    });
    return { bloom: 0.4, knee: 0.93, bars: 0.09, vig: 0.46, fringe: 0.004 };
  }],
  // memory, files, scheduler: one sphere, bigger than she is, gathered over one finger, sent with one turn of it, until it takes the frame
  [14.1, (F, t) => {
    const d = twos(t), u = ramp(14.1, 15.65, t), hit = 15.375, fly = ramp(15.125, hit, t), a = t - hit;
    const cam = { x: 640, y: 360, zoom: mix(1.0, 1.05, u) };
    const merge = smooth(14.22, 14.85, t), X = 525, Y = 146, SX = 968, SY = 424, hx = 300, hy = 846, k = 0.57;
    // where the ball is: over her hands, then down an arc onto him
    const bx = mix(X, SX - 30, fly), by = mix(Y, SY - 40, fly * fly) - 20 * Math.sin(fly * 3.14);
    const R = 52 + 88 * outCubic(ramp(14.85, 15.05, t)) + 62 * fly + 90 * outCubic(ramp(hit, 15.65, t));
    sky(F, t, cam, [bx, 330], 0.9, 0.5);
    F.cels((P) => {
      boilOf(P, t);
      plain(P, { hy: HY, sun: bx, t });
      // it lights the land under it
      for (const [w, h, a1] of [[1, 1, 0.3], [0.62, 0.6, 0.45]]) P.fill(D.ring(mix(hx, bx, fly), 686, R * 2.6 * w, 44 * h, 30), { col: "#ffd9a0", a1, wob: 0 });
      paper(P, "#08021c", 0.46);
      P.fill(D.ring(hx + 16, 300, 250, 300, 32), { col: "#ff8a6a", a1: 0.5, soft: 200, wob: 0, step: 40 });
      P.fill(D.ring(SX, SY, 250, 230, 32), { col: "#ff70a8", a1: 0.4, soft: 170, wob: 0, step: 40 });
      cracks(P, hx, 690, 560, smooth(14.85, 15.15, t), "#ffd98a", 8);
      for (let i = 0; i < 60 && t < 15.0; i++) { // the lenses stream in to make it
        const g = ramp(0, 0.7, t - 14.12 - 0.25 * hash(i)); if (g >= 1) continue;
        const an = hash(i + 7) * 6.283 + g * g * 2.6, far = (280 + 560 * hash(i + 9)) * (1 - g * g) + 80 * g, x = X + Math.cos(an) * far, y = Y + Math.sin(an) * far * 0.66, r = (6 + 15 * hash(i + 11) ** 2) * (1 - 0.5 * g);
        P.line([[X + Math.cos(an - 0.22) * (far + 60), Y + Math.sin(an - 0.22) * (far + 60) * 0.66], [x, y]], [0, r * 0.7], i % 2 ? "#ffc0d8" : "#c0ffe6", { a1: 0.7 });
        D.lens(P, x, y, r, { tint: ["mint", "rose", "gold", "water"][i % 4] });
      }
      // one finger up; the ball is made over it; the finger turns down at the storm, and nothing else of her moves
      const lift = smooth(14.14, 14.7, d), flick = ramp(15.083, 15.21, d);
      const arm = flick > 0 ? { el: [mix(968, 996, flick), mix(530, 500, flick)], wr: [mix(986, 1130, flick), mix(344, 450, flick)], a: mix(0.08, 1.75, flick), kind: "point" } : lifted(lift);
      rising(P, t, { x: hx, y: 700, rx: 340, h: 520, n: 30, s: 1.1, seed: 29, hole: 180 });
      P.with(fromBelow(hx, hy, 640, 0.14), () => auraFull(P, { t: d, x: hx, y: hy, k, arm, yaw: key(d, [[14.9, 0.06], [15.21, 0.24]]), pitch: -0.05, look: [key(d, [[14.9, 2], [15.1, 8]]), -2], lids: key(d, [[14.9, 0.55], [15.0, 0.8]]), veil: 0.95, dark: 0.06, smirk: smooth(15.17, 15.3, d), glow: 1.3, wind: 2.6 + 2 * fly, lift: 0.5 + 0.4 * fly, flare: 0.7 + 0.8 * fly, edge: ["#fff0a0", 20, -5], crown: { drop: 24 } }));
      if (flick > 0 && flick < 1) P.line([0, 0.35, 0.7, 1].map((q) => { const v = flick * q; return [hx + (mix(1005, 1310, v) - 640) * k, hy + (mix(130, 430, v ** 2) - 1290) * k]; }), [0, 6, 9, 2], "#fffbe6");
      if (fly > 0 && a < 0) for (let i = 0; i < 9; i++) { // the air torn behind it
        const off = (i - 4) * R * 0.22;
        P.line([[mix(X, bx, 0.15), mix(Y, by, 0.15) + off * 0.6], [bx - R * 0.6, by + off]], [0, 9 + 8 * hash(i)], ["#b8ffe2", "#ffc0d8", "#fff0b0"][i % 3], { a1: 0.85 });
      }
    }, cam);
    if (a >= 0 && a < 2 * FR) { // the blow: two drawings, the storm caught in the ball
      const first = a < FR, bg = first ? "#fff8e4" : "#12042a", fg = first ? "#12042a" : "#ffe27a";
      F.cels((P) => {
        paper(P, bg);
        spokes(P, SX, SY, first ? 300 : 260, fg, 90, first ? 5 : 31, 18);
        const Q = flat(P, fg);
        Q.fill(D.ring(SX, SY, 218, 218, 40), {});
        const R = 168, q = Array.from({ length: 30 }, (_, i) => { const th = (i / 30) * 6.283 + (first ? 0 : 0.1), m = i % 2 ? 1.12 + 0.2 * hash(i + 3) : 0.78; return [SX + Math.cos(th) * R * m, SY + Math.sin(th) * R * 0.86 * m, i % 2]; });
        P.fill(q, { col: bg, wob: 0 });
        for (const s of [-1, 1]) P.fill([[SX + s * 6, SY - 62, 1], [SX + s * 52, SY - 68], [SX + s * 112, SY - 12, 1], [SX + s * 54, SY - 18], [SX + s * 22, SY - 30]], { col: fg, wob: 0 });
        const jaw = [[-78, 12], [-40, 26], [0, 8], [40, 26], [78, 12], [58, 98], [22, 86], [0, 112], [-22, 86], [-58, 98]].map(([x, y]) => [SX + x, SY + y, 1]);
        P.fill(jaw, { col: fg, wob: 0 });
        for (const [x, y, dy] of [[-44, 24, 34], [44, 24, 34], [-38, 92, -30], [38, 92, -30]]) P.fill([[SX + x - 13, SY + y, 1], [SX + x + 13, SY + y, 1], [SX + x, SY + y + dy, 1]], { col: bg, wob: 0 });
        for (const q of [[[-4, -215], [18, -150], [-12, -104], [6, -66]], [[206, 40], [146, 30], [120, 70], [80, 66]], [[-190, 104], [-128, 84], [-112, 116]]]) P.line(q.map(([x, y]) => [SX + x, SY + y, 1]), [13, 7, 0], first ? "#fff8e4" : "#12042a", { wob: 0 });
      }, cam);
      return { grain: 0.05, bloom: 0, vig: 0 };
    }
    if (t < 14.98) {
      F.sky("D_DROPS", { t: d, a: [46, merge, 0], b: [X, Y, ramp(14.1, 14.25, t), 0], blend: "over", ...cam });
      if (merge < 0.3) F.cels((P) => D.motifs(P, { x: X, y: Y, r: 46, merge, t: d }), cam);
    } else sphere(F, t, bx, by, R * (1 + (a > 0 ? 0.08 * Math.sin(a * 40) * Math.exp(-a * 8) : 0.03 * Math.sin(d * 20))), 1);
    F.cels((P) => {
      boilOf(P, t);
      // the storm: watching it come, struck, then inside it and shrinking
      const look = smooth(15.15, hit, t), in_ = ramp(hit, 15.62, t), x = SX + 40 * look * (1 - in_) - 60 * outCubic(in_) + 7 * Math.sin(d * 60) * (a > 0 ? 1 : 0), y = SY - 45 * in_;
      const sq = a > 0 ? 0.4 * Math.exp(-a * 9) : -0.16 * look;
      P.with(act(t, { x: SX, foot: SY + 156, top: SY - 156, snap: 5, keys: [[0, 0, 0, 0], [15.17, 0.22, 0.1, 0], [15.375, -0.18, 0.2, 0]] }), () =>
        P.with((px, py) => [x + (px - x) * (1 + sq), y + (py - y) * (1 - sq)], () => auraStorm(P, { x, y, r: 166 * (1 - 0.55 * in_), t: d, mood: t < 15.2 ? "fear" : "shock", bare: true })));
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
    return { bloom: 0.6 - 0.2 * ramp(15.4, 15.65, t), knee: 0.9, bars: 0.04 * (1 - smooth(15.4, 15.62, t)) };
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
        q.with(warp, () => q.with(act(t, { x: PUP[0], foot: PUP[1] + 56, top: PUP[1] - 250, snap: 5, lag: 0, wind: 0, keys: [[0, 0, 0.04, 0], [15.8, 0, 0, 0], [16.36, 0, 0.18, 0]] }), () =>
          auraFull(q, { t: d, x: PUP[0], y: PUP[1] + 56, k: K, lids: 0, veil: 0.45, wind: 1.6, lift: 0.3 * (1 - smooth(15.65, 16.3, d)), flare: 0.4, rim: "#ffe6a0" })));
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
  const look = SHOTS[i][1](F, t), into = t >= 15.14 && t < 15.375 - 1e-6;
  F.end({ t, ...LOOK, ...look, ...strike(F, t, STRIKES), ...(into && { ...strike(F, 2 * 15.375 - t, SWALLOW), zoomBlur: 0 }), ...(t >= STRIKES[0].t && t < STRIKES[0].t + 0.13 && { zoomBlur: 0.022 }) });
}
