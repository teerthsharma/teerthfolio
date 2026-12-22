// Whoever holds the other end of the Knotter's cords: rose storm coat, straw-pale hair in a high round knot with one long braid
// flying behind. A different outline from the wave crest, so the two read apart at any size.
import { braid, figure, head, knot, PARTNER, ROPE, tail } from "./tide-knotter.js";
import { flip } from "./seal-head.js";

const INK = "#1a1020";
const disc = (x, y, r, n = 14) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.2832), y + r * Math.sin((i / n) * 6.2832)]);
const CAP = [[772, 272, 1], [796, 186], [778, 108], [722, 66], [640, 52], [558, 66], [502, 108], [484, 186], [508, 272, 1], [520, 190], [540, 150], [556, 178, 1], [578, 122], [640, 98], [702, 122], [724, 178, 1], [740, 150], [760, 190]];

function back(P, { t, wind, pal, rim }) {
  const H = pal.hair, w = (i) => wind * 22 * Math.sin(t * 5 + i);
  // the long braid: plaits that shrink to the tie
  const path = [[640, 40], [520 - 30 * wind, 84 + w(0) * 0.5], [426 - 70 * wind, 196 + w(1)], [322 - 100 * wind, 270 + w(2)], [210 - 140 * wind, 268 + w(3)]];
  braid(P, path, 42, H.base, { glow: 0, z: -30 });
  braid(P, path.map(([x, y], i) => [x, y + (i % 2 ? 13 : -13)]), 8, ROPE.a, { glow: 0.3, z: -30 });
  const end = path[path.length - 1];
  knot(P, end[0], end[1], 22, ROPE.a);
  for (const d of [-44, 0, 40]) tail(P, [end, [end[0] - 50, end[1] + 20 + d], [end[0] - 104 - 20 * wind, end[1] + 30 + d * 1.4 + w(4)]], 10, H.base, { z: -30, glow: 0 });
  P.fill([[520, 240], [500, 130], [580, 66], [700, 66], [780, 130], [766, 250], [640, 200]], { z: -28, col: H.dark, ink: INK, inkW: 3, rim, rimW: 6, rimDir: [0.8, -0.6] });
}
function front(P, { t, wind, pal, rim }) {
  const H = pal.hair, sway = Math.sin(t * 4) * 4 * wind;
  // the top knot, bound with both cords
  const bun = disc(668, 26, 72);
  P.fill(bun, { z: 10, col: H.base, ink: INK, inkW: 4, shade: H.dark, shadeW: 34, rim, rimW: 8, rimDir: [0.6, -0.8] });
  for (const r of [[[608, 10], [650, -26], [712, -18]], [[612, 52], [672, 12], [730, 36]], [[640, 80], [690, 56], [716, 70]]]) P.line(r, [0, 7, 0], H.deep, { z: 10, clip: bun });
  P.line([[622, -8], [660, -34], [700, -30]], [0, 8, 0], H.hi, { z: 10, clip: bun });
  for (const [dy, col] of [[0, ROPE.a], [16, ROPE.b]]) braid(P, [[606, 62 + dy], [668, 80 + dy], [732, 56 + dy]], 13, col, { glow: 0.3, z: 14 });
  P.fill(CAP, { z: 18, col: H.base, col2: H.dark, grad: [640, 60, 700, 190], hard: 0.9, jag: 24, ink: INK, inkW: 4.2, inkV: 0.5, tex: 0.25, rim, rimW: 6, rimDir: [0.6, -0.8] });
  const on = { z: 20, clip: CAP };
  P.fill([[520, 150], [552, 92], [628, 66], [706, 76], [752, 112], [690, 96], [700, 114, 1], [620, 90], [566, 108], [556, 132, 1], [540, 122]], { ...on, col: H.hi, a1: 0.85 });
  for (const q of [[[640, 98], [590, 100], [540, 150]], [[640, 98], [690, 100], [742, 150]], [[640, 98], [632, 70], [610, 56]], [[540, 120], [508, 180], [506, 250]], [[742, 122], [772, 180], [772, 250]]]) P.line(q, [0, 4.4, 0], H.deep, on);
  // two loose strands framing the face
  for (const m of [(q) => q, flip]) {
    const lock = m([[526, 140, 1], [506, 220], [514 - sway, 300], [494 - sway, 366, 1], [486 - sway, 290], [486, 210], [500, 150, 1]]);
    P.fill(lock, { z: 22, col: H.base, ink: INK, inkW: 3, shade: H.dark, shadeW: 12 });
    knot(P, m([[500 - sway, 312]])[0][0], 312, 12, ROPE.a);
  }
}
export const HAIR = { back, front, extra: null };
export const partnerHead = (P, o = {}) => head(P, { pal: PARTNER, ...o, hair: HAIR });
// same options as the Knotter's figure()
export const partner = (P, o = {}) => figure(P, { pal: PARTNER, expr: "calm", ...o, hair: HAIR });
