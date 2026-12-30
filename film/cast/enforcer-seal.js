// The enforcer seal of u-sameworld: black hair over one eye, black suit, loose tie, the tide gun and the ring of its sight.
// On seal-head.js's sheet (head centre x = 640, crown 105, chin 360). One hard light: the gun's core, on the viewer's left.
import { blade, INK, muzzle, sober } from "./instinct-seal.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";
import { mix } from "../painter.js";

const sides = [(p) => p, flip];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
const FUR = { fur: "#83858c", dark: "#565866", light: "#b0b2b7", pale: "#e4ded6" };
export const TEAL = "#8ff6e6", WARM = "#ffb257";
const TEAL2 = "#2f9fa8", NIGHT = "#060a16";
// hair: lit, body, shade, deep, gleam
export const BLACK = ["#27344a", "#10151f", "#080a12", "#040509", "#9df0e2"];
export const oval = (x, y, rx, ry = rx, n = 20, a = 0) => Array.from({ length: n }, (_, i) => { const q = (i / n) * 6.2832, c = Math.cos(a), s = Math.sin(a), u = rx * Math.cos(q), v = ry * Math.sin(q); return [x + u * c - v * s, y + u * s + v * c]; });
const drop = (P, x, y, r, z) => { P.fill([[x, y - r * 2.4, 1], [x + r, y], [x, y + r], [x - r, y]], { z, col: "#e6fffc", col2: "#4f9ca6", grad: [x - r, y - r, x + r, y + r], hard: 0.6, ink: INK, inkW: 1, a1: 0.95, wob: 0 }); };

// ---- suit, white shirt, loosened tie ---------------------------------------------------------------------------------------------
const JACKET = [[640, 392], [552, 384], [486, 424], [360, 462], [252, 516], [190, 610], [156, 800], [1124, 800], [1092, 604], [1026, 516], [914, 466], [792, 424], [728, 384]];
export function suit(P) {
  P.fill(JACKET, { col: "#141926", col2: "#05070c", grad: [380, 430, 780, 640], hard: 0.55, jag: 8, tex: 0.22, ink: INK, inkW: 5 });
  const far = { clip: JACKET, wob: 0 };
  P.fill([[724, 386], [800, 422], [916, 468], [1026, 522], [1086, 604], [1100, 720], [1010, 660], [962, 570], [874, 530], [792, 494]], { ...far, col: "#3a465f", col2: "#1d2538", grad: [800, 420, 1060, 660], hard: 0.6, tex: 0.2 });
  for (const q of [[[872, 494], [858, 590], [884, 720]], [[962, 548], [1012, 626], [1004, 740]], [[796, 610], [856, 664], [940, 676]]]) {
    P.line(q, [0, 13, 0], "#04060b", far);
    P.line(q.map(([x, y]) => [x - 10, y - 3]), [0, 4, 0], "#5a6886", far);
  }
  // the one light along the near shoulder, the window's on the far one
  P.line([[552, 388], [486, 426], [360, 464], [254, 518], [194, 608], [168, 720]], [0, 11, 12, 10, 6, 0], TEAL, { a1: 0.95 });
  P.line([[732, 390], [792, 428], [912, 470], [1022, 520], [1086, 602]], [0, 4, 5, 4, 0], WARM, { a1: 0.8 });
  for (const [q, w, c] of [[[[356, 520], [330, 610], [352, 720]], 9, TEAL2], [[[446, 540], [430, 620], [462, 720]], 6, TEAL2], [[[910, 520], [944, 620], [930, 740]], 9, "#1c2436"], [[[840, 560], [822, 660], [850, 760]], 6, "#1c2436"]]) P.line(q, [0, w, 0], c, { a1: 0.6 });
  // the shirt, and the seal's cream throat in its open collar
  const shirt = [[548, 372], [640, 400], [734, 372], [760, 462], [712, 610], [690, 800], [588, 800], [566, 610], [520, 462]];
  P.fill(shirt, { col: "#f1f6f4", col2: "#56687f", grad: [570, 430, 730, 560], hard: 0.62, jag: 8, ink: INK, inkW: 4 });
  P.fill([[532, 346], [640, 372], [748, 346], [740, 396], [700, 434], [652, 492, 1], [596, 436], [540, 398]], { col: "#626772", col2: "#1b1d2b", grad: [574, 400, 700, 442], hard: 0.6, ink: INK, inkW: 4 });
  P.fill([[592, 388], [650, 398], [660, 440], [646, 484, 1], [608, 436]], { col: "#aaa8aa", col2: "#3a3a4c", grad: [600, 400, 672, 452], hard: 0.6, soft: 1.5 });
  for (const q of [[[566, 402], [590, 424], [604, 446]], [[712, 398], [692, 420], [682, 444]]]) P.line(q, [0, 3, 0], INK, { a1: 0.6 });
  for (const q of [[[572, 500], [590, 580], [582, 690]], [[716, 470], [696, 540], [704, 620]], [[600, 620], [616, 680], [610, 760]]]) P.line(q, [0, 4, 0], "#64758c", { a1: 0.7 });
  // collar points, one of them turned out
  for (const [k, q] of [[[548, 366, 1], [582, 382], [622, 486, 1], [574, 470], [514, 510, 1], [522, 424]], [[732, 366, 1], [704, 386], [686, 462, 1], [724, 456], [782, 476, 1], [752, 416]]].entries())
    P.fill(q, { col: k ? "#a9bbcb" : "#ffffff", col2: k ? "#3c4a62" : "#9fb6c4", grad: k ? [700, 390, 750, 480] : [540, 390, 620, 500], hard: 0.6, ink: INK, inkW: 4 });
  // the tie, slack: two straps down to a knot that hangs low and off centre
  P.fill(oval(646, 462, 4.5), { col: "#8493a6", ink: INK, inkW: 2 });
  const strap = { col: "#2b6a74", col2: "#0e2a34", grad: [600, 440, 700, 540], hard: 0.6, ink: INK, inkW: 4 };
  P.fill([[590, 428, 1], [610, 422, 1], [672, 528, 1], [650, 540, 1]], strap);
  P.fill([[690, 418, 1], [710, 426, 1], [708, 532, 1], [686, 528, 1]], strap);
  P.with((x, y) => [x + 24, y + 36], () => {
    P.fill([[636, 530, 1], [680, 530, 1], [722, 640], [752, 800, 1], [670, 800, 1], [644, 650]], { col: "#2b6a74", col2: "#0a1c26", grad: [640, 560, 720, 700], hard: 0.6, ink: INK, inkW: 5 });
    P.fill([[622, 486, 1], [694, 498, 1], [682, 530], [662, 546, 1], [636, 532]], { col: "#45939c", col2: "#10303a", grad: [624, 486, 682, 546], hard: 0.6, ink: INK, inkW: 5 });
    P.line([[628, 490], [658, 498], [690, 500]], [3, 5, 3], TEAL, { a1: 0.9 });
    for (const [y, x] of [[598, 654], [656, 668], [716, 690]]) P.line([[x, y], [x + 42, y - 24]], [8, 8], "#8fd8d4", { a1: 0.6 });
  });
  // lapels, notched
  for (const [k, q] of [[[546, 372, 1], [540, 440], [574, 540], [640, 724, 1], [556, 668], [470, 552, 1], [512, 530], [462, 494, 1], [506, 414]], [[734, 372, 1], [748, 446], [724, 560], [662, 730, 1], [748, 664], [826, 536, 1], [786, 520], [830, 480, 1], [780, 412]]].entries()) {
    P.fill(q, { col: k ? "#2a344c" : "#232c3e", col2: "#05070d", grad: k ? [740, 390, 780, 640] : [500, 420, 610, 640], hard: 0.6, tex: 0.2, ink: INK, inkW: 5 });
    P.line(q.slice(0, 4).map(([x, y]) => [x, y]), [2, 6, 5, 0], k ? "#27405a" : TEAL, { a1: 0.9 });
  }
  P.line([[462, 494], [506, 414], [546, 374]], [0, 4, 0], TEAL, { a1: 0.9 });
  P.line([[830, 480], [786, 520], [826, 536]], [4, 6, 3], INK, { step: 40 });
  P.line([[834, 476], [793, 517], [828, 531]], [1.5, 2.6, 1], "#8d9ab8", { step: 40 });
  // the lapel pin: two linked rings
  for (const x of [766, 786]) P.line([...oval(x, 556, 14), oval(x, 556, 14)[0]], [4.6, 4.6], "#e9c878", { wob: 0 });
  for (let i = 0; i < 16; i++) drop(P, 850 + 190 * hash(i + 41), 500 + 190 * hash(i + 77) + 40 * hash(i + 5), 2.6 + 3 * hash(i + 13) ** 2, 0);
  for (let i = 0; i < 26; i++) { const x = 230 + 260 * hash(i + 3) + (i > 17 ? 520 : 0), y = 500 + 180 * hash(i + 9) - (i > 17 ? 20 : 0); drop(P, x, y, 2 + 1.6 * hash(i), 0); }
}

// ---- eyes: tired, grey, heavy-lidded ----------------------------------------------------------------------------------------------
export function eyes(P, { open = 1, look = [0, 0] } = {}) {
  for (const [k, m] of sides.entries()) {
    const c = m([[576, 204]])[0], e = [c[0] + look[0], c[1] + look[1] + 1];
    const top = [[530, 192, 1], [552, mix(208, 196.5, open)], [584, mix(215, 201, open)], [620, 209, 1]];
    const shape = m([...top, [600, 221], [574, 223], [548, 214]]);
    P.fill(m(oval(578, 205, 52, 32)), { z: 12, col: "#262836", a1: 0.65, soft: 9 });
    if (open < 0.12) {
      P.fill(m([[530, 192, 1], [556, 186], [592, 194], [620, 209, 1], [600, 221], [574, 221], [548, 210]]), { z: 14, col: k ? "#5a5b68" : "#a3a5ac", col2: "#3a3a48", grad: [c[0], 222, c[0], 188], hard: 0.6, ink: INK, inkW: 1.4 });
      P.line(m([[531, 194], [552, 210], [576, 218], [602, 217], [620, 209]]), [1.6, 6, 7.6, 5.6, 2], INK, { z: 15, wob: 0.2 });
      P.line(m([[544, 193], [570, 191], [598, 198]]), [0, 2.4, 0], INK, { z: 15, a1: 0.75 });
    } else {
      P.fill(shape, { z: 14, col: k ? "#69737f" : "#eef4f2", col2: "#56636f", grad: [c[0], 216, c[0], 192], hard: 0.5, ink: INK, inkW: 2.4, wob: 0.2 });
      const cl = { z: 14, clip: shape, wob: 0 };
      P.fill(oval(e[0], e[1], 14, 15), { ...cl, col: "#a9bcc6", col2: "#323e4c", grad: [e[0], e[1] + 12, e[0], e[1] - 9], hard: 0.3, ink: "#0b1018", inkW: 3.4 });
      P.fill(oval(e[0], e[1] - 1, 5, 6), { ...cl, col: "#05070c" });
      if (!k) { P.fill(oval(e[0] - 6, e[1] - 2.5, 3.8, 3.2), { ...cl, col: [1.5, 2.2, 2.1] }); P.fill(oval(e[0] + 6, e[1] + 5, 2, 1.6), { ...cl, col: [0.7, 1.2, 1.15] }); }
      P.fill(m([[530, 192, 1], [552, 178], [590, 182], [620, 209, 1], ...top.slice(1, 3).reverse()]), { z: 15, col: k ? "#474856" : "#8b8d96", col2: "#3a3b49", grad: [c[0], 204, c[0], 182], hard: 0.5 });
      P.line(m(top), [2.4, 7, 8, 2.6], INK, { z: 15, wob: 0.2 });
      P.line(m([[546, 185], [576, 183], [604, 195]]), [0, 2.2, 0], INK, { z: 15, a1: 0.8 });
      P.line(m([[550, 218], [574, 227], [600, 226], [614, 216]]), [0, 2.4, 2, 0], INK, { z: 15, a1: 0.9 });
    }
    P.fill(m([[545, 225], [574, 231], [603, 222], [598, 241], [573, 248], [551, 241]]), { z: 14, col: "#322a46", a1: 0.62, soft: 4 });
    // two creases of no sleep, and a level black brow
    P.line(m([[544, 233], [570, 244], [602, 238]]), [0, 2.2, 0], INK, { z: 15, a1: 0.6 });
    P.line(m([[556, 247], [576, 252], [594, 248]]), [0, 1.6, 0], INK, { z: 15, a1: 0.4 });
    P.fill(m([[518, 172, 1], [560, 170], [598, 178], [628, 187, 1], [594, 190], [556, 183], [524, 184]]), { z: 17, col: "#1c2130", col2: "#08090f", grad: [570, 172, 570, 190], hard: 0.8, ink: INK, inkW: 2.4 });
  }
}

// ---- hair -------------------------------------------------------------------------------------------------------------------------
const lock = (P, list, o) => list.forEach((b, i) => blade(P, b, { ...o, i: i + (o.seed ?? 0), pal: BLACK, ink: 3.8 }));
const FAR = [[[690, 82], [806, 270], 62, -18], [[640, 66], [796, 214], 84, -34], [[594, 72], [668, 208], 62, -18], [[606, 66], [752, 262], 104, -30], [[598, 76], [712, 250], 100, -20], [[628, 70], [672, 236], 56, -8]];
const TIPS = [...FAR.filter((_, i) => i !== 2), [[584, 80], [500, 266], 56, 22], [[598, 70], [520, 188], 66, 22]];
// the light on the hair: one short hard stroke down the end of a lock, never an arc round the head
export function hairRim(P, col, a = 1, list = TIPS) {
  for (const [[x0, y0], [x1, y1], , bow] of list) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), at = (u) => [x0 + dx * u - (dy / L) * bow * Math.sin(Math.PI * u), y0 + dy * u + (dx / L) * bow * Math.sin(Math.PI * u)];
    P.line([at(0.6), at(0.76), at(0.91)], [0, 6, 0], col, { z: 26, a1: a, wob: 0 });
  }
}
export function hairBack(P, { t = 0 } = {}) {
  P.fill([[506, 268], [490, 160], [534, 80], [640, 40], [748, 80], [792, 164], [776, 276], [640, 200]], { z: -26, col: BLACK[2], ink: INK, inkW: 3 });
  lock(P, [[[534, 236], [462, 356], 68, -20], [[748, 236], [812, 356], 74, 20], [[524, 196], [434, 286], 76, 24], [[756, 196], [842, 272], 76, -20], [[532, 152], [440, 190], 78, 22], [[752, 150], [830, 184], 76, -22], [[564, 112], [486, 92], 72, -26], [[660, 92], [722, 38], 70, 28], [[718, 118], [814, 108], 74, 24]], { z: -20, t, wind: 0.6 });
}
export function hairFront(P, { t = 0 } = {}) {
  const cap = [[506, 188], [502, 120], [544, 68], [612, 42], [690, 46], [748, 76], [780, 130], [778, 196], [748, 138], [700, 116], [640, 112], [580, 112], [532, 140]];
  P.fill(cap, { z: 12, col: BLACK[0], col2: BLACK[1], grad: [560, 60, 690, 130], hard: 0.55, jag: 24, tex: 0.22 });
  const w = { t, wind: 0.5 };
  // tufts that will not lie down
  lock(P, [[[630, 74], [556, 40], 40, 18], [[660, 66], [640, 14], 30, -14], [[690, 78], [770, 46], 36, 16]], { ...w, z: 13, seed: 10 });
  // the near side stays clear of the eye
  lock(P, [[[584, 80], [500, 266], 56, 22], [[598, 70], [520, 188], 66, 22], [[614, 68], [566, 164], 54, 10]], { ...w, z: 18, seed: 20 });
  // the far side: one heavy sweep from the parting, down over the eye, on a solid mass so no skull shows between the locks
  P.fill([[622, 66], [716, 58], [776, 116], [792, 184], [774, 232, 1], [756, 200], [736, 246, 1], [716, 190], [686, 222, 1], [668, 168], [634, 186, 1], [630, 118]], { z: 21, col: BLACK[1], col2: BLACK[2], grad: [660, 80, 750, 210], hard: 0.5, tex: 0.2 });
  lock(P, FAR, { ...w, z: 22, seed: 30 });
  hairRim(P, BLACK[4], 0.9);
  for (const [x, y] of [[752, 262], [672, 236], [498, 258]]) drop(P, x, y + 10 + 46 * ((t * 0.5 + hash(x)) % 1), 3.6, 28);
}

// ---- the head ---------------------------------------------------------------------------------------------------------------------
const level = (x, y) => { const [a, b] = sober(...muzzle(x, y)), d = Math.abs(a - 640); return [a, b + 14 * Math.min(1, Math.max(0, (d - 28) / 48)) * Math.max(0, 1 - Math.abs(d - 90) / 45) * (b > 270 && b < 325 ? 1 : 0)]; };
export function head(P, o = {}) {
  const { t = 0, gunLit = true, lit } = o;
  hairBack(P, o);
  const Q = Object.create(P);
  Q.line = (q, w, col, f = {}) => P.line(q, w, f.z < 0 && q[0][0] > 640 && col !== "#17131a" ? "#3b3d4b" : col, f);
  P.with(level, () => sealHead(Q, { t, grin: 0, four: false, open: 0, low: 0, brow: -7, pal: FUR }));
  // one hard terminator down the brow, the bridge and round the far muzzle pad
  P.fill([[700, 90], [682, 160], [652, 196], [654, 232], [672, 254], [700, 262], [716, 286], [708, 314], [680, 336], [652, 366], [640, 400], [810, 400], [810, 90]], { z: 41, clip: FACE, col: NIGHT, a1: 0.7, wob: 0 });
  P.fill([[480, 90], [800, 90], [800, 176], [730, 162], [640, 168], [566, 176], [480, 200]], { z: 6, clip: FACE, col: NIGHT, a1: 0.6, soft: 2 });
  // one soft round shadow over the shared head's square jaw shade
  P.fill(oval(646, 372, 112, 58, 40), { z: 30, clip: FACE, col: "#4a5160", soft: 24, wob: 0 });
  // the near cheek and jaw take the gun's light: a broken rim on the outer edge, under the locks
  if (gunLit) {
    P.fill([[480, 244], [530, 250], [532, 288], [540, 318], [556, 346], [576, 366], [604, 386, 1], [566, 392], [480, 372]], { z: 30, clip: FACE, col: TEAL, a1: 0.45, wob: 0 });
    for (const q of [[[509, 256], [507, 286], [511, 316]], [[520, 336], [536, 353], [556, 370]]]) P.line(q, [0, 7, 0], "#dcfff8", { z: 30 });
  }
  P.line([[616, 214], [606, 234], [612, 246]], [0, 5, 0], "#c9fff4", { z: 40, a1: 0.85 });
  // one inked chin line, and short fur inside the jaw's shadow above it
  P.line([[556, 370], [586, 385], [640, 393], [690, 385], [724, 368]], [0, 3.2, 4.6, 3.2, 0], INK, { z: 40 });
  for (const [x, y, dx] of [[574, 357, -5], [590, 368, -4], [608, 374, -2], [668, 374, 3], [688, 366, 4], [704, 355, 5]])
    P.line([[x, y], [x + dx * 0.4, y + 6], [x + dx, y + 12]], [0, 2.2, 0], "#2b2e3c", { z: 40, a1: 0.8 });
  eyes(P, o);
  // whiskers long enough to hold the rain
  for (const [k, m] of sides.entries()) for (let i = 0; i < 3; i++) {
    const sw = 2 * Math.sin(t * 3 + i * 2 + k), tip = [486 - 14 * i + (i === 2 ? 30 : 0), 300 + 30 * i + sw];
    const q = m([[578, 268 + i * 9], [534, 262 + i * 13], tip]);
    P.line(q, [2.8, 2, 0.6], k ? "#8b97a6" : "#f4fffd", { z: 36, a1: k ? 0.8 : 1 });
    if (k ? i < 2 : i === 2) { const [ex, ey] = m([tip])[0]; drop(P, ex + (k ? -2 : 2), ey + 12, 4.6 - 0.6 * i, 37); }
  }
  drop(P, 478, 386 + 90 * ((t * 0.7) % 1), 4.2, 37);
  for (const [x, y, r] of [[640, 272, 3.2], [590, 372, 3]]) drop(P, x, y, r, 38);
  lit?.(P); // a shot's own light on the face: drawn here so the locks lie over it
  hairFront(P, o);
}

// ---- the tide gun: a heavy pistol, muzzle up, its two shell plates slid apart on cold light. x, y: the core; open 0..1 -----------
export function gun(P, x, y, { t = 0, s = 1, ang = 0, open = 1, ring = 1, paw = true, big = true, core = P } = {}) {
  const at = (u, v) => { const c = Math.cos(ang), n = Math.sin(ang); return [x + s * (u * c - v * n), y + s * (u * n + v * c)]; };
  const q = (pts) => pts.map(([u, v, k]) => [...at(u, v), ...(k ? [k] : [])]);
  const F = (pts, o) => P.fill(q(pts), { ink: INK, inkW: 5 * s, ...o });
  const L = (pts, w, col, o) => P.line(q(pts), w.map((v) => v * s), col, o);
  const steel = (pts, lit = "#394559", base = "#090c13", o) => F(pts, { col: lit, col2: base, grad: [...at(-70, -40), ...at(50, 30)], hard: 0.65, tex: 0.28, ...o });
  const holo = (v, rx, ry, a, front) => { for (let i = 0; i < 6; i++) { const a0 = t * (v < -60 ? 0.9 : -0.9) + i * 1.0472; if (Math.sin(a0 + 0.37) >= 0 === front) L([0, 0.25, 0.5, 0.75, 1].map((k) => [rx * Math.cos(a0 + k * 0.74), v + ry * Math.sin(a0 + k * 0.74)]), [2.4, 3.2, 2.4], TEAL, { a1: a, add: 0.5, wob: 0 }); } };
  P.fill(oval(...at(0, -50), 210 * s), { col: [0.05, 0.26 * (0.4 + 0.6 * open), 0.25 * (0.4 + 0.6 * open)], add: 1, soft: 180 * s, wob: 0 });
  if (ring > 0 && big) holo(-150, 120, 28, 0.55 * ring, false);
  if (paw) {
    F([[-150, 236], [-64, 250], [-30, 340], [-60, 620], [-330, 620], [-220, 340]], { col: "#1d2535", col2: "#06080e", grad: [...at(-220, 340), ...at(-60, 400)], hard: 0.55, tex: 0.25 });
    L([[-150, 244], [-214, 340], [-280, 480], [-316, 590]], [6, 9, 8, 0], TEAL, { a1: 0.9 });
    F([[-158, 224], [-58, 242], [-56, 284], [-176, 262]], { col: "#eef6f4", col2: "#566a80", grad: [...at(-150, 230), ...at(-60, 280)], hard: 0.6 });
  }
  // grip, raked away from the face; trigger in its guard
  L([[-44, 112], [8, 120], [18, 164], [-12, 192], [-62, 188]], [15, 15, 15, 15, 15], INK);
  L([[-44, 112], [6, 122], [15, 162], [-13, 189], [-60, 186]], [8, 8, 8, 8, 8], "#37455c");
  L([[-30, 112], [-24, 140], [-34, 158]], [11, 8, 3], "#0a0d14");
  steel([[-112, 92, 1], [-36, 100, 1], [-64, 182], [-84, 254, 1], [-104, 266], [-164, 248, 1], [-138, 170]], "#2b3447", "#070910");
  for (let i = 0; i < 6; i++) L([[-124 - 6 * i, 124 + 21 * i], [-60 - 5 * i, 138 + 21 * i]], [4, 4], "#03050a");
  L([[-110, 96], [-136, 172], [-160, 244]], [4, 5, 2], TEAL, { a1: 0.85 });
  // the core: a cold rod in the slot, ringed in dark
  core.fill(q([[-22, -172, 1], [22, -172, 1], [24, 44], [-24, 44]]), { col: "#a8fff0", col2: "#075662", grad: [...at(-6, -60), ...at(30, -60)], hard: 0.1, ink: INK, inkW: 3 * s });
  core.fill(q([[-6, -168], [5, -168], [6, 40], [-7, 40]]), { col: [1.1, 2, 1.9], soft: 7 * s, wob: 0 });
  for (let i = 0; i < 6; i++) steel([[-26, -148 + 34 * i], [26, -148 + 34 * i], [26, -137 + 34 * i], [-26, -137 + 34 * i]], "#2b3649", "#070a10", { inkW: 3 * s });
  // the two shell plates, slid apart and past each other
  const g = 6 + 22 * open;
  for (const m of [-1, 1]) {
    const dv = m * 14 * open, M = (pts) => pts.map(([u, v, k]) => [m * (u + g), v + dv, k]);
    steel(M([[2, -188, 1], [34, -196, 1], [58, -168, 1], [58, -132, 1], [70, -122, 1], [72, 16, 1], [56, 34, 1], [56, 56, 1], [8, 60, 1], [2, 30, 1]]), m < 0 ? "#56667c" : "#252e40");
    L(M([[6, -180], [6, 30]]), [6, 6], TEAL);
    L(M([[6, -188], [33, -194], [57, -167], [57, -133], [70, -121], [71, 14]]), [2, 4.4, 4, 3, 4, 0], m < 0 ? "#d6fff8" : "#7a5c40");
    L(M([[20, -170], [44, -156], [46, -116], [58, -104], [58, 8]]), [1.6, 2.4, 2.4, 2.4, 1], m < 0 ? "#8796ac" : "#46536a");
    for (let i = 0; i < 3; i++) { const v = -92 + 30 * i; F(M([[20, v, 1], [50, v - 14, 1], [50, v - 2, 1], [20, v + 12, 1]]), { col: "#05070c", inkW: 2 * s }); L(M([[23, v + 6], [47, v - 6]]), [3.6, 3.6], TEAL, { a1: 0.9 }); }
    for (const [u, v] of [[36, -178], [56, 22], [34, 46]]) P.fill(oval(...at(m * (u + g), v + dv), 5 * s), { col: "#9fb0c4", col2: "#1c2433", grad: [...at(m * (u + g) - 4, v - 4), ...at(m * (u + g) + 4, v + 4)], hard: 0.7, ink: INK, inkW: 2 * s });
  }
  // muzzle block between the plates and the heavy receiver under them, a wave cut in its side
  steel([[-18, -206, 1], [18, -206, 1], [24, -176, 1], [-24, -176, 1]], "#4a596f", "#0d111a");
  L([[-12, -204], [12, -204]], [5, 5], TEAL);
  steel([[-122, 56, 1], [-92, 42, 1], [70, 40, 1], [82, 72, 1], [62, 108, 1], [-30, 114], [-118, 98, 1]], "#414e64");
  L([[-88, 80], [-70, 68], [-52, 80], [-34, 68], [-16, 80], [2, 68], [20, 80], [38, 68], [54, 76]], [0, 5, 5, 5, 5, 5, 5, 5, 0], TEAL);
  L([[-118, 57], [-90, 45], [0, 45], [68, 43]], [2, 4, 4, 2], "#c3d8ec", { a1: 0.9 });
  steel([[-112, 42, 1], [-96, 18, 1], [-78, 22, 1], [-84, 43, 1]]);
  if (paw) {
    const fur = { col: "#bcc0c6", col2: "#40445a", grad: [...at(-150, 130), ...at(-40, 220)], hard: 0.5, tex: 0.3 };
    F([[-150, 252], [-182, 196], [-176, 146], [-140, 128], [-84, 134], [-56, 150], [-58, 168], [-96, 164], [-60, 180], [-58, 200], [-96, 196], [-66, 212], [-68, 232], [-100, 226], [-70, 244], [-86, 264], [-120, 258]], fur);
    for (const v of [166, 198, 228]) L([[-124, v - 6], [-92, v], [-64, v - 1]], [0, 4, 0], INK);
    L([[-150, 240], [-176, 192], [-170, 150], [-140, 132]], [0, 7, 7, 0], "#e6fffa");
  }
  if (ring > 0 && big) holo(-150, 120, 28, 0.95 * ring, true);
  steel([[-8, -220, 1], [8, -220, 1], [12, -204, 1], [-12, -204, 1]], "#8a7440", "#241c0c", { inkW: 3 * s });
  for (const u of [-12, 12]) { const o = q(oval(u, -235, 18, 18, 24)); o.push(o[0]); P.line(o, [11 * s, 11 * s], INK, { wob: 0 }); P.line(o, [5.5 * s, 5.5 * s], "#e9c878", { wob: 0 }); }
  P.line(q(oval(-12, -235, 18, 18, 24).slice(21).concat(oval(-12, -235, 18, 18, 24).slice(0, 4))), [5.5 * s, 5.5 * s], "#e9c878", { wob: 0 });
  for (let i = 0; i < 7; i++) drop(P, ...at(-72 - g + 2 * i, -120 + 25 * i + 14 * hash(i)), 3 * s * (0.6 + hash(i + 2)));
}

// ---- the sight: one flat ring with outer ticks, and a verdict word in a dark band on its upper arc. k: how far it has closed ----------
const LETTERS = {
  C: [[[0.95, 0.16], [0.68, 0], [0.28, 0], [0.02, 0.28], [0.02, 0.72], [0.28, 1], [0.68, 1], [0.95, 0.84]]],
  E: [[[0.9, 0], [0.06, 0], [0.06, 1], [0.9, 1]], [[0.06, 0.5], [0.72, 0.5]]], F: [[[0.9, 0], [0.06, 0], [0.06, 1]], [[0.06, 0.5], [0.72, 0.5]]],
  R: [[[0.06, 1], [0.06, 0], [0.68, 0], [0.94, 0.16], [0.94, 0.36], [0.68, 0.52], [0.06, 0.52]], [[0.5, 0.52], [0.96, 1]]],
  T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]], I: [[[0.5, 0], [0.5, 1]]],
  D: [[[0.06, 0], [0.06, 1], [0.6, 1], [0.95, 0.72], [0.95, 0.28], [0.6, 0], [0.06, 0]]],
  V: [[[0, 0], [0.5, 1], [1, 0]]], O: [[[0.3, 0], [0.7, 0], [0.98, 0.28], [0.98, 0.72], [0.7, 1], [0.3, 1], [0.02, 0.72], [0.02, 0.28], [0.3, 0]]],
  L: [[[0.08, 0], [0.08, 1], [0.92, 1]]], A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.66], [0.8, 0.66]]], N: [[[0.04, 1], [0.04, 0], [0.96, 1], [0.96, 0]]],
  U: [[[0.04, 0], [0.04, 0.72], [0.3, 1], [0.7, 1], [0.96, 0.72], [0.96, 0]]],
  S: [[[0.94, 0.14], [0.66, 0], [0.3, 0], [0.06, 0.16], [0.06, 0.34], [0.3, 0.5], [0.7, 0.5], [0.94, 0.66], [0.94, 0.84], [0.7, 1], [0.3, 1], [0.04, 0.86]]],
};
export function verdict(P, { x, y, rx, ry = rx, word = "", h = 20, t = 0, col = TEAL, ink = "#eafffa", w = 3, k = 1 }) {
  if (k <= 0) return;
  const at = (a, d = 0) => [x + (rx + d) * Math.cos(a), y + (ry + d) * Math.sin(a)];
  const arc = (a0, a1, d, n) => Array.from({ length: n + 1 }, (_, i) => at(a0 + ((a1 - a0) * i) / n, d));
  const up = -Math.PI / 2, ring = arc(up + Math.PI, up + Math.PI + 6.2832 * Math.min(1, k), 0, 72);
  const wd = [...word].map((c) => (c === "I" ? 0.2 : 0.62) * h), gap = 0.27 * h, tot = wd.reduce((a, b) => a + b + gap, -gap), shown = word && k > 0.9;
  const half = shown ? (tot / 2 + h * 0.6) / rx : 0, band = h * 0.8;
  P.line(ring, [w * 4, w * 4], col, { add: 1, soft: w * 2, a1: 0.14, wob: 0 });
  P.line(ring, [w, w], col, { wob: 0 });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 6.2832 + t * 0.6, u = Math.atan2(Math.sin(a - up), Math.cos(a - up));
    if (Math.abs(u) > half && ((((a - up - Math.PI) / 6.2832) % 1) + 1) % 1 <= k) P.line([at(a, w / 2 + 2), at(a, w / 2 + (i % 5 ? 8 : 15))], [w * 0.55, w * 0.55], col, { wob: 0 });
  }
  if (!shown) return;
  P.fill([...arc(up - half, up + half, band, 30), ...arc(up + half, up - half, -band, 30)], { col: "#021014", a1: 0.96, wob: 0 });
  for (const d of [band, -band]) P.line(arc(up - half, up + half, d, 30), [w * 0.7, w * 0.7], col, { wob: 0 });
  let u = -tot / 2;
  [...word].forEach((ch, i) => {
    for (const s of LETTERS[ch]) P.line(s.map(([a, b]) => [...at(up + (u + (ch === "I" ? (a - 0.5) * h * 0.62 + wd[i] / 2 : a * wd[i])) / rx, (0.5 - b) * h), 1]), [h * 0.16, h * 0.16], ink, { wob: 0 });
    u += wd[i] + gap;
  });
}

// the held pose: suit, turned head, the gun raised beside the muzzle, the ring round the open eye. sight: verdict()'s word, col, k, or null
export function bust(P, o = {}) {
  const { yaw = 0, pitch = -0.1, roll = 0.07, prop = true, gx = 404, gy = 356, sight = prop ? {} : null } = o;
  const hold = turn({ yaw, pitch, roll });
  suit(P, o);
  P.with(hold, () => head(P, o));
  if (prop) gun(P, gx, gy, { t: o.t, s: 1.02, ang: 0.04, big: !sight, ...o.gun });
  if (sight) { const [x, y] = hold(576 + (o.look?.[0] ?? 0), 207 + (o.look?.[1] ?? 0), 14); verdict(P, { x, y, rx: 80, ry: 78, t: o.t, h: 21, ...sight }); }
}
