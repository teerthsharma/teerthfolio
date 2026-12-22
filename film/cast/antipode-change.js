// The change, as one body: the pup's outline carried point by point into the standing figure's, muzzle, whiskers and tail
// flipper riding along, so nothing is ever swapped for something else.
import { mix } from "../painter.js";
import { ellipse } from "./antipode-wind.js";

// each row: the point on the figure (its own 1520-unit sheet), the point on the plate pup, and 1 where it is a tip
const OUTLINE = [
  [640, 150, 636, 495], [800, 160, 652, 498], [920, 215, 664, 503], [1165, 268, 678, 515, 1], [990, 350, 682, 524], [1206, 695, 686, 538, 1], [905, 565, 686, 546], [885, 720, 694, 556], [1080, 900, 700, 570],
  [965, 1070, 699, 584], [1420, 820, 696, 596, 1], [1280, 1050, 704, 624, 1], [940, 1150, 682, 622], [880, 1300, 668, 606], [1000, 1478, 660, 603, 1], [770, 1482, 648, 604, 1], [640, 1240, 636, 604],
  [520, 1482, 624, 603, 1], [380, 1478, 610, 601, 1], [430, 1320, 598, 590], [130, 1478, 564, 578, 1], [165, 1270, 558, 562, 1], [370, 1130, 590, 560], [315, 1075, 596, 556], [215, 915, 592, 548],
  [420, 750, 590, 534], [211, 447, 589, 526, 1], [392, 430, 592, 516], [160, 297, 598, 508, 1], [400, 205, 616, 498], [490, 160, 625, 495],
];
// g: 0 the pup, 1 the figure standing at (x, y) with height h. gold: how far the light has swallowed it
export function change(P, { g = 0, x = 640, y = 650, h = 620, a = 1, gold = 0 } = {}) {
  const k = h / 1520, at = (fx, fy, px, py) => [mix(px, x + (fx - 640) * k, g), mix(py, y + (fy - 1500) * k, g)];
  const q = OUTLINE.map(([fx, fy, px, py, tip]) => (tip && g > 0.8 ? [...at(fx, fy, px, py), 1] : at(fx, fy, px, py)));
  const dark = Math.min(1, g * 2.2) * (1 - gold), core = [mix(1.7, 0.1, dark), mix(1.45, 0.035, dark), mix(1.0, 0.02, dark)];
  const line = [mix(0.06, 2.3, dark), mix(0.02, 1.55, dark), mix(0.02, 0.6, dark)], w = mix(2.6, 6, g);
  for (const [col, grow] of [[[2.1, 0.74, 0.06], mix(14, 26, g)], [[2.4, 1.7, 0.7], mix(6, 12, g)], [core, 0]]) P.fill(q, { col, a1: a, ink: col, inkA: a, inkW: grow, wob: 0.6 });
  const face = a * (1 - gold), pen = (pts, wd) => P.line(pts, wd, line, { a1: face, wob: 0 });
  const eyes = [[544, 398, 618, 540], [736, 398, 662, 541]];
  for (const [i, e] of eyes.entries()) { const [ex, ey] = at(...e), s = i ? 1 : -1, r = mix(8, 20, g); pen([[ex + s * r, ey - r * 0.55 * g], [ex, ey + r * 0.25], [ex - s * r, ey + r * 0.2 * g]], [w * 0.4, w * 1.4, w * 0.6]); }
  for (const s of [-1, 1]) {
    // muzzle pad, then three whiskers reaching past the cheek
    const [mx, my] = at(640 + 62 * s, 528, 640 + 9 * s, 556), ring = ellipse(mx, my, mix(10, 66 * k, g), mix(8, 48 * k, g), 16);
    pen([...ring.slice(0, 13)], [0, w * 0.7, 0]);
    for (let i = 0; i < 3; i++) pen([at(640 + 100 * s, 520 + 18 * i, 640 + 14 * s, 552 + 3 * i), at(640 + 210 * s, 500 + 36 * i, 640 + 36 * s, 547 + 7 * i), at(640 + 330 * s, 505 + 62 * i, 640 + 62 * s, 547 + 13 * i)], [w * 0.5, w * 0.45, 0]);
    pen([at(640, 540, 640, 551), at(640 + 30 * s, 578, 640 + 7 * s, 558), at(640 + 74 * s, 556, 640 + 15 * s, 553)], [w * 0.7, w * 0.7, w * 0.2]);
  }
  const [nx, ny] = at(640, 482, 640, 547);
  P.fill(ellipse(nx, ny, mix(5, 40 * k, g), mix(4, 27 * k, g), 14), { col: line, a1: face, wob: 0 });
}
