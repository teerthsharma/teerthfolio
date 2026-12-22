// The brass balance and its two identical weights: Marel's staff head, and at any size the thing the duel is decided on.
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

// x, y: the pivot. tilt > 0 puts the right pan down. s = 1 is 330 px wide. crack 0..1 breaks it.
export function balance(P, o = {}) {
  const { x = 640, y = 200, s = 1, tilt = 0, glow = 0, crack = 0, t = 0, z = 0, ink = Math.max(1.2, 2.8 * Math.min(1.4, s)) } = o;
  const M = (u, v, c) => [x + u * s, y + v * s, c], c = Math.cos(tilt), n = Math.sin(tilt);
  const R = (u, v, k) => [x + (u * c - v * n) * s, y + (u * n + v * c) * s, k];
  const metal = { z, col: BRASS.base, ink: INK, inkW: ink, shade: BRASS.dark, shadeW: 11 * s, rim: BRASS.lit, rimW: 4 * s, rimDir: [-0.5, -0.86] };
  for (const side of [-1, 1]) {
    const [ex, ey] = R(side * 150, 0), sw = Math.sin(t * 2.4 + side) * 3 * s, drop = ey + 118 * s, px = ex + sw;
    for (const u of [-58, 0, 58]) {
      P.line([[ex, ey], [px + u * s, drop]], [4.6 * s, 4.6 * s], INK, { z });
      P.line([[ex, ey], [px + u * s, drop]], [2 * s, 2 * s], BRASS.base, { z });
    }
    weight(P, px, drop - 22 * s, 24 * s, { z, glow, ink: ink * 0.8 });
    const bowl = [[px - 66 * s, drop, 1], [px - 20 * s, drop + 5 * s], [px + 20 * s, drop + 5 * s], [px + 66 * s, drop, 1], [px + 46 * s, drop + 23 * s], [px, drop + 34 * s], [px - 46 * s, drop + 23 * s]];
    P.fill(bowl, metal);
    P.line([[px - 62 * s, drop + 2 * s], [px, drop + 9 * s], [px + 62 * s, drop + 2 * s]], [1 * s, 4 * s, 1 * s], BRASS.lit, { z });
  }
  P.fill([R(-160, -4), R(-90, -12), R(0, -15), R(90, -12), R(160, -4), R(152, 7), R(90, 2), R(0, 11), R(-90, 2), R(-152, 7)], metal);
  for (const side of [-1, 1]) {
    P.line([R(side * 148, -2), R(side * 168, -14), R(side * 176, 2), R(side * 164, 11), R(side * 156, 3)], [9 * s, 8 * s, 6 * s, 4 * s, 0], INK, { z });
    P.line([R(side * 148, -2), R(side * 168, -14), R(side * 176, 2), R(side * 164, 11), R(side * 156, 3)], [5 * s, 4 * s, 3 * s, 2 * s, 0], BRASS.base, { z });
  }
  P.fill([R(-7, -10), R(0, -82, 1), R(7, -10)], metal);
  P.fill(ring(x, y, 27 * s), metal);
  P.fill(ring(x, y, 17 * s), { z, col: BRASS.deep, ink: INK, inkW: ink * 0.6 });
  for (const v of [-5.5, 5.5]) P.line([M(-9, v), M(9, v)], [2 * s, 5 * s, 2 * s], glow ? [1.6, 1.4, 0.9] : BRASS.lit, { z });
  if (crack <= 0) return;
  for (let i = 0; i < 9; i++) {
    let a = i * 0.71 + 0.4, u = 0, v = 0; const q = [M(0, 0, 1)];
    for (let k = 0; k < 5; k++) { const L = 46 * crack * (1 + 0.5 * Math.sin(i * 7 + k)); a += 0.9 * Math.sin(i * 13 + k * 5); u += Math.cos(a) * L; v += Math.sin(a) * L; q.push(M(u, v, 1)); }
    P.line(q, [9 * s, 6 * s, 0], INK, { z, wob: 0 });
    P.line(q, [5 * s, 3 * s, 0], [2.6, 2.2, 1.6], { z, wob: 0 });
  }
}
