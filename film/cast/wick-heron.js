// The smoke heron: the giant that nothing can hold. Native units: feet at (0, 0), 1000 tall from the feet to the crest, beak to
// the left. One solid near-black bird with a lit edge; only the ends of it are smoke, so that it reads at any size.
import { curve, mix } from "../painter.js";
import { GLOW, HOT, glow, hash, place, ring, scaled, sway } from "./wick-kit.js";

const INK = "#010302";
const SMOKE = { core: "#020604", base: "#050d09", lit: "#1d3a22", rim: "#b4ee30", mist: "#3c7a1c" };

const NECK = [[-90, -490], [-222, -590], [-208, -690], [-88, -766], [-60, -856], [-146, -918]];
const NECK_W = [200, 108, 78, 68, 66, 78];
const BODY = [[-196, -480], [-130, -570], [0, -606], [140, -584], [290, -500], [420, -400], [540, -290, 1], [380, -340], [240, -312], [80, -310], [-70, -340], [-164, -400]];
// hip, the backward joint, the foot
const LEGS = [[[10, -350], [96, -196], [26, -8]], [[130, -360], [232, -200], [176, -10]]];
// each wing raised: the leading edge from the shoulder to the tip, then the long feathers as tip and notch
const WINGS = {
  near: {
    root: [40, -520],
    edge: [[-30, -540], [90, -720], [250, -872], [460, -972], [760, -1040]],
    trail: [[640, -930], [792, -880], [600, -830], [712, -736], [528, -720], [610, -620], [440, -630], [486, -520], [330, -556], [330, -450], [190, -480]],
  },
  far: {
    root: [20, -560],
    edge: [[-40, -580], [-20, -790], [50, -960], [190, -1150]],
    trail: [[196, -1010], [330, -1046], [240, -906], [366, -908], [240, -806], [330, -764], [196, -726], [220, -640], [110, -650]],
  },
};
// lowered, a wing swings back along the body and closes up
const fold = (w, raise, spread) => ([x, y, c]) => {
  const [ox, oy] = w.root, a = (1 - raise) * spread, k = mix(0.72, 1, raise), co = Math.cos(a), s = Math.sin(a), dx = (x - ox) * k, dy = (y - oy) * k;
  return [ox + dx * co - dy * s, oy + dx * s + dy * co, c];
};
const wingShape = (w, raise, spread, t = 0) => {
  const f = fold(w, raise, spread);
  return { edge: w.edge.map(f), tips: w.trail.map(([x, y], i) => { const [X, Y] = f([x, y]), tip = i % 2 === 1; return tip ? [X + sway(t, i, 3), Y + sway(t, i + 4, 3.4), 1] : [X, Y, 1]; }) };
};
const SPREAD = { near: 1.1, far: 1.45 };

// a ragged end of smoke: it leaves (x, y) along the angle a and curls over, thinning to nothing
function tendril(P, x, y, a, len, w, t, i, al) {
  const turn = (i % 2 ? 1 : -1) * (3.4 + 0.6 * Math.sin(t * 2.3 + i)), q = [[x, y]];
  let X = x, Y = y;
  for (let j = 1; j <= 12; j++) {
    const v = j / 12, th = a + turn * v * v + 0.22 * Math.sin(t * 4 + i + v * 5);
    X += (Math.cos(th) * len) / 12; Y += (Math.sin(th) * len) / 12;
    q.push([X, Y]);
  }
  P.line(q, [w, w * 0.5, w * 0.24, 0], SMOKE.base, { a1: al, wob: 5 });
  P.line(q.slice(3), [0, w * 0.13, 0], SMOKE.rim, { a1: 0.75 * al, wob: 3 });
  const life = (t * 0.8 + hash(i * 7)) % 1;
  glow(P, X + 40 * life * Math.cos(a), Y - 60 * life, 26 * (1 - life) + 8, 1, SMOKE.base, { add: 0, a1: 0.9 * (1 - life) * al });
}

function wing(P, name, { t, raise, rim, a }) {
  const w = WINGS[name], { edge, tips } = wingShape(w, raise, SPREAD[name], t), far = name === "far";
  const q = [...edge.slice(0, -1), [...edge[edge.length - 1].slice(0, 2), 1], ...tips];
  P.fill(q, { col: far ? "#0a1a0e" : SMOKE.base, col2: SMOKE.core, grad: [...edge[2].slice(0, 2), ...w.root], hard: 0.5, jag: 16, ink: INK, inkW: 6, rim, rimW: far ? 9 : 15, rimDir: far ? [-0.9, -0.3] : [-0.5, -0.85], tex: 0.3, wob: 7 });
  // one line of coverts under the arm, and a parting at the root of each long feather
  const [ox, oy] = w.root, inner = edge.map(([x, y]) => [mix(x, ox, 0.3) + 20, mix(y, oy, 0.3) + 22]);
  P.line(inner, [0, 13, 11, 6, 0], SMOKE.lit, { clip: q });
  for (let i = 2; i < tips.length - 1; i += 2) {
    const [nx, ny] = tips[i];
    P.line([[nx, ny], [mix(nx, ox, 0.22), mix(ny, oy, 0.22)], [mix(nx, ox, 0.42) - 8, mix(ny, oy, 0.42) - 6]], [9, 5, 0], SMOKE.lit, { clip: q });
  }
  for (let i = 1; i < tips.length; i += 2) {
    const [x, y] = tips[i];
    tendril(P, x - (x - ox) * 0.06, y - (y - oy) * 0.06, Math.atan2(y - oy, x - ox) + 0.15, 130 + 80 * hash(i + (far ? 20 : 3)), 34, t, i + (far ? 9 : 0), a);
  }
  const tip = edge[edge.length - 1];
  tendril(P, tip[0] - 14, tip[1] + 8, Math.atan2(tip[1] - edge[edge.length - 2][1], tip[0] - edge[edge.length - 2][0]), 190, 36, t, far ? 31 : 32, a);
}

function leg(P, [hip, knee, foot], { rim }, i) {
  const col = i ? "#0a1a0e" : SMOKE.core;
  P.line([hip, knee, foot], [56, 26, 20], INK);
  P.line([hip, knee, foot], [44, 17, 12], col);
  P.line([hip, knee, foot].map(([x, y]) => [x - 9, y - 2]), [10, 6, 3], rim, { a1: i ? 0.55 : 0.95 });
  P.fill(ring(knee[0], knee[1], 17, 17, 10), { col, ink: INK, inkW: 5, rim, rimW: 6, rimDir: [-0.9, -0.3] });
  for (const [dx, dy] of [[-92, 6], [-58, 20], [58, 10]]) {
    const q = [[foot[0], foot[1] - 4], [foot[0] + dx * 0.5, foot[1] + dy * 0.4 - 8], [foot[0] + dx, foot[1] + dy]];
    P.line(q, [22, 13, 0], INK);
    P.line(q, [13, 7, 0], col);
    P.line(q.map(([x, y]) => [x, y - 5]), [5, 3, 0], rim, { a1: i ? 0.5 : 0.9 });
  }
}

const gape = [-214, -912];
const lowered = (open) => ([x, y, c]) => { const a = -open * 0.42, dx = x - gape[0], dy = y - gape[1], co = Math.cos(a), s = Math.sin(a); return [gape[0] + dx * co - dy * s, gape[1] + dx * s + dy * co, c]; };
const SKULL = [[-92, -922], [-112, -960], [-160, -980], [-212, -972], [-252, -944, 1], [-214, -912, 1], [-184, -884], [-136, -878], [-102, -894]];
const UPPER = [[-252, -944, 1], [-350, -916], [-500, -852, 1], [-352, -886], [-214, -912, 1]];
const LOWER = [[-214, -912, 1], [-340, -884], [-480, -846, 1], [-330, -852], [-184, -884, 1]];

function head(P, { beak, eye, t, rim }) {
  // two crest plumes streaming back
  for (const [i, q] of [[0, [[-130, -962], [-30, -1002], [80, -990], [172, -938]]], [1, [[-118, -940], [-24, -948], [54, -916], [108, -856]]]]) {
    const s = q.map(([x, y], j) => [x, y + sway(t, i + j, j * 2.4)]);
    P.line(s, [34, 22, 12, 0], INK);
    P.line(s, [24, 15, 7, 0], SMOKE.base);
    P.line(s.map(([x, y]) => [x, y - 8]), [0, 6, 3, 0], rim);
  }
  const bill = { col: SMOKE.base, ink: INK, inkW: 5, rim, rimW: 9 };
  if (beak > 0.05) P.fill([[-214, -912, 1], [-350, -880], lowered(beak)([-430, -856]), [-200, -886]], { col: "#2f5c10" });
  P.fill(LOWER.map(lowered(beak)), { ...bill, rimDir: [-0.2, 1] });
  P.fill(SKULL, { ...bill, col2: SMOKE.core, grad: [-170, -960, -170, -900], hard: 0.6, rimW: 13, rimDir: [-0.3, -0.95] });
  P.fill(UPPER, { ...bill, rimDir: [-0.3, -0.95] });
  P.line([[-240, -930], [-350, -898], [-470, -860]], [7, 5, 0], SMOKE.lit);
  P.line(LOWER.slice(0, 3).map(lowered(beak)), [6, 6, 2], GLOW, { a1: 0.9 });
  // the eye in its black stripe
  P.fill([[-262, -936], [-204, -962], [-108, -958], [-44, -978, 1], [-122, -926], [-204, -920]], { col: "#000000" });
  glow(P, -206, -942, 62, 0.3 * eye);
  P.fill([[-246, -934, 1], [-206, -958], [-170, -948, 1], [-204, -926]], { col: GLOW, ink: INK, inkW: 5 });
  P.fill([[-228, -938, 1], [-204, -951], [-186, -945, 1], [-206, -934]], { col: HOT });
  P.line([[-212, -946], [-204, -940]], [9, 9], INK);
  P.line([[-178, -948], [-92, -972 + sway(t, 3)], [6, -962 + sway(t, 5, 2)]], [8, 5, 0], GLOW, { add: 1, soft: 4, a1: 0.55 * eye });
}

const neckSpine = (t, strain) => NECK.map(([x, y], i) => [x + (i && i < 5 ? sway(t, i, 1.4 * strain) : 0), y]);
// the neck as points along its drawn spine, each with its share u of the length and its half width
function neckRun(t, strain, bind = []) {
  const c = curve(neckSpine(t, strain), false, 10), len = [0];
  for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
  return c.map(([x, y], i) => {
    const u = len[i] / len[len.length - 1], s = u * (NECK_W.length - 1), k = Math.min(NECK_W.length - 2, Math.floor(s));
    let w = mix(NECK_W[k], NECK_W[k + 1], s - k);
    for (const [at, amt] of bind) w *= 1 - amt * Math.exp(-(((u - at) / 0.045) ** 2));
    return { x, y, u, half: w / 2 };
  });
}
function neckOutline(run) {
  const L = [], R = [];
  run.forEach((p, i) => {
    const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    L.push([p.x + nx * p.half, p.y + ny * p.half]); R.push([p.x - nx * p.half, p.y - ny * p.half]);
  });
  return [...L, ...R.reverse()];
}
/** The drawn neck at share u of its length (0 at the chest): where its middle is, which way it runs, its half width before any ring. */
export function neckAt(u, { t = 0, strain = 1 } = {}) {
  const run = neckRun(t, strain);
  let i = run.findIndex((p) => p.u >= u);
  i = Math.max(1, i < 0 ? run.length - 1 : i);
  const a = run[i - 1], b = run[i];
  return { x: b.x, y: b.y, ang: Math.atan2(b.y - a.y, b.x - a.x), half: b.half };
}

/** Its flat outlines, native units, with the wings at `raise`: what the chain has to go round, and what a silhouette is made of. */
export function outline(raise = 1) {
  const wings = ["near", "far"].map((n) => { const s = wingShape(WINGS[n], raise, SPREAD[n]); return [...s.edge, ...s.tips]; });
  return [BODY, neckOutline(neckRun(0, 0)), SKULL, UPPER, LOWER, ...wings];
}

const air = (P, a) => {
  P.fill(ring(60, -640, 660, 560, 24), { col: SMOKE.mist, a1: 0.7 * a, soft: 430, wob: 30 });
  P.fill(ring(-250, -860, 380, 280, 20), { col: SMOKE.mist, a1: 0.55 * a, soft: 250, wob: 20 });
};
/** The air behind the heron, one step lighter than the night so that black reads on black. heron() lays it down itself (mist);
    a shot that puts something between the two calls this first and passes mist: 0. */
export const heronAir = (P, { x = 640, y = 700, h = 640, a = 1 } = {}) => P.with(place(x, y, h / 1000), () => scaled(P, h / 1000, () => air(P, a)));

/** Head and neck alone, as one flat shape with its beak open: what thrashes inside the lantern. The eye is on (0, 0), k native to px. */
export function bust(P, x, y, k, { ang = 0, col = "#04100a", clip } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = ([u, v]) => { const dx = (u + 243) * k, dy = (v + 935) * k; return [x + dx * c - dy * s, y + dx * s + dy * c]; };
  const big = ([u, v, corner]) => [-128 + (u + 128) * 1.34, -915 + (v + 915) * 1.34, corner];
  const hang = (q) => q.map((p) => { const [X, Y] = at(p); return [X, Y, p[2]]; });
  const run = neckRun(0, 0).filter((p) => p.u > 0.36);
  for (const q of [neckOutline(run), SKULL.map(big), UPPER.map(big), LOWER.map(lowered(0.9)).map(big)]) P.fill(hang(q), { col, clip, wob: 0.4 });
  P.fill(hang([[-246, -934, 1], [-206, -958], [-170, -948, 1], [-204, -926]].map(big)), { col: GLOW, clip, wob: 0 });
}

/** The heron standing with its feet at (x, y), h sheet px tall. Options: t (the smoke drifts), flip (beak to the right), wing
    0..1 (folded .. raised), beak 0..1 (shriek), eye (glow, 0..2), smoke 0..1 (how much drifts about it), a (a whole-body alpha
    for dissolving), strain (how hard the neck pulls), bind ([[u, amount]] where rings pinch the neck), rim (colour of the light on it). */
export function heron(P, { x = 640, y = 700, h = 640, t = 0, flip = false, wing: raise = 1, beak = 0, eye = 1, smoke = 1, a = 1, strain = 1, bind = [], mist = 1, rim = SMOKE.rim } = {}) {
  const k = h / 1000, o = { t, raise, beak, eye, rim, a: a * smoke }, at = place(x, y, k);
  P.with(flip ? (px, py) => at(-px, py) : at, () => scaled(P, k, () => {
    const own = P.fill;
    if (a < 1) P.fill = (q, f = {}) => own.call(P, q, { ...f, a1: (f.a1 ?? 1) * a, inkA: a });
    try {
      if (mist > 0) air(P, mist * a);
      wing(P, "far", o);
      leg(P, LEGS[1], o, 1);
      for (let i = 0; i < 4; i++) tendril(P, 470 - 26 * i, -330 + 14 * (i % 2) - 6 * i, 0.55 - 0.34 * i, 210 + 90 * hash(i), 52, t, i + 50, o.a);
      P.fill(BODY, { col: SMOKE.base, col2: SMOKE.core, grad: [0, -520, 0, -350], hard: 0.6, jag: 26, ink: INK, inkW: 7, rim, rimW: 16, rimDir: [-0.5, -0.85], tex: 0.3, wob: 6 });
      leg(P, LEGS[0], o, 0);
      const run = neckRun(t, strain, bind), neck = neckOutline(run);
      P.fill(neck, { col: SMOKE.base, col2: SMOKE.core, grad: [-220, -600, -60, -600], hard: 0.6, jag: 12, ink: INK, inkW: 6, rim, rimW: 14, rimDir: [-0.95, -0.2], tex: 0.3 });
      // feathers hanging from the foot of the neck
      for (let i = 0; i < 4; i++) { const q = [[-190 + 46 * i, -520 + 18 * i], [-214 + 52 * i + sway(t, i), -440 + 26 * i], [-196 + 58 * i + sway(t, i + 2, 2), -370 + 30 * i]]; P.line(q, [30, 17, 0], INK); P.line(q.map(([px, py]) => [px - 6, py]), [0, 6, 0], rim, { a1: 0.75 }); }
      wing(P, "near", o);
      P.with((px, py) => [-128 + (px + 128) * 1.34, -915 + (py + 915) * 1.34, 1.34], () => head(P, o));
      // smoke rising off the feet
      for (let i = 0; i < 6; i++) tendril(P, -40 + 46 * i, -6, -1.9 + 0.22 * i, 90 + 90 * hash(i + 60), 40, t, i + 70, o.a * 0.85);
    } finally { P.fill = own; }
  }));
}

// where the silhouette begins and ends at height y
function span(shapes, y) {
  let lo = 1e9, hi = -1e9;
  for (const q of shapes) for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [ax, ay] = q[j], [bx, by] = q[i];
    if ((ay > y) === (by > y)) continue;
    const x = ax + ((y - ay) / (by - ay)) * (bx - ax);
    lo = Math.min(lo, x); hi = Math.max(hi, x);
  }
  return lo > hi ? [-80, 80] : [lo, hi];
}
const TURNS = 6, LOW = -340, HIGH = -830;
// centre and radius of each half turn, taken from the outline and smoothed so that the run never kinks
function turns(raise, squeeze) {
  const shapes = outline(raise), raw = Array.from({ length: TURNS + 1 }, (_, n) => {
    const y = mix(LOW, HIGH, n / TURNS), [a, b] = span(shapes, y), [c, d] = span(shapes, y - 36), [e, f] = span(shapes, y + 36), lo = Math.min(a, c, e), hi = Math.max(b, d, f);
    return [(lo + hi) / 2, ((hi - lo) / 2) * 1.14 * squeeze + 36];
  });
  return raw.map((r, i) => [0, 1].map((j) => (r[j] * 2 + (raw[i - 1] ?? r)[j] + (raw[i + 1] ?? r)[j]) / 4));
}
const at = (list, s) => { const k = Math.min(list.length - 2, Math.floor(s)), f = s - k; return [mix(list[k][0], list[k + 1][0], f), mix(list[k][1], list[k + 1][1], f)]; };
/** The path that winds the heron, in sheet px, for chain(): one run climbing in turns that follow the width of the outline at each
    height, [[x, y, z]] with z >= 0 in front of it. It begins behind the bird, so the only end to be seen is the running one. */
export function coil(x, y, h, { squeeze = 1, raise = 1 } = {}) {
  const k = h / 1000, list = turns(raise, squeeze), out = [];
  for (let i = 0; i <= TURNS * 40; i++) {
    const s = i / 40, th = s * 6.2832 - 1.5708, [c, r] = at(list, s);
    out.push([x + (c + r * Math.cos(th)) * k, y + (mix(LOW, HIGH, s / TURNS) + r * 0.23 * Math.sin(th) + r * 0.11 * Math.cos(th) * (Math.floor(s) % 2 ? 1 : -1) * Math.sin(Math.PI * (s % 1))) * k, Math.sin(th) || 0.01]);
  }
  return out;
}
/** A warp for P.with: pulls the outline in where the turns cross it, by `bite` 0..1. */
export const pinch = (x, y, h, bite = 1, { squeeze = 1, raise = 1 } = {}) => {
  const k = h / 1000, list = turns(raise, squeeze);
  const bands = Array.from({ length: TURNS }, (_, n) => { const [c, r] = at(list, n + 0.5); return [y + (mix(LOW, HIGH, (n + 0.5) / TURNS) + r * 0.23) * k, x + c * k]; });
  return (px, py) => {
    let X = px;
    for (const [by, cx] of bands) { const d = (py - by) / (30 * k); if (Math.abs(d) < 1) X = cx + (X - cx) * (1 - 0.14 * bite * (1 - d * d)); }
    return [X, py];
  };
};

export const HERON_SILHOUETTE = [...outline(1), ...LEGS.map((q) => [...q.map(([x, y]) => [x - 16, y]), ...[...q].reverse().map(([x, y]) => [x + 16, y])])];
