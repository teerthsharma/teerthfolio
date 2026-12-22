// HOARD's flippers, wrist at the origin, tips up (negative y), thumb toward +x. A mitten for the figure, a webbed one for the close snap.
import { mix } from "../painter.js";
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

// ---- the close snapping flipper, from the side: one silhouette (heel, the middle digit arching over, its pad on the thumb's, the
// thumb wedge back down), with the clear hole under the pads and two curled digits tucked behind as a single mass
const POSES = {
  ready: [[-52, 34], [-64, -16], [-66, -70], [-64, -128], [-52, -180], [-24, -218], [14, -232], [48, -218], [62, -192], [56, -176], [38, -168, 1], [26, -188], [6, -192], [-12, -176], [-16, -150], [-8, -120], [12, -100], [34, -96], [48, -114], [46, -142], [38, -168, 1], [64, -180], [88, -168], [106, -132], [112, -86], [96, -34], [62, 34]],
  // squeezed: the pads bite down and past each other, the hole flattens, the wedge swells
  press: [[-52, 34], [-68, -16], [-72, -66], [-72, -116], [-60, -162], [-34, -194], [6, -204], [46, -188], [66, -158], [58, -138], [36, -130, 1], [24, -152], [4, -160], [-14, -148], [-20, -128], [-12, -106], [8, -94], [30, -90], [46, -100], [46, -114], [36, -130, 1], [68, -154], [98, -148], [118, -114], [122, -74], [102, -28], [62, 34]],
  // loosed: the hole gone, the middle digit's root left standing and the thumb flicked up
  snap: [[-52, 34], [-64, -16], [-66, -66], [-60, -108], [-44, -132], [-22, -142], [2, -136], [16, -122], [20, -112], [24, -108], [28, -104, 1], [28, -105], [28, -106], [28, -107], [28, -108], [30, -108], [32, -108], [34, -108], [38, -112], [44, -126], [52, -148, 1], [58, -182], [80, -192], [98, -174], [108, -100], [96, -34], [62, 34]],
};
const CURLED = [[-40, -122], [-86, -136], [-120, -118], [-124, -92], [-104, -74, 1], [-126, -56], [-124, -28], [-96, -8], [-40, -4]];
export const between = (a, b, u) => POSES[a].map((p, i) => [mix(p[0], POSES[b][i][0], u), mix(p[1], POSES[b][i][1], u), p[2]]);

// pose: "ready" | "press" | "snap" | a lerp from between(); smear 0..1 draws the middle digit caught half way down
export function hand(P, { pose = "ready", x, y, s = 1, ang = 0, glow = 1, rim = "#ffcf66", smear = 0, spark = false }) {
  const Q = typeof pose === "string" ? POSES[pose] : pose, o = { ink: INK, inkW: 3.4 * Math.sqrt(s), inkV: 0.7, tex: 0.18, wob: 0.4 };
  const skin = { ...o, col: SKIN.lit, col2: SKIN.base, grad: [-40, -110, 80, 10], hard: 0.85, shade: SKIN.dark, shadeW: 24, rim, rimW: 5, rimDir: [-0.9, -0.4] };
  P.with(xf(x, y, s, ang), () => {
    P.fill(CURLED, { ...skin, col: SKIN.base, col2: SKIN.dark });
    band(P, [[-98, -136], [-86, -106], [-88, -76]], 10, CURLED);
    band(P, [[-104, -66], [-94, -38], [-96, -8]], 10, CURLED);
    gem(P, -87, -106, 7, glow);
    P.fill(Q, skin);
    const snapped = pose === "snap";
    // the creases that part the thumb wedge and the finger from the palm
    P.line([[30, -90], [48, -56], [44, -14], [26, 8]], [1, 5, 4, 0], SKIN.deep);
    P.line([[-52, -92], [-24, -78], [4, -80]], [0, 3.4, 0], SKIN.deep);
    if (snapped || smear > 0) {
      // the middle digit: slapped down onto the palm, or still solid on its way there
      const q = limb(smear > 0 ? [[-30, -96, 62], [-24, -176, 48], [26, -172, 40], [42, -118, 34]] : [[-32, -108, 62], [8, -124, 48], [36, -92, 40], [30, -46, 34]]);
      P.fill(q, skin);
    }
    if (snapped) for (const [a, b] of [[[58, -60], [90, -48]], [[52, -38], [76, -12]], [[34, -30], [36, -2]]]) P.line([a, b], [8, 0], "#ffe6a0", { wob: 0 });
    if (smear > 0) for (const k of [0, 18, 36]) P.line([[-20 + k, -238 + k * 0.6], [46 + k, -230 + k], [78 + k * 0.5, -174 + k]], [0, 8, 0], "#fff4c8", { wob: 0 });
    else if (!snapped) {
      // the pads bite: short ticks off the point where they meet
      const [u, v] = Q[10];
      for (const [a, r] of [[-2.1, 1], [-1.45, 1.4], [-0.8, 1]]) P.line([[u + 76 * Math.cos(a), v + 76 * Math.sin(a)], [u + (76 + 22 * r) * Math.cos(a), v + (76 + 22 * r) * Math.sin(a)]], [6, 0], "#ffe6a0", { wob: 0 });
    }
    if (spark) {
      glint(P, 34, -52, 28, glow);
      for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.34, r0 = 92 + (i % 2) * 8, r1 = 132 + 30 * ((i * 7) % 3) / 2; P.line(sharp([[34 + r0 * Math.cos(a), -60 + r0 * Math.sin(a)], [34 + r1 * Math.cos(a), -60 + r1 * Math.sin(a)]]), [7, 0], [2.6, 2.2, 0.9], { wob: 0 }); }
    }
  });
}
