// Wick's colours and the things its power is made of: paper talismans, the flame at its fingers, lanterns, and the chain of links.
import { curve, mix } from "../painter.js";

export const INK = "#050705";
export const LIME = "#b9ff2c";
export const GLOW = [1.15, 1.75, 0.22]; // over 1 so that the bloom takes it
export const HOT = [2.1, 2.5, 1.25];
export const HAIR = { base: "#0c100e", deep: "#050706", lit: "#27332f", sheen: "#4d6a5a", tip: "#a9e81f", tipHi: "#f0ff9c", tipDark: "#5d8a0c" };
export const CLOTH = { base: "#262b2c", lit: "#414a47", dark: "#14181a", deep: "#090b0c", edge: "#6f7b72" };
export const SCARF = { lit: "#f2ff66", base: "#c9f028", shade: "#7fae10", deep: "#3c5c08", ink: "#182402" };
export const PAPER = { base: "#e4dfc0", shade: "#a39c78" };
// the pup's own white and cream
export const FUR = { fur: "#d9d8c8", dark: "#96a092", light: "#e3e2d2", pale: "#eeedde", ink: INK };

export const sway = (t, i, k = 1) => k * (4 * Math.sin(t * 5 + i * 1.7) + 2 * Math.sin(t * 11 + i * 2.3));
export const hash = (n) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
export const ring = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// native (px, py) lands on (x, y), k times as large; the third value scales line widths
export const place = (x, y, k, px = 0, py = 0) => (a, b) => [x + (a - px) * k, y + (b - py) * k, k];

// fills do not shrink with a rig, so their ink, rim and shade are scaled here
export function scaled(P, k, draw) {
  if (Math.abs(k - 1) < 0.02) return draw();
  const had = Object.hasOwn(P, "fill"), own = P.fill, ink = Math.max(0.42, Math.min(1.7, k));
  P.fill = (q, o = {}) => own.call(P, q, { ...o, inkW: (o.inkW ?? 0) * ink, rimW: (o.rimW ?? 4) * Math.max(0.5, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(1, k), jag: (o.jag ?? 0) * k });
  try { draw(); } finally { if (had) P.fill = own; else delete P.fill; }
}
export const rig = (P, x, y, k, draw, px = 0, py = 0) => P.with(place(x, y, k, px, py), () => scaled(P, k, draw));

export const glow = (P, x, y, r, a = 0.5, col = GLOW, o = {}) => P.fill(ring(x, y, r, o.ry ?? r), { ...o, col, add: 1, soft: r * 0.95, a1: a, wob: 0 });

// a band along a spine; W is a list of full widths spread along it. Returns [outline, left edge, right edge, spine]
export function band(spine, W) {
  const c = curve(spine, false, 14), n = c.length, L = [], R = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const u = (i / (n - 1)) * (W.length - 1), k = Math.min(W.length - 2, Math.floor(u)), w = mix(W[k], W[k + 1], u - k) / 2;
    L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
  });
  const thin = (q) => q.filter((_, i) => i % 2 === 0 || i === q.length - 1);
  const l = thin(L), r = thin(R);
  return [[...l, ...[...r].reverse()], l, r, thin(c)];
}

/** A paper talisman hung from its top edge at (x, y). ang: radians from hanging straight down; len, w in px. */
export function talisman(P, x, y, { ang = 0, len = 96, w = 32, t = 0, seed = 1, z = 0, rim = LIME } = {}) {
  const a = ang + 0.02 * sway(t, seed, 1), curl = 0.012 * sway(t, seed + 4), s = Math.sin(a), c = Math.cos(a);
  const at = (u, v) => { const b = curl * v * v; return [x + (u * w + b * len * 0.6) * c - v * len * s, y + (u * w + b * len * 0.6) * s + v * len * c]; };
  const q = [[...at(-0.5, 0), 1], at(-0.48, 0.5), [...at(-0.52, 1), 1], [...at(0.02, 0.93), 1], [...at(0.5, 1.02), 1], at(0.52, 0.5), [...at(0.5, 0), 1]];
  P.fill(q, { z, col: PAPER.base, col2: PAPER.shade, grad: [...at(0, 0.45), ...at(0.1, 1)], hard: 0.8, jag: 8, ink: INK, inkW: 2.4, rim, rimW: 3, rimDir: [-0.9, -0.3], tex: 0.25 });
  // brush glyph: a spine, three bars and a hook, then the lime seal
  const stroke = (p, k) => P.line(p.map(([u, v]) => at(u, v)), [0, k, k * 0.8, 0], INK, { z });
  stroke([[-0.02, 0.1], [0.04, 0.3], [-0.04, 0.55]], w * 0.14);
  stroke([[-0.3, 0.17], [0, 0.15], [0.3, 0.12]], w * 0.11);
  stroke([[-0.26, 0.3], [0.02, 0.33], [0.28, 0.27]], w * 0.1);
  stroke([[0.26, 0.4], [-0.2, 0.47], [-0.28, 0.58]], w * 0.1);
  stroke([[-0.04, 0.42], [0.22, 0.52], [0.3, 0.6]], w * 0.11);
  P.fill([[...at(-0.2, 0.68), 1], [...at(0.2, 0.68), 1], [...at(0.2, 0.83), 1], [...at(-0.2, 0.83), 1]], { z, col: "#7db812", ink: INK, inkW: 1.2 });
  P.line([at(-0.1, 0.72), at(0.1, 0.79)], [2, 2], INK, { z });
  P.fill(ring(...at(0, 0.05), w * 0.09), { z, col: INK });
}

/** The lit wick: a flame standing on (x, y), s = 1 is about 90 px tall. */
export function flame(P, x, y, s = 1, { t = 0, z = 0, k = 1 } = {}) {
  if (k <= 0) return;
  const f = (i) => Math.sin(t * 17 + i * 2.1) * 3 * s, S = s * k, q = (pts) => pts.map(([u, v, c]) => [x + u * S, y + v * S, c]);
  glow(P, x, y - 34 * S, 120 * S, 0.4 * k, GLOW, { z });
  P.fill(q([[0, 8], [-23, -8], [-27, -34], [-14 + f(1) / s, -52], [-19, -76, 1], [-4, -62], [4 + f(2) / s, -112, 1], [13, -68], [26 + f(3) / s, -80, 1], [22, -44], [26, -18], [15, 2]]), { z, col: GLOW, col2: [0.45, 0.9, 0.05], grad: [x, y - 20 * S, x, y - 100 * S], hard: 0.7, jag: 8, ink: "#1d3302", inkW: 2 * s });
  P.fill(q([[0, 2], [-13, -10], [-13, -30], [1 + f(4) / s, -64, 1], [13, -32], [12, -10]]), { z, col: HOT });
  P.fill(q([[0, -2], [-6, -12], [0, -30, 1], [6, -12]]), { z, col: [2.6, 2.7, 2.3] });
}

/** A paper lantern centred on (x, y); s = 1 is 108 px wide and 190 tall with cord and tassel. lit 0..1; swing in radians about the cord. Under s = 0.3 it is
    drawn as three shapes, for hundreds of them. */
export function lantern(P, { x = 640, y = 360, s = 1, lit = 0, t = 0, seed = 0, swing = 0, z = 0, cord = 96, rim } = {}) {
  const a = swing + (s > 0.2 ? 0.004 * sway(t, seed, 1) : 0), c = Math.cos(a), sn = Math.sin(a);
  const move = (u, v) => [x + (u * c - (v + cord) * sn) * s, y - cord * s + (u * sn + (v + cord) * c) * s, s];
  const body = [[-26, -61, 1], [26, -61, 1], [45, -40], [54, 0], [45, 40], [26, 61, 1], [-26, 61, 1], [-45, 40], [-54, 0], [-45, -40]];
  P.with(move, () => scaled(P, s, () => {
    const on = lit > 0.02;
    if (on) glow(P, 0, 0, 124, 0.24 * lit, GLOW, { z });
    const paper = on ? [mix(0.07, 0.86, lit), mix(0.1, 1.08, lit), mix(0.08, 0.2, lit)] : "#010403";
    P.fill(body, { z, col: paper, col2: on ? [mix(0.03, 0.3, lit), mix(0.05, 0.6, lit), 0.04] : "#030705", grad: [0, -10, 0, 66], hard: 0.55, jag: 10, ink: INK, inkW: 3.6, rim: rim ?? (on ? undefined : "#6fae1c"), rimW: 6, rimDir: [-0.9, -0.35] });
    if (on) P.fill([[-24, -30], [0, -42], [24, -30], [31, 2], [20, 32], [0, 40], [-20, 32], [-31, 2]], { z, col: HOT, a1: 0.85 * lit, soft: 14, wob: 0 });
    for (const v of [-61, 61]) P.fill([[-30, v - 9, 1], [30, v - 9, 1], [28, v + 9, 1], [-28, v + 9, 1]], { z, col: "#0b0d0c", ink: INK, inkW: 3, rim: on ? "#e8ff70" : "#3c5422", rimW: 3, rimDir: [0, v < 0 ? 1 : -1] });
    if (s < 0.3) return;
    const rib = on ? "#4d7306" : "#05080a";
    for (const v of [-38, -16, 8, 32]) { const w = 54 - (v * v) / 180; P.line([[-w, v - 4], [0, v + 5], [w, v - 4]], [1.5, 3, 1.5], rib, { z, clip: body, a1: 0.85 }); }
    // the mark every one of them carries: a wick under a flame
    const mk = on ? INK : "#46662a";
    P.fill([[0, -28, 1], [10, -8], [8, 6], [0, 11], [-8, 6], [-10, -8]], { z, col: mk, a1: on ? 0.9 : 0.7 });
    P.fill([[0, -12, 1], [4, -2], [0, 4], [-4, -2]], { z, col: on ? HOT : "#010403" });
    P.line([[0, 14], [0, 26], [-7, 33]], [5, 4, 1], mk, { z, a1: on ? 0.9 : 0.7 });
    P.line([[0, -cord], [0, -70]], [3.4, 3.4], INK, { z });
    P.line([[0, 70], [sway(t, seed, 0.6), 86]], [4, 4], INK, { z });
    for (let i = -2; i <= 2; i++) P.line([[sway(t, seed, 0.6), 84], [i * 4 + sway(t, seed + 1), 104], [i * 7 + sway(t, seed + 2, 1.6), 122 + 4 * hash(i + seed)]], [4, 3, 0], on ? "#8fbf14" : "#1d2a17", { z });
  }));
}

/** n links in one chain laid by arc length along path [[x, y, z]]; z >= 0 is the near side. Draws links from..to-1 (to = how many are
    closed so far), size = link width in px (default from the spacing), hot = how many of the newest burn white, side "back" | "front" |
    undefined (both). Returns the place and angle of link i for every i, so that the last can be pinned. */
export function chain(P, path, { n = 208, from = 0, to = n, size, hot = 6, side, glowK = 1, t = 0, dim = "#3f6a0e", col: paintCol, depth = false } = {}) {
  const len = [0];
  for (let i = 1; i < path.length; i++) len.push(len[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = len[len.length - 1] || 1, step = total / n, w = size ?? Math.max(5, step * 0.85), links = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = (i + 0.5) * step;
    while (j < path.length - 1 && len[j] < d) j++;
    const a = path[j - 1], b = path[j], u = (d - len[j - 1]) / (len[j] - len[j - 1] || 1);
    links.push({ x: mix(a[0], b[0], u), y: mix(a[1], b[1], u), z: mix(a[2] ?? 0, b[2] ?? 0, u), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) });
  }
  const end = Math.min(to, n), h = step * 0.8, v = Math.min(w * 0.55, h * 0.7);
  const shown = (i) => i >= from && i < end && (!side || (side === "front") === links[i].z >= 0);
  const paint = (i) => {
    const L = links[i], near = L.z >= 0, c = Math.cos(L.ang), s = Math.sin(L.ang), k = depth ? (near ? 0.8 + 0.55 * Math.max(0, L.z) : 0.62) : near ? 1 : 0.8, fresh = to < n || hot ? Math.max(0, 1 - (to - 1 - i) / (hot || 1)) : 0;
    const at = (u, q) => [L.x + c * u - s * q * k, L.y + s * u + c * q * k];
    const col = paintCol ? paintCol : fresh > 0 ? [mix(0.72, 2.2, fresh), mix(1, 2.5, fresh), mix(0.16, 1.4, fresh)] : near ? "#b4ee24" : dim;
    return { L, at, col, near, fresh, k };
  };
  const loop = (at) => [at(h, 0), at(h * 0.55, v), at(-h * 0.55, v), at(-h, 0), at(-h * 0.55, -v), at(h * 0.55, -v), at(h, 0)];
  const stroke = (q, col, k) => { P.line(q, [w * 0.46 * k, w * 0.46 * k], INK, { wob: 0, step: 7 }); P.line(q, [w * 0.23 * k, w * 0.23 * k], col, { wob: 0, step: 7 }); };
  // the weight of it: the near turns throw a shadow on what they bind
  if (depth) for (let i = 0; i < end; i++) if (shown(i) && links[i].z >= 0) { const L = links[i]; P.line([[L.x - h * Math.cos(L.ang), L.y + w * 0.42 - h * Math.sin(L.ang)], [L.x + h * Math.cos(L.ang), L.y + w * 0.42 + h * Math.sin(L.ang)]], [w * 0.8, w * 0.8], INK, { a1: 0.6, soft: w * 0.25, wob: 0 }); }
  for (let i = 0; i < end; i += 2) if (shown(i)) { const a = paint(i); stroke(loop(a.at), a.col, depth ? a.k : a.near ? 1 : 0.85); if (depth && a.near) P.line([a.at(h * 0.5, -v), a.at(-h * 0.1, -v * 1.05), a.at(-h * 0.7, -v * 0.6)], [0, w * 0.1, 0], HOT, { wob: 0 }); }
  // an edge-on link is drawn only where both its neighbours are; they may lie on the other side, so that a turn has no gap
  for (let i = 1; i < end - 1; i += 2) if (shown(i) && i > from) {
    const a = paint(i);
    P.line([a.at(-h * 0.75, 0), a.at(h * 0.75, 0)], [w * 0.44, w * 0.44], INK, { wob: 0 });
    P.line([a.at(-h * 0.7, 0), a.at(h * 0.7, 0)], [w * 0.22, w * 0.22], a.col, { wob: 0 });
    // the ring ahead closes over it: that is what makes them one chain
    const b = paint(i - 1);
    stroke([b.at(h * 0.55, v), b.at(h, 0), b.at(h * 0.55, -v)], b.col, b.near ? 1 : 0.85);
  }
  for (let i = from; i < end; i++) if (shown(i) && glowK > 0) {
    const { L, near, fresh } = paint(i);
    if (near && (i % 9 === 0 || fresh > 0.5)) glow(P, L.x, L.y, w * (1.4 + 2.4 * fresh), (0.14 + 0.4 * fresh) * glowK, GLOW, { z: 0, ry: w * (1.4 + 2.4 * fresh) * (0.9 + 0.1 * Math.sin(t * 9 + i)) });
  }
  return links;
}

/** The pin through the last link: k 0..1 drops it in from above. s = 1 is about 170 px long. */
export function pin(P, x, y, { k = 1, s = 1, t = 0 } = {}) {
  if (k <= 0) return;
  const lift = (1 - k) * 220;
  rig(P, x, y - lift * s, s, () => {
    glow(P, 0, 0, 90, 0.55 * k);
    P.fill([[-7, -118, 1], [7, -118, 1], [8, -40], [3, 30, 1], [0, 48, 1], [-3, 30, 1], [-8, -40]], { col: "#171d14", ink: INK, inkW: 3.4, rim: "#d8ff50", rimW: 5, rimDir: [-1, 0] });
    P.fill([[-34, -132, 1], [-10, -146], [10, -146], [34, -132, 1], [14, -112, 1], [-14, -112, 1]], { col: "#b6ea22", shade: "#4f760a", shadeW: 16, light: [-0.6, -0.8], ink: INK, inkW: 3.6 });
    P.fill(ring(0, -132, 9), { col: HOT });
    talisman(P, 6, -108, { ang: -0.5, len: 70, w: 24, t, seed: 9 });
    if (k >= 1) for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; P.line([[Math.cos(a) * 36, Math.sin(a) * 22 + 20], [Math.cos(a) * 82, Math.sin(a) * 52 + 20]], [0, 6, 0], HOT, { wob: 0 }); }
  });
}
