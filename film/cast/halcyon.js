// HALCYON, the martial artist of stillness, worn by the seal: a sleeveless plum training wrap, a white rope belt, bare arms,
// bandaged feet, and a lotus flame that goes from ragged to perfectly smooth as it calms.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";
import { FUR, GI, INK, ROPE, WRAP, along, oval, pen, tube } from "./halcyon-rig.js";
import { head, headShapes, tail } from "./halcyon-head.js";

export { head };

// ---- poses, on the head's sheet: neck (640, 400), the ground at y 1130. L and R are screen sides.
const P0 = { neck: [640, 400], hip: [640, 705], eL: [436, 592], hL: [420, 720], eR: [844, 592], hR: [860, 720], kL: [566, 900], fL: [540, 1088], kR: [714, 900], fR: [740, 1088], gL: "open", gR: "open", aL: 3.3, aR: 2.98, roll: 0, pitch: 0, droop: 0 };
export const POSES = {
  stand: P0,
  // the still palm: two fingers raised before the chest, the other hand held wide and low
  power: { ...P0, neck: [646, 420], hip: [636, 738], eL: [382, 564], hL: [284, 636], aL: -2.05, gL: "open", eR: [870, 648], hR: [736, 608], aR: -0.16, gR: "touch", kL: [492, 906], fL: [436, 1086], kR: [792, 904], fR: [834, 1086], roll: -0.04 },
  // beaten, on one knee
  kneel: { ...P0, neck: [618, 568], hip: [650, 846], eL: [404, 714], hL: [486, 866], aL: 2.5, gL: "open", eR: [860, 768], hR: [856, 1040], aR: Math.PI, gR: "fist", kL: [498, 896], fL: [484, 1086], kR: [742, 1078], fR: [868, 1062], roll: 0.17, pitch: 0.3, droop: 0.9 },
  // a touch: the right arm long, two fingers on what falls
  touch: { ...P0, neck: [668, 412], hip: [628, 716], eL: [424, 540], hL: [320, 628], aL: -2.2, eR: [928, 452], hR: [1038, 394], aR: 1.08, gR: "touch", kL: [520, 896], fL: [452, 1084], kR: [738, 900], fR: [770, 1090], roll: 0.07 },
};
export const mixPose = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === "string" ? (u < 0.5 ? a[k] : b[k]) : Array.isArray(a[k]) ? [mix(a[k][0], b[k][0], u), mix(a[k][1], b[k][1], u)] : mix(a[k], b[k], u)]));
// a pose with one hand (side "L" or "R") put on a point, two fingers leading
export function reach(pose, side, [x, y]) {
  const sx = pose.neck[0] + (side === "L" ? -140 : 140), sy = pose.neck[1] + 64, dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, w = Math.min(d - 70, 280), wx = sx + ux * w, wy = sy + uy * w, bend = Math.sqrt(Math.max(0, 150 ** 2 - (w / 2) ** 2)) * (side === "L" ? -1 : 1);
  return { ...pose, ["e" + side]: [sx + ux * w * 0.5 - uy * bend, sy + uy * w * 0.5 + ux * bend], ["h" + side]: [wx, wy], ["a" + side]: Math.atan2(ux, -uy), ["g" + side]: "touch" };
}
// the walk, toward the lens: phase 0..1 is two steps
export function walk(phase) {
  const a = Math.sin(phase * 6.2832), c = Math.cos(phase * 6.2832), bob = -12 * Math.abs(c);
  const leg = (s, sw, lift) => ({ k: [640 + s * 68, 898 + 16 * sw - lift * 0.8 + bob * 0.5], f: [640 + s * 72, 1078 + 24 * sw - lift] });
  const L = leg(-1, a, 44 * Math.max(0, -c)), R = leg(1, -a, 44 * Math.max(0, c));
  return { ...P0, neck: [640 - 7 * c, 400 + bob], hip: [640 + 9 * c, 705 + bob], eL: [442 - 10 * a, 590 + bob], hL: [434 - 16 * a, 710 - 22 * a], eR: [838 - 10 * a, 590 + bob], hR: [846 - 16 * a, 710 + 22 * a], kL: L.k, fL: L.f, kR: R.k, fR: R.f, roll: 0.02 * c };
}

// ---- hands: wrist at the origin, pointing up; thumb on the left
function handShape(P, grip, o) {
  const skin = { col: FUR.base, ink: INK, inkW: 3, shade: FUR.shade, shadeW: 17, rim: o.rim, rimW: 5, wob: 0.4, tex: 0.25 };
  const finger = (spine, W) => {
    const q = tube(spine, W, 9, true);
    P.fill(q, skin);
    // a small dark claw lying on the tip, two creases at the joints, a light down the lit side
    P.line([along(spine, 0.9), along(spine, 1)], [2, 7, 0], INK, { clip: q });
    for (const u of [0.42, 0.66]) P.line([along(spine, u - 0.03, -8), along(spine, u + 0.02, 0), along(spine, u - 0.02, 7)], [0, 2.2, 0], INK, { a1: 0.6 });
    P.line([along(spine, 0.2, 6), along(spine, 0.55, 7), along(spine, 0.84, 5)], [0, 4, 0], FUR.lit, { clip: q });
  };
  const palm = [[-24, 8, 1], [-33, -22], [-34, -48], [-22, -64], [0, -69], [22, -64], [35, -50], [34, -24], [24, 8, 1]];
  if (grip === "open") {
    for (const [i, x, y] of [[0, -27, -108], [3, 32, -98], [1, -8, -122], [2, 13, -117]]) finger([[(i - 1.5) * 16, -48], [(i - 1.5) * 18 + x * 0.12, -80], [x, y]], [24, 22, 18]);
    finger([[-22, -18], [-46, -36], [-54, -68]], [30, 23, 18]);
    P.fill(palm, skin);
    // the seal's pads
    P.fill([[-14, -34], [0, -42], [15, -34], [12, -18], [0, -14], [-12, -18]], { col: "#6d5a7e", a1: 0.85, soft: 1.5 });
    for (const [x, y] of [[-21, -54], [-6, -59], [10, -58], [24, -51]]) P.fill(oval(x, y, 5.5, 6), { col: "#6d5a7e", a1: 0.85 });
  } else if (grip === "touch") {
    finger([[-12, -50], [-15, -96], [-13, -138]], [28, 24, 19]);
    finger([[12, -52], [11, -102], [8, -146]], [28, 24, 19]);
    P.fill(palm, skin);
    // ring and little finger folded into the palm
    finger([[21, -62], [25, -44], [19, -31]], [22, 21, 17]);
    finger([[33, -46], [33, -30], [25, -20]], [19, 18, 15]);
    finger([[-27, -8], [-25, -40], [5, -46]], [30, 24, 18]);
  } else {
    P.fill([[-24, 8, 1], [-36, -28], [-33, -60], [-20, -73], [-5, -68], [6, -76], [20, -69], [30, -70], [39, -52], [36, -22], [24, 8, 1]], skin);
    for (const x of [-13, 4, 21]) P.line([[x, -70], [x + 1.5, -56], [x - 1, -42]], [3.4, 2.6, 0], INK);
    finger([[-28, -12], [-22, -38], [12, -36]], [30, 24, 19]);
  }
}
// o: x, y (the wrist), ang (0 = fingers up, clockwise), s, grip ("open" | "touch" | "fist"), mirror (thumb to the right), rim
export function hand(P, o = {}) {
  const { x = 640, y = 560, ang = 0, s = 1, grip = "touch", mirror = false } = o, c = Math.cos(ang) * s, n = Math.sin(ang) * s, m = mirror ? -1 : 1;
  const Q = s > 1 ? pen(P, { k: s }) : P;
  Q.with((px, py) => [x + px * m * c - py * n, y + px * m * n + py * c, s], () => handShape(Q, grip, o));
}

// ---- arms: one unbroken outline, unless the elbow folds so far that the forearm crosses the upper arm
function arm(P, sh, el, wr, s, rim) {
  const up = along([sh, el], 0.45, -s * 8), root = [sh[0] - s * 30, sh[1] - 4], low = along([el, wr], 0.35, -s * 6);
  const skin = { col: FUR.base, ink: INK, inkW: 3.6, shade: FUR.shade, rim, rimW: 7, step: 40, tex: 0.25 };
  const fold = ((el[0] - sh[0]) * (wr[0] - el[0]) + (el[1] - sh[1]) * (wr[1] - el[1])) / (Math.hypot(el[0] - sh[0], el[1] - sh[1]) * Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1);
  if (fold > 0.25) P.fill(tube([root, sh, up, el, low, wr], [20, 84, 92, 54, 66, 34]), { ...skin, shadeW: 30 });
  else {
    P.fill(tube([root, sh, up, el], [20, 90, 86, 56]), { ...skin, shadeW: 32 });
    P.fill(tube([el, low, wr], [56, 68, 34]), { ...skin, shadeW: 24 });
  }
  const u = [sh, up, el], f = [el, low, wr];
  P.line([along(u, 0.2, 14), along(u, 0.52, 26), along(u, 0.82, 8)], [0, 3.4, 0], INK, { a1: 0.75 });
  P.line([along(u, 0.14, -24), along(u, 0.45, -27), along(u, 0.7, -16)], [0, 10, 0], FUR.lit);
  P.line([along(f, 0.06, 6), along(f, 0.28, 16), along(f, 0.62, 3)], [0, 3, 0], INK, { a1: 0.7 });
  P.line([along(f, 0.2, -18), along(f, 0.6, -13)], [0, 8], FUR.lit);
  for (let i = 0; i < 8; i++) { const v = 0.08 + i * 0.07, d = i % 2 ? 27 : -27; P.line([along(f, v, d), along(f, v + 0.07, d * 1.25)], [4.4, 0], INK); }
}

// ---- legs: loose trousers gathered below the knee, shins and feet bandaged
function leg(P, hx, hy, k, f, s, rim) {
  const hip = [hx + s * 42, hy + 8], ankle = [mix(k[0], f[0], 0.66), mix(k[1], f[1], 0.66)], low = along([k, ankle], 0.45);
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
  P.fill(q, { col: GI.base, ink: INK, inkW: 3.6, shade: GI.dark, shadeW: 52, rim, rimW: 8, step: 40, tex: 0.28 });
  P.line([along(spine, 0.08, s * 30), along(spine, 0.3, s * 6), along(spine, 0.52, s * -34)], [0, 6, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.42, s * 46), along(spine, 0.55, s * 8), along(spine, 0.6, s * -20)], [5, 3, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.66, s * -42), along(spine, 0.8, s * -6), along(spine, 0.95, s * 4)], [0, 5, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.98, -28), along(spine, 0.82, -22), along(spine, 0.7, -6)], [4, 3, 0], GI.deep, { clip: q });
  P.line([along(spine, 0.06, s * -20), along(spine, 0.3, s * -34), along(spine, 0.48, s * -24)], [0, 14, 0], GI.lit, { clip: q, a1: 0.85 });
  P.line([along(spine, 0.64, s * 16), along(spine, 0.78, s * 30), along(spine, 0.9, s * 18)], [0, 11, 0], GI.lit, { clip: q, a1: 0.85 });
  // the cuff tie
  const a = along(spine, 0.965, 40), b = along(spine, 0.965, -40);
  P.line([a, along(spine, 1, 0), b], [13, 16, 13], INK);
  P.line([a, along(spine, 1, 0), b], [8, 10, 8], ROPE.base);
}

// ---- the white rope: a twisted line, outline first
function rope(P, spine, w, frayed) {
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
function belt(P, [hx, hy], { t = 0, wind = 1 }) {
  const sway = (i) => wind * (14 * Math.sin(t * 2.8 + i) + 5 * Math.sin(t * 7 + i * 2));
  rope(P, [[hx - 96, hy - 34], [hx - 40, hy - 16], [hx + 30, hy - 14], [hx + 96, hy - 36]], 24);
  rope(P, [[hx - 94, hy - 12], [hx - 30, hy + 8], [hx + 40, hy + 4], [hx + 93, hy - 16]], 22);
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
function torso(P, [nx, ny], [hx, hy], rim) {
  for (const s of [-1, 1]) {
    const X = (v) => nx + s * v, W = (v) => hx + s * v;
    const half = [[X(46), ny + 4, 1], [X(122), ny + 20], [X(164), ny + 38, 1], [X(130), ny + 84], [X(122), ny + 140], [mix(X(108), W(82), 0.6), mix(ny + 140, hy - 20, 0.55)], [W(80), hy - 30], [W(92), hy + 14, 1], [hx - s * 6, hy + 22, 1], [nx - s * 6, ny + 182, 1], [X(20), ny + 108], [X(40), ny + 44]];
    P.fill(half, { col: GI.base, ink: INK, inkW: 3.6, shade: GI.dark, shadeW: 46, rim, rimW: 8, rimDir: [s * 0.9, -0.45], tex: 0.28 });
    const on = { clip: half };
    P.fill([[X(84), ny + 28], [X(148), ny + 40], [X(118), ny + 86], [X(84), ny + 112], [X(68), ny + 72]], { ...on, col: GI.lit, a1: s < 0 ? 1 : 0.55 });
    P.fill([[X(112), ny + 96], [X(72), ny + 150], [W(20), hy - 58], [W(70), hy - 50], [W(92), hy - 26], [X(120), ny + 150]], { ...on, col: GI.dark });
    P.line([[X(110), ny + 110], [X(66), ny + 156], [W(30), hy - 56]], [6, 4, 0], GI.deep, on);
    P.line([[X(94), ny + 186], [X(56), ny + 214], [W(22), hy - 34]], [0, 4.4, 0], GI.deep, on);
    P.line([[W(88), hy - 66], [W(54), hy - 48], [W(30), hy - 46]], [4, 3, 0], GI.deep, on);
    P.line([[X(98), ny + 160], [X(70), ny + 182]], [0, 9, 0], GI.lit, on);
    // the shoulder's bound edge
    P.line([[X(126), ny + 24], [X(162), ny + 38], [X(132), ny + 82], [X(124), ny + 134]], [8, 11, 10, 6], INK);
    P.line([[X(126), ny + 24], [X(159), ny + 39], [X(130), ny + 82], [X(122), ny + 132]], [3, 6, 5, 2], GI.edge);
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
function hips(P, [hx, hy], rim) {
  P.fill([[hx - 100, hy - 14], [hx + 100, hy - 14], [hx + 112, hy + 44], [hx + 46, hy + 92], [hx, hy + 76], [hx - 46, hy + 92], [hx - 112, hy + 44]], { col: GI.base, ink: INK, inkW: 3.4, shade: GI.dark, shadeW: 40, rim, tex: 0.28 });
  P.line([[hx, hy + 6], [hx - 4, hy + 48], [hx, hy + 76]], [0, 5, 0], GI.deep);
}
function flap(P, [hx, hy], rim, { t = 0, wind = 1 }) {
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
  const { x = 640, y = 1130, k = 1, flip: mirrored = false, pose = POSES.stand, rim = "#ff9fd0", flat, alpha = 1 } = o;
  const m = mirrored ? -1 : 1, place = (px, py) => [x + (px - 640) * k * m, y + (py - 1130) * k, k];
  const Q = pen(P, { k, flat: o.ring ?? flat, alpha, ring: o.ring ? 9 : 0 }), n = pose.neck, h = pose.hip;
  const [dx, dy] = [n[0] - 640, n[1] - 400];
  const headO = { ...o, rim, droop: o.droop ?? pose.droop, roll: (o.roll ?? 0) + pose.roll, pitch: (o.pitch ?? 0) + pose.pitch };
  const sL = [n[0] - 140, n[1] + 64], sR = [n[0] + 140, n[1] + 64];
  Q.with(place, () => {
    // hair's tail behind the body
    Q.with((px, py) => [px + dx, py + dy], () => tail(Q, headO));
    leg(Q, h[0], h[1], pose.kL, pose.fL, -1, rim);
    leg(Q, h[0], h[1], pose.kR, pose.fR, 1, rim);
    hips(Q, h, rim);
    chest(Q, n, rim);
    torso(Q, n, h, rim);
    flap(Q, h, rim, o);
    belt(Q, h, o);
    Q.with((px, py) => [px + dx, py + dy], () => head(Q, { ...headO, noTail: true }));
    for (const [sh, el, w, g, a, mirror, side] of [[sL, pose.eL, pose.hL, pose.gL, pose.aL, true, -1], [sR, pose.eR, pose.hR, pose.gR, pose.aR, false, 1]]) {
      arm(Q, sh, el, w, side, rim);
      hand(Q, { x: w[0] - Math.sin(a) * 4, y: w[1] + Math.cos(a) * 4, ang: a, grip: g, mirror, rim });
    }
  });
}

// ---- the flame. calm 0: ragged tongues tearing upward. calm 1: one perfectly smooth lotus bud
const BUD = [[0, -300], [120, -170], [280, 70], [378, 360], [392, 640], [338, 880], [222, 1040], [0, 1150]];
function flameShape(t, calm, s, seed) {
  const right = BUD, left = [...BUD].slice(1, -1).reverse().map(([x, y]) => [-x, y]), pts = [...right, ...left];
  const out = [], n = pts.length, ragged = 1 - calm;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], p = pts[(i + n - 1) % n], c = pts[(i + 2) % n];
    for (let j = 0; j < 5; j++) {
      const u = j / 5, u2 = u * u, u3 = u2 * u, H = (q) => 0.5 * (2 * a[q] + (b[q] - p[q]) * u + (2 * p[q] - 5 * a[q] + 4 * b[q] - c[q]) * u2 + (3 * a[q] - p[q] - 3 * b[q] + c[q]) * u3);
      const bx = H(0), by = H(1), id = i * 5 + j, tw = Math.floor(t * 12);
      const spike = id % 2 ? (50 + 190 * hash(id * 3 + seed + tw * 17)) * (by < 900 ? 1 : 0.2) : -30 * hash(id + tw);
      const d = Math.hypot(bx, by - 620) || 1;
      out.push([640 + bx * s + (bx / d) * spike * ragged * s, 640 + (by - 640) * s + (((by - 620) / d) * spike - spike * 0.6) * ragged * s, ragged > 0.3 && id % 2 ? 1 : 0]);
    }
  }
  out[0][2] = 1;
  return out;
}
// o: x, y (the ground), k, t, calm (0..1), power (size and light, 0..1.5), alpha
export function aura(P, o = {}) {
  const { x = 640, y = 1130, k = 1, t = 0, calm = 1, power = 1, alpha = 1 } = o;
  if (power <= 0 || alpha <= 0) return;
  const s = 0.55 + 0.45 * power, Q = pen(P, { k, alpha });
  Q.with((px, py) => [x + (px - 640) * k, y + (py - 1130) * k, k], () => {
    Q.with((px, py) => [px, 1150 + (py - 1150) * s], () => {
      Q.fill(flameShape(t, calm, 1.1, 5), { col: "#ff8cc8", a1: 0.35, soft: 60, wob: 0, step: 60 });
      if (calm > 0.6) for (const m of [(p) => p, flip]) for (const [q, col] of [[[[560, 1120], [240, 1050], [40, 760], [10, 430], [130, 560], [300, 640], [470, 860]], "#ffd9ee"], [[[600, 1140], [300, 1160], [40, 1040], [-90, 830, 1], [120, 890], [330, 880], [500, 990]], "#ff9fd0"]]) Q.fill(m(q.map(([x, y, c]) => [640 + (x - 640) * 1.05, y, c])), { col, col2: "#f0679f", grad: [640, 1100, m([[40, 500]])[0][0], 500], ink: "#d9468f", inkW: 3, a1: (calm - 0.6) * 2.5, wob: 0 });
      Q.fill(flameShape(t, calm, 1, 1), { col: "#fff2f9", col2: "#ffc0e2", grad: [640, 900, 640, -100], ink: "#e0519c", inkW: 3.4, inkV: 0.2, wob: 0, step: 60 });
      Q.fill(flameShape(t + 0.37, calm, 0.9, 2), { col: "#f06cb0", col2: "#ff9ccb", grad: [640, 800, 640, 0], hard: 0.6, jag: 30, wob: 0, step: 60 });
      Q.fill(flameShape(t + 0.71, calm, 0.72, 3), { col: "#b83c90", col2: "#e35aa6", grad: [640, 760, 640, 80], hard: 0.5, jag: 40, wob: 0, step: 60 });
      // calm: the petals of the bud. ragged: torn tongues climbing
      if (calm > 0.6) for (const m of [(p) => p, flip]) for (const [a, b, c, w] of [[[640, -235], [440, 90], [345, 520], 9], [[345, 210], [262, 640], [420, 1010], 7]]) Q.line(m([a, b, c]), [0, w, 0], "#fff4fa", { a1: (calm - 0.6) * 2.2, wob: 0 });
      else for (let i = 0; i < 14; i++) {
        const u = (hash(i) + t * (0.6 + hash(i + 5))) % 1, px = 640 + (i % 2 ? 1 : -1) * (260 + 190 * hash(i + 9)) * (1 - 0.6 * u), py = 900 - 1250 * u, r = 34 * (1 - u) * (1 - calm);
        const d = i % 2 ? r : -r;
        if (r > 4) Q.fill(tube([[px - d, py + r * 2.6], [px + d * 0.5, py], [px - d * 0.3, py - r * 2.4], [px + d, py - r * 4.6]], [0, r * 1.1, r * 0.6, 0]), { col: i % 3 ? "#ff9ccb" : "#fff0f8", step: 40, wob: 0 });
      }
    });
  });
}

// the standing figure as flat shapes, for silhouettes and after-images cut by hand
export function silhouette(pose = POSES.stand) {
  const n = pose.neck, h = pose.hip, sh = (s) => [n[0] + s * 140, n[1] + 64], [dx, dy] = [n[0] - 640, n[1] - 400];
  return [
    ...headShapes({ droop: pose.droop }).map((q) => q.map(([x, y, c]) => [x + dx, y + dy, c])),
    [[n[0] - 56, n[1] - 30], [n[0] + 56, n[1] - 30], [n[0] + 164, n[1] + 38], [h[0] + 110, h[1] + 44], [h[0] - 110, h[1] + 44], [n[0] - 164, n[1] + 38]],
    ...[[-1, pose.eL, pose.hL], [1, pose.eR, pose.hR]].flatMap(([s, e, w]) => [tube([sh(s), e], [88, 90, 56]), tube([e, w], [56, 68, 34]), oval(w[0], w[1], 34)]),
    ...[[-1, pose.kL, pose.fL], [1, pose.kR, pose.fR]].flatMap(([s, k, f]) => [tube([[h[0] + s * 42, h[1] + 8], k, [mix(k[0], f[0], 0.66), mix(k[1], f[1], 0.66)]], [118, 130, 116, 110, 70]), tube([k, f], [50, 48, 42]), oval(f[0] + s * 10, f[1] + 24, 46, 28)]),
  ];
}
export const SILHOUETTE = silhouette();
