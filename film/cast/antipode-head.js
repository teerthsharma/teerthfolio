// The pup's face on the shared seal head: its cream, one round outline, its tan muzzle and blush, and a grin in place of the fangs.
import { SKULL, both, flip, sealHead } from "./seal-head.js";

const INK = "#0b0708", MIRROR = [(p) => p, flip];
export const PAL = { fur: "#f3ebdc", dark: "#cdb9a8", light: "#f9f4e9", pale: "#fcf7ec", nose: "#2a232c", eye: "#ff5600", eyeDark: "#480800", eyeHot: [2.3, 0.62, 0.02] };
const MUZZLE = "#f4ddb8";
export const ROUND = both([[640, 94], [588, 100], [542, 122], [508, 160], [488, 208], [481, 262], [490, 312], [516, 352], [552, 381], [596, 396], [640, 401]]);

// sealHead with its tufts, fur ticks and old-man folds left out, and its skull swapped for the round one
const pup = (P, rim) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => {
    if (q === SKULL) return P.fill(ROUND, { col: PAL.fur, col2: PAL.dark, grad: [650, 300, 580, 200], hard: 0, ink: INK, inkW: 5, tex: 0.18, rim, rimW: 12, rimDir: [0.85, -0.5] });
    if (o.clip === SKULL) o = { ...o, clip: ROUND };
    if (o.a1 === 0.72 || o.a1 === 0.8) return; // the grown animal's jaw planes; the pup gets one chin shadow
    if (o.z === 8) o = { ...o, a1: 0.3 };
    if (o.z === 26 && o.col === PAL.pale) o = { ...o, col: MUZZLE, col2: "#e9c9a0", ink: INK, inkW: 1.8 };
    P.fill(q, o);
  },
  line: (q, w, col, o = {}) => {
    if ([-14, -6, -4, 10, 16, 18].includes(o.z) || o.clip === SKULL || (o.z === 14 && o.a1 < 1)) return;
    P.line(q, w, col, o);
  },
});

// a wide closed-to-open grin under the lip, two small canines and no tooth rows
function mouth(P, grin, shout) {
  const g = shout ? 1 : Math.max(0, Math.min(1, grin)), d = shout ? 74 : 6 + 36 * g, open = shout || g > 0.45;
  const top = [[566, 284, 1], [590, 298], [614, 300], [640, 292], [666, 300], [690, 298], [714, 284, 1]];
  if (!open) {
    P.line([[554, 281], [566, 290], [588, 299]], [0, 4.5, 2], INK, { z: 30 });
    for (const m of MIRROR) P.line(m([[566, 290], [556, 282], [552, 272]]), [3.5, 3, 0], INK, { z: 30 });
    P.fill([[676, 298, 1], [690, 297, 1], [682, 311, 1]], { z: 30, col: "#fffaf0", ink: INK, inkW: 2.2 });
    return;
  }
  const maw = [...top, [700, 292 + d * 0.55], [674, 297 + d * 0.92], [640, 299 + d], [606, 297 + d * 0.92], [580, 292 + d * 0.55]];
  P.fill(maw, { z: 28, col: "#2a060d", col2: "#6a141c", grad: [640, 300, 640, 300 + d], ink: INK, inkW: 4.6 });
  P.fill([[592, 300 + d * 0.84], [614, 300 + d * 0.62], [640, 300 + d * 0.7], [666, 300 + d * 0.62], [688, 300 + d * 0.84], [640, 306 + d]], { z: 28, clip: maw, col: "#d8535a", col2: "#8c2030", grad: [640, 300 + d * 0.6, 640, 300 + d], hard: 0.7, ink: INK, inkW: 2 });
  for (const m of MIRROR) P.fill(m([[588, 296, 1], [606, 298, 1], [598, 316, 1]]), { z: 30, clip: maw, col: "#fffaf0", ink: INK, inkW: 2 });
  P.line(top, [2, 4, 4.5, 3.6, 4.5, 4, 2], INK, { z: 30 });
  for (const m of MIRROR) P.line(m([[554, 278], [562, 284], [570, 286]]), [0, 4, 0], INK, { z: 30 });
}

export function face(P, o) {
  sealHead(pup(P, o.rim), { ...o, grin: 0, pal: PAL, four: false });
  P.fill([[470, 318, 1], [530, 358], [590, 372], [640, 374], [690, 372], [750, 358], [810, 318, 1], [820, 430, 1], [460, 430, 1]], { clip: ROUND, col: PAL.dark, a1: 0.8 });
  for (const m of MIRROR) {
    P.fill(m([[502, 262], [514, 248], [536, 245], [556, 253], [552, 268], [532, 276], [510, 273]]), { z: 24, col: "#f2969c", a1: 0.72, soft: 5 });
    for (let i = 0; i < 3; i++) P.line(m([[514 + i * 12, 268], [522 + i * 12, 254]]), [0, 2.4, 0], "#c8505e", { z: 24, a1: 0.85 });
  }
  mouth(P, o.grin ?? 1, o.shout);
}
