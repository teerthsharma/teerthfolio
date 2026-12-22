// HOARD's hands: wrist at the origin, fingers up (negative y), thumb toward +x in the palm view; a ring on every finger.
import { ell, GEM, glint, GOLD, INK, limb, sharp, xf } from "./hoard-keys.js";

export const SKIN = { lit: "#d2a48c", base: "#c29280", dark: "#8c6056", deep: "#5a3a38" };

// each finger: a spine of [x, y, width]
const POSES = {
  // middle finger pressed on the thumb, about to snap
  ready: {
    palm: true,
    index: [[-30, -84, 29], [-40, -126, 26], [-34, -160, 22], [-18, -180, 17]],
    ring: [[18, -92, 28], [27, -118, 25], [24, -94, 23], [12, -72, 20]],
    pinky: [[34, -76, 24], [46, -94, 21], [44, -76, 19], [32, -58, 16]],
    middle: [[-7, -94, 30], [-4, -144, 27], [14, -168, 23], [36, -168, 17]],
    thumb: [[18, -12, 42], [56, -60, 32], [64, -116, 25], [42, -162, 19]],
  },
  // the snap has gone off: the middle finger down in the palm, the thumb flicked out
  snap: {
    palm: true,
    index: [[-30, -84, 29], [-44, -126, 26], [-42, -164, 22], [-28, -188, 17]],
    ring: [[18, -92, 28], [27, -116, 25], [23, -90, 23], [10, -68, 20]],
    pinky: [[34, -76, 24], [46, -92, 21], [43, -72, 19], [30, -56, 16]],
    middle: [[-7, -94, 30], [-9, -138, 27], [6, -108, 23], [20, -56, 18]],
    thumb: [[18, -12, 42], [56, -54, 32], [74, -102, 24], [90, -146, 17]],
  },
  // back of the hand, hanging loose
  rest: {
    index: [[-27, -80, 30], [-38, -128, 26], [-40, -168, 22], [-36, -198, 17]],
    middle: [[-6, -88, 31], [-9, -144, 27], [-6, -188, 23], [2, -216, 17]],
    ring: [[15, -86, 29], [20, -138, 26], [27, -176, 22], [31, -202, 17]],
    pinky: [[33, -72, 25], [47, -110, 22], [57, -138, 19], [62, -160, 14]],
    thumb: [[-22, -16, 40], [-56, -62, 30], [-66, -102, 23], [-60, -128, 17]],
  },
  // back of a loose fist the cheek rests on
  prop: {
    curled: true,
    pinky: [[30, -68, 25], [46, -96, 23], [62, -90, 20], [62, -68, 16]],
    ring: [[16, -82, 29], [26, -118, 27], [48, -122, 23], [56, -100, 18]],
    middle: [[-6, -86, 31], [-2, -132, 29], [24, -144, 25], [36, -124, 19]],
    index: [[-28, -76, 31], [-34, -126, 28], [-12, -152, 24], [8, -144, 18]],
    thumb: [[-22, -16, 40], [-48, -62, 31], [-40, -104, 24], [-18, -126, 18]],
  },
};
const PALM = [[-29, 14], [-33, -18], [-46, -60], [-46, -90], [-26, -102], [2, -106], [30, -98], [46, -74], [48, -38], [34, 14]];

export function hand(P, { pose = "rest", x, y, s = 1, ang = 0, mirror = false, glow = 1, rim = "#ffcf66" }) {
  const H = POSES[pose], o = { ink: INK, inkW: 2.6 * Math.sqrt(s), inkV: 0.7, tex: 0.18, wob: 0.4 };
  const finger = (name, i) => {
    const sp = H[name], q = limb(sp);
    P.fill(q, { ...o, col: SKIN.lit, shade: SKIN.dark, shadeW: 13, rim, rimW: 3.5, rimDir: [-0.9, -0.4] });
    // knuckle creases, then the ring on the first bone
    const across = (a, b, u, k) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (a[2] + (b[2] - a[2]) * u) * k, mx = a[0] + dx * u, my = a[1] + dy * u, nx = (-dy / l) * w, ny = (dx / l) * w; return [[mx - nx, my - ny], [mx + (dx / l) * 3, my + (dy / l) * 3], [mx + nx, my + ny]]; };
    P.line(across(sp[1], sp[2], 0.05, 0.34), [0, 1.7, 0], INK, { a1: 0.75 });
    P.line(across(sp[2], sp[3], 0.02, 0.3), [0, 1.4, 0], INK, { a1: 0.65 });
    const band = across(sp[0], sp[1], 0.62, 0.55), thick = name === "thumb" || i % 2 ? 13 : 10;
    P.line(band, [thick + 4, thick + 5, thick + 4], INK);
    P.line(band, [thick, thick + 1, thick], GOLD.base);
    P.line(band.map(([u, v]) => [u - 1.5, v - 2.5]), [1, 3.2, 1], GOLD.hi);
    const [gx, gy] = band[1];
    if (i % 2 === 0) { P.fill(ell(gx, gy, 6.4, 7.4), { col: GEM.base, ink: INK, inkW: 1.6, wob: 0 }); P.fill(ell(gx - 2, gy - 2.6, 2, 2.4), { col: [1.3, 2.4, 1.8], wob: 0 }); }
    else glint(P, gx - 3, gy - 4, 7, 0.8 * glow);
    if (!H.palm && !H.curled) { const [p, e] = [sp[2], sp[3]], u = (k) => [p[0] + (e[0] - p[0]) * k, p[1] + (e[1] - p[1]) * k]; P.fill(limb([[...u(0.7), 7], [...u(0.9), 8], [...u(1.08), 4]]), { col: GEM.dark, col2: GEM.base, grad: [...u(0.6), ...u(1.1)], ink: INK, inkW: 1.4, wob: 0 }); }
  };
  const palm = () => {
    P.fill(PALM, { ...o, col: SKIN.base, shade: SKIN.dark, shadeW: 24, rim, rimW: 4, rimDir: [-0.9, -0.3] });
    if (H.palm) for (const q of [[[-36, -62], [-8, -76], [30, -70]], [[-34, -44], [-2, -50], [16, -30]], [[14, -8], [4, -38], [28, -66]]]) P.line(q, [0, 1.8, 0], SKIN.deep, { a1: 0.9 });
    else for (const [u, v] of [[-28, -84], [-6, -92], [15, -90], [33, -76]]) P.line([[u - 9, v + 4], [u, v - 3], [u + 9, v + 3]], [0, 2, 0], INK, { a1: 0.8 });
  };
  P.with(xf(x, y, s, ang, mirror ? -1 : 1), () => {
    if (H.palm) { palm(); ["index", "pinky", "ring", "middle", "thumb"].forEach(finger); }
    else if (H.curled) { palm(); ["pinky", "ring", "middle", "index", "thumb"].forEach(finger); }
    else { ["thumb", "pinky", "ring", "middle", "index"].forEach(finger); palm(); }
    if (pose === "snap") {
      glint(P, 44, -116, 22, glow);
      for (let i = 0; i < 9; i++) { const a = -2.7 + i * 0.52, r0 = 44 + (i % 2) * 8, r1 = 70 + 34 * ((i * 7) % 3) / 2; P.line(sharp([[36 + r0 * Math.cos(a), -108 + r0 * Math.sin(a)], [36 + r1 * Math.cos(a), -108 + r1 * Math.sin(a)]]), [6, 0], [2.6, 2.2, 0.9], { wob: 0 }); }
      P.line(Array.from({ length: 14 }, (_, i) => { const a = -3.4 + i * 0.33; return [36 + 82 * Math.cos(a), -108 + 82 * Math.sin(a)]; }), [0, 3.4, 0], [2.2, 1.8, 0.7], { wob: 0, a1: 0.8 });
    }
  });
}
