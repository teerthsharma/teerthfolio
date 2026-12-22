// The dam seen low along its face, for the two hits: the hanging moment and the release. Bays run away to the right, each
// with its pier, its tower and its fall; the near ones are huge and the far ones small.
import { clamp, hash, outCubic } from "../fx.js";
import { mix } from "../painter.js";
import * as D from "./meridian-set.js";
import { INK, RED, SILVER } from "./meridian-hands.js";

const V = [1210, 468]; // where the wall runs to
const depth = (z) => 1 / (1 + z * 0.52);
// z: along the wall in bays; h: 0 at the water, 1 at the crest; out: how far off the face, toward us
export const at = (z, h, out = 0) => {
  const s = depth(z);
  return [V[0] + (-V[0]) * s + out * s * 0.75, V[1] + (mix(700, 86, h) - V[1]) * s + out * s * 0.34];
};
const C = (p) => [p[0], p[1], 1];
const ZS = [-0.45, 0.45, 1.35, 2.3, 3.4, 4.7, 6.4, 9];

const tones = (neg) => neg
  ? { wall: "#cfe4d9", wall2: "#86ab9a", seam: "#4d7866", pier: "#eef8f1", side: "#6d9484", cap: "#ffffff", back: "#3c8a6c", mid: "#7cc4a5", hi: "#f4fffa", line: "#05291d" }
  : { wall: "#123a2e", wall2: "#061d17", seam: "#02100c", pier: "#1d5441", side: "#04140f", cap: "#6fc39d", back: "#2f8a6b", mid: "#8fe0bf", hi: "#f4fffa", line: "#031a12" };

// a head of white water: round lobes, each two tones, the back ones first
export function boil(P, x, y, R, age, seed = 0, neg = false) {
  const g = outCubic(age * 3.2);
  if (age < 0 || g < 0.05 || R < 6) return;
  const T = tones(neg);
  const lobes = Array.from({ length: 16 }, (_, i) => {
    const u = hash(i + seed) - 0.5, v = hash(i + seed + 31), back = 1 - i / 16;
    const r = R * g * (0.13 + 0.24 * v * v + 0.08 * (1 - back)) * (1 - Math.abs(u) * 0.6), cx = x + u * R * 2.3 * g, cy = y - r * 0.3 - back * back * R * 0.9 * g * (1 - Math.abs(u)) + 4 * Math.sin(age * 9 + i);
    return { r, cx, cy, q: Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 6.2832, b = 0.86 + 0.3 * hash(seed + i * 17 + k); return [cx + Math.cos(a) * r * b * 1.15, cy + Math.sin(a) * r * b]; }) };
  });
  for (const l of lobes) P.fill(l.q, { col: T.hi, ink: T.line, inkW: 6 + R * 0.02, wob: 2.4 });
  lobes.forEach(({ q, r, cx, cy }, i) => {
    P.fill(q, { col: T.hi, shade: T.mid, shadeW: r * 0.55, light: [-0.3, -0.95], tex: 0.2, wob: 2.4 });
    if (i % 3 === 1) P.line([[cx - r * 0.65, cy + r * 0.15], [cx - r * 0.15, cy + r * 0.5], [cx + r * 0.55, cy + r * 0.2]], [0, r * 0.09, 0], T.back, { wob: 1 });
  });
  // what is thrown clear of the heap: round, and no two alike
  for (let i = 0; i < 14; i++) {
    const a = 0.35 + 2.44 * hash(i + seed + 71), d = R * g * (0.95 + 1.0 * hash(i + seed + 72)), px = x + Math.cos(a) * d * 1.15, py = y - Math.sin(a) * d * 0.9 + 190 * age * age, r = R * (0.012 + 0.05 * hash(i + seed + 73) ** 2);
    P.fill(Array.from({ length: 8 }, (_, k) => [px + r * Math.cos(k / 1.27) * (1 + 0.4 * hash(i + k)), py + r * Math.sin(k / 1.27) * 1.2]), { col: T.hi, ink: T.line, inkW: 2, wob: 1 });
  }
}

// one fall off the crest between two piers. front: 0 at the lip, 1 landed. glass: it hangs, and the wall shows through
function fall(P, z0, z1, front, o) {
  const { i, neg, glass, t } = o, T = tones(neg), s = depth((z0 + z1) / 2), N = 9;
  if (front <= 0.01) return;
  const arc = (h) => 150 * (1 - h) ** 0.6; // the sheet leaves the face as it falls
  const edge = (z) => Array.from({ length: 6 }, (_, k) => { const h = 1 - (k / 5) * front; return at(z, h, arc(h)); });
  // the bottom: tongues of unequal length, leading
  const tongues = Array.from({ length: N }, (_, k) => {
    const u = k / (N - 1), z = mix(z0, z1, u), h = 1 - front * (k % 2 ? 0.7 + 0.18 * hash(i * 7 + k) : 0.92 + 0.14 * hash(i * 11 + k));
    return at(z, Math.max(-0.02, h), arc(Math.max(0, h)));
  });
  const L = edge(z0), R = edge(z1);
  const q = [C(L[0]), ...L.slice(1, -1), ...tongues, ...R.slice(1, -1).reverse(), C(R[0]), at((z0 + z1) / 2, 1.04, 0)];
  P.fill(q, glass
    ? { col: neg ? "#4f9f80" : "#3b9777", a1: 0.8, ink: T.line, inkW: 2 + 4 * s, wob: 0.5 }
    : { col: T.back, col2: "#0c4634", grad: [...at(z0, 0.2), ...at(z0, 0.9)], hard: 0.5, ink: T.line, inkW: 2 + 5 * s, wob: 1.4 });
  const on = { clip: q };
  if (glass) {
    // the masonry behind, seen shifted by the curve of the water
    for (let k = 1; k < 9; k++) P.line([at(z0, k / 9 - 0.035, 12), at((z0 + z1) / 2, k / 9 + 0.02, 40), at(z1, k / 9 - 0.035, 12)], [3 * s, 3 * s], T.seam, { ...on, a1: 0.55, wob: 0 });
    // long unbroken glints
    for (const [u, w] of [[0.14, 17], [0.22, 5], [0.63, 4], [0.86, 10]]) P.line(Array.from({ length: 7 }, (_, k) => { const h = 0.98 - (k / 6) * front * 0.92; return at(mix(z0, z1, u), h, arc(h)); }), [0, w * s, w * s * 0.7, 0], T.hi, { ...on, wob: 0 });
  } else {
    // streaks sliding down the sheet
    for (let k = 0; k < 11; k++) {
      const u = hash(i * 23 + k), h = 1 - ((hash(i * 29 + k) + t * 2.6) % 1), len = 0.18 + 0.3 * hash(i + k * 3), w = (7 + 30 * hash(i * 5 + k) ** 2) * s;
      const q2 = [h + len, h + len * 0.5, h].map((v) => at(mix(z0, z1, u), Math.min(1, v), arc(clamp(v))));
      P.line(q2, [0, w, 0], k % 3 ? T.mid : T.hi, { ...on, wob: 1 });
    }
  }
  // the white lip where it breaks over the crest
  P.line([at(z0, 1), at((z0 + z1) / 2, 1.055, 16), at(z1, 1)], [6 * s, 20 * s, 6 * s], T.line);
  P.line([at(z0, 1), at((z0 + z1) / 2, 1.055, 16), at(z1, 1)], [3 * s, 13 * s, 3 * s], T.hi);
  // ribbons still joined to the hanging edge
  if (glass) for (let k = 1; k < N - 1; k += 2) {
    const [x, y] = tongues[k], w = (10 + 22 * hash(i * 13 + k)) * s, len = (24 + 80 * hash(i * 17 + k)) * s;
    const r = [[x - w, y - 14 * s, 1], [x + w, y - 14 * s, 1], [x + w * 0.24, y + len * 0.45], [x + w * 0.42, y + len * 0.85], [x, y + len], [x - w * 0.42, y + len * 0.85], [x - w * 0.24, y + len * 0.45]];
    P.fill(r, { col: T.mid, ink: T.line, inkW: 1.5 + 2 * s, wob: 0.4 });
    P.line([[x - w * 0.4, y - 4 * s], [x - w * 0.1, y + len * 0.6]], [0, w * 0.4, 0], T.hi, { clip: r, wob: 0 });
  }
}

function pier(P, z, o) {
  const { neg } = o, T = tones(neg), s = depth(z), w = 0.13;
  const face = [C(at(z - w, 1.04, 40)), C(at(z + w, 1.04, 40)), C(at(z + w, -0.05, 120)), C(at(z - w, -0.05, 120))];
  const side = [C(at(z + w, 1.04, 40)), C(at(z + w * 1.9, 1.04, 0)), C(at(z + w * 1.9, -0.05, 0)), C(at(z + w, -0.05, 120))];
  P.fill(side, { col: T.side, ink: T.line, inkW: 2 + 3 * s });
  P.fill(face, { col: T.pier, col2: T.wall, grad: [...at(z, 1, 40), ...at(z, 0, 120)], hard: 0.55, ink: T.line, inkW: 2 + 4 * s, tex: 0.25 });
  P.line([at(z - w * 0.8, 1, 42), at(z - w * 0.8, 0, 118)], [7 * s, 12 * s], T.cap);
  for (let k = 1; k < 8; k++) P.line([at(z - w, k / 8, mix(120, 40, k / 8)), at(z + w, k / 8, mix(120, 40, k / 8))], [3 * s, 3 * s], T.seam);
  // a lit lamp slot in every pier
  const [lx, ly] = at(z, 0.74, 70);
  P.fill([[lx - 9 * s, ly + 22 * s, 1], [lx - 9 * s, ly - 8 * s], [lx, ly - 20 * s], [lx + 9 * s, ly - 8 * s], [lx + 9 * s, ly + 22 * s, 1]], { col: neg ? "#0a3628" : "#e8ffcf", ink: T.line, inkW: 3 * s + 1 });
}

export const towerZ = [0.45, 1.35, 3.4, 6.4];
export const heads = towerZ.map((z) => { const [x, y] = at(z, 1.04, 40); return [x, y - 178 * depth(z)]; });

// t: the water's clock. front(i): how far bay i has fallen. glass: hanging. cable: passed on to D.cables
export function flank(P, o) {
  const { neg = false, front = () => 1, glass = false, cable = {}, t = 0 } = o, T = tones(neg);
  const wall = [C(at(-1, 1)), C([V[0], V[1]]), C(at(-1, -0.1))];
  // the pool it falls into
  P.fill([C(at(-1, 0)), C(V), [1900, V[1], 1], [1900, 900, 1], [-600, 900, 1]], { col: T.seam, col2: T.wall, grad: [900, 700, 900, 470], hard: 0.3, tex: 0.4 });
  for (let i = 0; i < 26; i++) { const y = V[1] + 14 + 250 * hash(i + 5) ** 1.5, x = 60 + 1300 * hash(i + 41), L = 10 + (y - V[1]) * 0.4; if (y > at((1210 - x) > 0 ? (1210 / Math.max(60, 1210 - x) - 1) / 0.52 : 9, 0)[1]) P.line([[x - L, y], [x + L, y]], [0, 2 + (y - V[1]) * 0.02, 0], T.cap, { a1: 0.7 }); }
  P.fill(wall, { col: T.wall, col2: T.wall2, grad: [0, 200, 0, 700], hard: 0.5, ink: T.line, inkW: 4, tex: 0.3 });
  for (let k = 1; k < 16; k++) P.line([at(-1, k / 16), [V[0], V[1]]], [4, 0.6], T.seam, { wob: 0 });
  for (let i = ZS.length - 2; i >= 0; i--) {
    const z0 = ZS[i] + 0.2, z1 = ZS[i + 1] - 0.2;
    if (z1 > z0) {
      const f = front(i);
      fall(P, z0, z1, f, { i, neg, glass, t });
    }
    // the crest: a heavy lip with its railing
    const lip = [C(at(ZS[i], 1.0, 24)), C(at(ZS[i + 1], 1.0, 24)), C(at(ZS[i + 1], 1.065, 30)), C(at(ZS[i], 1.065, 30))];
    P.fill(lip, { col: T.cap, ink: T.line, inkW: 2 + 2 * depth(ZS[i]) });
    for (let k = 0; k < 4; k++) { const z = mix(ZS[i], ZS[i + 1], k / 4), s = depth(z); P.line([at(z, 1.06, 28), at(z, 1.15, 28)], [6 * s, 5 * s], T.line); }
    P.line([at(ZS[i], 1.15, 28), at(ZS[i + 1], 1.15, 28)], [7 * depth(ZS[i]), 7 * depth(ZS[i + 1])], T.line);
    P.line([at(ZS[i], 1.157, 28), at(ZS[i + 1], 1.157, 28)], [2.6 * depth(ZS[i]), 2.6 * depth(ZS[i + 1])], T.cap);
    // white water where this bay has landed
    const f = front(i), [bx, by] = at((z0 + z1) / 2, 0, 150);
    if (!glass && z1 > z0 && f > 0.92) boil(P, bx, by + 6, 220 * depth((z0 + z1) / 2), (f - 0.92) * 2 + (o.since?.(i) ?? 0), i * 37, neg);
    pier(P, ZS[i], { neg });
    const k = towerZ.findIndex((z) => Math.abs(z - ZS[i]) < 0.01);
    if (k >= 0) { const [x, y] = at(ZS[i], 1.04, 40); D.tower(P, x, y + 4, heads[k][1], 46 * depth(ZS[i]) + 4, neg); }
  }
  D.cables(P, { heads, neg, w: 7, sag: [30, 24, 14, 150], ...cable });
}

// the foreground he stands on: a stone quay across the foot of the frame
export function quay(P, neg) {
  const T = tones(neg);
  const q = [[250, 900, 1], [520, 606, 1], [1420, 506, 1], [1420, 900, 1]];
  P.fill(q, { col: T.wall, col2: T.side, grad: [800, 590, 800, 700], hard: 0.4, ink: INK, inkW: 6, tex: 0.4, rim: T.cap, rimW: 11, rimDir: [-0.2, -1] });
  P.line([[520, 612], [1420, 512]], [14, 12], T.cap);
  P.line([[520, 628], [1420, 528]], [6, 5], INK);
  for (let i = 0; i < 9; i++) P.line([[560 + i * 100, 602 - i * 10], [480 + i * 150, 760]], [3, 7], T.seam, { clip: q });
  for (let i = 0; i < 14; i++) { const x = 620 + 620 * hash(i + 3), y = 606 - (x - 520) * 0.11 + 34 + 40 * hash(i + 9); P.line([[x - 40, y], [x + 40, y - 6]], [0, 4, 0], T.cap, { clip: q, a1: 0.7 }); }
}

// the whole figure as one shape: what is silver, red or the watch's face stays, the rest is one colour
const KEEP = new Set([...Object.values(RED), ...Object.values(SILVER), "#eef4ea"]);
export const silhouette = (P, col) => {
  const S = {
    fill: (pts, o = {}) => { if (KEEP.has(o.col)) P.fill(pts, o); else if ((o.a1 ?? 1) >= 1 && !o.add && !o.soft) P.fill(pts, { col, ink: col, inkW: o.inkW ?? 0, wob: o.wob, step: o.step }); },
    line: (pts, w, c, o = {}) => { if (KEEP.has(c)) P.line(pts, w, c, o); else if ((o.a1 ?? 1) >= 1 && !o.add && !o.soft) P.line(pts, w, col, { wob: o.wob, step: o.step }); },
    with: (fn, draw) => P.with(fn, draw),
  };
  return S;
};
