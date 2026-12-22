// pyrefly #4180: Wick, the lantern courier, against a heron of smoke that nothing can hold. Every lantern it lights is a place it
// can already be; the lanterns become one chain of 208 links, wound round the smoke, and the last one is pinned.
import * as W from "../cast/wick.js";
import * as B from "../cast/wick-body.js";
import { BARE, SMOKE, cedars, floor, link, puff, pupShape, rope, swirl, tally, wisps } from "../cast/wick-set.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { ring, scaled } from "../cast/wick-kit.js";
import { TAILS } from "../cast/wick.js";

export const dur = 19;
// the pinned 208 is held this long; every shot after it is written in the time before the hold
const PINNED = 14.55, HOLD = 1;
export const fps = 24;
const PUP = [640, 598]; // the pup in the plates, its middle
const HITS = [[2.33, 26, 0.18], [5.05, 20, 0.3], [6.5, 8], [9.2, 12], [10.3, 14], [11.7, 20], [11.85, 16], [14.17, 40, 0.3], [15.25, 14]];
const FR = 1 / 24;
const within = (t, t0, frames) => t >= t0 - 1e-6 && t < t0 + frames * FR - 1e-6;

const night = (F, t, cam, light = [640, 300], k = 1) => F.sky("WICK_NIGHT", { t, b: [...light, 0, 0], k, ...cam });
const smoke = (F, t, cam, x, y, rx, ry, k = 1, a = 1) => F.sky("WICK_SMOKE", { t, a: "#9be022", aa: a, b: [x, y, rx, ry], k, ...cam, blend: "over" });
// the night shots' photography: a narrow bloom that only the flames reach, so that black stays black
const NIGHT_LOOK = { bloom: 0.45, knee: 0.92, vig: 0.5 };
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));
// motes of light drifting up
function motes(P, t, n, a = 1, seed = 0) {
  for (let i = 0; i < n; i++) {
    const x = 1340 * hash(i + seed) - 30 + 14 * Math.sin(t * 1.7 + i), y = 760 - ((t * (18 + 40 * hash(i + seed + 9)) + 800 * hash(i + seed + 4)) % 800), r = 1.4 + 2.8 * hash(i + seed + 2) ** 2;
    W.glow(P, x, y, r * 5, 0.2 * a);
    P.fill([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], { col: W.HOT, a1: a * (0.6 + 0.4 * Math.sin(t * 9 + i)), wob: 0 });
  }
}
// a jagged line of light from a to b
function bolt(P, a, b, k, seed) {
  if (k <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const q = Array.from({ length: 8 }, (_, i) => { const u = i / 7, j = i && i < 7 ? 46 * (hash(seed + i) - 0.5) : 0; return [a[0] + dx * u + nx * j, a[1] + dy * u + ny * j, 1]; });
  P.line(q, [0, 40 * k, 30 * k, 0], W.GLOW, { add: 1, soft: 24, a1: 0.35 * k, wob: 0 });
  P.line(q, [0, 15 * k, 11 * k, 0], W.GLOW, { wob: 0 });
  P.line(q, [0, 6 * k, 4 * k, 0], W.HOT, { wob: 0 });
}
const hung = (P, x, y, s, o) => { P.line([[x, -60], [x, y - 94 * s]], [2.4 + 2 * s, 2.4 + 2 * s], "#020704"); W.lantern(P, { x, y, s, ...o }); };
// a soft black behind the courier, one value step under the heron
const shade = (P, x, y, rx, ry, a = 0.75) => P.fill(ring(x, y, rx, ry, 20), { col: "#010503", a1: a, soft: rx * 0.7, wob: 0 });
// the two-tone impact drawing: white paper, black shapes, black focus lines
function twoTone(F, t, at, draw) {
  F.cels((P) => P.fill([[-60, -60, 1], [1340, -60, 1], [1340, 780, 1], [-60, 780, 1]], { col: [1, 1, 1], wob: 0 }));
  F.sky("SPEED", { t, a: "#000000", aa: 1, b: [...at, 0.42, 0], blend: "over" });
  F.cels(draw);
  return { bloom: 0, vig: 0, fringe: 0, grain: 0.02, sat: 1, knee: 2, bars: 0.09 };
}

// ---- the flash steps: the lantern (x, y, s), then what Wick does there: pose, height, what touches it, mirrored, roll --------------
const STOPS = [
  [260, 560, 0.95, "crouch", 440, "feet", false, 0],
  [1040, 170, 0.8, "hang", 430, "free", false, 0.1],
  [520, 560, 0.85, "look", 430, "feet", false, 0],
  [990, 520, 1.1, "land", 420, "feet", true, -0.06],
  [250, 470, 0.75, "crouch", 390, "feet", true, 0.14],
  [720, 130, 0.65, "hang", 410, "free", true, -0.14],
  [340, 676, 1.75, "land", 540, "feet", false, 0.04],
  [950, 700, 1.95, "look", 570, "feet", false, -0.03],
];
const STEPS = [7.2, 7.58, 7.89, 8.15, 8.37, 8.55, 8.7, 8.83];
const CLOSE = 8.95; // the last strand runs home to the first lantern
// the strand from stop i - 1 to stop i (i = 8 closes the run): it lands with the step, white hot for two frames, then lime
function strand(P, i, t) {
  const born = i < STOPS.length ? STEPS[i] : CLOSE, age = t - born;
  if (age < 0) return;
  const [ax, ay] = STOPS[i - 1], [bx, by] = STOPS[i % STOPS.length], sag = 70 + 30 * Math.exp(-age * 6) * Math.sin(age * 30);
  const path = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return [mix(ax, bx, u), mix(ay, by, u) + sag * 4 * u * (1 - u), 1]; });
  W.chain(P, path, { n: Math.ceil(Math.hypot(bx - ax, by - ay) / 36), size: 34, hot: 0, t, glowK: 0.7, col: age < 2 * FR - 1e-6 ? W.HOT : undefined });
}
// where step i puts Wick: the soles (or the flipper) on the lantern's cap
const stopAt = (i) => { const [lx, ly, ls, pose, h, anchor, flip, rot] = STOPS[i]; return { x: lx, y: ly + (anchor === "free" ? 62 : -64) * ls, h, pose: pose === "look" ? "calm" : pose, anchor, flip, rot }; };
const middle = (i) => { const o = stopAt(i); return [o.x, o.y + (o.anchor === "free" ? 0.55 : -0.5) * o.h]; };
function leap(P, i, t) {
  const at = stopAt(i), look = STOPS[i][3] === "look", age = Math.max(0, t - STEPS[i]), ring_ = Math.exp(-age * 7) * Math.cos(age * 26);
  const o = at.anchor === "free" ? { ...at, rot: at.rot + 0.26 * Math.exp(-age * 2) * Math.sin(age * 15) } : { ...at, h: at.h * (1 - 0.13 * ring_), y: at.y - 16 * Math.max(0, Math.sin(age * 14 - 1.5)) };
  B.halo(P, () => {
    if (!look) return B.full(P, { ...o, t, expr: i % 2 ? "shout" : "power" });
    const k = o.h / B.TALL;
    P.with(B.placing(o), () => scaled(P, k, () => B.back(P, { t, look: true })));
  }, { w: 6 });
}
// one drawing of him between two places: the whole figure drawn out along the way, its front still where it lands
function smear(P, i, t) {
  const a = middle(i - 1), b = middle(i), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, cx = dx / l, cy = dy / l, o = stopAt(i), h = o.h;
  for (const [v, w, col] of [[-0.22, 0.045, W.GLOW], [0.05, 0.03, "#eaff9a"], [0.27, 0.035, W.GLOW]]) P.line([[a[0] - cy * v * h, a[1] + cx * v * h], [b[0] - cx * h * 0.3 - cy * v * h, b[1] - cy * h * 0.3 + cx * v * h]], [0, w * h], col, { wob: 2 });
  P.with((px, py) => {
    const along = (px - b[0]) * cx + (py - b[1]) * cy, across = (py - b[1]) * cx - (px - b[0]) * cy, u = along < 0 ? along * 1.9 : along, v = across * 0.7;
    return [b[0] + cx * u - cy * v, b[1] + cy * u + cx * v];
  }, () => B.halo(P, () => B.full(P, { ...o, t, expr: "power" }), { w: 6 }));
}
// what is left where he was: a knot of sparks, gone in three frames
function sparks(P, [x, y], age) {
  if (age < 0 || age > 3 * FR - 1e-6) return;
  const k = 1 - age / (3 * FR);
  for (let i = 0; i < 11; i++) { const an = i * 2.4, r = (30 + 70 * hash(i)) * (1.6 - k), R = (10 + 16 * hash(i + 5)) * k, X = x + r * Math.cos(an), Y = y + r * Math.sin(an); P.fill([[X - R, Y, 1], [X - R * 0.18, Y - R * 0.18, 1], [X, Y - R * 1.8, 1], [X + R * 0.18, Y - R * 0.18, 1], [X + R, Y, 1], [X + R * 0.18, Y + R * 0.18, 1], [X, Y + R * 1.8, 1], [X - R * 0.18, Y + R * 0.18, 1]], { col: W.HOT, wob: 0 }); }
}

// ---- the winding ---------------------------------------------------------------------------------------------------------------
const HERON = { x: 650, y: 700, h: 610 };
const wound = (t) => Math.min(207, Math.floor(207 * (0.06 * ramp(10.3, 10.7, t) + 0.94 * smooth(10.45, 11.62, t))));
function binding(P, t, { to, squeeze = 1, snap = 1, bite = 1, hot = 9, beak = 0, wing = 1, tags = true, x = HERON.x, y = HERON.y, h = HERON.h, link: wide = 0.05 } = {}) {
  const shape = { squeeze }, path = W.coil(x, y, h, { squeeze, snap }), o = { to, hot, t, size: h * wide, dim: "#6c9c14", glowK: 0.45 };
  W.heronAir(P, { x, y, h });
  W.chain(P, path, { ...o, side: "back" });
  P.with(W.pinch(x, y, h, bite, shape), () => W.heron(P, { x, y, h, t: twos(t), wing, beak, eye: 1.3, smoke: 0.7, strain: 1 + bite, mist: 0 }));
  const links = W.chain(P, path, { ...o, side: "front" });
  // a paper hangs at every twenty-sixth link: eight tallies to the run
  if (tags) for (let i = 25; i < to; i += 26) if (links[i].z >= 0) W.talisman(P, links[i].x, links[i].y, { ang: 0.1, len: h * 0.1, w: h * 0.033, t, seed: i });
  return links;
}
// close on the neck: three rings, each centred on the drawn spine at this share of the neck's length and square to it
const NECK = { x: 780, y: 1250, h: 1150 }, RINGS_AT = [0.37, 0.53, 0.68];
// one closed ring of big links; shut 0..1 runs it round and draws it tight
function neckRing(P, side, ring, shut) {
  if (shut <= 0) return;
  const { x, y, rx, ry, tilt } = ring, wide = 1 + 0.7 * (1 - outBack(shut)), c = Math.cos(tilt), s = Math.sin(tilt), n = 10;
  const links = Array.from({ length: n }, (_, i) => {
    const th = -1.2 + (i / n) * 6.2832, u = rx * wide * Math.cos(th), v = ry * wide * Math.sin(th), du = -rx * Math.sin(th), dv = ry * Math.cos(th), near = Math.sin(th) >= -0.05;
    return { x: x + u * c - v * s, y: y + u * s + v * c, ang: Math.atan2(du * s + dv * c, du * c - dv * s), near, L: (rx * 0.82 + 12) * (near ? 1 : 0.84), o: { col: near ? (shut < 1 ? "#d8ff50" : "#a9e620") : "#5c8c14" } };
  });
  const to = Math.max(3, Math.ceil(n * Math.min(1, shut * 1.5)));
  for (let i = 0; i < to; i++) {
    const a = links[i], b = links[(i + 1) % n];
    if (a.near !== (side === "front")) continue;
    if (i === 0 || links[i - 1].near !== a.near) link(P, a.x, a.y, a.ang, a.L, a.o);
    if ((i + 1) % n >= to && to < n) continue;
    if (b.near === a.near) threaded(P, a, b);
  }
}
function neckRings(t) {
  const k = NECK.h / 1000;
  return RINGS_AT.map((u, r) => {
    const p = W.neckAt(u, { t: twos(t), strain: 1.6 }), shut = ramp(11.88 + 0.22 * r, 12.18 + 0.22 * r, t), rx = p.half * k * 1.5 + 12;
    let tilt = p.ang + Math.PI / 2;
    if (tilt > Math.PI / 2) tilt -= Math.PI; else if (tilt < -Math.PI / 2) tilt += Math.PI;
    return { u, shut, x: NECK.x + p.x * k, y: NECK.y + p.y * k, rx, ry: rx * 0.36, tilt: clampTo(tilt, -0.4, 0.4), half: p.half * k };
  });
}

// the last links, big and near: a loop that goes behind the neck, every link through the next
const LOOP = { x: 800, y: 340, rx: 430, ry: 138, tilt: -0.14, n: 15, open: 4, size: 215 };
function loopAt(i) {
  const th = -0.02 + (i / LOOP.n) * 6.2832, c = Math.cos(LOOP.tilt), s = Math.sin(LOOP.tilt), u = LOOP.rx * Math.cos(th), v = LOOP.ry * Math.sin(th);
  const du = -LOOP.rx * Math.sin(th), dv = LOOP.ry * Math.cos(th);
  return { x: LOOP.x + u * c - v * s, y: LOOP.y + u * s + v * c, ang: Math.atan2(du * s + dv * c, du * c - dv * s), near: Math.sin(th) >= -0.05 };
}
// link a, then b through it: b lies over a, and a's upper half comes back over b
function threaded(P, a, b) {
  link(P, b.x, b.y, b.ang, b.L, b.o);
  const c = Math.cos(a.ang), s = Math.sin(a.ang), at = (u, v) => [a.x + c * u - s * v, a.y + s * u + c * v, 1];
  const toward = Math.sign((b.x - a.x) * c + (b.y - a.y) * s) || 1;
  link(P, a.x, a.y, a.ang, a.L, { ...a.o, clip: [at(0, -a.L * 0.6), at(toward * a.L * 0.7, -a.L * 0.6), at(toward * a.L * 0.7, 0), at(0, 0)] });
}
function loop(P, side, t, shut, hit, tremble, pull) {
  const links = Array.from({ length: LOOP.n }, (_, i) => {
    const p = loopAt(i), j = tremble * Math.sin(t * 40 + i);
    return { ...p, x: p.x + (i === LOOP.open ? 0 : 22 * pull), y: p.y + j - (p.near ? 0 : 34 * pull), L: LOOP.size * (p.near ? 1 : 0.82), o: { col: p.near ? "#8fca16" : "#4c7410" } };
  });
  const k = LOOP.open, L = links[k], prev = links[k - 1];
  if (hit <= 0) {
    // it hangs on the link before it and swings round that hinge into the next
    const hx = mix(prev.x, L.x, 0.5), hy = mix(prev.y, L.y, 0.5), th = (1 - shut) * (0.42 + 0.34 * Math.sin(twos(t) * 17)), c = Math.cos(th), s = Math.sin(th);
    Object.assign(L, { x: hx + (L.x - hx) * c - (L.y - hy) * s, y: hy + (L.x - hx) * s + (L.y - hy) * c, ang: L.ang + th, L: LOOP.size * 1.08, o: { hot: 0.55 * shut, gap: 1 - shut, col: "#a9e620" } });
  } else L.o = { hot: Math.max(0, 1 - hit * 2.4), col: "#a9e620" };
  for (let i = 0; i < LOOP.n; i++) {
    const a = links[i], b = links[(i + 1) % LOOP.n];
    if (a.near !== (side === "front")) continue;
    if (i === 0 || !links[i - 1].near !== !a.near) link(P, a.x, a.y, a.ang, a.L, a.o);
    if (b.near === a.near && !(hit <= 0 && shut < 0.95 && i === k)) threaded(P, a, b);
    else if (b.near === a.near) link(P, b.x, b.y, b.ang, b.L, b.o);
  }
  return links[k];
}

// ---- the shots, in order: [start, draw] ----------------------------------------------------------------------------------------
const SHOTS = [
  // the island, the pup at rest; the day drains, a lantern comes down beside it and lights
  [0, (F, t) => {
    const k = smooth(0.55, 1.25, t), dark = smooth(0.5, 1.1, t), cam = { x: mix(640, PUP[0], k), y: mix(360, 500, k), zoom: 1 + 0.75 * k };
    F.sky("WICK_BARE", { t, tex: F.plate(t), a: "#a8e828", aa: dark, b: [PUP[0], PUP[1], 1, 1], k: 0, ...cam });
    F.cels((P) => {
      const d = outBack(ramp(0.45, 0.95, t)), lit = smooth(0.92, 1.0, t), y = mix(120, 545, d);
      if (t > 0.45) { P.line([[748, 0], [748, y - 82]], [3, 3], W.INK); W.lantern(P, { x: 748, y, s: 0.85, lit, t, swing: 0.25 * (1 - d) * Math.sin(t * 14) }); }
      if (lit > 0) { W.glow(P, PUP[0], PUP[1], 130 * lit, 0.5 * lit); swirl(P, PUP[0], PUP[1] + 10, 120, 40, { t, n: 9, turn: 7, k: 0.6 }); }
      const glowing = smooth(1.02, 1.2, t);
      if (glowing > 0) P.fill(ring(PUP[0], PUP[1], 52, 48, 20), { col: [1.7, 2.2, 0.8], a1: glowing, soft: 5, wob: 3 });
    }, cam);
    return { bloom: 0.7 * dark, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, dark), bars: 0.09 * k };
  }],
  // the change: a pup, it rears, it crouches as something else, it stands
  [1.2, (F, t) => {
    const u = ramp(1.2, 2.33, t), out = t >= 2.33, cam = { x: 640, y: mix(420, 360, outCubic(u)), zoom: mix(1.3, 1.0, outCubic(ramp(1.2, 2.3, t))) + 0.05 * ramp(2.4, 2.75, t), roll: -0.04 * (1 - u) };
    if (within(t, 2.33 + FR, 2)) return twoTone(F, t, [640, 330], (P) => B.silhouette(P, () => B.full(P, { x: 640, y: 700, h: 640, pose: "shout", expr: "shout", t }), { col: "#000000", edge: "#000000", w: 6 }));
    night(F, t, cam, [640, 420], mix(0.45, 0.9, u));
    F.cels((P) => {
      W.grove(P, { t, lit: 0.6 * smooth(2.3, 2.7, t), n: 110 });
      rope(P, [130, 70], [1170, 40], { sag: 70, n: 9, t });
      floor(P, 634, { seed: 4, t });
      swirl(P, 640, 420, 330, 90, { t, turn: out ? 1.6 : 2 + 5 * u, side: "back", rise: 320 });
      if (!out) {
        W.glow(P, 640, 450, 300, 0.3);
        // the pup's face stays on every drawing while the rest grows out of it
        // wind: the scarf, the hair and the pole whip while the shape is still growing
        const grown = (pose, h, g, pole, wind = 1) => {
          const base = B.POSES[pose], from = ([x, y], [gx, gy]) => [gx + (x - gx) * pole, gy + (y - gy) * pole];
          const held = { ...base, pole: { ...base.pole, top: from(base.pole.top, base.pole.grip), hang: from(base.pole.hang, base.pole.grip) } };
          if (wind > 1) held.pole = { ...held.pole, top: [held.pole.top[0] + 60 * Math.sin(t * 34), held.pole.top[1]], hang: [held.pole.hang[0] + 90 * Math.sin(t * 34 - 1), held.pole.hang[1] + 30 * Math.cos(t * 29)] };
          const tails = TAILS.map((sp, n) => sp.map(([x, y], i) => [sp[0][0] + (x - sp[0][0]) * g, sp[0][1] + (y - sp[0][1]) * g + (wind - 1) * 17 * i * Math.sin(t * 26 - i * 1.5 + n * 2)]));
          B.silhouette(P, () => B.full(P, { x: 640, y: 642, h, pose: held, expr: "calm", t: t * wind, wind, flame: 0, tails, pole: pole > 0 ? undefined : false }), { w: 9 });
          const k = h / 1100, at = (px, py) => [640 + (px - 640) * k, 642 + (py - 1060) * k];
          for (const sx of [-1, 1]) P.fill(ring(...at(640 + sx * 85, 178), 40 * k, 40 * k, 14), { col: [1.4, 1.9, 0.5], ink: "#1d3302", inkW: 2, wob: 0 });
          P.fill(ring(...at(640, 254), 22 * k, 16 * k, 8), { col: [1.4, 1.9, 0.5], wob: 0 });
          for (const sx of [-1, 1]) P.line([at(640, 282), at(640 + sx * 24, 312), at(640 + sx * 54, 296)], [5 * k, 7 * k, 3 * k], "#e8ff80");
        };
        if (t < 1.52) pupShape(P, 640, 530, 1.7 + 0.4 * smooth(1.2, 1.5, t), { eyes: smooth(1.36, 1.5, t), stretch: 1.14 + 0.07 * Math.sin(t * 22), t });
        else if (t < 1.72) pupShape(P, 640, 516, 2.1, { eyes: 1, rear: 0.4, stretch: 1.06, t });
        else if (t < 1.84) pupShape(P, 640, 486, 2.3, { eyes: 1, rear: 1, t });
        // the in-between: as wide as the reared pup, already somebody else
        else if (t < 1.94) grown("shout", 470, 0.3, 0);
        else if (t < 2.04) grown("calm", 440, 0.45, 0.2);
        else if (t < 2.17) grown("calm", 520, 0.75, 0.6, 2);
        else grown("power", mix(555, 590, ramp(2.17, 2.33, t)), mix(0.85, 1.18, ramp(2.17, 2.33, t)), 1, 2.6);
        for (let i = 0; i < 6; i++) { const v = (i / 6 + t * 0.9) % 1, Y = 640 - 500 * v, rx = 250 - 60 * v; P.line(Array.from({ length: 9 }, (_, j) => { const th = -0.3 + j * 0.37 + i; return [640 + rx * Math.cos(th), Y + rx * 0.28 * Math.sin(th) - 30 * j / 8]; }), [0, 10, 6, 0], W.GLOW, { wob: 0 }); }
      }
      // it lands: a squash that rings out, so that the reveal is not one held drawing
      else B.halo(P, () => B.full(P, { x: 640, y: 644, h: 575 + 30 * Math.exp(-(t - 2.33) * 7) * Math.cos((t - 2.33) * 24), t: twos(t), pose: "power", scarfGlow: 1.2, open: within(t, 2.625, 2) ? 0.05 : 1 }), { w: 6 });
      swirl(P, 640, 420, 330, 90, { t, turn: out ? 1.6 : 2 + 5 * u, side: "front", rise: 320 });
      if (out) burst(P, t - 2.33, 640, 420, 46, 640, "#d8ff60", 5);
    }, cam);
    if (out) F.sky("SPEED", { t, a: "#d8ff60", aa: 0.6 * (1 - ramp(2.45, 2.75, t)), b: [640, 380, 0.55, 0], blend: "over" });
    return { ...NIGHT_LOOK, bars: 0.09, flash: within(t, 2.33, 1) ? 0.95 : 0, flashC: [0.9, 1, 0.7], zoomBlur: out ? 0.1 * Math.exp(-(t - 2.33) * 10) : 0 };
  }],
  // very close: the lids are down under the mask, then they are not
  [2.75, (F, t) => {
    const d = twos(t), open = t < 3.3 ? 0.02 : outBack(ramp(3.3, 3.46, d)), on = smooth(3.3, 3.5, t), cam = { x: 640 + 5 * (t - 2.75), y: 212 - 6 * ramp(2.75, 4.3, t), zoom: mix(3.2, 3.45, outCubic(ramp(2.75, 4.3, t))), roll: -0.05 };
    night(F, t, { ...cam, zoom: 1.5 }, [430, 240], 0.55 + 0.45 * on);
    F.cels((P) => { for (let i = 0; i < 7; i++) W.lantern(P, { x: [395, 455, 850, 900, 830, 410, 920][i], y: [130, 265, 125, 250, 320, 340, 175][i], s: 0.2 + 0.09 * hash(i), lit: smooth(3.35 + 0.09 * i, 3.5 + 0.09 * i, t), t, seed: i }); }, { x: 640, y: 215, zoom: 2.2 });
    F.cels((P) => W.head(P, { t: d, expr: t < 3.3 ? "calm" : "power", open: within(t, 2.96, 2) ? 0.16 : within(t, 3.17, 2) ? 0.24 : Math.max(0.02, open), glow: 0.5 + 1.25 * on + 0.5 * Math.exp(-Math.max(0, t - 3.4) * 5) * on, wind: 2.2 + 0.4 * on, dy: 3.5 * Math.sin(t * 5), grin: 0.4 * smooth(3.7, 4.0, d) }), cam);
    F.cels((P) => {
      motes(P, t, 26, 0.8, 7);
      // two breaths from the nose while the eyes are still shut
      for (const b of [2.78, 3.08]) { const k = (d - b) / 0.3; if (k < 0 || k > 1) continue; for (const sx of [-1, 1]) P.line([[640 + sx * (16 + 26 * k), 262 + 8 * k], [640 + sx * (34 + 48 * k), 270 + 16 * k], [640 + sx * (40 + 60 * k), 262 + 14 * k]], [0, 6 * (1 - k), 0], "#f4fbe0", { wob: 0 }); }
    }, cam);
    return { bloom: 0.6 + 0.25 * on, knee: 0.95, bars: 0.13 };
  }],
  // from behind and below: the heron of smoke climbs over the trees and opens
  [4.3, (F, t) => {
    const up = outCubic(ramp(4.3, 5.1, t)), spread = outBack(ramp(4.7, 5.05, t)), a = t - 5.05, cam = { x: 640, y: mix(420, 350, up), zoom: mix(1.14, 1.04, up), roll: 0.075 };
    night(F, t, { ...cam, zoom: 1.02 }, [830, 260], 0.8 + 0.2 * spread);
    const y = mix(1180, 690, up), beat = smooth(5.05, 5.3, t);
    smoke(F, t, cam, 860, y - 300, 350 + 90 * spread, 370, 0.55 + 0.35 * up, 0.95);
    F.cels((P) => {
      W.grove(P, { t, lit: 0.1, n: 90 });
      wisps(P, 860, y, 585, { t: twos(t), a: up });
      W.heron(P, { x: 860, y, h: 585, t: twos(t), wing: 0.15 + 0.85 * spread - 0.14 * beat * (0.5 - 0.5 * Math.cos((t - 5.05) * 9)), beak: smooth(4.98, 5.08, t) * (0.75 + 0.25 * Math.sin(t * 17)), eye: 1 + 0.9 * smooth(4.9, 5.05, t), smoke: 1, strain: 1 + beat });
      burst(P, a, 640, y - 520, 30, 620, "#2c4a28", 19);
    }, cam);
    smoke(F, t * 1.3, cam, 860, y + 40, 520, 190, 0.8, 0.95);
    // Wick's back, large and near: the lantern to the left, the scarf streaming
    F.cels((P) => {
      floor(P, 668, { seed: 9, t });
      const k = 0.74, sw = twos(t), breathe = Math.sin(sw * 4.5), brace = a > 0 ? Math.exp(-a * 4) : 0;
      shade(P, 450, 520, 330, 360, 0.6);
      P.with((px, py) => [450 + (px - 640) * k * (1 + 0.008 * breathe) - 26 * brace, 905 + (py - 1060) * k * (1 - 0.012 * breathe) + 10 * brace, k], () => scaled(P, k, () => B.back(P, { t: sw, scarfGlow: 1 })));
      motes(P, t, 20, 0.7, 31);
    });
    if (a > 0) F.sky("SPEED", { t, a: "#0a1a08", aa: 0.85 * (1 - ramp(5.35, 5.9, t)), b: [720, 200, 0.4, 0], blend: "over" });
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: a > 0 ? 0.07 * Math.exp(-a * 7) : 0, zoomAt: [0.58, 0.72] };
  }],
  // three-quarter on the lighting flipper: it comes up with the flame, and the dark lanterns answer in a spreading ring
  [5.95, (F, t) => {
    const d = twos(t), lift = outBack(ramp(5.95, 6.3, d)), cam = { x: 830 - 30 * ramp(5.95, 7.2, t), y: 262, zoom: mix(1.26, 1.4, ramp(5.95, 7.2, t)), roll: -0.11 }, a = t - 6.5;
    const tip = [mix(900, 1000, lift), mix(560, 270, lift) - 6 * Math.sin(d * 3)], fx = tip[0] + 36, fy = tip[1] - 90;
    const blink = within(t, 6.75, 2) || within(t, 7.0, 1) ? 0.05 : 1;
    night(F, t, { ...cam, zoom: 1.2, roll: 0 }, [fx, fy], 0.6 + 0.4 * smooth(6.5, 7, t));
    F.cels((P) => {
      for (let i = 0; i < 46; i++) {
        const x = 560 + 800 * hash(i + 3), y = 20 + 420 * hash(i + 41), s = 0.1 + 0.22 * hash(i + 77) ** 2, r = Math.hypot(x - fx, y - fy);
        hung(P, x, y, s, { lit: smooth(6.5 + r * 0.0011, 6.58 + r * 0.0011, t), t, seed: i });
      }
    });
    const pose = { ...B.POSES.power, head: [-4 * a, 0, mix(0.07, -0.06, smooth(6.2, 7.2, d)), mix(0.35, 0.18, smooth(6.6, 7.0, d))], free: [B.POSES.power.free[0], tip, 70] };
    F.cels((P) => B.halo(P, () => B.figure(P, { t: d, expr: "power", pose, open: blink, look: [mix(8, -2, smooth(6.6, 6.9, d)), -3], grin: 0.3 + 0.3 * smooth(6.5, 6.8, d), flame: smooth(6.45, 6.52, t) * (0.7 + 0.4 * Math.exp(-Math.max(0, a) * 5) + 0.1 * Math.sin(d * 23)), glow: 1.5 + 0.3 * Math.sin(d * 9) }), { w: 5 }), cam);
    F.cels((P) => {
      if (a > 0) { const r = 1100 * outCubic(a * 1.4), q = Array.from({ length: 25 }, (_, i) => [fx + r * Math.cos(i * 0.2618), fy + r * 0.8 * Math.sin(i * 0.2618)]); P.line(q, [14 * (1 - ramp(0, 0.65, a)), 14 * (1 - ramp(0, 0.65, a))], W.HOT, { a1: 1 - ramp(0.1, 0.65, a), add: 1, soft: 8 }); }
      burst(P, a, fx, fy, 22, 330, "#e8ff90", 23);
      motes(P, t, 24, 0.8, 55);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // it is wherever a lantern burns: the steps come faster than the cut, and the lanterns become a chain
  [7.2, (F, t) => {
    const d = twos(t, 24), wide = ramp(8.95, 9.0, t), cam = { x: 640, y: 360, zoom: mix(1.12, 0.98, outCubic(ramp(7.2, 9.0, t))), roll: mix(0.05, -0.03, ramp(7.2, 9.2, t)) };
    let i = -1;
    while (i + 1 < STEPS.length && STEPS[i + 1] <= d + 1e-6) i++;
    night(F, t, { ...cam, zoom: 1 }, [700, 250], 0.95);
    smoke(F, t, cam, 700, 300, 300, 330, 0.62, 0.85);
    F.cels((P) => {
      W.grove(P, { t, lit: 0.25, n: 100 });
      wisps(P, 700, 640, 500, { t: twos(t) });
      // where a strand reaches it the body comes apart into smoke, and gathers again
      const hurt = Math.sin(Math.PI * ramp(8.15, 8.75, twos(t)));
      P.with((px, py) => {
        const r = Math.hypot(px - 640, py - 420), k = hurt * Math.max(0, 1 - r / 230);
        return [px + k * (70 * Math.sin(py * 0.09 + twos(t) * 20) + (px - 640) * 0.5), py + k * 45 * Math.sin(px * 0.07 + 1)];
      }, () => W.heron(P, { x: 700, y: 640, h: 500, t: twos(t), wing: 0.75 + 0.2 * Math.sin(t * 7), beak: 0.3 + 0.7 * hurt, eye: 1.6, smoke: 1, flip: i % 4 > 1 }));
      if (hurt > 0.05) for (let n = 0; n < 9; n++) { const an = n * 0.7, r = 50 + 150 * ramp(8.15, 8.75, t) * (0.5 + hash(n)), R = 24 * hurt * (0.5 + hash(n + 3)); P.fill(ring(640 + r * Math.cos(an), 420 + r * 0.7 * Math.sin(an), R, R * 0.8, 9), { col: "#06120b", rim: "#a6e62c", rimW: 5, rimDir: [Math.cos(an), Math.sin(an)], wob: 7 }); }
      shade(P, 640, 440, 640, 300, 0.22);
      floor(P, 692, { seed: 14, t });
      for (const [x, y, ls] of STOPS) P.line([[x, -60], [x, y - 94 * ls]], [2.4 + 2 * ls, 2.4 + 2 * ls], "#020704");
      for (let k = 1; k <= STOPS.length; k++) strand(P, k, t);
      STOPS.forEach(([x, y, ls], k) => W.lantern(P, { x, y, s: ls, lit: k <= i ? 1 : 0, t, seed: k, swing: k <= i ? 0.12 * Math.exp(-(t - STEPS[k]) * 3) * Math.sin((t - STEPS[k]) * 16) : 0 }));
      if (i > 0) sparks(P, middle(i - 1), t - STEPS[i]);
      if (i >= 0) {
        const age = t - STEPS[i];
        if (i > 0) bolt(P, middle(i - 1), middle(i), 1 - ramp(0.02, 0.2, age), i * 31);
        if (wide > 0) {
          // the web is closed: he stands small in it, so that it is read
          B.halo(P, () => B.full(P, { ...stopAt(7), x: 700, y: 520, h: 250, pose: "power", anchor: "feet", rot: 0, t: twos(t), expr: "power" }), { w: 5 });
          burst(P, t - CLOSE, STOPS[0][0], STOPS[0][1], 20, 360, "#e8ff90", 57);
        } else if (i > 0 && age < FR - 1e-6) smear(P, i, twos(t));
        else if (i === 0 && d >= 7.42) {
          const a = middle(0), b = middle(1), dx = b[0] - a[0], dy = b[1] - a[1], o = { x: mix(a[0], b[0], 0.26), y: mix(a[1], b[1], 0.26), h: 440, pose: "dive", anchor: "mid", rot: Math.atan2(dy, dx) + 1.2 };
          for (const v of [-70, 0, 80]) P.line([[a[0] + v * 0.4, a[1] + v], [mix(a[0], o.x, 0.8) + v * 0.4, mix(a[1], o.y, 0.8) + v]], [0, 26], v ? "#d8dcc8" : W.GLOW, { wob: 2 });
          B.halo(P, () => B.full(P, { ...o, t: d, expr: "shout", wind: 2 }), { w: 6 });
        } else if (i === 0 && d < 7.3) { B.halo(P, () => B.full(P, { ...stopAt(0), pose: "land", h: 400, t: d, expr: "shout" }), { w: 6 }); burst(P, age, STOPS[0][0], stopAt(0).y, 14, 240, "#e8ff90", 7); }
        else { leap(P, i, twos(t)); burst(P, age, STOPS[i][0], stopAt(i).y, 14, 240, "#e8ff90", i * 7); }
      }
      motes(P, t, 26, 0.9, 80);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // mid-flight, the whole frame tipped: it dives past the lens with the chain streaming off its heels
  [9.2, (F, t) => {
    const u = ramp(9.2, 10.3, t), d = twos(t), cam = { x: mix(680, 620, outCubic(u)), y: mix(372, 350, u), zoom: mix(0.98, 1.04, u), roll: -0.12 + 0.04 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.25, roll: 0 }, [360, 230], 0.9);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.4, b: [300, 170, 0.4, 0], blend: "over" });
    F.cels((P) => {
      for (let i = 0; i < 12; i++) { const x = ((hash(i) * 1700 + t * (900 + 500 * hash(i + 5))) % 1800) - 250, y = 40 + 660 * hash(i + 9); P.line([[x - 180, y - 105], [x, y]], [0, 9], W.GLOW, { add: 1, soft: 8, a1: 0.4 }); W.lantern(P, { x, y, s: 0.17 + 0.2 * hash(i + 2), lit: 1, t, seed: i, swing: -1 }); }
    }, cam);
    F.cels((P) => {
      // four drawings of the dive: it turns, it comes nearer, the flippers and paws trade
      const k = Math.min(3, Math.floor(u * 4)), P0 = B.POSES.dive, sw = [0, 1, -0.4, 0.7][k];
      const c = Math.floor(t * 12) % 3, f = [0, 1, -1][c];
      const pose = { ...P0, tail: [P0.tail[0], [P0.tail[1][0] + 90 * f, P0.tail[1][1] - 30 * Math.abs(f)]], free: [P0.free[0], [P0.free[1][0] + 70 * sw + 14 * f, P0.free[1][1] + 30 * Math.abs(sw)], P0.free[2] + 30 * sw], near: [P0.near[0], [P0.near[1][0] - 50 * sw, P0.near[1][1] - 60 * sw], -40], feet: [[P0.feet[0][0] - 40 * sw + 34 * f, P0.feet[0][1] + 50 * sw], [P0.feet[1][0] + 40 * sw - 34 * f, P0.feet[1][1] - 50 * sw]] };
      const tails = TAILS.map((sp) => sp.map(([x, y], i) => [x + 14 * i * Math.sin(c * 2.094 - i * 1.3), y + 22 * i * Math.sin(c * 2.094 - i * 1.3 + 1.5)]));
      const o = { x: 645 - 60 * u + 8 * hash(k), y: 392 - 24 * u + 5 * Math.sin(t * 9), h: [500, 530, 560, 585][k], pose, anchor: "mid", rot: [-1.14, -0.98, -0.86, -0.72][k] };
      const at = B.placing(o), heel = at(...B.anchorOf(pose));
      const path = Array.from({ length: 40 }, (_, i) => { const v = i / 39; return [mix(1560, heel[0], v), mix(600, heel[1], v) + 110 * Math.sin(v * 8 - t * 9) * Math.sin(v * 3.14), 1]; });
      W.glow(P, o.x, o.y, 340, 0.16);
      W.chain(P, path, { n: 26, size: 46, hot: 0, t });
      B.halo(P, () => B.full(P, { ...o, tails, t: d, expr: "shout", wind: 2, scarfGlow: 1.1, flame: 1 + 0.2 * Math.sin(d * 25) }), { w: 7 });
    }, cam);
    F.cels((P) => motes(P, t * 5, 30, 0.9, 120));
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: 0.01 + 0.04 * Math.exp(-(t - 9.2) * 12), zoomAt: [0.35, 0.65] };
  }],
  // round and round: the courier runs the chain about the smoke, turn across turn, and on the last ring it bites
  [10.3, (F, t) => {
    // after the snap the crushed drawing is held, long enough to be read
    const T = Math.min(t, 11.72), u = ramp(10.3, 11.85, T), to = wound(T), cam = { x: 640 + 24 * Math.sin(u * 3.1), y: mix(382, 358, outCubic(u)), zoom: mix(1.05, 1.0, outCubic(u)) + (t > 11.7 ? 0.05 : 0), roll: mix(-0.06, 0.03, smooth(0, 1, u)) };
    const crush = inCubic(ramp(11.4, 11.7, T)), bite = smooth(10.75, 11.3, T), thrash = Math.sin(twos(T) * 19) * (1 - crush);
    night(F, t, { ...cam, zoom: 1.04 }, [600, 280], 1.15);
    smoke(F, T, cam, 650, 340, 360 - 90 * u, 380 - 60 * u, 0.82 - 0.2 * u, 0.9);
    F.cels((P) => {
      W.grove(P, { t: T, lit: 0.9 * smooth(10.3, 11.5, T), n: 110 });
      rope(P, [100, 60], [360, 20], { sag: 40, n: 3, t, seed: 30 }); rope(P, [930, 30], [1190, 90], { sag: 40, n: 3, t, seed: 40 });
      floor(P, 690, { seed: 24, t });
      wisps(P, HERON.x, HERON.y, HERON.h, { t: twos(T), a: 1 - 0.55 * u });
      const links = binding(P, T, { to, bite: bite + 1.5 * crush, squeeze: 1.06 - 0.06 * bite - 0.25 * crush, snap: outBack(ramp(11.58, 11.7, T)), beak: 0.6 + 0.4 * Math.abs(thrash) + 0.4 * crush, wing: mix(0.95, 0.3, bite) + 0.22 * thrash, tags: false, x: HERON.x + 18 * thrash * bite });
      // the courier at the running end, never cut by the frame
      const L = links[Math.max(0, to - 1)], back = links[Math.max(0, to - 14)];
      // the courier flashes from one side of the bird to the other, never in front of it
      const side = Math.floor((T - 10.3) * 3.2) % 2 ? -1 : 1, x = HERON.x + side * 430, y = clampTo(L.y + 120, 500, 620);
      if (t < 11.7) bolt(P, [back.x, back.y], [L.x, L.y], 0.6, Math.floor(t * 24));
      shade(P, x, y - 130, 150, 170, 0.7);
      B.halo(P, () => B.full(P, { x, y, h: 250, t: twos(T), pose: ["power", "land", "hang", "crouch"][Math.floor((T - 10.3) * 3.2) % 4], expr: t > 11.6 ? "shout" : "power", flip: side > 0 }), { w: 6 });
      if (t < 11.7) bolt(P, [x, y - 150], [L.x, L.y], 0.5, Math.floor(t * 24) + 9);
      else burst(P, t - 11.7, L.x, L.y, 24, 300, "#e8ff90", 17);
      motes(P, t, 26, 0.9, 140);
    }, cam);
    smoke(F, T * 1.2, cam, 650, 732, 480, 120, 0.7, 0.8);
    if (t >= 10.55) F.cels((P) => tally(P, 165, 160, to, 84, { t: twos(t) }));
    return { ...NIGHT_LOOK, bars: 0.09, flash: within(t, 11.7, 1) ? 0.45 : 0, flashC: [0.9, 1, 0.7], zoomBlur: 0.08 * Math.exp(-(t - 10.3) * 9) };
  }],
  // close on the neck, the lens tipped: three rings whip shut round it, one above the other, and it shrieks
  [11.85, (F, t) => {
    const u = ramp(11.85, 13.0, t), cam = { x: 640, y: mix(360, 366, u), zoom: mix(1.0, 1.06, outCubic(u)), roll: 0.05 - 0.03 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.2, roll: 0 }, [560, 300], 1.1);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.2, b: [500, 320, 0.75, 0], blend: "over" });
    const jerk = Math.exp(-((t - 11.95) % 0.34) * 14), rings = neckRings(t), d = twos(t);
    F.cels((P) => {
      const heron = { x: NECK.x + 10 * jerk, y: NECK.y + 6 * jerk, h: NECK.h };
      cedars(P, { seed: 61, t });
      W.heronAir(P, { ...heron, a: 0.75 });
      for (const r of rings) neckRing(P, "back", r, r.shut);
      W.heron(P, { ...heron, t: d, wing: 0.75 + 0.25 * Math.sin(t * 13), beak: 0.8 + 0.2 * Math.sin(t * 19), eye: 1.4, smoke: 0.5, strain: 1.6, mist: 0, bind: rings.map((r) => [r.u, 0.48 * r.shut]) });
      // the run comes up from the body out of the frame, and leaves the last ring for the courier's flipper
      const x = 1080 - 16 * u, y = 478 - 8 * jerk, o = { x, y, h: 290, pose: "land", anchor: "feet" }, hand = B.placing(o)(...B.anchorOf("land", "free"));
      const first = rings[0], top = rings[2];
      W.chain(P, [[first.x + 250, 800, 1], [first.x + first.rx * 1.5, first.y + 96, 1], [first.x + first.rx * 0.5, first.y + first.ry, 1]], { n: 9, size: 48, hot: 0, t });
      for (const r of rings) neckRing(P, "front", r, r.shut);
      if (top.shut >= 1) W.chain(P, [[top.x + top.rx, top.y, 1], [mix(top.x, x, 0.55), mix(top.y, y - 130, 0.5) + 60 - 30 * jerk, 1], [hand[0], hand[1], 1]], { n: 14, size: 34, hot: 0, t });
      hung(P, x, y + 74, 1.1, { lit: 1, t, seed: 3 });
      shade(P, x, y - 130, 150, 170, 0.75);
      B.halo(P, () => B.full(P, { ...o, t: d, pose: t < 12.45 ? "land" : "shout", expr: "shout" }), { w: 6 });
      motes(P, t * 3, 20, 0.8, 150);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.12, zoomBlur: 0.07 * Math.exp(-(t - 11.85) * 10) };
  }],
  // the held breath: one link short, the thing straining, then the last one swings shut and the pin comes down
  [13.0, (F, t) => {
    const hit = 14.17, a = t - hit, shut = inCubic(ramp(13.55, 13.8, t)), fall = inCubic(ramp(13.93, hit, t)), still = t < 13.55;
    // the impact drawing: the last link, the one it hangs on, and the pin through it, the pin kept apart by a white line
    if (within(t, hit + FR, 2)) return twoTone(F, t, [720, 390], (P) => {
      const black = { col: "#000000", edge: "#000000", w: 5 };
      B.silhouette(P, () => { link(P, 330, 500, -0.42, 430, {}); link(P, 700, 392, -0.14, 620, {}); }, black);
      B.silhouette(P, () => W.pin(P, 720, 420, { k: 1, s: 2.45, t }), { col: "#000000", edge: "#ffffff", w: 22 });
    });
    const cam = { x: 640 + 6 * ramp(13, hit, t), y: 360, zoom: mix(1.0, 1.07, ramp(13, hit, t)) + 0.035 * ramp(14.3, PINNED + HOLD, t) + 0.05 * (a > 0 ? Math.exp(-a * 5) : 0), roll: -0.06 };
    // the neck heaves against the loop, a new drawing every other frame
    const pull = a > 0 ? 0 : Math.sin(twos(t) * 13 + 1) * (0.75 + 0.25 * Math.sin(twos(t) * 7));
    night(F, t, { ...cam, zoom: 1.3 }, [330, 190], still ? 0.5 : 0.6);
    smoke(F, t, cam, 330, 180, 520, 400, 0.62, 0.9);
    let open;
    F.cels((P) => {
      cedars(P, { seed: 83, t });
      loop(P, "back", t, shut, a, still ? 2 : 0, pull);
      const at = [830 + 190 * pull, 2075 - 190 * Math.max(0, pull)];
      W.heron(P, { x: at[0], y: at[1], h: 2000, t: twos(t), wing: 0.4 + 0.16 * pull, mist: 0.6, beak: a > 0 ? 0.1 : 0.18 + 0.18 * Math.max(0, pull), eye: a > 0 ? 0.3 : within(t, 13.3, 2) ? 0.1 : 1.5 + 0.4 * pull, smoke: 0.35, strain: a > 0 ? 0.3 : 2.4 });
      open = loop(P, "front", t, shut, a, still ? 2 : 0, pull);
      W.pin(P, open.x, open.y + 12, { k: t < 13.93 ? 0 : fall, s: 1.9, t });
      // through the link: its lower bar comes back over the shaft, and the point shows beneath it
      if (fall >= 1) {
        const c = Math.cos(open.ang), sn = Math.sin(open.ang), L = open.L, flip = c < 0 ? -1 : 1, at = (u, v) => [open.x + c * u - flip * sn * v, open.y + sn * u + flip * c * v, 1];
        link(P, open.x, open.y, open.ang, L, { ...open.o, clip: [at(-L, 0), at(L, 0), at(L, L), at(-L, L)] });
      }
      if (a > 0) { burst(P, a, open.x, open.y, 40, 760, "#e8ff90", 61); for (let i = 0; i < 2; i++) { const r = 900 * outCubic((a - 0.07 * i) * 2); if (a > 0.07 * i) P.line(Array.from({ length: 25 }, (_, j) => [open.x + r * Math.cos(j * 0.2618), open.y + r * 0.45 * Math.sin(j * 0.2618)]), [12 * (1 - ramp(0, 0.5, a)), 12 * (1 - ramp(0, 0.5, a))], W.HOT, { a1: 1 - ramp(0.05, 0.5, a) }); } }
      motes(P, t, 22, 0.8, 170);
    }, cam);
    // one short, then the stamp
    if (a < 0) F.cels((P) => tally(P, 1062, 188, 207, 90, { t: twos(t) }));
    else if (a > 3 * FR - 1e-6) F.cels((P) => { const k = 1 + 0.8 * (1 - outCubic((a - 3 * FR) * 9)); tally(P, 1040, 212, 208, 122 * k, { t, stamp: true }); });
    return { bloom: a > 0 ? 0.8 : 0.45, knee: 0.92, vig: 0.5, bars: 0.13, flash: within(t, hit, 1) ? 1 : 0, flashC: [0.92, 1, 0.75], zoomBlur: a > 0 ? 0.08 * Math.exp(-a * 9) : 0, zoomAt: [0.6, 0.6] };
  }],
  // the rings draw tight and crush it, it is drawn out into one ribbon through a lantern's mouth, and it beats once inside
  [14.55, (F, t) => {
    const crush = inCubic(ramp(14.55, 14.9, t)), suck = ramp(14.9, 15.25, t), a = t - 15.25, d = twos(t, 24), cam = { x: 640, y: mix(372, 350, smooth(14.55, 15.9, t)), zoom: mix(1.09, 1.0, outCubic(ramp(14.55, 15.9, t))) };
    const cx = 830, cy = 452, s = 2, mouth = [cx, cy - 61 * s], h = 520, hx = 713, hy = 624, mid = [hx + 47, hy - 291];
    night(F, t, { ...cam, zoom: 1 }, [mid[0], mix(mid[1], cy, suck)], 0.95);
    if (a < 0) smoke(F, t * 1.6, cam, mid[0], mid[1] + 40, mix(300, 120, suck), mix(300, 110, suck), 0.6 * (1 - suck), 0.9);
    // three drawings of the courier: it leans its weight back on the chain, snaps it shut, and settles with a breath
    const pose = t < 14.78 ? { x: 290, y: 652, h: 410, pose: "land", expr: "power", rot: -0.13 } : a < 0 ? { x: 340, y: 650, h: 440, pose: "shout", expr: "shout", rot: 0.08 } : { x: 320, y: 650, h: 420 * (1 + 0.012 * Math.sin(twos(a) * 7) * Math.exp(-a * 2)), pose: "calm", expr: "calm", open: within(t, 15.5, 2) ? 0.05 : 0.8 };
    F.cels((P) => {
      W.grove(P, { t, lit: 1, n: 130 });
      rope(P, [110, 50], [1180, 30], { sag: 80, n: 10, t, seed: 50 });
      floor(P, 640, { seed: 44, t });
      const squeeze = mix(1, 0.72, crush), bite = 1 + 1.4 * crush, wing = mix(0.75, 0.02, crush), beak = 0.6 + 0.4 * crush;
      const hand = B.placing(pose)(...B.anchorOf(pose.pose, "free"));
      if (t < 14.75) {
        binding(P, t, { to: 208, squeeze, bite, wing, hot: 0, x: hx, y: hy, h, beak, tags: false, link: 0.036 });
        W.chain(P, [[hand[0], hand[1], 1], [mix(hand[0], mid[0], 0.5), mix(hand[1], mid[1], 0.5) + 10, 1], [mid[0] - 150, mid[1] + 40, 1]], { n: 18, size: 24, hot: 0, t });
      } else {
        const k = h / 1000, drop = 1 - inCubic(ramp(14.75, 14.75 + 4 * FR, t)), thump = a < 0 ? 0 : Math.exp(-a * 8) * Math.cos(a * 30);
        // what is near the mouth goes first, the neck stretches, the head holds its shape until the last three frames
        const drawn = (px, py) => {
          const u = (px - hx) / k, v = (py - hy) / k, late = 0.62 * clampTo((-v - 560) / 260, 0, 1) * clampTo((80 - u) / 180, 0, 1);
          const m = clampTo((suck - late) / (1 - late), 0, 1) ** 1.6, dx = px - mouth[0], dy = py - mouth[1], c = Math.cos(1.3 * m), sn = Math.sin(1.3 * m), q = 1 - m;
          return [mouth[0] + (dx * c - dy * sn) * q, mouth[1] + (dx * sn + dy * c) * q];
        };
        if (a < 0) P.with(drawn, () => P.with(W.pinch(hx, hy, h, bite, { squeeze }), () => W.heron(P, { x: hx, y: hy, h, t: twos(t), wing, beak, eye: 1.5, smoke: 0.5 * (1 - suck), strain: 1 + bite, mist: 0 })));
        // the one chain: from the turns about the bird to two bands about the paper
        const from = W.coil(hx, hy, h, { squeeze }), m = outCubic(ramp(14.9, 15.17, t)), R = mix(250, 140, outCubic(ramp(15.0, 15.27, t)));
        const path = from.map(([px, py, pz], i) => {
          const v = i / (from.length - 1), th = Math.PI + v * 12.566, Y = cy - 30 + 112 * smooth(0.35, 0.65, v) + R * 0.27 * Math.sin(th);
          return [mix(px, cx + R * Math.cos(th), m), mix(py, Y, m), m < 0.5 ? pz : Math.sin(th) || 0.01];
        });
        const long = path.reduce((l, q, i) => (i ? l + Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) : 0), 0), o = { n: Math.round(long / 24), size: 26, hot: 0, t, glowK: 0.45 };
        W.chain(P, path, { ...o, side: "back" });
        hung(P, cx, cy - 620 * drop, s + 0.22 * thump, { lit: a < 0 ? 0.2 + 0.4 * suck : 0.72, t, swing: a < 0 ? 0 : 0.14 * Math.exp(-a * 2.5) * Math.sin(a * 11) });
        if (a >= 0) {
          // inside the paper: head, beak and neck, thrashing once before it lies still
          const paper = [[-26, -61], [26, -61], [45, -40], [54, 0], [45, 40], [26, 61], [-26, 61], [-45, 40], [-54, 0], [-45, -40]].map(([u, v]) => [cx + u * s * 0.97, cy + v * s * 0.97, 1]);
          const beat = Math.sin(twos(a) * 26) * Math.exp(-twos(a) * 6.5);
          // the light behind it swallows the lantern's own mark
          P.fill(ring(cx, cy, 92, 100, 20), { col: [0.85, 1.15, 0.22], soft: 30, clip: paper, wob: 0 });
          W.bust(P, cx + 4 - 30 * beat, cy - 2 + 8 * Math.abs(beat), 1.9, { ang: 0.55 * beat, clip: paper });
          for (const v of [-38, -12, 16, 42]) { const w = (54 - (v * v) / 180) * s; P.line([[cx - w, cy + (v - 4) * s], [cx, cy + (v + 5) * s], [cx + w, cy + (v - 4) * s]], [1.5, 3, 1.5], "#4d7306", { clip: paper, a1: 0.55 }); }
          burst(P, a, cx, cy, 34, 520, "#e8ff90", 91);
        }
        W.chain(P, path, { ...o, side: "front" });
        if (a < 0 && suck > 0) { swirl(P, mouth[0], mouth[1], 110, 36, { t, turn: 16, k: 0.6, n: 10 }); W.glow(P, mouth[0], mouth[1], 90, 0.4 * suck, W.HOT); }
        // the end he holds, run in once the bands have closed
        const end = path[path.length - 1], run = ramp(15.3, 15.6, t), from_ = [mix(hand[0], end[0], run), mix(hand[1], end[1], run)];
        if (run < 1) W.chain(P, [[from_[0], from_[1], 1], [mix(from_[0], end[0], 0.5), mix(from_[1], end[1], 0.5) + 80 * (1 - run), 1], [end[0], end[1], 1]], { n: Math.max(2, Math.round(Math.hypot(end[0] - from_[0], end[1] - from_[1]) / 26)), size: 26, hot: 0, t });
        if (a >= 0) W.pin(P, cx, cy + 122, { k: 1, s: 0.55, t });
      }
      shade(P, pose.x, 470, 220, 260, 0.6);
      B.halo(P, () => B.full(P, { ...pose, t: twos(t), scarfGlow: 1.1 }), { w: 5 });
      motes(P, d, 36, 1, 200);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // daylight. The courier stands where the pup was, folds down into its shape, and the pup is there
  [15.9, (F, t) => {
    const a = t - 15.9, settle = smooth(0, 1.2, a), cam = { x: 640, y: mix(430, 360, settle), zoom: mix(1.34, 1, settle) };
    const turn = smooth(0.45, 0.55, a), ball = smooth(0.6, 0.86, a), SWAP = 0.86;
    F.sky("WICK_BARE", { t, tex: F.plate(t), aa: 0, b: [645, 592, 104, 84], k: a < SWAP ? 1 : 0, ...cam });
    if (a < SWAP) F.cels((P) => {
      P.fill(Array.from({ length: 16 }, (_, i) => [PUP[0] + 96 * Math.cos(i * 0.3927), 646 + 15 * Math.sin(i * 0.3927)]), { col: "#2c6a78", a1: 0.4 * (1 - ball), soft: 14 });
      const stand = (pose, h) => B.full(P, { x: PUP[0], y: 652, h, t: twos(t), pose, expr: "calm", open: 1 - 0.9 * smooth(0.2, 0.4, a), grin: 0.4, flame: 0 });
      const pale = { col: "#e4f2b0", edge: "#1c3008", w: 9 };
      if (a < 0.47) stand("calm", 330);
      else if (a < 0.62) { stand("calm", 330); B.silhouette(P, () => stand("calm", 330), { ...pale, a: turn }); }
      // folding down, smaller each time, until the smoke takes it
      else if (a < 0.72) B.silhouette(P, () => stand("crouch", 300), pale);
      else B.silhouette(P, () => stand("crouch", 215), pale);
    }, cam);
    if (a > 0.4 && a < 1.4) F.cels((P) => {
      const k = a - 0.55;
      if (k < 0) swirl(P, PUP[0], 520, 150, 46, { t, turn: 9, k: 0.8, rise: 180 });
      else for (let i = 0; i < 14; i++) { const an = (i / 14) * 6.283, v = outCubic(k * 1.7), s = 1 - ramp(0.25, 0.66, k); if (s > 0) W.talisman(P, PUP[0] + Math.cos(an) * (70 + 330 * v), 540 + Math.sin(an) * (40 + 190 * v) + 200 * k * k, { ang: an + k * 6, len: 60 * s, w: 20 * s, t, seed: i }); }
      puff(P, a - SWAP + 3 / 24, 645, 578, 140);
    }, cam);
    return { flash: within(t, 15.9, 2) ? 0.9 : 0, flashC: [0.9, 1, 0.75], bloom: 0.5 * (1 - smooth(0.9, 1.25, a)), knee: 1.05, vig: 0, grain: 0.025 * (1 - smooth(0.6, 1.2, a)), fringe: 0, sat: 1 };
  }],
];

export async function load(F) {
  await F.loadPlates("pr-pyrefly-4180");
  F.shader("WICK_NIGHT", W.NIGHT);
  F.shader("WICK_SMOKE", SMOKE);
  F.shader("WICK_BARE", BARE);
}
export function draw(F, real) {
  const t = real < PINNED + HOLD ? real : real - HOLD, held = real >= PINNED && real < PINNED + HOLD;
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  if (held) i = SHOTS.findIndex((s) => s[0] === PINNED) - 1;
  F.begin();
  F.jolt = t > 15.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
