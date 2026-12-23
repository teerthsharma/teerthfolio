// Beacon as the retired legend, for pr-openxla-46539 alone: the upper face in hard shadow with two points of light for eyes, a torn
// cape in a slow heavy wind, the figure from behind, and what the world does round him. Heads and bodies are the cast's, recut.
import { mix, rgb } from "../painter.js";
import { hash, smooth } from "../fx.js";
import { SKULL, both, flip, sealHead, turn } from "./seal-head.js";
import { BRASS, GINGER, HIDE, INK, NAVY, YEL, dots, glint, inked, moustache, ring } from "./beacon-head.js";
import { belt, clasp, collar, fist, lamp, limb, mantle, neck, punchArm, torso } from "./beacon-body.js";

const same = (p) => p;

// the light goes down on him: every flat tone darkened and cooled, what glows (over 1) left alone
const cool = (v) => [v[0] * 0.34, v[1] * 0.36, v[2] * 0.66];
// the held breath: one blue-black ramp whatever the thing's own colour, so that yellow does not turn to mud
export const blue = (v) => { const l = 0.3 * v[0] + 0.6 * v[1] + 0.1 * v[2]; return [0.01 + 0.11 * l, 0.015 + 0.14 * l, 0.07 + 0.4 * l]; };
// against the sun: yellow goes to burnt orange, not to olive
export const ember = (v) => [v[0] * 0.78, v[1] * 0.6, v[2] * 0.55];
export function dusk(P, k, to = cool) {
  if (!k) return P;
  const d = (c) => { const v = rgb(c); if (Math.max(...v) > 1.05) return v; const n = to(v); return v.map((x, i) => mix(x, n[i], k)); };
  const Q = Object.create(P);
  Q.fill = (pts, o = {}) => P.fill(pts, { ...o, col: o.col && d(o.col), col2: o.col2 && d(o.col2), shade: o.shade && d(o.shade) });
  Q.line = (pts, w, col, o) => P.line(pts, w, d(col), o);
  Q.with = (f, draw) => P.with(f, draw);
  return Q;
}

// ---- the hat, pulled low (the cast's) -------------------------------------------------------------------------------------------
const BACK = both([[640, 40], [566, 50], [512, 92], [482, 160], [466, 232], [436, 290], [388, 330], [340, 346, 1], [352, 374], [408, 392], [470, 378], [530, 330], [640, 300]]);
const CROWN = both([[640, -60], [574, -52], [524, -22], [500, 28], [500, 96], [640, 106]]);
const FLIP = [[424, 164, 1], [436, 100], [480, 46], [552, 6], [640, -8], [728, 6], [800, 46], [844, 100], [856, 164, 1], [810, 124], [736, 88], [640, 76], [544, 88], [470, 124]];
const DOWN = 18;
const pulled = (x, y) => [x, y + DOWN];
function hat(P, { rim }) {
  P.with(pulled, () => {
    P.fill(BACK, { z: -46, col: YEL.shade, col2: "#b56800", grad: [640, 200, 640, 380], hard: 0.6, jag: 8, ink: INK, inkW: 5.5, inkV: 0.5, tex: 0.22, rim, rimW: 9, rimDir: [0.9, -0.45] });
    for (const m of [same, flip]) {
      P.fill(m([[560, 80], [516, 140], [504, 240], [470, 310], [420, 346], [480, 356], [540, 310], [600, 200]]), { z: -44, clip: BACK, col: "#4a2400" });
      P.line(m([[488, 150], [468, 232], [438, 292], [390, 334], [346, 350]]), [3, 9, 11, 12, 6], YEL.base, { z: -40, clip: BACK });
    }
    P.fill(CROWN, { z: -52, col: YEL.base, ink: INK, inkW: 5.5, shade: YEL.shade, shadeW: 60, rim, rimW: 8 });
    const on = { z: -52, clip: CROWN };
    for (const m of [same, flip]) P.line(m([[606, -55], [572, -16], [560, 40]]), [0, 4.6, 2], YEL.deep, on);
  });
}
function brim(P, { rim }) {
  P.with(pulled, () => {
    P.fill(FLIP, { z: -2, col: YEL.base, ink: INK, inkW: 6, inkV: 0.5, shade: YEL.shade, shadeW: 30, light: [0, -1], tex: 0.2, rim, rimW: 7, rimDir: [0.8, -0.6] });
    P.line([[446, 130], [492, 68], [556, 28], [640, 16], [724, 28], [788, 68], [834, 130]], [1.5, 3, 3.4, 3.4, 3.4, 3, 1.5], YEL.deep, { z: -2 });
    P.line([[478, 122], [544, 84], [640, 72], [736, 84], [802, 122]], [0, 10, 14, 10, 0], "#5c2e00", { z: -2 });
  });
}
function straps(P, { t }) {
  for (const [m, d] of [[same, -1], [flip, 1]]) {
    const sw = 16 * Math.sin(t * 3.2 + d), q = m([[496, 316], [482, 368], [458 + d * sw * 0.6, 404], [446 + d * sw * 1.6, 446]]);
    P.line(q, [14, 12, 11, 9], INK, { z: -10 }); P.line(q, [8, 7, 6, 4], NAVY.lit, { z: -10 });
    const e = q[3];
    P.fill([[e[0] - 9, e[1] - 4], [e[0] + 9, e[1] - 4], [e[0] + 7, e[1] + 26], [e[0] - 7, e[1] + 26]], { z: -10, col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.shade, shadeW: 9 });
  }
}
function muzzle(P) {
  for (const m of [same, flip]) {
    const q = m([[642, 252], [612, 244], [578, 252], [552, 272], [546, 296], [564, 312], [598, 316], [642, 300]]);
    P.fill(q, { z: 26, col: "#ffffff", shade: HIDE.shade, shadeW: 30, light: [0, -1] });
    P.line(m([[578, 252], [552, 272], [546, 296], [564, 312]]), [0, 3.4, 3.4, 0], INK, { z: 27 });
    // the shadow's edge runs on over the top of the muzzle
    P.fill(m([[650, 236], [604, 236], [556, 250], [540, 284], [566, 268], [598, 258], [622, 266], [650, 258]]), { z: 27, clip: q, col: "#4a4478", a1: 0.9 });
    for (const [x, y] of [[566, 280], [582, 272], [600, 270], [572, 296], [590, 290], [610, 288]]) P.fill(m(ring(x, y, 2.6, 2.6, 8)), { z: 30, col: HIDE.deep, wob: 0 });
  }
  P.line([[640, 266], [640, 302]], [4, 3], INK, { z: 30 });
  P.fill([[614, 240], [640, 232], [666, 240], [662, 254], [648, 266], [640, 270], [632, 266], [618, 254]], { z: 40, col: "#14121e", ink: INK, inkW: 3.4 });
  P.line([[620, 242], [628, 237], [638, 237]], [0, 4, 0], "#8d8bb8", { z: 40 });
}

// ---- the face ---------------------------------------------------------------------------------------------------------------------
const SHADOW = "#151038";
const MASK = [[430, 20, 1], [850, 20, 1], [850, 220, 1], [780, 232], [722, 224], [672, 234], [652, 258], [640, 262], [628, 258], [608, 234], [558, 224], [500, 232], [430, 220, 1]];
export const FACES = {
  still: { lids: 0.42, mouth: "smirk" },
  calm: { lids: 0, mouth: "smirk" },
  grit: { lids: 0.62, mouth: "grit" },
  strain: { lids: 0.66, pinch: 0.3, mouth: "strain" }, spent: { lids: 0, mouth: "flat" },
};
// two slits under a heavy lid, and in each one point of light. R: the painter the dusk does not reach
function eyes(R, { lids, pinch = 1, shine = 1, reflect, fine = 1, big = 1 }) {
  for (const [m, side] of [[same, -1], [flip, 1]]) R.with((x, y) => [640 + side * 62 + (x - 640 - side * 62) * big, 206 + (y - 206) * big, big], () => {
    const open = lids * (side > 0 ? pinch : 1), U = mix(216, 190, open), o = { z: 16, wob: 0 };
    const upper = m([[542, 190], [562, U - 3], [582, U - 1], [600, U + 4], [618, 217]]);
    if (open > 0.06) {
      const q = m([[546, 195, 1], [562, U - 1], [582, U], [600, U + 5], [615, 215, 1], [598, 221], [578, 222], [560, 213]]), on = { z: 16, clip: q, wob: 0 };
      const [cx] = m([[583, 0]])[0], cy = 210;
      R.fill(q, { ...o, col: "#2a1204", ink: INK, inkW: 3 * fine });
      R.fill(ring(cx, cy, 15, 15, 20), { ...on, col: reflect ? (side < 0 ? [1.1, 0.08, 0.5] : [0.4, 1.0, 0.06]) : [1.15, 0.62, 0.08] });
      R.fill(ring(cx, cy, 10, 10, 18), { ...on, col: reflect ? (side < 0 ? [2.4, 0.3, 1.3] : [1.2, 2.4, 0.3]) : [2.5, 1.8, 0.45] });
      R.fill(ring(cx + side * 1.5, cy - 1, 4.4 * shine, 4.4 * shine, 12), { ...on, col: [3, 2.9, 2.3] });
      if (reflect && side < 0) glint(R, cx, cy, 12, [3, 1.6, 2.4], 16);
      if (reflect && side > 0) R.line([[cx + 4, cy - 8], [cx - 6, cy - 3], [cx - 6, cy + 4], [cx + 4, cy + 8]], [0, 4, 4, 0], [2.4, 3, 1.8], on);
      R.fill(ring(cx, cy, 34 * shine, 15 * shine, 20), { z: 17, col: [1.5, 1.0, 0.3], a1: 0.2 * shine, add: 1, soft: 18, wob: 0 });
      // the streak the light leaves on the lens
      R.line([[cx - 52 * shine, cy], [cx, cy], [cx + 52 * shine, cy]], [0, 2.4 * shine * fine, 0], [2.4, 1.9, 0.8], { z: 17, add: 0.5, wob: 0 });
    }
    R.line(upper, [1.5, 8, 9.5, 8, 2].map((w) => w * fine), INK, o);
    R.line(m([[556, 218], [578, 225], [600, 221]]), [0, 3.4 * fine, 0], "#05030c", o);
    R.line(m([[548, 182], [574, 178], [602, 190], [620, 208]]), [0, 3 * fine, 4 * fine, 0], "#05030c", o);
  });
}
// heavy and low, the inner ends driven down
function brows(P, fine = 1) {
  for (const m of [same, flip]) {
    const q = m([[524, 176, 1], [548, 164], [580, 170], [610, 188], [630, 204, 1], [604, 198], [576, 184], [550, 178]]);
    P.fill(q, { z: 18, col: "#2e2a66", ink: INK, inkW: 4 * fine, shade: "#0d0a26", shadeW: 10, light: [0, -1] });
    P.line(m([[532, 170], [552, 163], [580, 169], [608, 186]]), [0, 3 * fine, 3 * fine, 0], "#8a86cc", { z: 18 });
  }
}
// an old face: the bags under the eyes and the long creases round the muzzle
function years(P, fine = 1) {
  for (const m of [same, flip]) {
    P.line(m([[556, 232], [576, 238], [600, 233]]), [0, 2.6 * fine, 0], "#05030c", { z: 14 });
    P.line(m([[548, 256], [528, 286], [530, 322]]), [0, 4 * fine, 0], HIDE.deep, { z: 24 });
    P.line(m([[524, 244], [512, 268], [512, 292]]), [0, 3 * fine, 0], HIDE.deep, { z: 14 });
  }
}
const teeth = { z: 25, col: "#f4f1ec", ink: INK, inkW: 5, shade: "#a9a0c4", shadeW: 14, light: [0, -1] };
const MOUTH = {
  // shut, and up on one side only
  smirk(P, fine) {
    P.line([[604, 340], [628, 345], [654, 343], [678, 334], [696, 320]], [0, 5, 8, 7, 0].map((w) => w * fine), INK, { z: 23 });
    P.line([[692, 314], [699, 319], [701, 329]], [0, 5 * fine, 0], INK, { z: 23 });
    P.line([[608, 356], [640, 361], [670, 353]], [0, 5 * fine, 0], HIDE.deep, { z: 23 });
  },
  // spent: a hard straight line, its ends hanging
  flat(P, fine) {
    P.line([[580, 350], [608, 337], [642, 335], [676, 337], [704, 350]], [0, 6, 8, 6, 0].map((w) => w * fine), INK, { z: 23 });
    P.line([[610, 360], [640, 357], [670, 360]], [0, 5 * fine, 0], HIDE.deep, { z: 23 });
  },
  // clenched and level, a narrow bar of teeth, one corner drawn up: he is not struggling
  grit(P) {
    const q = [[590, 343, 1], [614, 332], [648, 330], [684, 330], [704, 334, 1], [686, 345], [648, 347], [614, 348]];
    P.fill(q, { ...teeth, inkW: 6.5 });
    P.line([[592, 343], [628, 339], [668, 338], [702, 335]], [3, 4, 4, 3], INK, { z: 26, clip: q });
    for (let x = 610; x <= 686; x += 19) P.line([[x, 316], [x, 362]], [2.4, 2.4], INK, { z: 26, clip: q });
    P.line([[592, 341], [580, 350]], [6, 0], INK, { z: 26 });
    P.line([[612, 368], [642, 362], [674, 366]], [0, 5, 0], HIDE.deep, { z: 26 });
  },
  strain(P) {
    const q = [[544, 358, 1], [584, 324], [640, 310], [696, 324], [736, 358, 1], [724, 384, 1], [688, 366], [640, 358], [592, 366], [556, 384, 1]];
    P.fill(q, { ...teeth, inkW: 7 });
    P.line([[548, 370], [578, 344], [600, 348], [620, 332], [640, 340], [660, 332], [680, 348], [704, 344], [732, 370]], [3, 6, 6, 6, 6, 6, 6, 6, 3], INK, { z: 26, clip: q });
    for (let x = 570; x <= 712; x += 24) P.line([[x, 296], [x + (x - 640) * 0.1, 396]], [3, 3], INK, { z: 26, clip: q });
    for (const m of [same, flip]) P.line(m([[552, 340], [530, 362], [528, 394]]), [0, 9, 0], INK, { z: 26 });
  },
};
// options: t, yaw, pitch, roll, dx, dy, expr, lids, shine, rim, blow, reflect, close (a lens-filling shot: thinner lines), big (the
// eyes drawn larger for a figure seen from far). F paints the face, P the hat
export function head(P, R, o = {}, F = P) {
  const e = FACES[o.expr ?? "still"], { t = 0, rim } = o, fine = o.close ? 0.55 : 1;
  P.with(turn(o), () => {
    hat(P, o);
    straps(P, { t });
    sealHead(F, { t, open: 0, grin: 0, glow: 0.4, four: false, brow: -8, rim, pal: { fur: HIDE.base, dark: "#d4d1e6", light: "#fbfaff", pale: "#ffffff", eye: "#1a1026", eyeDark: "#0a0610", eyeHot: [0.8, 0.5, 0.2], nose: "#23202e" } });
    F.fill(both([[640, 356], [580, 350], [522, 326], [518, 370], [566, 398], [640, 410]]), { z: 6, col: HIDE.base, tex: 0.3, wob: 0 });
    // the side away from the lamp, one hard shade
    F.fill([[500, 190], [552, 176], [530, 260], [556, 320], [600, 356], [628, 376], [640, 430], [520, 420], [496, 300]], { z: 6, col: "#8c89c0", clip: ring(640, 270, 139, 172, 32), wob: 0 });
    F.fill(both([[640, 372], [592, 368], [540, 346], [526, 374], [578, 402], [640, 412]]), { z: 6, col: "#8c89c0", wob: 0 });
    F.line(both([[640, 414], [570, 402], [520, 368]]).sort((p, q) => p[0] - q[0]), [0, 5, 7, 5, 0], INK, { z: 6 });
    F.fill(MASK.map(([x, y, c]) => [x, y > 100 ? y + 24 : y, c]), { z: 11, clip: SKULL, col: "#6c68a8", a1: 0.85, wob: 0.5 });
    F.fill(MASK, { z: 12, clip: SKULL, col: SHADOW, a1: 0.93, wob: 0.5 });
    for (let i = 0; i < 40; i++) { const x = 524 + 232 * hash(i + 3), y = 150 + 80 * hash(i + 21); F.line([[x, y], [x + (x - 640) * 0.06, y + 13]], [0, 2 * fine, 0], "#373070", { z: 13, clip: SKULL }); }
    // the one hard rim down the lit side
    F.line([[760, 164], [776, 236], [772, 300], [752, 350]], [0, 13, 12, 0], rim ?? "#ffffff", { z: 6 });
    brows(F, fine);
    const big = o.big ?? 1;
    eyes(R, { lids: o.lids ?? e.lids, pinch: e.pinch, shine: o.shine ?? 1, reflect: o.reflect, fine, big });
    years(F, fine);
    brim(P, o);
    MOUTH[e.mouth](F, fine);
    muzzle(F);
    moustache(F, { t: t * 0.6, shout: 0, blow: o.blow });
  });
}

// ---- the cape, torn ----------------------------------------------------------------------------------------------------------------
// two slow swells out of step: a heavy cloth in a heavy wind
const swell = (t, wind) => (i, a) => a * wind * (Math.sin(t * 3.1 + i * 1.9) + 0.4 * Math.sin(t * 5.3 + i * 3.1));
function capeShape({ t = 0, wind = 1, flare = 1 } = {}) {
  const w = swell(t, wind), F = (x) => 640 + (x - 640) * (x > 640 ? 0.6 + 0.4 * flare : 0.75 + 0.25 * flare);
  return [[640, 370], [440, 396], [296, 452], [200 + w(0, 8), 540], [F(70) + w(1, 20), 760], [F(-110) + w(2, 44), 850 + w(24, 40), 1], [F(60), 884], [F(-60) + w(5, 36), 1010 + w(6, 34), 1], [F(130), 955], [F(10) + w(3, 40), 1225 + w(4, 20), 1],
    [F(140), 1110], [F(160) + w(7, 30), 1300 + w(8, 30), 1], [F(240) + w(6, 26), 1118], [F(300), 1190], [F(385) + w(8, 26), 1300 + w(7, 30), 1], [F(440), 1140], [F(522) + w(9, 24), 1262 + w(10, 24), 1], [640, 1140 + w(9, 24)], [F(765) + w(12, 24), 1270 + w(12, 30), 1], [F(815), 1135],
    [F(905) + w(10, 26), 1310 + w(12, 34), 1], [F(965), 1150], [F(1070) + w(11, 30), 1140], [F(1215), 1270 + w(13, 34), 1], [F(1195), 1090], [F(1450) + w(14, 56), 1200 + w(15, 66), 1], [F(1255), 1035], [F(1400) + w(16, 40), 1010, 1], [F(1285), 955], [F(1540) + w(17, 50), 880 + w(13, 44), 1],
    [F(1330), 820], [F(1660) + w(18, 64), 660 + w(19, 80), 1], [F(1430), 650], [F(1540) + w(21, 50), 545, 1], [F(1300) + w(20, 44), 590], [F(1200) + w(22, 30), 470], [F(1440) + w(25, 56), 270 + w(26, 64), 1], [F(1140) + w(23, 18), 350], [970, 398], [840, 390]];
}
function cape(P, o) {
  if (o.lee) return P.with((x, y) => [1280 - x, y], () => cape(P, { ...o, lee: false }));
  const { t = 0, wind = 1, rim, flare = 1 } = o, q = capeShape(o), w = swell(t, wind), F = (x) => 640 + (x - 640) * (x > 640 ? 0.6 + 0.4 * flare : 0.75 + 0.25 * flare);
  if (o.halo) P.fill(q, { col: o.halo, ink: o.halo, inkW: 24, wob: 0 });
  P.fill(q, { col: NAVY.base, col2: NAVY.dark, grad: [500, 420, 760, 1200], hard: 0.55, jag: 30, ink: INK, inkW: 8, inkV: 0.5, tex: 0.3, rim, rimW: 17, rimDir: [0.85, -0.5] });
  const on = { clip: q };
  [[[330, 470], [190, 800], [40, 1180]], [[380, 480], [330, 900], [380, 1380]], [[470, 500], [460, 900], [520, 1290]], [[900, 500], [940, 940], [890, 1370]], [[960, 480], [1100, 880], [1380, 1240]], [[990, 450], [1220, 640], [1570, 670]], [[980, 430], [1170, 380], [1390, 290]]].forEach(([a, b, c], i) => {
    const A = [F(a[0]), a[1]], B = [F(b[0]) + w(i, 14), b[1]], C = [F(c[0]) + w(i + 2, 28), c[1] + w(i + 1, 14)];
    P.fill([A, [B[0] - 56, B[1]], [C[0] - 96, C[1], 1], [C[0] + 36, C[1] - 10, 1], [B[0] + 26, B[1] - 16]], { ...on, col: NAVY.deep, wob: 2 });
    P.line([[A[0] + 26, A[1]], [B[0] + 60, B[1] - 20], [C[0] + 60, C[1] - 34]], [0, 24, 0], NAVY.lit, on);
  });
  // rips
  for (const [x, y, dx, dy, s] of [[F(240), 990, -70, 150, 26], [F(1160), 940, 120, 120, 30], [F(1300), 700, 150, 10, 22], [F(880), 1130, 30, 140, 18]]) P.fill([[x, y, 1], [x + dx * 0.4 + s, y + dy * 0.35, 1], [x + dx, y + dy, 1], [x + dx * 0.5 - s * 0.3, y + dy * 0.6, 1]], { col: "#04051a", ink: INK, inkW: 4 });
  dots(P, q, { from: [640, 560], to: [640, 1150], pitch: 24, r: 8, col: NAVY.deep });
}
// shreds of it torn away and carried off
export function shreds(P, t, x, y, { n = 9, len = 420, h = 260, s = 1, dir = 1, seed = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const H = (j) => hash(i * 17 + seed + j), u = (t * (0.35 + 0.35 * H(1)) + H(2)) % 1, X = x + dir * u * len, Y = y + (H(3) - 0.5) * h - 60 * u + 22 * Math.sin(u * 9 + i), r = (10 + 18 * H(4)) * s * (1 - u * 0.6), a = H(5) * 6 + t * (3 + 4 * H(6));
    const c = Math.cos(a), sn = Math.sin(a);
    P.fill([[-1.4, -0.2], [0.1, -0.5], [1.5, 0], [0.2, 0.15], [-0.5, 0.6]].map(([p, q]) => [X + r * (p * c - q * sn), Y + r * (p * sn + q * c), 1]), { col: NAVY.dark, ink: INK, inkW: 3 });
  }
}

// ---- body (the cast's, standing still or wound up) -------------------------------------------------------------------------------
const HIPS = both([[640, 890], [392, 890], [344, 1000], [340, 1130], [366, 1260], [400, 1350, 1], [560, 1356, 1], [592, 1272], [640, 1250]]);
const TAIL = [[800, 1150], [960, 1270], [1060, 1330], [1110, 1250], [1200, 1230, 1], [1160, 1350], [1240, 1450, 1], [1110, 1470], [990, 1440], [850, 1390], [760, 1300]];
const BOOT = [[260, 1308, 1], [500, 1316, 1], [488, 1440], [500, 1492], [478, 1532], [350, 1542], [222, 1538], [192, 1506], [222, 1476], [278, 1446]].map(([x, y, c]) => [x + 88, y, c]);
function legs(P, { rim }) {
  P.fill(TAIL, { col: HIDE.base, ink: INK, inkW: 6.5, shade: HIDE.shade, shadeW: 46, tex: 0.3, rim, rimW: 11 });
  P.fill(HIPS, { col: YEL.base, ink: INK, inkW: 6.5, tex: 0.2, rim, rimW: 12 });
  const on = { clip: HIPS };
  P.fill([[640, 890], [392, 890], [344, 1000], [400, 1040], [640, 1000]], { ...on, col: YEL.deep });
  P.fill([[640, 930], [720, 960], [760, 1150], [800, 1370], [640, 1370]], { ...on, col: YEL.deep });
  P.fill([[520, 940], [500, 1100], [466, 1250], [470, 1370], [640, 1370], [640, 940]], { ...on, col: YEL.shade });
  for (const m of [same, flip]) {
    const q = m(BOOT);
    P.fill(q, { col: NAVY.dark, ink: INK, inkW: 6.5, shade: NAVY.deep, shadeW: 40, rim, rimW: 10, rimDir: m === same ? [-0.7, -0.7] : [0.8, -0.6] });
    P.fill(m([[338, 1308], [598, 1316], [592, 1366], [350, 1358]]), { clip: q, col: YEL.shade, ink: INK, inkW: 4.5 });
    P.line(m([[280, 1510], [438, 1522], [584, 1502]]), [8, 8], INK, { clip: q });
  }
}
const L = [352, 500], Rr = [928, 500];
function windPose(c, jit = [0, 0], pull = 0) {
  const l = (a, b) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], c)) : mix(a, b, c));
  const j = (p) => [p[0] + jit[0] - 50 * pull, p[1] + jit[1] - 26 * pull], arc = Math.sin(Math.PI * Math.min(1, Math.max(0, c)));
  return [
    { j: [l(L, [396, 540]), [l(190, 190) - 25 * pull, l(744, 590)], j([l(176, 265) - 90 * arc, l(990, 420) + 40 * arc])], w: [l([250, 204, 152], [230, 196, 150]), l([164, 178, 118], [150, 166, 112])], hand: { x: l(172, 290) + jit[0] - 70 * pull - 110 * arc, y: l(1078, 340) + jit[1] - 40 * pull + 50 * arc, s: l(0.9, 0.86), view: "front", ang: l(2.9, 0.1) - 0.25 * pull }, z: ["over", "top"] },
    { j: [l(Rr, [936, 540]), l([1090, 744], [1150, 742]), l([1104, 990], [1000, 800])], w: [l([250, 204, 152], [260, 214, 176]), l([164, 178, 118], [180, 190, 128])], hand: { x: l(1108, 908), y: l(1078, 806), s: l(1.02, 1.04), view: "front", ang: l(-2.9, -1.45) }, z: ["over", "top"] }];
}
// arms straight down and clear of the body, fists shut
const STAND = [
  { j: [L, [190, 744], [176, 990]], w: [[250, 204, 152], [164, 178, 118]], hand: { x: 172, y: 1078, s: 1.02, view: "side", mir: true, ang: Math.PI + 0.06 }, z: ["under", "under"] },
  { j: [Rr, [1090, 744], [1104, 990]], w: [[250, 204, 152], [164, 178, 118]], hand: { x: 1108, y: 1078, s: 1.02, view: "side", ang: Math.PI - 0.06 }, z: ["under", "under"] }];
const poseOf = (o) => (o.pose === "wind" ? windPose(o.coil ?? 1, o.jit, o.pull) : STAND);
const twisted = (c) => (x, y) => {
  const u = (x - 640) / 320, h = Math.min(1, Math.max(0, (900 - y) / 420)) * c;
  return [640 + (x - 640) * (1 + h * (x < 640 ? -0.24 : 0.09)) + 92 * h, y + 70 * u * h];
};
// over the cast's mitt: the half away from the light goes down in two hard tones, the sleeve's navy cuff swallows its root, the
// fingers are creased and the knuckles burn. Same placing as fist()
const CUFF = [[-84, 88], [-40, 100], [0, 106], [42, 98], [86, 82], [74, 122], [58, 162], [0, 172], [-58, 162], [-74, 124]];
export function grip(P, { x, y, s = 1, ang = 0, view = "front", mir = false }, edge = [1.7, 1.35, 0.5]) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, Q = inked(P, s);
  Q.with((u, v) => { const m = mir ? -u : u; return [x + m * c - v * n, y + m * n + v * c, s ** 0.75]; }, () => {
    const cuff = () => { Q.fill(CUFF, { col: NAVY.base, ink: INK, inkW: 6, shade: NAVY.dark, shadeW: 30 }); Q.line([[-70, 112], [0, 128], [72, 108]], [6, 9, 6], BRASS.base); };
    const front = view === "front";
    for (const [q, col] of [[[[-140, -30], [-60, -16], [-20, 24], [50, 40], [140, 20], [140, 150], [-140, 150]], "#8c89c0"], [[[-140, 30], [-70, 40], [-20, 76], [60, 84], [140, 60], [140, 150], [-140, 150]], "#4a4680"]]) Q.fill(q, { col, clip: front ? MITT_FRONT : MITT_SIDE, wob: 0 });
    for (const q of front ? [[[-40, -74], [-44, -30], [-52, 4]], [[28, -80], [26, -34], [18, 2]], [[92, -68], [82, -30], [68, -6]]] : [[[-92, 24], [-50, 30], [-20, 38]], [[-94, -36], [-52, -30], [-16, -18]], [[-80, -78], [-48, -58], [-24, -40]]]) Q.line(q, [9, 7, 0], INK);
    Q.line(front ? [[-106, -30], [-96, -70], [-60, -92], [-38, -76], [-12, -106], [28, -80], [62, -100], [92, -70], [116, -30]] : [[-60, -86], [-8, -106], [48, -96], [84, -60], [94, 8], [84, 74]], [0, 9, 11, 7, 12, 7, 11, 9, 0], edge);
    cuff();
  });
}
const MITT_FRONT = [[-108, -20], [-102, -66], [-76, -90], [-52, -88], [-40, -74, 1], [-28, -98], [0, -108], [22, -96], [28, -80, 1], [42, -100], [70, -98], [90, -82], [92, -68, 1], [112, -50], [120, 0], [112, 56], [84, 96], [40, 112], [-36, 112], [-86, 86], [-112, 34]];
const MITT_SIDE = [[-60, -86], [-8, -106], [48, -96], [84, -60], [94, 8], [84, 74], [54, 108], [-38, 112], [-70, 82], [-86, 52], [-104, 40], [-92, 24, 1], [-114, 2], [-112, -24], [-94, -36, 1], [-112, -50], [-102, -78], [-80, -78, 1]];
function arm(P, a, layer, o) {
  if (a.z[0] === layer) limb(P, a.j[0], a.j[1], a.w[0], o);
  if (a.z[1] === layer) {
    limb(P, a.j[1], a.j[2], a.w[1], o, true);
    fist(P, { ...a.hand, rim: o.rim });
    grip(P, a.hand);
  }
}
const broad = (q) => q.map(([x, y, c]) => [640 + (x - 640) * 1.12, y, c]);
const SINK = 24, low = (x, y) => [640 + (x - 640) * 1.14, y + 48];
function whole(P, R, o) {
  const F = o.faceDim === undefined ? P : dusk(R, o.faceDim, blue), hk = o.headK ?? 1;
  const pose = poseOf(o), tw = twisted(o.pose === "wind" ? o.coil ?? 1 : 0), breathe = 3 * Math.sin((o.t ?? 0) * 1.6);
  P.with(tw, () => { cape(P, o); if (o.legs) legs(P, o); });
  for (const a of pose) arm(P, a, "under", o);
  P.with(tw, () => {
    torso(P, o);
    belt(P, o);
    lamp(R, { glow: o.glow ?? 1.2, t: o.t });
    [same, flip].forEach((m, i) => pose[i].z[0] !== "over" && mantle(P, o, m));
  });
  for (const a of pose) arm(P, a, "over", o);
  P.with(tw, () => [same, flip].forEach((m, i) => pose[i].z[0] === "over" && P.fill(broad(m([[486, 392], [420, 396], [350, 420], [318, 470], [366, 458], [420, 462], [480, 470], [544, 456], [528, 420]])), { col: NAVY.base, ink: INK, inkW: 6, shade: NAVY.dark, shadeW: 24, rim: o.rim, rimW: 11, rimDir: [i ? 0.6 : -0.6, -0.8] })));
  P.with(tw, () => neck(P, o));
  P.with(tw, () => P.with(low, () => collar(P, o)));
  const chain = () => P.with(tw, () => P.with((x, y) => [x, y + 26], () => clasp(P))), tucked = o.pose === "wind";
  if (tucked) chain();
  P.with((x, y) => [640 + (x - 640) * hk, 420 + (y - 420) * hk, hk], () => head(P, R, { ...o, dy: (o.dy ?? 0) + breathe + SINK }, F));
  if (!tucked) chain();
  for (const a of pose) arm(P, a, "top", o);
}
// options as the cast's bust and figure, and: dim 0..1 (how far the light is down on him), tone (which light: blue, ember), faceDim
// (the face's own), headK, lids, shine, reflect, close
export function bust(P, o = {}) { whole(dusk(P, o.dim ?? 0, o.tone), P, o); }
// seen from below: broad at the shoulder, narrow at the waist, long in the leg
const step = (a, b, v) => { const u = Math.min(1, Math.max(0, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const tall = (x, y) => [640 + (x - 640) * (1 + 0.15 * step(390, 540, y) - 0.33 * step(600, 920, y)), y < 900 ? y : 900 + (y - 900) * 1.12, 1];
const SOLES = 900 + 636 * 1.12;
export function figure(P, o = {}) {
  const { x = 640, y = 700, h = 640 } = o, k = h / (SOLES + 60), Q = inked(dusk(P, o.dim ?? 0, o.tone), k), R = inked(P, k);
  Q.with((px, py) => [x + (px - 640) * k, y + (py - SOLES) * k, k ** 0.75], () => Q.with(tall, () => whole(Q, R, { legs: true, headK: 0.88, ...o })));
}

// ---- in the blow (the cast's lunge, with this face) ------------------------------------------------------------------------------
const HEAD_K = 1.22, SHOULDER = [930, 540], FIST = [1580, 400], FIST_S = 1.45;
const turned = (x, y) => [640 + (x - 640) * (x < 640 ? 0.9 : 1.04) * (1.08 - 0.3 * step(600, 920, y)) + 56 * Math.min(1, Math.max(0, (900 - y) / 420)), y, 1];
function frame({ x, y, h, lean = 0 }) {
  const k = h / 1776, c = Math.cos(lean), s = Math.sin(lean);
  return {
    k,
    to: (px, py) => [x + ((px - 640) * c - (py - 1536) * s) * k, y + ((px - 640) * s + (py - 1536) * c) * k, k ** 0.75],
    from: ([sx, sy]) => { const u = (sx - x) / k, v = (sy - y) / k; return [640 + u * c + v * s, 1536 - u * s + v * c]; },
  };
}
function capeOf(t) {
  const f = Math.floor(t * 6 + 1e-6) % 2, w = (i, a) => a * Math.sin(t * 9 + i * 1.9);
  return f
    ? [[820, 420], [420, 370], [100, 330], [-160, 300], [-560, 170, 1], [-230, 420], [-350, 450, 1], [-150, 470], [-600 + w(1, 40), 650, 1], [-240, 660], [-120, 720], [-430 + w(2, 40), 1090, 1], [-60, 940], [90, 1010], [60, 1240, 1], [190, 1150], [190, 1380, 1], [460, 1060], [700, 940]]
    : [[820, 420], [430, 390], [60, 460], [-220, 470], [-620, 420, 1], [-260, 590], [-420, 690, 1], [-190, 660], [-540 + w(1, 40), 990, 1], [-200, 880], [-60, 920], [-240 + w(2, 40), 1350, 1], [60, 1120], [180, 1150], [210, 1300, 1], [300, 1210], [400, 1460, 1], [500, 1090], [700, 940]];
}
const tube = (pts, widths) => {
  const side = (s) => pts.map(([x, y], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], D = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / D) * (widths[i] / 2) * s, y + ((b[0] - a[0]) / D) * (widths[i] / 2) * s];
  });
  return [...side(1), ...side(-1).reverse()];
};
const REAR = tube([[520, 1040], [230, 1220], [20, 1420]], [270, 230, 170]), FORE = tube([[780, 1040], [1090, 1160], [1120, 1420]], [280, 240, 180]);
const FLUKE = [[360, 1180], [160, 1300], [-20, 1330], [-110, 1240], [-190, 1220, 1], [-140, 1370], [-220, 1480, 1], [-70, 1490], [120, 1460], [360, 1380]];
const boot = (x) => [[x - 130, 1370, 1], [x + 110, 1370, 1], [x + 120, 1450], [x + 250, 1470], [x + 250, 1536, 1], [x - 160, 1536, 1], [x - 140, 1440]];
const SEAT = ring(650, 980, 270, 190, 24);
const BACK_UPPER = tube([[350, 540], [40, 690]], [260, 190]), BACK_FORE = tube([[40, 690], [260, 850]], [200, 160]);
const HIP = { x: 350, y: 876, s: 1.1, ang: Math.PI / 2 };
function arms({ fist: at, shoulder = SHOULDER, s = FIST_S, elbow }) {
  if (elbow) return { x: at[0], y: at[1], s, a: Math.atan2(at[1] - elbow[1], at[0] - elbow[0]), shoulder, elbow };
  const [x, y] = at ?? FIST, a = Math.atan2(y - shoulder[1], x - shoulder[0]), D = Math.hypot(x - shoulder[0], y - shoulder[1]);
  return { x, y, s, a, shoulder, elbow: [shoulder[0] + Math.cos(a) * D * 0.45 - Math.sin(a) * 50, shoulder[1] + Math.sin(a) * D * 0.45 + Math.cos(a) * 50] };
}
export function lunge(P, o = {}) {
  const { t = 0, rim = "#fff3b0", glow = 1.4, stretch = 1, expr = "grit", blow = 0, roll = 0.04, dim = 0.2 } = o, F = frame(o), Q = inked(dusk(P, dim), F.k), R = inked(P, F.k);
  const opt = { ...o, fist: o.fistAt ? F.from(o.fistAt) : o.fist, elbow: o.elbowAt && F.from(o.elbowAt) };
  Q.with(F.to, () => {
    const A = arms(opt), ink = { ink: INK, inkW: 9, rim, rimW: 18 };
    const c = capeOf(t);
    Q.fill(c, { col: NAVY.base, col2: NAVY.dark, grad: [640, 400, 300, 1300], hard: 0.55, jag: 30, tex: 0.3, ...ink });
    for (const [a, b] of [[[500, 460], c[4]], [[470, 540], c[8]], [[470, 640], c[11]]]) Q.line([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 60], [b[0] + 70, b[1]]], [0, 46, 0], NAVY.deep, { clip: c });
    Q.fill(FLUKE, { col: HIDE.base, shade: HIDE.shade, shadeW: 60, ...ink });
    for (const [q, b, side] of [[REAR, boot(0), -1], [FORE, boot(1120), 1]]) {
      Q.fill(q, { col: YEL.base, shade: YEL.shade, shadeW: 110, ...ink });
      Q.line([[640 + side * 200, 1020], [640 + side * 330, 1110], [640 + side * 450, 1150]], [0, 16, 0], INK, { clip: q });
      Q.fill(b, { col: NAVY.dark, shade: NAVY.deep, shadeW: 40, ...ink });
      Q.fill([[b[0][0], 1370, 1], [b[1][0], 1370, 1], [b[1][0] + 6, 1412, 1], [b[0][0] - 6, 1412, 1]], { col: YEL.shade, ink: INK, inkW: 6 });
    }
    Q.fill(SEAT, { col: YEL.base, shade: YEL.shade, shadeW: 150, ...ink });
    Q.line([[640, 1110], [650, 1230], [644, 1330]], [3, 14, 0], YEL.deep, { clip: SEAT });
    for (const q of [BACK_UPPER, BACK_FORE]) Q.fill(q, { col: YEL.shade, shade: YEL.deep, shadeW: 60, ...ink });
    Q.with(turned, () => { torso(Q, { rim }); belt(Q, { rim }); });
    fist(Q, { ...HIP, rim });
    Q.with(turned, () => { lamp(R, { glow, t }); for (const m of [same, flip]) mantle(Q, { rim }, m); neck(Q, { rim }); collar(Q, { rim }); });
    const bob = 6 * Math.sin(t * 7);
    const hk = o.headK ?? HEAD_K, face = o.faceDim === undefined ? Q : dusk(R, o.faceDim, blue);
    Q.with((x, y) => [640 + (x - 640) * hk + 56 - 50 * blow, 390 + (y - 390) * hk + bob + 40, hk ** 0.75], () => head(Q, R, { t, expr, yaw: 0.36, pitch: 0.1, roll: roll - 0.14 * blow, rim, blow, big: o.big ?? 1.12, shine: o.shine ?? 1.15 }, face));
    Q.with(turned, () => clasp(Q));
    const [sx, sy] = A.shoulder;
    if (stretch <= 1) limb(Q, A.shoulder, A.elbow, [280, 240, 196], { rim });
    punchArm(Q, { sx: A.elbow[0], sy: A.elbow[1], x: A.x, y: A.y, s: A.s, stretch, t, rim, lines: stretch > 1 });
    grip(Q, { x: A.x, y: A.y, s: A.s, ang: Math.atan2(A.y - A.elbow[1], A.x - A.elbow[0]) + Math.PI / 2 });
    const on = (d, v) => [sx + Math.cos(A.a) * d - Math.sin(A.a) * v, sy + Math.sin(A.a) * d + Math.cos(A.a) * v];
    const cap = [on(-200, -70), on(-60, -148), on(20, -150), [...on(130, -196), 1], on(40, -118), [...on(30, -96), 1], on(-30, -100), [...on(-70, -40), 1], on(-120, -74), [...on(-160, -30), 1], on(-180, -60)];
    Q.fill(cap, { col: NAVY.base, shade: NAVY.dark, shadeW: 30, ...ink });
    Q.line([on(-190, -74), on(-50, -128), on(150, -108)], [0, 12, 0], NAVY.lit, { clip: cap });
    dots(Q, cap, { from: on(0, -130), to: on(0, -20), pitch: 18, r: 7, col: NAVY.deep });
  });
}

// ---- from behind ----------------------------------------------------------------------------------------------------------------
// neck at (640, 420), soles at 1500. raise 0..1 lifts the right fist; look > 0.5 brings his face round over the left shoulder
const CROWN_B = both([[640, 116], [556, 130], [506, 196], [502, 292], [640, 316]]);
const BRIM_B = both([[640, 232], [530, 246], [480, 310], [410, 390], [290, 458, 1], [370, 490], [500, 486], [640, 516]]);
function hatBack(P, rim) {
  const lit = { rim, rimW: 16, rimDir: [0.9, -0.45] };
  P.fill(BRIM_B, { col: "#b88400", ink: INK, inkW: 8, shade: "#5a3600", shadeW: 56, ...lit });
  P.fill(CROWN_B, { col: "#c99200", ink: INK, inkW: 8, shade: "#6a4400", shadeW: 66, ...lit });
  P.line([[640, 122], [632, 210], [640, 300]], [3, 6, 3], "#3c2400");
  P.line([[506, 288], [640, 314], [774, 288]], [9, 9, 9], INK);
  for (const d of [0, 26]) P.line(both([[640, 470 - d], [500, 446 - d], [390 + d, 460 - d * 0.9]]).sort((p, q) => p[0] - q[0]), [1, 5, 1], "#3c2400", { clip: BRIM_B });
  P.line([[312, 462], [480, 478], [640, 500], [800, 478], [968, 462]], [2, 9, 10, 9, 2], "#d8a018", { clip: BRIM_B });
}
// the cape from behind: hung off the left shoulder and streaming away, so that the coat stands clear on the sun's side
function capeBack(P, { t, wind, rim, sag }) {
  const w = swell(t, wind), f = (i, x, y, c) => [x + w(i, 34), y + w(i + 3, 40), c];
  const c = [[770, 462], [640, 430 + 130 * sag], [500, 420 + 190 * sag], [390, 462 + 150 * sag], f(1, 230, 470 + 100 * sag), f(2, -40, 420 + 60 * sag), f(3, -460, 290, 1), f(4, -200, 480), f(5, -580, 520, 1), f(6, -210, 610), f(7, -500, 750, 1), f(8, -120, 710), f(9, -340, 940, 1), f(10, 30, 830), f(11, -100, 1110, 1), f(12, 190, 910), f(13, 180, 1220, 1), f(14, 330, 980), f(15, 440, 1210, 1), [450, 940], [540, 760], [660, 620]];
  P.fill(c, { col: "#22347c", col2: "#10184a", grad: [640, 430, 260, 1100], hard: 0.5, jag: 30, ink: INK, inkW: 10, tex: 0.35, rim, rimW: 24, rimDir: [0.35, -0.94] });
  const on = { clip: c };
  // broad folds, each a lit ridge beside a deep trough, all running out of the shoulder
  [[[470, 500], [180, 510], [-460, 300]], [[520, 540], [160, 620], [-490, 720]], [[580, 580], [260, 760], [-90, 1090]], [[640, 600], [430, 800], [200, 1200]], [[680, 600], [540, 780], [440, 1200]]].forEach(([a, b, e], i) => {
    P.fill([a, [b[0] + w(i, 26), b[1] - 38], [e[0], e[1] - 34, 1], [e[0] + 54, e[1] + 30, 1], [b[0] + 36, b[1] + 34]], { ...on, col: "#080c2a" });
    P.line([[a[0] - 10, a[1] - 24], [b[0] + w(i, 26) - 10, b[1] - 66], [e[0] + 20, e[1] - 56]], [0, 34, 0], "#31469c", on);
  });
}
export function behind(P, o = {}) {
  const { t = 0, raise = 0, look = 0, dim = 0.4, tone, rim = "#ffd45a", wind = 1, shine = 1, legs: withLegs = true, k = 1, hatK = 0.8 } = o, Q = inked(dusk(P, dim, tone), k), R = inked(P, k);
  const lit = { rim, rimW: 30, rimDir: [0.9, -0.42] };
  if (withLegs) {
    for (const m of [same, flip]) {
      const leg = m([[440, 1140], [590, 1150], [570, 1390], [440, 1390]]);
      Q.fill(leg, { col: "#d8a400", ink: INK, inkW: 8, shade: "#6a4400", shadeW: 60, ...lit });
      const b = m([[430, 1360, 1], [580, 1360, 1], [596, 1470], [590, 1510, 1], [400, 1510, 1], [396, 1470], [430, 1440]]);
      Q.fill(b, { col: NAVY.dark, ink: INK, inkW: 8, shade: NAVY.deep, shadeW: 40, ...lit });
      Q.fill(m([[430, 1360], [580, 1360], [578, 1400], [434, 1400]]), { clip: b, col: "#a87800", ink: INK, inkW: 5 });
    }
  }
  // broad at the shoulder, gathered hard at the belt
  const coat = [[420, 440], [860, 440], [1000, 590], [930, 790], [824, 1010], [878, 1190], [640, 1230], [402, 1190], [456, 1010], [350, 790], [280, 590]];
  Q.fill(coat, { col: "#d8a400", ink: INK, inkW: 9, shade: "#6a4400", shadeW: 110, ...lit });
  Q.fill([[640, 560], [560, 640], [470, 640], [380, 590], [460, 1190], [640, 1230]], { col: "#8a5a00", clip: coat, wob: 0 });
  Q.line([[640, 540], [632, 900], [640, 1200]], [3, 12, 3], "#3c2400", { clip: coat });
  Q.fill([[240, 560, 1], [1040, 560, 1], [920, 770, 1], [640, 816], [360, 770, 1]], { col: "#d8a400", clip: coat, ink: INK, inkW: 8, shade: "#6a4400", shadeW: 70, ...lit });
  Q.line([[380, 738], [640, 782], [900, 738]], [3, 4, 3], "#4a2c00", { clip: coat });
  for (const m of [same, flip]) Q.line(m([[500, 1080], [486, 1140], [460, 1200]]), [0, 9, 0], "#5c3a00", { clip: coat });
  Q.fill([[440, 990, 1], [840, 990, 1], [850, 1060, 1], [430, 1060, 1]], { col: NAVY.base, clip: coat, ink: INK, inkW: 6 });
  Q.fill([[560, 962, 1], [720, 962, 1], [720, 1046, 1], [560, 1046, 1]], { col: NAVY.dark, ink: INK, inkW: 5 });
  for (const x of [590, 690]) Q.fill(ring(x, 1004, 20), { col: BRASS.base, ink: INK, inkW: 5, shade: BRASS.shade, shadeW: 14 });
  const hang = (s) => {
    const X = (x) => (s < 0 ? x : 1280 - x), rimW = { ...lit, rimDir: [0.9, -0.42] };
    limb(Q, [X(334), 530], [X(214), 780], [240, 190, 150], rimW);
    limb(Q, [X(214), 780], [X(268), 1000], [164, 172, 116], rimW, true);
    const hand = { x: X(276), y: 1068, s: 0.9, view: "side", mir: s < 0, ang: (s < 0 ? 0.1 : -0.1) + Math.PI };
    fist(Q, { ...hand, rim });
    grip(Q, hand);
  };
  hang(-1);
  if (raise <= 0.02) hang(1);
  capeBack(Q, { t, wind, rim, sag: look > 0.5 ? 1 : 0.5 * look });
  const yoke = both([[640, 370], [500, 384], [370, 420], [250, 500], [222, 620, 1], [300, 586], [352, 650, 1], [440, 566], [560, 540], [640, 580]]);
  Q.fill(yoke, { col: NAVY.base, ink: INK, inkW: 9, shade: NAVY.dark, shadeW: 60, ...lit });
  Q.line([[560, 430], [420, 470], [310, 570]], [0, 8, 0], INK, { clip: yoke });
  Q.line([[720, 430], [860, 470], [970, 570]], [0, 8, 0], INK, { clip: yoke });
  if (raise > 0.02) {
    const arc = Math.sin(Math.PI * Math.min(1, raise)), l = (a, b) => [mix(a[0], b[0], raise) + 110 * arc, mix(a[1], b[1], raise)];
    const elbow = l([1042, 780], [1120, 372]), wrist = l([994, 1000], [1064, 150]), at = l([988, 1068], [1058, 62]);
    limb(Q, [930, 520], elbow, [290, 204, 156], lit);
    limb(Q, elbow, wrist, [176, 170, 112], lit, true);
    const hand = { x: at[0], y: at[1], s: 1, view: "front", ang: mix(3.1, 0.06, smooth(0, 1, raise)) };
    fist(Q, { ...hand, rim });
    grip(Q, hand);
    Q.fill([[760, 420], [880, 446], [980, 500], [1020, 600, 1], [950, 566], [900, 610, 1], [860, 540], [780, 520]], { col: NAVY.base, ink: INK, inkW: 8, shade: NAVY.dark, shadeW: 30, ...lit });
  }
  Q.fill([[500, 408], [640, 440], [780, 408], [766, 360], [640, 384], [514, 360]], { col: NAVY.base, ink: INK, inkW: 8, shade: NAVY.dark, shadeW: 26, ...lit });
  if (look > 0.5) {
    // late, the head comes round over the left shoulder: the shadow under the brim, two lit eyes, the mouth up on one side
    Q.with((x, y) => [606 + (x - 640) * 1.0, 292 + (y - 250) * 1.0, 1], () => head(Q, R, { t, expr: "spent", lids: 0.5, shine, yaw: -0.5, pitch: 0.1, roll: -0.07, rim, big: 1.2 }, dusk(R, 0.2, blue)));
    // the storm collar, turned up under his chin
    const up = [[452, 560], [486, 436, 1], [560, 478], [640, 496], [720, 478], [802, 424, 1], [838, 548], [740, 578], [640, 586], [540, 580]];
    Q.fill(up, { col: NAVY.base, ink: INK, inkW: 9, shade: NAVY.dark, shadeW: 40, rim, rimW: 16, rimDir: [0.5, -0.85] });
    Q.line([[486, 460], [530, 520], [640, 536], [750, 520], [800, 450]], [0, 7, 7, 7, 0], NAVY.lit, { clip: up });
    Q.line([[640, 500], [642, 584]], [4, 6], INK, { clip: up });
  } else Q.with((x, y) => [640 + (x - 640) * hatK + 52 * look, 316 + (y - 316) * hatK + (x - 640) * 0.09 * look], () => hatBack(Q, rim));
}

// ---- what the world does round him -------------------------------------------------------------------------------------------------
// vapour off the shoulders: curling tongues that rise, thin and go out
export function steam(P, t, x, y, { n = 10, w = 320, h = 220, s = 1, k = 1, seed = 0, col = "#c4d0ff" } = {}) {
  for (let i = 0; i < n; i++) {
    const H = (j) => hash(i * 7 + seed + j), u = (t * (0.45 + 0.3 * H(1)) + H(2)) % 1, a = Math.sin(Math.PI * u) * k;
    if (a < 0.05) continue;
    const X = x + (H(3) - 0.5) * w, Y = y - u * h * (0.6 + 0.6 * H(4)), sw = Math.sin(t * 2.6 + i * 2) * 16 * s, D = (54 + 60 * H(5)) * s;
    const q = [[X, Y + D * 0.6], [X - 15 * s + sw, Y + D * 0.15], [X + 13 * s - sw * 0.5, Y - D * 0.25], [X - 5 * s + sw, Y - D * 0.6]];
    P.line(q, [0, 36 * s * a, 26 * s * a, 0], col, { a1: 0.17 * a, soft: 12 * s, wob: 3 });
  }
}
// stones and grit that leave the ground from t0 on and hang there, turning
export function stones(P, t, t0, x, y, { n = 14, w = 520, h = 240, s = 1, seed = 0, rim = "#8fa8ff", col = "#232850" } = {}) {
  for (let i = 0; i < n; i++) {
    const H = (j) => hash(i * 13 + seed + j), u = smooth(0, 1, (t - t0 - H(1) * 0.45) / 1.5);
    if (u <= 0) continue;
    const X = x + (H(2) - 0.5) * w, Y = y - u * h * (0.2 + H(3)) - 7 * s * Math.sin(t * 1.9 + i), r = (4 + 17 * H(4) ** 2) * s, a = H(5) * 6 + t * (H(6) - 0.5) * 1.8, c = Math.cos(a), sn = Math.sin(a);
    P.fill([[-1, -0.5], [0.2, -0.9], [1, -0.1], [0.5, 0.8], [-0.6, 0.6]].map(([p, q]) => [X + r * (p * c - q * sn), Y + r * (p * sn + q * c), 1]), { col, ink: INK, inkW: Math.max(2, r * 0.22), rim, rimW: r * 0.5, rimDir: [0.6, -0.8] });
  }
}
// the ground giving under him
export function cracks(P, x, y, r, k, seed = 0, glow = null) {
  if (k <= 0) return;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * 6.283 + hash(i + seed) * 0.5, D = r * k * (0.45 + 0.75 * hash(i + seed + 4));
    const at = (d, j) => [x + Math.cos(a + j) * D * d, y + Math.sin(a + j) * D * d * 0.24];
    const q = [at(0.12, 0), at(0.45, (hash(i + 2) - 0.5) * 0.4), at(0.7, -0.09), at(1, 0.05)];
    P.line(q, [9, 6, 4, 0], INK);
    if (glow) P.line(q, [3.6, 2.4, 1.4, 0], glow);
  }
}
// the light going out of everything behind him
export function shade(P, a, col = "#04061a") {
  if (a > 0) P.fill([[-300, -300, 1], [1580, -300, 1], [1580, 1020, 1], [-300, 1020, 1]], { col, a1: a, wob: 0 });
}
