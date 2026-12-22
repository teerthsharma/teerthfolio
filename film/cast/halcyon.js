// HALCYON, the martial artist of stillness, worn by the seal: a sleeveless plum training wrap, a white rope belt, bare arms,
// bandaged feet, and a lotus flame that goes from ragged to perfectly smooth as it calms.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { FUR, GI, INK, ROPE, WRAP, along, oval, pen, tube } from "./halcyon-rig.js";
import { head, neckBack, neckFront, tail } from "./halcyon-head.js";

export { head };

// ---- poses, on the head's sheet: neck (640, 400), the ground at y 1130. L and R are screen sides, sw the half width of the shoulders.
const P0 = { neck: [640, 400], hip: [640, 768], eL: [430, 590], hL: [412, 728], eR: [850, 590], hR: [868, 728], kL: [558, 930], fL: [528, 1088], kR: [722, 930], fR: [752, 1088], gL: "open", gR: "open", aL: 3.3, aR: 2.98, roll: 0, pitch: 0, droop: 0, sw: 132, lead: "", front: "" };
export const POSES = {
  stand: P0,
  // the still palm: two fingers raised before the chest, the other hand held wide and low
  power: { ...P0, neck: [646, 424], hip: [636, 800], eL: [382, 570], hL: [284, 640], aL: -2.05, eR: [870, 650], hR: [736, 612], aR: -0.16, gR: "touch", kL: [488, 932], fL: [430, 1086], kR: [796, 930], fR: [840, 1086], roll: -0.04 },
  // beaten, on one knee; `lead` is the leg that stands in front of the body
  kneel: { ...P0, neck: [618, 566], hip: [652, 880], eL: [410, 728], hL: [462, 838], aL: 2.75, eR: [926, 796], hR: [988, 1006], aR: Math.PI, gR: "fist", kL: [476, 892], fL: [492, 1090], kR: [720, 1096], fR: [886, 1074], roll: 0.17, pitch: 0.42, droop: 0.9, lead: "L" },
  // thrown: arms flung, one foot off the stone
  recoil: { ...P0, neck: [556, 440], hip: [648, 780], eL: [344, 470], hL: [262, 340], aL: -0.8, eR: [770, 450], hR: [908, 350], aR: 0.9, kL: [512, 880], fL: [430, 1000], kR: [744, 936], fR: [800, 1086], roll: -0.22, pitch: -0.2 },
  // sliding on it, low, a hand trailing on the floor
  skid: { ...P0, neck: [574, 560], hip: [668, 876], eL: [384, 720], hL: [350, 940], aL: 3.3, eR: [800, 620], hR: [944, 556], aR: 1.3, kL: [456, 900], fL: [370, 1086], kR: [790, 1000], fR: [912, 1084], roll: -0.05, pitch: 0.18 },
  // the release: both arms swept out, the stance dropped
  release: { ...P0, neck: [622, 486], hip: [644, 850], eL: [384, 520], hL: [210, 440], aL: -1.25, eR: [896, 604], hR: [1070, 640], aR: 1.85, kL: [424, 920], fL: [330, 1086], kR: [866, 934], fR: [956, 1086], roll: -0.1 },
  // the arms mid-sweep, past their mark, and recoiling off it
  sweep: { ...P0, neck: [630, 460], hip: [642, 826], eL: [396, 610], hL: [280, 650], aL: -1.95, eR: [886, 640], hR: [1012, 690], aR: 2.1, kL: [450, 926], fL: [350, 1086], kR: [842, 934], fR: [938, 1086], roll: -0.06 },
  over: { ...P0, neck: [620, 528], hip: [646, 896], eL: [392, 470], hL: [252, 300], aL: -0.7, eR: [900, 570], hR: [1076, 520], aR: 1.25, kL: [396, 946], fL: [322, 1090], kR: [894, 950], fR: [966, 1090], roll: -0.17, pitch: -0.12 },
  back: { ...P0, neck: [626, 458], hip: [640, 818], eL: [398, 570], hL: [252, 572], aL: -1.7, eR: [884, 646], hR: [1028, 728], aR: 2.25, kL: [440, 920], fL: [334, 1086], kR: [848, 934], fR: [952, 1086], roll: -0.04, pitch: 0.06 },
  // a touch: the right arm long, two fingers on what falls
  touch: { ...P0, neck: [668, 412], hip: [628, 778], eL: [424, 540], hL: [320, 628], aL: -2.2, eR: [928, 452], hR: [1038, 394], aR: 1.08, gR: "touch", kL: [516, 930], fL: [452, 1084], kR: [738, 930], fR: [770, 1090], roll: 0.07 },
};
export const mixPose = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === "string" ? (u < 0.5 ? a[k] : b[k]) : Array.isArray(a[k]) ? [mix(a[k][0], b[k][0], u), mix(a[k][1], b[k][1], u)] : mix(a[k], b[k], u)]));
// shoulders sit at the outer corners of the vest, below the neck
const shoulder = ({ neck, sw }, s) => [neck[0] + s * (sw - 10), neck[1] + 80];
// a pose with the long fingertip of one hand (side "L" or "R") put on a point; that arm is drawn last, so it can cross the chest
export function reach(pose, side, [x, y]) {
  const s = side === "L" ? -1 : 1, [sx, sy] = shoulder(pose, s), a = Math.atan2(x - sx, sy - y), u = Math.sin(a), v = -Math.cos(a);
  // the tip sits 156 along the hand's axis and a little to its thumb side
  const wx = x - 156 * u + s * 10 * v, wy = y - 156 * v - s * 10 * u, d = Math.hypot(wx - sx, wy - sy) || 1;
  const bend = Math.sqrt(Math.max(0, 150 ** 2 - (d / 2) ** 2)) * (wx >= sx ? 1 : -1);
  return { ...pose, front: side, ["e" + side]: [(sx + wx) / 2 - ((wy - sy) / d) * bend, (sy + wy) / 2 + ((wx - sx) / d) * bend], ["h" + side]: [wx, wy], ["a" + side]: a, ["g" + side]: "touch" };
}
// the walk, three-quarter toward screen right: phase 0..1 is two steps. Each foot plants and travels back, then swings through high.
export function walk(phase) {
  const c = Math.cos(phase * 6.2832), bob = -40 * Math.abs(Math.sin(phase * 6.2832));
  const leg = (s, at) => {
    const u = ((at % 1) + 1) % 1, v = (u % 0.5) * 2, swing = u >= 0.5, hx = 640 + s * 56;
    const lift = swing ? 150 * Math.sin(Math.PI * v) : 0, x = hx + (swing ? mix(-240, 240, v * v * (3 - 2 * v)) : mix(240, -240, v));
    return { k: [(hx + x) / 2 + 36 + lift * 0.7, 932 - lift * 0.7 + bob * 0.4], f: [x, 1088 + s * 16 - lift] };
  };
  const L = leg(-1, phase), R = leg(1, phase + 0.5), sx = 112, nx = 668;
  return { ...P0, sw: sx, neck: [nx, 406 + bob], hip: [640 + 26 * c, 766 + bob], eL: [nx - sx - 46 - 26 * c, 590 + bob], hL: [nx - sx - 92 - 34 * c, 690 - 80 * c + bob], eR: [nx + sx + 46 - 26 * c, 590 + bob], hR: [nx + sx + 92 - 34 * c, 690 + 80 * c + bob], aL: 3.55 + 0.4 * c, aR: 2.73 + 0.4 * c, kL: L.k, fL: L.f, kR: R.k, fR: R.f, roll: 0.07 * c };
}

// ---- hands: blue mitten flippers with short notches. Wrist at the origin, pointing up; thumb on the left
const FLIP = { col: "#8ea6da", shade: "#56699f", lit: "#c4d3f2" };
function handShape(P, grip, o) {
  const skin = { col: FLIP.col, ink: INK, inkW: 4, shade: FLIP.shade, shadeW: 20, rim: o.rim, rimW: 4, wob: 0.4 };
  if (grip === "open") {
    P.fill([[-26, 8, 1], [-36, -20], [-58, -46], [-50, -62, 1], [-34, -52], [-34, -84], [-20, -112], [-8, -98, 1], [6, -122], [20, -102, 1], [36, -108], [46, -78], [44, -40], [26, 8, 1]], skin);
    for (const [x, y] of [[-8, -98], [20, -102]]) P.line([[x, y], [x * 0.8, y + 34]], [4, 0], INK);
  } else if (grip === "touch") {
    // two blunt flipper points held together, the thumb folded across them
    P.fill(tube([[-8, -40], [-14, -92], [-12, -140]], [36, 30, 22], 9, true), skin);
    P.fill(tube([[18, -40], [19, -108], [12, -166]], [38, 32, 24], 9, true), skin);
    P.fill([[-26, 8, 1], [-40, -36], [-30, -70], [-4, -66], [20, -76], [40, -66], [42, -30], [24, 8, 1]], skin);
    P.fill(tube([[-32, -14], [-10, -40], [24, -44]], [26, 22, 8], 9, true), skin);
  } else {
    P.fill([[-26, 8, 1], [-40, -30], [-34, -66], [-8, -80], [22, -78], [42, -56], [42, -28], [24, 8, 1]], skin);
    for (const x of [-4, 20]) P.line([[x, -78], [x + 1, -54]], [3.8, 0], INK);
  }
  P.line([[-20, -30], [-26, -58], [-18, -80]], [0, 6, 0], FLIP.lit, { a1: 0.8 });
}
// o: x, y (the wrist), ang (0 = fingers up, clockwise), s, grip ("open" | "touch" | "fist"), mirror (thumb to the right), rim
export function hand(P, o = {}) {
  const { x = 640, y = 560, ang = 0, s = 1, grip = "touch", mirror = false } = o, c = Math.cos(ang) * s, n = Math.sin(ang) * s, m = mirror ? -1 : 1;
  const Q = s > 1 ? pen(P, { k: s }) : P;
  Q.with((px, py) => [x + px * m * c - py * n, y + px * m * n + py * c, s], () => handShape(Q, grip, o));
}

// ---- arms: one tapered flipper, unless the elbow folds so far that the forearm crosses the upper arm
function arm(P, sh, el, wr, s, rim) {
  const up = along([sh, el], 0.45, -s * 4), root = [sh[0] - s * 34, sh[1] + 10], low = along([el, wr], 0.4, -s * 3);
  const skin = { col: FUR.base, ink: INK, inkW: 4, shade: FUR.shade, rim, rimW: 7 };
  const fold = ((el[0] - sh[0]) * (wr[0] - el[0]) + (el[1] - sh[1]) * (wr[1] - el[1])) / (Math.hypot(el[0] - sh[0], el[1] - sh[1]) * Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1);
  if (fold > -0.3) P.fill(tube([root, sh, up, el, low, wr], [78, 104, 80, 82, 54, 50]), { ...skin, shadeW: 28 });
  else {
    P.fill(tube([root, sh, up, el], [78, 104, 82, 76]), { ...skin, shadeW: 30 });
    P.fill(tube([el, low, wr], [76, 58, 50]), { ...skin, shadeW: 22 });
  }
  // a marked elbow: a crease in the crook and the point of the joint outside it
  const u = (p) => { const d = Math.hypot(p[0] - el[0], p[1] - el[1]) || 1; return [(p[0] - el[0]) / d, (p[1] - el[1]) / d]; };
  const a = u(sh), b = u(wr), cx = a[0] + b[0], cy = a[1] + b[1], d = Math.hypot(cx, cy);
  if (d < 0.25) return;
  const at = (i, j) => [el[0] + (cx / d) * i - (cy / d) * j, el[1] + (cy / d) * i + (cx / d) * j];
  P.line([at(2, -16), at(16, 0), at(36, 12)], [0, 6, 0], INK);
  P.line([at(-24, -22), at(-35, 0), at(-24, 22)], [0, 5, 0], INK);
}
// the vest's armhole, lying flat over the joint so the arm comes out from inside the cloth
export function armhole(P, [nx, ny], sw, s) {
  const X = (v) => nx + s * (v + sw - 132), edge = [[X(106), ny + 30], [X(132), ny + 62], [X(130), ny + 100], [X(108), ny + 140]];
  P.fill([[X(70), ny + 34], ...edge, [X(84), ny + 104]], { col: GI.base, tex: 0.28 });
  P.line(edge, [3, 8, 8, 2], INK);
  P.line(edge.map(([x, y]) => [x - s * 4, y]), [1, 4, 4, 1], GI.edge);
}
// the two lapels, laid over the bottom of the neck
function lapels(P, [nx, ny], rim) {
  for (const s of [1, -1]) {
    const X = (v) => nx + s * v, q = [[X(52), ny - 2, 1], [X(88), ny + 18, 1], [X(50), ny + 70], [X(-6), ny + 132, 1], [X(-18), ny + 106, 1], [X(26), ny + 60]];
    P.fill(q, { col: GI.deep, ink: INK, inkW: 3.2, rim, rimW: 4, tex: 0.3 });
    P.line([[X(56), ny + 4], [X(32), ny + 60], [X(-10), ny + 108]], [3, 6, 4], GI.edge, { clip: q });
  }
}

// ---- legs: loose trousers gathered below the knee, shins and feet bandaged
export function leg(P, hx, hy, k, f, s, rim) {
  const hip = [hx + s * 56, hy + 8], ankle = [mix(k[0], f[0], 0.66), mix(k[1], f[1], 0.66)], low = along([k, ankle], 0.45);
  // shin wrap and foot first, the trouser cuff falls over them
  const shin = tube([low, f], [64, 46, 44]);
  P.fill(shin, { col: WRAP.base, ink: INK, inkW: 3, shade: WRAP.shade, shadeW: 20, rim, step: 40 });
  for (let i = 0; i < 6; i++) { const u = 0.42 + i * 0.1; P.line([along([low, f], u, -40), along([low, f], u + 0.07 * (i % 2 ? 1 : -0.4), 0), along([low, f], u + 0.1, 40)], [2.4, 3, 2.4], WRAP.line, { clip: shin }); }
  const x = f[0], y = f[1];
  const foot = [[x - 24, y - 16], [x + 24, y - 16], [x + 42 + s * 8, y + 14], [x + 45 + s * 10, y + 36], [x + 26 + s * 10, y + 46], [x - 26 + s * 10, y + 46], [x - 45 + s * 10, y + 36], [x - 42 + s * 8, y + 14]];
  P.fill(foot, { col: WRAP.base, ink: INK, inkW: 3, shade: WRAP.shade, shadeW: 16, rim });
  for (const d of [-20, -3]) P.line([[x - 44 + s * 8, y + 14 + d], [x + s * 6, y + 26 + d], [x + 44 + s * 8, y + 10 + d]], [2.4, 3, 2.4], WRAP.line, { clip: foot });
  for (let i = -1; i < 3; i++) { const tx = x + s * 10 + (i - 0.5) * 20; P.fill(oval(tx, y + 45, 11, 10), { col: FUR.base, ink: INK, inkW: 2.4, shade: FUR.shade, shadeW: 8 }); P.line([[tx - 2, y + 51], [tx + 2, y + 57]], [5, 0], INK); }
  const spine = [hip, along([hip, k], 0.55, s * -10), k, along([k, ankle], 0.55, 0), ankle];
  const down = k[1] > 1020; // a knee on the ground has no slack cloth under it
  const q = tube(spine, down ? [118, 126, 108, 76, 52] : [118, 136, 116, 122, 70]);
  P.fill(q, { col: GI.base, ink: INK, inkW: 3.6, shade: GI.dark, shadeW: 52, rim, rimW: 12, step: 40, tex: 0.28 });
  P.line([along(spine, 0.08, s * 30), along(spine, 0.3, s * 6), along(spine, 0.52, s * -34)], [0, 6, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.42, s * 46), along(spine, 0.55, s * 8), along(spine, 0.6, s * -20)], [5, 3, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.66, s * -42), along(spine, 0.8, s * -6), along(spine, 0.95, s * 4)], [0, 5, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.98, -28), along(spine, 0.82, -22), along(spine, 0.7, -6)], [4, 3, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.06, s * -20), along(spine, 0.3, s * -34), along(spine, 0.48, s * -24)], [0, 14, 0], GI.lit, { clip: q, a1: 0.85 });
  P.line([along(spine, 0.64, s * 16), along(spine, 0.78, s * 30), along(spine, 0.9, s * 18)], [0, 11, 0], GI.lit, { clip: q, a1: 0.85 });
  // the cuff tie
  const w = down ? 23 : 31, a = along(spine, 0.965, w), b = along(spine, 0.965, -w);
  P.line([a, along(spine, 1, 0), b], [13, 16, 13], INK);
  P.line([a, along(spine, 1, 0), b], [8, 10, 8], ROPE.base);
}

// ---- the white rope: a twisted line, outline first
export function rope(P, spine, w, frayed) {
  P.line(spine, [w + 6, w + 6], INK);
  P.line(spine, [w, w], ROPE.base);
  P.line(spine.map((p) => [p[0] + w * 0.18, p[1] + w * 0.2]), [w * 0.34, w * 0.34], ROPE.shade);
  const n = Math.max(3, Math.round(Math.hypot(spine.at(-1)[0] - spine[0][0], spine.at(-1)[1] - spine[0][1]) / (w * 0.72)));
  for (let i = 1; i < n; i++) P.line([along(spine, i / n - 0.012, -w * 0.45), along(spine, i / n, 0), along(spine, i / n + 0.4 / n, w * 0.45)], [1.4, 2.6, 1.4], INK, { a1: 0.75 });
  if (!frayed) return;
  const [x, y] = spine.at(-1), [px, py] = along(spine, 0.9), a = Math.atan2(y - py, x - px);
  P.fill(oval(x, y, w * 0.66, w * 0.5, 8, a + 1.57), { col: GI.edge, ink: INK, inkW: 2.4 });
  for (let i = -3; i <= 3; i++) { const d = a + i * 0.16, q = [[x + Math.cos(a) * 5, y + Math.sin(a) * 5], [x + Math.cos(d) * w * 1.9, y + Math.sin(d) * w * 1.9]]; P.line(q, [6, 0], INK); P.line(q, [3, 0], ROPE.base); }
}
export function belt(P, [hx, hy], { t = 0, wind = 1 }) {
  const sway = (i) => wind * (14 * Math.sin(t * 2.8 + i) + 5 * Math.sin(t * 7 + i * 2));
  rope(P, [[hx - 120, hy - 34], [hx - 50, hy - 16], [hx + 40, hy - 14], [hx + 120, hy - 36]], 24);
  rope(P, [[hx - 118, hy - 12], [hx - 40, hy + 8], [hx + 50, hy + 4], [hx + 117, hy - 16]], 22);
  const x = hx + 26, y = hy - 4;
  rope(P, [[x - 6, y + 10], [x - 34 + sway(1) * 0.4, y + 70], [x - 40 + sway(1), y + 150]], 18, true);
  rope(P, [[x + 8, y + 8], [x + 40 + sway(2) * 0.4, y + 84], [x + 76 + sway(2), y + 190]], 18, true);
  P.fill([[x - 30, y - 8], [x - 14, y - 24], [x + 16, y - 22], [x + 30, y - 2], [x + 14, y + 18], [x - 18, y + 18]], { col: ROPE.base, ink: INK, inkW: 3.2, shade: ROPE.shade, shadeW: 18 });
  P.line([[x - 24, y - 12], [x - 2, y + 2], [x + 16, y + 16]], [2, 3.4, 2], INK);
  P.line([[x + 22, y - 14], [x + 4, y - 2], [x - 16, y + 14]], [2, 3.4, 2], INK);
}
const lotus = (P, x, y, r, col) => { for (const [a, k] of [[-1.25, 0.72], [1.25, 0.72], [-0.62, 0.9], [0.62, 0.9], [0, 1]]) { const tip = [x + Math.sin(a) * r * k, y - Math.cos(a) * r * k]; P.fill(tube([[x, y], [mix(x, tip[0], 0.5), mix(y, tip[1], 0.5)], tip], [2, r * 0.42, 0]), { col, ink: INK, inkW: 1.8, step: 40 }); } };

// ---- trunk
function chest(P, [nx, ny], rim) {
  const q = [[nx - 56, ny - 60], [nx + 56, ny - 60], [nx + 74, ny - 4], [nx + 142, ny + 32], [nx + 112, ny + 190], [nx - 112, ny + 190], [nx - 142, ny + 32], [nx - 74, ny - 4]];
  P.fill(q, { col: FUR.base, ink: INK, inkW: 3, shade: FUR.shade, shadeW: 34, rim, tex: 0.3 });
  P.fill([[nx - 30, ny + 6], [nx + 30, ny + 6], [nx + 14, ny + 90], [nx, ny + 150], [nx - 14, ny + 90]], { col: FUR.pale, clip: q, soft: 7, tex: 0.35 });
  P.fill([[nx - 75, ny - 60], [nx + 75, ny - 60], [nx + 56, ny - 6], [nx, ny + 12], [nx - 56, ny - 6]], { col: FUR.shade, clip: q, a1: 0.85 });
  for (const s of [-1, 1]) {
    P.line([[nx + s * 8, ny + 66], [nx + s * 34, ny + 84], [nx + s * 74, ny + 62]], [3.4, 3, 0], INK, { a1: 0.75 });
    for (let i = 0; i < 9; i++) { const x = nx + s * (8 + 30 * hash(i)), y = ny + 20 + 12 * i; P.line([[x, y], [x + s * 5, y + 13]], [2.4, 0], INK, { a1: 0.45 }); }
  }
}
export function torso(P, [nx, ny], [hx, hy], rim) {
  for (const s of [-1, 1]) {
    const X = (v) => nx + s * v, W = (v) => hx + s * v;
    const half = [[X(46), ny + 4, 1], [X(92), ny + 26], [X(130), ny + 62], [X(124), ny + 108], [X(122), ny + 150], [mix(X(132), W(136), 0.6), mix(ny + 150, hy - 20, 0.55)], [W(140), hy - 38], [W(112), hy + 14, 1], [hx - s * 6, hy + 22, 1], [nx - s * 6, ny + 182, 1], [X(20), ny + 108], [X(40), ny + 44]];
    P.fill(half, { col: GI.base, ink: INK, inkW: 3.6, shade: GI.dark, shadeW: 46, rim, rimW: 12, rimDir: [s * 0.9, -0.45], tex: 0.28 });
    const on = { clip: half };
    P.fill([[X(78), ny + 22], [X(130), ny + 56], [X(116), ny + 92], [X(84), ny + 112], [X(68), ny + 72]], { ...on, col: GI.lit, a1: s < 0 ? 1 : 0.55 });
    P.fill([[X(112), ny + 96], [X(72), ny + 150], [W(20), hy - 58], [W(70), hy - 50], [W(92), hy - 26], [X(120), ny + 150]], { ...on, col: GI.dark });
    P.line([[X(110), ny + 110], [X(66), ny + 156], [W(30), hy - 56]], [6, 4, 0], GI.deep, on);
    P.line([[X(94), ny + 186], [X(56), ny + 214], [W(22), hy - 34]], [0, 4.4, 0], GI.deep, on);
    P.line([[W(88), hy - 66], [W(54), hy - 48], [W(30), hy - 46]], [4, 3, 0], GI.deep, on);
    P.line([[X(98), ny + 160], [X(70), ny + 182]], [0, 9, 0], GI.lit, on);
    // the shoulder's bound edge
    P.line([[X(90), ny + 26], [X(128), ny + 62], [X(122), ny + 106], [X(120), ny + 140]], [5, 10, 9, 4], INK);
    P.line([[X(90), ny + 27], [X(125), ny + 63], [X(120), ny + 106], [X(118), ny + 138]], [2, 5, 4, 2], GI.edge);
  }
  // the wrap: two collar bands, the left crossing over the right
  const band = (pts) => {
    const q = tube(pts, [26, 34, 34, 28]);
    P.fill(q, { col: GI.deep, ink: INK, inkW: 3, rim, rimW: 4, step: 40, tex: 0.3 });
    P.line(pts.map(([x, y]) => [x + 9, y + 2]), [0, 4, 4, 0], GI.edge, { clip: q });
    P.line(pts.map(([x, y]) => [x - 8, y - 2]), [0, 2, 2, 0], ROPE.base, { clip: q, a1: 0.9 });
  };
  band([[nx + 54, ny - 2], [nx + 34, ny + 66], [nx + 6, ny + 140], [hx - 34, hy - 30]]);
  band([[nx - 54, ny - 2], [nx - 36, ny + 66], [nx + 2, ny + 160], [hx + 46, hy - 26]]);
  lotus(P, nx - 76, ny + 138, 34, "#ff9ccb");
}
export function hips(P, [hx, hy], rim) {
  P.fill([[hx - 116, hy - 14], [hx + 116, hy - 14], [hx + 130, hy + 44], [hx + 56, hy + 92], [hx, hy + 76], [hx - 56, hy + 92], [hx - 130, hy + 44]], { col: GI.base, ink: INK, inkW: 3.4, shade: GI.dark, shadeW: 40, rim, tex: 0.28 });
  P.line([[hx, hy + 6], [hx - 4, hy + 48], [hx, hy + 76]], [0, 5, 0], GI.deep);
}
export function flap(P, [hx, hy], rim, { t = 0, wind = 1 }) {
  const s = wind * 10 * Math.sin(t * 2.3), q = [[hx - 50, hy - 4], [hx + 14, hy - 4], [hx + 20 + s * 0.5, hy + 76], [hx + 8 + s, hy + 158, 1], [hx - 34 + s, hy + 138, 1], [hx - 74 + s, hy + 150, 1], [hx - 62 + s * 0.5, hy + 70]];
  P.fill(q, { col: GI.lit, ink: INK, inkW: 3.2, shade: GI.base, shadeW: 30, rim, tex: 0.3 });
  P.line([[hx - 70 + s, hy + 128], [hx - 33 + s, hy + 116], [hx + 6 + s, hy + 134]], [8, 8, 8], GI.deep, { clip: q });
  P.line([[hx - 70 + s, hy + 114], [hx - 33 + s, hy + 102], [hx + 8 + s, hy + 120]], [2.4, 2.4, 2.4], ROPE.base, { clip: q });
  lotus(P, hx - 26 + s * 0.6, hy + 82, 30, "#ffd3e8");
}

// The whole figure. o: x, y (the ground under its feet), k (scale; 1 is the head's own sheet), flip, pose, t, wind, rim, expr,
// open, grin, brow, glow, hurt, yaw, pitch, roll; flat (a colour: an after-image) and alpha
export function figure(P, o = {}) {
  if (o.flat && o.edge !== false) figure(P, { ...o, edge: false, ring: o.line ?? "#d8559f" });
  // tint: an after-image keeps the whole drawing, washed toward one colour
  const { x = 640, y = 1130, k = 1, flip: mirrored = false, pose = POSES.stand, rim = "#ffcbe8", flat, alpha = 1 } = o;
  const m = mirrored ? -1 : 1, place = (px, py) => [x + (px - 640) * k * m, y + (py - 1130) * k, k];
  const Q = pen(P, { k, flat: o.ring ?? flat, tint: o.tint, alpha, ring: o.ring ? 9 : 0 }), n = pose.neck, h = pose.hip;
  // the head sits well down into the shoulders: a seal has no neck to speak of
  const [dx, dy] = [n[0] - 640, n[1] - 400 + 58];
  const headO = { ...o, rim, droop: o.droop ?? pose.droop, roll: (o.roll ?? 0) + pose.roll, pitch: (o.pitch ?? 0) + pose.pitch };
  const sw = pose.sw;
  Q.with(place, () => {
    // hair's tail behind the body
    Q.with((px, py) => [px + dx, py + dy], () => tail(Q, headO));
    const legs = [["L", pose.kL, pose.fL, -1], ["R", pose.kR, pose.fR, 1]];
    for (const [side, kn, f, s] of legs) if (pose.lead !== side) leg(Q, h[0], h[1], kn, f, s, rim);
    hips(Q, h, rim);
    chest(Q, n, rim);
    Q.with((px, py) => [px + dx, py + dy], () => neckBack(Q, headO, rim));
    torso(Q, n, h, rim);
    flap(Q, h, rim, o);
    belt(Q, h, o);
    for (const [side, kn, f, s] of legs) if (pose.lead === side) leg(Q, h[0], h[1], kn, f, s, rim);
    const arms = [["L", pose.eL, pose.hL, pose.gL, pose.aL, -1], ["R", pose.eR, pose.hR, pose.gR, pose.aR, 1]];
    if (pose.front === "L") arms.reverse();
    Q.with((px, py) => [px + dx, py + dy], () => { head(Q, { ...headO, noTail: true }); neckFront(Q, headO); });
    lapels(Q, [n[0], n[1] + 36], rim);
    for (const [, el, w, , , s] of arms) { arm(Q, shoulder(pose, s), el, w, s, rim); armhole(Q, n, sw, s); }
    for (const [, , w, g, a, s] of arms) hand(Q, { x: w[0] - Math.sin(a) * 4, y: w[1] + Math.cos(a) * 4, ang: a, grip: g, mirror: s < 0, rim, s: 0.95 });
  });
}

// ---- the flame. calm 0: ragged tongues tearing upward. calm 1: one perfectly smooth lotus bud
const BUD = [[0, -300], [120, -170], [280, 70], [378, 360], [392, 640], [338, 880], [222, 1040], [0, 1150]];
function flameShape(t, calm, s, seed) {
  const pts = [...BUD, ...BUD.slice(1, -1).reverse().map(([x, y]) => [-x, y])], n = pts.length, ring = [], ragged = 1 - calm, tw = Math.floor(t * 12);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], p = pts[(i + n - 1) % n], c = pts[(i + 2) % n];
    for (const u of [0, 0.2, 0.4, 0.6, 0.8]) ring.push([0, 1].map((q) => 0.5 * (2 * a[q] + (b[q] - p[q]) * u + (2 * p[q] - 5 * a[q] + 4 * b[q] - c[q]) * u * u + (3 * a[q] - p[q] - 3 * b[q] + c[q]) * u * u * u)));
  }
  const at = ([x, y], corner = 0) => [640 + x * s, 640 + (y - 640) * s, corner];
  if (ragged < 0.02) return ring.map((q, i) => at(q, i ? 0 : 1));
  const out = [];
  for (let i = 0; i < n; i++) {
    const v = ring[i * 5], m = ring[i * 5 + 2], w = ring[(i * 5 + 5) % ring.length], d = Math.hypot(m[0], m[1] - 620) || 1, side = m[0] < 0 ? -1 : 1;
    const len = ragged * (80 + 240 * hash(i * 3 + seed + tw * 17)) * (m[1] < 900 ? 1 : 0.2), lick = [m[0] + (m[0] / d) * len * 0.55, m[1] + ((m[1] - 620) / d) * len * 0.35 - len * 0.75];
    const bow = (a, b) => [(a[0] + b[0]) / 2 + side * len * 0.2, (a[1] + b[1]) / 2 + len * 0.06];
    out.push(at(v, ragged > 0.25 ? 1 : 0), at(bow(v, lick)), at(lick, ragged > 0.25 ? 1 : 0), at(bow(lick, w)));
  }
  return out;
}
// beaten: one broken mass of flame rooted round the body, curling tongues at its edge, redrawn on threes
function torn(Q, t) {
  const tw = Math.floor(t * 8), N = 11;
  const tongues = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1), a = Math.PI * (1 + 0.04 + 0.92 * u), x = 640 + 250 * Math.cos(a), y = 1080 + 620 * Math.sin(a), s = x < 640 ? -1 : 1;
    const L = 150 + 210 * hash(i * 3 + tw * 11) ** 1.5, w = 90 + 60 * hash(i + tw * 5), bend = s * (30 + 90 * hash(i * 7 + tw));
    return tube([[x - s * 20, y + 90], [x + bend, y - L * 0.25], [x + bend * 0.35, y - L * 0.65], [x + bend * 1.1, y - L]], [w * 1.2, w, w * 0.45, 0]);
  });
  const core = [[640, 1150], [480, 1128], [370, 1040], [340, 800], [430, 470], [640, 330], [850, 470], [940, 800], [910, 1040], [800, 1128]];
  // inked first and painted over after: one broken outline round the whole mass
  for (const q of [core, ...tongues]) Q.fill(q, { col: "#8c2268", ink: "#ff5fae", inkW: 6, inkV: 0, wob: 1.4 });
  for (const q of [core, ...tongues]) Q.fill(q, { col: "#8c2268", wob: 1.4 });
  const inner = (q, k) => q.map(([x, y, c]) => [640 + (x - 640) * k, 1150 + (y - 1150) * k, c]);
  for (const q of [core, ...tongues.filter((_, i) => i % 2)]) Q.fill(inner(q, 0.8), { col: "#cf458f", wob: 2 });
  for (const q of [core, ...tongues.filter((_, i) => i % 3 === 0)]) Q.fill(inner(q, 0.58), { col: "#4c1244", wob: 2 });
}
// calm: one smooth tongue of flame drawn out to a thin tip, clear at the edge and pearl inside, a slow ripple climbing both sides
function bud(Q, t) {
  const tt = Math.floor(t * 12) / 12, N = 16;
  const lean = (h) => 70 * h * h * Math.sin(tt * 2.2);
  // h: 0 at the floor, 1 at the tip
  const edge = (h, side, k, top) => {
    const w = 350 * k * Math.sin(Math.PI * (0.1 + 0.9 * h) ** 0.72) ** 1.25 * (1 - 0.6 * h * h), rip = 30 * Math.sin(Math.PI * h) * Math.sin(h * 13 - tt * 5 + side);
    return [640 + lean(h) + side * (w + rip), 1150 - h * 1400 * top];
  };
  const shape = (k, top) => {
    const up = Array.from({ length: N }, (_, i) => edge(i / N, -1, k, top)), down = Array.from({ length: N }, (_, i) => edge((N - 1 - i) / N, 1, k, top));
    return [...up, [640 + lean(1), 1150 - 1400 * top, 1], ...down];
  };
  for (const m of [(p) => p, flip]) Q.fill(m([[560, 1130], [330, 1076], [170, 880], [180, 700, 1], [270, 850], [400, 930], [510, 1010]]), { col: "#ff9fd0", a1: 0.7, ink: "#a82f76", inkW: 2.4, wob: 0 });
  Q.fill(shape(1.14, 1.02), { col: "#ff8cc8", a1: 0.3, soft: 60, wob: 0, step: 60 });
  Q.fill(shape(0.96, 1), { col: "#ff86c2", a1: 0.62, soft: 16, wob: 0, step: 40 });
  Q.fill(shape(0.74, 0.88), { col: "#ffd9ee", a1: 0.85, soft: 12, wob: 0, step: 40 });
  Q.fill(shape(0.54, 0.74), { col: "#d566aa", col2: "#ffc4e2", grad: [640, 900, 640, 0], soft: 8, wob: 0, step: 40 });
  // the rim, broken: a few strokes that ride the ripple, never the whole outline
  for (const [side, a, b] of [[-1, 0.1, 0.34], [1, 0.3, 0.6], [-1, 0.56, 0.82]]) Q.line([a, (a + b) / 2, b].map((h) => edge(h, side, 0.96, 1)), [0, 9, 0], "#fff6fb", { wob: 0 });
  // two licks that have left the tip
  for (const i of [0, 1]) {
    const u = (tt * 0.9 + i * 0.5) % 1, x = 640 + lean(1) + (i ? 46 : -34) * (0.4 + u), y = -250 - 190 * u, r = 26 * (1 - u);
    if (r > 6) Q.fill(tube([[x, y + r * 3], [x + r * 0.6, y], [x - r * 0.2, y - r * 3]], [0, r * 1.3, 0]), { col: "#ffc0e2", a1: 0.9, step: 40, wob: 0 });
  }
}
// o: x, y (the ground), k, t, calm (0..1), power (size and light, 0..1.5), alpha
export function aura(P, o = {}) {
  const { x = 640, y = 1130, k = 1, t = 0, calm = 1, power = 1, alpha = 1 } = o;
  if (power <= 0 || alpha <= 0) return;
  const s = o.thin ? 0.82 + 0.18 * power : 0.55 + 0.45 * power, Q = pen(P, { k, alpha });
  if (o.broken || o.thin || calm >= 0.99) return Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => (o.broken ? torn(Q, t) : Q.with((px, py) => [px, 1150 + (py - 1150) * s], () => bud(Q, t))));
  // what is left: the ragged flame on its way to smooth
  Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    Q.with((px, py) => [px, 1150 + (py - 1150) * s], () => {
      Q.fill(flameShape(t, calm, 1.1, 5), { col: "#ff8cc8", a1: 0.35, soft: 60, wob: 0, step: 60 });
      Q.fill(flameShape(t, calm, 1, 1), { col: "#ff9ccb", col2: "#e862a8", grad: [640, 900, 640, -100], a1: 0.85, soft: 10, wob: 0, step: 60 });
      Q.fill(flameShape(t + 0.37, calm, 0.82, 2), { col: "#ffd9ee", col2: "#ff9ccb", grad: [640, 800, 640, 0], a1: 0.9, hard: 0.6, jag: 30, wob: 0, step: 60 });
      Q.fill(flameShape(t + 0.71, calm, 0.62, 3), { col: "#b83c90", col2: "#e35aa6", grad: [640, 760, 640, 80], hard: 0.5, jag: 40, wob: 0, step: 60 });
      for (let i = 0; i < 14; i++) {
        const u = (hash(i) + t * (0.6 + hash(i + 5))) % 1, px = 640 + (i % 2 ? 1 : -1) * (260 + 190 * hash(i + 9)) * (1 - 0.6 * u), py = 900 - 1250 * u, r = 34 * (1 - u) * (1 - calm);
        const d = i % 2 ? r : -r;
        if (r > 4) Q.fill(tube([[px - d, py + r * 2.6], [px + d * 0.5, py], [px - d * 0.3, py - r * 2.4], [px + d, py - r * 4.6]], [0, r * 1.1, r * 0.6, 0]), { col: i % 3 ? "#ff9ccb" : "#fff0f8", step: 40, wob: 0 });
      }
    });
  });
}
