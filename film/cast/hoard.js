// HOARD, the keeper of every key, worn by the seal: an original character. Emerald turban wound with gold chain and one gold
// feather, kohl-lined green eyes, a long emerald key-robe, rings on every finger, seated side-saddle on nothing, bored.
import { curve, mix } from "../painter.js";
import { CX, flip, hash, sealHead, SKULL, turn } from "./seal-head.js";
import { ell, GEM, glint, GOLD, INK, key, limb, sharp, xf } from "./hoard-keys.js";
import { armRest, armUp, collar, lap, neck, robeBack, ROBE, sash, torso } from "./hoard-body.js";

export const RIM = "#ffcf66";
export const EYE = { eye: "#14c46a", eyeDark: "#03311c", eyeHot: [0.8, 2.3, 1.1] };
const HAIR = { base: "#141c25", lit: "#2a4048", dark: "#090c12", hi: "#54c795" };
// expression -> the face: lid is how far the upper lid hangs, up is each brow's lift (screen left, right)
const FACE = {
  calm: { lid: 0.46, grin: 0, glow: 0.8, up: [-1, 6], tilt: 0, look: [4, 2], pupil: 1 },
  power: { lid: 0.04, grin: 0.4, glow: 1.6, up: [1, 3], tilt: 4, look: [0, 0], pupil: 0.8 },
  shout: { lid: 0, grin: 0, glow: 1.9, up: [6, 6], tilt: 9, look: [0, -1], pupil: 0.5 },
};
const sway = (t, wind, i, a) => a * wind * (Math.sin(t * 4.2 + i * 1.7) + 0.4 * Math.sin(t * 9 + i));

// ---- hair: black-green, long and straight out of the turban, a few heavy locks lifted by the wind ---------------------------------
function lock(P, spine, o = {}) {
  const q = limb(spine);
  P.fill(q, { z: o.z, col: HAIR.base, col2: HAIR.dark, grad: [spine[0][0], spine[0][1] + 40, spine[3][0], spine[3][1]], hard: 0.7, jag: 30, ink: INK, inkW: 2.8, inkV: 0.8, shade: HAIR.dark, shadeW: 12, rim: o.rim, rimW: 3, rimDir: o.rimDir ?? [0.8, -0.5] });
  const mid = spine.map(([x, y, w]) => [x - w * 0.18, y]);
  P.line(mid.slice(0, 3), [0, spine[1][2] * 0.2, 0], HAIR.lit, { z: o.z, clip: q });
  P.line(mid.slice(1), [0, 3, 0], HAIR.hi, { z: o.z, clip: q, a1: 0.8 });
  for (const k of [0.24, -0.06]) P.line(spine.map(([x, y, w]) => [x + w * k, y]), [0, 1.8, 1.2, 0], INK, { z: o.z, clip: q, a1: 0.9 });
}
function hairBack(P, { t = 0, wind = 1, rim }) {
  const L = (i, pts, o) => lock(P, pts.map(([x, y, w], j) => [x + sway(t, wind, i, j * 6), y + sway(t, wind, i + 3, j * 3), w]), { z: -30, rim, ...o });
  P.fill([[520, 150], [480, 260], [476, 380], [524, 440], [556, 384], [548, 300], [732, 300], [724, 384], [756, 440], [800, 380], [800, 250], [760, 150]], { z: -34, col: HAIR.dark, ink: INK, inkW: 2.4 });
  // the windward side streams away, the other falls
  L(0, [[760, 170, 60], [850, 230, 74], [900, 330, 52], [1000, 372, 4]], {});
  L(1, [[755, 190, 60], [820, 300, 70], [822, 420, 46], [900, 505, 4]], {});
  L(2, [[740, 220, 56], [778, 350, 60], [752, 470, 40], [792, 570, 3]], {});
  L(3, [[520, 180, 60], [468, 280, 72], [466, 400, 50], [420, 510, 4]], { rimDir: [-0.85, -0.4] });
  L(4, [[545, 220, 54], [500, 340, 56], [512, 450, 38], [478, 560, 3]], { rimDir: [-0.85, -0.4] });
  L(5, [[765, 160, 30], [880, 170, 30], [950, 250, 18], [1045, 244, 1]], {});
  for (let i = 0; i < 17; i++) {
    const k = hash(i + 7), k2 = hash(i + 61), right = i % 4 > 0, x = right ? 770 + 40 * k : 505 - 34 * k, y = 170 + 190 * k2, dx = right ? 90 + 150 * k : -(40 + 60 * k), dy = 60 + 130 * hash(i + 90);
    const q = [[x, y], [x + dx * 0.55, y + dy * 0.25 - 16 * k2], [x + dx + sway(t, wind, i, 9), y + dy + sway(t, wind, i + 2, 6)]];
    P.line(q, [6, 3.4, 0], INK, { z: -28 });
    P.line(q, [3, 1.5, 0], i % 5 ? HAIR.lit : HAIR.hi, { z: -28 });
  }
}
function sideLocks(P, { t = 0, wind = 1, rim }) {
  const thin = (i, pts) => lock(P, pts.map(([x, y, w], j) => [x + sway(t, wind, i, j * 3.5), y, w]), { z: 4, rim });
  for (const [i, m] of [(p) => p, flip].entries()) {
    thin(7 + i, m([[521, 162, 24], [501, 252, 25], [519, 338, 15], [494, 420, 1]]));
    thin(9 + i, m([[528, 170, 9], [518, 260, 10], [536, 322, 6], [526, 372, 1]]));
  }
}

// ---- the turban --------------------------------------------------------------------------------------------------------------------
const WRAP = [[500, 196, 1], [468, 168], [448, 108], [466, 40], [518, -8], [594, -36], [678, -38], [756, -12], [812, 36], [840, 98], [832, 156], [806, 186], [780, 196, 1], [752, 164], [704, 140], [650, 126], [596, 134], [548, 154], [520, 176]];
// one turn of cloth between two edges
function band(P, lower, upper, col, rim) {
  const q = [...sharp([lower[0]]), ...lower.slice(1, -1), ...sharp([lower.at(-1), upper.at(-1)]), ...upper.slice(1, -1).reverse(), ...sharp([upper[0]])];
  P.fill(q, { z: 6, clip: WRAP, col, col2: ROBE.dark, grad: [...upper[1], ...lower[1]], hard: 0.55, jag: 12, ink: INK, inkW: 2.8, inkV: 1, shade: ROBE.deep, shadeW: 17, rim, rimW: 4, rimDir: [-0.5, -0.86], tex: 0.3 });
  const mid = lower.map((p, i) => [(p[0] + upper[Math.min(i, upper.length - 1)][0]) / 2, (p[1] + upper[Math.min(i, upper.length - 1)][1]) / 2]);
  P.line(mid, [0, 3.4, 2.4, 0], ROBE.deep, { z: 6, clip: WRAP });
}
function chain(P, path) {
  const c = curve(path, false, 14);
  for (let i = 0; i < c.length - 1; i++) {
    const [a, b] = [c[i], c[i + 1]], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
    if (i % 2) { const e = [[x - 11 * Math.cos(ang), y - 11 * Math.sin(ang)], [x + 11 * Math.cos(ang), y + 11 * Math.sin(ang)]]; P.line(e, [9, 9], INK, { z: 14 }); P.line(e, [5, 5], GOLD.lit, { z: 14 }); continue; }
    const r = ell(x, y, 10, 6.6, ang, 12); r.push(r[0], r[1]);
    P.line(r, [7, 7], INK, { z: 14 }); P.line(r, [3.8, 3.8], GOLD.base, { z: 14 });
    P.line(r.slice(7, 11), [0, 2.4, 0], GOLD.hi, { z: 14 });
  }
}
function feather(P, { t = 0, wind = 1, glow = 1 }) {
  const s = (j) => sway(t, wind, 2, j * 3);
  const spine = [[652, 66, 10], [646 + s(1), 0, 46], [660 + s(2), -60, 66], [702 + s(3), -110, 54], [766 + s(5), -130, 30], [836 + s(7), -112, 2]];
  const q = limb(spine);
  P.fill(q, { z: 10, col: GOLD.base, col2: GOLD.dark, grad: [648, -20, 720, -60], hard: 0.85, jag: 14, ink: INK, inkW: 3, rim: GOLD.hi, rimW: 4, rimDir: [-0.7, -0.7] });
  const c = curve(spine.map(([x, y]) => [x, y]), false, 8);
  for (let i = 3; i < c.length - 2; i += 2) for (const side of [-1, 1]) {
    const [a, b] = [c[i - 1], c[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
    P.line([c[i], [c[i][0] - ty * side * 18 + tx * 12, c[i][1] + tx * side * 18 + ty * 12], [c[i][0] - ty * side * 34 + tx * 30, c[i][1] + tx * side * 34 + ty * 30]], [2.4, 1.6, 0], side > 0 ? GOLD.deep : GOLD.hi, { z: 10, clip: q });
  }
  P.line(c.map((p) => [p[0], p[1]]).filter((_, i) => i % 3 === 0), [5, 3, 0], GOLD.hi, { z: 10 });
  // the eye of the feather
  P.fill(ell(716, -110, 21, 15, -0.55), { z: 12, col: GEM.dark, ink: INK, inkW: 2.4 });
  P.fill(ell(718, -110, 11, 9, -0.55), { z: 12, col: GEM.base });
  P.fill(ell(714, -114, 3.6, 3), { z: 12, col: [1.2 * glow, 2.4 * glow, 1.6 * glow], wob: 0 });
}
function turbanTail(P, { t = 0, wind = 1, rim }) {
  const w = (i, a) => sway(t, wind, i, a);
  for (const [i, spine] of [[[780, 120, 54], [890, 160 + w(1, 8), 66], [930, 250 + w(2, 14), 46], [1030, 282 + w(3, 22), 30], [1085, 340 + w(4, 26), 2]], [[790, 150, 40], [842, 232 + w(5, 8), 44], [850, 318 + w(6, 12), 30], [912, 392 + w(7, 18), 2]]].entries()) {
    const q = limb(spine);
    P.fill(q, { z: -24, col: i ? ROBE.dark : ROBE.base, col2: ROBE.dark, grad: [780, 130, 1000, 320], ink: INK, inkW: 3, shade: ROBE.deep, shadeW: 18, rim, rimW: 6, rimDir: [0.7, -0.7] });
    P.line(spine.map(([x, y]) => [x, y]), [0, 5, 3, 2, 0], ROBE.deep, { z: -24, clip: q });
    P.line(spine.map(([x, y, wd]) => [x, y + wd * 0.3]), [4, 6, 5, 4, 1], GOLD.base, { z: -24, clip: q });
  }
}
export function turban(P, o = {}) {
  const { rim = RIM, glow = 1 } = o;
  P.fill(WRAP, { z: 6, col: ROBE.base, col2: ROBE.dark, grad: [600, 20, 640, 190], ink: INK, inkW: 4, inkV: 0.8, tex: 0.3, rim, rimW: 8, rimDir: [0.85, -0.52] });
  // the turns cross: first those that climb to the right, then those that climb to the left over them
  band(P, [[800, 190], [814, 100], [740, 22], [640, -14], [540, -4]], [[852, 170], [864, 70], [774, -28], [650, -66], [520, -50]], ROBE.base, rim);
  band(P, [[448, 164], [518, 84], [620, 40], [724, 34], [836, 70]], [[434, 96], [508, 20], [608, -18], [718, -30], [846, 8]], ROBE.lit, rim);
  band(P, [[466, 208], [538, 130], [630, 90], [738, 92], [842, 136]], [[440, 162], [516, 86], [618, 42], [732, 40], [852, 88]], ROBE.base, rim);
  band(P, [[830, 192], [760, 112], [660, 74], [560, 80], [448, 130]], [[842, 136], [770, 58], [668, 20], [558, 30], [436, 84]], ROBE.dark, rim);
  band(P, [[506, 208], [560, 148], [650, 116], [722, 126], [790, 210]], [[466, 186], [534, 108], [648, 68], [746, 84], [832, 176]], ROBE.lit, rim);
  // the brow roll, two cords of cloth
  band(P, [[494, 204], [548, 158], [650, 126], [752, 164], [788, 208]], [[488, 176], [544, 130], [650, 100], [758, 138], [802, 180]], ROBE.base, rim);
  P.line([[506, 180], [552, 146], [650, 116], [748, 148], [790, 182]], [3, 7, 8, 7, 3], GOLD.base, { z: 8 });
  P.line([[506, 176], [552, 141], [650, 111], [748, 143], [790, 178]], [0, 2.2, 2.6, 2.2, 0], GOLD.hi, { z: 8 });
  // the whole mass turns from the light: its right side and crown in two tones
  P.fill([[720, -20], [870, 20], [870, 220], [780, 210], [800, 130], [770, 60]], { z: 6, clip: WRAP, col: ROBE.deep, a1: 0.6 });
  P.fill([[520, 30], [590, 0], [620, 12], [560, 40], [500, 96], [480, 130], [486, 72]], { z: 6, clip: WRAP, col: ROBE.hi, a1: 0.45, soft: 2 });
  chain(P, [[462, 134], [520, 80], [600, 42], [690, 36], [766, 66], [832, 128]]);
  chain(P, [[470, 176], [522, 138], [578, 110], [626, 96]]);
  chain(P, [[678, 98], [742, 112], [792, 142], [824, 184]]);
  feather(P, o);
  // the brooch holds the feather
  const at = (pts) => pts.map(([u, v, c]) => [652 + u, 84 + v, c]);
  P.fill(at(sharp([[0, -46], [15, -27], [34, -24], [30, 0], [36, 24], [15, 28], [0, 44], [-15, 28], [-36, 24], [-30, 0], [-34, -24], [-15, -27]])), { z: 30, col: GOLD.base, col2: GOLD.deep, grad: [640, 70, 668, 110], hard: 0.8, ink: INK, inkW: 3.2, rim: GOLD.hi, rimW: 5, rimDir: [-0.7, -0.7] });
  P.fill(ell(652, 84, 19, 26), { z: 32, col: GEM.base, col2: GEM.dark, grad: [652, 80, 660, 106], ink: INK, inkW: 2.6, hard: 0.5 });
  P.fill(ell(646, 74, 5.5, 8, -0.5), { z: 34, col: [1.5, 2.5, 2], wob: 0 });
  P.fill(ell(656, 96, 9, 6), { z: 34, col: GEM.lit, a1: 0.8, soft: 3 });
  P.with((x, y) => [x, y], () => glint(P, 652 + 12, 66, 16, 0.6 * glow));
}

// ---- the face over the shared seal head ------------------------------------------------------------------------------------------
const UP = [[545, 172], [570, 171], [595, 186]], LOW = [[546, 204], [567, 214], [592, 217]], OUT = [528, 181], IN = [615, 209];
function eyes(P, f, { open = 1, glow = 1 }) {
  for (const [side, m] of [(p) => p, flip].entries()) {
    const lidT = 1 - open * (1 - f.lid), lid = UP.map(([x, y], i) => [x, mix(y, LOW[i][1] - 3 + (i === 1 ? -2 : 0), lidT)]);
    const all = m([[...OUT, 1], ...UP, [...IN, 1], ...[...LOW].reverse()]), seen = m([[...OUT, 1], ...lid, [...IN, 1], ...[...LOW].reverse()]);
    const sk = { z: 14 };
    // emerald powder on the lid, then the eye
    P.fill(m([[510, 172], [545, 160], [585, 166], [610, 188], [618, 208], [590, 192], [548, 182], [522, 190]]), { ...sk, col: "#11603f", a1: 0.75, soft: 7 });
    P.fill(all, { ...sk, col: "#5d585f", ink: INK, inkW: 2 });
    P.fill(seen, { ...sk, col: "#f3efd8", col2: "#9fb8a0", grad: [570, 200, 570, 176], hard: 0.6 });
    const cx = m([[574, 196]])[0][0] + f.look[0], cy = 196 + f.look[1], r = 17, c = { z: 14, clip: seen, wob: 0 };
    P.fill(ell(cx, cy, r, r * 1.08), { ...c, col: EYE.eyeDark, col2: EYE.eye, grad: [cx, cy - r * 0.6, cx, cy + r * 0.7], hard: 0.35, ink: "#021c10", inkW: 2.6 });
    P.fill(ell(cx, cy + r * 0.5, r * 0.62, r * 0.4), { ...c, col: [0.45 * glow, 1.5 * glow, 0.6 * glow], soft: 3 });
    P.fill(ell(cx, cy, 4.6 * f.pupil, 11 * f.pupil + 1), { ...c, col: "#010a05" });
    P.fill(ell(cx - 6, cy - 6, 4.4, 4.4), { ...c, col: [2.2, 2.3, 2] });
    P.fill(ell(cx + 6, cy + 6, 2, 2), { ...c, col: [1.6, 2, 1.6] });
    if (glow > 1) P.fill(ell(cx, cy, 30, 20), { z: 14, col: [0.03 * glow, 0.2 * glow, 0.08 * glow], add: 1, soft: 16, wob: 0 });
    // kohl: the heavy lid line, its wing toward the temple, the thin lower line with a tail from the inner corner
    const top = m([[...OUT, 1], ...lid, [...IN, 1]]);
    P.line(top, [6, 9.5, 8.5, 6, 3], INK, sk);
    P.fill(m([[534, 184, 1], [512, 178], [492, 162, 1], [516, 168], [545, 172]]), { ...sk, col: INK });
    P.line(m([[528, 189], [546, 204], [567, 214], [592, 217], [615, 209]]), [1, 3.4, 4.4, 4, 3], INK, sk);
    P.line(m([[611, 210], [620, 222], [621, 236]]), [3.4, 2.2, 0], INK, sk);
    P.line(m([[532, 196], [515, 196], [502, 190]]), [3.4, 2.4, 0], INK, sk);
    if (lidT > 0.2) P.line(m([[540, 172], [568, 166], [598, 181]]), [0, 2.4, 0], INK, sk);
    const up = f.up[side];
    P.line(m([[522, 170 - up * 0.4], [546, 158 - up], [574, 159 - up], [604, 170 - up * 0.3 + f.tilt]]), [0.6, 8, 9.5, 2], INK, { z: 16 });
  }
}
// the small extras of the mouth: a one-sided smirk when bored, the wide open shout
function mouth(P, expression) {
  if (expression === "calm") { P.line([[700, 290], [717, 283], [726, 272]], [2, 3.4, 0], INK, { z: 27 }); P.line([[716, 292], [727, 287]], [0, 2.2, 0], INK, { z: 27 }); }
  if (expression !== "shout") return;
  const maw = [[564, 283, 1], [590, 296], [614, 296], [640, 290, 1], [666, 296], [690, 296], [716, 283, 1], [712, 316], [690, 350], [640, 366], [590, 350], [568, 316]];
  const C = { z: 26, clip: maw };
  P.fill(maw, { z: 26, col: "#2a0b10", col2: "#100306", grad: [640, 360, 640, 290], ink: INK, inkW: 4 });
  P.fill([[592, 350], [608, 326], [640, 336], [672, 326], [690, 350], [660, 372], [620, 372]], { ...C, col: "#a8404c", col2: "#6d2030", grad: [640, 330, 640, 364], ink: "#3a0c14", inkW: 2 });
  P.line([[640, 338], [640, 352], [640, 362]], [0, 2.6, 0], "#4a101c", C);
  const tooth = (x, y, w, h) => P.fill([[x - w, y, 1], [x + w, y, 1], [x + w * 0.5, y + h * 0.6], [x, y + h, 1], [x - w * 0.5, y + h * 0.6]], { ...C, col: "#efe8d8", ink: "#2a1a18", inkW: 1.8, wob: 0.2 });
  for (const s of [-1, 1]) {
    tooth(640 + s * 9, 289, 8.5, 14); tooth(640 + s * 26, 292, 8.5, 14); tooth(640 + s * 45, 292, 9, 31); tooth(640 + s * 62, 289, 7, 13);
    tooth(640 + s * 10, 363, 8, -12); tooth(640 + s * 27, 357, 7.5, -13); tooth(640 + s * 44, 351, 7, -24);
  }
  P.line([[622, 378], [640, 382], [658, 378]], [0, 3, 0], INK, { z: 26 });
}
function hoops(P, { t = 0, wind = 1, glow = 1 }) {
  for (const [i, x] of [494, 786].entries()) {
    const s = sway(t, wind, i + 4, 2), r = ell(x + s, 282, 24, 28, 0, 22);
    r.push(r[0], r[1]);
    P.line(r, [12, 12], INK, { z: 6 }); P.line(r, [7, 7], GOLD.base, { z: 6 }); P.line(r.slice(10, 17), [0, 3, 0], GOLD.hi, { z: 6 });
    key(P, { x: x + s * 1.5, y: 322, len: 58, ang: s * 0.03, kind: 1, glow: 0.3 * glow });
  }
}

// ---- the whole head: hair and cloth behind, the seal, the face, the turban. In the sheet's coordinates (crown y 96, chin y 392) ---
export function head(P, o = {}) {
  const { t = 0, expression = "calm", glow, rim = RIM, open = 1 } = o, f = FACE[expression], g = glow ?? f.glow;
  const q = { ...o, t, rim, glow: g };
  P.with(turn(o), () => {
    turbanTail(P, q);
    hairBack(P, q);
    // open 0 to the shared head: its eyes shut, HOARD's own are painted over them
    sealHead(P, { t, open: 0.02, grin: f.grin, four: false, brow: -12, rim, pal: {} });
    P.line([[540, 187], [580, 202], [606, 210]], [8, 9, 7], "#8a8589", { z: 14 }); P.line([[740, 187], [700, 202], [674, 210]], [8, 9, 7], "#8a8589", { z: 14 });
    // the turban's shadow across the brow
    P.fill([[490, 130], [650, 96], [800, 130], [792, 196], [750, 170], [704, 148], [650, 136], [590, 144], [542, 166], [500, 204]], { z: 8, clip: SKULL, col: "#1c2a2c", a1: 0.62 });
    eyes(P, f, { open, glow: g });
    mouth(P, expression);
    sideLocks(P, q);
    hoops(P, q);
    turban(P, q);
  });
}

// ---- the figure ----------------------------------------------------------------------------------------------------------------------
const HEADK = 1.12;
const POSE = { calm: "prop", power: "snap", shout: "snap" };
// arm: "prop" (cheek on fist) | "ready" (fingers poised) | "snap" (just snapped). Default follows the expression.
function body(P, o, full) {
  const q = { rim: RIM, t: 0, wind: 1, ...o };
  q.expression ??= "calm";
  q.arm ??= POSE[q.expression];
  robeBack(P, { ...q, full });
  neck(P, q);
  if (full) lap(P, q);
  torso(P, q);
  sash(P, q);
  // the bored head lolls onto the fist
  P.with((x, y) => [640 + (x - 640) * HEADK, 410 + (y - 410) * HEADK, HEADK], () => head(P, { ...q, roll: q.roll ?? (q.arm === "prop" ? -0.09 : 0), dx: q.dx ?? (q.arm === "prop" ? -4 : 0) }));
  collar(P, q);
  armRest(P, q);
  armUp(P, q);
}
// head, chest and arms, in the sheet's coordinates: frame it with the camera (zoom 1, y 300 holds feather to chest)
export const bust = (P, o = {}) => body(P, o, false);

// a painter whose ink, rims and soft edges shrink with the figure, so a small HOARD is not a black blot
function scaled(P, k) {
  const w = Math.min(1.3, k ** 0.75);
  return {
    fill: (p, o = {}) => P.fill(p, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), inkW: (o.inkW ?? 0) * w, rimW: (o.rimW ?? 4) * Math.max(w, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    line: (p, wd, col, o = {}) => P.line(p, wd, col, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    with: (fn, draw) => P.with(fn, draw),
  };
}
export const FIGURE = { cx: 596, cy: 526, h: 1420 }; // the box of the seated figure in head coordinates
// head coordinates -> sheet, for a figure h sheet px tall whose middle is at (x, y). mirror: face the other way
export const place = ({ x = 640, y = 360, h = 660, mirror = false } = {}) => { const k = h / FIGURE.h; return (px, py) => [x + (px - FIGURE.cx) * k * (mirror ? -1 : 1), y + (py - FIGURE.cy) * k, k]; };
export function figure(P, o = {}) {
  const k = (o.h ?? 660) / FIGURE.h, t = o.t ?? 0, y = (o.y ?? 360) + Math.sin(t * 1.3) * 10 * k;
  P.with(place({ ...o, y }), () => body(scaled(P, k), o, true));
}

// the whole seated figure as flat shapes in head coordinates, for silhouettes: P.with(place(...), ...) puts it on the sheet
// the head shapes carry the same enlargement as the drawn head
const big = (q) => q.map(([x, y]) => [640 + (x - 640) * HEADK, 410 + (y - 410) * HEADK]);
export const SILHOUETTE = [
  big(WRAP),
  big(limb([[652, 66, 10], [646, 0, 46], [660, -60, 66], [702, -110, 54], [766, -130, 30], [836, -112, 2]])),
  big([[500, 180], [780, 180], [860, 300], [1000, 372], [850, 430], [900, 505], [760, 470], [640, 420], [480, 470], [420, 510], [466, 300]]),
  [[566, 414], [452, 456], [360, 530], [300, 560], [296, 430], [320, 280], [262, 250], [210, 290], [224, 430], [184, 610], [130, 880], [250, 820], [340, 720], [300, 800], [6, 896], [90, 975], [250, 985], [90, 1070], [260, 1105], [430, 1040], [296, 1150], [418, 1140], [590, 990], [780, 934], [960, 996], [962, 1168], [992, 1230], [1112, 1200], [1108, 1096], [1184, 866], [1150, 808], [1120, 880], [1100, 740], [944, 610], [850, 500], [714, 414]],
];
export { turn, CX, hash, xf };
