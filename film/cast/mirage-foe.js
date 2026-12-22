// The one who cuts the hall in two: a broad seal swordsman, cropped bristles, a white headband, black clothes with torn
// hems and a very long blade. Wide, low and dark where MIRAGE is tall and white.
import { mix } from "../painter.js";
import { flip, hash, sealHead, turn, SKULL } from "./seal-head.js";
import { fanHand } from "./mirage-fan.js";
import { cel } from "./mirage-cel.js";

const INK = "#08060c";
const RIM = "#f6f4f2";
const FUR = { fur: "#6b6872", dark: "#46434e", light: "#98959f", pale: "#aeabb5", ink: INK, nose: "#1c1a22", eye: "#cfccd6", eyeDark: "#141119", eyeHot: [1.15, 1.15, 1.2] };
const CLOTH = { col: "#1b1823", col2: "#0e0c13", shade: "#08070b", deep: "#343040" };
const SIDES = [(p) => p, flip];
const LIT = "#7c7983", SHADE = "#4c4954";

// ---- head -------------------------------------------------------------------------------------------------------------------------
const BRISTLE = [[506, 216, 1], [494, 180], [478, 150, 1], [508, 152], [500, 110, 1], [540, 126], [546, 80, 1], [574, 104], [604, 62, 1], [620, 96], [668, 58, 1], [672, 92], [738, 64, 1], [722, 100], [792, 86, 1], [758, 118], [822, 130, 1], [774, 146], [820, 176, 1], [774, 178], [790, 214, 1], [760, 196], [736, 156, 1], [712, 168], [694, 144, 1], [668, 164], [642, 140, 1], [630, 166], [604, 146, 1], [592, 168], [566, 150, 1], [556, 174], [532, 166, 1], [528, 190]];
function hair(P, { t = 0, wind = 1, rim = RIM }) {
  const w = wind * 3 * Math.sin(t * 4);
  P.fill(BRISTLE.map(([x, y, c]) => [x + (y < 120 ? w : 0), y, c]), { z: 20, col: "#121017", ink: INK, inkW: 4, rim, rimW: 7, rimDir: [-0.7, -0.7] });
  for (let i = 0; i < 40; i++) { const u = i / 39, x = 520 + 240 * u, y = 150 - 40 * Math.sin(u * 3.14) + 14 * hash(i); P.line([[x, y], [x + 8 + u * 26, y - 12 - 26 * hash(i + 3)]], [2.6, 0], i % 4 ? "#3d3a49" : "#8f8c9c", { z: 20 }); }
  // headband and its two tails
  const band = [[510, 160], [576, 140], [640, 136], [704, 140], [770, 160], [770, 184], [704, 166], [640, 162], [576, 166], [510, 184]];
  for (const [i, q] of [[[760, 166], [820, 150], [868, 178 + w * 5], [930, 164 + w * 9]], [[762, 176], [806, 208], [850, 246 - w * 4], [884, 300 - w * 6]]].entries()) { P.line(q, [20, 22, 20, 12], INK, { z: -10 }); P.line(q, [14, 16, 14, 7], i ? "#c9c6ce" : RIM, { z: -10 }); }
  P.fill(band, { z: 22, col: "#ece9ec", ink: INK, inkW: 3, shade: "#9d9aa6", shadeW: 14 });
}
// pinpoint pupils in narrowed lids under knotted brows: a cold man who finds no floor where he left it.
// beat: 'stare' (realises), 'brace' (teeth set), 'shut' (eyes screwed shut)
function stunned(P, { look = [0, 0], beat = "stare" }) {
  const shut = beat === "shut", brace = beat === "brace";
  for (const M of SIDES) {
    const up = brace ? 4 : 0;
    const eye = M([[551, 199, 1], [564, 193 + up], [586, 198 + up], [606, 209, 1], [592, 217 - up], [568, 216 - up]]);
    if (shut) P.line(M([[552, 200], [576, 209], [605, 208]]), [2, 7, 3], INK, { z: 16 });
    else {
      P.fill(eye, { z: 16, col: "#f8f7f9", ink: INK, inkW: 2.6, wob: 0.3 });
      const c = M([[579, 206]])[0];
      P.fill(Array.from({ length: 10 }, (_, i) => [c[0] + look[0] * 7 + 3.8 * Math.cos((i / 10) * 6.283), c[1] + look[1] * 3 + 4.2 * Math.sin((i / 10) * 6.283)]), { z: 16, clip: eye, col: INK, wob: 0.2 });
    }
    // the heavy lid line, the brow pulled down toward the nose, and the furrow between
    P.line(M([[547, 196], [564, 191 + up], [587, 196 + up], [610, 211]]), [2, 7, 7.6, 2], INK, { z: 16 });
    P.line(M([[548, 224 - up], [572, 227 - up], [590, 223 - up]]), [0, 2.4, 0], INK, { z: 16, a1: 0.8 });
    P.line(M([[534, 168], [566, 170], [590, 180], [614, 196]]), [1.6, 9, 11, 4], INK, { z: 18 });
    P.line(M([[622, 172], [628, 186], [627, 199]]), [0, 3, 0], INK, { z: 18 });
  }
  if (beat === "stare") {
    // slack, small and dark
    P.fill([[618, 303], [640, 299], [662, 303], [656, 314], [640, 318], [624, 314]], { z: 30, col: "#120e16", ink: INK, inkW: 3.4, wob: 0.5 });
  } else {
    const maw = [[598, 298, 1], [620, 303], [640, 299], [660, 303], [682, 298, 1], [672, 319], [640, 314], [608, 319]];
    P.fill(maw, { z: 30, col: "#e9e6ea", ink: INK, inkW: 4, wob: 0.4 });
    P.line([[604, 309], [640, 307], [676, 309]], [2, 2.2, 2], INK, { z: 30, clip: maw });
    for (const x of [620, 640, 660]) P.line([[x, 298], [x, 320]], [1.8, 1.8], INK, { z: 30, clip: maw });
  }
}
function face(P, o) {
  const roar = (o.mood ?? "roar") === "roar";
  sealHead(cel(P, { lit: LIT, shade: SHADE, ink: INK, rim: o.rim ?? RIM, quiet: !roar, mute: !roar }), { t: o.t ?? 0, pal: FUR, four: false, open: roar ? 1 : 0, low: 0, grin: roar ? 1 : 0, glow: 0.5, brow: roar ? 4 : -10 });
  if (!roar) stunned(P, o);
  // an old cut across one cheek, clear of the eyes and the whiskers
  if (roar) {
    P.line([[694, 254], [714, 274], [728, 306]], [0, 5.5, 0], INK, { z: 34 });
    P.line([[695, 255], [714, 275], [727, 304]], [0, 2.2, 0], "#e9e6ea", { z: 34 });
    for (const [x, y] of [[705, 265], [718, 286]]) P.line([[x - 9, y + 5], [x + 9, y - 6]], [0, 3, 0], INK, { z: 34 });
  }
  hair(P, o);
}

// The head alone. o: t, mood: 'roar' | 'stunned', yaw, pitch, roll, dx, dy, rim
export function foeHead(P, o = {}) { P.with(turn(o), () => face(P, o)); }

// ---- the blade: from the grip at (x, y), pointing along a ----------------------------------------------------------------------------
export function blade(P, { x = 640, y = 360, a = -Math.PI / 2, len = 420, k = 1, bold = false } = {}) {
  // held rigid: acting and lean carry the grip and turn the blade, and never bend it
  const B = P.base ?? P, c0 = 30 * Math.cos(a), s0 = 30 * Math.sin(a);
  const [g, u, n] = B.bend([[x, y], [x + c0, y + s0], [x - s0, y + c0]], 0);
  const S = g[2] ?? 1, d0 = Math.hypot(u[0] - g[0], u[1] - g[1]), c = (u[0] - g[0]) / d0, s = (u[1] - g[1]) / d0, side = Math.sign(c * (n[1] - g[1]) - s * (n[0] - g[0])) || 1;
  // one shallow curve, the tip riding toward the back of the blade
  const K = k * S, L = len * S, at = (d, v = 0, h) => { const V = (v + 18 * d * d) * K * side; return [g[0] + c * d * L - s * V, g[1] + s * d * L + c * V, h]; };
  const run = (a0, a1, v0, v1 = v0) => Array.from({ length: 7 }, (_, i) => at(mix(a0, a1, i / 6), mix(v0, v1, i / 6)));
  const held = B.stack;
  B.stack = [];
  try {
    // bold: a black gutter and a broad white edge, so it never reads as one more speed line
    if (bold) { P.line(run(0.03, 1.07, 0), [46 * K, 36 * K, 0], INK); P.line(run(0.04, 1.04, 0), [28 * K, 22 * K, 0], "#ffffff"); }
    P.line(run(-0.22, 0.02, 0), [17 * K, 17 * K], INK);
    for (let i = 0; i < 5; i++) P.line([at(-0.2 + i * 0.043, -7), at(-0.17 + i * 0.043, 7)], [3 * K, 3 * K], "#d9d6dc");
    P.fill([at(0.03, -9, 1), at(0.2, -10.5), at(0.4, -11.5), at(0.6, -12), at(0.76, -11), at(0.92, -10), at(1.04, 8, 1), at(0.9, 8), at(0.7, 7.5), at(0.5, 7), at(0.3, 7.5), at(0.03, 8, 1)], { col: "#fbfafc", col2: "#a7a4b0", grad: [...at(0.5, -3).slice(0, 2), ...at(0.5, 5).slice(0, 2)], hard: 0.9, ink: INK, inkW: 4 * Math.sqrt(k), wob: 0.2 });
    if (bold) P.line(run(0.05, 1.01, 5, 6), [15 * K, 13 * K, 0], "#ffffff");
    P.line([...run(0.05, 0.55, -2, -4), at(0.76, -1), at(0.97, 3)], [1.6 * K, 1.6 * K, 0], INK, { a1: 0.6, wob: 0.2 });
    P.line([at(0.025, -24), at(0.025, 24)], [13 * K, 13 * K], INK);
    P.line([at(0.025, -20), at(0.025, 20)], [5 * K, 5 * K], "#b9b6c0");
  } finally { B.stack = held; }
}

// ---- body -------------------------------------------------------------------------------------------------------------------------
const cloth = (P, q, o = {}) => P.fill(q, { col: CLOTH.col, col2: CLOTH.col2, grad: [640, 250, 640, 700], ink: INK, inkW: 4.4, inkV: 0.7, tex: 0.25, rim: RIM, rimW: 7, rimDir: [-0.85, -0.5], ...o });
// a forearm in white wrappings, from elbow to wrist
function forearm(P, [ex, ey], [wx, wy]) {
  const a = Math.atan2(wy - ey, wx - ex), n = [-Math.sin(a), Math.cos(a)], at = (u, v) => [ex + (wx - ex) * u + n[0] * v, ey + (wy - ey) * u + n[1] * v];
  const q = [at(0, 28), at(0.3, 30), at(1, 15), at(1, -15), at(0.3, -27), at(0, -26)];
  P.fill(q, { col: "#dcd9df", ink: INK, inkW: 4, shade: "#8c8998", shadeW: 18 });
  for (let i = 1; i < 6; i++) P.line([at(i / 6 - 0.07, 30), at(i / 6 + 0.07, -28)], [2.6, 2.6], INK, { clip: q });
}
// a limb segment as a tapered shape: half width wa at a, wb at b
const seg = ([ax, ay], [bx, by], wa, wb) => {
  const d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d, at = (x, y, s, v) => [x + ux * s - uy * v, y + uy * s + ux * v];
  return [at(ax, ay, -wa * 0.8, 0), at(ax, ay, -wa * 0.4, wa * 0.85), at(ax, ay, wa * 0.3, wa), at(bx, by, 0, wb), at(bx, by, wb * 0.55, 0), at(bx, by, 0, -wb), at(ax, ay, wa * 0.3, -wa), at(ax, ay, -wa * 0.4, -wa * 0.85)];
};
// the upper arm: a black sleeve from a cap on the shoulder to a torn mouth at the elbow
function upper(P, s, e, o) {
  const q = seg(s, e, 37, 23);
  cloth(P, q, { rimW: 9, ...o });
  P.line([[(s[0] + e[0]) / 2 - 14, (s[1] + e[1]) / 2 - 8], [(s[0] + e[0]) / 2 + 2, (s[1] + e[1]) / 2 + 6], [e[0], e[1]]], [0, 5, 0], CLOTH.deep, { clip: q });
  P.line([[s[0] - 40, s[1] - 2], [s[0], s[1] + 34], [s[0] + 40, s[1] - 2]], [0, 4.4, 0], INK);
}

// each pose: neck, torso shift, shoulders, elbows, wrists, legs, blade
const POSES = {
  ready: { neck: [640, 288], lean: 0.02, s: [[540, 300], [740, 300]], e: [[622, 436], [842, 394]], w: [[738, 370], [770, 322]], legs: [[[560, 470], [640, 500], [590, 600], [540, 704], [440, 704], [486, 590]], [[640, 500], [722, 470], [800, 580], [858, 704], [752, 704], [700, 600]]], sword: { x: 776, y: 316, a: -1.02, len: 430 } },
  cut: { neck: [566, 326], lean: -0.22, s: [[500, 350], [690, 318]], e: [[438, 430], [640, 440]], w: [[406, 494], [456, 474]], legs: [[[540, 480], [640, 500], [520, 590], [414, 704], [300, 704], [420, 560]], [[640, 500], [720, 480], [850, 600], [1008, 706], [896, 706], [720, 590]]], sword: { x: 402, y: 496, a: 2.72, len: 440 } },
  crouch: { neck: [650, 372], lean: -0.08, s: [[550, 384], [750, 384]], e: [[482, 478], [816, 468]], w: [[694, 522], [752, 500]], legs: [[[558, 520], [640, 545], [552, 612], [520, 704], [420, 704], [432, 588]], [[640, 545], [726, 520], [846, 590], [872, 704], [770, 704], [722, 626]]], sword: { x: 756, y: 498, a: 0.22, len: 430 } },
  windup: { neck: [590, 326], lean: -0.1, s: [[520, 348], [700, 318]], e: [[508, 468], [810, 344]], w: [[740, 330], [776, 286]], legs: [[[500, 505], [590, 530], [468, 600], [430, 704], [322, 704], [378, 580]], [[590, 530], [670, 500], [836, 566], [1008, 640], [930, 688], [736, 604]]], sword: { x: 770, y: 290, a: -0.62, len: 440 } },
  push: { neck: [528, 352], lean: -0.26, s: [[460, 374], [642, 336]], e: [[400, 470], [736, 414]], w: [[596, 476], [650, 450]], legs: [[[500, 505], [590, 530], [468, 600], [430, 704], [322, 704], [378, 580]], [[590, 530], [670, 500], [836, 566], [1008, 640], [930, 688], [736, 604]]], sword: { x: 658, y: 446, a: 0.1, len: 440 } },
  air: { neck: [566, 262], lean: -0.2, s: [[494, 284], [672, 260]], e: [[640, 340], [800, 258]], w: [[748, 236], [792, 204]], legs: [[[514, 430], [600, 462], [462, 508], [424, 610], [334, 582], [396, 466]], [[600, 462], [682, 432], [800, 520], [928, 560], [884, 640], [700, 556]]], sword: { x: 802, y: 196, a: -0.55, len: 420 } },
  daze: { limp: true, neck: [640, 280], lean: 0.05, s: [[544, 296], [736, 296]], e: [[506, 424], [786, 414]], w: [[520, 520], [752, 500]], legs: [[[564, 470], [640, 496], [610, 600], [592, 704], [500, 704], [530, 590]], [[640, 496], [716, 470], [756, 590], [800, 704], [704, 704], [672, 600]]], sword: { x: 756, y: 498, a: 1.02, len: 360 } },
  lost: { limp: true, neck: [640, 252], lean: 0, s: [[552, 270], [728, 270]], e: [[512, 380], [768, 380]], w: [[512, 478], [776, 478]], legs: [[[578, 468], [640, 490], [626, 596], [618, 704], [528, 704], [560, 580]], [[640, 490], [702, 468], [722, 580], [754, 704], [664, 704], [654, 596]]], sword: { x: 776, y: 492, a: 1.2, len: 220 } },
};
// hip, knee, ankle for each leg of the three moving drawings: wrap and foot hang from the ankle, whatever the angle
const LIMBS = {
  push: [[[566, 500], [428, 586], [372, 680]], [[624, 505], [792, 578], [958, 660]]],
  air: [[[552, 440], [426, 540], [378, 606]], [[640, 440], [770, 530], [896, 596]]],
  cut: [[[588, 484], [456, 578], [362, 686]], [[668, 484], [826, 582], [946, 686]]],
};
LIMBS.windup = LIMBS.push;
function limb(P, [hip, knee, ankle], side) {
  const rim = { rimDir: [side * 0.85, -0.5] };
  const d = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]), u = [(ankle[0] - knee[0]) / d, (ankle[1] - knee[1]) / d];
  const mid = [knee[0] + (ankle[0] - knee[0]) * 0.42, knee[1] + (ankle[1] - knee[1]) * 0.42];
  cloth(P, seg(hip, knee, 62, 40), rim);
  cloth(P, seg(knee, mid, 41, 34), rim);
  const wrap = seg(mid, ankle, 27, 18);
  P.fill(wrap, { col: "#d5d2d9", ink: INK, inkW: 4, shade: "#8c8998", shadeW: 16 });
  for (let i = 1; i < 5; i++) {
    const x = mid[0] + (ankle[0] - mid[0]) * (i / 5), y = mid[1] + (ankle[1] - mid[1]) * (i / 5);
    P.line([[x - u[1] * 34 - u[0] * 7, y + u[0] * 34 - u[1] * 7], [x + u[1] * 34 + u[0] * 7, y - u[0] * 34 + u[1] * 7]], [2.6, 2.6], INK, { clip: wrap });
  }
  // the foot turns out from the ankle, flat under the shin
  const v = u[1] * side > 0 ? [u[1], -u[0]] : [-u[1], u[0]], at = (f, g) => [ankle[0] + v[0] * f + u[0] * g, ankle[1] + v[1] * f + u[1] * g];
  P.fill([at(-24, -8), at(-4, -16), at(28, -4), at(54, 14), at(42, 28), at(-6, 26), at(-24, 14)], { col: FUR.dark, ink: INK, inkW: 4, rim: RIM, rimW: 5, rimDir: [0, -1] });
  for (const f of [30, 42]) P.line([at(f, 12), at(f + 8, 24)], [0, 2.6], INK);
}
function body(P, q, o) {
  const { t = 0, wind = 1 } = o, w = (i) => wind * 9 * Math.sin(t * 3 + i);
  const [sl, sr] = q.s, [nx, ny] = q.neck, hx = 640, hy = 486;
  // the back hand's arm behind the trunk
  upper(P, sr, q.e[1]);
  const limbs = LIMBS[o.pose];
  if (limbs) limbs.forEach((l, j) => limb(P, l, j ? 1 : -1));
  else for (const [j, leg] of q.legs.entries()) {
    const out = j ? 1 : -1, wide = leg.map(([x, y], i) => [x + out * [0, 0, 26, 8, 0, 0][i], y]);
    cloth(P, wide.map(([x, y], i) => [x, y, i === 3 || i === 4 ? 1 : 0]), { rimDir: [j ? 0.85 : -0.85, -0.5] });
    const [a, b, c, d, e] = leg;
    P.line([[(a[0] + b[0]) / 2, a[1] + 10], [(a[0] + c[0]) / 2, c[1]], [(d[0] + e[0]) / 2, 698]], [0, 5, 0], CLOTH.deep);
    // wrapped shin and bare foot
    const fx = (d[0] + e[0]) / 2, up = d[1] - 704;
    P.with((x, y) => [x, y + up], () => {
    P.fill([[fx - 30, 646], [fx + 30, 642], [fx + 24, 696], [fx - 26, 696]], { col: "#d5d2d9", ink: INK, inkW: 4, shade: "#8c8998", shadeW: 16 });
    for (const y of [660, 674, 686]) P.line([[fx - 30, y + 6], [fx + 30, y - 6]], [2.4, 2.4], INK);
    P.fill([[fx - 34, 708], [fx - 22, 690], [fx + 16, 690], [fx + (j ? 46 : -46), 704], [fx + (j ? 40 : -40), 712], [fx - 30, 714]], { col: FUR.dark, ink: INK, inkW: 4 });
    });
  }
  const trunk = [[nx - 36, ny - 12], [sl[0], sl[1] - 22], [sl[0] - 20, sl[1] + 40], [hx - 90, hy - 30], [hx - 92, hy + 10, 1], [hx - 56, hy + 70 + w(0), 1], [hx - 34, hy + 26, 1], [hx + 4, hy + 96 + w(1), 1], [hx + 26, hy + 30, 1], [hx + 66, hy + 74 + w(2), 1], [hx + 92, hy + 6, 1], [hx + 86, hy - 30], [sr[0] + 20, sr[1] + 40], [sr[0], sr[1] - 22], [nx + 36, ny - 12]];
  cloth(P, trunk);
  // open chest, crossed collars, the rope belt
  P.fill([[nx - 40, ny - 6], [nx + 40, ny - 6], [nx + 20, ny + 60], [(nx + hx) / 2, ny + 130], [nx - 22, ny + 58]], { col: SHADE, ink: INK, inkW: 3 });
  P.line([[(nx + hx) / 2 - 2, ny + 58], [(nx + hx) / 2, ny + 116]], [2.6, 0], INK);
  for (const s of [-1, 1]) { const c = [[nx + s * 42, ny - 10], [nx + s * 22, ny + 66], [(nx + hx) / 2 - s * 8, ny + 140], [hx - s * 46, hy - 14]]; P.line(c, [17, 17, 17, 14], INK, { clip: trunk }); P.line(c, [10, 10, 10, 8], "#e9e6ea", { clip: trunk }); }
  P.line([[hx - 94, hy - 16], [hx, hy + 6], [hx + 94, hy - 20]], [26, 28, 26], INK);
  for (let i = -5; i <= 5; i++) P.line([[hx + i * 17 - 7, hy - 14 + (5 - Math.abs(i)) * 3], [hx + i * 17 + 7, hy + 4 + (5 - Math.abs(i)) * 3]], [5, 5], "#dcd9df");
  P.line([[hx - 30, hy + 8], [hx - 46 + w(3), hy + 66], [hx - 44 + w(4), hy + 118]], [12, 9, 3], "#dcd9df");
  for (const [i, f] of [[[sl[0] + 10, sl[1] + 40], [hx - 66, hy - 60], [hx - 60, hy - 22]], [[sr[0] - 10, sr[1] + 40], [hx + 56, hy - 70], [hx + 62, hy - 24]]].entries()) P.line(f.map(([x, y]) => [x + w(i), y]), [0, 5, 0], CLOTH.deep);
  // torn shoulder cloth
  for (const [j, [x, y]] of q.s.entries()) { const d = j ? 1 : -1; cloth(P, [[x - d * 40, y - 30], [x + d * 26, y - 34], [x + d * 58, y - 2], [x + d * 66, y + 46 + w(j), 1], [x + d * 38, y + 26, 1], [x + d * 30, y + 60 + w(j + 2), 1], [x + d * 4, y + 30, 1], [x - d * 24, y + 40, 1]], { rimDir: [d * 0.85, -0.5] }); }
}
export const HAND = { base: "#bdb9c2", shade: "#77737f" };
function arms(P, q) {
  // the near sleeve a value lighter, so it stands off the jacket
  upper(P, q.s[0], q.e[0], { col: "#4a4558", col2: "#2b2736" });
  blade(P, { ...q.sword, bold: q.bold });
  for (const i of [1, 0]) forearm(P, q.e[i], q.w[i]);
  const hand = (p, k, a, m) => fanHand(P, { x: p[0], y: p[1], k, a, flip: m, skin: HAND });
  hand(q.w[1], 0.72, q.sword.a + Math.PI / 2, false);
  if (!q.limp) hand(q.w[0], 0.72, q.sword.a + Math.PI / 2, true);
  else hand(q.w[0], 0.66, Math.PI - 0.2, true);
}

const HEAD_K = 0.56;
// The whole swordsman, standing on (x, y), h px tall. o: pose (a key of POSES), mirror, t, mood, rim, sword: where the blade is instead
export function foe(P, o = {}) {
  const { x = 640, y = 705, h = 560, pose = "ready", mirror = false } = o, k = h / 640, m = mirror ? -1 : 1;
  const q = { ...POSES[pose], ...(o.sword && { sword: o.sword }), bold: o.bold };
  const place = (px, py) => [x + (px - 640) * k * m, y + (py - 706) * k, k];
  const neck = (px, py) => [q.neck[0] + (px - 640) * HEAD_K, q.neck[1] + 14 + (py - 392) * HEAD_K, HEAD_K];
  const mood = o.mood ?? (pose === "lost" ? "stunned" : "roar");
  P.with(place, () => {
    body(P, q, { ...o, pose });
    P.with(neck, () => P.with(turn({ yaw: o.yaw ?? (pose === "lost" ? 0.22 : -0.12), pitch: o.pitch, roll: o.roll ?? q.lean }), () => face(P, { ...o, mood })));
    arms(P, q);
  });
}

// Head and shoulders, close. o: foeHead's options and sword: true to hold the blade up across the frame
export function foeBust(P, o = {}) {
  const { t = 0, dy = 0 } = o, breathe = dy + 1.6 * Math.sin(t * 2.6);
  const neck = [[556, 320], [724, 320], [752, 420], [640, 480], [528, 420]];
  P.with((x, y) => [x + (o.dx ?? 0), y + breathe * 0.5], () => {
    P.fill(neck, { col: SHADE });
    for (const M of SIDES) P.line(M([[556, 320], [544, 372], [528, 420]]), [0, 5, 5], INK);
    const chest = [[548, 362], [440, 376], [300, 450], [220, 590], [180, 780, 1], [1100, 780, 1], [1060, 590], [980, 450], [840, 376], [732, 362], [640, 480]];
    cloth(P, chest, { rimW: 11, grad: [640, 440, 640, 720] });
    for (const s of [-1, 1]) { const c = [[640 + s * 100, 364], [640 + s * 62, 460], [640, 560], [640 - s * 80, 760]]; P.line(c, [34, 34, 34, 30], INK, { clip: chest }); P.line(c, [23, 23, 23, 20], "#e9e6ea", { clip: chest }); }
    for (const M of SIDES) { P.line(M([[470, 410], [380, 520], [350, 660], [356, 760]]), [0, 7, 5, 0], CLOTH.deep, { clip: chest }); P.line(M([[520, 520], [470, 620], [480, 760]]), [0, 5, 0], CLOTH.deep, { clip: chest }); }
  });
  P.with((x, y) => [640 + (x - 640) * 1.1, 380 + (y - 380) * 1.1], () => P.with(turn({ ...o, dy: breathe }), () => face(P, o)));
  if (o.sword) { blade(P, { x: 964, y: 636, a: -2.8, len: 720, k: 2.1 }); fanHand(P, { x: 954, y: 633, k: 1.7, a: -1.23, skin: HAND }); }
}

// flat shapes in the figure's frame (standing on (640, 706), 640 tall), for the pose given
export const foeSilhouette = (pose = "ready") => {
  const q = POSES[pose];
  const neck = ([px, py, c]) => [q.neck[0] + (px - 640) * HEAD_K, q.neck[1] + 14 + (py - 392) * HEAD_K, c];
  const [sl, sr] = q.s, [nx, ny] = q.neck;
  return [BRISTLE.map(neck), SKULL.map(neck), [[nx - 36, ny - 12], [sl[0] - 40, sl[1] - 10], [sl[0] - 20, sl[1] + 60], [550, 500], [640, 560], [730, 500], [sr[0] + 20, sr[1] + 60], [sr[0] + 40, sr[1] - 10], [nx + 36, ny - 12]], ...q.legs];
};
