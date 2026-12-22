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

// ---- the master key: (x, y) the bow's centre, h the length to the tip. spin turns it about its own shaft (the bit and bow foreshorten)
export function greatKey(P, { x, y, h = 900, ang = 0, spin = 0, glow = 1 }) {
  const s = h / 1000, step = Math.max(0.6, 5 / s), c = Math.cos(spin), sn = Math.sin(spin), w = Math.max(1.6, Math.min(4.4, h / 180));
  const ink = { ink: INK, inkW: w, inkV: 0.6, step, wob: Math.min(0.8, s), tex: 0.25 };
  const metal = (pts, extra = {}) => P.fill(pts, { ...ink, col: GOLD.base, col2: GOLD.dark, grad: [-60, 0, 60, 0], hard: 0.85, jag: 8, rim: GOLD.lit, rimW: 11 * s, rimDir: [-0.95, -0.3], ...extra });
  const collar = (v, r, d) => { metal([[-r, v - d, 1], [0, v - d - 6], [r, v - d, 1], [r + 8, v], [r, v + d, 1], [0, v + d + 6], [-r, v + d, 1], [-r - 8, v]]); P.line([[-r + 6, v - d * 0.35], [0, v - d * 0.6], [r - 6, v - d * 0.35]], [0, 6, 0], GOLD.hi, { step }); };
  // the bit: one flag to one side, its free edge cut into three unequal teeth
  const bit = [[28, 668], [150, 650], [238, 668], [240, 716], [172, 722], [172, 752], [252, 756], [254, 812], [190, 814], [190, 842], [236, 846], [232, 904], [150, 916], [28, 896]];
  // placed: the bit sits high enough up the shaft that all of it stays out of the keyhole when the key is home
  const put = (pts) => pts.map(([u, v, k]) => [28 + (u - 28) * 1.18, 390 + (v - 650) * 1.17, k]);
  P.with(xf(x, y, s, ang), () => {
    P.line([[0, -150], [0, 400], [0, 1010]], [360, 150, 100], [1.1 * glow, 0.72 * glow, 0.2 * glow], { add: 1, soft: 100 * s, a1: 0.4, wob: 0, step });
    const flat = Math.sign(c || 1) * Math.max(0.16, Math.abs(c));
    // the bow: three great loops round a jewel
    P.with((u, v) => [u * flat, v], () => {
      for (const d of sn ? [1, 0] : [0]) P.with((u, v) => [u + (d * sn * 40) / flat, v], () => {
        const tone = d ? { col: GOLD.deep, col2: GOLD.dark } : {};
        for (const [u, v, r] of [[-112, 40, 104], [112, 40, 104], [0, -112, 122]]) {
          metal(ell(u, v, r, r, 0, 36), { ...tone, cut: ell(u, v, r * 0.6, r * 0.6, 0, 28), grad: [u - r, v - r, u + r * 0.6, v + r] });
          P.line([[u - r * 0.8, v - r * 0.2], [u - r * 0.5, v - r * 0.62], [u + r * 0.1, v - r * 0.82]], [0, 12, 0], d ? GOLD.dark : GOLD.hi, { step });
        }
        metal(ell(0, 24, 74, 74, 0, 28), tone);
      });
      P.fill(ell(0, 24, 40, 46, 0, 24), { ...ink, col: GEM.base, col2: GEM.dark, grad: [0, 14, 0, 62], hard: 0.6 });
      P.fill(ell(-12, 8, 11, 15, -0.6), { col: [1.4, 2.2, 1.8], step, wob: 0 });
    });
    // the bit, behind the shaft where they meet
    P.with((u, v) => [u * flat, v], () => {
      if (sn) metal(put(sharp(bit)).map(([u, v, k]) => [u + (sn * 40) / flat, v, k]), { col: GOLD.deep, col2: GOLD.dark });
      metal(put(sharp(bit)), { grad: [20, 400, 270, 700] });
      P.fill(put(sharp([[78, 716], [116, 716], [116, 766], [146, 766], [146, 802], [116, 802], [116, 856], [78, 856]])), { col: "#04100a", ink: INK, inkW: w, step, wob: 0 });
      P.line(put([[52, 684], [150, 668], [222, 682]]), [0, 8, 0], GOLD.hi, { step });
    });
    // one round shaft, tapering, lit down its left side
    metal([[-54, 110, 1], [54, 110, 1], [48, 600], [40, 960], [20, 1000], [0, 1012], [-20, 1000], [-40, 960], [-48, 600]], { grad: [-52, 0, 52, 0] });
    P.fill([[14, 112], [54, 112], [48, 600], [40, 960], [12, 1004], [20, 600]], { col: GOLD.deep, a1: 0.65, step });
    P.line([[-36, 140], [-32, 560], [-25, 940]], [0, 13, 0], GOLD.hi, { step, a1: 0.95 });
    collar(150, 78, 24); collar(216, 64, 14); collar(366, 62, 14); collar(742, 60, 15); collar(940, 50, 12);
    // the tower's lit windows
    for (const v of [260, 318, 800, 866]) {
      P.fill([[-18, v + 34, 1], [-18, v + 6], [0, v - 14], [18, v + 6], [18, v + 34, 1]], { col: "#04100a", ink: INK, inkW: w, step, wob: 0 });
      P.fill([[-8, v + 28, 1], [-8, v + 10], [0, v], [8, v + 10], [8, v + 28, 1]], { col: [1.6 * glow, 1.2 * glow, 0.45 * glow], step, wob: 0 });
    }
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
