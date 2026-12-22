// HOARD's flippers, wrist at the origin, tips up (negative y), thumb toward +x. A mitten for the figure, a webbed one for the close snap.
import { ell, GEM, glint, GOLD, INK, limb, sharp, xf } from "./hoard-keys.js";

export const SKIN = { lit: "#d9dce5", base: "#bfc3d0", dark: "#878ca1", deep: "#4c5062" };

const band = (P, pts, w, clip) => {
  P.line(pts, [w + 6, w + 7, w + 6], INK, { clip });
  P.line(pts, [w, w + 1, w], GOLD.base, { clip });
  P.line(pts.map(([x, y]) => [x - 1.5, y - w * 0.24]), [1, w * 0.3, 1], GOLD.hi, { clip });
};
const gem = (P, x, y, r, glow) => {
  P.fill(ell(x, y, r, r * 1.15), { col: GEM.base, col2: GEM.dark, grad: [x, y - r, x, y + r], ink: INK, inkW: 1.8, wob: 0 });
  P.fill(ell(x - r * 0.3, y - r * 0.4, r * 0.32, r * 0.36), { col: [1.3 * glow, 2.2 * glow, 1.7 * glow], wob: 0 });
};

// ---- the mitten: three round digit tips and a thumb nub, a ring on each
const MITT = [[-30, 14], [-46, -28], [-64, -74], [-64, -116], [-46, -140], [-24, -128, 1], [-14, -154], [12, -160], [26, -136, 1], [46, -146], [64, -126], [62, -90], [50, -62], [76, -60], [84, -36], [66, -18], [42, -20, 1], [32, 14]];
export function mitten(P, { x, y, s = 1, ang = 0, flat = 1, mirror = false, glow = 1, rim = "#ffcf66", spark = 0 }) {
  const at = xf(x, y, s, ang, mirror ? -1 : 1);
  P.with(at, () => P.with((u, v) => [u * flat, v], () => {
    P.fill(MITT, { col: SKIN.lit, col2: SKIN.base, grad: [-50, -130, 40, 0], hard: 0.85, ink: INK, inkW: 4, inkV: 0.7, tex: 0.2, shade: SKIN.dark, shadeW: 26, rim, rimW: 6, rimDir: [-0.9, -0.4] });
    for (const q of [[[-24, -128], [-24, -100], [-19, -78]], [[26, -136], [22, -104], [15, -82]], [[42, -20], [46, -40], [50, -62]]]) P.line(q, [5, 3.4, 0], INK);
    for (const q of [[[-58, -104], [-42, -98], [-26, -108]], [[-19, -122], [2, -114], [22, -122]], [[30, -112], [46, -106], [64, -112]], [[52, -44], [66, -40], [82, -46]]]) band(P, q, 8, MITT);
    gem(P, 2, -115, 9, glow);
    gem(P, -42, -100, 6, glow);
    glint(P, 46, -108, 7, 0.8 * glow);
    P.line([[-30, -52], [-6, -40], [20, -46]], [0, 2.2, 0], SKIN.deep);
  }));
  if (spark > 0) {
    const [px, py] = at(60, -120);
    glint(P, px, py, 30 * s, spark);
    for (let i = 0; i < 7; i++) { const a = -2.3 + i * 0.5, r0 = (40 + (i % 2) * 10) * s, r1 = (74 + 14 * (i % 3)) * s; P.line(sharp([[px + r0 * Math.cos(a), py + r0 * Math.sin(a)], [px + r1 * Math.cos(a), py + r1 * Math.sin(a)]]), [7 * s, 0], [2.4, 2, 0.8], { wob: 0 }); }
  }
}

// ---- the close snapping flipper, from the side. Each digit: a spine of [x, y, width]
const CURLED = { ring: [[-30, -60, 34], [-80, -74, 32], [-84, -46, 27], [-52, -40, 22]], pinky: [[-28, -24, 30], [-68, -30, 28], [-70, -4, 23], [-40, 0, 19]] };
const POSES = {
  // the middle digit arches over and its pad sits on the thumb's, one clear hole under the pair
  ready: { index: [[-34, -82, 42], [-72, -104, 35], [-82, -134, 29], [-64, -148, 24]], middle: [[-14, -94, 48], [-42, -172, 39], [-14, -214, 33], [30, -200, 28]], thumb: [[26, -4, 66], [84, -62, 50], [94, -130, 39], [54, -182, 33]] },
  press: { index: [[-34, -82, 42], [-72, -100, 35], [-84, -128, 29], [-68, -144, 24]], middle: [[-14, -92, 56], [-34, -162, 46], [-6, -194, 39], [34, -180, 34]], thumb: [[26, -4, 74], [82, -60, 58], [88, -118, 47], [54, -166, 39]] },
  // loosed: the middle digit slapped down onto the palm, the others folded
  snap: { index: [[-34, -82, 42], [-60, -116, 35], [-50, -140, 29], [-28, -138, 24]], middle: [[-10, -92, 48], [2, -150, 40], [36, -118, 34], [26, -54, 31]], thumb: [[26, -4, 66], [80, -54, 48], [96, -102, 36], [88, -144, 28]] },
};
export const between = (a, b, u) => Object.fromEntries(Object.keys(POSES[a]).map((n) => [n, POSES[a][n].map((p, i) => p.map((v, j) => v + (POSES[b][n][i][j] - v) * u))]));
const PALM = [[-36, 18], [-52, -24], [-56, -72], [-40, -104], [-8, -112], [22, -92], [50, -60], [52, -12], [40, 22]];

// pose: "ready" | "snap" | a lerp from between(); smear 0..1 draws the middle digit caught half way down
export function hand(P, { pose = "ready", x, y, s = 1, ang = 0, glow = 1, rim = "#ffcf66", smear = 0, spark = false }) {
  const H = typeof pose === "string" ? POSES[pose] : pose, o = { ink: INK, inkW: 3 * Math.sqrt(s), inkV: 0.7, tex: 0.18, wob: 0.4 };
  const digit = (sp, w = 11, jewel = 0) => {
    const q = limb(sp);
    P.fill(q, { ...o, col: SKIN.lit, col2: SKIN.base, grad: [sp[0][0] - 20, sp[0][1], sp[0][0] + 30, sp[0][1]], hard: 0.85, shade: SKIN.dark, shadeW: 14, rim, rimW: 4, rimDir: [-0.9, -0.4] });
    const [a, b, c] = sp, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, u = 0.66, mx = a[0] + dx * u, my = a[1] + dy * u, h = a[2] * 0.8;
    band(P, [[mx - nx * h, my - ny * h], [mx + (dx / l) * 6, my + (dy / l) * 6], [mx + nx * h, my + ny * h]], w, q);
    if (jewel) gem(P, mx + (dx / l) * 5, my + (dy / l) * 5, jewel, glow);
    P.line([[b[0] - b[2] * 0.2, b[1] + 6], [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 + 5], [c[0] + 4, c[1] + 6]], [0, 1.6, 0], SKIN.deep, { a1: 0.8 });
  };
  P.with(xf(x, y, s, ang), () => {
    const snapped = pose === "snap";
    digit(H.index, 12, 7);
    if (!snapped && smear <= 0) digit(H.middle, 13);
    P.fill(PALM, { ...o, col: SKIN.lit, col2: SKIN.base, grad: [-30, -90, 50, 10], hard: 0.85, shade: SKIN.dark, shadeW: 22, rim, rimW: 4, rimDir: [-0.9, -0.3] });
    P.line([[34, -10], [8, -40], [6, -72]], [0, 3, 0], SKIN.deep);
    digit(CURLED.ring, 10, 7); digit(CURLED.pinky, 9);
    digit(H.thumb, 15, 10);
    if (snapped) {
      digit(H.middle, 13);
      for (const [a, b] of [[[50, -46], [82, -34]], [[42, -30], [64, -6]], [[24, -26], [26, 2]]]) P.line([a, b], [8, 0], "#ffe6a0", { wob: 0 });
    }
    if (smear > 0) {
      // the two frames between: the digit solid half way down, speed arcs where it left
      digit([[-14, -94, 54], [-16, -168, 44], [32, -164, 36], [50, -100, 30]], 13);
      for (const k of [0, 18, 36]) P.line([[-20 + k, -220 + k * 0.6], [40 + k, -214 + k], [70 + k * 0.5, -160 + k]], [0, 8, 0], "#fff4c8", { wob: 0 });
    } else if (!snapped) {
      // the pads bite: short ticks off the point where they meet
      const [x, y] = H.thumb[3];
      for (const [a, r] of [[-2.1, 1], [-1.45, 1.4], [-0.8, 1]]) P.line([[x - 8 + 34 * Math.cos(a), y - 14 + 34 * Math.sin(a)], [x - 8 + (34 + 22 * r) * Math.cos(a), y - 14 + (34 + 22 * r) * Math.sin(a)]], [6, 0], "#ffe6a0", { wob: 0 });
    }
    if (spark) {
      glint(P, 34, -52, 28, glow);
      for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.34, r0 = 76 + (i % 2) * 8, r1 = 116 + 30 * ((i * 7) % 3) / 2; P.line(sharp([[34 + r0 * Math.cos(a), -60 + r0 * Math.sin(a)], [34 + r1 * Math.cos(a), -60 + r1 * Math.sin(a)]]), [7, 0], [2.6, 2.2, 0.9], { wob: 0 }); }
    }
  });
}
