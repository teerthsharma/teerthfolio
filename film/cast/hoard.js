// HOARD, the keeper of every key: the pup grown bored and rich. A wide round head on a stubby body with no neck, emerald turban
// wound with gold chain and one feather, kohl-lined round eyes with a green iris, flippers with rings, a tail where legs would be.
import { curve, mix, rgb } from "../painter.js";
import { both, hash } from "./seal-head.js";
import { ell, GEM, glint, GOLD, INK, key, limb, sharp } from "./hoard-keys.js";
import { armRest, armUp, collar, CREAM, ROBE, robeBack, sash, tail, torso } from "./hoard-body.js";

export const RIM = "#ffcf66";
export const EYE = { eye: "#14c46a", eyeDark: "#03311c" };
const FUR = { base: "#dcdee7", shade: "#a8adc1", lit: "#f8f9fc", deep: "#787d93" }; // near the pup's white
// expression -> the face: lid is how far the upper lid hangs, slant tips it in toward the nose, up lifts each brow (left, right)
const FACE = {
  calm: { lid: 0.46, slant: 0, glow: 0.8, up: [-3, 9], pupil: "round" },
  power: { lid: 0.1, slant: 0.24, glow: 1.6, up: [0, 0], pupil: "key" },
};
const sway = (t, wind, i, a) => a * wind * (Math.sin(t * 4.2 + i * 1.7) + 0.4 * Math.sin(t * 9 + i));
// a pup's head: round crown, widest at the whisker pads, the chin soft enough to spill over the collar
const SKULL = both([[640, 84], [712, 94], [770, 128], [808, 182], [826, 242], [852, 300], [860, 352], [832, 396], [774, 422], [708, 434], [640, 436]]);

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

// ---- the face -------------------------------------------------------------------------------------------------------------------
function eye(P, f, m, { open = 1, glow = 1, squint = 0 }) {
  const cx = 640 + m * 76, cy = 240, rx = 47, ry = 44;
  const lid = mix(1.02, f.lid + (m < 0 ? squint : 0), open);
  const lidY = (x) => cy - ry + lid * 2 * ry - f.slant * (x - cx) * m;
  const shape = ell(cx, cy, rx, ry, 0, 30).map(([x, y]) => [x, Math.max(y, Math.min(lidY(x), cy + ry - 4))]);
  const z = { z: 14 };
  P.fill(ell(cx + m * 10, cy - 24, 56, 28, m * 0.2, 20), { ...z, col: "#1d7a55", a1: 0.3, soft: 14, wob: 0 });
  if (lid < 0.97) {
    P.fill(shape, { ...z, col: "#fbf6e2", col2: "#b9c9ae", grad: [cx, cy + 12, cx, cy - 26], hard: 0.6, ink: INK, inkW: 3 });
    const x = cx - m * 4, y = cy + 6 + f.lid * 8, r = 35, c = { z: 14, clip: shape, wob: 0 };
    P.fill(ell(x, y, r, r * 1.04, 0, 30), { ...c, col: EYE.eyeDark, col2: EYE.eye, grad: [x, y - r * 0.6, x, y + r * 0.7], hard: 0.35, ink: "#021c10", inkW: 3 });
    P.fill(ell(x, y + r * 0.52, r * 0.66, r * 0.4), { ...c, col: [0.45 * glow, 1.5 * glow, 0.6 * glow], soft: 4 });
    for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, k = i % 2 ? 0.7 : 0.86; P.line([[x + r * 0.5 * Math.cos(a), y + r * 0.52 * Math.sin(a)], [x + r * k * Math.cos(a), y + r * k * Math.sin(a)]], [2.4, 0], [0.5 * glow, 1.2 * glow, 0.55 * glow], { ...c, a1: 0.65 }); }
    if (f.pupil === "key") {
      P.fill(sharp([[x - 4.5, y - 3], [x + 4.5, y - 3], [x + 10, y + 21], [x - 10, y + 21]]), { ...c, col: "#010a05" });
      P.fill(ell(x, y - 9, 11.5, 11.5), { ...c, col: "#010a05" });
    } else P.fill(ell(x, y + 1, 17, 19, 0, 20), { ...c, col: "#010a05" });
    P.fill(ell(x - 13, y - 12, 8.5, 9), { ...c, col: [2.2, 2.3, 2] });
    P.fill(ell(x + 13, y + 12, 4, 4), { ...c, col: [1.6, 2, 1.6] });
    if (glow > 1) P.fill(ell(x, y, 56, 38), { z: 14, col: [0.03 * glow, 0.2 * glow, 0.08 * glow], add: 1, soft: 28, wob: 0 });
  }
  // kohl: the heavy lid line and its wing toward the temple, the thin lower line
  const top = [-1, -0.6, 0, 0.6, 1].map((u) => { const x = cx + m * u * rx * 0.98; return [x, Math.max(cy - ry * Math.sqrt(1 - u * u * 0.94), Math.min(lidY(x), cy + ry - 4))]; });
  P.line(top, [7, 11, 12, 13, 9], INK, z);
  const [ex, ey] = top[4];
  P.fill([[ex - m * 12, ey - 5, 1], [ex + m * 20, ey - 8], [ex + m * 29, ey - 17, 1], [ex + m * 18, ey + 6], [ex - m * 6, ey + 10]], { ...z, col: INK });
  P.line([[cx - m * 30, cy + ry - 9], [cx, cy + ry + 2], [cx + m * 30, cy + ry - 8]], [1, 4, 2], INK, z);
  if (lid > 0.24) P.line([[cx - m * 34, cy - 30], [cx, cy - 41], [cx + m * 34, cy - 30]], [0, 2.6, 0], FUR.deep, z);
  const up = f.up[m < 0 ? 0 : 1];
  P.line([[cx + m * 44, 188 - up * 0.5], [cx + m * 6, 180 - up], [cx - m * 34, 188 - up * 0.4 + f.slant * 34]], [1, 10, 6], INK, { z: 16 });
}
// the pup's nose and mouth, large and low
function muzzle(Q, mood) {
  Q.with((x, y) => [640 + (x - 640) * 1.14, 322 + (y - 312) * 1.14, 1.14], () => face(Q, mood));
}
function face(P, mood) {
  const pad = both([[640, 296], [670, 284], [704, 292], [722, 318], [712, 348], [684, 362], [654, 356], [640, 348]]);
  P.fill(pad, { z: 26, col: CREAM.base, col2: CREAM.dark, grad: [640, 318, 640, 366], hard: 0.75, ink: INK, inkW: 2.6, tex: 0.25 });
  if (mood === "bored") P.line([[612, 340], [640, 337], [668, 340]], [1.5, 5, 1.5], INK, { z: 27 });
  else if (mood === "power") {
    P.fill([[604, 330, 1], [640, 340], [680, 322, 1], [666, 348], [640, 356], [618, 348]], { z: 27, col: "#3a1018", ink: INK, inkW: 3 });
    P.fill(sharp([[658, 335], [670, 330], [665, 346]]), { z: 27, col: "#fff8ea", ink: INK, inkW: 1.4, wob: 0 });
  } else P.line([[608, 332], [622, 344], [640, 334], [658, 344], [672, 332]], [1, 4.4, 3, 4.4, 1], INK, { z: 27 });
  P.line([[640, 312], [640, 324], [640, 334]], [3.4, 3, 2.4], INK, { z: 30 });
  const nose = both([[640, 283], [658, 284], [667, 293], [658, 305], [640, 314]]);
  P.fill(nose, { z: 40, col: "#2b2833", col2: "#50505e", grad: [640, 300, 640, 287], hard: 0.7, ink: INK, inkW: 3 });
  P.line([[627, 291], [636, 287], [650, 289]], [0, 3.4, 0], "#c4c8d8", { z: 40 });
  for (const m of [1, -1]) {
    for (const [u, v] of [[36, 316], [50, 322], [40, 332], [58, 336], [66, 320]]) P.fill(ell(640 + m * u, v, 2.4, 2.2), { z: 30, col: "#6a5a4c", wob: 0 });
    for (let i = 0; i < 3; i++) P.line([[640 + m * 62, 320 + i * 11], [640 + m * 130, 312 + i * 17], [640 + m * (206 - i * 6), 318 + i * 28]], [3.2, 2, 0], i === 1 ? "#ffffff" : INK, { z: 34, a1: 0.8 });
  }
}
function fur(P, rim) {
  P.fill(SKULL, { col: FUR.base, col2: FUR.shade, grad: [590, 270, 690, 400], hard: 0.82, jag: 14, ink: INK, inkW: 5, inkV: 0.9, tex: 0.22, rim, rimW: 9, rimDir: [0.85, -0.52] });
  const on = { clip: SKULL };
  P.fill(both([[640, 90], [560, 112], [500, 176], [478, 250], [530, 236], [580, 180], [640, 168]]), { ...on, col: FUR.lit, a1: 0.7, soft: 10 });
  P.fill([[880, 250], [826, 324], [790, 376], [710, 410], [640, 420], [640, 460], [880, 460]], { ...on, col: FUR.shade, soft: 1.5 });
  for (const m of [1, -1]) {
    P.fill(ell(640 + m * 150, 328, 42, 23, -m * 0.12, 20), { ...on, z: 8, col: "#f4899c", a1: 0.85, soft: 9, wob: 0 });
    for (let i = 0; i < 3; i++) { const x = 640 + m * (132 + i * 18); P.line([[x + 6, 320], [x - 4, 337]], [0, 3.4, 0], "#c84a66", { ...on, z: 9 }); }
  }
  for (let i = 0; i < 70; i++) {
    const a = hash(i + 3), b = hash(i + 71), x = 470 + 340 * a, y = 150 + 240 * b;
    if (Math.abs(x - 640) < 150 && y > 190 && y < 370) continue;
    P.line([[x, y], [x + (x - 640) * 0.03, y + 8], [x + (x - 640) * 0.07, y + 14]], [0, 2.2, 0], i % 3 ? FUR.lit : FUR.deep, { ...on, a1: 0.8 });
  }
}
// cheek: the near hoop rides higher, off the muzzle the fist has pushed
function hoops(P, { t = 0, wind = 1, glow = 1, cheek = 0, hoops: on = true }) {
  if (!on) return;
  for (const [i, x] of [462, 818].entries()) {
    const up = i ? 0 : cheek, s = sway(t, wind, i + 4, 2) - 16 * up, y = 300 - 48 * up, r = ell(x + s, y, 22, 26, 0, 22);
    r.push(r[0], r[1]);
    P.line(r, [12, 12], INK, { z: 6 }); P.line(r, [7, 7], GOLD.base, { z: 6 }); P.line(r.slice(10, 17), [0, 3, 0], GOLD.hi, { z: 6 });
    key(P, { x: x + s * 1.5, y: y + 38, len: 56, ang: s * 0.03, kind: 1, glow: 0.3 * glow });
  }
}
// the cheek resting on the knuckles: everything near the contact is pressed in and up
const squash = (k) => (x, y) => { const d = Math.hypot(x - 478, y - 366) / 150, a = d < 1 ? k * (1 - d * d) ** 2 : 0; return [x + a * 34, y - a * 30]; };

// ---- the whole head, in the sheet's coordinates (crown y 86, chin y 412). roll tips it; cheek 0..1 leans it on the flipper ------
export function head(P, o = {}) {
  const { t = 0, expression = "calm", glow, rim = RIM, open = 1, roll = 0, dx = 0, dy = 0, cheek = 0, mood = expression === "power" ? "power" : "cat" } = o;
  const f = FACE[expression], g = glow ?? f.glow, q = { ...o, t, rim, glow: g };
  const c = Math.cos(roll), s = Math.sin(roll);
  P.with((x, y) => [640 + (x - 640) * c - (y - 380) * s + dx, 380 + (x - 640) * s + (y - 380) * c + dy], () => {
    turbanTail(P, q);
    P.with(squash(cheek), () => {
      fur(P, rim);
      // the turban's shadow across the brow
      P.fill([[470, 130], [650, 96], [812, 130], [818, 214], [752, 180], [650, 156], [552, 182], [468, 216]], { z: 8, clip: SKULL, col: "#31405a", a1: 0.55 });
      for (const m of [-1, 1]) eye(P, f, m, { open, glow: g, squint: 0.2 * cheek });
      muzzle(P, mood);
    });
    hoops(P, q);
    turban(P, q);
  });
}

// ---- the head in profile, facing the screen's right, yawning (o.yawn 0..1) ------------------------------------------------------
const PROFILE = [[640, 90], [732, 98], [802, 144], [832, 212], [836, 250], [860, 266], [868, 302], [852, 336], [828, 348], [802, 382], [736, 408], [640, 414], [548, 398], [486, 344], [464, 262], [478, 178], [542, 112]];
export function profile(P, o = {}) {
  const { t = 0, rim = RIM, yawn = 0, roll = 0, glow = 1 } = o, c = Math.cos(roll), s = Math.sin(roll), q = { ...o, t, rim, glow };
  P.with((x, y) => [640 + (x - 640) * c - (y - 380) * s, 380 + (x - 640) * s + (y - 380) * c], () => {
    // the cloth's tail streams behind the head
    P.with((u, v) => [1320 - u, v], () => turbanTail(P, q));
    P.fill(PROFILE, { col: FUR.base, col2: FUR.shade, grad: [600, 280, 720, 420], hard: 0.82, jag: 14, ink: INK, inkW: 5, inkV: 0.9, tex: 0.22, rim, rimW: 11, rimDir: [0.95, -0.3] });
    const on = { clip: PROFILE };
    P.fill([[470, 300], [560, 380], [680, 402], [780, 372], [760, 430], [470, 430]], { ...on, col: FUR.shade });
    P.fill([[798, 270], [836, 256], [866, 270], [876, 306], [858, 340], [818, 350], [786, 326]], { ...on, col: CREAM.base, col2: CREAM.dark, grad: [830, 300, 840, 350], hard: 0.75, ink: INK, inkW: 2.4 });
    P.fill(ell(722, 312, 42, 23, -0.1, 20), { ...on, col: "#f4899c", a1: 0.85, soft: 9, wob: 0 });
    for (let i = 0; i < 3; i++) P.line([[712 + i * 18, 303], [702 + i * 18, 322]], [0, 3.4, 0], "#c84a66", on);
    if (yawn > 0.35) {
      P.line([[708, 232], [742, 248], [780, 230]], [3, 11, 4], INK, { z: 16 });
      for (const [x, y, u, v] of [[712, 235, 696, 250], [728, 243, 720, 260], [746, 247, 746, 265]]) P.line([[x, y], [u, v]], [6, 0], INK, { z: 16 });
    } else {
      const shape = ell(744, 234, 34, 36, 0, 24).map(([x, y]) => [x, Math.max(y, 232)]);
      P.fill(shape, { col: "#fbf6e2", ink: INK, inkW: 3 });
      P.fill(ell(752, 244, 24, 26), { clip: shape, col: EYE.eyeDark, col2: EYE.eye, grad: [752, 232, 752, 264], wob: 0 });
      P.fill(ell(756, 244, 11, 13), { clip: shape, col: "#010a05", wob: 0 });
      P.fill(ell(744, 236, 6, 6), { clip: shape, col: [2.2, 2.3, 2], wob: 0 });
      P.line([[706, 232], [744, 229], [780, 234]], [4, 13, 6], INK, { z: 16 });
      P.line([[708, 232], [688, 222], [678, 206]], [8, 5, 0], INK, { z: 16 });
    }
    P.line([[714, 188 - yawn * 8], [748, 174 - yawn * 10], [782, 188 - yawn * 6]], [1, 10, 4], INK, { z: 16 });
    // the yawn: a small round mouth
    if (yawn > 0.05) {
      const maw = ell(832, 340, 11 + 5 * yawn, 4 + 15 * yawn, -0.3, 20);
      P.fill(maw, { z: 20, col: "#3a0f18", col2: "#140408", grad: [832, 358, 832, 322], ink: INK, inkW: 4 });
      P.fill(ell(828, 344 + 11 * yawn, 12, 3 + 5 * yawn), { z: 22, clip: maw, col: "#d85a6c", wob: 0 });
    } else P.line([[802, 340], [816, 348], [832, 338], [846, 344], [856, 334]], [1, 4.4, 3, 4, 1], INK, { z: 27 });
    const nose = [[840, 262], [860, 258], [874, 270], [868, 287], [852, 294], [838, 280]];
    P.fill(nose, { z: 40, col: "#2b2833", col2: "#50505e", grad: [856, 290, 856, 260], hard: 0.7, ink: INK, inkW: 3 });
    P.line([[846, 265], [856, 263], [866, 269]], [0, 3.4, 0], "#c4c8d8", { z: 40 });
    for (let i = 0; i < 3; i++) P.line([[838, 302 + i * 10], [792, 298 + i * 19], [724 - i * 4, 312 + i * 34]], [3.2, 2.2, 0], i === 1 ? "#ffffff" : INK, { a1: 0.85 });
    for (const [u, v] of [[836, 298], [850, 310], [832, 316], [858, 322]]) P.fill(ell(u, v, 2.6, 2.4), { col: "#6a5a4c", wob: 0 });
    // a small ear fold, and the hoop hung through it
    P.fill([[540, 256, 1], [570, 244], [584, 262], [576, 280], [556, 280]], { col: FUR.shade, ink: INK, inkW: 3 });
    P.line([[556, 270], [566, 260], [572, 266]], [0, 3, 0], FUR.deep);
    const r = ell(564, 300, 19, 24, 0, 22); r.push(r[0], r[1]);
    P.line(r, [12, 12], INK); P.line(r, [7, 7], GOLD.base); P.line(r.slice(10, 17), [0, 3, 0], GOLD.hi);
    key(P, { x: 564 + sway(t, o.wind ?? 1, 3, 3), y: 338, len: 54, kind: 1, glow: 0.3 });
    // the turban, its brooch turned toward the face
    P.with((u, v) => [u < 640 ? u - 4 : 640 + (u - 640) * 0.92 + 14, v - 4], () => turban(P, q));
  });
}

function chin(P, { roll = 0, dx = 0, dy = 0 }) {
  const c = Math.cos(roll), s = Math.sin(roll), lip = [[512, 386], [540, 420], [584, 446], [640, 456], [696, 446], [740, 420], [768, 386]];
  P.with((x, y) => [640 + (x - 640) * c - (y - 380) * s + dx, 380 + (x - 640) * s + (y - 380) * c + dy], () => {
    P.fill([[512, 386, 1], ...lip.slice(1, -1), [768, 386, 1], [640, 392]], { col: FUR.base, col2: FUR.shade, grad: [590, 270, 690, 400], hard: 0.82, jag: 14, tex: 0.22 });
    P.line(lip, [2, 5, 5, 5, 5, 5, 2], INK);
  });
}

// A bust or figure is many painter points and a flush holds 262k: give each its own F.cels call, two at the very most.
// ---- the figure ----------------------------------------------------------------------------------------------------------------
// arm: "prop" (cheek on flipper) | "ready" | "snap" | "flick" | "point" | "twirl". side: the head in profile
function body(P, o) {
  const q = { rim: RIM, t: 0, wind: 1, ...o };
  q.cheek = (q.arm ?? "prop") === "prop" && q.expression !== "power" ? 1 : 0;
  q.expression ??= "calm";
  q.arm ??= q.expression === "power" ? "snap" : "prop";
  const bored = q.arm === "prop";
  robeBack(P, q);
  tail(P, q);
  torso(P, q);
  sash(P, q);
  if (q.side) profile(P, q);
  else head(P, { ...q, roll: q.roll ?? (bored ? -0.25 : 0), dx: q.dx ?? (bored ? -14 : 0), dy: q.dy ?? (bored ? 8 : 0), mood: q.mood ?? (bored ? "bored" : undefined) });
  if (!bored) {
    collar(P, q);
    if (!q.side) chin(P, q);
  }
  armRest(P, q);
  if (bored) {
    collar(P, q);
    armUp(P, q);
    // the cheek spills over the knuckles
    P.fill([[424, 380, 1], [448, 360], [490, 368], [532, 392, 1], [510, 402], [484, 394], [460, 408], [440, 400]], { col: FUR.base, col2: FUR.shade, grad: [460, 370, 476, 420] });
    P.line([[424, 382], [442, 402], [460, 408], [484, 394], [510, 402], [534, 392]], [1, 5, 5, 3, 4, 1], INK);
  } else armUp(P, q);
}
// head, chest and arms, in the sheet's coordinates: frame it with the camera
export const bust = (P, o = {}) => body(P, o);

// a painter whose ink, rims and soft edges shrink with the figure, so a small HOARD is not a black blot
function scaled(P, k) {
  const w = Math.min(1.3, k ** 0.75);
  return {
    fill: (p, o = {}) => P.fill(p, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), inkW: (o.inkW ?? 0) * w, rimW: (o.rimW ?? 4) * Math.max(w, k), shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    line: (p, wd, col, o = {}) => P.line(p, wd, col, { ...o, step: Math.max(o.step ?? 4, 2.2 / k), soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * w }),
    with: (fn, draw) => P.with(fn, draw),
  };
}
export const FIGURE = { cx: 700, cy: 350, h: 920 }; // the box of the seated figure in head coordinates
// head coordinates -> sheet, for a figure h sheet px tall whose middle is at (x, y). mirror: face the other way
export const place = ({ x = 640, y = 360, h = 660, mirror = false } = {}) => { const k = h / FIGURE.h; return (px, py) => [x + (px - FIGURE.cx) * k * (mirror ? -1 : 1), y + (py - FIGURE.cy) * k, k]; };
// seat: the tail swung down to one side, so that in a wide she sits side-saddle on air
export function figure(P, o = {}) {
  const k = (o.h ?? 660) / FIGURE.h, t = o.t ?? 0, y = (o.y ?? 360) + Math.sin(t * 1.3) * 16 * k;
  P.with(place({ ...o, y }), () => body(scaled(P, k), o));
}

// ---- the same drawing in other paint: gilt for the change, one flat ink for the impact frame ------------------------------------
export function tinted(P, tone) {
  const paint = (o) => { const q = { ...o }; for (const k of ["col2", "shade", "rim"]) if (q[k]) q[k] = tone(q[k]); if (q.inkW) q.ink = tone(q.ink ?? INK); return q; };
  return {
    fill: (p, o = {}) => P.fill(p, { ...paint(o), col: tone(o.col ?? "#000000") }),
    line: (p, w, col, o = {}) => P.line(p, w, tone(col), paint(o)),
    with: (fn, draw) => P.with(fn, draw),
  };
}
// cel steps of gold by the value of the colour underneath; m 0..1 how far gone to gold
const GILT = [[0.09, [0.23, 0.11, 0.01]], [0.19, [0.5, 0.28, 0.04]], [0.42, [0.8, 0.5, 0.08]], [0.72, [1.08, 0.78, 0.2]], [9, [1.28, 1.05, 0.45]]];
export const gilded = (m = 1) => (c) => { const a = rgb(c), v = 0.3 * a[0] + 0.6 * a[1] + 0.1 * a[2], g = GILT.find(([top]) => v < top)[1]; return a.map((x, i) => mix(x, g[i], m)); };

// ---- the pup as the plate shows it, in the plate's own pixels: crown, round head, two flippers ----------------------------------
export const PUPSIL = [[630, 436], [622, 418, 1], [638, 427, 1], [648, 413, 1], [659, 427, 1], [676, 418, 1], [668, 437], [684, 456], [686, 480], [678, 496], [688, 512], [694, 534, 1], [676, 528], [660, 510], [646, 516], [628, 511], [614, 503], [596, 508], [580, 500, 1], [594, 490], [611, 485], [612, 466], [618, 448]];
