// HOARD's metal: the palette and small geometry the whole character shares, and the film's props (keys, the tower key, drawers, locks).
import { hash } from "./seal-head.js";

export const INK = "#0a100d";
export const GOLD = { base: "#d29c2e", lit: "#ffdc7a", dark: "#8d5a14", deep: "#4c2c0a", hi: "#fff6cf" };
export const GEM = { base: "#0fbf6c", lit: "#8dffc4", dark: "#04442a" };
export const TAU = Math.PI * 2;

export const ell = (x, y, rx, ry = rx, rot = 0, n = 14) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, u = rx * Math.cos(a), v = ry * Math.sin(a); return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
export const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
// a spine of [x, y, width] to its outline: fingers, locks of hair, sleeves, feathers
export function limb(spine) {
  const L = [], R = [], n = spine.length;
  spine.forEach(([x, y, w], i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    L.push([x + (nx * w) / 2, y + (ny * w) / 2]); R.push([x - (nx * w) / 2, y - (ny * w) / 2]);
  });
  const [p, q] = [spine[n - 2], spine[n - 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const tip = [q[0] + ((q[0] - p[0]) / l) * q[2] * 0.5, q[1] + ((q[1] - p[1]) / l) * q[2] * 0.5];
  if (q[2] < 3) tip.push(1);
  return [...L, tip, ...R.reverse()];
}
// local units to the sheet: rotate by a, scale by s (line widths scale too)
export const xf = (x, y, s = 1, a = 0, mx = 1) => { const c = Math.cos(a) * s, n = Math.sin(a) * s; return (u, v) => [x + u * mx * c - v * n, y + u * mx * n + v * c, s]; };
export const glint = (P, x, y, r, k = 1, col = [2.6, 2.4, 1.6]) => {
  P.fill(ell(x, y, r * 1.5, r * 1.5), { col: [0.8 * k, 0.65 * k, 0.25 * k], add: 1, soft: r * 1.2, wob: 0 });
  P.fill(sharp([[x, y - r], [x + r * 0.16, y - r * 0.16], [x + r, y], [x + r * 0.16, y + r * 0.16], [x, y + r], [x - r * 0.16, y + r * 0.16], [x - r, y], [x - r * 0.16, y - r * 0.16]]), { col, a1: Math.min(1, k), wob: 0 });
};

// ---- a key: bow centre at (x, y), the shaft points down (ang 0) and ang turns it clockwise. len: bow to tip ----------------------
const BOWS = [[3, 0.3], [4, 0.24], [0, 0], [5, 0.34]];
export function key(P, { x, y, len = 100, ang = 0, kind = 0, glow = 0, ink, flat = 1, sink = 103 }) {
  const s = len / 100, step = Math.max(0.5, 4 / s), w = (ink ?? Math.max(0.9, Math.min(3, len / 55)));
  const o = { col: GOLD.base, col2: GOLD.dark, grad: null, ink: INK, inkW: w, inkV: 0.6, step, wob: Math.min(0.8, s) };
  const part = (pts, extra = {}) => P.fill(pts, { ...o, grad: [-10, -10, 12, 30], hard: 0.9, rim: GOLD.lit, rimW: 2.4 * s, rimDir: [-0.7, -0.7], ...extra });
  P.with(xf(x, y, s, ang), () => P.with((u, v) => [u * flat, v], () => {
    if (glow > 0) P.line([[0, -16], [0, Math.min(40, sink)], [0, Math.min(102, sink)]], [34, 26, 14], [1.5 * glow, 1.0 * glow, 0.25 * glow], { add: 1, soft: 14 * s, a1: 0.55, wob: 0, step });
    const [n, amp] = BOWS[kind % 4];
    const ring = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * TAU, r = 17 * (1 + amp * Math.cos(n * a)); return [r * Math.sin(a), -r * Math.cos(a)]; });
    part(ring, { cut: ell(0, 0, 9, 9) });
    if (kind % 4 === 2) for (const a of [0, Math.PI / 2]) P.line([[-10 * Math.cos(a), -10 * Math.sin(a)], [10 * Math.cos(a), 10 * Math.sin(a)]], [3.4, 3.4], GOLD.base, { step });
    else P.fill(ell(0, 0, 4.2), { col: GEM.base, ink: INK, inkW: w * 0.6, step });
    part(sharp(sink < 103 ? [[-4, 17], [4, 17], [4, sink], [-4, sink]] : [[-4, 17], [4, 17], [4, 97], [0, 103], [-4, 97]]));
    if (sink >= 103) part(sharp([[3, 68], [23, 68], [23, 76], [13, 76], [13, 83], [23, 83], [23, 95], [3, 95]]));
    for (const v of [21, 29]) part(sharp([[-8, v - 2.5], [8, v - 2.5], [8, v + 2.5], [-8, v + 2.5]]));
    P.line([[-1.6, 34], [-1.6, Math.min(90, sink - 2)]], [0, 2, 0], GOLD.hi, { step, a1: 0.9 });
    P.line([[-12, -8], [-6, -14.5], [2, -15]], [0, 2.4, 0], GOLD.hi, { step, a1: 0.9 });
  }));
  if (glow > 0.6) glint(P, x - 14 * s * Math.cos(ang), y - 14 * s * Math.sin(ang), 11 * s, glow - 0.4);
}

// ---- the tower key: (x, y) the bow's centre, h the length to the tip. spin turns it about its own shaft (the bit and bow foreshorten)
export function greatKey(P, { x, y, h = 900, ang = 0, spin = 0, t = 0, glow = 1 }) {
  const s = h / 1000, step = Math.max(0.6, 5 / s), c = Math.cos(spin), sn = Math.sin(spin), w = Math.max(1.2, Math.min(3.4, h / 260));
  const ink = { ink: INK, inkW: w, inkV: 0.5, step, wob: Math.min(0.8, s), tex: 0.25 };
  const metal = (pts, extra = {}) => P.fill(pts, { ...ink, col: GOLD.base, col2: GOLD.dark, grad: [-60, 0, 50, 0], hard: 0.85, jag: 8, rim: GOLD.lit, rimW: 9 * s, rimDir: [-0.95, -0.3], ...extra });
  const box = (u0, v0, u1, v1, extra) => metal(sharp([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), extra);
  // stepped wards of unequal reach: a key's bit, not a letter
  const bit = [[20, 650], [212, 650], [212, 688], [158, 688], [158, 716], [228, 716], [228, 832], [184, 832], [184, 782], [134, 782], [134, 866], [82, 866], [82, 896], [176, 896], [176, 872], [214, 872], [214, 955], [20, 955]];
  P.with(xf(x, y, s, ang), () => {
    P.line([[0, -150], [0, 400], [0, 1010]], [330, 190, 120], [1.1 * glow, 0.72 * glow, 0.2 * glow], { add: 1, soft: 110 * s, a1: 0.4, wob: 0, step });
    const flat = Math.sign(c || 1) * Math.max(0.12, Math.abs(c));
    // the bow: a crowned rose window
    P.with((u, v) => [u * flat, v], () => {
      for (const d of sn ? [1, 0] : [0]) P.with((u, v) => [u + (d * sn * 34) / flat, v], () => {
        const tone = d ? { col: GOLD.deep, col2: GOLD.dark } : {};
        const crown = Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * TAU, r = 150 * (1 + 0.16 * Math.abs(Math.sin(a * 4)) ** 0.5); return [r * Math.sin(a), -r * Math.cos(a)]; });
        metal(crown, { ...tone, cut: ell(0, 0, 112, 112, 0, 36), grad: [-150, -150, 120, 150] });
        metal(ell(0, 0, 100, 100, 0, 36), { ...tone, cut: ell(0, 0, 80, 80, 0, 32) });
        for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; metal(limb([[30 * Math.cos(a), 30 * Math.sin(a), 26], [70 * Math.cos(a), 70 * Math.sin(a), 11], [96 * Math.cos(a), 96 * Math.sin(a), 22]]), tone); }
        metal(ell(0, 0, 46, 46, 0, 28), tone);
        for (const [a, r] of [[0, 190], [-0.79, 178], [0.79, 178], [-1.57, 185], [1.57, 185]]) { metal(ell(r * Math.sin(a), -r * Math.cos(a), 22, 22), tone); P.fill(ell(r * Math.sin(a), -r * Math.cos(a), 8, 8), { col: GEM.base, ink: INK, inkW: w * 0.6, step }); }
      });
      P.fill(ell(0, 0, 32, 36, 0, 24), { ...ink, col: GEM.base, col2: GEM.dark, grad: [0, -8, 0, 30], hard: 0.6 });
      P.fill(ell(-10, -14, 9, 13, -0.6), { col: [1.4, 2.2, 1.8], step, wob: 0 });
    });
    // the shaft, a tower of bands and lit windows
    box(-48, 165, 48, 985);
    P.fill(sharp([[14, 165], [48, 165], [48, 985], [14, 985]]), { col: GOLD.deep, a1: 0.65, step });
    for (const v of [185, 232, 330, 600, 640, 962]) { box(-72, v - 13, 72, v + 13); P.line([[-68, v - 6], [0, v - 6], [68, v - 6]], [3, 3, 3], GOLD.hi, { a1: 0.7, step }); }
    for (let i = 0; i < 6; i++) box(-34 + 0, 355 + i * 40, -26, 385 + i * 40, { col: GOLD.lit, col2: GOLD.base });
    for (let j = 0; j < 7; j++) for (const u of [-10, 22]) {
      const v = 262 + j * 52 + (j > 1 ? 118 : 0); if (v > 920) continue;
      const lit = hash(j * 3 + u) < 0.75, f = lit ? 0.85 + 0.15 * Math.sin(t * 3 + j + u) : 0;
      P.fill([[u - 7, v + 26, 1], [u - 7, v + 8], [u, v], [u + 7, v + 8], [u + 7, v + 26, 1]], { col: lit ? [1.5 * f, 1.15 * f, 0.4 * f] : "#1a0f04", ink: INK, inkW: w * 0.7, step });
    }
    metal([[-48, 985], [0, 1040, 1], [48, 985]]);
    // the bit
    P.with((u, v) => [u * flat, v], () => {
      if (sn) metal(sharp(bit).map(([u, v, k]) => [u + (sn * 30) / flat, v, k]), { col: GOLD.deep, col2: GOLD.dark });
      metal(sharp(bit), { grad: [20, 650, 200, 955] });
      // the warding slot, open through the metal
      P.fill(sharp([[70, 704], [96, 704], [96, 744], [204, 744], [204, 766], [96, 766], [96, 830], [70, 830]]), { col: "#04100a", ink: INK, inkW: w, step, wob: 0 });
      for (const [v, u1] of [[668, 190], [928, 190]]) P.line([[48, v], [u1, v]], [5, 3], GOLD.dark, { step });
    });
  });
}

// ---- a golden drawer in the sky: w wide at rest, open 0..1 slides the tray out along the vault's radius, keys standing inside it.
// (x, y) picks the lean: every drawer points at the vault's centre under the frame. face draws on the front, in its own coordinates
export function drawer(P, { x, y, w = 90, open = 1, kind = 0, glow = 1 }, face) {
  const s = w / 100, step = Math.max(0.6, 4 / s), ink = { ink: INK, inkW: Math.max(0.8, Math.min(2.6, w / 45)), step, wob: Math.min(0.6, s) };
  const pull = open * (0.35 + 1.3 * hash(x * 0.37 + y)), k = 1 + 0.22 * pull, deep = 56 * pull, side = (hash(x + y * 0.7) - 0.5) * 52 * pull;
  const front = (u, v) => [u * k + side, v * k + deep];
  const q = (pts, o) => P.fill(sharp(pts), { ...ink, ...o });
  // each leans its own way and foreshortens by its own amount: no two boxes alike
  const tall = 0.72 + 0.5 * hash(x * 0.11 + y * 0.29);
  P.with(xf(x, y, s, Math.atan2(x - 640, 940 - y) * 0.75 + (hash(x * 0.53 + y) - 0.5) * 0.5), () => P.with((u, v) => [u, v * tall], () => {
    q([[-54, -34], [54, -34], [54, 34], [-54, 34]], { col: GOLD.dark, col2: GOLD.deep, grad: [0, -34, 0, 34] });
    q([[-46, -27], [46, -27], [46, 27], [-46, 27]], { col: "#020a06" });
    if (pull > 0.05) {
      // the floor of the tray and its two walls, running out to the front
      q([[-46, 27], [46, 27], front(46, 27), front(-46, 27)], { col: "#2a1a05" });
      q([[-46, -27], front(-46, -34), front(-46, 27), [-46, 27]], { col: GOLD.dark, col2: GOLD.deep, grad: [-50, -20, -40, 30] });
      q([[46, -27], front(46, -34), front(46, 27), [46, 27]], { col: GOLD.deep });
      P.fill(ell(side, deep - 30, 46, 22), { col: [0.6 * glow, 0.46 * glow, 0.1 * glow], add: 1, soft: 18 * s, step, wob: 0 });
      for (let i = 0; i < 3; i++) {
        const h = hash(kind * 7 + i + x), top = front(0, -34)[1];
        key(P, { x: side - 27 + 27 * i + 8 * (h - 0.5), y: top - 4 - 24 * h * open, len: 56 + 16 * h, ang: (h - 0.5) * 0.7 + (i - 1) * 0.22, kind: kind + i, glow: 0.3 * glow, ink: ink.inkW * 0.8 });
      }
    }
    q([front(-48, -34), front(48, -34), front(48, 32), front(-48, 32)], { col: GOLD.base, col2: GOLD.dark, grad: [...front(-10, -30), ...front(20, 30)], hard: 0.85, jag: 8, rim: GOLD.lit, rimW: 3 * s, rimDir: [-0.5, -0.86] });
    if (face) face((pts, o) => P.fill(sharp(pts.map(([u, v]) => front(u, v))), { ...ink, ...o }), front);
    else {
      q([front(-39, -26), front(39, -26), front(39, 24), front(-39, 24)], { col: kind % 3 === 1 ? "#0c5236" : GOLD.base, a1: kind % 3 === 1 ? 1 : 0.5, inkW: ink.inkW * 0.6 });
      for (const u of [-31, 31]) for (const v of [-18, 16]) P.fill(ell(...front(u, v), 2.6, 2.6, 0, 7), { col: GOLD.deep, step, wob: 0 });
      P.fill(ell(...front(0, -5), 8, 10), { ...ink, col: GOLD.lit, col2: GOLD.base, grad: [...front(-4, -12), ...front(4, 4)] });
      P.fill(sharp([front(-2, -7), front(2, -7), front(3.5, 2), front(-3.5, 2)]), { col: INK, step, wob: 0 });
      P.fill(ell(...front(0, -8), 3, 3, 0, 8), { col: INK, step, wob: 0 });
      if (kind % 2) P.fill(ell(...front(0, 13), 7, 7, 0, 9), { ...ink, col: GOLD.lit, col2: GOLD.dark, grad: [...front(-3, 9), ...front(4, 18)] });
    }
    P.line([front(-44, -31), front(0, -31), front(36, -31)], [0, 3, 0], GOLD.hi, { step, a1: 0.8 });
  }));
}

// ---- a lock in the dark: s is its height; open 0..1 throws the shackle -----------------------------------------------------------
export function lock(P, { x, y, s = 100, open = 0, glow = 1, ang = 0 }) {
  const k = s / 100, step = Math.max(0.6, 4 / k), ink = { ink: INK, inkW: Math.max(0.8, Math.min(3, s / 40)), step, wob: Math.min(0.6, k), rim: GOLD.lit, rimW: 3 * k, rimDir: [-0.7, -0.7] };
  P.with(xf(x, y, k, ang), () => {
    const lift = -18 * open;
    P.fill(limb([[-21, 4, 11], [-22, -26 + lift, 11], [0, -44 + lift, 11], [22, -26 + lift, 11], [21, 4 + lift * 1.6, 11]]), { ...ink, col: GOLD.base, col2: GOLD.dark, grad: [-20, -30, 26, -10] });
    P.fill([[-36, -8, 1], [0, -14], [36, -8, 1], [34, 26], [20, 44], [0, 52, 1], [-20, 44], [-34, 26]], { ...ink, col: GOLD.base, col2: GOLD.dark, grad: [-8, 6, 20, 40], hard: 0.85 });
    P.fill([[-27, 0, 1], [0, -5], [27, 0, 1], [25, 24], [0, 42, 1], [-25, 24]], { col: GEM.dark, ink: INK, inkW: ink.inkW * 0.6, step });
    const hot = glow > 0 ? [1.6 * glow, 1.25 * glow, 0.4 * glow] : "#000000";
    P.fill(ell(0, 14, 17, 22), { col: [0.5 * glow, 0.4 * glow, 0.1 * glow], add: 1, soft: 12 * k, step, wob: 0 });
    P.fill([[0, 4], [7, 8], [6, 15], [3, 18, 1], [7, 30, 1], [-7, 30, 1], [-3, 18, 1], [-6, 15], [-7, 8]], { col: hot, ink: INK, inkW: ink.inkW * 0.8, step });
    P.line([[-30, -5], [-12, -9], [4, -10]], [0, 2.6, 0], GOLD.hi, { step });
  });
}
