// pyrefly #4180: Wick, the lantern courier, against a heron of smoke that nothing can hold. Every lantern it lights is a place it
// can already be; the lanterns become one chain of 208 links, wound round the smoke, and the last one is pinned.
import * as W from "../cast/wick.js";
import * as B from "../cast/wick-body.js";
import { BARE, SMOKE, cedars, floor, lamps, link, ofuda, puff, pupShape, rope, swirl, tally, wisps } from "../cast/wick-set.js";
import { act, burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { ring, scaled } from "../cast/wick-kit.js";
import { TAILS } from "../cast/wick.js";

export const dur = 19;
// the pinned 208 is held this long; every shot after it is written in the time before the hold
const PINNED = 14.55, HOLD = 1, WIDE = 15.22; // WIDE: the cut from the pinned tally back to the whole bird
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
// eased keys [time, ...values]: where a head, a flipper or a path is at time t
function kf(t, ks) {
  let i = 0;
  while (i < ks.length - 2 && t >= ks[i + 1][0]) i++;
  const a = ks[i], b = ks[i + 1], u = smooth(a[0], b[0], t);
  return a.slice(1).map((v, j) => mix(v, b[j + 1], u));
}
const WARM = "#fff2d0"; // the rim that lifts the courier off the lime night
// the scarf coming down behind him: both tails up and back the way he came, never over the head
const TRAIL = [[[620, 440], [440, 380], [290, 300], [150, 290], [20, 190], [-100, 190], [-220, 90]], [[600, 480], [450, 520], [300, 470], [150, 510], [20, 440], [-90, 470], [-210, 400]]];
// a pin held by its head at (hx, hy), pointing along ang (PI / 2 is straight down)
function pinHeld(P, hx, hy, ang, s, t) {
  const c = Math.cos(ang - Math.PI / 2), n = Math.sin(ang - Math.PI / 2);
  P.with((x, y) => [hx + (x - hx) * c - (y - hy) * n, hy + (x - hx) * n + (y - hy) * c, 1], () => W.pin(P, hx, hy + 132 * s, { k: 0.999, s, t }));
}
// the floor splits from (x, y): jagged rays, black with a lit lip, k 0..1 long
function cracks(P, x, y, k) {
  for (let i = 0; i < 9; i++) {
    const a = 0.1 + i * 0.7, len = (240 + 300 * hash(i + 2)) * k;
    const q = Array.from({ length: 6 }, (_, j) => { const r = (len * j) / 5, o = j ? 26 * (hash(i * 7 + j) - 0.5) : 0; return [x + Math.cos(a) * r + o, y + Math.abs(Math.sin(a)) * r * 0.22 + o * 0.6, 1]; });
    P.line(q, [22 * k, 13, 8, 0], W.INK, { wob: 0 });
    P.line(q, [9 * k, 6, 3, 0], W.GLOW, { wob: 0 });
    P.line(q, [3 * k, 2, 1, 0], W.HOT, { wob: 0 });
  }
}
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
const smear = (P, i, t) => stretch(P, middle(i - 1), middle(i), { ...stopAt(i), t, expr: "power" });
function stretch(P, a, b, o) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, cx = dx / l, cy = dy / l, h = o.h;
  for (const [v, w, col] of [[-0.22, 0.045, W.GLOW], [0.05, 0.03, "#eaff9a"], [0.27, 0.035, W.GLOW]]) P.line([[a[0] - cy * v * h, a[1] + cx * v * h], [b[0] - cx * h * 0.3 - cy * v * h, b[1] - cy * h * 0.3 + cx * v * h]], [0, w * h], col, { wob: 2 });
  P.with((px, py) => {
    const along = (px - b[0]) * cx + (py - b[1]) * cy, across = (py - b[1]) * cx - (px - b[0]) * cy, u = along < 0 ? along * 1.9 : along, v = across * 0.7;
    return [b[0] + cx * u - cy * v, b[1] + cy * u + cx * v];
  }, () => B.halo(P, () => B.full(P, o), { w: 6 }));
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

function bound(F, t) {
  const u = t - WIDE, cam = { x: 640, y: mix(350, 372, outCubic(u * 3)), zoom: mix(1.0, 1.09, smooth(WIDE, 15.55, t)), roll: -0.03 * (1 - outCubic(u * 3)) };
  const fight = Math.exp(-u * 5) * Math.sin(twos(u) * 30);
  const h = 520, hx = 713, hy = 624, d = twos(t), pin = [752, 352];
  night(F, t, { ...cam, zoom: 1 }, [760, 340], 0.6);
  smoke(F, t, cam, 760, 340, 320, 320, 0.6, 0.85);
  F.cels((P) => {
    W.grove(P, { t, lit: 0.15, n: 70 });
    // every one of them is alight now, rank after rank
    lamps(P, t, Math.round(208 * ramp(WIDE - 0.1, WIDE + 0.2, t)));
    floor(P, 600, { seed: 44, t });
    cracks(P, hx + 40, 604, outCubic(u * 4));
    const pose = { x: 290, y: 610, h: 410, pose: "land", anchor: "feet", rot: -0.13 }, hand = B.placing(pose)(...B.anchorOf("land", "free"));
    // it is flung up, then dragged down under the weight
    const reel = act(t, { x: hx, foot: hy, top: hy - h, snap: 3.5, wind: 0.5, keys: [[0, 0.11, -0.04, 0], [15.25, -0.09, 0.11, -0.03], [15.4, 0.04, 0.05, 0.02], [15.5, 0, 0.02, 0]] });
    // a light behind it, so that the black bird stands off the black wood
    W.glow(P, hx + 30, 360, 340, 0.42);
    P.with(reel, () => {
      binding(P, t, { to: 208, squeeze: 1, bite: 1.2, wing: 0.75 + 0.3 * fight, hot: 0, x: hx + 16 * fight, y: hy, h, beak: 0.6 + 0.35 * Math.abs(fight), tags: false, link: 0.04 });
      W.pin(P, pin[0], pin[1], { k: 1, s: 0.85, t });
    });
    W.chain(P, [[hand[0], hand[1], 1], [mix(hand[0], 760, 0.5), mix(hand[1], 333, 0.5) + 12, 1], [610, 373, 1]], { n: 18, size: 24, hot: 0, t, depth: true });
    const [px, py] = reel(pin[0], pin[1]);
    ofuda(P, px + 10, py - 108, 208, 46, { ang: -0.3 - 0.45 * Math.exp(-u * 4) * Math.cos(u * 18), t });
    burst(P, u, pin[0], pin[1], 24, 420, "#e8ff90", 77);
    shade(P, pose.x, 470, 220, 260, 0.6);
    B.halo(P, () => B.full(P, { ...pose, t: d, expr: "power", scarfGlow: 1.1 }), { w: 6, col: WARM });
    motes(P, d, 30, 1, 200);
  }, cam);
  return { ...NIGHT_LOOK, bars: 0.09 };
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
      // once he has landed every paper is behind him, so that the silhouette is whole
      swirl(P, 640, 420, 330, 90, { t, turn: out ? 1.6 : 2 + 5 * u, side: out ? undefined : "back", rise: 320 });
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
      else P.with(act(t, { x: 640, foot: 646, top: 60, snap: 4, keys: [[0, 0, 0, 0], [2.36, 0, 0.1, 0], [2.48, -0.05, -0.04, 0.02], [2.64, 0.04, 0.02, -0.02]] }), () => B.halo(P, () => B.full(P, { x: 640, y: 644, h: 575 + 30 * Math.exp(-(t - 2.33) * 7) * Math.cos((t - 2.33) * 24), t: twos(t), pose: t < 2.46 ? "shout" : "power", expr: t < 2.46 ? "shout" : "power", scarfGlow: 1.2, open: within(t, 2.625, 2) ? 0.05 : 1 }), { w: 6 }));
      if (!out) swirl(P, 640, 420, 330, 90, { t, turn: 2 + 5 * u, side: "front", rise: 320 });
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
    const [yaw, pitch, roll] = kf(d, [[2.75, -0.2, 0.12, -0.05], [3.17, -0.22, 0.2, -0.08], [3.42, 0.04, -0.1, 0.03], [3.67, 0, -0.02, 0], [3.95, 0.2, 0.02, 0.12], [4.3, 0.24, 0.02, 0.14]]);
    F.cels((P) => P.with(act(t, { x: 640, foot: 520, top: 110, snap: 4, breath: 1.6, keys: [[0, 0, 0, 0], [3.2, -0.02, 0.05, 0], [3.34, 0.02, -0.04, 0], [3.75, 0.05, 0, 0]] }), () => W.head(P, { yaw, pitch, roll, t: d, expr: t < 3.3 ? "calm" : "power", open: within(t, 2.96, 2) ? 0.16 : within(t, 3.17, 2) ? 0.24 : Math.max(0.02, open), glow: 0.5 + 1.25 * on + 0.5 * Math.exp(-Math.max(0, t - 3.4) * 5) * on, wind: 2.2 + 0.4 * on, dy: 3.5 * Math.sin(t * 5), grin: 0.4 * smooth(3.7, 4.0, d) })), cam);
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
      P.with(act(t, { x: 930, foot: y, top: y - 585, snap: 4, wind: 0.5, keys: [[0, 0, 0.07, 0], [4.72, 0.1, 0.05, 0.03], [5.05, -0.15, 0.02, -0.05], [5.5, -0.05, 0, 0]] }), () => W.heron(P, { x: 860, y, h: 585, t: twos(t), wing: 0.15 + 0.85 * spread - 0.14 * beat * (0.5 - 0.5 * Math.cos((t - 5.05) * 9)), beak: smooth(4.98, 5.08, t) * (0.75 + 0.25 * Math.sin(t * 17)), eye: 1 + 0.9 * smooth(4.9, 5.05, t), smoke: 1, strain: 1 + beat }));
      burst(P, a, 640, y - 520, 30, 620, "#2c4a28", 19);
    }, cam);
    smoke(F, t * 1.3, cam, 860, y + 40, 520, 190, 0.8, 0.95);
    // Wick's back, large and near: the lantern to the left, the scarf streaming
    F.cels((P) => {
      floor(P, 668, { seed: 9, t });
      const k = 0.74, sw = twos(t), breathe = Math.sin(sw * 4.5), brace = a > 0 ? Math.exp(-a * 4) : 0;
      shade(P, 450, 520, 330, 360, 0.6);
      P.with((px, py) => [450 + (px - 640) * k * (1 + 0.008 * breathe) - 26 * brace, 905 + (py - 1060) * k * (1 - 0.012 * breathe) + 10 * brace, k], () => P.with(act(t, { x: 640, foot: 1060, top: -40, snap: 4, keys: [[0, 0, 0, 0], [4.7, 0.03, 0.03, 0], [5.05, -0.07, 0.06, -0.02], [5.5, 0.03, -0.02, 0.01], [5.8, 0.06, 0.02, 0]] }), () => scaled(P, k, () => B.back(P, { t: sw, scarfGlow: 1 }))));
      motes(P, t, 20, 0.7, 31);
    });
    if (a > 0) F.sky("SPEED", { t, a: "#0a1a08", aa: 0.85 * (1 - ramp(5.35, 5.9, t)), b: [720, 200, 0.4, 0], blend: "over" });
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: a > 0 ? 0.07 * Math.exp(-a * 7) : 0, zoomAt: [0.58, 0.72] };
  }],
  // three-quarter on the lighting flipper: it comes up with the flame, and the dark lanterns answer in a spreading ring
  [5.95, (F, t) => {
    const d = twos(t), cam = { x: 830 - 30 * ramp(5.95, 7.2, t), y: 255, zoom: mix(1.14, 1.3, ramp(5.95, 7.2, t)), roll: -0.11 }, a = t - 6.5;
    // tip x, tip y, head dx, dy, roll, yaw, pitch
    const K = [[5.95, 930, 470, 0, 18, 0.12, 0.5, 0.14], [6.12, 870, 505, -12, 12, 0.16, 0.55, 0.2], [6.33, 1040, 220, 6, -18, -0.12, 0.2, -0.12], [6.5, 1000, 280, -4, -6, -0.06, 0.12, -0.04], [6.62, 1000, 280, -18, -12, -0.14, -0.05, -0.14], [6.82, 1080, 390, 10, 4, -0.1, -0.4, 0], [6.98, 980, 230, 14, -4, 0.08, 0.45, -0.06], [7.08, 990, 240, 16, 0, 0.1, 0.45, 0], [7.2, 840, 500, -24, 34, -0.14, -0.2, 0.12]];
    const [tipX, tipY, hx, hy, hr, yaw, pitch] = kf(d, K), tip = [tipX, tipY - 6 * Math.sin(d * 3)], fx = tip[0] + 36, fy = tip[1] - 90;
    const blink = within(t, 6.75, 2) || within(t, 7.0, 1) ? 0.05 : d < 6.2 ? 0.55 : 1;
    night(F, t, { ...cam, zoom: 1.2, roll: 0 }, [fx, fy], 0.6 + 0.4 * smooth(6.5, 7, t));
    F.cels((P) => {
      for (let i = 0; i < 46; i++) {
        const x = 560 + 800 * hash(i + 3), y = 20 + 420 * hash(i + 41), s = 0.1 + 0.22 * hash(i + 77) ** 2, r = Math.hypot(x - fx, y - fy);
        hung(P, x, y, s, { lit: smooth(6.5 + r * 0.0011, 6.58 + r * 0.0011, t), t, seed: i });
      }
    });
    const pose = { ...B.POSES.power, sq: d < 6.2 || d > 7.15 ? 0.95 : d < 6.45 ? 1.05 : 1, head: [hx, hy, hr, yaw], free: [B.POSES.power.free[0], tip, tipY > 440 ? -40 : 70] };
    const expr = d >= 6.33 && d < 6.75 ? "shout" : d < 6.2 ? "calm" : "power";
    F.cels((P) => {
      // the swing itself: the arc the flipper tip has just cut
      if (d > 6.12 && d < 6.5) {
        const q = Array.from({ length: 9 }, (_, i) => { const u = i / 8, [x, y] = kf(mix(6.12, 6.33, u), K); return [x + 130 * Math.sin(u * 3.14), y, 1]; });
        const w = 1 - ramp(6.33, 6.5, t);
        P.line(q, [0, 70 * w, 90 * w, 8], W.GLOW, { add: 1, soft: 14, a1: 0.7, wob: 0 });
        P.line(q, [0, 16 * w, 24 * w, 0], W.HOT, { wob: 0 });
      }
      P.with(act(t, { x: 640, foot: 1060, top: -40, snap: 3.6, keys: [[0, 0, 0, 0], [6.02, -0.03, 0.035, 0], [6.22, 0.07, -0.05, 0.02], [6.52, -0.1, 0.02, -0.03], [6.8, 0.01, 0.02, 0], [6.96, 0.08, -0.01, 0.03], [7.08, 0.02, 0.1, 0]] }), () => B.halo(P, () => B.figure(P, { t: d, expr, pose, pitch, open: blink, look: kf(d, [[5.95, 6, 10], [6.5, 8, -3], [6.82, -12, -3], [7.0, 10, -3], [7.2, 10, 0]]), grin: d < 6.2 ? 0 : 0.35 + 0.45 * smooth(6.5, 6.7, d), flame: smooth(6.45, 6.52, t) * (0.7 + 0.7 * Math.exp(-Math.max(0, a) * 5) + 0.1 * Math.sin(d * 23)), glow: 1.5 + 0.3 * Math.sin(d * 9) }), { w: 5, col: WARM }));
    }, cam);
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
      }, () => P.with(act(t, { x: 700, foot: 640, top: 140, snap: 4, keys: [[0, 0, 0, 0], [7.6, 0.05, 0.02, 0], [8.17, 0.16, 0.07, 0.04], [8.75, -0.09, 0, -0.03]] }), () => W.heron(P, { x: 700, y: 640, h: 500, t: twos(t), wing: 0.75 + 0.2 * Math.sin(t * 7), beak: 0.3 + 0.7 * hurt, eye: 1.6, smoke: 1, flip: i % 4 > 1 })));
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
          const haul = t > 9.06;
          P.with(act(t, { x: 700, foot: 520, top: 270, snap: 5, keys: [[0, 0, 0, 0], [8.96, -0.08, 0.1, 0], [9.08, 0.14, -0.02, 0.03]] }), () => B.halo(P, () => B.full(P, { ...stopAt(7), x: 700, y: 520, h: 250, pose: haul ? "shout" : "crouch", anchor: "feet", rot: 0, flip: false, t: twos(t), expr: haul ? "shout" : "power" }), { w: 5, col: WARM }));
          burst(P, t - CLOSE, STOPS[0][0], STOPS[0][1], 20, 360, "#e8ff90", 57);
        } else if (i > 0 && age < FR - 1e-6) smear(P, i, twos(t));
        else if (i === 0 && d >= 7.42) {
          const a = middle(0), b = middle(1), dx = b[0] - a[0], dy = b[1] - a[1], o = { x: mix(a[0], b[0], 0.26), y: mix(a[1], b[1], 0.26), h: 440, pose: "dive", anchor: "mid", rot: Math.atan2(dy, dx) + 1.2 };
          for (const v of [-70, 0, 80]) P.line([[a[0] + v * 0.4, a[1] + v], [mix(a[0], o.x, 0.8) + v * 0.4, mix(a[1], o.y, 0.8) + v]], [0, 26], v ? "#d8dcc8" : W.GLOW, { wob: 2 });
          B.halo(P, () => B.full(P, { ...o, t: d, expr: "shout", wind: 2 }), { w: 6 });
        } else if (i === 0 && d < 7.3) { B.halo(P, () => B.full(P, { ...stopAt(0), pose: "land", h: 400, t: d, expr: "shout" }), { w: 6 }); burst(P, age, STOPS[0][0], stopAt(0).y, 14, 240, "#e8ff90", 7); }
        else {
          const o = stopAt(i), t0 = STEPS[i], side = i % 2 ? -1 : 1;
          if (o.anchor === "free") leap(P, i, twos(t));
          else P.with(act(t, { x: o.x, foot: o.y, top: o.y - o.h, snap: 6, keys: [[0, 0, 0, 0], [t0 - 0.05, side * 0.14, 0.1, 0], [t0 + 0.09, -side * 0.08, -0.03, 0]] }), () => leap(P, i, twos(t)));
          burst(P, age, STOPS[i][0], o.y, 14, 240, "#e8ff90", i * 7);
        }
      }
      motes(P, t, 26, 0.9, 80);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // the leap, the frame tipped: it coils on a lantern, launches, tucks over itself and comes down hard, the chain tracing the arc
  [9.2, (F, t) => {
    const u = ramp(9.2, 10.3, t), d = twos(t), cam = { x: mix(660, 640, outCubic(u)), y: mix(372, 345, u), zoom: mix(0.98, 1.05, u), roll: -0.1 + 0.05 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.25, roll: 0 }, [860, 230], 0.7);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: t > 9.42 && t < 10.05 ? 0.34 : 0.08, b: [1000, 220, 0.45, 0], blend: "over" });
    F.cels((P) => {
      for (let i = 0; i < 10; i++) { const x = 1550 - ((hash(i) * 1700 + t * (700 + 400 * hash(i + 5))) % 1800), y = 40 + 640 * hash(i + 9); P.line([[x + 180, y + 60], [x, y]], [0, 7], W.GLOW, { add: 1, soft: 8, a1: 0.3 }); W.lantern(P, { x, y, s: 0.13 + 0.14 * hash(i + 2), lit: 1, t, seed: i, swing: 1 }); }
    }, cam);
    F.cels((P) => {
      // where the middle of him is at time v
      const where = (v) => kf(v, [[9.2, 320, 420], [9.42, 310, 450], [9.62, 560, 330], [9.8, 700, 280], [9.95, 830, 250], [10.08, 930, 430], [10.3, 930, 430]]);
      const c = where(d);
      // the lantern he kicks off, and the one that takes him
      const kick = t > 9.42 ? Math.exp(-(t - 9.42) * 5) * Math.sin((t - 9.42) * 22) : 0, hitL = t > 10.05 ? Math.exp(-(t - 10.05) * 9) : 0;
      hung(P, 316 - 40 * kick, 668 + 30 * Math.abs(kick), 1.25, { lit: 1, t, seed: 4, swing: 0.3 * kick });
      hung(P, 930, 690 + 34 * hitL, 1.35, { lit: t > 10.05 ? 1 : 0.35, t, seed: 9 });
      // the chain traces the way he came
      const path = [[-90, 700, 1], [140, 690, 1], [330, 590, 1]];
      for (let v = 9.42; v < Math.min(t, 10.1) - 0.04; v += 0.06) { const [x, y] = where(v); path.push([x - 30, y + 50 + 30 * Math.sin(v * 30 - t * 14), 1]); }
      path.push([c[0] - 20, c[1] + 60, 1]);
      if (t > 9.42) W.chain(P, path, { n: Math.ceil(path.length * 3.2) + 6, size: 44, hot: 0, t, depth: true });
      W.glow(P, c[0], c[1], 300, 0.14);
      const o = { x: c[0], y: c[1], anchor: "mid", t: d, scarfGlow: 1.1 };
      if (d < 9.41) {
        // the coil: down, further down
        const deep = ramp(9.2, 9.4, d);
        P.with(act(t, { x: 316, foot: 590, top: 200, snap: 5, keys: [[0, 0, 0, 0], [9.22, -0.1, 0.09, -0.03], [9.36, -0.18, 0.14, -0.05]] }), () => B.halo(P, () => B.full(P, { x: 316, y: 590, h: 440 - 30 * deep, pose: "crouch", expr: "power", t: d, open: 1 - 0.55 * deep }), { w: 7, col: WARM }));
      } else if (t < 9.5) {
        stretch(P, [330, 470], [600, 320], { x: 600, y: 320, h: 500, pose: "dive", anchor: "mid", rot: 0.85, t: d, expr: "shout" });
      } else if (d < 9.96) {
        // full stretch: long and thin along the way he goes, the nose coming down
        const rot = mix(0.62, 1.55, smooth(9.5, 9.96, d)), ax = Math.cos(rot - 1.2), ay = Math.sin(rot - 1.2);
        P.with((px, py) => { const a = (px - c[0]) * ax + (py - c[1]) * ay, b = (py - c[1]) * ax - (px - c[0]) * ay; return [c[0] + ax * a * 1.12 - ay * b * 0.93, c[1] + ay * a * 1.12 + ax * b * 0.93]; },
          () => B.halo(P, () => B.full(P, { ...o, h: 500, pose: "dive", expr: "shout", rot, wind: 2, flame: 1.2 }), { w: 7, col: WARM }));
      } else if (d < 10.04) {
        // the opening: upright again, leaning back, the feet swung out ahead of him
        B.halo(P, () => B.full(P, { ...o, h: 470, pose: "shout", expr: "shout", rot: -0.42, wind: 2, tails: TRAIL, scarfGlow: 1.4 }), { w: 7, col: WARM });
      } else {
        P.with(act(t, { x: 930, foot: 604, top: 110, snap: 4.5, keys: [[0, 0, -0.06, 0], [10.05, 0.1, 0.17, 0.03], [10.2, -0.05, -0.02, -0.02]] }), () => B.halo(P, () => B.full(P, { x: 930, y: 604, h: 450, pose: { ...B.POSES[d < 10.2 ? "land" : "power"], head: [d < 10.2 ? 22 : 6, 8, d < 10.2 ? 0.02 : -0.05, 0.04] }, expr: d < 10.2 ? "shout" : "power", t: d, wind: 0.6, tails: TRAIL, scarfGlow: 1.4 }), { w: 7, col: WARM }));
        burst(P, t - 10.06, 930, 610, 26, 430, "#e8ff90", 33);
      }
    }, cam);
    F.cels((P) => motes(P, t * 5, 24, 0.9, 120));
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: (t > 9.42 && t < 9.75 ? 0.025 : 0) + 0.05 * (t > 10.05 ? Math.exp(-(t - 10.05) * 12) : 0), zoomAt: [0.7, 0.65] };
  }],
  // round and round: the courier runs the chain about the smoke, turn across turn, and on the last ring it bites
  [10.3, (F, t) => {
    // after the snap the crushed drawing is held, long enough to be read
    const T = Math.min(t, 11.72), u = ramp(10.3, 11.85, T), to = wound(T), cam = { x: 640 + 24 * Math.sin(u * 3.1), y: mix(382, 358, outCubic(u)), zoom: mix(1.05, 1.0, outCubic(u)) + (t > 11.7 ? 0.05 : 0), roll: mix(-0.06, 0.03, smooth(0, 1, u)) };
    const crush = inCubic(ramp(11.4, 11.7, T)), bite = smooth(10.75, 11.3, T), thrash = Math.sin(twos(T) * 19) * (1 - crush);
    night(F, t, { ...cam, zoom: 1.04 }, [600, 280], 0.55);
    smoke(F, T, cam, 650, 340, 360 - 90 * u, 380 - 60 * u, 0.82 - 0.2 * u, 0.9);
    F.cels((P) => {
      W.grove(P, { t: T, lit: 0.12, n: 70 });
      lamps(P, t, to);
      floor(P, 690, { seed: 24, t });
      wisps(P, HERON.x, HERON.y, HERON.h, { t: twos(T), a: 1 - 0.55 * u });
      const heave = { x: HERON.x, foot: HERON.y, top: HERON.y - HERON.h, snap: 4, wind: 0.4, keys: [[0, 0, 0, 0], [10.55, 0.07, 0.02, 0.02], [10.82, -0.09, 0.04, -0.03], [11.1, 0.1, 0.03, 0.03], [11.4, -0.06, 0.09, -0.02], [11.7, 0, 0.13, 0]] }, bend = act(T, heave);
      let links;
      P.with(bend, () => { links = binding(P, T, { to, bite: bite + 1.5 * crush, squeeze: 1.06 - 0.06 * bite - 0.25 * crush, snap: outBack(ramp(11.58, 11.7, T)), beak: 0.6 + 0.4 * Math.abs(thrash) + 0.4 * crush, wing: mix(0.95, 0.3, bite) + 0.22 * thrash, tags: false, x: HERON.x + 18 * thrash * bite }); });
      // the courier at the running end, never cut by the frame
      const tied = (i) => { const q = links[Math.max(0, i)], [x, y] = bend(q.x, q.y); return { x, y }; };
      const L = tied(to - 1), back = tied(to - 14);
      // the courier flashes from one side of the bird to the other, never in front of it
      const side = Math.floor((T - 10.3) * 3.2) % 2 ? -1 : 1, x = HERON.x + side * 430, y = clampTo(L.y + 120, 500, 620);
      if (t < 11.7) bolt(P, [back.x, back.y], [L.x, L.y], 0.6, Math.floor(t * 24));
      shade(P, x, y - 150, 190, 210, 0.75);
      // each place he comes to: he lands low, then throws his weight back on the chain
      const t0 = 10.3 + Math.floor((T - 10.3) * 3.2 + 1e-6) / 3.2, pull = T - t0 > 0.13;
      P.with(act(t, { x, foot: y, top: y - 300, snap: 5, keys: [[0, 0, 0, 0], [t0 - 0.08, -side * 0.1, 0.11, 0], [t0 + 0.13, side * 0.17, 0.02, side * 0.04]] }), () => B.halo(P, () => B.full(P, { x, y, h: 300, t: twos(T), pose: pull ? "shout" : "crouch", expr: pull ? "shout" : "power", rot: pull ? side * 0.14 : 0, flip: side > 0 }), { w: 6, col: WARM }));
      if (t < 11.7) bolt(P, [x, y - 150], [L.x, L.y], 0.5, Math.floor(t * 24) + 9);
      else burst(P, t - 11.7, L.x, L.y, 24, 300, "#e8ff90", 17);
      motes(P, t, 26, 0.9, 140);
    }, cam);
    smoke(F, T * 1.2, cam, 650, 732, 480, 120, 0.7, 0.8);
    if (t >= 10.55) F.cels((P) => tally(P, 165, 150, to, 76, { t: twos(t) }));
    return { ...NIGHT_LOOK, bars: 0.09, flash: within(t, 11.7, 1) ? 0.45 : 0, flashC: [0.9, 1, 0.7], zoomBlur: 0.08 * Math.exp(-(t - 10.3) * 9) };
  }],
  // close on the neck, the lens tipped: three rings whip shut round it, one above the other, and it shrieks
  [11.85, (F, t) => {
    const u = ramp(11.85, 13.0, t), cam = { x: 640, y: mix(360, 366, u), zoom: mix(1.0, 1.06, outCubic(u)), roll: 0.05 - 0.03 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.2, roll: 0 }, [560, 300], 1.1);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.2, b: [500, 320, 0.75, 0], blend: "over" });
    const jerk = Math.exp(-((t - 11.95) % 0.34) * 14), rings = neckRings(t), d = twos(t);
    const writhe = act(t, { x: NECK.x, foot: NECK.y, top: 100, snap: 4, wind: 0.3, keys: [[0, 0, 0, 0], [11.95, 0.03, 0, 0], [12.18, -0.055, 0.02, 0], [12.42, 0.045, 0.02, 0], [12.64, -0.05, 0.05, 0], [12.86, 0.02, 0.02, 0]] });
    F.cels((P) => {
      const heron = { x: NECK.x + 10 * jerk, y: NECK.y + 6 * jerk, h: NECK.h };
      cedars(P, { seed: 61, t });
      const x = 1080 - 16 * u, y = 478 - 8 * jerk, first = rings[0], top = rings[2];
      P.with(writhe, () => {
      W.heronAir(P, { ...heron, a: 0.75 });
      for (const r of rings) neckRing(P, "back", r, r.shut);
      W.heron(P, { ...heron, t: d, wing: 0.75 + 0.25 * Math.sin(t * 13), beak: 0.8 + 0.2 * Math.sin(t * 19), eye: 1.4, smoke: 0.5, strain: 1.6, mist: 0, bind: rings.map((r) => [r.u, 0.48 * r.shut]) });
      // the run comes up from the body out of the frame, and leaves the last ring for the courier's flipper
      W.chain(P, [[first.x + 250, 800, 1], [first.x + first.rx * 1.5, first.y + 96, 1], [first.x + first.rx * 0.5, first.y + first.ry, 1]], { n: 9, size: 48, hot: 0, t });
      for (const r of rings) neckRing(P, "front", r, r.shut);
      });
      // he reaches in, then yanks back as each ring shuts
      const yank = [12.18, 12.4, 12.62].some((v) => d >= v - 0.02 && d < v + 0.13), pose = yank || d > 12.75 ? "shout" : "power";
      const o = { x, y, h: 310, pose, anchor: "feet", rot: yank ? 0.2 : -0.04 };
      // no late parts: a lag here shears the staff's lantern off its hook
      const haul = act(t, { x, foot: y, top: y - 310, snap: 5, lag: 0, wind: 0, keys: [[0, 0, 0, 0], [11.95, -0.11, 0.09, -0.02], [12.16, 0.17, 0.01, 0.04], [12.3, -0.09, 0.09, -0.02], [12.39, 0.18, 0.01, 0.04], [12.52, -0.08, 0.09, -0.02], [12.61, 0.2, 0.03, 0.04], [12.85, 0.1, 0.07, 0]] });
      const hand = haul(...B.placing(o)(...B.anchorOf(pose, "free")));
      if (top.shut >= 1) { const a0 = writhe(top.x + top.rx, top.y); W.chain(P, [[a0[0], a0[1], 1], [mix(a0[0], x, 0.55), mix(a0[1], y - 130, 0.5) + (yank ? 0 : 80), 1], [hand[0], hand[1], 1]], { n: 14, size: 34, hot: 0, t }); }
      hung(P, x, y + 74, 1.1, { lit: 1, t, seed: 3 });
      shade(P, x, y - 130, 150, 170, 0.75);
      P.with(haul, () => B.halo(P, () => B.full(P, { ...o, t: d, expr: yank ? "shout" : "power" }), { w: 6, col: WARM }));
      motes(P, t * 3, 20, 0.8, 150);
    }, cam);
    F.cels((P) => tally(P, 175, 540, 207, 72, { t: d }));
    return { ...NIGHT_LOOK, bars: 0.12, zoomBlur: 0.07 * Math.exp(-(t - 11.85) * 10) };
  }],
  // the held breath: one link short, the last one swings shut, the pin is raised and driven, the bird recoils; then all of it bound
  [13.0, (F, t) => {
    const hit = 14.17, a = t - hit, shut = inCubic(ramp(13.55, 13.8, t)), still = t < 13.55, INSERT = 14.3;
    // the impact drawing: the last link, the one it hangs on, and the pin through it, the pin kept apart by a white line
    if (within(t, hit + FR, 2)) return twoTone(F, t, [720, 390], (P) => {
      const black = { col: "#000000", edge: "#000000", w: 5 };
      B.silhouette(P, () => { link(P, 330, 500, -0.42, 430, {}); link(P, 700, 392, -0.14, 620, {}); }, black);
      B.silhouette(P, () => W.pin(P, 720, 420, { k: 1, s: 2.45, t }), { col: "#000000", edge: "#ffffff", w: 22 });
    });
    if (t >= WIDE) return bound(F, t);
    const strike = t >= 13.62 && a < 0, after = a >= 0, insert = t >= INSERT;
    const cam = insert ? { x: 770, y: 350, zoom: mix(1.26, 1.4, outCubic(ramp(INSERT, WIDE, t))), roll: -0.05 }
      : strike ? { x: 735, y: 225, zoom: mix(0.82, 0.9, ramp(13.62, hit, t)), roll: -0.06 }
      : after ? { x: 730, y: 290, zoom: mix(0.94, 0.84, outCubic(a * 2.2)), roll: -0.06 }
        : { x: 640 + 6 * ramp(13, hit, t), y: 360, zoom: mix(1.0, 1.07, ramp(13, hit, t)), roll: -0.06 };
    // the neck heaves against the loop, a new drawing every other frame
    const pull = a > 0 ? 0 : Math.sin(twos(t) * 13 + 1) * (0.75 + 0.25 * Math.sin(twos(t) * 7));
    night(F, t, { ...cam, zoom: 1.3 }, [330, 190], still ? 0.5 : 0.6);
    smoke(F, t, cam, 330, 180, 520, 400, 0.62, 0.9);
    let open;
    F.cels((P) => {
      cedars(P, { seed: 83, t });
      // the blow goes through the run as a wave
      const ripple = after ? 44 * Math.exp(-a * 5) : 0;
      const wave = (x, y) => [x, y + ripple * Math.sin(x * 0.016 - a * 32)];
      P.with(wave, () => loop(P, "back", t, shut, a, still ? 2 : 0, pull));
      const at = [830 + 190 * pull, 2075 - 190 * Math.max(0, pull)];
      P.with(act(t, { x: 900, foot: 2075, top: 75, snap: 4, wind: 0.2, keys: [[0, 0, 0, 0], [13.85, -0.02, 0, 0], [14.19, 0.085, 0.04, 0], [14.5, 0.04, 0.06, 0]] }),
        () => W.heron(P, { x: at[0], y: at[1], h: 2000, t: twos(t), wing: after ? 0.4 + 0.5 * Math.exp(-a * 3) : 0.4 + 0.16 * pull, mist: 0.6, beak: after ? 0.95 * Math.exp(-a * 1.2) : 0.18 + 0.18 * Math.max(0, pull), eye: after ? 0.35 : within(t, 13.3, 2) ? 0.1 : 1.5 + 0.4 * pull, smoke: 0.35 + (after ? 0.6 : 0), strain: after ? 2.4 : 2.4 }));
      P.with(wave, () => { open = loop(P, "front", t, shut, a, still ? 2 : 0, pull); });
      const [ox, oy] = wave(open.x, open.y);
      if (after) {
        W.pin(P, ox, oy + 12, { k: 1, s: 1.9, t });
        // through the link: its lower bar comes back over the shaft, and the point shows beneath it
        const c = Math.cos(open.ang), sn = Math.sin(open.ang), L = open.L, flip = c < 0 ? -1 : 1, at2 = (u, v) => [ox + c * u - flip * sn * v, oy + sn * u + flip * c * v, 1];
        link(P, ox, oy, open.ang, L, { ...open.o, clip: [at2(-L, 0), at2(L, 0), at2(L, L), at2(-L, L)] });
      }
      // only the courier's flipper and the pin come in, from straight above, the point on the open link
      if (t >= 13.62 && !insert) {
        const off = a >= 0 ? 0 : t < 13.93 ? kf(t, [[13.62, -600], [13.78, -110], [13.93, -165]])[0] : -165 * (1 - inCubic(ramp(13.93, hit, t)));
        const hx = ox, hy = oy + 12 - 132 * 1.9 + off, k = 1.05;
        if (t >= 13.93 && a < 0) for (const v of [-105, -62, 70, 112]) P.line([[hx + v, hy - 230 + Math.abs(v)], [hx + v * 0.9, hy - 10 + Math.abs(v) * 0.4]], [0, 13], W.GLOW, { wob: 1 });
        // the paw closes round the shaft under the pin's head, the arm coming down to it on a slant
        const paw = (draw) => P.with((x, y) => [hx + x * k, hy + y * k, k], () => scaled(P, k, draw));
        B.halo(P, () => {
          paw(() => B.flipper(P, [215, -300], [16, 62], { bend: 44, thumb: -1, rim: WARM }));
          pinHeld(P, hx, hy, Math.PI / 2, 1.9, t);
          paw(() => B.grip(P, [0, 62], [0, 400]));
        }, { w: 6, col: WARM });
      }
      if (after) burst(P, a, ox, oy, 40, 760, "#e8ff90", 61);
      if (after && !insert) for (let i = 0; i < 2; i++) { const r = 900 * outCubic((a - 0.07 * i) * 2); if (a > 0.07 * i) P.line(Array.from({ length: 25 }, (_, j) => [ox + r * Math.cos(j * 0.2618), oy + r * 0.45 * Math.sin(j * 0.2618)]), [12 * (1 - ramp(0, 0.5, a)), 12 * (1 - ramp(0, 0.5, a))], W.HOT, { a1: 1 - ramp(0.05, 0.5, a) }); }
      motes(P, t, 22, 0.8, 170);
    }, cam);
    // one short, held; then the stamp, up and to the right of the pin
    if (a < 0) F.cels((P) => tally(P, 1062, 188, 207, 90, { t: twos(t) }));
    else if (insert) F.cels((P) => { const k = 1 + 0.8 * (1 - outCubic((t - INSERT) * 9)); tally(P, 1040, 212, 208, 122 * k, { t, stamp: true }); });
    return { bloom: a > 0 ? 0.7 : 0.45, knee: 0.92, vig: 0.5, bars: 0.13, flash: within(t, hit, 1) ? 1 : 0, flashC: [0.92, 1, 0.75], zoomBlur: a > 0 ? 0.08 * Math.exp(-a * 9) : strike && t > 14.07 ? 0.03 : 0, zoomAt: [0.55, 0.55] };
  }],
  // the rings draw tight and crush it, it is drawn out into one ribbon through a lantern's mouth, and it beats once inside
  [14.55, (F, t) => {
    const crush = inCubic(ramp(14.55, 14.9, t)), suck = ramp(14.9, 15.25, t), a = t - 15.25, d = twos(t, 24), cam = { x: 640, y: mix(372, 350, smooth(14.55, 15.9, t)), zoom: mix(1.09, 1.0, outCubic(ramp(14.55, 15.9, t))) };
    const cx = 830, cy = 452, s = 2, mouth = [cx, cy - 61 * s], h = 520, hx = 713, hy = 624, mid = [hx + 47, hy - 291];
    night(F, t, { ...cam, zoom: 1 }, [mid[0], mix(mid[1], cy, suck)], 0.95);
    if (a < 0) smoke(F, t * 1.6, cam, mid[0], mid[1] + 40, mix(300, 120, suck), mix(300, 110, suck), 0.6 * (1 - suck), 0.9);
    // three drawings of the courier: it leans its weight back on the chain, snaps it shut, and settles with a breath
    const pose = t < 14.78 ? { x: 290, y: 615, h: 410, pose: "land", expr: "power", rot: -0.13 } : a < 0 ? { x: 340, y: 615, h: 440, pose: "shout", expr: "shout", rot: 0.08 } : { x: 320, y: 615, h: 420 * (1 + 0.012 * Math.sin(twos(a) * 7) * Math.exp(-a * 2)), pose: "calm", expr: "calm", open: within(t, 15.5, 2) ? 0.05 : 0.8 };
    F.cels((P) => {
      W.grove(P, { t, lit: 1, n: 130 });
      lamps(P, t, 208, { a: 1 - 0.3 * suck });
      floor(P, 605, { seed: 44, t });
      const squeeze = mix(1, 0.72, crush), bite = 1 + 1.4 * crush, wing = mix(0.75, 0.02, crush), beak = 0.6 + 0.4 * crush;
      const hand = B.placing(pose)(...B.anchorOf(pose.pose, "free"));
      if (t < 14.75) {
        binding(P, t, { to: 208, squeeze, bite, wing, hot: 0, x: hx, y: hy, h, beak, tags: false, link: 0.04 });
        ofuda(P, 762, 244, 208, 46, { ang: -0.4 + 0.2 * Math.sin(t * 9), t });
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
        const from = W.coil(hx, hy, h, { squeeze }), m = smooth(14.75, 15.2, t), R = mix(250, 140, outCubic(ramp(15.0, 15.27, t)));
        const path = from.map(([px, py, pz], i) => {
          const v = i / (from.length - 1), th = Math.PI + v * 12.566, Y = cy - 30 + 112 * smooth(0.35, 0.65, v) + R * 0.27 * Math.sin(th);
          return [mix(px, cx + R * Math.cos(th), m), mix(py, Y, m), m < 0.5 ? pz : Math.sin(th) || 0.01];
        });
        const long = path.reduce((l, q, i) => (i ? l + Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) : 0), 0), o = { n: Math.round(mix(208, long / 24, m)), size: mix(20.8, 26, m), hot: 0, t, glowK: 0.45, dim: "#6c9c14" };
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
        // the tally goes in with the chain that carried it
        const gone = inCubic(ramp(14.75, 15.22, t));
        if (gone < 1) ofuda(P, mix(762, mouth[0], gone), mix(244, mouth[1], gone), 208, 46 * (1 - 0.8 * gone), { ang: -0.4 + 2.2 * gone, t });
        // the end he holds, run in once the bands have closed
        const end = path[path.length - 1], run = ramp(15.3, 15.6, t), from_ = [mix(hand[0], end[0], run), mix(hand[1], end[1], run)];
        if (run < 1) W.chain(P, [[from_[0], from_[1], 1], [mix(from_[0], end[0], 0.5), mix(from_[1], end[1], 0.5) + 80 * (1 - run), 1], [end[0], end[1], 1]], { n: Math.max(2, Math.round(Math.hypot(end[0] - from_[0], end[1] - from_[1]) / 26)), size: 26, hot: 0, t });
        if (a >= 0) W.pin(P, cx, cy + 122, { k: 1, s: 0.55, t });
      }
      shade(P, pose.x, 470, 220, 260, 0.6);
      P.with(act(t, { x: pose.x, foot: pose.y, top: pose.y - 440, snap: 4, keys: [[0, 0, 0.02, 0], [14.6, 0.06, 0.08, 0], [14.8, -0.15, -0.02, -0.03], [15.2, 0.07, 0.09, 0.02], [15.45, 0, 0.01, 0]] }), () => B.halo(P, () => B.full(P, { ...pose, t: twos(t), scarfGlow: 1.1 }), { w: 6, col: WARM }));
      motes(P, d, 36, 1, 200);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // daylight. The courier stands where the pup was, folds down into its shape, and the pup is there
  [15.9, (F, t) => {
    const a = t - 15.9, settle = smooth(0, 1.2, a), cam = { x: 640, y: mix(430, 360, settle), zoom: mix(1.34, 1, settle) };
    const ball = smooth(0.6, 0.86, a), SWAP = 0.86;
    F.sky("WICK_BARE", { t, tex: F.plate(t), aa: 0, b: [645, 592, 104, 84], k: a < SWAP ? 1 : 0, ...cam });
    if (a < SWAP) F.cels((P) => {
      P.fill(Array.from({ length: 16 }, (_, i) => [PUP[0] + 96 * Math.cos(i * 0.3927), 646 + 15 * Math.sin(i * 0.3927)]), { col: "#2c6a78", a1: 0.4 * (1 - ball), soft: 14 });
      const stand = (pose, h) => P.with(act(t, { x: PUP[0], foot: 652, top: 322, snap: 5, keys: [[0, 0, 0, 0], [15.98, -0.05, 0.02, 0], [16.14, 0.09, 0.05, 0.02], [16.32, -0.03, 0.12, 0], [16.48, 0, -0.05, 0]] }), () => B.full(P, { x: PUP[0], y: 652, h, t: twos(t), pose, expr: "calm", open: 1 - 0.9 * smooth(0.2, 0.4, a), grin: 0.4, flame: 0 }));
      if (a < 0.47) stand("calm", 330);
      // he folds down, and the smoke takes him
      else if (a < 0.74) stand("crouch", a < 0.62 ? 310 : 270);
    }, cam);
    if (a > 0.4 && a < 1.4) F.cels((P) => {
      const k = a - 0.72;
      if (k < 0) swirl(P, PUP[0], 500, 250, 60, { t, turn: 9, k: 0.8, rise: 100, side: "back" });
      puff(P, a - SWAP + 4 / 24, 645, 578, 140);
      // the slips burst out of the smoke, round him and never across him
      if (k >= 0) for (let i = 0; i < 14; i++) { const an = (i / 14) * 6.283, v = outCubic(k * 1.9), s = 1 - ramp(0.2, 0.55, k); if (s > 0) W.talisman(P, PUP[0] + Math.cos(an) * (230 + 260 * v), 500 + Math.sin(an) * (200 + 90 * v) + 260 * k * k, { ang: an + k * 6, len: 56 * s, w: 19 * s, t, seed: i }); }
    }, cam);
    return { flash: within(t, 15.9, 2) ? 0.9 : within(t, 16.6, 1) ? 0.8 : 0, flashC: [0.9, 1, 0.75], bloom: 0.5 * (1 - smooth(0.9, 1.25, a)), knee: 1.05, vig: 0, grain: 0.025 * (1 - smooth(0.6, 1.2, a)), fringe: 0, sat: 1 };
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
