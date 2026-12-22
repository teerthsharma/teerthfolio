// The raised fist in silhouette, three quarter to the right: the bust's own head (sou'wester, flaps, muzzle and moustache), then
// shoulder, elbow, forearm and a notched fist. Drawn straight on the sheet; only rim light and the moustache live inside it.
import { lamp, mittShape } from "./beacon-body.js";
import { flip } from "./seal-head.js";
import { head, moustache, ring, turn } from "./beacon-head.js";

const DARK = "#0b1030", RIM = "#fff0a0", HEAD = [520, 405], TILT = -0.12, HK = 0.92;
const LOOK = { yaw: 0.42, pitch: 0.1 };
// the same head's filled shapes in one flat colour: what a light behind him would leave of it
const flatly = (P, col, inkW) => ({
  with: (f, draw) => P.with(f, draw), line() {},
  fill(pts, o = {}) { if (!(o.clip || o.add || o.soft > 4 || o.a1 < 1)) P.fill(pts, { col, ink: col, inkW, wob: 0, z: o.z }); },
});
// the sou'wester's crown and turned-up brim, wider than the flaps, so the hat stays in the outline
const CROWN = [[500, 108], [506, 22], [560, -52], [640, -74], [722, -52], [776, 22], [784, 108]];
const BRIM = [[352, 128, 1], [420, 92], [520, 64], [640, 56], [760, 64], [860, 90], [934, 122, 1], [858, 172], [760, 134], [640, 122], [520, 138], [420, 176]];
const tube = (a, b, wa, wb) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L / 2, ny = dx / L / 2; return [[a[0] + nx * wa, a[1] + ny * wa], [(a[0] + b[0]) / 2 + nx * (wa + wb) * 0.56, (a[1] + b[1]) / 2 + ny * (wa + wb) * 0.56], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [(a[0] + b[0]) / 2 - nx * (wa + wb) * 0.5, (a[1] + b[1]) / 2 - ny * (wa + wb) * 0.5], [a[0] - nx * wa, a[1] - ny * wa]]; };
// the two shapes the cape whips between
const CAPES = [
  [[470, 560], [360, 500], [210, 470], [30, 320, 1], [170, 500], [-80, 500, 1], [190, 610], [-20, 800, 1], [260, 730], [240, 880, 1], [520, 800]],
  [[470, 560], [350, 560], [200, 600], [-60, 540, 1], [170, 660], [10, 690, 1], [200, 720], [70, 880, 1], [300, 790], [380, 900, 1], [520, 800]],
];

// d: time on twos; drop: how far the whole figure still has to rise; pump: 0..1, the fist coming down once
export function raise(P, { d = 0, drop = 0, pump = 0 } = {}) {
  const flap = Math.floor(d * 6 + 1e-6) % 2, c = Math.cos(TILT + 0.05 * pump), s = Math.sin(TILT + 0.05 * pump);
  const Y = (q) => q.map(([x, y, k]) => [x, y + drop, k]);
  const shoulder = [760, 600 + 8 * pump], elbow = [985, 505 + 34 * pump], wrist = [935 - 10 * pump, 300 + 62 * pump], hand = [928 - 12 * pump, 214 + 70 * pump], size = 1.12 - 0.14 * pump;
  const mitt = { x: hand[0], y: hand[1] + drop, s: size, ang: -0.08 };
  // where the bust's head (centre 640, 235) sits here
  const at = (x, y) => { const u = (x - 640) * HK, v = (y - 235) * HK; return [HEAD[0] + u * c - v * s, HEAD[1] + drop + u * s + v * c, HK ** 0.75]; };
  const skull = (col, inkW) => P.with(at, () => head(flatly(P, col, inkW), { t: d, ...LOOK, expr: "cheer", glow: 1 }));
  const yoke = Y([[330, 640], [390, 540], [470, 500], [590, 512], [700, 512], [806, 540], [850, 640], [800, 900], [330, 900]]);
  const arm = [Y(ring(...shoulder, 112, 108, 20)), Y(tube(shoulder, elbow, 200, 150)), Y(ring(...elbow, 80, 78, 16)), Y(tube(elbow, wrist, 156, 112))];
  const cape = Y(CAPES[flap]), shapes = [cape, yoke, ...arm, mittShape(mitt)];
  const onHead = (draw) => P.with(at, () => P.with((x, y, z) => turn(LOOK)(x, y, z || 0), draw));
  const hat = (col, inkW) => onHead(() => { for (const q of [CROWN, BRIM]) P.fill(q, { col, ink: col, inkW, wob: 0 }); });
  for (const q of shapes) P.fill(q, { col: RIM, ink: RIM, inkW: 10, wob: 0 });
  skull(RIM, 11);
  hat(RIM, 11);
  // a full silhouette against the sun: the gold edge, and inside it only his laugh, the moustache and the lamp
  for (const q of shapes) P.fill(q, { col: DARK, ink: DARK, inkW: 1.2, wob: 0 });
  skull(DARK, 1.2);
  hat(DARK, 1.2);
  onHead(() => {
    // the gold the sun leaves along the brim and the crown
    P.line([[372, 132], [430, 108], [522, 82], [640, 74], [758, 82], [856, 106], [912, 122]], [1, 8, 12, 13, 12, 8, 1], "#ffc94a");
    P.line([[424, 170], [520, 134], [640, 118], [760, 130], [854, 166]], [1, 7, 9, 7, 1], "#c98c10");
    P.line([[522, 40], [566, -30], [640, -52], [714, -30], [756, 40]], [0, 7, 9, 7, 0], "#c98c10");
    for (const m of [(q) => q, flip]) P.line(m([[546, 214], [562, 196], [579, 190], [596, 196], [610, 214]]), [2, 11, 13, 11, 2], RIM);
    P.line([[576, 330], [606, 354], [640, 362], [674, 354], [704, 330]], [3, 10, 12, 10, 3], RIM);
    moustache(P, { t: d, shout: 0 });
    P.fill(ring(640, 252, 24, 17), { col: "#ffc94a", ink: DARK, inkW: 3 });
  });
  // what the low sun still picks out
  const line = (q, w, col = RIM, o) => P.line(q, w, col, o);
  line(Y([[690, 560], [748, 526], [830, 552]]), [0, 8, 0]);
  line(Y([[elbow[0] - 54, elbow[1] - 6], [elbow[0] - 6, elbow[1] + 34], [elbow[0] + 52, elbow[1] + 20]]), [0, 8, 0]);
  // the cuff, and the thumb notched across the fist
  line(Y([[wrist[0] - 62, wrist[1] + 8], [wrist[0], wrist[1] + 24], [wrist[0] + 62, wrist[1] + 4]]), [3, 9, 3]);
  fistLines(P, mitt, line);
  if (pump < 0.05) line(Y([[hand[0] - 150, hand[1] - 60], [hand[0] - 186, hand[1] - 96]]), [0, 9, 0]);
  lamp(P, { x: 668, y: 668 + drop, r: 48, glow: 1.2 + 0.4 * pump, t: d });
}
function fistLines(P, m, line) {
  const c = Math.cos(m.ang) * m.s, s = Math.sin(m.ang) * m.s, at = (q) => q.map(([u, v]) => [m.x + u * c - v * s, m.y + u * s + v * c]);
  line(at([[104, -4], [70, 22], [20, 34], [-30, 30], [-66, 8], [-40, -8]]), [2, 8, 9, 9, 7, 1]);
  for (const q of [[[-40, -74], [-43, -48], [-50, -30]], [[28, -80], [27, -54], [22, -34]]]) line(at(q), [7, 5, 0]);
}
