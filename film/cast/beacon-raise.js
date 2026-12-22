// The raised fist in silhouette, three quarter to the right: brim and crown of the sou'wester, round muzzle, two wings of
// moustache, then shoulder, elbow, forearm and a notched fist. Drawn straight on the sheet; only rim light lives inside it.
import { lamp, mittShape } from "./beacon-body.js";
import { GINGER, INK, ring } from "./beacon-head.js";

const DARK = "#0b1030", RIM = "#fff0a0", HEAD = [520, 420], TILT = -0.17;
const tube = (a, b, wa, wb) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L / 2, ny = dx / L / 2; return [[a[0] + nx * wa, a[1] + ny * wa], [(a[0] + b[0]) / 2 + nx * (wa + wb) * 0.56, (a[1] + b[1]) / 2 + ny * (wa + wb) * 0.56], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [(a[0] + b[0]) / 2 - nx * (wa + wb) * 0.5, (a[1] + b[1]) / 2 - ny * (wa + wb) * 0.5], [a[0] - nx * wa, a[1] - ny * wa]]; };
// the two shapes the cape whips between
const CAPES = [
  [[470, 560], [360, 500], [210, 470], [30, 320, 1], [170, 500], [-80, 500, 1], [190, 610], [-20, 800, 1], [260, 730], [240, 880, 1], [520, 800]],
  [[470, 560], [350, 560], [200, 600], [-60, 540, 1], [170, 660], [10, 690, 1], [200, 720], [70, 880, 1], [300, 790], [380, 900, 1], [520, 800]],
];

// d: time on twos; drop: how far the whole figure still has to rise; pump: 0..1, the fist coming down once
export function raise(P, { d = 0, drop = 0, pump = 0 } = {}) {
  const flap = Math.floor(d * 6 + 1e-6) % 2, c = Math.cos(TILT + 0.05 * pump), s = Math.sin(TILT + 0.05 * pump);
  const H = (q) => q.map(([u, v, k]) => [HEAD[0] + u * c - v * s, HEAD[1] + drop + u * s + v * c, k]);
  const Y = (q) => q.map(([x, y, k]) => [x, y + drop, k]);
  const shoulder = [760, 600 + 8 * pump], elbow = [985, 505 + 34 * pump], wrist = [935 - 10 * pump, 300 + 62 * pump], hand = [928 - 12 * pump, 214 + 70 * pump], size = 1.12 - 0.14 * pump;
  const mitt = { x: hand[0], y: hand[1] + drop, s: size, ang: -0.08 };
  const crown = H([[-132, -40], [-116, -150], [-30, -204], [72, -182], [114, -92]]);
  const brim = H([[-262, 70, 1], [-196, -20], [-104, -80], [30, -106], [152, -124], [238, -180, 1], [222, -106], [146, -66], [20, -52], [-86, -28], [-150, 44]]);
  const face = H(ring(0, 0, 122, 118, 24)), muzzle = H(ring(108, 32, 74, 58, 20));
  const yoke = Y([[330, 640], [390, 540], [470, 500], [590, 512], [700, 512], [806, 540], [850, 640], [800, 900], [330, 900]]);
  const arm = [Y(ring(...shoulder, 112, 108, 20)), Y(tube(shoulder, elbow, 200, 150)), Y(ring(...elbow, 80, 78, 16)), Y(tube(elbow, wrist, 156, 112))];
  const cape = Y(CAPES[flap]), shapes = [cape, yoke, ...arm, mittShape(mitt), face, muzzle, crown, brim];
  for (const q of shapes) P.fill(q, { col: RIM, ink: RIM, inkW: 10, wob: 0 });
  for (const q of shapes) P.fill(q, { col: DARK, ink: DARK, inkW: 1.2, wob: 0 });
  // what the low sun still picks out
  const line = (q, w, col = RIM, o) => P.line(q, w, col, o);
  for (const [a, b, e] of [[[440, 570], [280, 560], CAPES[flap][3]], [[450, 620], [300, 660], CAPES[flap][5]], [[480, 690], [330, 750], CAPES[flap][7]]]) line(Y([a, b, [e[0] + 60, e[1]]]), [0, 9, 0], "#31489c");
  line(Y([[620, 540], [700, 600], [722, 720], [700, 900]]), [2, 9, 8, 3], "#31489c");
  line(Y([[690, 560], [748, 526], [830, 552]]), [0, 8, 0]);
  line(Y([[elbow[0] - 54, elbow[1] - 6], [elbow[0] - 6, elbow[1] + 34], [elbow[0] + 52, elbow[1] + 20]]), [0, 8, 0]);
  // the cuff, and the thumb notched across the fist
  line(Y([[wrist[0] - 62, wrist[1] + 8], [wrist[0], wrist[1] + 24], [wrist[0] + 62, wrist[1] + 4]]), [3, 9, 3]);
  fistLines(P, mitt, line);
  line(H([[-206, 6], [-110, -54], [30, -78], [150, -96], [214, -142]]), [1, 9, 10, 9, 1], "#ffc94a");
  line(H([[-124, -96], [-20, -128], [96, -138]]), [3, 10, 3], "#c98c10");
  line(H([[20, -20], [44, -38], [70, -26]]), [3, 12, 3]);
  line(H([[118, -20], [164, -12], [180, 20]]), [0, 8, 3]);
  P.fill(H(ring(178, 10, 19, 15, 12)), { col: "#05060f", ink: RIM, inkW: 3 });
  // two tapered wings rooted on the muzzle, flapping against each other
  const sw = flap ? 24 : -14;
  for (const q of [
    [[160, 40], [196, 34], [236, 30 - sw * 0.4], [272, 10 - sw, 1], [256, 44 - sw * 0.6], [222, 62], [180, 62], [158, 54]],
    [[164, 46], [140, 46], [112, 54 + sw * 0.3], [78, 80 + sw * 0.8, 1], [122, 82 + sw * 0.4], [154, 74], [180, 60]],
  ]) P.fill(H(q), { col: GINGER.shade, ink: INK, inkW: 4, rim: "#ffc060", rimW: 8, rimDir: [0.6, -0.8] });
  // the brush hairs of it
  for (const [a, b] of [[[176, 44], [238, 40 - sw * 0.5]], [[184, 54], [230, 54 - sw * 0.5]], [[162, 56], [108, 72 + sw * 0.5]]]) line(H([a, b]), [4, 0], GINGER.hi);
  if (pump < 0.05) line(Y([[hand[0] - 150, hand[1] - 60], [hand[0] - 186, hand[1] - 96]]), [0, 9, 0]);
  lamp(P, { x: 668, y: 668 + drop, r: 48, glow: 1.2 + 0.4 * pump, t: d });
}
function fistLines(P, m, line) {
  const c = Math.cos(m.ang) * m.s, s = Math.sin(m.ang) * m.s, at = (q) => q.map(([u, v]) => [m.x + u * c - v * s, m.y + u * s + v * c]);
  line(at([[104, -4], [70, 22], [20, 34], [-30, 30], [-66, 8], [-40, -8]]), [2, 8, 9, 9, 7, 1]);
  for (const q of [[[-40, -74], [-43, -48], [-50, -30]], [[28, -80], [27, -54], [22, -34]]]) line(at(q), [7, 5, 0]);
}
