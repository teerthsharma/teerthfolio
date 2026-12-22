// Meridian, the gentleman who stops noon. He walks in on a dam at midnight, shuts his watch, and the falling water hangs as
// glass in a negative world. He squares the moment, flicks away the one cable of four that was never needed, and lets time go.
import * as M from "../cast/meridian.js";
import * as D from "../cast/meridian-set.js";
import * as W from "../cast/meridian-flank.js";
import { act, burst, clamp, inCubic, outBack, outCubic, ramp, shake, smooth, twos } from "../fx.js";
import { mix, mixc } from "../painter.js";

export const dur = 17.6;
export const fps = 24;
const PUP = [642, 572]; // the pup in the plates
const STOP = 6.42, GO = 13.8, FLICK = 12.0;
const SNAP = FLICK + 0.125; // the cable bows for three frames, then parts
const FALL = GO + 1 / 12; // two drawn impact frames, then the water goes
// the flick's contact: where the middle finger crosses the red cable, and the hand placed so that it does
const HIT = [500, 300];
const HAND = (() => { const [px, py] = M.tip("flick", 0.5, "middle"), c = Math.cos(0.75) * 2.2, n = Math.sin(0.75) * 2.2; return [HIT[0] - (-px * c - py * n), HIT[1] - (-px * n + py * c)]; })();
const HITS = [[2.3, 20], [6.3, 16], [6.42, 26, 0.3], [9.86, 14], [SNAP, 32, 0.24], [GO, 34, 0.45], [GO + 0.3, 24, 0.35], [GO + 0.6, 16, 0.25]];
// one count of a surviving cable
const bell = (x) => (x < 0 ? 0 : Math.min(1, x * 30) * Math.exp(-x * 8));
const counted = (t, t0, gap = 0.15) => [0, 1, 2].map((i) => bell(t - t0 - i * gap));
const warn = (t) => 0.6 + 0.4 * Math.sin(t * 13);

// the water's own clock, and the reach of the stopped moment
const water = (t) => (t < STOP ? t : t < GO ? STOP : STOP + (t - GO) * 2.3);
// two frames of impact, then the ring crosses the frame in nine
const reach = (t) => (t < STOP + 1 / 12 ? 0 : t < GO ? 1500 * ramp(STOP + 1 / 12, STOP + 0.46, t) : 0);
const still = (t) => reach(t) > 500;
// the moon's hand is held at noon; when time runs it lurches past, and stays past
const lurch = (t) => (t < GO ? 0 : 0.52 * outBack(ramp(GO + 0.125, GO + 0.45, t)));
const acted = (P, t, o, draw) => P.with(act(t, o), draw);
const actor = (P, t, f, keys, draw, snap = 3.5, o) => acted(P, t, { x: f.x, foot: f.y, top: f.y - f.h, keys, snap, ...o }, draw);
// a point of the figure's sheet (640, 700 at its feet) where it falls in the frame
const onFig = (f, px, py) => [f.x + ((px - 640) * f.h) / 668, f.y + ((py + 26 - 700) * f.h) / 668];
// the fastest drawing of a swing: the arc the glove has just travelled
const smear = (P, pts, w, col = "#d8142a") => { P.line(pts, pts.map((_, i) => (w * i) / (pts.length - 1)), col, { ink: M.INK, wob: 0 }); P.line(pts.map(([x, y]) => [x + w * 0.12, y - w * 0.16]), [0, w * 0.22, 0], "#ffd9d0", { wob: 0 }); };
const rings = (P, x, y, age, R, sq = 1) => { if (age < 0 || age > 0.3) return; for (const [k, w] of [[1, 9], [0.6, 6]]) { const r = 6 + R * k * outCubic(age / 0.3), v = w * (1 - age / 0.3); P.line(ring(x, y, r, r * sq), [v, v], "#ffffff", { ink: M.INK, wob: 0 }); } };
// the pup's pale coat, shut eyes and whiskers over the shared head: how much of the pup is in the face
function pupFace(P, hx, hy, hs, pup, coat = "#dfe6f4") {
  if (pup <= 0.02) return;
  P.fill(ring(hx, hy + 8 * hs, 156 * hs, 162 * hs, 24), { col: coat, a1: pup, wob: 0 });
  P.fill(ring(hx, hy + 26 * hs, 24 * hs, 16 * hs, 12), { col: M.INK, a1: pup, wob: 0 });
  for (const u of [-1, 1]) for (const [a, b] of [[40, 16], [58, 62]]) P.line([[hx + u * 62 * hs, hy + a * hs], [hx + u * 122 * hs, hy + (a + b - 40) * hs], [hx + u * 190 * hs, hy + (a + b - 26) * hs]], [7 * hs, 6 * hs, 0], M.INK, { a1: pup });
  for (const u of [-1, 1]) P.fill(ring(hx + u * 96 * hs, hy + 30 * hs, 30 * hs, 16 * hs, 12), { col: "#f2a9c4", a1: pup * 0.8, wob: 0 });
  for (const u of [-1, 1]) P.line([[hx + u * 82 * hs, hy - 30 * hs], [hx + u * 58 * hs, hy - 12 * hs], [hx + u * 34 * hs, hy - 30 * hs]], [1, 12 * hs, 1], M.INK, { a1: pup });
}
// the edge between two drawings of him, climbing or falling: what is below it, and above it
const cutAt = (x, h, edge, sag = 0.085) => {
  const arc = Array.from({ length: 13 }, (_, j) => [x - h * 0.3 + (j / 12) * h * 0.6, edge + h * sag * Math.sin((j / 12) * 3.1416), 1]);
  return { arc, below: [[-600, edge, 1], ...arc, [1880, edge, 1], [1880, 1400, 1], [-600, 1400, 1]], above: [[-600, -600, 1], [1880, -600, 1], [1880, edge, 1], ...[...arc].reverse(), [-600, edge, 1]] };
};

// cr: the wall's crest; moon: [x, y, r]; surge: seconds since the wall of water let go
function night(F, t, { moon = [640, 190, 170], cr = 400, cam = {}, at = [640, 380] } = {}) {
  F.sky("DAM", { t: water(t), k: reach(t), a: [at[0], at[1], 0], aa: lurch(t), b: [moon[0], moon[1], moon[2], cr], ...cam });
}
const ring = (x, y, r, ry = r, n = 48) => Array.from({ length: n + 1 }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// a painter that leaves one region alone. The region is in sheet px, whatever rig is drawing
const sparing = (P, region) => {
  const r = P.put(region).r, mark = () => { P.queue.at(-1).cut = r; };
  return { fill: (pts, o) => { P.fill(pts, o); mark(); }, line: (pts, w, col, o) => { const n = P.queue.length; P.line(pts, w, col, o); if (P.queue.length > n) mark(); }, with: (fn, draw) => P.with(fn, draw) };
};
const outside = (x, y, r) => [[-3000, -3000], [4300, -3000], [4300, 3700], [-3000, 3700], [-3000, -3000], ...ring(x, y, r, r, 72), [-3000, -3000]];
// the set as it is, and again as its own negative inside the ring
const turning = (P, t, x, y, draw) => {
  const r = reach(t);
  if (r < 1400) draw(P, false);
  if (r > 0) draw(sparing(P, outside(x, y, r)), true);
  if (r > 0 && r < 1400) for (const [dr, w, col] of [[0, 50, "#031a12"], [0, 36, "#f6fffa"], [-58, 12, "#f6fffa"], [-58, 3, "#031a12"]]) P.line(ring(x, y, Math.max(1, r + dr)), [w, w], col, { wob: 0 });
};
// an authored impact frame: a flat ground, lines from the watch, him as one shape with the watch and the red glove kept
const impact = (F, fig, hot, flip) => {
  const bg = flip ? "#eafff4" : "#02100a", fg = flip ? "#04201a" : "#f4fff8";
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.2832 + 0.1 * Math.sin(i * 7), r = 230 + 190 * ((i * 0.618) % 1), c = Math.cos(a), s = Math.sin(a); P.line([[hot[0] + c * r, hot[1] + s * r], [hot[0] + c * 1500, hot[1] + s * 1500]], [0, 6 + 34 * ((i * 0.37) % 1)], fg, { wob: 0 }); }
    M.figure(W.silhouette(P, fg, bg), { t: 6.4, ...fig, aura: 0 });
  });
  return { bloom: 0.1, vig: 0, grain: 0.02, bars: 0.08 };
};
const snapImpact = (F, ends, flip) => {
  const bg = flip ? "#eafff4" : "#02100a", fg = flip ? "#04201a" : "#f4fff8";
  F.cels((P) => {
    P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { col: bg, wob: 0 });
    for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.2832 + 0.1 * Math.sin(i * 7), r = 160 + 170 * ((i * 0.618) % 1), c = Math.cos(a), s = Math.sin(a); P.line([[HIT[0] + c * r, HIT[1] + s * r], [HIT[0] + c * 1500, HIT[1] + s * 1500]], [0, 5 + 30 * ((i * 0.37) % 1)], fg, { wob: 0 }); }
    // the two halves springing apart
    for (const [x, y] of ends) { const d = x < HIT[0] ? -1 : 1; D.rope(P, [[x, y], [(x + HIT[0]) / 2 + d * 30, (y + HIT[1]) / 2 + 60], [HIT[0] + d * 130, HIT[1] + 20], [HIT[0] + d * 90, HIT[1] - 70]], 20, false, true); D.fray(P, [HIT[0] + d * 90, HIT[1] - 70], -1.57 - d * 0.5, 20, "#d8142a", d + 3); }
    const star = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.2832, r = i % 2 ? 30 : 100 + 70 * ((i * 0.618) % 1); return [HIT[0] + Math.cos(a) * r, HIT[1] + Math.sin(a) * r, 1]; });
    P.fill(star, { col: [2.6, 2.3, 1.5], ink: M.INK, inkW: 8, wob: 0 });
    M.hand(P, { x: HAND[0] - 70, y: HAND[1] + 80, s: 2.3, rot: 0.96, mirror: -1, red: true, pose: "flick", flick: 1 });
  });
  return { bloom: 0.1, vig: 0, grain: 0.02, bars: 0.08 };
};
const mist = (F, t, y, a = 0.8, cam = {}) => F.sky("MIST", { t: water(t), a: still(t) ? "#e8f6ee" : "#4f9a7e", aa: a, b: [0, 0, y, 1.1], ...cam, blend: "over" });

// the wide set: four towers on the wall, the chain of three cables and the one that doubles it
const HEADS = [[84, 128], [372, 186], [908, 186], [1196, 128]];
function works(P, t, o = {}) {
  const { cr = 400, w = 6, cut = t - SNAP, fall = t - GO, mark = 0, lit = [] } = o, neg = still(t);
  HEADS.forEach(([x, y], i) => D.tower(P, x, cr + 6, y, i % 3 ? 27 : 36, neg));
  D.parapet(P, cr, neg);
  D.cables(P, { heads: HEADS, w, neg, cut, fall: Math.max(0, fall), twang: fall > 0 ? fall : 0, sag: [40, 46, 40, 215], mark, lit });
}
const hanging = (P, t, o = {}) => { if (t >= STOP) D.drops(P, { neg: still(t), fall: Math.max(0, t - GO), grow: outBack(ramp(STOP, STOP + 0.5, t)), ...o }); };

// ---- the shots, in order: [start, draw]
const SHOTS = [
  // the pup on its pier; the hour comes for it
  [0, (F, t) => {
    const k = smooth(0.35, 1.2, t), cam = { x: mix(640, PUP[0], k), y: mix(360, PUP[1] - 40, k), zoom: mix(1, 1.9, k) };
    F.sky("HOUR", { t, tex: F.plate(t), k: t > 0.45 ? 1 : 0, b: [PUP[0], PUP[1] + 30, mix(2100, 148, outCubic(ramp(0.45, 1.15, t))), 0], ...cam });
    F.cels((P) => D.dial(P, PUP[0], PUP[1] + 30, 150 * outBack(ramp(0.55, 1.0, t)), 9 * inCubic(t - 0.4), smooth(0.55, 0.8, t)), cam);
    return { bloom: 0.5 * k, vig: 0.5 * k, grain: 0.035 * k };
  }],
  // the change: the pup, drawn, stretches up into him while the chain winds round; his lines come on from the feet
  [1.2, (F, t) => {
    const grow = smooth(1.45, 1.96, t), turned = t >= 2.3, drawn = t >= 1.42;
    const cam = turned ? { x: 640, y: 360, zoom: mix(1.14, 1.02, outCubic((t - 2.3) * 2.5)) } : { x: PUP[0], y: mix(PUP[1] - 40, 360, smooth(1.35, 1.92, t)), zoom: mix(1.9, 1, smooth(1.35, 1.92, t)) };
    if (turned) {
      night(F, t, { moon: [640, 250, 215], cr: 520, cam });
      F.cels((P) => { D.parapet(P, 520, false); D.dial(P, 640, 690, 420, 0, 0.7); }, cam);
      // head bowed over the watch, one smear, both arms flung open, then down into his own pose
      const d = twos(t, 24), f = { x: 640, y: 716, h: 604 }, shut = t < 2.5;
      const arms = shut ? "gather" : t < 2.54 ? M.between("gather", "burst", 0.55) : t < 2.64 ? "burst" : M.between("burst", "power", outBack(ramp(2.6, 2.8, d)));
      F.cels((P) => {
        actor(P, t, f, [[2.2, 0, 0, 0], [2.3, 0, 0.09, 0], [2.5, -0.08, -0.03, -0.03], [2.68, -0.02, 0.02, 0.01]], () => M.figure(P, { t: twos(t), ...f, arms, stance: 1, expression: shut ? "calm" : "power", pitch: shut ? 0.22 : 0, wind: 2.2, flick: 0, lid: 1, aura: shut ? 0 : undefined, ...(shut && { open: 0 }) }), 5);
        if (t >= 2.5 && t < 2.54) for (const [a, b, c] of [[[676, 216], [778, 164], [862, 86]], [[604, 228], [504, 170], [420, 94]]]) smear(P, [onFig(f, ...a), onFig(f, ...b), onFig(f, ...c)], 30, a[0] > 640 ? "#d8142a" : "#eef4ea");
      }, cam);
      F.sky("SPEED", { t, a: "#dffff0", aa: 0.8 * (1 - ramp(2.4, 2.75, t)), b: [640, 300, 0.45, 0], blend: "over" });
    } else {
      F.sky("HOUR", { t, tex: F.plate(t), k: 1, b: [PUP[0], PUP[1] + 30, 148 + 130 * ramp(1.2, 2.3, t), drawn ? 1 : 0], ...cam });
      const x = 640, y = mix(PUP[1] + 40, 676, grow), h = mix(360, 580, grow);
      // he squashes as the chains take him, stretches up as the suit climbs, and settles
      const body = act(t, { x, foot: y, top: y - h, snap: 4.5, keys: [[1.2, 0, 0, 0], [1.4, 0, 0.11, 0], [1.66, 0.04, -0.07, -0.03], [1.95, -0.05, 0.05, 0.03], [2.16, 0, -0.02, 0]] });
      F.cels((P) => {
        D.dial(P, PUP[0], PUP[1] + 30, 150 + 130 * ramp(1.2, 2.3, t), 9 * inCubic(t - 0.4) * (1 - smooth(2.0, 2.25, t)), 1);
        // three closed loops of chain rise round him: the far half of each behind, the near half over him
        const loops = (front) => {
          const gone = smooth(2.12, 2.28, t);
          if (gone >= 1) return;
          for (let i = 0; i < 3; i++) {
            // each loop is whipped round whole in three frames, never as a stub
            if (t < 1.22 + i * 0.09) continue;
            const cy = mix(PUP[1] + 60 - i * 22, y - h * (0.1 + 0.27 * i), grow) - 60 * gone, rx = mix(128, h * (0.29 - 0.03 * i), grow) * (1 + 0.6 * gone), from = (front ? 0 : 3.1416) + 0.12 * Math.sin(t * 9 + i);
            // before the pup is drawn it is part of the plate, so the far half has to stop at its outline
            M.chain(front || drawn ? P : sparing(P, ring(646, 566, 48, 58, 32)), Array.from({ length: 19 }, (_, k) => [x + rx * Math.cos(from + (k / 18) * 3.1416), cy + rx * 0.24 * Math.sin(from + (k / 18) * 3.1416) * (i % 2 ? 1 : 1.2)]), (front ? 1 : 0.62) * mix(9, 13, grow));
          }
        };
        loops(false);
        if (drawn) P.with(body, () => {
          // the pup's shape rises into his; the suit is inked onto it from the feet up, behind the lowest loop
          // the edge of the suit is the lowest loop's own front arc, climbing him
          const k = grow, wipe = ramp(1.66, 2.16, t), edge = y + 30 - wipe * h * 0.84, H = M.headOf(x, y, h);
          const { arc, below, above } = cutAt(x, h, edge);
          // under the drawn head, the pup sits upright: a body and its belly, until his outline has grown over them
          if (k < 0.3) {
            P.fill(ring(647, 588, 34, 34, 24), { col: "#a6a8b4", ink: M.INK, inkW: 4.4, shade: "#7d818e", shadeW: 9, light: [-0.6, -0.8], wob: 0.4 });
            P.fill(ring(647, 597, 19, 21, 20), { col: "#c9c6c4", wob: 0.4 });
          }
          if (wipe < 1) M.morph(wipe > 0 ? sparing(P, below) : P, { k, x, y, h, col: mixc("#a6a8b4", "#8d8a93", smooth(1.5, 1.95, t)), t, flat: true, belly: true });
          if (wipe > 0) M.figure(wipe < 1 ? sparing(P, above) : P, { t: twos(t), x, y, h, arms: "walk", walk: 0, lid: 0, aura: 0 });
          if (wipe > 0 && wipe < 1) M.chain(P, arc, 13);
          if (t < 2.16) {
            const hx = mix(647, H.x, k), hy = mix(553, H.y, k), hs = mix(0.27, H.k, k), pup = 1 - smooth(1.5, 1.95, t);
            M.headAt(P, hx, hy, hs, { t, open: 0.95 * smooth(1.68, 1.92, t), hair: outBack(ramp(1.6, 2.0, t)), expression: "calm", glow: t > 1.85 ? 1.25 : 0.7 });
            // the pup's pale coat and shut eyes drain off the face as the gentleman comes up through them
            pupFace(P, hx, hy, hs, pup, "#a6a8b4");
          }
        });
        loops(true);
      }, cam);
    }
    return { flash: (turned && t < 2.38) ? 1 : t >= 1.4 && t < 1.48 ? 0.22 : 0, flashC: [0.9, 1, 0.95], neg: t >= 2.38 && t < 2.46 ? 1 : 0, bloom: turned ? 0.7 : 0.55, bars: 0.07 * ramp(1.2, 1.6, t), zoomBlur: turned ? 0.1 * Math.exp(-(t - 2.3) * 7) : 0.02 * grow };
  }],
  // the wall of water; he comes down the pier and does not hurry
  [2.8, (F, t) => {
    const u = ramp(2.8, 4.75, t), cam = { x: 640, y: mix(348, 368, u), zoom: mix(1.0, 1.05, u) }, k = u ** 1.4;
    const x = mix(612, 430, k), y = mix(622, 726, k), h = mix(292, 540, k);
    night(F, t, { moon: [700, 196, 158], cam });
    F.cels((P) => works(P, t, { mark: smooth(3.3, 3.5, t) * warn(t) * (1 - 0.6 * smooth(3.5, 3.65, t)), lit: counted(t, 3.6, 0.28).map((x) => x * 1.7) }), cam);
    mist(F, t, 660, 0.75, cam);
    F.cels((P) => { D.pier(P, 400, false); D.dial(P, x, y - 6, h * 0.3, 0, 0.35); }, cam);
    const step = (twos(t) - 2.8) * 0.95, bob = -12 * Math.abs(Math.sin(step * 6.2832)) * (0.4 + k);
    const d = twos(t), read = outBack(ramp(2.96, 3.2, d)) - smooth(3.55, 3.75, d), comb = outBack(ramp(4.1, 4.34, d)), up = smooth(3.62, 3.8, d) * (1 - smooth(4.05, 4.2, d));
    const f = { x: x + 9 * Math.sin(step * 6.2832), y: y + bob, h }, arms = comb > 0 ? M.between("walk", "hair", comb) : M.between("walk", "glance", read);
    F.cels((P) => actor(P, t, f, [[2.8, 0, 0, 0], [3.0, 0.05, 0.035, 0], [3.66, -0.07, -0.02, -0.03], [4.12, 0.07, 0.02, 0.04], [4.45, 0.02, 0.04, -0.03]], () => M.figure(P, { t: d, ...f, arms, stance: 0, walk: step, swing: 2.6, lean: 0.045 * Math.sin(step * 6.2832), whip: 12, expression: up > 0.5 ? "power" : "calm", yaw: -0.3 * read + 0.34 * up, pitch: 0.2 * read - 0.16 * up, roll: -0.09 * comb, ...((comb > 0.6) && { open: 0 }) })), cam);
    return { bloom: 0.8, bars: 0.08 };
  }],
  // low on the boards, he comes at us: one foot down on its shadow, the other in the air
  [4.75, (F, t) => {
    const d = twos(t), u = t - 4.75, cam = { x: 640, y: 596 - 8 * u, zoom: 2.45 + 0.35 * u, roll: -0.05 };
    night(F, t, { moon: [1000, 150, 120], cr: 300, cam: { x: 640, y: 360, zoom: 1.45 } });
    F.cels((P) => D.pier(P, 440, false), cam);
    mist(F, t, 600, 0.45, cam);
    const walk = (d - 4.75) * 1.15 + 0.62, f = { x: 640, y: 700 - 16 * Math.abs(Math.sin(walk * 6.2832)), h: 668 };
    F.cels((P) => actor(P, t, f, [[4.6, 0, 0, 0], [4.75, 0.035, 0, 0.035], [5.08, -0.035, 0.03, -0.045], [5.5, 0.035, 0.03, 0.045]], () => M.figure(P, { t: d, ...f, arms: "walk", walk, high: 2, swing: 2.4, lid: 0, aura: 0, wind: 2 })), cam);
    F.cels((P) => { for (const [t0, x] of [[5.08, 678], [5.52, 602]]) { const a = t - t0; rings(P, x, 722, a, 110, 0.22); if (a >= 0) burst(P, a * 1.6, x, 716, 14, 150, "#c8f7dc", t0 * 10); } }, cam);
    F.cels((P) => { D.drops(P, { n: 30, seed: 8, box: [0, ((t * 900) % 500) - 100, 1280, ((t * 900) % 500) + 300], r: 4 }); }, { x: 640, y: 360, zoom: 1 });
    return { bloom: 0.6, bars: 0.1 };
  }],
  // the watch, and a thumb. It clicks shut
  [5.6, (F, t) => {
    const d = twos(t, 24), lid = 1 - inCubic(ramp(6.05, 6.3, d)), z = mix(1.0, 1.1, outCubic((t - 5.6) / 0.7)) + (t > 6.3 ? 0.06 : 0), cam = { x: 648, y: 370, zoom: z, roll: -0.05 };
    night(F, t, { moon: [870, 230, 270], cr: 560, cam: { x: 640, y: 360, zoom: 1.5 } });
    const press = d < 6.05 ? -outBack(ramp(5.74, 5.98, d)) : mix(-1, 1, inCubic(ramp(6.04, 6.26, d)));
    F.cels((P) => acted(P, t, { x: 640, foot: 860, top: 240, snap: 4.5, keys: [[5.5, 0, 0, 0], [5.62, 0.02, 0.03, 0], [5.82, -0.07, -0.035, 0], [6.3, 0.09, 0.075, 0], [6.4, 0.02, 0.01, 0]] }, () => {
      P.fill([[220, 990, 1], [330, 660], [520, 640], [760, 680], [820, 990, 1]], { col: "#0d3b27", col2: "#051e14", grad: [500, 650, 560, 780], hard: 0.6, ink: M.INK, inkW: 8, tex: 0.3, rim: M.RIM, rimW: 14 });
      M.hand(P, { x: 640, y: 690, s: 3.05, pose: "hold", press, lid, time: 11.9 + 0.1 * ramp(5.6, 6.3, d), glow: 1 + 0.5 * ramp(6.3, 6.4, t), t: d });
      M.chain(P, [[880, 420], [990, 500], [960, 640], [1100, 760]], 30);
    }), cam);
    F.sky("SPEED", { t, a: "#e8fff4", aa: t >= 6.3 ? 0.9 : 0, b: [648, 420, 0.5, 0], blend: "over" });
    return { bloom: 0.7, bars: 0.1, flash: t >= 6.3 && t < 6.36 ? 0.85 : 0, flashC: [0.9, 1, 0.95] };
  }],
  // everything stops: two drawn frames, the ring out from the watch, and he keeps walking through what it has turned
  [STOP, (F, t) => {
    const d = twos(t), u = ramp(STOP, 7.95, t), x = mix(230, 370, ramp(STOP, 7.95, d)), fig = { x, y: 654, h: 540, arms: "walk", walk: 0.25 + (d - STOP) * 0.85, lid: 0 };
    const s = fig.h / 668, hot = [x - 62 * s, fig.y - 402 * s];
    if (t < STOP + 1 / 12) return impact(F, { ...fig, walk: 0.25, x: 230, arms: t < STOP + 1 / 24 ? "gather" : "burst", stance: 1 }, [230 - 62 * s, hot[1]], t >= STOP + 1 / 24);
    night(F, t, { moon: [300, 170, 140], cr: 600, at: hot });
    F.cels((P) => turning(P, t, hot[0], hot[1], (Q, neg) => {
      Q.with((a, b) => [1280 - a + 14 * u, b], () => { W.flank(Q, { neg, glass: true, front: () => 0.86, t: water(t), cable: { mark: smooth(7.2, 7.4, t) * warn(t) } }); W.quay(Q, neg); });
      D.drops(Q, { n: 44, seed: 3, box: [0, 80, 800, 560], r: 7, neg, grow: outBack(ramp(STOP, STOP + 0.5, t)) });
    }));
    const blink = t > 7.46 && t < 7.6;
    const reachUp = outBack(ramp(7.04, 7.24, d)) - smooth(7.62, 7.86, d), arms = d < 6.95 ? M.between("burst", "walk", smooth(6.55, 6.92, d)) : M.between("walk", "tap", reachUp);
    F.cels((P) => {
      actor(P, t, fig, [[6.42, -0.1, -0.02, 0], [6.7, 0.02, 0.03, 0], [6.96, -0.06, 0.05, -0.03], [7.14, 0.12, -0.02, 0.03], [7.62, 0, 0.02, 0]], () => M.figure(P, { t: d, ...fig, arms, stance: 0, expression: t > 7.1 ? "power" : "calm", yaw: 0.3 * smooth(6.95, 7.25, d) - 0.12, pitch: -0.12 * reachUp, aura: 0, ...(blink && { open: 0 }) }));
      // the drop rings like a glass where he touches it
      rings(P, ...onFig(fig, 884, 70), t - 7.24, 90);
    });
    // the near drops hang in front of him, and slide past faster than he does
    F.cels((P) => { D.drops(P, { n: 5, seed: 71, box: [20, 120, 300, 640], r: 24, neg: still(t) }); D.drops(P, { n: 6, seed: 17, box: [700, 160, 1000, 680], r: 26, neg: still(t) }); }, { x: mix(600, 700, u), y: 360, zoom: 1.04 });
    return { bloom: 0.35, knee: 1.15, bars: 0.08, zoomBlur: 0.08 * Math.exp(-(t - STOP - 1 / 12) * 8) };
  }],
  // from behind and a little to one side: he walks past the hanging drops, round the moment
  [7.95, (F, t) => {
    const u = smooth(7.95, 9.2, t), cam = { x: mix(590, 700, u), y: 360, zoom: 1.04 }, far = { x: mix(720, 560, u), y: 340, zoom: 1.14 };
    night(F, t, { moon: [860, 200, 190], cr: 430, cam: far });
    F.cels((P) => { works(P, t, { cr: 430 }); hanging(P, t, { n: 40, seed: 5, box: [100, 120, 1400, 660], r: 8 }); }, far);
    const step = twos(t), go = ramp(7.95, 9.2, step), x = mix(300, 860, go), bob = -13 * Math.abs(Math.cos(step * 5.2)), sc = 0.47 - 0.025 * go;
    F.cels((P) => {
      P.fill([[-300, 606, 1], [1600, 606, 1], [1600, 900, 1], [-300, 900, 1]], { col: "#bfdccd", col2: "#e8f6ee", grad: [640, 606, 640, 690], hard: 0.4, ink: M.INK, inkW: 6, tex: 0.4 });
      for (const [y, w] of [[622, 3], [650, 4], [694, 6]]) P.line([[-300, y], [1600, y]], [w, w], "#2a6a52");
      for (let i = -3; i < 18; i++) P.line([[i * 96 + 30, 650], [(i * 96 + 30 - 640) * 1.5 + 640, 790]], [2, 5], "#2a6a52");
    }, cam);
    const turn = outBack(ramp(8.4, 8.66, step)) - smooth(8.96, 9.16, step);
    F.cels((P) => { hanging(P, t, { n: 8, seed: 91, box: [300, 60, 1900, 560], r: 22 }); }, { x: mix(400, 1100, u), y: 360, zoom: 1.12 });
    F.cels((P) => P.with(M.place(x, 239 + bob + 20 * go, sc, 0), () => P.with((a, b) => [a - 640, b - 360], () => acted(P, t, { x: 640, foot: 1300, top: 100, snap: 3.5, keys: [[7.95, 0, 0, 0], [8.1, 0.04, 0.01, 0.02], [8.32, -0.05, 0.035, -0.02], [8.55, 0.06, -0.01, 0.03], [9.0, -0.02, 0.02, -0.02]] }, () => { const Q = M.inked(P, sc); D.back(Q, { t: step, turn }); D.rearArms(Q, step); }))), cam);
    return { bloom: 0.3, knee: 1.15, bars: 0.08 };
  }],
  // one tower of the moment hangs crooked. He steps to it, and as his hand turns it comes round to true
  [9.2, (F, t) => {
    const d = twos(t), fix = outBack(ramp(9.62, 10.12, d)), lean = 0.16 * (1 - fix), come = ramp(9.2, 9.68, d), cam = { x: 640, y: 352, zoom: 1.02 + 0.04 * ramp(9.2, 10.35, t) };
    const base = [330, 880], turn = (x, y) => { const c = Math.cos(lean), s = Math.sin(lean), u = x - base[0], v = y - base[1]; return [base[0] + c * u - s * v, base[1] + s * u + c * v]; };
    night(F, t, { moon: [640, 190, 150], cr: 430, cam });
    F.cels((P) => {
      D.tower(P, 40, 436, 150, 30, true); D.tower(P, 1220, 436, 150, 30, true); D.parapet(P, 430, true);
      D.cables(P, { heads: [[40, 150], turn(330, 96), [930, 190], [1220, 150]], w: 8, neg: true, cut: -1, sag: [30, 50, 30, 190], mark: warn(t) });
      P.with(turn, () => D.tower(P, base[0], base[1], 96, 68, true));
      rings(P, 330, 430, t - 10.1, 190, 0.3);
      hanging(P, t, { n: 46, seed: 12, box: [-60, 80, 1340, 660], r: 8 });
    }, cam);
    // he measures it with tilted hands, draws them in, throws them out to it, and wrenches them level with it
    const gather = smooth(9.36, 9.54, d), throwOut = outBack(ramp(9.56, 9.68, d)), done = outBack(ramp(10.12, 10.26, d));
    const f = { x: mix(1040, 850, come), y: 768, h: 660 };
    F.cels((P) => hanging(P, t, { n: 6, seed: 57, box: [620, 80, 1240, 640], r: 26 }), { x: mix(560, 760, come), y: 360, zoom: 1.08 });
    F.cels((P) => actor(P, t, f, [[9.2, 0.02, 0, 0], [9.42, 0.09, 0.09, 0.03], [9.64, -0.13, -0.02, -0.04], [9.86, 0.06, 0.05, 0.03], [10.14, -0.02, -0.03, 0]], () => { M.figure(P, { t: d, ...f, arms: "straighten", expression: fix > 0.5 ? "power" : "calm", yaw: -0.28 * (1 - 0.5 * fix), walk: come < 1 ? (d - 9.2) * 1.9 + 0.1 : 0, stance: 0.4, tilt: 0.55 * gather * (1 - fix), close: 0.45 * gather * (1 - throwOut) - 0.12 * done, pose: "open", wpose: "open", roll: 0.14 * (1 - fix) * gather, aura: 0, wind: 2 });
      if (d > 9.56 && d < 9.62) for (const [pts, col] of [[[[712, 226], [752, 238], [786, 262]], "#d8142a"], [[[560, 130], [536, 108], [512, 94]], "#eef4ea"]]) smear(P, pts.map((p) => onFig(f, ...p)), 34, col);
      // no lag or flap out at the hands: across one glove it squeezes the palm to an edge
    }, 5, { lag: 0, wind: 0 }), cam);
    // the glints where it locks into true
    F.cels((P) => { const a = t - 10.1; if (a > 0 && a < 0.25) for (const [x, y] of [[330, 96], [276, 640], [384, 640]]) for (const [dx, dy] of [[1, 0], [0, 1]]) P.line([[x - dx * 110 * (1 - a), y - dy * 110 * (1 - a)], [x + dx * 110 * (1 - a), y + dy * 110 * (1 - a)]], [0, 18 * (1 - a * 3.6), 0], "#ffffff", { ink: M.INK, wob: 0 }); }, cam);
    return { bloom: 0.35, knee: 1.15, bars: 0.08 };
  }],

  [10.35, (F, t) => {
    const u = ramp(10.35, 11.25, t), tilt = smooth(10.82, 11.15, t), cam = { x: 640 + 8 * u, y: mix(212, 250, tilt), zoom: mix(mix(3.7, 4.2, outCubic(u)), 3.3, tilt), roll: 0.04 - 0.05 * tilt }, blink = t > 10.62 && t < 10.74;
    night(F, t, { moon: [640, 200, 190], cr: 520, cam: { x: 640, y: 260, zoom: 1.7 } });
    const cock = outBack(ramp(10.82, 11.06, twos(t, 24)));
    F.cels((P) => acted(P, t, { x: 640, foot: 900, top: 40, snap: 3.5, keys: [[10.2, 0, 0, 0], [10.35, 0, 0.02, 0], [10.56, 0.02, -0.012, 0], [10.84, -0.05, 0.015, 0]] }, () => M.bust(P, { t: twos(t), expression: "power", open: blink ? 0 : 0.66 + 0.14 * cock, smile: cock, wind: 3.5, brow: -1 - 3 * cock, lift: 1 + cock, roll: -0.1 * cock, glow: 0.3 * ramp(10.6, 11.0, t), aura: 0, look: [mix(0, 4.5, smooth(10.7, 10.85, twos(t, 24))), 0] })), cam);
    return { bloom: 0.55, knee: 1.1, bars: 0.14 - 0.05 * tilt };
  }],
  // four cables, the spare one marked red. The middle finger snaps off the thumb through it, and it parts
  [11.25, (F, t) => {
    const a = t - FLICK, cut = t - SNAP, d = twos(t, 24), cam = { x: 640 + 14 * ramp(11.25, 12.85, t), y: 360, zoom: mix(1.02, 1.09, ramp(11.25, FLICK, t)) - 0.07 * outCubic(cut * 3), roll: -0.03 };
    const heads = [[130, 170], [480, 110], [870, 125], [1200, 165]], neg = still(t);
    // four drawings from loaded to snapped; before them the finger strains against the thumb
    const flick = ramp(FLICK - 0.084, FLICK + 0.084, d), load = smooth(11.76, 11.9, t) * (1 - flick) * (1 + 0.3 * Math.sin(t * 75));
    const nail = (f) => M.place(HAND[0], HAND[1], 2.2, 0.75, -1)(...M.tip("flick", f, "middle"));
    const [ax, ay] = nail(Math.max(0.5, flick)), [ex, ey] = nail(1), on = a >= -0.01;
    if (cut >= 0 && cut < 1 / 12) return snapImpact(F, [heads[0], heads[2]], cut >= 1 / 24);
    night(F, t, { moon: [1080, 330, 190], cr: 600, cam: { x: 640, y: 360, zoom: 1.15 } });
    F.cels((P) => {
      heads.forEach(([x, y], i) => D.tower(P, x, 610, y, i % 3 ? 34 : 42, neg)); D.parapet(P, 600, neg);
      D.cables(P, { heads, w: 14, neg, cut, at: 0.5, sag: [34, 30, 34, 153], mark: cut < 0 ? warn(t) : 1, bow: on ? HIT[1] - ay : 0, bowX: on ? ax - HIT[0] : 0, lit: counted(t, 12.38) });
      hanging(P, t, { n: 24, seed: 33, box: [0, 100, 1280, 700], r: 8 });
    }, cam);
    // behind the glove: the shards, then two drawings of spikes out of the point of contact
    F.cels((P) => { if (a >= 0 && a < 0.6) { burst(P, a, ex, ey, 30, 560, "#f4fff8", 5); if (a < 0.25) for (const [r, w] of [[330, 14], [190, 9]]) P.line(ring(ex, ey, r * outCubic(a * 5) + 8), [w * (1 - a * 4), w * (1 - a * 4)], "#ffffff", { ink: M.INK, wob: 0 }); } }, cam);
    F.cels((P) => {
      const n = Math.floor((cut - 1 / 12) * 12 + 1e-6);
      if (n < 0 || n > 1) return;
      for (let i = 0; i < 11; i++) {
        const q = (i / 11) * 6.2832 + 0.2 + 0.18 * Math.sin(i * 5), c = Math.cos(q), s = Math.sin(q), r0 = n ? 190 : 80, r1 = r0 + (n ? 120 : 250) * (0.6 + 0.4 * ((i * 0.618) % 1)), w = n ? 10 : 24;
        P.fill([[HIT[0] + c * r0 - s * w, HIT[1] + s * r0 + c * w, 1], [HIT[0] + c * r1, HIT[1] + s * r1, 1], [HIT[0] + c * r0 + s * w, HIT[1] + s * r0 - c * w, 1], [HIT[0] + c * (r0 - 30), HIT[1] + s * (r0 - 30), 1]], { col: "#ffffff", ink: M.INK, inkW: 5, wob: 0 });
      }
    }, cam);
    F.cels((P) => {
      // wound back before the flick (and home again on the frame of contact), thrown through after it, then drifting back
      const cock = smooth(11.66, 11.86, d) * (1 - ramp(11.9, FLICK, d)), thru = outBack(ramp(FLICK, FLICK + 0.2, d)) - 0.7 * smooth(12.45, 12.8, d);
      const x = HAND[0] + 5 * load - 90 * cock + 80 * thru, y = HAND[1] + 7 * load + 70 * cock - 52 * thru + 300 * (1 - outCubic(ramp(11.25, 11.65, d))), rot = 0.75 - 0.34 * cock + 0.3 * thru;
      const q = M.tube([[-220, 880], [x - 190 - 40 * cock + 50 * thru, y + 200 - 60 * cock + 20 * thru], [x - 20, y + 22]], [330, 220, 128], 0);
      // the sweep of the whole glove, one drawing at its fastest
      if (t >= FLICK - 0.042 && t < FLICK + 0.042) smear(P, [[HAND[0] - 240, HAND[1] + 190], [HAND[0] - 190, HAND[1] + 40], [HAND[0] - 40, HAND[1] - 40], [x + 40, y - 90]], 90);
      P.fill(q, { col: "#0d3b27", col2: "#051e14", grad: [0, 600, 160, 760], hard: 0.6, ink: M.INK, inkW: 9, tex: 0.3, rim: M.RIM, rimW: 16, rimDir: [0.4, -0.9] });
      P.line([[-190, 830], [x - 180, y + 150], [x - 50, y + 30]], [6, 10, 3], "#21704a", { clip: q });
      M.hand(P, { x, y, s: 2.2, rot, mirror: -1, red: true, pose: "flick", flick, load });
      // the smear of the nail along its arc
      if (flick > 0 && a < 0.14) P.line([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => nail(flick * k)), [0, 3, 7, 12, 18, 2], "#f4fff8", { ink: M.INK, wob: 0 });
    }, cam);
    F.sky("SPEED", { t, a: "#04241a", aa: cut >= 0 ? 0.8 * (1 - ramp(0.05, 0.4, cut)) : 0, b: [ex, ey, 0.45, 0], blend: "over" });
    return { flash: a >= 0 && a < 0.042 ? 0.25 : 0, flashC: [0.9, 1, 0.95], bloom: 0.35, knee: 1.15, bars: 0.08 };
  }],
  // low under him, the three that hold counted over his head; the watch opens; everything happens at once
  [12.85, (F, t) => {
    const a = t - GO, open = t >= 13.45 && t < GO, d = twos(t, 24);
    if (open) {
      const cam = { x: 648, y: 350, zoom: mix(1.05, 1.18, ramp(13.45, GO, t)), roll: 0.05 }, sw = 26 * Math.sin((t - 13.45) * 12);
      night(F, t, { moon: [870, 230, 270], cr: 560, cam: { x: 640, y: 360, zoom: 1.5 } });
      F.cels((P) => acted(P, t, { x: 640, foot: 860, top: 240, snap: 4.5, keys: [[13.3, 0, 0.05, 0], [13.45, 0.03, 0.07, 0], [13.57, -0.1, -0.04, 0], [13.72, 0.02, 0, 0]] }, () => { M.hand(P, { x: 640, y: 690, s: 3.05, pose: "hold", press: mix(1, -0.8, outCubic(ramp(13.52, 13.64, d))), lid: outBack(ramp(13.54, 13.72, d)), time: 12, glow: 1 + 1.4 * ramp(13.62, 13.8, t), t: d }); M.chain(P, [[880, 420], [990 + sw, 500], [960 + sw * 1.6, 640], [1100 + sw, 760]], 30); }), cam);
      return { bloom: 0.8, knee: 1.1, bars: 0.1 };
    }
    if (a < 0) {
      const u = ramp(12.85, 13.45, t), cam = { x: mix(610, 640, u), y: mix(372, 352, u), zoom: mix(1.02, 1.1, u), roll: -0.035 };
      night(F, t, { moon: [1060, 170, 120], cr: 600, cam });
      F.cels((P) => { W.flank(P, { neg: true, glass: true, front: () => 1, t: water(t), cable: { only: "three", w: 11, lit: counted(t, 12.95) } }); W.quay(P, true); }, cam);
      // the spare, parted: each half hangs from its own tower, swinging, its red ends sprung
      F.cels((P) => {
        for (const [i, len, dx] of [[0, 390, 90], [2, 220, -46]]) {
          const [hx, hy] = W.heads[i], sw = 20 * Math.sin((t - 12.85) * 5 + i);
          const pts = Array.from({ length: 12 }, (_, j) => { const v = j / 11; return [hx + (dx + sw) * v * v, hy + len * v]; });
          D.rope(P, pts, 13, true, true);
          D.fray(P, pts[11], Math.atan2(pts[11][1] - pts[10][1], pts[11][0] - pts[10][0]), 17, "#d8142a", i + 5);
        }
      }, cam);
      F.cels((P) => D.drops(P, { n: 34, seed: 3, box: [0, 60, 1280, 660], r: 7, neg: true }), cam);
      const d2 = twos(t), blink = t > 13.17 && t < 13.27;
      const lift = outBack(ramp(12.9, 13.1, d)), draw = smooth(13.22, 13.38, d), f = { x: 1030, y: 690, h: 520 };
      F.cels((P) => actor(P, t, f, [[12.7, 0, 0, 0], [12.95, -0.06, 0, -0.03], [13.22, 0.05, 0.09, 0.02]], () => M.figure(P, { t: d2 * 1.6, ...f, arms: draw > 0 ? M.between("glance", "gather", draw) : M.between("walk", "glance", lift), stance: 1, walk: 0, lid: 1 - draw, wind: 3, aura: 0, lean: -0.05 + 0.012 * Math.sin(t * 4), expression: "power", whip: 14, yaw: -0.3 + 0.12 * draw, pitch: 0.2 * lift, ...((blink || draw > 0.7) && { open: 0 }) }), 4.5), cam);
      return { bloom: 0.3, knee: 1.15, bars: 0.1 };
    }
    // low along the wall: two drawn frames, then every fall drops off the crest and bursts, and the red cable lands
    const fig = { x: 1000, y: 668, h: 500 }, look = { expression: "power", flick: 1, lid: 1, stance: 1 };
    if (t < FALL) return impact(F, { ...fig, ...look, arms: "gather", open: 0.7, x: 700, y: 760, h: 640 }, [700 - 30 * 640 / 668, 760 - 440 * 640 / 668], t >= GO + 1 / 24);
    const b = t - FALL, cam = { x: 640, y: 356, zoom: 1.02 + 0.07 * outCubic(b / 0.9), roll: -0.035 }, start = (i) => i * 0.04;
    night(F, t, { moon: [640, 170, 150], cr: 600, cam });
    F.cels((P) => {
      W.flank(P, { front: (i) => clamp((b - start(i)) / 0.3) ** 1.5, since: (i) => b - start(i) - 0.28, t: water(t), cable: { only: "three", lit: counted(t, 13.95, 0.2) } });
      W.quay(P, false);
    }, cam);
    F.cels((P) => {
      // the severed length: from its insulator, whipping down to slap the quay
      const k = inCubic(b / 0.34), slap = b > 0.34 ? 34 * Math.sin((b - 0.34) * 40) * Math.exp(-(b - 0.34) * 7) : 0, [hx, hy] = W.heads[0];
      const fly = [[hx, hy], [hx + 190, hy - 10], [hx + 400, hy + 90], [hx + 530, hy + 60], [hx + 560, hy + 180], [hx + 650, hy + 210]];
      const lie = [[hx, hy], [hx + 190, 170], [hx + 70, 340], [hx + 250, 450], [hx + 440, 610], [hx + 560, 590]];
      const pts = fly.map(([x, y], i) => [mix(x, lie[i][0], k), mix(y, lie[i][1], k) + slap * Math.sin(i * 1.9) * (i ? 1 : 0)]);
      D.rope(P, pts, 13, false, true);
      D.fray(P, pts[5], Math.atan2(pts[5][1] - pts[4][1], pts[5][0] - pts[4][0]), 13, "#d8142a", 5);
      W.crown(P, hx + 450, 628, 120, b - 0.34, 55);
    }, cam);
    F.cels((P) => { if (b < 0.5) for (let i = 4; i >= 0; i--) { const z = 0.05 + i * 0.95, s = 1 / (1 + z * 0.52), g = outCubic(clamp((b - i * 0.025) / 0.22)), thin = 1 - smooth(0.24, 0.5, b); if (g <= 0) continue;
      for (const [dz, up, out, w] of [[-0.22, 1.4, 330, 46], [0.02, 1.62, 470, 78], [0.24, 1.3, 270, 40]]) { const pts = [W.at(z + dz, 1.0, 20), W.at(z + dz, mix(1.0, up, g), out * 0.45 * g), W.at(z + dz, mix(1.0, up * 0.86, g), out * g), W.at(z + dz, mix(1.0, 0.55, g * g), out * 1.25 * g)];
        P.line(pts, [w * 0.3 * s, w * s * thin, w * 0.8 * s * thin, 0], "#f4fffa", { ink: M.INK, wob: 2 }); P.line(pts.map(([x, y]) => [x + 8 * s, y + 16 * s]), [0, w * 0.34 * s * thin, w * 0.26 * s * thin, 0], "#8fe0bf", { wob: 2 }); }
      burst(P, b - i * 0.025, ...W.at(z, 1.12, 160), 12, 340 * s, "#f4fffa", 40 + i * 13); } }, cam);
    // every gate at once: walls of white thrown back up as each fall lands
    F.cels((P) => { for (let i = 0; i < 5; i++) { const z = 0.05 + i * 0.95, s = 1 / (1 + z * 0.52), [sx, sy] = W.at(z, 0, 170); W.crown(P, sx, sy + 10, 330 * s, (b - start(i) - 0.27) * 0.8, 11 + i * 29); } }, cam);
    const arms = b < 0.05 ? M.between("gather", "burst", 0.55) : b < 0.55 ? "burst" : M.between("burst", "power", smooth(0.55, 0.75, d - FALL));
    F.cels((P) => {
      D.dial(P, fig.x, fig.y, 160, 6 * b, 0.6);
      actor(P, t, fig, [[13.7, 0, 0.11, 0], [FALL, -0.13, -0.035, -0.04], [14.12, -0.05, 0.015, 0.02], [14.45, -0.08, 0.04, -0.02]], () => M.figure(P, { t: twos(t), ...fig, ...look, arms, wind: 2 + 3 * Math.exp(-b * 2), aura: 0, yaw: -0.16, pitch: -0.1, whip: 46 * Math.exp(-b), aw: [50, 41, 33] }), 4.5, { lag: 0, wind: 0 });
      if (b < 0.05) for (const [a, m, c] of [[[668, 224], [800, 190], [868, 84]], [[612, 236], [480, 196], [414, 92]]]) smear(P, [onFig(fig, ...a), onFig(fig, ...m), onFig(fig, ...c)], 26, a[0] > 640 ? "#d8142a" : "#eef4ea");
    }, cam);
    // water thrown past the lens
    F.cels((P) => { W.crown(P, 90, 684, 180, b - 0.36, 77); W.crown(P, 1220, 678, 140, b - 0.5, 93); D.drops(P, { n: 22, seed: 19, box: [0, -420 + b * 900, 1280, 260 + b * 900], r: 11 }); }, cam);
    F.sky("SPEED", { t, a: "#e8fff4", aa: 0.55 * (1 - ramp(0.1, 0.5, b)), b: [700, 420, 0.8, 0], blend: "over" });
    return { flash: b < 0.042 ? 0.2 : 0, flashC: [0.9, 1, 0.95], bloom: 0.45, knee: 1.05, bars: 0.08, zoomBlur: 0.025 * Math.exp(-b * 6) };
  }],
  // after. Three cables hold; he smiles, the watch stays open, and the water keeps coming
  [14.75, (F, t) => {
    const u = ramp(14.75, 15.65, t), cam = { x: 640 + 30 * u, y: mix(352, 332, u), zoom: mix(1.04, 1.2, u), roll: 0.05 };
    const back = { x: 640, y: 350, zoom: mix(1.04, 1.1, u) };
    night(F, t, { moon: [330, 190, 165], cr: 440, cam: back });
    F.cels((P) => works(P, t, { cr: 440, w: 8, fall: 3 }), back);
    mist(F, t, 640, 0.85);
    const d = twos(t), blink = t > 15.03 && t < 15.17, smile = smooth(14.95, 15.4, d);
    // the hand drops to gather, sweeps up in one smear and pops past its mark
    const dip = smooth(14.78, 14.92, d), up = outBack(ramp(14.96, 15.2, d));
    const red = [mix(mix(790, 780, dip), 862, up), mix(mix(600, 690, dip), 452, up), mix(mix(0.62, 1.1, dip), 0.22, up)];
    F.cels((P) => P.with((x, y) => [x + 185, y + 36], () => acted(P, t, { x: 640, foot: 900, top: 60, snap: 3.5, keys: [[14.6, 0, 0, 0], [14.78, 0.035, 0.04, 0], [14.98, -0.055, -0.012, 0], [15.3, -0.02, 0.012, 0]] }, () => {
      M.bust(P, { t: d, arms: "both", red, pose: up > 0.4 ? "three" : "relaxed", wy: -26 * up + 30 * dip * (1 - up), wr: -0.12 * up, yaw: -0.24 + 0.09 * u, roll: -0.07 + 0.2 * smile + 0.02 * Math.sin(t * 6), smile, breath: 7, wind: 5, lid: 0.86 + 0.14 * Math.cos((d - 14.75) * 9), lift: 1, look: [mix(-4, 1, smooth(14.9, 15.1, t)), 1], ...(blink && { open: 0 }) });
      if (t >= 15.0 && t < 15.05) smear(P, [[800, 700], [900, 620], [880, 500]], 70);
    })), cam);
    F.cels((P) => D.drops(P, { n: 30, seed: 47, box: [0, ((t * 800) % 600) - 200, 1280, ((t * 800) % 600) + 300], r: 4, fall: 0.12 }), cam);
    return { bloom: 0.75, bars: 0.08 };
  }],
  // daylight on the pier. The gentleman is a shape, the shape is small, and on the flash it is the pup
  [15.65, (F, t) => {
    const a = t - 15.65, SWAP = 0.85, pull = smooth(0.25, 0.74, a), cam = { x: mix(PUP[0], 640, pull), y: mix(PUP[1] - 150, 360, pull), zoom: mix(1.55, 1, pull) };
    const tex = F.plate(Math.max(0, a - 0.6)), there = a >= SWAP;
    // until the swap the plate has no pup in it: there is never more than one of him
    if (there) F.sky("PLATE", { t, tex, aa: 0, ...cam });
    else F.sky("HOUR", { t, tex, k: 0, b: [PUP[0], PUP[1] + 30, 0, 1], ...cam });
    const k = smooth(0.42, SWAP - 0.04, a), y = mix(PUP[1] + 56, PUP[1] + 40, k), h = mix(441, 330, k), d = twos(t, 24);
    if (!there) F.cels((P) => D.dial(P, PUP[0], PUP[1] + 40, mix(230, 70, k), -9 * a * a, 1 - smooth(0.5, SWAP, a), "#1f8a66"), cam);
    if (!there) F.cels((P) => P.with(act(t, { x: PUP[0], foot: y, top: y - h, snap: 4.5, keys: [[15.55, 0, 0, 0], [15.72, 0.02, 0.09, 0], [15.98, -0.03, -0.02, 0], [16.22, 0, 0.1, 0], [16.4, 0, -0.04, 0]] }), () => {
      // above the edge he is already the seal; below it, still the suit
      const wipe = ramp(0.12, 0.46, a), edge = mix(y - h * 1.12, y + 40, wipe), c = cutAt(PUP[0], h, edge, 0.17);
      if (wipe > 0) {
        const bare = k > 0 ? P : sparing(P, c.below);
        M.morph(bare, { k: 1 - k, x: PUP[0], y, h, col: mixc("#8d8a93", "#dfe6f4", smooth(0.3, 1, k)), t: d, belly: true, open: 0.9 * (1 - smooth(0.05, 0.45, k)), hair: 1 - smooth(0, 0.5, k) });
        const H = M.headOf(PUP[0], y, h);
        pupFace(P, mix(647, H.x, 1 - k), mix(553, H.y, 1 - k), mix(0.27, H.k, 1 - k), smooth(0.25, 0.75, k));
      }
      if (wipe < 1) M.figure(wipe > 0 ? sparing(P, c.above) : P, { t: twos(t), x: PUP[0], y, h, arms: a < 0.12 ? "gather" : "walk", walk: 0, lid: 0, aura: 0, noArms: edge + h * 0.12 > y - h * 0.66, ...(a < 0.3 && { open: 0 }), pitch: a < 0.3 ? 0.2 : 0 });
      // the water the suit was made of, spilling off the edge
      if (wipe > 0 && wipe < 1) { P.line(c.arc, [6, 16, 6], "#dcf6ea", { ink: M.INK, wob: 1.4 }); D.drops(P, { n: 30, seed: 29, box: [PUP[0] - h * 0.34, edge - 6, PUP[0] + h * 0.34, edge + 40], r: 6.5, fall: a * 0.3 }); }
      // the last drawings are the plate's own pup: its blue flippers, muzzle, blush and halo, where the plate has them
      const on = smooth(0.9, 1, k);
      if (on <= 0) return;
      for (const q of [[[618, 570], [602, 573], [587, 575]], [[661, 584], [672, 600], [680, 615]]]) { P.line(q, [13, 14, 7], M.INK, { a1: on }); P.line(q, [9, 10, 3.5], "#4f86b4", { a1: on }); }
      P.fill(ring(649, 562, 11, 6, 12), { col: "#e8c9a0", a1: on, wob: 0 });
      P.fill(ring(649, 556, 3.6, 2.6, 8), { col: M.INK, a1: on, wob: 0 });
      for (const u of [-1, 1]) P.fill(ring(649 + u * 22, 560, 6, 3.6, 10), { col: "#f2a9c4", a1: on, wob: 0 });
      P.line(ring(653, 502, 19, 7, 24), [4.5, 4.5], "#de86ee", { a1: on, wob: 0 });
    }), cam);
    // the last of the stopped water falls through the daylight
    if (a < 1.0) F.cels((P) => D.drops(P, { n: 34, seed: 63, box: [200, 40, 1080, 600], r: 8 * (1 - ramp(0.5, 1.0, a)), fall: a * 0.6 + 0.01 }), cam);
    // two frames of light at the cut and two at the swap, never a white still
    const rest = 1 - smooth(0.45, 1.1, a), pop = a >= SWAP - 0.02 && a < SWAP + 0.03 ? 0.32 : a >= SWAP + 0.03 && a < SWAP + 0.07 ? 0.12 : 0;
    return { flash: Math.max(a < 1 / 24 ? 0.85 : a < 1 / 12 ? 0.4 : 0, pop), flashC: [0.92, 1, 0.96], bloom: 0.8 * rest, vig: 0, grain: 0.03 * rest, fringe: 0, sat: 1, knee: 1.05 };
  }],
];

export const load = async (F) => { F.shader("DAM", D.DAM); F.shader("HOUR", D.HOUR); await F.loadPlates("pr-tensorflow-124410"); };
export function draw(F, t) {
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t + 1e-6) i--;
  F.begin();
  F.jolt = t > 15.65 ? [0, 0] : shake(t, HITS);
  F.end({ t, ...SHOTS[i][1](F, t) });
}
