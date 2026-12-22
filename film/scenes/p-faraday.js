// KITE, the rooftop line warden. A night of rain over the line yards: the pup takes the storm, the fork-rail charges, two
// fields curl round the arm wrong and then lock square, and one shot runs the whole street and puts every lamp back on.
import * as K from "../cast/kite.js";
import { back } from "../cast/kite-back.js";
import { side } from "../cast/kite-side.js";
import { between, cel, flat, homing } from "../cast/kite-morph.js";
import { CITY, RAIN, ROOFS, STREET } from "../cast/kite-air.js";
import { antenna, blast, crossarm, facade, lamp, parapet, pole, tank, wetLedge, wire } from "../cast/kite-set.js";
import * as S from "../cast/kite-space.js";
import { at, march, space, stand } from "../space.js";
import { act, burst, clamp, hash, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { camera } from "../film.js";

export const dur = 18;
export const fps = 24;
const PUP = [640, 578]; // the pup in the plates
const FEET = 634;
const INK = "#0b0f22";
const YELLOW = [2.6, 1.9, 0.25], HOT = [2.8, 2.6, 1.6];
const HITS = [[1.14, 24, 0.2], [2.2, 9], [3.15, 14], [8.45, 24, 0.2], [10.15, 6, 0.4], [10.75, 42, 0.32], [12.75, 18, 0.25], [13.15, 12]];

const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const roofs = (F, t, cam, { moon = [0, 0, 0], flash = 0, lit = 0.12 } = {}) => F.sky("ROOFS", { t, k: flash, aa: lit, b: [...moon, 0], ...cam });
const rain = (F, t, k = 0.8, cam = {}) => F.sky("RAIN", { t, k, aa: 0, blend: "over", ...cam });

// a yellow strike from a to b, re-drawn on twos
function zap(P, a, b, t, seed, w = 6, amp = 0.16) {
  const f = Math.floor(t * 12), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const q = Array.from({ length: 11 }, (_, i) => { const u = i / 10, k = (hash(seed * 31 + i * 7 + f * 13) - 0.5) * L * amp * 2 * Math.sin(u * 3.1416); return [a[0] + dx * u - (dy / L) * k, a[1] + dy * u + (dx / L) * k, 1]; });
  P.line(q, [w * 3, w * 5, w * 3], [1.4, 0.9, 0.05], { add: 1, soft: w * 2.4, a1: 0.45, wob: 0 });
  P.line(q, [w * 0.6, w * 1.5, w * 0.8], YELLOW, { wob: 0 });
  P.line(q, [w * 0.2, w * 0.6, w * 0.3], HOT, { wob: 0 });
  for (const j of [3, 7]) { const s = hash(seed + j + f) - 0.5; P.line([q[j], [q[j][0] + s * L * 0.28, q[j][1] + L * 0.08 * hash(f + j), 1], [q[j][0] + s * L * 0.34, q[j][1] + L * 0.17]], [w * 0.7, w * 0.4, 0], YELLOW, { wob: 0 }); }
}
const ring = (P, x, y, rx, ry, w, col, a1 = 1) => { const q = oval(x, y, rx, ry, 32); q.push(q[0]); P.line(q, [w, w], col, { a1, wob: 0 }); };
// the smear of something swung: a flat streak in the rail's copper, as wide as the prongs at b, tapering back to a
function swipe(P, a, c, b, w) {
  const at = (u, k) => { const v = 1 - u, x = v * v * a[0] + 2 * u * v * c[0] + u * u * b[0], y = v * v * a[1] + 2 * u * v * c[1] + u * u * b[1], tx = v * (c[0] - a[0]) + u * (b[0] - c[0]), ty = v * (c[1] - a[1]) + u * (b[1] - c[1]), l = Math.hypot(tx, ty) || 1; return [x - (ty / l) * k, y + (tx / l) * k]; };
  const side = (k) => Array.from({ length: 10 }, (_, i) => [...at(i / 9, k * (i / 9) ** 1.2), i === 9 || !i ? 1 : 0]);
  const wedge = (k) => [...side(w * k), ...side(-w * k).reverse()];
  P.fill(wedge(1), { col: "#d98a45", a1: 0.85, wob: 0 });
  P.fill(wedge(0.35), { col: "#ffd9a0", wob: 0 });
}
// where the line runs out of sight: a star of light
const flare = (P, x, y, r, w) => { for (const [dx, dy, k] of [[1, 0, 1], [0, 1, 0.45], [0.7, 0.7, 0.28], [0.7, -0.7, 0.28]]) { const q = [[x - dx * r * k, y - dy * r * k], [x, y], [x + dx * r * k, y + dy * r * k]]; P.line(q, [0, w * 3, 0], [1.3, 0.9, 0.05], { add: 1, soft: w * 2, a1: 0.5, wob: 0 }); P.line(q, [0, w, 0], HOT, { wob: 0 }); } };
const disc = (P, x, y, rx, ry, col, o = {}) => P.fill(oval(x, y, rx, ry, 14), { col, wob: 0, ...o });
// night-blue inside, a hard yellow edge all round
const shadow = (P, draw) => { for (const [dx, dy] of [[-6, 0], [6, 0], [0, -6], [0, 5]]) P.with((x, y) => [x + dx, y + dy, 1], () => flat(P, [2.3, 1.8, 0.35], 1, () => draw([2.3, 1.8, 0.35]))); flat(P, "#131c46", 1, () => draw("#131c46")); };
const parts = (P, m, o, col, wob = 2) => { const f = between(m, o); for (const q of f.parts) P.fill(q, { col, wob }); return f; };
const glowAt = (P, x, y, rx, ry, a1, col = [1.8, 1.4, 0.3]) => { if (a1 > 0.01) P.fill(oval(x, y, rx, ry), { col, add: 0.35, a1, soft: Math.min(rx, ry) * 0.7, wob: 0 }); };

// ---- the shots ----------------------------------------------------------------------------------------------------------------
// the island, the playable pup at rest; then the weather finds it
function island(F, t) {
  const k = smooth(0.35, 1.1, t), push = smooth(0.3, 1.1, t), cam = { x: mix(640, PUP[0], push), y: mix(360, PUP[1] - 25, push), zoom: mix(1, 1.5, push) };
  F.sky("PLATE", { t, tex: F.plate(t), a: "#5478c8", aa: 1.05 * k, b: [PUP[0], PUP[1], 0, 0], ...cam });
  F.cels((P) => {
    const down = outCubic(ramp(0.45, 0.95, t));
    if (down > 0) { wire(P, [-60, mix(-80, 320, down)], [1340, mix(-120, 250, down)], 90, t, 3 + 9 * ramp(0.8, 1.1, t), 6, 1); wire(P, [-60, mix(-140, 250, down)], [1340, mix(-60, 330, down)], 60, t, 4, 4, 4); }
    if (t > 0.72) { glowAt(P, PUP[0], FEET - 6, 110, 26, ramp(0.72, 1.1, t)); for (let i = 0; i < 4; i++) zap(P, [PUP[0] + (i - 1.5) * 190, 300 + 20 * i], [PUP[0] + (i - 1.5) * 34, PUP[1] + 26], t, i + 3, 1.6 + 2 * ramp(0.8, 1.1, t)); }
  }, cam);
  if (t > 0.35) rain(F, t, k, cam);
  return { bloom: 0.9 * k, vig: 0.45 * k, grain: 0.035 * k, fringe: 0.012 * k, sat: 1 + 0.05 * k, knee: mix(1.05, 0.72, k) };
}
const FRAME = [[-80, -80, 1], [1360, -80, 1], [1360, 800, 1], [-80, 800, 1]];
// an impact cel's ground: flat, with lines rushing out of (x, y) from about r0
function ground(P, paper, ink, x, y, r0, n = 40, seed = 0) {
  P.fill(FRAME, { col: paper, wob: 0 });
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.1 * hash(i + seed), r = r0 + 200 * hash(i + 2 + seed), w = 0.008 + 0.028 * hash(i + 5 + seed); P.fill([[x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 1], [x + Math.cos(a - w) * 1300, y + Math.sin(a - w) * 1300, 1], [x + Math.cos(a + w) * 1300, y + Math.sin(a + w) * 1300, 1]], { col: ink, wob: 0 }); }
}
// the plates' pup in one line, twice the size: head, splayed fore flippers, body, the two lobes of the tail
const STRUCK = [[566, 556], [544, 522], [546, 480], [570, 448], [608, 431], [660, 428], [706, 446], [732, 482], [734, 524], [714, 558], [752, 566], [830, 534], [878, 540, 1], [852, 566], [884, 582, 1], [844, 594], [858, 620, 1], [790, 618], [738, 622], [744, 668], [722, 702], [762, 708], [830, 686], [846, 702, 1], [808, 728], [856, 756, 1], [792, 772], [716, 746], [680, 734], [616, 740], [562, 718], [536, 676], [540, 628], [492, 632], [424, 668], [404, 650, 1], [432, 632], [392, 618, 1], [430, 596], [418, 574, 1], [484, 576], [536, 572]];
// the strike itself, two drawings: white on night, then ink on white
function strike(F, t) {
  const first = t < 1.14, paper = first ? "#070a1c" : "#fffdf0", ink = first ? "#fffbe0" : "#070a1c";
  F.cels((P) => {
    ground(P, paper, ink, 640, 500, 230, 34);
    P.with((x, y) => [x, y - 62], () => {
    P.fill([[590, -80, 1], [770, -80, 1], [668, 150, 1], [762, 138, 1], [650, 300, 1], [712, 292, 1], [640, 436, 1], [606, 318, 1], [556, 332, 1], [624, 182, 1], [540, 198, 1]], { col: ink, wob: 0 });
    const spikes = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283, r = i % 2 ? 40 : 90 + 60 * hash(i); return [640 + Math.cos(a) * r, 430 + Math.sin(a) * r * 0.55, 1]; });
    P.fill(spikes, { col: ink, wob: 0 });
    P.fill(STRUCK, { col: paper, ink, inkW: 9, inkV: 0.3, wob: 0 });
    const L = (q, w) => P.line(q, w, ink, { wob: 0 });
    L([[566, 556], [604, 580], [640, 586], [682, 580], [714, 558]], [2, 7, 2]); // the chin
    L([[540, 628], [556, 600], [584, 590]], [6, 5, 0]); L([[738, 622], [724, 596], [696, 588]], [6, 5, 0]);
    L([[680, 734], [704, 712], [722, 702]], [0, 5, 4]); L([[790, 736], [762, 730], [738, 736]], [0, 5, 0]);
    for (const s of [-1, 1]) {
      const x = 640 + s * 46;
      L([[x + s * 24, 478], [x - s * 8, 494], [x + s * 24, 508]], [3, 11, 3]);
      disc(P, 640 + s * 17, 535, 20, 15, paper, { ink, inkW: 4 });
      for (const [dx, dy] of [[-6, -2], [4, 3], [7, -5]]) disc(P, 640 + s * 17 + dx, 535 + dy, 2.6, 2.6, ink);
      for (const k of [0, 1]) L([[640 + s * 36, 530 + 12 * k], [640 + s * 76, 522 + 20 * k], [640 + s * 118, 520 + 30 * k]], [5, 3, 0]);
    }
    disc(P, 640, 518, 14, 10, ink);
    });
  });
  return { bloom: 0, grain: 0.05, vig: 0.2 };
}
// the strike, and the hero grows out of the light on the pup's own spot
function turnShot(F, t) {
  if (t < 1.2) return strike(F, t);
  const out = smooth(1.14, 1.55, t), solid = t >= 2.08 ? 1 : 0;
  const cam = { x: 640, y: mix(PUP[1] - 25, 360, out), zoom: mix(1.5, 1, out), roll: 0 };
  // pup, stretching body, mane bursting out, coat unfurling: a drawing on twos each, then the warden's own pose in shadow
  const m = ramp(1.2, 1.86, twos(t)), at = { x: 640, y: 645, h: 548 }, h = mix(130, at.h, m), y = mix(FEET, at.y, m);
  // the mane goes on growing for two drawings after the body has arrived
  const mane = [0.72, 0.86, 1][Math.floor(clamp(ramp(1.86, 2.11, twos(t))) * 2.01)];
  F.sky("PLATE", { t, tex: F.plate(t), a: "#3d5ca6", aa: 1.1, b: [PUP[0], PUP[1], 0, 0], ...cam });
  F.cels((P) => {
    const col = 1 - smooth(1.5, 2.1, t);
    P.fill([[640 - 30 - 25 * col, -200, 1], [640 + 30 + 25 * col, -200, 1], [640 + 40 + 35 * col, y, 1], [640 - 40 - 35 * col, y, 1]], { col: [1.5, 1.1, 0.15], add: 0.7, a1: 0.5 * col, soft: 34, wob: 0 });
    glowAt(P, 640, y - 4, 260, 46, 0.7 - 0.45 * solid);
    for (let i = 0; i < 3; i++) { const a = ramp(1.16 + i * 0.22, 1.9 + i * 0.22, t); if (a > 0 && a < 1) ring(P, 640, y - 6, 60 + 620 * outCubic(a), 12 + 110 * outCubic(a), 9 * (1 - a), i ? [0.5, 1.6, 2.4] : YELLOW); }
    if (t < 1.6) zap(P, [700, -260], [640, y - h * 0.5], t, 9, 15 * (1 - ramp(1.35, 1.6, t)) + 2, 0.1);
    if (solid) return;
    // out of the shadow one piece at a time: first the slicker takes its colour, then the head with its mane and goggles
    const dressed = () => {
      const d = twos(t), k = at.h / K.FULL, on = (map) => K.scaled(P, k, () => P.with((x, py) => [...K.place(at, ...map(x, py)), k], () => (d < 1.9 ? K.torso(P, { t: d, rim: "#ffd23a" }) : (K.torso(P, { t: d, rim: "#ffd23a" }), P.with((x, py) => [640 + (x - 640) * 1.25, 390 + (py - 390) * 1.25 - 30, 1.25], () => { K.head(P, { t: d, expr: "calm", dy: K.SINK, wind: 2.6, mane, flat: true, rim: "#ffd23a" }); K.collar(P, { seal: true }); })))));
      if (d >= 1.66 && m >= 1) on((x, py) => [x, py]);
    };
    glowAt(P, 640, y - h * 0.45, h * 0.42, h * 0.55, 0.45 * (1 - m * 0.6));
    const cut = (q, w = 3.4) => P.line(q, [w, w, w], YELLOW, { wob: 0 });
    if (twos(t) < 1.5) {
      const k = mix(0.66, 0.76, ramp(1.17, 1.5, twos(t)));
      P.with((x, py) => [640 + (x - 640) * k, FEET + 8 + (py - 792) * k, k], () => {
        shadow(P, (c) => P.fill(STRUCK, { col: c, wob: 0 }));
        cut([[566, 556], [604, 580], [640, 586], [682, 580], [714, 558]], 5);
        cut([[540, 628], [556, 600], [584, 590]], 5); cut([[738, 622], [724, 596], [696, 588]], 5); cut([[680, 734], [704, 712], [722, 702]], 5);
        for (const s of [-1, 1]) { disc(P, 640 + s * 46, 494, 22, 12, [0.8, 2.2, 2.6]); disc(P, 640 + s * 46, 497, 5, 9, "#131c46"); }
      });
    } else if (m < 1) {
      const body = between(m, at);
      shadow(P, (c) => parts(P, m, at, c));
      if (m > 0.3) {
        for (const n of ["armR", "armL"]) cut(body.named[n].slice(4, 34), 2.6);
        const chin = body.named.head.reduce((a, b) => (b[1] > a[1] ? b : a));
        for (const s of [-1, 1]) cut([[chin[0] + s * 52 * m, chin[1] - 8 * m], [chin[0] + s * 16 * m, chin[1] + 30 * m], [chin[0], chin[1] + 66 * m]]);
      }
      // hem, tail and boot tops, pulled in from their outlines
      const inner = (q, i0, i1, k) => { const c = q.reduce((a, p) => [a[0] + p[0] / q.length, a[1] + p[1] / q.length], [0, 0]); return q.slice(i0, i1).map(([x, py]) => [c[0] + (x - c[0]) * k, c[1] + (py - c[1]) * k]); };
      if (m > 0.3) { cut(inner(body.named.coat, 6, 17, 0.8), 3); cut(inner(body.named.coat, 17, 27, 0.86), 2.6); for (const n of ["legR", "legL"]) cut(inner(body.named[n], 2, 16, 0.6), 2.4); }
      // eyes with a lid cut across them, the goggles' two rings riding above
      body.eyes.forEach(([x, ey, r], i) => {
        const s = i ? -1 : 1;
        P.fill([[x - s * r, ey - r * 0.55, 1], [x + s * r * 0.9, ey - r * 0.05, 1], [x + s * r * 0.5, ey + r * 0.6], [x - s * r * 0.4, ey + r * 0.65]], { col: [0.8, 2.2, 2.6], wob: 0 });
        disc(P, x, ey + r * 0.15, r * 0.2, r * 0.34, "#131c46");
        if (m > 0.2) ring(P, x - s * r * 0.15, ey - r * 2, r * 0.8, r * 0.7, 2.6, YELLOW);
      });
      if (m > 0.2) { const [[x0, y0, r], [x1, y1]] = body.eyes; cut([[x0 - r * 1.8, y0 - r * 1.3], [x0 + r * 0.5, y0 - r * 2], [x1 - r * 0.5, y1 - r * 2], [x1 + r * 1.8, y1 - r * 1.3]], 2.2); }
    } else {
      shadow(P, () => K.full(P, { ...at, t: twos(t), pose: "raise", expr: "calm", charge: 0, wind: 2.6, mane }));
      const k = at.h / K.FULL, to = (x, py) => K.place(at, x, py);
      for (const s of [(x) => x, (x) => 1280 - x]) cut([[552, 372], [584, 462], [630, 556], [634, 660]].map(([x, py]) => to(s(x), py)));
      for (const arm of [K.POSE.raise.r, K.POSE.raise.l]) { const q = K.bentOutline(...arm, [66, 54, 40]).map(([x, py]) => to(x, py)); cut([...q, q[0]], 2.6); }
      cut([[506, 150], [546, 96], [640, 80], [734, 96], [774, 150]].map(([x, py]) => to(x, py)), 5);
      for (const x of [580, 700]) ring(P, ...to(x, 86), 34 * k, 30 * k, 4, YELLOW);
      for (const x of [551, 729]) disc(P, ...to(x, 195), 24 * k, 20 * k, [0.8, 2.2, 2.6]);
      dressed();
    }
  }, cam);
  if (solid) {
    const d = twos(t);
    const rise = act(t, { x: 640, foot: 645, top: 97, snap: 5, keys: [[0, 0, 0.08, 0], [2.17, 0, -0.04, 0], [2.33, 0.04, 0.02, -0.02]] });
    F.cels((P) => { P.boil = Math.floor(t * 8) % 3; P.with(rise, () => K.full(P, { ...at, t: d, pose: "raise", expr: t > 2.2 ? "power" : "calm", charge: smooth(2.1, 2.45, t), wind: 2.6 })); }, cam);
  }
  F.cels((P) => {
    for (let i = 0; i < 9; i++) { const a = hash(i) * 6.283, r = 190 + 180 * hash(i + 4); if (hash(i + Math.floor(t * 12)) > 0.45) zap(P, [640 + Math.cos(a) * r * 0.5, y - h * 0.5 + Math.sin(a) * r * 0.6], [640 + Math.cos(a) * r, y - h * 0.5 + Math.sin(a) * r], t, i + 20, 2.4, 0.3); }
    burst(P, t - 1.16, 640, y - 30, 34, 520, "#ffe27a", 5);
  }, cam);
  rain(F, t, 0.9, cam);
  return { flash: t >= 2.08 && t < 2.12 ? 0.9 : 0, flashC: [1, 0.95, 0.65], bloom: t < 1.5 ? 0.6 : 1, zoomBlur: 0.035 * Math.exp(-Math.max(0, t - 1.22) * 8), bars: 0.08 * smooth(1.3, 1.7, t) };
}
// low on the roof: the warden stands against a drowned moon, the lines humming past
const GUARD = { r: [[455, 468], [262, 604], [262, 496]], l: [[825, 470], [972, 628], [936, 736]], fist: { x: 250, y: 476, ang: -0.95, k: 1.12 } };
function reveal(F, t) {
  const u = outCubic(ramp(2.5, 3.2, t)), cam = { x: 640 - 30 * ramp(2.5, 4.3, t), y: mix(366, 362, u), zoom: mix(1.09, 1.035, u), roll: -0.07 };
  const flash = t >= 3.22 ? Math.exp(-(t - 3.15) * 7) * 1.3 : 0, d = twos(t);
  // a dip, then the step and the swing, a little past and back
  const dip = Math.sin(3.1416 * ramp(3.29, 3.46, d)), w = outBack(ramp(3.45, 3.72, d));
  const who = { x: 515 - 26 * w, y: 655, h: 535, t: d, pose: "raise", arm: K.blend("raise", GUARD, w), stance: w > 0.4 ? "brace" : "stand", lean: -0.1 * w, crouch: 30 * dip + 16 * w, fling: 90 * Math.sin(3.1416 * ramp(3.54, 4.05, d)), expr: t > 3.2 ? "power" : "calm", charge: 0.25 + 0.5 * ramp(3.2, 4.2, t), wind: 1.7, rim: "#8fd0ff" };
  const stand = act(t, { x: who.x, foot: 655, top: 120, snap: 4, keys: [[0, -0.04, 0.07, 0], [2.6, 0.04, 0, 0.02], [2.9, 0, 0.02, 0], [3.29, -0.08, 0.07, 0.03], [3.55, 0.12, -0.02, -0.04], [3.92, 0.02, 0.02, 0]] });
  if (t >= 3.15 && t < 3.22) {
    const paper = "#fffdf0", ink = "#070a1c";
    F.cels((P) => ground(P, paper, ink, 540, 380, 300, 40, 3));
    F.cels((P) => { cel(P, paper, ink, () => P.with(stand, () => K.full(P, who)), 4.5); P.fill([[-240, 652, 1], [1520, 652, 1], [1520, 900, 1], [-240, 900, 1]], { col: ink, wob: 0 }); }, cam);
    return { bars: 0.06, bloom: 0, grain: 0.05 };
  }
  roofs(F, t, { ...cam, zoom: 1 + (cam.zoom - 1) * 0.4 }, { moon: [462, 215, 205], flash, lit: 0.1 });
  F.cels((P) => {
    if (t >= 3.15 && t < 3.45) zap(P, [900, -80], [830, 520], t, 4, 9, 0.12);
    wire(P, [-200, 120], [1480, 250], 80, t, 3, 4, 2);
    wire(P, [-200, 190], [1480, 330], 66, t, 2, 3, 6);
    tank(P, 120, 660, 1.3);
    pole(P, 1090, 700, 660, t, 1);
  }, cam);
  F.cels((P) => {
    parapet(P, -240, 1520, 652, t); P.boil = Math.floor(t * 8) % 3; P.with(stand, () => K.full(P, who));
    // the smear of the rail coming down
    if (d >= 3.45 && d < 3.63) for (const r of [150, 118, 88]) P.line(Array.from({ length: 8 }, (_, i) => { const a = -1.75 - (i / 7) * 1.0; return [396 + r * Math.cos(a), 416 + r * Math.sin(a)]; }), [0, 9, 2], r === 118 ? HOT : "#8fe8ff", { a1: 0.85 });
    burst(P, t - 3.62, 330, 400, 14, 190, "#9ff3ff", 9);
  }, cam);
  F.cels((P) => { wire(P, [-200, -10], [1480, 40], 26, t, 4, 9, 9); wire(P, [1090, 100], [1520, 20], 20, t, 4, 7, 3); }, cam);
  rain(F, t, 0.85);
  return { bars: 0.06, bloom: 0.9 };
}
// the rooftop behind a medium shot: a wet ledge, the lines' crossarm, a mast
function roofline(F, t, cam, y, { mast, arm } = {}) {
  F.cels((P) => {
    if (arm) { P.line([[arm[0] + 30, arm[1] - 40], [arm[0] + 30, y]], [22, 22], INK); crossarm(P, arm[0] - 90, arm[1], 250, 0.9, t, 0.04); }
    if (mast) antenna(P, mast[0], y, mast[1], t);
    wetLedge(P, -600, 1700, y, t);
  }, cam);
}
// the eyes open
function eyes(F, t) {
  const d = twos(t), open = outBack(ramp(4.66, 4.84, d)), cam = { x: 642, y: 186, zoom: mix(3.55, 4.15, outCubic(ramp(4.3, 5.35, t))), roll: 0.055 };
  roofs(F, t, { x: 700, y: 420, zoom: 2.1, roll: 0.055 }, { moon: [760, 330, 90], lit: 0.16 });
  F.cels((P) => {
    P.boil = Math.floor(t * 8) % 3;
    P.with(act(t, { x: 640, foot: 440, top: 40, snap: 4, keys: [[0, 0, 0.04, 0], [4.72, 0.04, -0.03, 0.02], [5.08, -0.02, 0, 0]] }), () => K.head(P, { t: d, expr: "power", open: Math.max(0.03, open), glow: open > 0.5 ? 1.3 + 1.4 * Math.exp(-Math.max(0, t - 4.8) * 5) : 0.7, grin: 0.1, brow: mix(4, 0, open), dy: 1.5 * Math.sin(t * 2), wind: 1.4, rim: "#8fd0ff" }));
    // the charge's light sliding over the glass of the goggles
    const s = ramp(4.5, 5.2, t);
    for (const x of [592, 688]) P.line([[x - 30 + 60 * s, 150], [x - 2 + 60 * s, 102]], [0, 7, 0], HOT, { clip: oval(x, 127, 22, 19), a1: 0.9, wob: 0 });
    for (let i = 0; i < 5; i++) { const f = hash(i + 5), y = 120 + 200 * ((hash(i) + t * (1.4 + f)) % 1); P.line([[505 + 270 * f, y], [501 + 270 * f, y + 9]], [1.6, 0.4], "#bfe0ff", { a1: 0.9 }); }
  }, cam);
  if (t > 4.82) F.sky("SPEED", { t, a: "#ffd633", aa: 0.55 * (1 - ramp(4.9, 5.3, t)), b: [640, 340, 0.55, 0], blend: "over" });
  rain(F, t, 0.6, { zoom: 1.6 });
  return { bars: 0.13, fade: 1 - smooth(4.3, 4.55, t), bloom: 1.1 };
}
// the hands: the cell fills bar by bar, the slug comes up between the rails
function hands(F, t) {
  const d = twos(t), u = ramp(5.35, 6.8, t), charge = 0.06 + 0.94 * Math.min(1, Math.floor(u * 6.5) / 5);
  const cam = { x: mix(100, 45, outCubic(u)), y: mix(505, 492, u), zoom: mix(1.34, 1.56, u), roll: -0.19 };
  roofs(F, t, { x: 520, y: 470, zoom: 1.75, roll: -0.19 }, { lit: 0.22 });
  F.cels((P) => {
    wire(P, [-500, 330], [900, 250], 30, t, 3 + 5 * u, 6, 2);
    wetLedge(P, -700, 1100, 640, t);
    antenna(P, -250, 650, 270, t);
    crossarm(P, -30, 690, 620, 1.2, t, -0.05);
    P.boil = Math.floor(t * 8) % 3;
    glowAt(P, -280, 500, 260 * charge + 40, 220 * charge + 30, 0.35 * charge, [0.4, 1.2, 2.2]);
    P.with(act(t, { x: 640, foot: 850, top: 250, snap: 4, keys: [[0, 0.03, 0, 0], [5.6, -0.04, 0.04, 0.01], [5.95, 0.02, 0, 0], [6.3, -0.06, 0.05, 0.02], [6.58, 0.04, -0.02, -0.02]] }), () => {
      K.torso(P, { t: d, rim: "#ffd23a" });
      K.armRaise(P, { pose: "aim", t: d, charge, rim: "#8fe8ff" });
    });
    for (let i = 0; i < 5; i++) { const t0 = 5.35 + (i * 1.45) / 6.5 + 0.22; burst(P, t - t0, 250, 512, 9, 190, "#9ff3ff", i * 7); }
    if (u > 0.55) for (let i = 0; i < 4; i++) zap(P, [-280, 500], [-280 + 260 * Math.cos(i * 1.7 + Math.floor(t * 12)), 500 + 220 * Math.sin(i * 2.3 + Math.floor(t * 12) * 2)], t, i + 40, 2.2, 0.3);
  }, cam);
  rain(F, t, 0.75);
  return { bars: 0.1, bloom: 0.9 };
}
const railArm = (d) => {
  if (d < 6.99) return K.blend("draw", "raise", 0);
  if (d < 7.85) return K.blend("draw", "raise", outBack(ramp(6.99, 7.34, d)));
  if (d < 8.45) return K.blend("raise", "draw", 0.55 * smooth(7.85, 8.34, d));
  if (d < 9.0) return K.blend(K.blend("raise", "draw", 0.55), "shove", outBack(ramp(8.4, 8.62, d)));
  return K.blend("shove", "raise", 0.5 * smooth(9.0, 9.16, d));
};
// a point fixed to the rail at the raised pose, carried with it wherever the arm now is
const onRail = (f, [px, py]) => { const r = K.POSE.raise.fist, c = Math.cos(f.ang - r.ang), s = Math.sin(f.ang - r.ang), x = (px - r.x) * f.k, y = (py - r.y) * f.k; return [f.x + x * c - y * s, f.y + x * s + y * c]; };
// the proof, on the arm itself: two fields wound askew, then square
function fields(F, t) {
  const d = twos(t), locked = t >= 8.45, lock = locked ? 1 : 0, wrong = locked ? 0 : ramp(6.9, 8.4, t), push = inCubic(ramp(7.75, 8.45, t));
  const cam = locked
    ? { x: 432, y: 348, zoom: mix(1.36, 1.46, outCubic(ramp(8.45, 9.2, t))), roll: 0 }
    : { x: mix(505, 455, push), y: mix(392, 415, push), zoom: mix(1.08, 1.3, push) + 0.04 * ramp(6.8, 7.75, t), roll: 0.075 };
  const jx = (hash(Math.floor(t * 24)) - 0.5) * 14 * wrong, jy = (hash(Math.floor(t * 24) + 9) - 0.5) * 14 * wrong;
  const arm = railArm(d), mid = onRail(arm.fist, [282, 441]);
  const axis = { a: onRail(arm.fist, [236, 668]), b: onRail(arm.fist, [328, 214]), r: 146 + 26 * wrong * Math.sin(t * 9), lock, t, spin: locked ? d - 8.45 : 0 };
  // gathers low, swings up, sinks under the strain, and is stood tall by the lock
  const stand = act(t, { x: 640, foot: 850, top: 60, snap: 4, keys: [[0, 0.04, 0.06, 0], [7.0, -0.09, 0.08, 0.03], [7.3, 0.07, -0.02, -0.04], [7.95, -0.06, 0.07, 0.04], [8.55, 0.1, -0.03, -0.05], [8.98, 0.02, 0.02, 0]] });
  const blink = d >= 9.0 && d < 9.08;
  if (locked && t < 8.53) {
    // dark ground, the face kept light: the pelt counts as pale here, or the head turns into a black mask
    const paper = "#fffbe0", ink = "#070a1c";
    F.cels((P) => ground(P, ink, paper, 330, 430, 330, 44, 8));
    F.cels((P) => cel(P, paper, ink, () => P.with(stand, () => K.bust(P, { t: d, expr: "power", yaw: -0.12, wind: 1.1, charge: 1, arm: railArm(8.4) })), 4, 0.55), cam);
    return { bars: 0.1, bloom: 0, grain: 0.05 };
  }
  roofs(F, t, { x: 610, y: 390, zoom: 1.15, roll: cam.roll }, { lit: 0.1, flash: locked ? 0.7 * Math.exp(-(t - 8.53) * 6) : 0 });
  roofline(F, t, cam, 505, { mast: [868, 330], arm: [40, 250] });
  F.cels((P) => {
    wire(P, [-200, 210], [1480, 150], 60, t, 9 * wrong, 4, 3);
    wire(P, [-200, 300], [1480, 236], 50, t, 7 * wrong, 3, 8);
    // askew, the current leaks: it strikes whatever is near, behind him
    if (!locked) for (let i = 0; i < 5; i++) if (hash(i * 3 + Math.floor(t * 12)) < wrong * 0.8) zap(P, [300 - 30 * hash(i), 300 + 260 * hash(i + Math.floor(t * 12))], [[-60, 130], [30, 640], [900, 90], [-110, 420], [940, 520]][i], t, i + 60, 2.6, 0.2);
    P.boil = Math.floor(t * 8) % 3;
    const strain = d >= 7.9 && !locked, up = locked ? outBack(ramp(8.5, 8.75, d)) - 0.6 * smooth(8.95, 9.15, d) : 0;
    P.with((x, y) => [x + jx * (x < 420 ? 1 : 0.15), y + jy * (x < 420 ? 1 : 0.15)], () => P.with(stand, () => {
      K.armField(P, { ...axis, side: "back" });
      K.bust(P, { t: d, arm, expr: locked && d < 8.95 ? "shout" : locked || strain ? "power" : "calm", yaw: locked ? -0.1 - 0.1 * up : mix(-0.34, -0.22, push), pitch: locked ? -0.09 * up : strain ? 0.14 : 0.04, roll: locked ? -0.08 * up : strain ? 0.07 : 0, open: blink ? 0.05 : 1, dy: (strain ? 14 : -16 * up) + 5 * Math.sin((d - 8.45) * 5), charge: locked ? 1 : 0.55 + 0.3 * hash(Math.floor(t * 12)), mane: 1 + 0.14 * up, wind: locked ? 1.1 + 1.6 * up : 1.6, rim: "#8fe8ff" });
      K.armField(P, { ...axis, side: "front" });
      // the one fast drawing: the rail on its way up
      if (d >= 7.07 && d < 7.16) for (const x of [266, 370]) swipe(P, onRail(K.POSE.draw.fist, [x, 116]), [x - 200, 190], onRail(arm.fist, [x, 116]), 15);
    }));
    if (!locked) return;
    const a = ramp(8.45, 9.0, t);
    if (a < 1) ring(P, ...mid, 120 + 560 * outCubic(a), 120 + 560 * outCubic(a), 12 * (1 - a), YELLOW, 1 - a);
    burst(P, t - 8.45, ...mid, 30, 460, "#fff0a0", 11);
    // for eight frames everything else dims round the one place where a ring crosses a line; then it stays lit, smaller
    const big = t < 8.87;
    if (big) P.fill(FRAME.map(([x, y]) => [x * 1.4 - 250, y * 1.4 - 150, 1]), { col: "#050818", a1: 0.72, wob: 0 });
    P.with(stand, () => K.crossing(P, axis, big ? 1.45 * outBack(ramp(8.53, 8.66, t)) : mix(1.45, 0.9, outCubic(ramp(8.87, 9.0, t)))));
  }, cam);
  rain(F, locked ? 8.46 + (t - 8.46) * 0.14 : t, locked ? 1.15 : 0.8);
  return { bars: 0.1, bloom: locked ? 1.05 : 0.9 };
}
// the held breath, over the rail shoulder: the dark street, the rain all but still, the slug lined up on the far end of it
const AIM = [866, 288];
function hold(F, t) {
  const d = twos(t), u = ramp(9.2, 10.15, t), cam = { x: mix(628, 668, u), y: mix(372, 356, u), zoom: mix(1.04, 1.13, u), roll: -0.025 };
  const slow = 9.2 + (t - 9.2) * 0.12, look = smooth(9.84, 10.0, d);
  // the shoulder settles, the finger lifts and snaps shut, and the current goes up through the mane
  const drop = 24 * smooth(9.36, 9.54, d) - 8 * smooth(9.72, 9.9, d), regrip = d < 9.5 ? 0 : d < 9.66 ? 1.5 : d < 9.75 ? -0.4 : 0, surge = d < 9.66 ? 0 : outBack(ramp(9.66, 9.86, d));
  F.sky("STREET", { t: slow, k: 0, aa: 0, b: [...AIM, 10, 0], ...cam });
  F.cels((P) => {
    for (let z = 66; z >= 14; z -= 13) for (const s of [-1, 1]) lamp(P, AIM[0] + (s * 6.3 * 640) / z, AIM[1] + 6400 / z, 4100 / z, -s, 0);
    wire(P, [-200, 40], [1480, 150], 90, slow, 2, 4, 1);
    wire(P, [-200, 120], [1480, 70], 100, slow, 2, 3, 5);
  }, cam);
  F.cels((P) => wetLedge(P, -300, 1600, 628, t), cam);
  const axis = { a: [684, 486], b: [878, 274], r: 112, lock: 1, t, spin: d - 9.2, alpha: 0.85 };
  F.cels((P) => {
    P.boil = Math.floor(t * 8) % 3;
    glowAt(P, AIM[0], AIM[1], 90 + 80 * u, 80 + 70 * u, 0.35 + 0.2 * u, [0.4, 1.2, 2.2]);
    P.with(act(t, { x: 320, foot: 800, top: 160, snap: 4, keys: [[0, 0.02, 0, 0], [9.4, -0.05, 0.05, 0.02], [9.75, 0.04, -0.03, -0.02], [10.0, 0.08, 0.03, -0.03]] }), () => {
      K.armField(P, { ...axis, side: "back" });
      back(P, { t: d, charge: 0.92 + 0.08 * Math.sin(t * 26), regrip, look, drop, surge });
      K.armField(P, { ...axis, side: "front" });
    });
    burst(P, t - 9.68, 700, 476, 16, 230, "#bff6ff", 21);
    if (surge > 0) for (let i = 0; i < 5; i++) if (hash(i + Math.floor(t * 12)) > 0.3) zap(P, [150 + 75 * i, 190 - 14 * (i % 2)], [60 + 105 * i + 30 * hash(i), 96 + 30 * hash(i + 2)], t, i + 33, 1.7, 0.25);
    for (let i = 0; i < 26; i++) { const a = hash(i) * 6.283, q = (hash(i + 3) + u * 1.3) % 1, r = 40 + 320 * (1 - q); P.line([[AIM[0] + Math.cos(a) * r, AIM[1] + Math.sin(a) * r], [AIM[0] + Math.cos(a) * (r - 40 * q - 8), AIM[1] + Math.sin(a) * (r - 40 * q - 8)]], [0, 4 * q], HOT, { a1: q, wob: 0 }); }
  }, cam);
  // what stands near the lens: the yard's crossarm overhead, the lip of a water tank
  F.cels((P) => { crossarm(P, -60, 92, 430, 1.25, t, 0.09); tank(P, 1270, 760, 1.25); }, cam);
  rain(F, slow, 1.0);
  return { bars: 0.11, tint: [0.88, 0.94, 1.05], bloom: 1.0 };
}
// the wind-up seen low along the rail: the tines nearly in the lens, the face over them, the arm coming out of the shoulder
const lens = (u) => ({ x: 640, y: mix(384, 372, u), zoom: mix(1.02, 1.13, inCubic(u)), roll: mix(-0.03, -0.085, u) });
function thrust(P, t, u, w = 1, arcs = true) {
  const lerp = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], far = clamp(w);
  P.with((x, y) => [812 + 44 * (1 - w) + (x - 640) * 0.86, 236 - 14 * (1 - far) + (y - 235) * 0.86, 0.86], () => K.bust(P, { t: twos(t), pose: "front", expr: w > 0.4 ? "shout" : "power", clench: w <= 0.4, wind: 2 + 2 * u, charge: 1, rim: "#ffd23a", yaw: mix(-0.12, -0.3, far), pitch: mix(0.05, -0.09, far), roll: mix(-0.09, 0.07, w), snout: 24, noArm: true }));
  // wound: the elbow out behind him and the fist up by the jaw; through: the arm straight down the lens
  const sh = [668, 470], el = lerp([1190, 520], [872, 682], w), wr = lerp([960, 560], [648, 586], w);
  const arm = K.bentOutline(sh, el, wr, [56, 74, mix(60, 86, far)]);
  P.fill(arm, { col: "#f6bd28", ink: INK, inkW: 7, tex: 0.3, shade: "#bd7417", shadeW: 54, light: [-0.4, -0.9], rim: "#fff0a0", rimW: 10 });
  const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, d = [(wr[0] - el[0]) / l, (wr[1] - el[1]) / l], at = (k, v) => { const c = lerp(el, wr, k); return [c[0] - d[1] * v, c[1] + d[0] * v]; };
  for (const g of [-20, 22]) P.line([at(0.12, g - 34), at(0.2, g * 0.3), at(0.12, g + 34)], [0, 7, 0], "#6d3a1c", { clip: arm });
  P.line([at(0.64, -90), at(0.68, 0), at(0.64, 90)], [46, 46, 46], "#1c2247", { clip: arm });
  P.line([at(0.52, -90), at(0.56, 0), at(0.52, 90)], [12, 12, 12], "#bfe9f2", { clip: arm });
  const fist = lerp([872, 552], [507, 603], w), sc = mix(1.02, 1.5, far);
  P.with((x, y) => [fist[0] + (x - 505) * sc, fist[1] + (y - 532) * sc, sc], () => {
    K.forkThree(P, { t, charge: 1, rim: "#ffd23a" });
    // every arc starts on a prong or on the glove
    if (arcs) [[[236, 350], [214, 572]], [[236, 350], [168, 296]], [[214, 572], [138, 618]], [[520, 490], [566, 430]]].forEach(([p, q], i) => zap(P, p, q, t, i + 80, 2.2, 0.2));
  });
}
// the drawing of each twelfth: how far through the throw the arm is
const swing = (t) => (t < 10.208 ? 0.08 : t < 10.291 ? -0.14 : t < 10.374 ? 1.1 : 1);
// the release, two drawings: the warden and the rail as pure ink with the iron leaving the tines, then the same reversed
function bang(F, t) {
  const first = t < 10.62, paper = first ? "#fffbe0" : "#070a1c", ink = first ? "#070a1c" : "#fffbe0", cam = lens(first ? 0.93 : 1);
  F.cels((P) => ground(P, paper, ink, 190, 530, first ? 250 : 330, 46, first ? 0 : 9));
  F.cels((P) => {
    cel(P, paper, ink, () => thrust(P, 10.55, 0.95, 1, false), 4.5);
    const x = first ? 150 : 86, y = first ? 522 : 536;
    for (const [dy, w] of [[-52, 12], [-18, 7], [22, 9], [56, 12]]) P.line([[x + 10, y + dy], [x + 150, y + dy * 0.5 - 8]], [w, 0], ink, { wob: 0 });
    for (const [r, w] of [[128, 9], [172, 5]]) ring(P, x + 24, y, r * 0.42, r * (first ? 1 : 1.2), w, ink);
    cel(P, paper, ink, () => K.slug(P, x, y, -1.68, 2.5), 8);
  }, cam);
  return { bloom: 0, grain: 0.05, vig: 0.2 };
}
// 10.15 to 13.0, one move in real space: a held breath round him, the release, the camera swung to his side while time stands
// still, then fired with the slug down the street and into the relay, up over the whole city as it wakes, and home to him
const RAIL_HITS = [[10.15, 6, 0.4], [10.66, 26, 0.2], [11.14, 20, 0.22], [S.HIT, 40, 0.14], [S.HIT + 0.09, 16, 0.3]];
const BOIL = (t) => Math.floor(t * 8) % 3;
const canyon = (F, v, t, o = {}) => {
  const zs = S.slugZ(t), fired = t >= 10.66;
  march(F, "CANYON", v, {
    t,
    // the light front rides just behind the slug: the street ahead of it is still dark
    a: [zs, !fired ? -40 : zs - 1.5, 0.8 * smooth(11.14, 11.3, t) * (1 - smooth(11.55, 11.7, t)), -1],
    b: [...S.slugAt(t), !fired ? 0 : mix(6, 15, smooth(11.1, 11.3, t))],
    c: [!fired ? 0 : smooth(11.15, 11.5, t), 0, 0, 0],
    d: [0.92 * smooth(10.66, 10.76, t) * (1 - smooth(11.07, 11.16, t)), 0, 0, 0],
    ...o,
  });
};
// who stands on the parapet: three quarter, the rail down the street, the kick travelling through him
function warden(F, v, t) {
  if (at(v, S.SEAL).z < (t > 11.08 ? 2.4 : 1)) return null; // the whip must not push his sprite through the lens
  const d = twos(t), s = stand(F, v, S.SEAL, { ax: 640, foot: 700, px: 600, m: 2.2 });
  const kick = outCubic(ramp(10.66, 10.8, d)), arm = K.blend("shoot", "kick", 0.12);
  const o = { x: 640, y: 700, h: 600, t: d, expr: "shout", charge: 1, wind: 3, rim: "#ffd23a", mane: 1.12, pose: "aim", arm, yaw: -0.66, snout: 62, lean: -0.02 + 0.1 * kick, crouch: 22 * kick, fling: 60 + 60 * kick };
  const tp = K.tip(arm);
  return { s, z: s.z, tip: K.place(o, tp.x, tp.y), draw: () => F.cels((P) => { P.boil = BOIL(t); for (const [dx, dy] of [[-7, -3], [-3, -7], [7, -3]]) P.with((x, y) => [x + dx, y + dy, 1], () => flat(P, [1.7, 1.2, 0.3], 1, () => K.full(P, o))); K.full(P, o); }, s) };
}
// where a point of a standing drawing falls on the sheet
const onSheet = (F, s, [x, y]) => { const c = Math.cos(s.roll) * s.zoom, n = Math.sin(s.roll) * s.zoom, dx = x - s.x, dy = y - s.y; return [640 + s.sx - F.jolt[0] + c * dx - n * dy, 360 + s.sy - F.jolt[1] + n * dx + c * dy]; };
// the wind-up, stood on the roof: the lens creeps round and in
function breath(F, t, v) {
  const u = ramp(10.15, 10.58, t), w = swing(t);
  canyon(F, v, t);
  S.wires3(F.P, t, v); F.P.flush(F.paint, camera({ sx: F.jolt[0], sy: F.jolt[1] }));
  const s = stand(F, v, [1.8, 15.2, 0], { ax: 640, foot: 360, px: 720, m: 2.3 });
  F.cels((P) => {
    P.boil = Math.floor(t * 12) % 3;
    glowAt(P, 227, 520, 110 + 140 * inCubic(u), 110 + 140 * inCubic(u), 0.35 * u);
    P.with(act(t, { x: 812, foot: 860, top: 130, snap: 4, keys: [[10, 0.04, 0.02, 0], [10.17, 0.12, 0.08, 0.03], [10.29, -0.15, -0.03, -0.04]] }), () => thrust(P, t, u, w));
    if (t >= 10.291 && t < 10.374) { swipe(P, [760, 440], [430, 330], [104, 367], 40); swipe(P, [860, 570], [470, 600], [71, 700], 40); }
  }, s);
  canyon(F, v, t, { far: s.z });
  F.cels((P) => S.rain3(P, t, v));
  return { bloom: 0.9 + 0.25 * u, bars: 0.11 * (1 - smooth(10.15, 10.4, t)), zoomBlur: t >= 10.53 ? 0.07 : 0.004, zoomAt: [0.2, 0.3] };
}
// the slug goes into the ring, two drawings: the relay in ink on white, then white on ink
function couple(F, first) {
  const paper = first ? "#fffbe0" : "#070a1c", ink = first ? "#070a1c" : "#fffbe0";
  F.cels((P) => {
    ground(P, paper, ink, 640, 330, first ? 340 : 400, 54, first ? 2 : 7);
    const L = (a, b, w) => P.line([a, b], [w, w], ink, { wob: 0 });
    for (const s of [-1, 1]) L([640 + s * 250, 760], [640 + s * 30, 20], 30);
    for (let i = 0; i < 6; i++) { const y0 = 760 - i * 124, y1 = y0 - 124, w = (y) => 30 + (220 * (y - 20)) / 740; for (const s of [-1, 1]) L([640 - s * w(y0), y0], [640 + s * w(y1), y1], 11); L([640 - w(y1), y1], [640 + w(y1), y1], 10); }
    for (const [y, w] of [[92, 270], [176, 340]]) { L([640 - w, y], [640 + w, y], 20); for (const s of [-1, 1]) L([640 + s * (w - 30), y], [640 + s * (w - 30), y + 70], 16); }
    for (const [r, w] of [[186, 44], [96, 20]]) ring(P, 640, 330, r, r, w, ink);
    for (const [a, b] of [[[440, 330], [840, 330]], [[640, 130], [640, 530]]]) L(a, b, 14);
    const star = (k) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 6.283 + 0.1, r = k * (i % 2 ? 36 : 110 + 100 * hash(i + (first ? 0 : 5))); return [640 + r * Math.cos(a), 330 + r * Math.sin(a), 1]; });
    P.fill(star(1.15), { col: ink, wob: 0 });
    P.fill(star(0.8), { col: paper, wob: 0 });
  });
  return { bloom: 0, grain: 0.05, vig: 0.2 };
}
// the whole city waking under the pillar, and the lens coming home to him on his roof
function skyline(F, t) {
  const v = S.craneView(t), age = t - S.HIT, base = at(v, [0, 22, 113.5]), d = twos(t);
  F.jolt = shake(t, RAIL_HITS);
  F.sky("METRO", { t, a: v.eye, aa: v.fov, b: [...v.to, v.roll], k: S.waveR(t) });
  F.cels((P) => { if (base.z > 1) { S.relay3(P, v); S.halo3(P, t, v); S.sparks3(P, t, v); } });
  F.sky("RAIN", { t, k: 0.45, aa: 0, blend: "over" });
  F.cels((P) => {
    // the line comes back through the city behind him, right to left: the cut lands on it
    const u = ramp(12.875, 12.99, t);
    if (u <= 0) return;
    const head = mix(1420, -120, u), line = [[1500, 396], [mix(1500, head, 0.5), 390], [head, 382]];
    P.line(line, [150, 130, 40], [1.3, 0.9, 0.05], { add: 1, soft: 46, a1: 0.4, wob: 0 });
    P.line(line, [56, 50, 30], YELLOW, { wob: 3 });
    P.line(line, [28, 24, 14], HOT, { wob: 0 });
    flare(P, head, 382, 190, 10);
  });
  // he is where he was: side on to the city on his own parapet, the rail smoking, lit by what he did
  if (at(v, S.SEAL).z > 1) {
    const s = stand(F, v, S.SEAL, { ax: 896, foot: 656, px: 545, m: 2.2 }), o = { t: d + 4, spin: 0, glance: smooth(12.82, 12.95, d) };
    F.cels((P) => { P.boil = BOIL(t); for (const [dx, dy] of [[-9, -3], [-5, -8], [3, -9]]) P.with((x, y) => [x + dx, y + dy, 1], () => flat(P, [2.4, 1.7, 0.35], 1, () => side(P, o))); side(P, o); }, s);
  }
  F.cels((P) => { if (t > 12.5) S.drift3(P, t, v); });
  return {
    flash: 0.3 * (1 - smooth(0.085, 0.14, age)), flashC: [1, 0.82, 0.32], bloom: 0.8, knee: 0.95, vig: 0.4, sat: 1.1,
    zoomBlur: 0.06 * Math.exp(-(age - 0.09) * 16) + 0.045 * smooth(12.48, 12.55, t) * (1 - smooth(12.6, 12.68, t)), zoomAt: t > 12.5 ? [0.73, 0.4] : [clamp(base.x / 1280), clamp(1 - base.y / 720)],
  };
}
function railgun(F, t) {
  if (t >= 10.57 && t < 10.66) return bang(F, t);
  const hit = t - S.HIT;
  F.jolt = shake(t, RAIL_HITS);
  if (hit >= 0) return hit < 0.085 ? couple(F, hit < 0.043) : skyline(F, t);
  const v = S.view(t);
  if (t < 10.6) return breath(F, t, v);
  const slugP = S.slugAt(t), sp = at(v, slugP);
  const inSheet = (p) => [clamp(p.x / 1280), clamp(1 - p.y / 720)];
  canyon(F, v, t);
  F.cels((P) => { S.lamps3(P, v, S.slugZ(t) - 4); S.wires3(P, t, v); });
  const who = t < 11.24 ? warden(F, v, t) : null;
  const loose = smooth(11.08, 11.14, t), slugO = { size: mix(0.34, 1.15, loose), cone: mix(0.3, 1, loose), glare: mix(0.4, 1.15, loose) };
  const beyond = who && sp.z > who.z + 0.6;
  // the bang hanging in the air while time stands: three rings off the rail, and the slug inside them
  const bangAir = (P) => {
    if (t >= 11.16) return;
    const age = t - 10.66;
    [[0.7, 0.24, 0.045], [1.9, 0.5, 0.06], [3.4, 0.82, 0.055]].forEach(([z, r, w], i) => S.ring3(P, v, S.path(S.MUZZLE[2] + z), r + 0.28 * outCubic(age * 3 - i * 0.2) + 0.2 * age, w, (1 - smooth(11.06, 11.15, t)) * outCubic(age * 14 - i), i * 7));
  };
  const flight = (P) => { S.beam3(P, t, v); bangAir(P); S.glass3(P, t, v); S.slug3(P, t, v, slugO); };
  if (beyond) F.cels(flight);
  if (who) who.draw();
  F.cels((P) => {
    if (!beyond) flight(P);
    // the arcs still climbing off the rail he holds, out to the slug
    if (who && t < 11.12 && sp.z > 0.5) {
      const m = onSheet(F, who.s, who.tip);
      glowAt(P, m[0], m[1], 70, 56, 0.45, [1.8, 1.4, 0.3]);
      for (let i = 0; i < 5; i++) { const a = hash(i + Math.floor(t * 12)) * 6.283, r = 50 + 80 * hash(i + 5); zap(P, m, [m[0] + Math.cos(a) * r, m[1] + Math.sin(a) * r * 0.75], t, i + 160, 2, 0.28); }
      if (!beyond && t < 11.05) zap(P, m, [sp.x, sp.y], t, 171, 3.4, 0.09);
    }
    S.rain3(P, t, v, 420);
  });
  if (t > 11.1 && t < 11.62) F.sky("SPEED", { t, a: "#fff0a0", aa: t < 11.22 ? 0.4 : 0.18, b: [sp.x, sp.y, 0.68, 0], blend: "over" });
  const chase = smooth(11.12, 11.24, t) * (1 - smooth(11.55, 11.68, t));
  return {
    flash: t < 10.69 ? 0.66 : 0, flashC: [1, 0.96, 0.72], bloom: 1.0, knee: 0.72 + 0.1 * chase,
    zoomBlur: 0.05 * smooth(11.08, 11.14, t) * (1 - smooth(11.16, 11.26, t)) + 0.014 * chase, zoomAt: inSheet(sp),
    fringe: 0.012 + 0.012 * chase,
  };
}
// close on a tower face: the line goes by and every pane goes out into the night
function windows(F, t) {
  // the front has been running a quarter second when the cut arrives
  const a = t - 12.7, speed = 1700, front = 1270 - speed * (t - 12.4), cam = { x: mix(690, 590, outCubic(a / 1.15)), y: 360, zoom: mix(1.12, 1.2, a), roll: -0.1 };
  const head = Math.max(-400, front - 260), grow = outCubic(ramp(-0.1, 0.55, a)), fade = 1 - smooth(0.42, 0.8, a);
  const wave = { x: Math.max(520, head + 40), y: 382, R: 190 + 520 * grow, w: 46 - 18 * grow, a: fade };
  // the tower runs away down the street: small and far on the left, the sky past its edge
  roofs(F, t, { x: 260, y: 420, zoom: 1.5, roll: cam.roll }, { lit: 0.3 });
  F.cels((P) => {
    facade(P, t, front, 12.4, speed, fade > 0 ? wave : null, 0.55);
    if (fade > 0) blast(P, wave, t);
    const thin = 1 - 0.5 * smooth(13.2, 13.85, t), w = thin * (1 + 0.15 * hash(Math.floor(t * 24)));
    const line = [[1760, 398], [mix(1760, head, 0.5), 390], [head, 382]];
    P.line(line, [150 * w, 130 * w, 50], [1.3, 0.9, 0.05], { add: 1, soft: 46, a1: 0.32, wob: 0 });
    P.line(line, [62 * w, 56 * w, 34], YELLOW, { wob: 3 });
    P.line(line, [32 * w, 28 * w, 16], HOT, { wob: 0 });
    for (let i = 0; i < 3; i++) zap(P, [1760, 400], [head, 382], t, i + 7, 4 * w, 0.05);
    // the head of it: a pointed flare with the iron riding in front
    P.fill([[head - 250, 382, 1], [head - 60, 350], [head + 90, 346, 1], [head + 30, 382], [head + 90, 418, 1], [head - 60, 414]], { col: YELLOW, wob: 2 });
    P.fill([[head - 190, 382, 1], [head - 60, 366], [head + 20, 364, 1], [head + 20, 400, 1], [head - 60, 398]], { col: HOT, wob: 0 });
    flare(P, head - 80, 382, 165, 9);
    for (const s of [-1, 1]) P.line([[head - 190, 382 + s * 26], [head - 20, 382 + s * 66], [head + 200, 382 + s * 96]], [3, 9, 0], HOT, { wob: 0 });
    K.slug(P, head - 120, 382, -1.5708, 2.1);
  }, cam);
  F.cels((P) => { wire(P, [-200, 650], [1480, 520], 40, t, 7 * Math.exp(-a * 2), 12, 4); wire(P, [-200, 90], [1480, 30], 60, t, 6, 9, 1); }, cam);
  rain(F, t, 0.5);
  return { bloom: 0.7, zoomBlur: 0.07 * Math.exp(-a * 7) };
}
// the whole city comes on behind the line
function city(F, t) {
  const u = ramp(13.85, 15.1, t), d = twos(t), lit = ramp(13.85, 14.6, t) ** 0.8;
  const cam = { x: mix(600, 640, outCubic(u)), y: mix(400, 356, outCubic(u)), zoom: mix(1.14, 1.0, outCubic(u)), roll: -0.02 };
  // the follow-through: the rail still out from the shot, then down into both flippers
  const down = outBack(ramp(14.05, 14.5, d)), arm = down > 0 ? K.blend(K.blend("shoot", "kick", 0.6), "low", down) : K.blend("shoot", "kick", 0.6 * outBack(ramp(13.75, 14.0, d))), who = { x: 990, y: 640, h: 470, t: d, pose: "aim", arm, expr: "power", charge: 0.6 - 0.5 * u, wind: 2.2 - u, rim: "#ffd23a", yaw: -0.66, snout: 62, fling: 60 * Math.sin(3.1416 * ramp(13.9, 14.5, d)) };
  const stand = act(t, { x: who.x, foot: 640, top: 170, snap: 3.5, keys: [[0, 0.11, 0.03, 0], [14.1, -0.07, 0.07, 0.02], [14.6, 0.02, 0, -0.01], [14.9, -0.01, 0.03, 0]] });
  const tp = K.tip(arm), M = stand(...K.place(who, tp.x, tp.y)), END = [250, 268];
  // q along the avenue, 0 at the rail and 1 at the horizon, foreshortened as it goes
  const on = (q) => { const k = (q * q + 2 * q) / 3; return [mix(M[0], END[0], k), mix(M[1], END[1], k)]; };
  // the line is already there; the light is still coming on behind it
  const H = END, L = on(lit), reach = lit > 0 ? Math.hypot(L[0] - M[0], (L[1] - M[1]) * 2.4) + 900 * ramp(14.55, 15.05, t) : 0;
  F.sky("CITY", { t, k: reach, b: [M[0], 640, 0, 0], ...cam });
  F.cels((P) => {
    // the avenue: a canyon cut through the roofs to the horizon, its lamps in two rows
    const road = [[END[0] - 4, END[1]], [END[0] + 6, END[1]], [860, 660, 1], [330, 660, 1]];
    P.fill(road, { col: "#0a1130", col2: "#16234e", grad: [END[0], END[1], 560, 660], ink: INK, inkW: 4, wob: 0 });
    // the unlit street: its crown dashes and the rain's shine, so it reads as a street before the current gets there
    for (let i = 0; i < 9; i++) { const k = 1 - 1 / (1 + i * 0.38), j = 1 - 1 / (1 + (i + 0.5) * 0.38); P.line([[mix(595, END[0], k), mix(660, END[1], k)], [mix(595, END[0], j), mix(660, END[1], j)]], [9 * (1 - k), 9 * (1 - j)], "#8a8246", { wob: 0 }); }
    for (const x0 of [420, 505, 720]) P.line([[x0, 660], [mix(x0, END[0], 0.6), mix(660, END[1], 0.6)]], [0, 6, 0], "#35549a", { a1: 0.7, wob: 0 });
    for (const [x0] of [[330], [860]]) {
      P.line([[x0, 660], [END[0], END[1]]], [6, 1.5], "#5f86cc", { wob: 0 });
      if (lit > 0.02) P.line([[x0, 660], [mix(x0, END[0], 1 - (1 - lit) ** 2), mix(660, END[1], 1 - (1 - lit) ** 2)]], [10, 2], "#ffd23a", { wob: 0 });
    }
    for (let i = 0; i < 7; i++) for (const [x0, side] of [[330, 1], [860, -1]]) {
      const k = 1 - 1 / (1 + i * 0.5), x = mix(x0, END[0], k), y = mix(660, END[1], k);
      lamp(P, x, y, 120 * (1 - k) + 6, side, clamp((lit - (i / 8)) * 7));
    }
    {
      const q = Array.from({ length: 9 }, (_, i) => on(i / 8)), deep = (i) => 1 - 0.9 * (i / 8), w = (1 - 0.4 * u) * (1 + 0.14 * hash(Math.floor(t * 24)));
      const widths = (m) => q.map((_, i) => m * w * deep(i));
      P.line(q, widths(150), [1.3, 0.9, 0.05], { add: 1, soft: 40, a1: 0.55, wob: 0 });
      P.line(q, widths(62), YELLOW, { wob: 2 });
      P.line(q, widths(30), HOT, { wob: 0 });
      for (let i = 0; i < 3; i++) zap(P, M, H, t, i + 130, 1.6 * w, 0.09);
      flare(P, H[0], H[1], 110, 5.5);
    }
    wire(P, [-200, 96], [1480, 200], 70, t, 2, 3, 2);
    wire(P, [-200, 150], [1480, 262], 60, t, 2, 2.4, 7);
  }, cam);
  F.cels((P) => {
    pole(P, 90, 720, 600, t, 0.3);
    tank(P, 200, 646, 0.95);
    parapet(P, -240, 1520, 634, t);
    for (const x of [868, 1110]) disc(P, x, 646, 80, 11, "#02040e", { a1: 0.75, soft: 7 });
    P.boil = Math.floor(t * 8) % 3;
    P.with(stand, () => K.full(P, who));
    glowAt(P, M[0], M[1], 36, 30, 0.45 - 0.3 * u);
  }, cam);
  rain(F, t, 0.6);
  return { bloom: 1.1, bars: 0.08 };
}
// after: side on at the parapet, the smoking rail laid across the lit city; one twirl of it, and at ease
function after(F, t) {
  const d = twos(t), u = ramp(15.1, 15.95, t), cam = { x: mix(640, 660, u), y: mix(362, 358, u), zoom: mix(1.0, 1.05, u), roll: -0.025 };
  F.sky("CITY", { t, k: 2600, b: [1060, 640, 0, 0], x: 520, y: 330, zoom: 1.35 });
  F.cels((P) => {
    wire(P, [-200, 20], [1480, 110], 60, t, 1.5, 6, 2);
    wire(P, [-200, 110], [1480, 190], 50, t, 1.5, 4, 5);
    antenna(P, 170, 660, 500, t);
    wetLedge(P, -700, 1700, 652, t);
    P.boil = Math.floor(t * 8) % 3;
    P.with(act(t, { x: 890, foot: 656, top: 130, snap: 4, keys: [[0, 0, 0.02, 0], [15.22, 0.05, 0.06, 0.02], [15.42, -0.08, -0.02, -0.02], [15.68, 0.02, 0.04, 0]] }), () => side(P, { t: d, spin: ramp(15.3, 15.64, d), glance: smooth(15.64, 15.86, d) }));
  }, cam);
  rain(F, t, 0.45);
  return { bloom: 0.9, bars: 0.08 };
}
// home: the warden on the pup's own spot turns to light, folds into the pup's outline, and the light peels off head first
function home(F, t) {
  const a = t - 15.95, z = mix(1.4, 1, smooth(0.25, 1.2, a)), k = smooth(0.2, 1.2, a);
  const cam = { x: PUP[0], y: mix(PUP[1] - 90, 360, k), zoom: z };
  // only the first plates hold the pup where the light lands it (the last three are also hazy), and the film ends on plate 0
  F.sky("PLATE", { t, tex: F.plates[[0, 1, 2, 1][Math.floor(t * 8) % 4]], aa: 0, ...cam });
  const turn = smooth(0.3, 0.5, a), m = 1 - ramp(0.5, 1.04, twos(t) - 15.95), gone = smooth(1.04, 1.22, a), at = { pose: "rest", x: PUP[0], y: FEET + 8, h: 370 };
  if (gone < 1) {
    F.cels((P) => {
      glowAt(P, PUP[0], mix(PUP[1], FEET - 150, m), mix(90, 130, m), mix(70, 170, m), (1 - gone) * turn * 0.8, [1.7, 1.45, 0.55]);
      // the pool of light goes in with the body, and until then the boots stand in their own shadow
      glowAt(P, PUP[0], FEET, 90 + 140 * m, 34, (1 - gone) * m * m);
      if (m > 0.6) for (const x of [-52, 52]) disc(P, PUP[0] + x, FEET + 9, 56, 11, "#24164a", { a1: 0.55 * m, soft: 6 });
      const s = ramp(0.55, 1.15, a);
      if (s > 0 && s < 1) ring(P, PUP[0], FEET - 6, 60 + 280 * outCubic(s), 12 + 56 * outCubic(s), 8 * (1 - s), YELLOW);
    }, cam);
    const d = twos(t), breathe = act(t, { x: PUP[0], foot: FEET + 8, top: FEET - 362, snap: 4, keys: [[0, 0, 0, 0], [16.0, 0.02, 0.07, 0], [16.2, -0.03, -0.02, 0.02], [16.42, 0, 0.05, 0]] });
    const body = (P) => P.with(breathe, () => K.full(P, { ...at, t: d, expr: "calm", grin: 0.4, charge: 0, wind: 1.3, rim: "#ffd23a" }));
    // the light leaves the pup from the crown down
    const peel = mix(500, 650, ramp(1.04, 1.22, a)), below = [[400, peel, 1], [900, peel, 1], [900, 760, 1], [400, 760, 1]];
    if (turn < 1) F.cels((P) => { P.boil = Math.floor(t * 8) % 3; body(P); }, cam);
    // gold all round, a paler core, so each fold of the change reads against the snow
    if (turn > 0) F.cels((P) => {
      const light = (col, a1) => {
        if (m >= 1) flat(P, col, a1, () => body(P));
        else P.fill(homing(m, at).q, { col, a1, wob: 1, ...(a > 1.04 && { clip: below }) });
      };
      for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) P.with((x, y) => [x + dx, y + dy, 1], () => light([1.05, 0.56, 0.04], turn));
      light([1.3, 1.14, 0.55], turn);
      if (m < 1) for (const q of homing(m, at).face) P.fill(q, { col: [1.05, 0.56, 0.04], a1: turn, wob: 0, ...(a > 1.04 && { clip: below }) });
    }, cam);
    F.cels((P) => { burst(P, a - 1.0, PUP[0], PUP[1], 24, 300, "#ffd84a", 13); for (let i = 0; i < 4; i++) if (a > 0.3 && a < 1) zap(P, [PUP[0] + (i - 1.5) * 40 * (1 + 2 * m), mix(PUP[1] - 40, FEET - 300, m)], [PUP[0] + (i - 1.5) * 30, FEET - 30], t, i + 50, 2.4, 0.25); }, cam);
  }
  const q = 1 - smooth(0.6, 1.2, a);
  return { flash: a < 0.08 ? 0.85 : 0, flashC: [1, 0.95, 0.7], bloom: 0.45 * q, vig: 0, grain: 0.02 * q, fringe: 0, sat: 1, knee: 1.05 };
}

const SHOTS = [[0, island], [1.1, turnShot], [2.5, reveal], [4.3, eyes], [5.35, hands], [6.8, fields], [9.2, hold], [10.15, railgun], [13.0, windows], [13.85, city], [15.1, after], [15.95, home]];

export async function load(F) {
  for (const [name, body] of Object.entries({ ROOFS, STREET, CITY, RAIN })) F.shader(name, body);
  space(F, "CANYON", S.CANYON);
  F.shader("METRO", S.METRO);
  await F.loadPlates("p-faraday");
}
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.9 ? [0, 0] : shake(t, HITS);
  const end = SHOTS[i][1](F, t);
  F.end({ t, ...(t >= dur - 0.8 - 1e-6 ? { bloom: 0, vig: 0, grain: 0, fringe: 0, sat: 1, knee: 1.05 } : { ...end, fade: clamp(end.fade ?? 0) }) });
}
