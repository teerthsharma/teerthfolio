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

// a splash crown: one body of water flung up in blunt-tipped tongues that lean outward, loose drops above them
export function crown(P, x, y, R, age, seed = 0, neg = false) {
  const g = outCubic(clamp(age / 0.2)), fade = 1 - clamp((age - 0.2) / 0.3);
  if (age < 0 || fade <= 0.05 || R < 6) return;
  const T = tones(neg), drop = 2.2 * R * age * age, q = [[x - R * g, y + 8, 1]];
  for (let i = 0; i < 6; i++) {
    const u = i / 5 - 0.5, H = R * (0.35 + 0.6 * hash(i + seed + 9)) * g * fade * (1 - Math.abs(u) * 0.45), bx = x + u * R * 1.6 * g, tx = bx + u * R * 0.9 * g, ty = y - H + drop * 0.4, w = R * 0.07;
    P.fill(Array.from({ length: 10 }, (_, j) => [tx + w * 1.05 * Math.cos(j / 1.59), ty + w * 0.4 + w * 1.05 * Math.sin(j / 1.59)]), { col: T.hi, ink: T.line, inkW: 4 + R * 0.03, wob: 0.6 });
    q.push([bx - w * 1.3, y - H * 0.22], [tx - w * 0.55, ty + w], [tx, ty], [tx + w * 0.75, ty + w * 0.7], [bx + w * 1.3, y - H * 0.2]);
    const r = R * (0.025 + 0.04 * hash(i + seed + 2)) * (0.4 + 0.6 * fade), px = tx + u * R * 0.5 * g, py = y - H * 1.45 + drop;
    if (r > 1.5) P.fill(Array.from({ length: 9 }, (_, j) => [px + r * Math.cos(j / 1.43), py + r * 1.2 * Math.sin(j / 1.43)]), { col: T.hi, ink: T.line, inkW: 1.5 + R * 0.012, wob: 0.4 });
  }
  q.push([x + R * g, y + 8, 1], [x, y + 8 + R * 0.1]);
  P.fill(q, { col: T.hi, ink: T.line, inkW: 2 + R * 0.018, shade: T.mid, shadeW: R * 0.13, light: [-0.3, -1], wob: 1 });
}

// one fall off the crest between two piers. front: 0 at the lip, 1 landed. glass: it hangs, and the wall shows through
function fall(P, z0, z1, front, o) {
  const { i, neg, glass, t } = o, T = tones(neg), s = depth((z0 + z1) / 2), N = 9;
  if (front <= 0.01) return;
  const arc = (h) => 150 * (1 - h) ** 0.6; // the sheet leaves the face as it falls
  // each side of the sheet waists and swells on its way down, no two the same
  const edge = (z, d = 1) => Array.from({ length: 9 }, (_, k) => { const h = 1 - (k / 8) * front, zz = z + d * (0.07 * Math.sin((k / 8) * 3.14) - (k > 6 ? (k - 6) * 0.04 : 0) + 0.025 * Math.sin(k * 2.3 + i * 4 + d)) * (z1 - z0); return at(zz, h, arc(h)); });
  // the bottom: tongues of unequal length, leading
  // hanging, the foot is a rounded hem; falling, it is torn into leading tongues
  const tongues = Array.from({ length: N }, (_, k) => {
    const u = k / (N - 1), z = mix(z0, z1, u), h = 1 - front * (glass ? 0.97 + 0.06 * Math.sin(u * 3.14) : 0.86 + 0.2 * hash(i * 7 + k));
    return at(z, Math.max(-0.02, h), arc(Math.max(0, h)));
  });
  const L = edge(z0), R = edge(z1, -1);
  const q = [C(L[0]), ...L.slice(1, -1), ...tongues, ...R.slice(1, -1).reverse(), C(R[0]), at((z0 + z1) / 2, 1.04, 0)];
  P.fill(q, glass
    ? { col: neg ? "#4f9f80" : "#3b9777", a1: 0.8, ink: T.line, inkW: 2 + 4 * s, wob: 0.5 }
    : { col: T.back, col2: "#0c4634", grad: [...at(z0, 0.2), ...at(z0, 0.9)], hard: 0.5, ink: T.line, inkW: 2 + 5 * s, wob: 1.4 });
  const on = { clip: q };
  if (glass) {
    // the masonry behind, seen shifted by the curve of the water
    for (let k = 1; k < 7; k++) P.line([at(z0, k / 7 - 0.035, 12), at((z0 + z1) / 2, k / 7 + 0.02, 40), at(z1, k / 7 - 0.035, 12)], [3 * s, 3 * s], T.seam, { ...on, a1: 0.55, wob: 0 });
    // the side turned from the moon
    P.line(edge(mix(z0, z1, 0.93)), [20 * s, 46 * s, 34 * s], "#0d5a41", { ...on, a1: 0.8, wob: 0 });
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
  // falling: the foot turns white, lumpy underneath and drawn up into the sheet in streaks, with drops running ahead
  if (!glass && front < 0.999) {
    // one soft-bellied mass of foam; the streaks it sheds taper away up the sheet
    const up = tongues.map(([x, y], k) => [x, y - (6 + 16 * hash(i + k)) * s]).reverse();
    const low = tongues.map(([x, y], k) => [x, y + (6 + 20 * hash(i * 7 + k)) * s]);
    for (let k = 0; k < N; k++) { const [x, y] = tongues[k]; P.line([[x, y], [x - 2 * s, y - (120 + 230 * hash(i * 3 + k)) * s]], [(17 + 15 * hash(i + k * 5)) * s, 0], k % 3 ? T.hi : T.mid, { ...on, wob: 1 }); }
    P.fill([...low, ...up], { col: T.hi, ink: T.line, inkW: 1.5 + 3 * s, shade: T.mid, shadeW: 26 * s, light: [-0.2, -1], wob: 2.4 });
    for (let k = 0; k < N; k += 2) { const [x, y] = tongues[k], r = (3 + 8 * hash(i * 5 + k)) * s, dy = (30 + 150 * hash(i + k * 3)) * s; P.fill(Array.from({ length: 8 }, (_, j) => [x + r * Math.cos(j / 1.27), y + dy + r * 1.4 * Math.sin(j / 1.27)]), { col: T.hi, ink: T.line, inkW: 1 + 2 * s, wob: 0.4 }); }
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
  P.fill([[1010, 476, 1], [1110, 396], [1190, 372], [1290, 300], [1400, 330], [1560, 250], [1900, 280, 1], [1900, 480, 1]], { col: neg ? "#5f9079" : "#0a2b21", col2: neg ? "#a9ccba" : "#04140f", grad: [1300, 300, 1300, 478], hard: 0.4, ink: T.line, inkW: 4, tex: 0.3 });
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
    if (z1 > z0 && f > 0.92) {
      const s = depth((z0 + z1) / 2), age = glass ? 0.16 : (o.since?.(i) ?? 1);
      crown(P, bx, by + 6, 190 * s, age, i * 37, neg);
      if (!glass && age > 0.2) crown(P, bx + 70 * s, by + 14, 120 * s, (age - 0.2) % 0.42, i * 53 + Math.floor((age - 0.2) / 0.42), neg);
    }
    pier(P, ZS[i], { neg });
    const k = towerZ.findIndex((z) => Math.abs(z - ZS[i]) < 0.01);
    if (k >= 0) { const [x, y] = at(ZS[i], 1.04, 40); D.tower(P, x, y + 4, heads[k][1], 46 * depth(ZS[i]) + 4, neg); }
  }
  D.cables(P, { heads, neg, w: 7, sag: [30, 24, 14, 150], ...cable });
  for (const [x, y, rx, ry] of [[1190, 478, 170, 26], [1290, 456, 130, 30], [1090, 490, 120, 14]]) P.fill(Array.from({ length: 16 }, (_, k) => [x + rx * Math.cos(k / 2.546), y + ry * Math.sin(k / 2.546)]), { col: neg ? "#eef8f1" : "#4f9a7e", a1: 0.85, soft: 14, wob: 0 });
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

// the whole figure as one flat shape with its drawing left in: what is silver, red or the watch's face stays, what was
// dark is inked and everything else is one colour
const KEEP = new Set([...Object.values(RED), ...Object.values(SILVER), "#eef4ea"]);
const DARK = new Set([INK, "#08130f", "#04100b", "#1c2425", "#140805", "#020c07"]);
export const silhouette = (P, col, ink) => {
  const S = {
    fill: (pts, o = {}) => { if (KEEP.has(o.col)) P.fill(pts, o); else if ((o.a1 ?? 1) >= 1 && !o.add && !o.soft) P.fill(pts, { col: DARK.has(o.col) ? ink : col, ink, inkW: (o.inkW ?? 0) * 1.4, clip: o.clip, clipZ: o.clipZ, z: o.z, wob: o.wob, step: o.step }); },
    line: (pts, w, c, o = {}) => { if (KEEP.has(c)) P.line(pts, w, c, o); else if ((o.a1 ?? 1) >= 1 && !o.add && !o.soft) P.line(pts, w, DARK.has(c) ? ink : col, { clip: o.clip, z: o.z, wob: o.wob, step: o.step }); },
    with: (fn, draw) => P.with(fn, draw),
  };
  return S;
};
