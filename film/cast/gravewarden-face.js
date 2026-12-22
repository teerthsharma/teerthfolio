// The Gravewarden's face, grown from the pup on the dock: a wide low dome that runs into the shoulders, a short muzzle held well
// inside it, and slanted red eyes. Flat two-tone in the coat's ink weight, so head and body are one cel. Head space: centre x 640.
import { both, flip, hash } from "./seal-head.js";

const INK = "#0a0406";
export const FUR = { lit: "#e3e5ee", shade: "#98a0b8", deep: "#474a66", pale: "#f6f7fc" };
const MUZ = { lit: "#f2ead8", shade: "#b4aebb" };
export const SKULL = both([[640, 130], [560, 134], [498, 158], [456, 198], [434, 250], [427, 306], [410, 360], [380, 420], [470, 448], [640, 456]]);
export const EYES = [[566, 240], [714, 240]];
const R = 37;
const id = (p) => p;
const sides = [id, flip];
const oval = (x, y, rx, ry, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// a slanted eye with a hard flat upper lid that cuts the iris; tilt > 0 lowers the lid at the inner corner
export function eye(P, x, y, r, o = {}) {
  const { open = 1, tilt = 0, glow = 1, side = 1, z = 15, look = [0, 0], pupil = 1 } = o, k = r / R, t = tilt * 0.9;
  const out = x - side * r * 1.25, inn = x + side * r * 1.12;
  if (open < 0.12) return P.line([[out, y - r * 0.12], [x, y + r * 0.2], [inn, y + r * 0.3]], [2 * k, 10 * k, 5 * k], INK, { z });
  const top = (e) => y - r * 0.5 * Math.min(1.1, open) + e;
  const q = [[out, top(-t * 0.25), 1], [inn, top(t * 0.75), 1], [x + side * r * 0.66, y + r * (0.3 + 0.3 * open)], [x, y + r * (0.2 + 0.55 * open)], [x - side * r * 0.8, y + r * (0.05 + 0.45 * open)]];
  const on = { z, clip: q, wob: 0.3 };
  P.fill(oval(x, y + r * 0.1, r * 2, r * 1.5), { z, col: [0.22 * glow, 0.006, 0.006], add: 1, soft: r, wob: 0 });
  P.fill(q, { z, col: "#2a0208", col2: "#8a0610", grad: [x, y - r * 0.4, x, y + r * 0.6], hard: 0.6, ink: INK, inkW: 4.4 * k, wob: 0.3 });
  const px = x + look[0], py = y + r * 0.12 + look[1];
  P.fill(oval(px, py, r * 0.66, r * 0.68), { ...on, col: "#c0050c", col2: "#ff3020", grad: [px, py - r * 0.2, px, py + r * 0.6], hard: 0.7, ink: "#3a0004", inkW: 2.4 * k });
  P.fill(oval(px, py + r * 0.4, r * 0.42, r * 0.15), { ...on, col: [2 * glow, 0.62, 0.3], soft: 2 });
  P.fill(oval(px, py, r * 0.21 * pupil, r * 0.3 * pupil), { ...on, col: "#12020a" });
  P.fill(oval(px - r * 0.26, py - r * 0.12, r * 0.13, r * 0.11, 8), { ...on, col: [2.4, 2.25, 2.1] });
  // the lid: one heavy straight stroke
  P.line([[out - side * r * 0.14, top(-t * 0.25) - r * 0.08], [x, top(t * 0.25)], [inn, top(t * 0.75)]], [3 * k, 13 * k, 7 * k], INK, { z });
}

function muzzle(P, mouth, t = 0) {
  if (mouth === "shout") {
    P.fill(both([[640, 334], [592, 336], [598, 376], [616, 396], [640, 402]]), { z: 22, col: FUR.lit, col2: FUR.shade, grad: [640, 384, 640, 398], hard: 0.9, ink: INK, inkW: 4 });
    const hole = [[596, 332, 1], [616, 342], [640, 328, 1], [664, 342], [684, 332, 1], [670, 368], [656, 384], [640, 389], [624, 384], [610, 368]];
    P.fill(hole, { z: 24, col: "#4a0610", col2: "#160206", grad: [640, 388, 640, 340], ink: INK, inkW: 4.4 });
    P.fill([[610, 384, 1], [622, 368], [640, 363], [658, 368], [670, 384, 1], [640, 392]], { z: 24, clip: hole, col: "#d0303c", col2: "#7a0c18", grad: [640, 364, 640, 388], hard: 0.8 });
  }
  const pads = both([[640, 292], [622, 283], [601, 285], [585, 297], [580, 314], [587, 331], [603, 340], [624, 340], [640, 328]]);
  P.fill(pads, { z: 26, col: MUZ.lit, ink: INK, inkW: 3.4 });
  for (const m of sides) P.fill(m([[576, 318], [596, 329], [614, 330], [630, 322], [640, 312], [640, 346], [596, 348], [576, 334]]), { z: 26, clip: pads, col: MUZ.shade });
  P.line([[588, 330], [606, 339], [626, 337], [640, 325], [654, 337], [674, 339], [692, 330]], [1.5, 5, 4, 6, 4, 5, 1.5], INK, { z: 28 });
  P.line([[640, 302], [640, 326]], [3.6, 3.6], INK, { z: 28 });
  for (const m of sides) {
    for (const [x, y] of [[601, 303], [614, 300], [598, 315], [612, 313]]) P.fill(m(oval(x, y, 2.4, 2.4, 6)), { z: 29, col: "#4a4258", wob: 0 });
    // whiskers, fine and tapered to nothing at both ends
    for (const q of [[[596, 303], [546, 294], [500, 304]], [[596, 314], [550, 319], [508, 338]], [[600, 324], [566, 340], [540, 364]]]) {
      const w = q.map(([x, y], k) => [x, y + k * k * 1.1 * Math.sin(t * 7 + y * 0.3)]);
      P.line(m(w), [0, 4.6, 2.6, 0], INK, { z: 30 });
      P.line(m(w), [0, 1.9, 1, 0], "#fbf6ea", { z: 30 });
    }
  }
  const nose = [[640, 278], [653, 279], [660, 286], [652, 295], [640, 303, 1], [628, 295], [620, 286], [627, 279]];
  P.fill(nose, { z: 34, col: "#17101a", ink: INK, inkW: 3 });
  P.fill(oval(632, 284, 7, 3.2, 10), { z: 34, col: "#b9bccd", wob: 0 });
}

// mouth: calm | power | shout
export function face(P, o = {}) {
  const { rim = "#ff2430", open = 1, tilt = 0, glow = 1, mouth = "calm", look, t = 0, pupil, shine } = o, on = { clip: SKULL };
  P.fill(SKULL, { col: FUR.lit, ink: INK, inkW: 4.6, inkV: 0.5, tex: 0.16 });
  // one hard cool shade: the side away from the light, and under the chin
  P.fill([[752, 100], [736, 210], [800, 272], [810, 342], [762, 390], [660, 408], [550, 402], [470, 372], [396, 388], [460, 470], [900, 470], [900, 90]], { ...on, z: 4, col: FUR.shade });
  P.fill([[852, 190], [830, 296], [848, 352], [800, 408], [720, 440], [900, 450], [900, 180]], { ...on, z: 2, col: FUR.deep });
  // the mane's shadow on the brow, swept the way the locks go
  P.fill([[420, 60], [900, 60], [880, 250], [818, 196, 1], [764, 206], [716, 174, 1], [660, 188], [604, 162, 1], [552, 174], [496, 190, 1], [456, 226], [420, 230]], { ...on, z: 8, col: FUR.deep, a1: 0.85 });
  P.line([[478, 186], [448, 248], [440, 320], [424, 384]], [0, 10, 9, 0], "#ffffff", { ...on });
  P.line([[830, 214], [848, 284], [856, 352], [874, 398]], [0, 14, 12, 0], rim, { ...on });
  // a bar of red light climbing the face
  if (shine != null) {
    P.fill([[380, shine + 26], [900, shine - 40], [900, shine + 24], [380, shine + 90]], { ...on, z: 9, col: [0.45, 0.06, 0.04], add: 1, soft: 14, wob: 0 });
    P.fill([[380, shine], [900, shine - 66], [900, shine - 52], [380, shine + 14]], { ...on, z: 9, col: [0.5, 0.26, 0.18], add: 1, soft: 3, wob: 0 });
  }
  muzzle(P, mouth, t);
  for (const [i, [x, y]] of EYES.entries()) eye(P, x, y, R, { open, tilt, glow, look, pupil, side: i ? -1 : 1 });
  // hard brows, driving down to the bridge
  for (const m of sides) P.line(m([[514, 204 - tilt * 0.5], [564, 204], [618, 214 + tilt * 0.55]]), [2, 16, 6], INK, { z: 20 });
  if (tilt > 10) for (const m of sides) P.line(m([[626, 214], [632, 232], [628, 248]]), [0, 3.4, 0], FUR.deep, { z: 20 });
  for (let i = 0; i < 26; i++) { const x = 500 + 280 * hash(i + 4), y = 366 + 30 * hash(i + 9); if (Math.abs(x - 640) > 70) P.line([[x, y], [x + (x - 640) * 0.06, y + 13]], [0, 2.4, 0], FUR.deep, { z: 6, ...on }); }
}
