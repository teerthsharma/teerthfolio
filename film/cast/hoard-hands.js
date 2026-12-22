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

// ---- the close snapping flipper: palm, the fist of the others, and the two that do it, each thick as a sausage, bowed over and
// under into one closed ring. Snapped: one digit up, the thumb flung clear of the palm, the other curled away
const CURLED = [[-40, -122], [-86, -136], [-120, -118], [-124, -92], [-104, -74, 1], [-126, -56], [-124, -28], [-96, -8], [-40, -4]];
const PALM = [[-54, 34], [-70, -22], [-70, -78], [-48, -114], [-6, -126], [34, -100], [66, -66], [70, -12], [60, 34]];
const INDEX = [[-40, -92, 70], [-70, -158, 58], [-48, -192, 48], [-10, -180, 40]]; // after the snap: curled over
// spines at rest and squeezed
const MIDDLE = [[[-20, -104, 84], [-32, -192, 68], [12, -254, 60], [84, -252, 54], [124, -210, 46]], [[-20, -104, 84], [-40, -184, 70], [4, -248, 62], [80, -244, 56], [128, -194, 48]]];
const THUMB = [[[44, -36, 92], [112, -76, 66], [140, -132, 56], [134, -176, 48]], [[44, -36, 96], [118, -82, 72], [142, -142, 62], [126, -192, 50]]];
const FLAT = [[-4, -100, 60], [26, -140, 48], [50, -108, 40], [44, -62, 32], [28, -40, 28]]; // the middle finger, slapped onto the palm
const FLUNG = [[44, -34, 90], [112, -82, 62], [146, -152, 52], [148, -250, 46]]; // the thumb, sprung back
export const CONTACT = [130, -194];

// press 0..1 squeezes; smear 0..1 draws the middle digit caught half way down
export function hand(P, { pose = "ready", press = 0, x, y, s = 1, ang = 0, glow = 1, rim = "#ffcf66", smear = 0, spark = false }) {
  const o = { ink: INK, inkW: 3.6 * Math.sqrt(s), inkV: 0.7, tex: 0.18, wob: 0.4 }, snapped = pose === "snap";
  const skin = { ...o, col: SKIN.lit, col2: SKIN.base, grad: [-40, -180, 90, 10], hard: 0.85, shade: SKIN.dark, shadeW: 16, rim, rimW: 5, rimDir: [-0.9, -0.4] };
  const lerp = ([a, b]) => a.map((p, i) => p.map((v, j) => mix(v, b[i][j], press)));
  const digit = (spine) => {
    P.fill(limb(spine), skin);
    const [a, b] = spine.slice(-3);
    P.line([[b[0] - b[2] * 0.4, b[1] + 4], [b[0], b[1] + 10], [b[0] + b[2] * 0.3, b[1] + 6]], [0, 3, 0], SKIN.deep);
    P.line([[a[0] - a[2] * 0.3, a[1] + 10], [a[0] + 4, a[1] + 14], [a[0] + a[2] * 0.3, a[1] + 8]], [0, 2.4, 0], SKIN.deep);
  };
  P.with(xf(x, y, s, ang), () => {
    P.fill(CURLED, { ...skin, col: SKIN.base, col2: SKIN.dark });
    band(P, [[-98, -136], [-86, -106], [-88, -76]], 10, CURLED);
    gem(P, -87, -106, 7, glow);
    if (snapped) digit(INDEX);
    else if (!smear) digit(lerp(MIDDLE));
    P.fill(PALM, skin);
    if (snapped) band(P, [[-96, -150], [-70, -160], [-42, -148]], 9, limb(INDEX));
    else if (!smear) band(P, [[-70, -184], [-34, -164], [4, -188]], 9, limb(lerp(MIDDLE)));
    digit(snapped || smear ? FLUNG : lerp(THUMB));
    P.line([[20, -18], [48, -40], [56, -70]], [1, 4.4, 0], SKIN.deep);
    P.line([[-52, -76], [-24, -62], [6, -68]], [0, 3.4, 0], SKIN.deep);
    if (snapped) {
      digit(FLAT);
      for (const [a, b] of [[[66, -16], [104, 4]], [[50, 0], [64, 34]], [[14, -8], [4, 26]]]) P.line([a, b], [9, 0], "#ffe6a0", { wob: 0 });
    }
    if (smear > 0) {
      // one drawing for the whole fall: from where the pads met to the palm, a single stretched shape
      P.fill([[82, -254], [152, -200], [134, -112], [70, -46], [18, -42, 1], [14, -106], [-24, -196, 1], [6, -252]], skin);
      for (const k of [0, 26, 52]) P.line([[66 + k, -290 + k], [150 + k * 0.6, -224 + k], [154 - k * 0.3, -120 + k * 0.8]], [0, 9, 0], "#fff4c8", { wob: 0 });
    } else if (!snapped) {
      const [u, v] = CONTACT;
      for (const [a, r] of [[-1.5, 1.1], [-0.85, 1.5], [-0.2, 1]]) P.line([[u + 34 * Math.cos(a), v + 34 * Math.sin(a)], [u + (34 + 30 * r * (0.5 + press)) * Math.cos(a), v + (34 + 30 * r * (0.5 + press)) * Math.sin(a)]], [6, 0], "#ffe6a0", { wob: 0 });
    }
    if (spark) {
      glint(P, 36, -38, 26, glow);
      for (let i = 0; i < 7; i++) { const a = -0.7 + i * 0.32, r0 = 150 + (i % 2) * 8, r1 = 196 + 30 * ((i * 7) % 3) / 2; P.line(sharp([[20 + r0 * Math.cos(a), -80 + r0 * Math.sin(a)], [20 + r1 * Math.cos(a), -80 + r1 * Math.sin(a)]]), [7, 0], [2.6, 2.2, 0.9], { wob: 0 }); }
    }
  });
}
