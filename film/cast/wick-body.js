// Wick's body: a chubby seal teardrop in charcoal wraps, mitten flippers, short legs and a tail flipper. A pose is a few points,
// so one rig gives the stance, the flash steps, the dive, the silhouettes and the back.
// Native sheet: head centre x = 640, soles y = 1060, hair top about y = -40.
import { mix } from "../painter.js";
import { CLOTH, FUR, GLOW, HAIR, HOT, INK, LIME, SCARF, band, flame, glow, hash, lantern, place, ring, scaled, sway, talisman } from "./wick-kit.js";
import { fireflies, hairBack, head, scarfTails, wrap, wrapBack } from "./wick.js";

export const TALL = 1100;
const RIM = "#c8ff4a";
const cloth = (rim, dir) => ({ col: "#232c2b", shade: CLOTH.deep, shadeW: 34, light: [-0.55, -0.85], ink: INK, inkW: 4.6, tex: 0.4, rim, rimW: 11, rimDir: dir });
const cream = { col: FUR.pale, shade: FUR.dark, shadeW: 26, light: [-0.2, -1], ink: INK, inkW: 4.4, tex: 0.14 };
const closed = (q) => [...q, q[0]];

// shoulder to tip: one tapered paddle, wrapped to the middle, white fur from there to a rounded tip, the thumb a lobe of its edge
export function flipper(P, S, T, { bend = 30, rim = RIM, thumb = 1 } = {}) {
  const dx = T[0] - S[0], dy = T[1] - S[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const up = dy < -60, R = up ? 30 : 52;
  const [, l, r, c] = band([S, [S[0] + dx * 0.5 + nx * bend, S[1] + dy * 0.5 + ny * bend], T], up ? [134, 98, 84, 54] : [134, 100, 116, 90]);
  const e = c[c.length - 1], p = c[c.length - 3] ?? c[0], a = Math.atan2(e[1] - p[1], e[0] - p[0]), ca = Math.cos(a), sa = Math.sin(a);
  // the thumb: a bump in the edge on its side, steep toward the tip
  const bump = (edge, side) => (Math.sign(thumb) !== side ? edge : edge.map(([x, y], i) => {
    const u = i / (edge.length - 1), h = u > 0.55 && u < 0.9 ? 44 * Math.sin(Math.PI * ((u - 0.55) / 0.35) ** 1.5) : 0;
    return [x + side * nx * h + ca * h * 0.55, y + side * ny * h + sa * h * 0.55];
  }));
  const tip = Array.from({ length: 5 }, (_, i) => { const th = a + Math.PI / 2 - ((i + 1) * Math.PI) / 6; return [e[0] + R * Math.cos(th) * (i === 2 ? 1.2 : 1), e[1] + R * Math.sin(th) * (i === 2 ? 1.2 : 1)]; });
  const q = [...bump(l, 1), ...tip, ...bump(r, -1).reverse()];
  P.fill(q, cloth(rim, [-nx, -ny]));
  const at = (u) => c[Math.min(c.length - 1, Math.round(u * (c.length - 1)))];
  const cross = (u, w) => { const [x, y] = at(u); return [[x + nx * w, y + ny * w], [x + ca * 14, y + sa * 14], [x - nx * w, y - ny * w]]; };
  for (const u of [0.18, 0.36]) { P.line(cross(u, 90), [10, 11, 10], INK, { clip: q }); P.line(cross(u + 0.05, 90), [5, 6, 5], "#68736d", { clip: q }); }
  const cuff = cross(0.52, 120), far = 400;
  P.fill([[...cuff[0], 1], [...cuff[1], 1], [...cuff[2], 1], [cuff[2][0] + ca * far, cuff[2][1] + sa * far], [cuff[0][0] + ca * far, cuff[0][1] + sa * far]], { ...cream, clip: q, inkW: 0 });
  // the underside turns away from the light in one plane, down to the tip
  const under = -Math.sign(thumb) || 1, w = (u, v) => { const [x, y] = at(u); return [x + under * nx * v, y + under * ny * v]; };
  P.fill([w(0.56, 90), w(0.66, 26), w(0.84, 20), [e[0] + ca * 50 + under * nx * 14, e[1] + sa * 50 + under * ny * 14], [e[0] + ca * 30 + under * nx * 90, e[1] + sa * 30 + under * ny * 90], w(0.7, 130)], { clip: q, col: FUR.dark });
  // a raised one turns a whole side out of the light
  if (up) P.fill([w(0.5, 0), w(0.75, 8), [e[0] + ca * 44, e[1] + sa * 44], w(1, 90), w(0.5, 100)], { clip: q, col: "#7c887c" });
  P.line(cuff, [8, 9, 8], INK, { clip: q });
  P.line(cross(0.47, 120), [5, 6, 5], "#9ac81c", { clip: q });
  // two creases part the fingers, and one the thumb from the palm
  for (const d of [-0.34, 0.3]) P.line([[e[0] + 8 * ca - sa * d * 40, e[1] + 8 * sa + ca * d * 40], [e[0] + 30 * Math.cos(a + d), e[1] + 30 * Math.sin(a + d)], [e[0] + 52 * Math.cos(a + d), e[1] + 52 * Math.sin(a + d)]], [0, 5, 6], INK, { clip: q });
  P.line([w(0.64, -58), w(0.76, -36), w(0.87, -34)], [0, 6, 0], INK, { clip: q });
  P.line(closed(q.map(([x, y]) => [x, y, 1])), [5.5, 5.5], INK);
}
// the mitt closed round the pole: two curled fingers lie across it
export function grip(P, [x, y], top) {
  const a = Math.atan2(top[1] - y, top[0] - x), c = Math.cos(a), s = Math.sin(a);
  for (const u of [-6, 30]) {
    const q = [[x + c * u + s * 40, y + s * u - c * 40], [x + c * (u + 8), y + s * (u + 8)], [x + c * u - s * 30, y + s * u + c * 30]];
    P.line(q, [30, 36, 28], INK);
    P.line(q, [21, 27, 19], FUR.pale);
    P.line(q.map(([px, py]) => [px - c * 7, py - s * 7]), [0, 6, 0], FUR.dark);
  }
}
// a short wrapped leg ending in a white paw; out: which way the toes point
function leg(P, hip, [fx, fy], out, rim) {
  const [q] = band([hip, [mix(hip[0], fx, 0.55) + 20 * out, mix(hip[1], fy - 40, 0.55)], [fx, fy - 38]], [158, 122, 98]);
  P.fill(q, cloth(rim, [out, -0.4]));
  for (const u of [0.55, 0.76]) { const x = mix(hip[0], fx, u) + 14 * out, y = mix(hip[1], fy - 38, u); P.line([[x - 80, y - 12], [x, y + 8], [x + 80, y - 14]], [8, 9, 8], INK, { clip: q }); P.line([[x - 80, y - 24], [x, y - 4], [x + 80, y - 26]], [4, 5, 4], "#8fbf14", { clip: q }); }
  const paw = [[-58, -44], [-6, -62], [46, -48], [86, -16], [84, 4, 1], [42, 8], [-40, 8], [-64, -10]].map(([x, y, c]) => [fx + x * out, fy + y - 8, c]);
  P.fill(paw, { ...cream, rim, rimW: 7, rimDir: [-0.9, -0.4] });
  for (const x of [28, 54]) P.line([[fx + x * out, fy - 14], [fx + (x + 16) * out, fy - 2]], [3, 6], INK);
}
// the tail flipper: two lobes of white fur
function tailFin(P, root, tip, t, rim) {
  const dx = tip[0] - root[0], dy = tip[1] - root[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = sway(t, 7, 1.6);
  const at = (u, v) => [root[0] + dx * u + nx * (v + w * u), root[1] + dy * u + ny * (v + w * u)];
  const q = [at(0, 46), at(0.45, 38), at(0.8, 92), [...at(1.08, 112), 1], at(0.98, 44), [...at(0.78, 0), 1], at(0.98, -44), [...at(1.08, -112), 1], at(0.8, -92), at(0.45, -38), at(0, -46)];
  P.fill(q, { ...cream, inkW: 5.5, rim, rimW: 9, rimDir: [nx, ny] });
  for (const s of [-1, 1]) for (const k of [0.5, 0.82]) P.line([at(0.4, s * 10), at(0.72, s * 40 * k), at(0.96, s * 108 * k)], [0, 5, 0], FUR.dark, { clip: q });
}

export const TORSO = [[640, 392], [736, 404], [808, 458], [866, 590], [886, 744], [856, 884], [774, 962], [640, 988], [506, 962], [424, 884], [394, 744], [414, 590], [472, 458], [544, 404]];
function strip(P, spine, w, clip, col = CLOTH.base) {
  const [q, l, r] = band(spine, [w, w * 1.1, w * 0.92]);
  P.fill(q, { clip, col, shade: CLOTH.dark, shadeW: 14, light: [-0.2, -1], tex: 0.5 });
  P.line(r, [4.4, 5, 4], INK, { clip });
  P.line(l, [2.6, 3, 2.4], "#86a878", { clip, a1: 0.8 });
}
const WRAPS = [[[[860, 480], [690, 600], [390, 690]], 66], [[[890, 590], [700, 700], [430, 800]], 70], [[[420, 500], [590, 610], [880, 730]], 74], [[[392, 610], [560, 720], [850, 850]], 62], [[[470, 420], [630, 520], [860, 590]], 56]];
function torso(P, { t = 0, rim = RIM, rim2, back }) {
  P.fill(TORSO, cloth(rim, [-0.95, -0.3]));
  WRAPS.forEach(([s, w], i) => strip(P, s, w, TORSO, i === 4 ? CLOTH.lit : CLOTH.base));
  if (!back) {
    // the white belly shows under the sash
    const belly = [[640, 800], [742, 826], [790, 902], [760, 976], [640, 1000], [520, 976], [490, 902], [538, 826]];
    P.fill(belly, { ...cream, clip: TORSO });
    for (const q of [[[580, 910], [592, 930]], [[640, 930], [642, 954]], [[702, 906], [690, 928]]]) P.line(q, [0, 4, 0], FUR.dark, { clip: belly });
  }
  const sash = [[370, 762, 1], [640, 800], [910, 762, 1], [912, 830, 1], [640, 872], [368, 830, 1]];
  P.fill(sash, { clip: TORSO, col: "#0c100f", ink: INK, inkW: 4 });
  for (const y of [784, 812]) P.line([[390, y], [640, y + 34], [892, y - 2]], [5, 5], "#8fbf14", { clip: TORSO });
  P.line(closed(TORSO), [5.5, 5.5], INK);
  P.line([[544, 404], [472, 458], [414, 590], [394, 744], [424, 884], [506, 962]], [0, 11, 12, 11, 9, 0], rim, { clip: TORSO });
  if (rim2) P.line([[736, 404], [808, 458], [866, 590], [886, 744], [856, 884], [774, 962]], [0, 11, 12, 11, 9, 0], rim2, { clip: TORSO });
  // loose ends of the sash in the wind
  for (const [i, x, dir] of [[0, 800, 1], [1, 760, 1]]) {
    const [b] = band([[x, 830], [x + 70 * dir + sway(t, i, 2), 900 + 30 * i], [x + 190 * dir + sway(t, i + 3, 4), 930 + 60 * i + sway(t, i + 5, 3)]], [56, 40, 4]);
    P.fill(b, { ...cloth(rim, [-0.6, -0.8]), rimW: 7 });
  }
}
function collar(P, { t = 0, rim = RIM }) {
  const q = [[590, 420], [500, 428], [424, 486], [384, 578, 1], [450, 548], [470, 600, 1], [528, 540], [600, 468]];
  P.fill(q, { ...cloth(rim, [-0.9, -0.45]), col: CLOTH.lit });
  P.line([[506, 450], [440, 500], [406, 558]], [4, 4], "#8fbf14", { clip: q });
  talisman(P, 456, 560, { ang: 0.3, len: 112, w: 40, t, seed: 6 });
}
// the pole: black lacquer, lime bands, a thick hook and cord
function pole(P, { grip, top, foot, hang }, { t = 0, rim = RIM, lit = 1 }) {
  const a = Math.atan2(top[1] - grip[1], top[0] - grip[0]), ex = hang[0] - top[0];
  const sh = [top, [mix(top[0], hang[0], 0.45), top[1] - 48], [hang[0] + ex * 0.04, top[1] - 22], [hang[0], top[1] + 18]];
  P.line([foot, grip, top], [30, 28, 26], INK, { wob: 0.4 });
  P.line([foot, grip, top], [18, 17, 16], "#1d2320", { wob: 0.4 });
  P.line([[foot[0] - 5, foot[1]], [grip[0] - 5, grip[1]], [top[0] - 5, top[1]]], [3, 3.4, 3.4], "#8fbf14", { wob: 0.4 });
  P.line(sh, [28, 22, 20, 18], INK);
  P.line(sh, [15, 11, 10, 9], "#1d2320");
  P.line(sh.map(([x, y]) => [x, y - 4]), [4.4, 4, 3.6, 2], rim);
  for (const u of [0.22, 0.78]) { const x = mix(foot[0], top[0], u), y = mix(foot[1], top[1], u), c = Math.cos(a + Math.PI / 2) * 18, s = Math.sin(a + Math.PI / 2) * 18; P.line([[x - c, y - s], [x + c, y + s]], [12, 12], "#8fbf14"); }
  const s = 1.5, y = top[1] + 16 + 96 * s;
  P.line([[hang[0], top[1] + 14], [hang[0], y - 72 * s]], [15, 15], INK);
  P.line([[hang[0], top[1] + 14], [hang[0], y - 72 * s]], [5, 5], "#8fbf14");
  lantern(P, { x: hang[0], y, s, t, seed: 1, lit, swing: 0.05 * Math.sin(t * 2.3) });
  talisman(P, top[0] + 2, top[1] + 30, { ang: -0.4, len: 104, w: 34, t, seed: 21 });
}

// each pose: the squash of the body, the head's offset [dx, dy, roll, yaw], flippers [shoulder, tip, bend], paws, tail, pole
const SH = [[486, 500], [794, 500]];
const POLE = { grip: [330, 660], top: [236, 110], foot: [418, 1090], hang: [116, 100] };
const FEET = [[494, 1060], [792, 1060]];
export const POSES = {
  calm: { sq: 1, head: [0, 0, 0, 0], near: [SH[0], [322, 664], 40], free: [SH[1], [948, 770], -46], feet: FEET, tail: [[806, 930], [1010, 940]], pole: POLE },
  power: { sq: 1, head: [0, 0, -0.03, 0.06], near: [SH[0], [322, 664], 44], free: [SH[1], [1010, 340], 70], feet: [[462, 1060], [826, 1060]], tail: [[806, 930], [1030, 890]], pole: POLE, flame: true },
  shout: { sq: 0.97, head: [0, -6, 0.05, -0.1], near: [SH[0], [306, 560], 56], free: [SH[1], [990, 330], 80], feet: [[440, 1060], [850, 1060]], tail: [[806, 920], [1040, 840]], pole: { grip: [308, 556], top: [190, 30], foot: [470, 1090], hang: [70, 24] }, flame: true },
  // coiled on a lantern, about to go
  crouch: { sq: 0.72, head: [-36, 0, -0.12, -0.25], near: [[486, 640], [270, 770], 30], free: [[794, 640], [1000, 720], -50], feet: [[440, 1060], [846, 1060]], tail: [[820, 950], [1040, 820]], pole: { grip: [272, 766], top: [70, 560], foot: [520, 940], hang: [-10, 556] } },
  // just touched down: one flipper flat on the lantern, the pole swung up
  land: { sq: 0.84, head: [40, 6, 0.2, 0.3], near: [[486, 580], [268, 360], -60], free: [[794, 580], [860, 1010], -60], feet: [[430, 1040], [640, 1066]], tail: [[800, 930], [1010, 700]], pole: { grip: [270, 366], top: [120, 40], foot: [420, 690], hang: [10, 30] } },
  // swinging by one flipper from the lantern overhead
  hang: { sq: 1.04, head: [-20, 30, -0.16, 0.25], near: [[486, 520], [270, 730], 46], free: [[820, 480], [950, -70], 60], feet: [[520, 1040], [760, 950]], tail: [[760, 950], [920, 1110]], pole: { grip: [276, 726], top: [90, 440], foot: [440, 990], hang: [-20, 440] } },
  // balled up in the middle of a somersault, the pole clutched across
  tuck: { sq: 0.8, head: [0, 44, 0.16, 0.2], near: [[486, 560], [530, 810], 70], free: [[794, 560], [760, 800], -70], feet: [[540, 930], [752, 940]], tail: [[760, 890], [920, 790]], pole: { grip: [530, 810], top: [170, 690], foot: [840, 880], hang: [66, 770] } },
  // the shot through the air: one flipper reaching past the head, the pole and legs trailing
  dive: { sq: 1, head: [0, 10, 0.06, 0.2], near: [[486, 520], [330, 850], -40], free: [SH[1], [1070, -90], -46], feet: [[560, 1090], [760, 1030]], tail: [[720, 960], [720, 1190]], pole: { grip: [330, 846], top: [200, 1150], foot: [470, 440], hang: [110, 1140] }, flame: true },
};

const poseOf = (p) => (typeof p === "string" ? POSES[p] : p);
// where a part of the pose is, native px: "feet", "free" (the raised flipper's tip) or "heels"
export function anchorOf(pose, what = "feet") {
  const p = poseOf(pose);
  if (what === "free") return p.free[1];
  if (what === "mid") return [640, 540];
  return [(p.feet[0][0] + p.feet[1][0]) / 2, (p.feet[0][1] + p.feet[1][1]) / 2];
}

/** The whole seal on the native sheet. Options: those of head(), pose (name or object) and lit, flame, scarfGlow, pole (false). */
export function figure(P, o = {}) {
  const expr = o.expr ?? "calm", p = poseOf(o.pose ?? expr), t = o.t ?? 0, rim = o.rim ?? RIM, breathe = Math.sin(t * 2.4);
  const c = { ...o, expr, t, rim: o.rim }, sq = p.sq * (1 + 0.008 * breathe), drop = (1 - p.sq) * 640;
  const [hx, hy, roll, yaw] = p.head;
  const body = (draw) => P.with((x, y) => [640 + (x - 640) / Math.sqrt(sq), 1060 - (1060 - y) * sq], draw);
  P.with((x, y) => [x + hx, y + hy + drop], () => scarfTails(P, c));
  body(() => { tailFin(P, ...p.tail, t, rim); leg(P, [560, 890], p.feet[0].map((v, i) => (i ? 1060 - (1060 - v) / sq : 640 + (v - 640) * Math.sqrt(sq))), -1, rim); leg(P, [722, 890], p.feet[1].map((v, i) => (i ? 1060 - (1060 - v) / sq : 640 + (v - 640) * Math.sqrt(sq))), 1, rim); });
  if (o.pole !== false) pole(P, p.pole, { t, rim, lit: o.lit ?? 1 });
  body(() => { torso(P, { ...c, rim }); collar(P, { t, rim }); talisman(P, 548, 640, { ang: 0.1, len: 138, w: 50, t, seed: 3 }); talisman(P, 470, 838, { ang: 0.16, len: 118, w: 40, t, seed: 11 }); talisman(P, 800, 836, { ang: -0.3, len: 104, w: 36, t, seed: 14 }); });
  flipper(P, p.near[0], p.near[1], { bend: p.near[2], rim, thumb: -1 });
  if (o.pole !== false) grip(P, p.pole.grip, p.pole.top);
  P.with(place(640 + hx, 380 + hy + drop + 3 * breathe, 1.25, 640, 360), () => {
    wrapBack(P, c);
    head(P, { ...c, roll: (o.roll ?? 0) + roll, yaw: (o.yaw ?? 0) + yaw });
    wrap(P, c);
  });
  flipper(P, p.free[0], p.free[1], { bend: p.free[2], rim });
  if (o.held) o.held(P);
  const f = o.flame ?? (p.flame ? 1 : 0);
  if (f > 0) { const [x, y] = p.free[1], dx = x - p.free[0][0], dy = y - p.free[0][1], l = Math.hypot(dx, dy) || 1; glow(P, x, y - 80, 130, 0.08 * f); flame(P, x + (dx / l) * 42, y + (dy / l) * 42 + 6, 0.95 * f, { t }); }
  P.with((x, y) => [x + hx, y + hy + drop], () => fireflies(P, scarfSpines, { t, lit: o.scarfGlow ?? 1 }));
}
const scarfSpines = [[[742, 420], [990, 230], [1240, 170], [1400, -70]], [[730, 456], [1010, 700], [1280, 690], [1520, 700]]];

// the native-to-sheet map of full()
export function placing({ x = 640, y = 700, h = 640, pose = "power", anchor = "feet", rot = 0, flip = false } = {}) {
  const k = h / TALL, [ax, ay] = anchorOf(pose, anchor), c = Math.cos(rot) * k, s = Math.sin(rot) * k;
  return (px, py) => { const X = (flip ? -1 : 1) * (px - ax), Y = py - ay; return [x + X * c - Y * s, y + X * s + Y * c, k]; };
}
/** The whole seal, its anchor (soles by default) on (x, y), h sheet px from hair to soles. rot in radians, flip mirrors. */
export function full(P, o = {}) {
  const at = placing(o), k = (o.h ?? 640) / TALL;
  P.with(at, () => scaled(P, k, () => figure(P, { expr: "power", ...o, pose: o.pose ?? "power" })));
}

// every shape drawn by `draw`, repainted in one colour, its edge thickened by w
function flatten(P, draw, col, w, a = 1) {
  const hadF = Object.hasOwn(P, "fill"), f = P.fill, hadL = Object.hasOwn(P, "line"), l = P.line;
  P.fill = (q, o = {}) => { if (!o.add && !o.clip) f.call(P, q, { z: o.z, cut: o.cut, col, a1: (o.a1 ?? 1) * a, ink: col, inkA: (o.a1 ?? 1) * a, inkW: w, inkV: 0, wob: o.wob }); };
  P.line = (q, wd, _, o = {}) => { if (!o.add && !o.clip) l.call(P, q, (Array.isArray(wd) ? wd : [0, wd, 0]).map((v) => (v ? v + w : 0)), col, { z: o.z, a1: (o.a1 ?? 1) * a, wob: 0 }); };
  try { draw(); } finally { if (hadF) P.fill = f; else delete P.fill; if (hadL) P.line = l; else delete P.line; }
}
/** A flat shape of whatever `draw` paints, with a lit edge w px wide around the whole of it. */
export function silhouette(P, draw, { col = "#030a07", edge = "#e8ff80", w = 12, a = 1 } = {}) {
  if (w > 0) flatten(P, draw, edge, w, a);
  flatten(P, draw, col, 0, a);
}
/** `draw`, standing on a pale rim that separates it from dark ground. */
export function halo(P, draw, { col = "#eaff9a", w = 9 } = {}) {
  flatten(P, draw, "#020703", w * 2.3);
  flatten(P, draw, col, w);
  draw();
}

// ---- from behind -----------------------------------------------------------------------------------------------------------------
const SKULL_BACK = [[640, 56], [760, 76], [838, 150], [862, 246], [856, 300], [902, 314], [942, 346], [940, 386], [900, 414], [826, 432], [736, 448], [640, 454], [540, 446], [460, 410], [420, 320], [426, 200], [478, 108], [556, 62]];
// one head of short hair from behind: a cap that follows the skull down into the scarf, and over it five big locks swept out of the
// crown the same way as the front, their lime ends to the outside
// the nape under the front's own mass of tufts, mirrored, and over both three big locks swept out of the crown
const NAPE = [[470, 420], [432, 320], [446, 200], [506, 110], [620, 64], [740, 80], [826, 146], [868, 250], [846, 312], [792, 376], [736, 440], [640, 458], [552, 448]];
// root, tip, width, bend (positive bulges to the left of the way it runs)
const LOCKS = [
  [[640, 96], [452, 400], 150, -56], [[660, 110], [596, 452], 168, -60], [[680, 106], [772, 396], 142, -50], [[650, 90], [890, 96], 70, -34], [[672, 100], [884, 312], 118, -46],
];
function lock(P, [[x, y], [tx, ty], w, bend], rim) {
  const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l;
  const at = (u, v) => [x + dx * u + nx * v, y + dy * u + ny * v];
  const q = [at(0, w * 0.34), at(0.4, w * 0.5 + bend), at(0.76, w * 0.24 + bend * 0.8), [...at(1, 0), 1], at(0.7, bend * 0.6 - w * 0.24), at(0.36, bend * 0.8 - w * 0.42), at(0, -w * 0.34)];
  P.fill(q, { col: HAIR.base, rim, rimW: 7, rimDir: [-0.85, -0.45], tex: 0.2 });
  P.fill([[...at(1, 0), 1], at(0.72, w * 0.3 + bend * 0.8), [...at(0.8, bend * 0.66), 1], at(0.64, w * 0.04 + bend * 0.6), [...at(0.76, bend * 0.58), 1], at(0.64, bend * 0.6 - w * 0.3)], { clip: q, col: HAIR.tip });
  P.line([at(0.12, bend * 0.5 + w * 0.08), at(0.42, bend + w * 0.16), at(0.68, bend * 0.78 + w * 0.04)], [0, 10, 0], HAIR.sheen, { clip: q });
  P.line([at(0.2, bend * 0.3 - w * 0.1), at(0.5, bend * 0.84 - w * 0.1), at(0.8, bend * 0.5)], [0, 5, 0], INK, { clip: q });
  P.line([q[1], q[2], q[3], q[4], q[5]], [0, 6, 5.5, 4.4, 0], INK);
}
function headBack(P, { t = 0, rim = RIM }) {
  // the muzzle is seen past the right cheek, as a bump of the head's own outline
  P.fill(SKULL_BACK, { ...cream, col: FUR.fur, inkW: 5, shadeW: 40, light: [0.4, -1], rim, rimW: 14, rimDir: [0.9, 0.1] });
  P.fill(ring(850, 378, 28, 16), { clip: SKULL_BACK, col: "#ff8f86", a1: 0.55, soft: 13 });
  for (let i = 0; i < 3; i++) P.line([[920, 354 + i * 14], [964, 348 + i * 22 + sway(t, i)], [1004, 358 + i * 30 + sway(t, i, 2)]], [6, 3.5, 0], "#e8f6c8");
  const move = (x, y) => { const d = Math.max(0, Math.hypot(x - 640, y - 220) - 190) / 200; return [x + sway(t, y * 0.02, d * 2.6), y + sway(t, x * 0.025, d * 2.6)]; };
  const strap = () => {
    const q = [[428, 262], [530, 300], [640, 310], [760, 290], [862, 244]];
    P.line(q, [17, 19, 20, 19, 17], INK);
    P.line(q, [4, 5, 5, 5, 4], LIME);
  };
  P.with(move, () => {
    P.with((x, y) => [1280 - x, y], () => hairBack(P, { t, rim, wind: 1 }));
    P.fill(NAPE, { col: HAIR.base, ink: INK, inkW: 5, rim, rimW: 9, rimDir: [0.85, -0.45], tex: 0.2 });
    for (const q of [LOCKS[4], LOCKS[0], LOCKS[2], LOCKS[1]]) lock(P, q, rim);
    // the mask's lacquer strap, knotted at the back, with the crown's tuft flicking over it
    strap();
    lock(P, LOCKS[3], rim);
  });
  P.fill(ring(640, 310, 19, 16), { col: "#121816", ink: INK, inkW: 5, rim, rimW: 8, rimDir: [-0.6, -0.8] });
}
/** Wick seen from behind, on the same sheet and the same soles. look: the face turns over the right shoulder. */
// the wind from the heron lays the scarf low and away to the left, so that it never runs into the bird's neck
const BACK_TAILS = [
  [[560, 430], [430, 520], [300, 490], [170, 580], [30, 540], [-100, 620], [-230, 570]],
  [[590, 466], [480, 640], [350, 770], [200, 810], [60, 890], [-80, 870], [-200, 940]],
];
export function back(P, o = {}) {
  const t = o.t ?? 0, rim = o.rim ?? RIM;
  scarfTails(P, o.look && o.yaw === undefined ? o : { ...o, tails: BACK_TAILS });
  leg(P, [552, 890], [486, 1060], -1, rim);
  leg(P, [728, 890], [802, 1060], 1, rim);
  if (o.pole !== false) pole(P, POLE, { t, rim });
  flipper(P, SH[0], [322, 664], { bend: 44, rim, thumb: -1 });
  const tip = o.look ? (o.tip ?? [1010, 340]) : [960, 744], point = o.look && tip[1] < 500;
  if (!point) flipper(P, SH[1], tip, { bend: -44, rim });
  torso(P, { t, rim, rim2: rim, back: true });
  talisman(P, 548, 556, { ang: 0.08, len: 210, w: 74, t, seed: 4 });
  talisman(P, 734, 590, { ang: -0.12, len: 166, w: 58, t, seed: 8 });
  tailFin(P, [640, 900], [700, 1090], t, rim);
  const neck = [[470, 392, 1], [560, 430], [640, 446], [730, 428], [812, 380, 1], [826, 444], [760, 496], [640, 520], [530, 494], [462, 446]];
  // over the shoulder: the back of the head stays, the face comes round past it
  if (o.look) {
    // the collar lies under the chin: the head sits down into it
    P.with((x, y) => [x + 14, y + 34], () => { P.fill(neck, { col: SCARF.base, shade: SCARF.shade, shadeW: 30, light: [0.15, -1], ink: SCARF.ink, inkW: 5, tex: 0.2 }); P.line(closed(neck), [4, 4], SCARF.ink); });
    P.with(place(668, 372, 1.14, 640, 300), () => head(P, { ...o, look: o.eyes ?? [5, -2], expr: o.expr ?? "power", yaw: o.yaw ?? 0.7, roll: o.roll ?? 0.24 }));
    if (point) flipper(P, SH[1], tip, { bend: -30, rim });
  }
  else {
    headBack(P, { t, rim });
    P.fill(neck, { col: SCARF.base, shade: SCARF.shade, shadeW: 30, light: [0.15, -1], ink: SCARF.ink, inkW: 5, tex: 0.2 });
    for (const q of [[[500, 424], [640, 484], [790, 420]], [[484, 450], [600, 500], [720, 488]]]) P.line(q, [0, 10, 0], SCARF.deep, { clip: neck });
    P.line([[520, 410], [640, 460], [766, 418]], [0, 8, 0], SCARF.lit, { clip: neck });
    P.line(closed(neck), [4, 4], SCARF.ink);
    glow(P, 640, 450, 190, 0.12, GLOW, { ry: 80 });
    for (let i = 0; i < 6; i++) { const x = 800 + 200 * hash(i + 3) + sway(t, i), y = 300 + 300 * hash(i + 9) + sway(t, i + 4); P.fill(ring(x, y, 5, 5, 7), { col: HOT, a1: 0.5 + 0.5 * Math.sin(t * 7 + i) }); }
  }
}
