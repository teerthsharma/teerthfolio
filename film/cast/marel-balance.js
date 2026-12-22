// The brass balance and its two identical weights: Marel's staff head, and at any size the thing the duel is decided on.
const mix = (a, b, u) => a + (b - a) * u;
export const BRASS = { lit: "#ffd489", base: "#d08a35", dark: "#80441c", deep: "#43200f" };
const INK = "#1a0d0c";
const ring = (x, y, rx, ry = rx, n = 14) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

export function weight(P, x, y, r, o = {}) {
  const { z = 0, glow = 0, ink = Math.max(1, r * 0.11) } = o, m = (u, v, c) => [x + u * r, y + v * r, c];
  const s = { z, col: BRASS.base, ink: INK, inkW: ink, shade: BRASS.dark, shadeW: r * 0.7, rim: BRASS.lit, rimW: r * 0.28, rimDir: [-0.8, -0.5] };
  if (glow > 0) P.fill(ring(x, y, r * 2.3), { z, col: [1.5 * glow, 1.1 * glow, 0.5 * glow], add: 1, soft: r * 1.3, wob: 0 });
  P.fill([m(-0.2, -0.95, 1), m(0.2, -0.95, 1), m(0.32, -0.6, 1), m(-0.32, -0.6, 1)], s);
  P.fill(ring(x, y - r * 1.08, r * 0.38, r * 0.3), s);
  const drum = [m(-0.84, -0.56, 1), m(-0.4, -0.7), m(0.4, -0.7), m(0.84, -0.56, 1), m(0.9, 0.86, 1), m(0.5, 1.02), m(-0.5, 1.02), m(-0.9, 0.86, 1)];
  P.fill(drum, s);
  P.line([m(-0.84, -0.54), m(-0.4, -0.38), m(0.4, -0.38), m(0.84, -0.54)], [ink * 0.6, ink, ink * 0.6], INK, { z });
  P.line([m(-0.88, 0.56), m(-0.4, 0.72), m(0.4, 0.72), m(0.88, 0.56)], [ink * 0.6, ink, ink * 0.6], INK, { z });
  P.line([m(-0.5, -0.24), m(-0.56, 0.54)], [0, r * 0.2, 0], "#fff1c8", { z });
}

// the Claimant's weight as it wants it seen: bigger, darker, thorned. base: where it sits
export function shell(P, x, base, r, t = 0) {
  const y = base - r * 1.45, at = (a, d) => [x + Math.cos(a) * r * d, y + Math.sin(a) * r * d * 1.1];
  const thorns = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 6.283 - 1.571, d = i % 2 ? 1.12 : 1.55 + 0.45 * Math.abs(Math.sin(i * 2.7)) + 0.05 * Math.sin(t * 5 + i); return [...at(a, i > 7 && i < 12 ? 1.15 : d), 1]; });
  const s = { ink: "#0c0414", inkW: Math.max(2, r * 0.1), rim: "#d98aff", rimW: r * 0.22, rimDir: [-0.7, -0.7] };
  P.fill(thorns, { ...s, col: "#421c5c", shade: "#200c34", shadeW: r, step: 999 });
  P.fill([[x - r * 0.9, y - r * 0.1, 1], [x - r * 0.1, y - r * 1.0, 1], [x + r * 0.2, y - r * 0.2, 1]], { col: "#6c3090", step: 999 });
  P.fill([[x + r * 0.2, y - r * 0.2, 1], [x + r * 0.9, y + r * 0.3, 1], [x - r * 0.1, y + r * 0.9, 1]], { col: "#2c1040", step: 999 });
  const slit = [[x - r * 0.55, y - r * 0.55], [x + r * 0.05, y - r * 0.1], [x - r * 0.2, y + r * 0.2], [x + r * 0.5, y + r * 0.7]];
  P.line(slit, [0, r * 0.3, r * 0.22, 0], "#0c0414", { step: 999 });
  P.line(slit, [0, r * 0.16, r * 0.11, 0], [1.7, 0.6, 2.2], { step: 999 });
  // short wisps of dusk smoking off the shell, gone with it
  for (let i = 0; i < 4; i++) {
    const a = -2.5 + i * 0.62, w = Math.sin(t * 5 + i * 2) * 0.22, q = [at(a, 1.3), at(a + w, 1.85), at(a - w * 0.6 + 0.12, 2.25)];
    P.line(q, [r * 0.3, r * 0.14, 0], "#1d0a2a", { wob: 1 });
    P.line(q, [r * 0.11, r * 0.05, 0], [1.2, 0.35, 1.5], { wob: 1 });
  }
}

// x, y: the pivot. tilt > 0 puts the right pan down. s = 1 is 330 px wide. crack 0..1 breaks it.
// shelled: the right pan's weight is still wrapped. broke: seconds since the wrapping burst. neg: painted black, to print white.
// lift: [left, right] px a pan is thrown up off its cords, which go slack.
export function balance(P, o = {}) {
  const { x = 640, y = 200, s = 1, tilt = 0, glow = 0, crack = 0, t = 0, z = 0, shelled = false, empty = false, broke = -1, neg = false, lift = [0, 0], ink = Math.max(1.2, 2.8 * Math.min(1.4, s)) } = o;
  const M = (u, v, c) => [x + u * s, y + v * s, c], c = Math.cos(tilt), n = Math.sin(tilt);
  const R = (u, v, k) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, k];
  const K = (col) => (neg ? "#0a0604" : col);
  const metal = { z, col: K(BRASS.base), ink: INK, inkW: ink, shade: K(BRASS.dark), shadeW: 11 * s, rim: neg ? null : BRASS.lit, rimW: 4 * s, rimDir: [-0.5, -0.86] };
  for (const side of [-1, 1]) {
    const up = lift[side < 0 ? 0 : 1], [ex, ey] = R(side * 150, 0), sw = Math.sin(t * 2.4 + side) * 3 * s, drop = ey + 118 * s - up, px = ex + sw;
    const wrapped = side > 0 && shelled;
    if (wrapped) P.fill(ring(px, drop - 40 * s, 52 * s), { z, col: [0.3, 0.06, 0.55], add: 1, soft: 34 * s, a1: 0.5, wob: 0 });
    // the light goes down first, so that the cords stay dark across it
    if (glow > 0) P.fill(ring(px, drop - 22 * s, 56 * s), { z, col: [1.1 * glow, 0.8 * glow, 0.35 * glow], add: 1, soft: 30 * s, a1: 0.6, wob: 0 });
    for (const u of [-58, 0, 58]) {
      const q = up > 0.5 ? [[ex, ey], [mix(ex, px + u * s, 0.55) + Math.sign(u || side) * up * 0.8, mix(ey, drop, 0.55) + up * 0.3], [px + u * s, drop]] : [[ex, ey], [px + u * s, drop]];
      P.line(q, q.map(() => 4.6 * s), INK, { z });
      P.line(q, q.map(() => 2 * s), K(BRASS.base), { z });
    }
    // once the wrapping bursts, the plain weight drops out of it on to the pan
    const fall = side > 0 && broke >= 0 ? 58 * s * (1 - Math.min(1, broke / 0.14) ** 2) + 9 * s * Math.max(0, Math.sin((broke - 0.14) * 22)) * Math.exp(-(broke - 0.14) * 8) * (broke > 0.14) : 0;
    const wy = drop - 22 * s - fall;
    if (neg) { P.fill([[px - 22 * s, wy - 28 * s, 1], [px + 22 * s, wy - 28 * s, 1], [px + 24 * s, wy + 24 * s, 1], [px - 24 * s, wy + 24 * s, 1]], { z, col: "#0a0604" }); P.fill(ring(px, wy - 28 * s, 10 * s), { z, col: "#0a0604" }); }
    else if (!wrapped && !empty) weight(P, px, wy, 24 * s, { z, ink: ink * 0.8 });
    const bowl = [[px - 66 * s, drop, 1], [px - 20 * s, drop + 5 * s], [px + 20 * s, drop + 5 * s], [px + 66 * s, drop, 1], [px + 46 * s, drop + 23 * s], [px, drop + 34 * s], [px - 46 * s, drop + 23 * s]];
    P.fill(bowl, metal);
    if (wrapped) shell(P, px, drop + 2 * s, 30 * s, t);
    if (side > 0 && broke >= 0 && broke < 0.9) for (let i = 0; i < 16; i++) {
      const a = i * 0.393 + 0.5 * Math.sin(i * 7), d = 30 * s + (180 + 190 * Math.abs(Math.sin(i * 3.3))) * s * (1 - Math.exp(-broke * 5)), X = px + Math.cos(a) * d, Y = drop - 44 * s + Math.sin(a) * d * 0.8 + 330 * s * broke * broke, q = (5 + 17 * Math.abs(Math.sin(i * 5.1)) ** 2) * s * (1 - 0.6 * broke), th = a + broke * 11 * (i % 2 ? 1 : -1);
      // a splinter of the shell: no two alike, one edge catching the light
      const v = [0, 1.3, 2.5, 3.9, 5.1].slice(0, 3 + (i % 3)).map((o, k) => { const r = q * (0.45 + 0.9 * Math.abs(Math.sin(i * 2.7 + k * 4.1))); const u = r * Math.cos(o) * 1.5, w = r * Math.sin(o) * 0.55; return [X + u * Math.cos(th) - w * Math.sin(th), Y + u * Math.sin(th) + w * Math.cos(th), 1]; });
      P.fill(v, { z, col: i % 3 ? "#4c2068" : "#2c1040", ink: "#0c0414", inkW: ink, rim: "#e0a0ff", rimW: 6 * s, step: 999 });
    }
    if (!neg) P.line([[px - 62 * s, drop + 2 * s], [px, drop + 9 * s], [px + 62 * s, drop + 2 * s]], [1 * s, 4 * s, 1 * s], BRASS.lit, { z });
  }
  P.fill([R(-160, -4), R(-90, -12), R(0, -15), R(90, -12), R(160, -4), R(152, 7), R(90, 2), R(0, 11), R(-90, 2), R(-152, 7)], metal);
  for (const side of [-1, 1]) {
    P.line([R(side * 148, -2), R(side * 168, -14), R(side * 176, 2), R(side * 164, 11), R(side * 156, 3)], [9 * s, 8 * s, 6 * s, 4 * s, 0], INK, { z });
    P.line([R(side * 148, -2), R(side * 168, -14), R(side * 176, 2), R(side * 164, 11), R(side * 156, 3)], [5 * s, 4 * s, 3 * s, 2 * s, 0], K(BRASS.base), { z });
  }
  P.fill([R(-7, -10), R(0, -82, 1), R(7, -10)], metal);
  P.fill(ring(x, y, 27 * s), metal);
  P.fill(ring(x, y, 17 * s), { z, col: K(BRASS.deep), ink: INK, inkW: ink * 0.6 });
  for (const v of [-5.5, 5.5]) P.line([M(-9, v), M(9, v)], [2 * s, 5 * s, 2 * s], glow && !neg ? [1.6, 1.4, 0.9] : BRASS.lit, { z });
  if (crack <= 0) return;
  for (let i = 0; i < 9; i++) {
    let a = i * 0.71 + 0.4, u = 0, v = 0; const q = [M(0, 0, 1)];
    for (let k = 0; k < 5; k++) { const L = 46 * crack * (1 + 0.5 * Math.sin(i * 7 + k)); a += 0.9 * Math.sin(i * 13 + k * 5); u += Math.cos(a) * L; v += Math.sin(a) * L; q.push(M(u, v, 1)); }
    P.line(q, [9 * s, 6 * s, 0], INK, { z, wob: 0 });
    P.line(q, [5 * s, 3 * s, 0], [2.6, 2.2, 1.6], { z, wob: 0 });
  }
}
