// pyrefly #4180: Wick, the lantern courier, against a heron of smoke that nothing can hold. Every lantern it lights is a place it
// can already be; the lanterns become one chain of 208 links, wound round the smoke, and the last one is pinned.
import * as W from "../cast/wick.js";
import * as B from "../cast/wick-body.js";
import { BARE, SMOKE, cedar, floor, link, pupShape, rope, swirl, tally, wisps } from "../cast/wick-set.js";
import { camera } from "../film.js";
import { burst, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { ring, scaled } from "../cast/wick-kit.js";

export const dur = 18;
export const fps = 24;
const PUP = [640, 598]; // the pup in the plates, its middle
const HITS = [[2.33, 26, 0.18], [5.05, 20, 0.3], [6.5, 8], [9.2, 12], [10.3, 14], [11.85, 16], [14.17, 40, 0.3], [15.25, 14]];
const FR = 1 / 24;
const within = (t, t0, frames) => t >= t0 - 1e-6 && t < t0 + frames * FR - 1e-6;

const night = (F, t, cam, light = [640, 300], k = 1) => F.sky("WICK_NIGHT", { t, b: [...light, 0, 0], k, ...cam });
const smoke = (F, t, cam, x, y, rx, ry, k = 1, a = 1) => F.sky("WICK_SMOKE", { t, a: "#9be022", aa: a, b: [x, y, rx, ry], k, ...cam, blend: "over" });
// the night shots' photography: a narrow bloom that only the flames reach, so that black stays black
const NIGHT_LOOK = { bloom: 0.45, knee: 0.92, vig: 0.5 };
// where a point of the drawing lands on the screen under a camera
const onScreen = (cam, x, y) => { const m = camera(cam); return [m[0] * x + m[3] * y + m[6], m[1] * x + m[4] * y + m[7]]; };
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
const STEPS = [7.25, 7.62, 7.95, 8.22, 8.45, 8.64, 8.8, 8.94];
const WEB = STOPS.flatMap(([x, y], i) => { const [nx, ny] = STOPS[(i + 1) % STOPS.length]; return i === STOPS.length - 1 ? [[x, y, 1]] : Array.from({ length: 12 }, (_, k) => { const u = k / 12; return [mix(x, nx, u), mix(y, ny, u) + 110 * u * (1 - u), 1]; }); });
// where step i puts Wick: the soles (or the flipper) on the lantern's cap
const stopAt = (i) => { const [lx, ly, ls, pose, h, anchor, flip, rot] = STOPS[i]; return { x: lx, y: ly + (anchor === "free" ? 62 : -64) * ls, h, pose: pose === "look" ? "calm" : pose, anchor, flip, rot }; };
const middle = (i) => { const o = stopAt(i); return [o.x, o.y + (o.anchor === "free" ? 0.55 : -0.5) * o.h]; };
function leap(P, i, t) {
  const o = stopAt(i), look = STOPS[i][3] === "look";
  B.halo(P, () => {
    if (!look) return B.full(P, { ...o, t, expr: i % 2 ? "shout" : "power" });
    const k = o.h / B.TALL;
    P.with(B.placing(o), () => scaled(P, k, () => B.back(P, { t, look: true })));
  }, { w: 6 });
}
// one drawing of him between two places: drawn out along the way, the head still round at the front of it
function smear(P, i, t) {
  const a = middle(i - 1), b = middle(i), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = stopAt(i).h;
  const at = (u, v) => [a[0] + dx * u + nx * v * h, a[1] + dy * u + ny * v * h];
  const streak = (v, w, col, u0 = 0) => P.line([at(u0, v * 0.3), at(mix(u0, 1, 0.5), v * 1.1), at(1, v)], [0, w * h, w * h * 0.8], col, { wob: 2 });
  streak(0, 0.46, "#eaff9a", 0.08); streak(0, 0.42, "#06100c", 0.1);
  streak(-0.13, 0.07, "#d8dcc8", 0.3); streak(0.12, 0.09, "#d8dcc8", 0.42);
  streak(-0.06, 0.05, W.GLOW, 0); streak(0.19, 0.035, "#c9f028", 0.05); streak(-0.2, 0.025, W.HOT, 0.2);
  P.with((x, y) => { const u = (x - 640) / 150, v = (y - 235) / 150, k = h / 620, along = (u * dx + v * dy) / l; return [b[0] + (x - 640) * k + (dx / l) * along * 50 * k, b[1] + (y - 235) * k + (dy / l) * along * 50 * k, k]; }, () => scaled(P, h / 620, () => W.head(P, { t, expr: "power" })));
}

// ---- the winding ---------------------------------------------------------------------------------------------------------------
const HERON = { x: 650, y: 700, h: 610 };
const wound = (t) => Math.min(207, Math.floor(207 * (0.06 * ramp(10.3, 10.7, t) + 0.94 * smooth(10.45, 11.7, t))));
function binding(P, t, { to, squeeze = 1, bite = 1, hot = 9, beak = 0, wing = 1, tags = true, x = HERON.x, y = HERON.y, h = HERON.h } = {}) {
  const shape = { squeeze, raise: wing }, path = W.coil(x, y, h, shape), o = { to, hot, t, size: h * 0.05, dim: "#6c9c14", glowK: 0.45 };
  W.heronAir(P, { x, y, h });
  W.chain(P, path, { ...o, side: "back" });
  P.with(W.pinch(x, y, h, bite, shape), () => W.heron(P, { x, y, h, t: twos(t), wing, beak, eye: 1.3, smoke: 0.7, strain: 1 + bite, mist: 0 }));
  const links = W.chain(P, path, { ...o, side: "front" });
  // a paper hangs at every twenty-sixth link: eight tallies to the run
  if (tags) for (let i = 25; i < to; i += 26) if (links[i].z >= 0) W.talisman(P, links[i].x, links[i].y, { ang: 0.1, len: h * 0.1, w: h * 0.033, t, seed: i });
  return links;
}
// close on the neck: three rings, each centred on the drawn spine at this share of the neck's length and square to it
const NECK = { x: 780, y: 1215, h: 1150 }, RINGS_AT = [0.25, 0.5, 0.76];
// one closed ring of big links; shut 0..1 runs it round and draws it tight
function neckRing(P, side, ring, shut) {
  if (shut <= 0) return;
  const { x, y, rx, ry, tilt } = ring, wide = 1 + 0.7 * (1 - outBack(shut)), c = Math.cos(tilt), s = Math.sin(tilt), n = 12;
  const links = Array.from({ length: n }, (_, i) => {
    const th = -1.2 + (i / n) * 6.2832, u = rx * wide * Math.cos(th), v = ry * wide * Math.sin(th), du = -rx * Math.sin(th), dv = ry * Math.cos(th), near = Math.sin(th) >= -0.05;
    return { x: x + u * c - v * s, y: y + u * s + v * c, ang: Math.atan2(du * s + dv * c, du * c - dv * s), near, L: rx * 0.7 * (near ? 1 : 0.84), o: { col: near ? (shut < 1 ? "#d8ff50" : "#8fca16") : "#4c7410" } };
  });
  const to = Math.max(1, Math.ceil(n * Math.min(1, shut * 1.5)));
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
    const p = W.neckAt(u, { t: twos(t), strain: 1.6 }), shut = ramp(11.88 + 0.22 * r, 12.18 + 0.22 * r, t), rx = p.half * k * 2.1 + 14;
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
function loop(P, side, t, shut, hit, tremble) {
  const links = Array.from({ length: LOOP.n }, (_, i) => {
    const p = loopAt(i), j = tremble * Math.sin(t * 40 + i);
    return { ...p, y: p.y + j, L: LOOP.size * (p.near ? 1 : 0.82), o: { col: p.near ? "#8fca16" : "#4c7410" } };
  });
  const k = LOOP.open, L = links[k], prev = links[k - 1];
  if (hit <= 0) {
    // it hangs on the link before it and swings round that hinge into the next
    const hx = mix(prev.x, L.x, 0.5), hy = mix(prev.y, L.y, 0.5), th = (1 - shut) * (0.5 + 0.2 * Math.sin(twos(t) * 17)), c = Math.cos(th), s = Math.sin(th);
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
    const u = ramp(1.2, 2.33, t), out = t >= 2.33, cam = { x: 640, y: mix(420, 360, outCubic(u)), zoom: mix(1.3, 1.0, outCubic(ramp(1.2, 2.3, t))), roll: -0.04 * (1 - u) };
    if (within(t, 2.33 + FR, 2)) return twoTone(F, t, [640, 330], (P) => B.silhouette(P, () => B.full(P, { x: 640, y: 700, h: 640, pose: "shout", expr: "shout", t }), { col: "#000000", edge: "#000000", w: 6 }));
    night(F, t, cam, [640, 420], mix(0.45, 0.9, u));
    F.cels((P) => {
      W.grove(P, { t, lit: 0.6 * smooth(2.3, 2.7, t), n: 110 });
      cedar(P, 90, 170, { s: 1, seed: 3 }); cedar(P, 1210, 200, { s: -1, seed: 8 });
      rope(P, [130, 70], [1170, 40], { sag: 70, n: 9, t });
      floor(P, 634, { seed: 4, t });
      swirl(P, 640, 420, 330, 90, { t, turn: out ? 1.6 : 2 + 5 * u, side: "back", rise: 320 });
      if (!out) {
        W.glow(P, 640, 450, 300, 0.3);
        const shape = (pose, h, y) => B.silhouette(P, () => B.full(P, { x: 640, y, h, pose, expr: "power", t, flame: 0 }), { w: 9 });
        if (t < 1.76) pupShape(P, 640, 540, 1.7 + 0.5 * smooth(1.2, 1.7, t), { eyes: smooth(1.36, 1.5, t), stretch: 1 + 0.07 * Math.sin(t * 22), t });
        else if (t < 1.89) pupShape(P, 640, 490, 2.4, { eyes: 1, rear: 0.5 + 0.5 * ramp(1.76, 1.89, t), t });
        else if (t < 2.04) shape("crouch", 540, 642);
        else if (t < 2.17) shape("land", 560, 642);
        else shape("power", mix(560, 580, ramp(2.17, 2.33, t)), 642);
        for (let i = 0; i < 6; i++) { const v = (i / 6 + t * 0.9) % 1, Y = 640 - 500 * v, rx = 250 - 60 * v; P.line(Array.from({ length: 9 }, (_, j) => { const th = -0.3 + j * 0.37 + i; return [640 + rx * Math.cos(th), Y + rx * 0.28 * Math.sin(th) - 30 * j / 8]; }), [0, 10, 6, 0], W.GLOW, { wob: 0 }); }
      }
      else B.halo(P, () => B.full(P, { x: 640, y: 644, h: 575, t: twos(t), pose: "power", scarfGlow: 1.2 }), { w: 6 });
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
    F.cels((P) => W.head(P, { t: d, expr: t < 3.3 ? "calm" : "power", open: Math.max(0.02, open), glow: 0.5 + 1.25 * on + 0.5 * Math.exp(-Math.max(0, t - 3.4) * 5) * on, wind: 0.6 + 1.2 * on, dy: 1.5 * Math.sin(t * 2), grin: 0.4 * smooth(3.7, 4.0, d) }), cam);
    F.cels((P) => motes(P, t, 26, 0.8, 7));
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
      cedar(P, 1250, 180, { s: -1, seed: 12, lean: -60 });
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
    const d = twos(t, 24), cam = { x: 640, y: 360, zoom: mix(1.12, 1.0, outCubic(ramp(7.2, 9.2, t))), roll: mix(0.05, -0.03, ramp(7.2, 9.2, t)) };
    let i = -1;
    while (i + 1 < STEPS.length && STEPS[i + 1] <= d + 1e-6) i++;
    night(F, t, { ...cam, zoom: 1 }, [700, 250], 0.95);
    smoke(F, t, cam, 700, 300, 300, 330, 0.62, 0.85);
    F.cels((P) => {
      W.grove(P, { t, lit: 0.25, n: 100 });
      wisps(P, 700, 640, 500, { t: twos(t) });
      W.heron(P, { x: 700, y: 640, h: 500, t: twos(t), wing: 0.75 + 0.2 * Math.sin(t * 7), beak: 0.3, eye: 1.6, smoke: 0.8, flip: i % 4 > 1 });
      shade(P, 640, 440, 640, 300, 0.22);
      cedar(P, 40, 120, { s: 1, seed: 5 }); cedar(P, 1250, 130, { s: -1, seed: 6 });
      floor(P, 692, { seed: 14, t });
      const to = Math.floor(208 * smooth(8.6, 9.18, t));
      if (to > 0) W.chain(P, WEB, { to, size: 13, hot: 14, t, glowK: 0.5 });
      STOPS.forEach(([x, y, s], k) => hung(P, x, y, s, { lit: k <= i ? 1 : 0, t, seed: k, swing: k <= i ? 0.12 * Math.exp(-(t - STEPS[k]) * 3) * Math.sin((t - STEPS[k]) * 16) : 0 }));
      // what is left of it where it has just been
      const last = i > 0 ? i - 1 : -1;
      if (last >= 0) { const a = 1 - ramp(0, 0.3, t - STEPS[i]); if (a > 0) B.silhouette(P, () => B.full(P, { ...stopAt(last), t, expr: "power", scarfGlow: 0 }), { col: "#8fd020", w: 0, a: 0.4 * a }); }
      if (i >= 0) {
        const age = t - STEPS[i];
        if (i > 0) bolt(P, middle(i - 1), middle(i), 1 - ramp(0.02, 0.2, age), i * 31);
        if (i > 0 && age < FR - 1e-6) smear(P, i, twos(t));
        else { leap(P, i, twos(t)); burst(P, age, STOPS[i][0], stopAt(i).y, 14, 240, "#e8ff90", i * 7); }
      }
      motes(P, t, 26, 0.9, 80);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // mid-flight, the whole frame tipped: it dives past the lens with the chain streaming off its heels
  [9.2, (F, t) => {
    const u = ramp(9.2, 10.3, t), d = twos(t), cam = { x: mix(680, 620, outCubic(u)), y: mix(372, 350, u), zoom: mix(1.0, 1.1, u), roll: -0.12 + 0.04 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.25, roll: 0 }, [360, 230], 0.9);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.4, b: [300, 170, 0.4, 0], blend: "over" });
    F.cels((P) => {
      for (let i = 0; i < 12; i++) { const x = ((hash(i) * 1700 + t * (900 + 500 * hash(i + 5))) % 1800) - 250, y = 40 + 660 * hash(i + 9); P.line([[x - 180, y - 105], [x, y]], [0, 9], W.GLOW, { add: 1, soft: 8, a1: 0.4 }); W.lantern(P, { x, y, s: 0.17 + 0.2 * hash(i + 2), lit: 1, t, seed: i, swing: -1 }); }
    }, cam);
    F.cels((P) => {
      // four drawings of the dive: it turns, it comes nearer, the flippers and paws trade
      const k = Math.min(3, Math.floor(u * 4)), P0 = B.POSES.dive, sw = [0, 1, -0.4, 0.7][k];
      const pose = { ...P0, free: [P0.free[0], [P0.free[1][0] + 90 * sw, P0.free[1][1] + 40 * Math.abs(sw)], 60 - 70 * sw], near: [P0.near[0], [P0.near[1][0] - 50 * sw, P0.near[1][1] - 60 * sw], -40], feet: [[P0.feet[0][0] - 40 * sw, P0.feet[0][1] + 50 * sw], [P0.feet[1][0] + 40 * sw, P0.feet[1][1] - 50 * sw]] };
      const o = { x: 640 - 90 * u + 8 * hash(k), y: 400 - 40 * u + 5 * Math.sin(t * 9), h: [600, 660, 720, 790][k], pose, anchor: "mid", rot: [-1.14, -0.98, -0.86, -0.72][k] };
      const at = B.placing(o), heel = at(...B.anchorOf(pose));
      const path = Array.from({ length: 40 }, (_, i) => { const v = i / 39; return [mix(1560, heel[0], v), mix(600, heel[1], v) + 110 * Math.sin(v * 8 - t * 9) * Math.sin(v * 3.14), 1]; });
      W.glow(P, o.x, o.y, 340, 0.16);
      W.chain(P, path, { n: 26, size: 46, hot: 0, t });
      B.halo(P, () => B.full(P, { ...o, t: d, expr: "shout", wind: 2, scarfGlow: 1.1, flame: 1 + 0.2 * Math.sin(d * 25) }), { w: 7 });
    }, cam);
    F.cels((P) => motes(P, t * 5, 30, 0.9, 120));
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: 0.01 + 0.04 * Math.exp(-(t - 9.2) * 12), zoomAt: [0.35, 0.65] };
  }],
  // round and round: the courier runs the chain about the smoke, ring over ring
  [10.3, (F, t) => {
    const u = ramp(10.3, 11.85, t), to = wound(t), cam = { x: 640 + 24 * Math.sin(u * 3.1), y: mix(382, 358, outCubic(u)), zoom: mix(1.05, 1.0, outCubic(u)), roll: mix(-0.06, 0.03, smooth(0, 1, u)) };
    const thrash = Math.sin(t * 11) * (1 - 0.6 * u), bite = smooth(10.75, 11.65, t);
    night(F, t, { ...cam, zoom: 1.04 }, [600, 280], 1.15);
    smoke(F, t, cam, 650, 340, 360 - 90 * u, 380 - 60 * u, 0.82 - 0.2 * u, 0.9);
    let end;
    F.cels((P) => {
      W.grove(P, { t, lit: 0.9 * smooth(10.3, 11.5, t), n: 110 });
      cedar(P, 60, 130, { s: 1, seed: 21 }); cedar(P, 1225, 150, { s: -1, seed: 22 });
      rope(P, [100, 60], [360, 20], { sag: 40, n: 3, t, seed: 30 }); rope(P, [930, 30], [1190, 90], { sag: 40, n: 3, t, seed: 40 });
      floor(P, 690, { seed: 24, t });
      wisps(P, HERON.x, HERON.y, HERON.h, { t: twos(t), a: 1 - 0.55 * u });
      const links = binding(P, t, { to, bite, squeeze: 1.1 - 0.14 * bite, beak: 0.5 + 0.5 * thrash, wing: mix(0.95, 0.12, bite) + 0.08 * thrash, tags: false });
      // the courier at the running end, never cut by the frame
      const L = links[Math.max(0, to - 1)], back = links[Math.max(0, to - 14)];
      end = L;
      // the courier flashes from one side of the bird to the other, never in front of it
      const side = Math.floor((t - 10.3) * 3.2) % 2 ? -1 : 1, x = HERON.x + side * 430, y = clampTo(L.y + 120, 360, 620);
      bolt(P, [back.x, back.y], [L.x, L.y], 0.6, Math.floor(t * 24));
      shade(P, x, y - 130, 150, 170, 0.7);
      B.halo(P, () => B.full(P, { x, y, h: 250, t: twos(t), pose: ["power", "land", "hang", "crouch"][Math.floor((t - 10.3) * 3.2) % 4], expr: "power", flip: side > 0 }), { w: 6 });
      bolt(P, [x, y - 150], [L.x, L.y], 0.5, Math.floor(t * 24) + 9);
      motes(P, t, 26, 0.9, 140);
    }, cam);
    smoke(F, t * 1.2, cam, 650, 732, 480, 120, 0.7, 0.8);
    if (t >= 10.55) F.cels((P) => tally(P, 165, 505, to, 84, { t: twos(t) }));
    return { ...NIGHT_LOOK, bars: 0.09, zoomBlur: 0.08 * Math.exp(-(t - 10.3) * 9) };
  }],
  // close on the neck, the lens tipped: three rings whip shut round it, one above the other, and it shrieks
  [11.85, (F, t) => {
    const u = ramp(11.85, 13.0, t), cam = { x: 640, y: mix(360, 366, u), zoom: mix(1.0, 1.06, outCubic(u)), roll: 0.05 - 0.03 * u };
    night(F, t, { x: 640, y: 360, zoom: 1.2, roll: 0 }, [560, 300], 1.1);
    F.sky("SPEED", { t, a: "#b9ff2c", aa: 0.2, b: [500, 320, 0.75, 0], blend: "over" });
    const jerk = Math.exp(-((t - 11.95) % 0.34) * 14), rings = neckRings(t), d = twos(t);
    F.cels((P) => {
      const heron = { x: NECK.x + 10 * jerk, y: NECK.y + 6 * jerk, h: NECK.h };
      W.heronAir(P, heron);
      for (const r of rings) neckRing(P, "back", r, r.shut);
      W.heron(P, { ...heron, t: d, wing: 0.75 + 0.25 * Math.sin(t * 13), beak: 0.8 + 0.2 * Math.sin(t * 19), eye: 1.4, smoke: 0.5, strain: 1.6, mist: 0, bind: rings.map((r) => [r.u, 0.34 * r.shut]) });
      // the run comes up from the body out of the frame, and leaves the last ring for the courier's flipper
      const x = 1080 - 16 * u, y = 478 - 8 * jerk, o = { x, y, h: 290, pose: "land", anchor: "feet" }, hand = B.placing(o)(...B.anchorOf("land", "free"));
      const first = rings[0], top = rings[2];
      W.chain(P, [[first.x + 190, 760, 1], [first.x + first.rx * 0.9, first.y + 74, 1], [first.x + first.rx * 0.4, first.y + first.ry, 1]], { n: 7, size: 46, hot: 0, t });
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
    const cam = { x: 640 + 6 * ramp(13, hit, t), y: 360, zoom: mix(1.0, 1.07, ramp(13, hit, t)) + 0.05 * (a > 0 ? Math.exp(-a * 5) : 0), roll: -0.06 };
    const pull = a > 0 ? 0 : Math.sin(t * 19) * (0.6 + 0.4 * Math.sin(t * 7));
    night(F, t, { ...cam, zoom: 1.3 }, [330, 190], still ? 0.5 : 0.6);
    smoke(F, t, cam, 330, 180, 520, 400, 0.62, 0.9);
    let open;
    F.cels((P) => {
      loop(P, "back", t, shut, a, still ? 2 : 0);
      const at = [830 + 16 * pull, 2060 + 10 * Math.abs(pull)];
      W.heron(P, { x: at[0], y: at[1], h: 2000, t: twos(t), wing: 0.4 + 0.16 * pull, beak: a > 0 ? 0.1 : 0.18 + 0.18 * Math.max(0, pull), eye: a > 0 ? 0.3 : within(t, 13.3, 2) ? 0.1 : 1.5 + 0.4 * pull, smoke: 0.35, strain: a > 0 ? 0.3 : 2.4 });
      open = loop(P, "front", t, shut, a, still ? 2 : 0);
      W.pin(P, open.x, open.y + 12, { k: t < 13.93 ? 0 : fall, s: 1.9, t });
      if (a > 0) { burst(P, a, open.x, open.y, 40, 760, "#e8ff90", 61); for (let i = 0; i < 2; i++) { const r = 900 * outCubic((a - 0.07 * i) * 2); if (a > 0.07 * i) P.line(Array.from({ length: 25 }, (_, j) => [open.x + r * Math.cos(j * 0.2618), open.y + r * 0.45 * Math.sin(j * 0.2618)]), [12 * (1 - ramp(0, 0.5, a)), 12 * (1 - ramp(0, 0.5, a))], W.HOT, { a1: 1 - ramp(0.05, 0.5, a) }); } }
      motes(P, t, 22, 0.8, 170);
    }, cam);
    // one short, then the stamp
    if (a < 0) F.cels((P) => tally(P, 1062, 188, 207, 90, { t: twos(t) }));
    else if (a > 3 * FR - 1e-6) F.cels((P) => { const k = 1 + 0.8 * (1 - outCubic((a - 3 * FR) * 9)); tally(P, 1040, 212, 208, 122 * k, { t, stamp: true }); });
    return { bloom: a > 0 ? 0.8 : 0.45, knee: 0.92, vig: 0.5, bars: 0.13, flash: within(t, hit, 1) ? 1 : 0, flashC: [0.92, 1, 0.75], zoomBlur: a > 0 ? 0.08 * Math.exp(-a * 9) : 0, zoomAt: [0.6, 0.6] };
  }],
  // the rings draw tight, the heron folds into smoke, and the smoke goes into one lantern. The courier stands before it
  [14.55, (F, t) => {
    const pull = inCubic(ramp(14.75, 15.25, t)), gone = smooth(14.8, 15.2, t), a = t - 15.25, cam = { x: 640, y: mix(372, 345, smooth(14.55, 15.9, t)), zoom: mix(1.09, 1.0, outCubic(ramp(14.55, 15.9, t))) };
    const cx = 760, cy = 290;
    night(F, t, { ...cam, zoom: 1 }, [cx, cy], 0.95);
    smoke(F, t * 1.6, cam, cx, cy + 20, mix(300, 40, pull), mix(330, 46, pull), 0.8 * (1 - ramp(15.15, 15.3, t)), 0.9);
    F.cels((P) => {
      W.grove(P, { t, lit: 1, n: 130 });
      cedar(P, 40, 110, { s: 1, seed: 41 }); cedar(P, 1225, 170, { s: -1, seed: 42 });
      rope(P, [110, 50], [1180, 30], { sag: 80, n: 10, t, seed: 50 });
      floor(P, 640, { seed: 44, t });
      const k = mix(1, 0.14, pull), h = 540 * k;
      if (a < 0) { wisps(P, cx, cy + 270 * k, 540 * k, { t: twos(t), a: 1 - pull, k: 1 + pull }); if (t < 15.14) binding(P, t, { to: 208, squeeze: mix(0.96, 0.8, pull), bite: 1, a: 1 - gone, hot: 0, x: cx, y: cy + 0.55 * h, h, beak: 0.6, wing: 1 - pull });
        else { W.glow(P, cx, cy, 190, 0.8, W.HOT); swirl(P, cx, cy + 20, 90, 34, { t, turn: 14, k: 0.7 }); } }
      else {
        hung(P, cx, cy, 2.15 + 0.3 * Math.exp(-a * 8) * Math.cos(a * 30), { lit: 0.62, t, swing: 0.16 * Math.exp(-a * 2.5) * Math.sin(a * 11) });
        // the heron, small, behind the paper
        P.with((x, y) => [cx + x * 0.1, cy + 58 + y * 0.1], () => { for (const q of W.HERON_SILHOUETTE) P.fill(q, { col: "#0c1c06", a1: 0.92, wob: 0 }); });
        W.chain(P, Array.from({ length: 61 }, (_, i) => [cx + 150 * Math.cos(i * 0.10472), cy + 66 + 40 * Math.sin(i * 0.10472), Math.sin(i * 0.10472)]), { n: 28, size: 19, hot: 0, t });
        W.pin(P, cx, cy + 106, { k: 1, s: 0.5, t });
        burst(P, a, cx, cy, 34, 520, "#e8ff90", 91);
      }
      shade(P, 320, 470, 220, 260, 0.6);
      B.halo(P, () => B.full(P, { x: 320, y: 650, h: 420, t: twos(t), pose: "calm", expr: "calm", scarfGlow: 1.1, open: within(t, 15.5, 2) ? 0.05 : 0.74 }), { w: 5 });
      motes(P, t, 36, 1, 200);
    }, cam);
    return { ...NIGHT_LOOK, bars: 0.09 };
  }],
  // daylight. The courier stands where the pup was, folds down into its shape, and the pup is there
  [15.9, (F, t) => {
    const a = t - 15.9, settle = smooth(0, 1.2, a), cam = { x: 640, y: mix(430, 360, settle), zoom: mix(1.34, 1, settle) };
    const turn = smooth(0.45, 0.55, a), ball = smooth(0.6, 0.95, a), back = smooth(1.0, 1.2, a);
    F.sky("WICK_BARE", { t, tex: F.plate(t), aa: 0, b: [634, 600, 84, 68], k: 1 - back, ...cam });
    if (a < 1.2) F.cels((P) => {
      P.fill(Array.from({ length: 16 }, (_, i) => [PUP[0] + 96 * Math.cos(i * 0.3927), 646 + 15 * Math.sin(i * 0.3927)]), { col: "#2c6a78", a1: 0.4 * (1 - ball), soft: 14 });
      const stand = (pose, h) => B.full(P, { x: PUP[0], y: 652, h, t: twos(t), pose, expr: "calm", open: 1 - 0.9 * smooth(0.2, 0.4, a), grin: 0.4, flame: 0 });
      const pale = { col: "#e4f2b0", edge: "#1c3008", w: 9 };
      if (a < 0.47) stand("calm", 330);
      else if (a < 0.62) { stand("calm", 330); B.silhouette(P, () => stand("calm", 330), { ...pale, a: turn }); }
      // folding down: crouched, up on its tail, then the pup itself
      else if (a < 0.74) B.silhouette(P, () => stand("crouch", 300), pale);
      else if (a < 0.86) pupShape(P, PUP[0], PUP[1] - 36, 1.65, { mode: "pup", eyes: 1, rear: 0.8, t });
      else pupShape(P, PUP[0], PUP[1], mix(1.4, 1, smooth(0.86, 1.05, a)), { mode: "pup", eyes: 1, a: 1 - back, stretch: 1 + 0.22 * Math.sin((a - 0.86) * 24) * (1 - back), t });
    }, cam);
    if (a > 0.4 && a < 1.25) F.cels((P) => {
      const k = a - 0.55;
      if (k < 0) swirl(P, PUP[0], 520, 150, 46, { t, turn: 9, k: 0.8, rise: 180 });
      else for (let i = 0; i < 14; i++) { const an = (i / 14) * 6.283, v = outCubic(k * 1.7), s = 1 - ramp(0.25, 0.66, k); if (s > 0) W.talisman(P, PUP[0] + Math.cos(an) * (70 + 330 * v), 540 + Math.sin(an) * (40 + 190 * v) + 200 * k * k, { ang: an + k * 6, len: 60 * s, w: 20 * s, t, seed: i }); }
      burst(P, a - 1.0, PUP[0], PUP[1], 20, 210, "#c8ff4a", 111);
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
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.9 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
