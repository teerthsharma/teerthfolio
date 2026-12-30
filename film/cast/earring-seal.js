// Tanjiro worn by the seal: swept burgundy hair, the flame mark, the sun-card earrings, the checked haori and the black blade.
// One drawing on seal-head.js's sheet: head(P, o) turns, bust(P, o) wears the haori, held(P, o) is the pose with the blade raised.
import { smooth } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { blade, muzzle, sober } from "./instinct-seal.js";
import { flip, sealHead, SKULL, turn } from "./seal-head.js";

export const INK = "#120a16";
export const MOON = "#dcefff";
const FUR = { fur: "#948f99", dark: "#69646f", light: "#c6c0c6", pale: "#f2e7da" };
const HAIR = ["#5a1524", "#4a0f1f", "#2e0a16", "#1d050d", "#702032"];
const MASS = [[520, 232], [468, 250], [470, 156], [512, 84], [596, 34], [700, 22], [794, 54], [858, 132], [872, 236], [814, 304], [778, 228], [760, 150], [640, 110], [540, 150]];
const GREEN = { lit: "#27a87c", low: "#0d5446" }, BLACK = { lit: "#211d28", low: "#0b0910" };
const id = (p) => p, sides = [id, flip];
export const beat = (t) => 0.5 + 0.5 * Math.sin(t * 3.9 - 0.6);

function fur(P, t) {
  const fill = P.fill, line = P.line;
  P.fill = (q, f = {}) => (f.z === 14 ? null : fill.call(P, q, f.z === 8 ? { ...f, a1: 0.35 } : f));
  P.line = (q, w, c, f = {}) => ([10, 12, 14, 16, 18].includes(f.z) ? null : line.call(P, q, w, c, f));
  try { P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t, open: 0, low: 0, four: false, grin: 0, pal: { ...FUR, ink: INK, nose: "#2e2838" } })); } finally { P.fill = fill; P.line = line; }
}

function eye(P, m, { open, side, t }) {
  const q = (pts) => m(pts), cx = 576, cy = 206;
  // h: half shut. One heavy, nearly straight lid at L, thickest at the outer corner, a third of the iris under it
  const h = 1 - smooth(0.5, 0.62, open), L = 218 - 20 * Math.max(open, 0.42), sag = [-2.5, -3, -2.5, -0.5, 2];
  const low = [[610, 209], [601, 218], [584, 222], [564, 221], [551, 214], [545, 204]].map(([x, y]) => [x, mix(y, Math.max(y, L + 2), h)]);
  const top = [[545, 204, 1], [551, 189], [573, 182], [597, 189], [610, 209, 1]].map(([x, y, c], i) => [x, mix(i % 4 ? mix(y + 38, y, open) : y, L + sag[i], h), c]);
  if (open < 0.1) {
    P.line(q([[612, 208], [592, 219], [568, 223], [546, 219], [533, 212]]), [1.5, 7, 10, 8, 2], INK, { z: 15, wob: 0.2 });
    P.line(q([[602, 198], [574, 204], [546, 197]]), [0, 2.6, 0], INK, { z: 15, a1: 0.7 });
    return;
  }
  const shape = q([...top, ...low.slice(1, -1)]), on = { z: 14, clip: shape, wob: 0 }, c = q([[cx + 2, cy]])[0], mir = side ? -1 : 1;
  P.fill(shape, { z: 14, col: "#fbf2ee", col2: "#9d8fae", grad: [c[0], cy + 4, c[0], cy - 20], hard: 0.55, wob: 0.2 });
  const e = [c[0], mix(cy + 2, L + 4, h)];
  P.fill(oval(e[0], e[1], 20, 22), { ...on, col: "#a4303c", col2: "#1c0208", grad: [e[0], e[1] + 17, e[0], e[1] - 9], hard: 0.3, ink: "#1a0208", inkW: 5.4, inkV: 0.1 });
  P.fill(oval(e[0], e[1], 11.5, 12.5), { ...on, col: "#5e0a14", a1: 0.85 });
  P.fill(oval(e[0], e[1] - 1, 5.6, 7), { ...on, col: "#0e0104" });
  P.fill([[e[0] - 15, e[1] + 10], [e[0], e[1] + 20], [e[0] + 15, e[1] + 10], [e[0], e[1] + 15]], { ...on, col: [1.15, 0.36, 0.28], soft: 3 });
  P.fill(oval(e[0] + 7 * mir + (side ? 4 : 2), mix(e[1] - 7, L + 4.6, h), mix(5.6, 4.6, h), mix(5, 3.8, h)), { ...on, col: [1.8, 1.75, 1.7] });
  P.fill(oval(e[0] - 8, e[1] + 9, 2.4, 2.2), { ...on, col: [1.5, 1.3, 1.2], a1: 1 - h });
  P.fill([...q([[530, 150], [620, 150]]), ...q(top.slice(1, -1).map(([x, y]) => [x, y + 10])).reverse()], { ...on, col: "#20061c", a1: 0.5 });
  P.fill(oval(e[0], e[1], 42, 26), { z: 14, col: [0.14, 0.015, 0.008], add: 1, soft: 22, wob: 0, a1: 0.8 + 0.2 * Math.sin(t * 6) });
  const heavy = [[540.5, L - 0.5], [552, L - 3.4], [575, L - 3], [597, L - 1], [611, L + 2.5]];
  P.line(q(top.map(([x, y], i) => [mix(x, heavy[i][0], h), mix(y, heavy[i][1], h)])), [1.6, 5.6, 6.6, 5.6, 1.8].map((v, i) => mix(v, [7, 11.5, 9, 5.5, 1.6][i], h)), INK, { z: 15, wob: 0.2 });
  P.line(q([[546, 221], [564, 227], [588, 228], [602, 222]]), [0, 3, 2.6, 0], INK, { z: 15, a1: 0.8 });
}

const brows = (P) => { for (const m of sides) P.fill(m([[524, 180, 1], [544, 165], [574, 162], [600, 167], [620, 178, 1], [614, 187, 1], [592, 178], [568, 174], [544, 178]]), { z: 17, col: "#571426", col2: "#24050f", grad: [570, 164, 576, 188], hard: 0.7, ink: INK, inkW: 3 }); };

function snout(P, t, fire) {
  for (const [i, m] of sides.entries()) {
    const pad = m([[640, 268], [624, 252], [600, 246], [574, 256], [561, 278], [568, 299], [592, 312], [620, 310], [640, 295, 1]]);
    P.fill(pad, { z: 27, col: fire ? (i ? "#fff2da" : "#f2d6c0") : i ? "#fdf1e2" : "#8087a8", col2: fire ? (i ? "#e6bc98" : "#c4948a") : i ? "#c3b4be" : "#40476a", grad: [600 + 80 * i, 258, 610 + 60 * i, 312], hard: 0.55, jag: 8, tex: 0.3, ink: INK, inkW: 3 });
    for (const [x, y] of [[580, 272], [592, 270], [604, 274], [576, 284], [589, 283], [602, 287], [584, 295], [597, 297]]) P.fill(oval(...m([[x, y]])[0], 2.3, 2, 8), { z: 28, col: "#2c2238", wob: 0 });
  }
  const nose = [[640, 236], [624, 237], [613, 244], [614, 254], [626, 263], [640, 272], [654, 263], [666, 254], [667, 244], [656, 237]];
  P.fill(nose, { z: 40, col: "#1c1726", col2: "#4a4260", grad: [640, 262, 656, 236], hard: 0.55, ink: INK, inkW: 3.4, rim: "#bcd4ff", rimW: 6, rimDir: [0.7, -0.7] });
  P.line([[645, 243], [656, 242], [661, 247]], [0, 4, 0], "#e8f2ff", { z: 40 });
  for (const m of sides) P.fill(m([[621, 254, 1], [628, 251], [633, 256], [628, 261]]), { z: 40, col: "#07050b" });
  P.line([[640, 271], [640, 283], [640, 293]], [3, 2.6, 3], INK, { z: 30 });
  P.line([[611, 309], [624, 312], [640, 298], [656, 312], [669, 309]], [0, 3.6, 3.2, 3.6, 0], INK, { z: 30 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const wv = 2 * Math.sin(t * 3 + i), up = (9 - 2 * i) * beat(t), x = 640 + s * (58 - 5 * i + 4 * (i % 2)), y = 272 + i * 8;
    const q = [[x, y], [640 + s * (108 + 4 * i), y - 4 + 7 * i + wv - up * 0.5], [640 + s * (142 - 2 * i), y + 14 + 14 * i + wv * 2 - up * 1.3], [640 + s * (158 - 8 * i), y + 40 + 17 * i + wv * 2 - up * 2]];
    P.line(q, [4.2, 2.8, 1.8, 0], INK, { z: 36, a1: 0.9 }); P.line(q, [2, 1.4, 0.9, 0], s > 0 ? "#ffffff" : fire ? "#fff2d8" : "#b9c4f0", { z: 36 });
  }
}

// the mark: one tapering S on the bare forehead, dark red round an orange core; k 0 to 1 burns it in from below
export function mark(P, k = 1, t = 0, glow = 0) {
  if (k <= 0.01) return;
  const S = [[660, 126], [671, 129], [681, 121], [686, 107], [692, 94], [701, 86], [713, 88]];
  const yk = mix(146, 66, k), burn = [[600, yk, 1], [760, yk, 1], [760, 170, 1], [600, 170, 1]], on = { z: 17, clip: burn }, f = 0.85 + 0.15 * Math.sin(t * 9);
  P.with((x, y) => [686 + (x - 686) * 1.18, 128 + (y - 128) * 1.18, 1.18], () => {
  P.fill(oval(688, 106, 58 + 50 * glow, 46 + 40 * glow), { z: 17, col: [(0.26 + 0.5 * glow) * f, (0.05 + 0.14 * glow) * f, 0.02], add: 1, soft: 34 + 30 * glow, wob: 0, a1: k });
  P.line(S, [3, 13, 19, 21, 18, 13, 1.5], "#22030a", on);
  P.line(S, [0, 9, 14, 15.5, 13, 8.5, 0], "#9c101f", on);
  P.line(S, [0, 2.6, 5.4, 6.4, 5, 2.4, 0], [1.3 + glow, 0.46 + 0.5 * glow, 0.1 + 0.2 * glow], on);
  });
}

// swept up off the brow and back to the right, long points streaming off the back of the head
const BACK = [[[546, 244], [496, 346], 44, 12], [[540, 196], [478, 292], 62, 16], [[600, 92], [790, -12], 118, -30], [[680, 92], [916, 26], 128, -42], [[724, 118], [994, 92], 130, -42], [[742, 152], [1002, 188], 118, -34], [[752, 190], [964, 274], 100, -28], [[752, 226], [900, 344], 76, -18], [[742, 252], [826, 388], 50, -10]];
const FRONT = [[[546, 162], [640, 30], 66, -24], [[574, 96], [770, -4], 92, -30], [[628, 50], [862, 18], 84, -26], [[700, 46], [926, 70], 80, -30], [[742, 80], [932, 148], 70, -26], [[760, 126], [900, 234], 54, -18]];
const TAPER = [0, 4, 5]; // the locks whose roots show on the brow: they start in a point, not a stump
const SIDE = [[[532, 140], [496, 262], 40, 16], [[766, 150], [808, 262], 34, -14]];
const CAP = [[505, 204, 1], [500, 130], [534, 72], [600, 34], [696, 28], [774, 56], [806, 122], [800, 196, 1], [774, 204, 1], [764, 140, 1], [748, 84], [722, 54], [682, 44], [644, 54], [612, 74, 1], [600, 98], [574, 108, 1], [562, 130], [540, 146, 1], [520, 176]];
const BAND = [[544, 84, 1], [576, 52], [588, 64, 1], [624, 26], [632, 42, 1], [678, 16], [682, 32, 1], [734, 18], [730, 36, 1], [786, 38], [772, 50, 1], [818, 76, 1], [764, 58], [724, 46, 1], [680, 38], [640, 46, 1], [604, 60], [578, 82]];
const FORE = [[538, 164], [546, 116], [578, 82], [622, 58], [682, 46], [732, 62], [758, 102], [770, 164], [704, 180], [640, 172], [576, 180]];
const OVER = [...FORE.slice(0, 8), [775, 250], [768, 322], [720, 372], [640, 392], [560, 372], [512, 322], [505, 250], [515, 196]];
const locks = (P, list, o, z, ink = 3.6, rim) => list.forEach((b, i) => blade(P, b, { ...o, z, i: i + z, pal: HAIR, ink, rim, wind: o.wind ?? 0.6, leaf: list === FRONT && TAPER.includes(i) }));

export function earring(P, x, y, ang, { dim = 0, z = 0, k = 0.84 } = {}) {
  const c = Math.cos(ang) * k, s = Math.sin(ang) * k, at = (u, v, kk = 1) => [x + u * c - v * s, y + u * s + v * c, kk];
  P.line([at(0, -4), at(1, 12), at(0, 26)], [5, 4, 5], "#e0b85e", { z });
  const card = [at(-36, 24), at(36, 24), at(36, 172), at(-36, 172)];
  P.fill(card, { z, col: "#fff8e8", col2: "#e9c9a4", grad: [...at(0, 40).slice(0, 2), ...at(0, 110).slice(0, 2)], hard: 0.1, ink: INK, inkW: 8 });
  const on = { z, clip: card, wob: 0 }, sy = 108;
  P.line(Array.from({ length: 19 }, (_, i) => { const a = -1.5708 + (i / 18) * 3.1416; return at(Math.sin(a) * 45, sy - Math.cos(a) * 45); }), [7 * k, 7 * k], "#f0a878", on);
  P.fill(Array.from({ length: 14 }, (_, i) => { const a = -1.5708 + (i / 13) * 3.1416; return at(Math.sin(a) * 27, sy - Math.cos(a) * 27); }), { ...on, col: "#f4332a", col2: "#b00c18", grad: [...at(0, 82).slice(0, 2), ...at(0, sy).slice(0, 2)], hard: 0.55, ink: "#5a040c", inkW: 3 });
  P.fill([at(-40, sy), at(40, sy), at(40, 176), at(-40, 176)], { ...on, col: "#1f7a9c", col2: "#0c2c52", grad: [...at(0, sy).slice(0, 2), ...at(0, 170).slice(0, 2)], hard: 0.3, ink: INK, inkW: 3.4 });
  for (const [v, d] of [[sy + 17, 0], [sy + 36, 18], [sy + 55, 0]]) for (let i = -2; i <= 2; i++) { const u = i * 36 + d; P.line([at(u - 17, v + 5), at(u - 8, v - 6), at(u + 5, v - 8), at(u + 9, v - 1), at(u + 3, v + 1)], [0, 5, 5, 3, 0].map((w) => w * k), "#eefaff", on); }
  P.line([at(-30, 30), at(30, 30), at(30, 166), at(-30, 166), at(-30, 30)], [2.2, 2.2, 2.2, 2.2], INK, { z, a1: 0.7 });
  if (dim) P.fill(card, { z, col: "#141240", a1: dim });
}

export function head(P, o = {}) {
  const { t = 0, open = 0.62, burn = 1, swing = 0, key = 1, fire = false } = o, w = { t, wind: o.wind };
  P.with(turn(o), () => {
    P.fill(MASS, { z: -26, col: HAIR[1], col2: HAIR[2], grad: [760, 60, 500, 220], hard: 0.4, jag: 16, tex: 0.22, ink: INK, inkW: 3.4, rim: o.rim ?? "#7fa8f0", rimW: 7 });
    locks(P, BACK, w, -24, 3.6, o.rim ?? "#7fa8f0");
    fur(P, t);
    P.fill(FORE, { z: 1, col: FUR.fur, col2: FUR.light, grad: [610, 100, 750, 90], hard: 0.3, tex: 0.3, soft: 3 });
    for (let i = 0; i < 26; i++) { const x = 612 + 130 * ((i * 0.618) % 1), y = 70 + 78 * ((i * 0.381) % 1); P.line([[x, y], [x + 7, y - 6]], [1.4, 0], FUR.dark, { z: 1, a1: 0.7 }); }
    // one hard light: the moon stands behind on the right, the near side of the face is night
    P.fill([[596, 60], [622, 130], [612, 170], [634, 200], [622, 236], [650, 264], [640, 296], [664, 317], [712, 316], [744, 306], [704, 338], [650, 358], [624, 420], [440, 420], [440, 60]], { z: 2, clip: OVER, col: fire ? "#2c0828" : "#090d26", a1: 0.82 * key, wob: 0 });
    P.fill([[540, 90], [528, 180], [540, 240], [522, 300], [550, 396], [460, 400], [460, 90]], { z: 2, clip: SKULL, col: fire ? "#26041f" : "#080520", a1: 0.7 * key, soft: 3 });
    if (fire) {
      const edge = [[566, 114], [538, 140], [520, 176], [510, 212], [506, 270], [514, 324], [546, 360], [604, 391], [656, 392]];
      P.line(edge, [0, 12, 19, 21, 21, 20, 17, 12, 0], "#ff9a1c", { z: 4, clip: SKULL });
      P.line(edge, [0, 5, 8, 9, 9, 8, 7, 4, 0], "#ffe28a", { z: 4, clip: SKULL });
    } else {
      P.fill(flip([[540, 190], [506, 210], [500, 330], [552, 372], [600, 394], [560, 340], [530, 300], [528, 240]]), { z: 4, clip: SKULL, col: "#cfe6ff", a1: 0.62 * key, soft: 1.5 });
      P.line(flip([[566, 114], [538, 140], [520, 176], [510, 212], [506, 270], [514, 324], [558, 370], [620, 390]]), [0, 8, 12, 12, 11, 9, 6, 0], MOON, { z: 0, clip: SKULL });
      P.line([[566, 114], [534, 146], [518, 182], [506, 250], [514, 322], [552, 366]], [0, 3, 4, 4, 3, 0], "#5f8fe0", { z: 0, clip: SKULL });
      P.line([[522, 326], [562, 368], [640, 388], [718, 368], [758, 326]], [0, 14, 20, 14, 0], "#6f93d8", { z: 4, clip: SKULL, soft: 8, a1: 0.75 * key });
      P.fill([[534, 330], [590, 314], [640, 322], [690, 314], [748, 330], [722, 372], [640, 394], [556, 372]], { z: 5, clip: SKULL, col: "#7d86ac", col2: "#565e86", grad: [700, 330, 600, 390], hard: 0.3, a1: 0.55 * key, soft: 7 });
    }
    snout(P, t, fire);
    for (const m of sides) { const ex = m([[576, 206]])[0][0]; P.with((x, y) => [ex + (x - ex) * 1.14, 206 + (y - 206) * 1.14, 1.14], () => eye(P, m, { open, side: m === flip ? 1 : 0, t })); }
    brows(P);
    P.fill(CAP, { z: 12, col: HAIR[1], col2: HAIR[0], grad: [600, 150, 720, 50], hard: 0.45, jag: 14, tex: 0.24, ink: INK, inkW: 3 });
    for (let i = 0; i < 9; i++) { const x = 530 + 26 * i; P.line([[x - 10, 130 - 56 * Math.sin((i / 10) * 3.14)], [x + 30, 76 - 30 * Math.sin((i / 10) * 3.14)], [x + 84, 56]], [0, 2.6, 0], i % 3 ? HAIR[3] : HAIR[4], { z: 12, clip: CAP, a1: 0.8 }); }
    locks(P, FRONT, w, 13, 3.6, o.rim ?? "#ff6a70");
    locks(P, SIDE, w, 16, 3.2);
    P.fill(BAND, { z: 18, col: "#ee6a7c", col2: "#a82c44", grad: [690, 36, 690, 92], hard: 0.6, wob: 0.4 });
    mark(P, burn, t, o.glow ?? 0);
    earring(P, 500, 258, 0.2 + swing, { z: -2, dim: 0.22 * key });
    earring(P, 786, 258, 0.04 + swing * 0.9, { z: -2 });
  });
}

const drape = (x, y) => [x + 7 * Math.sin(y * 0.021 + x * 0.004), y + 11 * Math.sin(x * 0.019)];
export function checked(P, q, { s = 56, a = 0.12, ox = 0, oy = 0, z = 0, night = 0, rim, fold = [] } = {}) {
  P.with(drape, () => {
    P.fill(q, { z, col: GREEN.lit, col2: GREEN.low, grad: [700, 420, 560, 700], hard: 0.4, tex: 0.2 });
    const c = Math.cos(a), n = Math.sin(a), at = (u, v) => [ox + u * c - v * n, oy + u * n + v * c, 1];
    const local = q.map(([x, y]) => [(x - ox) * c + (y - oy) * n, -(x - ox) * n + (y - oy) * c]), us = local.map((p) => p[0]), vs = local.map((p) => p[1]);
    for (let i = Math.floor(Math.min(...us) / s) - 1; i <= Math.ceil(Math.max(...us) / s); i++) for (let j = Math.floor(Math.min(...vs) / s) - 1; j <= Math.ceil(Math.max(...vs) / s); j++) {
      if ((i + j) & 1) continue;
      P.fill([at(i * s, j * s), at((i + 1) * s, j * s), at((i + 1) * s, (j + 1) * s), at(i * s, (j + 1) * s)], { z, clip: q, col: BLACK.lit, col2: BLACK.low, grad: [700, 420, 560, 700], hard: 0.4, wob: 0.5 });
    }
    for (const f of fold) { P.line(f, [0, 30, 24, 0], "#04030c", { z, clip: q, a1: 0.42, soft: 3 }); P.line(f, [0, 5, 4, 0], INK, { z, clip: q }); }
    if (night) P.fill(q, { z, col: "#120c38", a1: night });
    P.line([...q, q[0]], [6, ...q.map(() => 6)], INK, { z });
    if (rim) P.line(q.slice(0, 5), [0, 7, 7, 6, 0], rim, { z, a1: 0.9 });
  });
}

const PANEL = [[566, 408], [506, 414], [404, 452], [322, 508], [282, 592], [262, 790], [548, 790], [562, 640], [590, 520]];
export function bust(P, o = {}) {
  P.fill([[548, 340], [732, 340], [756, 420], [790, 470], [640, 560], [490, 470], [524, 420]], { col: FUR.fur, col2: FUR.dark, grad: [700, 370, 580, 440], hard: 0.5, ink: INK, inkW: 4 });
  P.fill([[612, 372], [668, 372], [700, 450], [640, 540], [580, 450]], { col: FUR.pale, col2: FUR.light, grad: [660, 390, 610, 500], hard: 0.6 });
  const uni = [[516, 350, 1], [582, 410], [622, 450, 1], [640, 520, 1], [658, 450, 1], [698, 410], [764, 350, 1], [806, 428], [880, 500], [920, 790], [360, 790], [400, 500], [480, 432]];
  P.fill(uni, { col: "#2a2740", col2: "#0b0a14", grad: [700, 420, 600, 640], hard: 0.55, tex: 0.14, ink: INK, inkW: 5 });
  for (const m of sides) {
    P.fill(m([[514, 348, 1], [574, 394], [624, 446, 1], [590, 478, 1], [544, 428], [494, 404, 1]]), { col: "#343050", col2: "#100e1e", grad: [560, 380, 590, 460], hard: 0.6, ink: INK, inkW: 4 });
    P.line(m([[518, 355], [576, 400], [620, 448]]), [0, 3, 0], m === id ? "#4a4a80" : MOON, {});
  }
  for (const y of [556, 624, 692]) P.fill(oval(640, y, 11, 11, 12), { col: "#e9e4f0", col2: "#6a6488", grad: [646, y - 8, 632, y + 9], hard: 0.6, ink: INK, inkW: 3 });
  P.line([[640, 522], [640, 790]], [3, 3], "#04030a");
  checked(P, PANEL, { ox: 290, oy: 440, a: 0.2, night: 0.36 * (o.key ?? 1), fold: [[[470, 440], [420, 530], [424, 660]], [[330, 560], [344, 640], [318, 760]]] });
  checked(P, flip(PANEL), { ox: 990, oy: 440, a: -0.2, rim: MOON, fold: [[[810, 440], [866, 530], [852, 660]], [[950, 560], [934, 640], [966, 760]]] });
}

// from the pommel at (x, y), pointing along ang (0 is straight up), len long
export function katana(P, x, y, ang, len, { glint = 0.5 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k) => [x + u * s + v * c, y - u * c + v * s, k];
  const g = 150, ends = (u0, v0, u1, v1) => [...at(u0, v0).slice(0, 2), ...at(u1, v1).slice(0, 2)];
  P.fill([at(0, -19, 1), at(g, -17, 1), at(g, 17, 1), at(0, 19, 1)], { col: "#2a2030", col2: "#0c0810", grad: ends(70, 18, 70, -18), hard: 0.5, ink: INK, inkW: 5, rim: MOON, rimW: 6, rimDir: [c, s] });
  for (let i = 0; i < 6; i++) for (const d of [1, -1]) P.line([at(8 + i * 23, -17 * d), at(28 + i * 23, 17 * d)], [3.4, 3.4], "#8c1c2a", { a1: 0.95 });
  P.fill([at(-14, -21, 1), at(4, -22, 1), at(4, 22, 1), at(-14, 21, 1)], { col: "#4a3e58", ink: INK, inkW: 4 });
  const bl = [at(g + 14, -21, 1), at(g + len * 0.55, -25), at(g + len * 0.9, -18), [...at(g + len, 17).slice(0, 2), 1], at(g + len * 0.86, 23), at(g + len * 0.5, 20), at(g + 14, 21, 1)];
  P.fill(bl, { col: "#191622", col2: "#06050a", grad: ends(g + 200, 8, g + 200, -8), hard: 0.9, ink: INK, inkW: 6, inkV: 0.1 });
  P.line(Array.from({ length: 22 }, (_, i) => at(g + 20 + (i / 21) * len * 0.9, 4 + 3.4 * Math.sin(i * 1.9))), [1, 3.4, 3.4, 1], "#6a5a86", { clip: bl });
  P.line([at(g + 16, 16), at(g + len * 0.5, 15), at(g + len * 0.86, 18), at(g + len - 8, 15)], [3, 8, 6, 0], [1.25, 1.4, 1.6], {});
  const p = at(g + 40 + glint * len * 0.7, 12);
  P.fill(oval(p[0], p[1], 24, 24), { col: [0.35, 0.55, 0.9], add: 1, soft: 30, wob: 0 });
  for (const [rx, ry] of [[28, 1.8], [1.8, 28]]) P.fill([[p[0] - rx, p[1], 1], [p[0], p[1] - ry, 1], [p[0] + rx, p[1], 1], [p[0], p[1] + ry, 1]], { col: [1.8, 1.9, 2], wob: 0 });
  const ring = (ru, rv) => Array.from({ length: 20 }, (_, i) => at(g + 4 + ru * Math.cos((i / 20) * 6.2832), rv * Math.sin((i / 20) * 6.2832)));
  P.fill(ring(19, 52), { col: "#5b5266", col2: "#1b1622", grad: ends(g, -40, g, 40), hard: 0.6, ink: INK, inkW: 6, rim: MOON, rimW: 7, rimDir: [s, -c] });
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; P.fill(oval(...at(g + 4 + 8 * Math.cos(a), 31 * Math.sin(a)).slice(0, 2), 6, 6, 8), { col: "#0b0810", wob: 0 }); }
}

export function grip(P, x, y, { ang = 0, k = 1 } = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, kk) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k, kk];
  const q = [at(-70, -6), at(-44, -36), at(2, -40), at(34, -30), at(48, -6), at(40, 24), at(10, 38), at(-34, 36), at(-66, 26)];
  P.fill(q, { col: FUR.light, col2: FUR.dark, grad: [...at(30, -30).slice(0, 2), ...at(-30, 30).slice(0, 2)], hard: 0.6, jag: 7, tex: 0.25, ink: INK, inkW: 5.5, rim: MOON, rimW: 9, rimDir: [0.4, -0.9] });
  for (let i = 0; i < 4; i++) {
    const v = -24 + i * 17;
    P.line([at(0, v - 2), at(22, v + 1), at(40, v + 4)], [0, 4, 3], INK, {});
    P.fill([at(34, v - 2), at(52, v + 6, 1), at(36, v + 10)], { col: "#35303e", ink: INK, inkW: 2.6 });
  }
}

export const HILT = { x: 436, y: 582, ang: -0.34 };
export function held(P, o = {}) {
  const { x, y, ang } = o.hilt ?? HILT, at = (q) => q.map(([u, v]) => [x + u, y + v]), up = (u) => [x + u * Math.sin(ang), y - u * Math.cos(ang)];
  checked(P, at([[-70, -84], [4, -104], [64, -58], [92, 40], [70, 240], [-170, 240], [-150, 0]]), { s: 46, a: -0.5, ox: x - 110, oy: y - 108, night: 0.24, rim: "#8fb8ee", rimDir: [0.6, -0.8], fold: [at([[-80, -30], [-20, 26], [-30, 140]])] });
  katana(P, x, y, ang, 700, { glint: o.glint ?? 0.5 });
  grip(P, up(92)[0] - 6, up(92)[1], { ang: ang - 0.06, k: 1.04 });
  grip(P, up(22)[0] - 2, up(22)[1], { ang: ang + 0.14, k: 1.12 });
}

export function portrait(P, o = {}) {
  bust(P, o);
  head(P, o);
  held(P, o);
}

// the breath of total concentration: soft vapour off the mouth corner that streams past the card and thins away
export function breath(P, t, { x = 674, y = 309, k = 1 } = {}) {
  const path = (u) => [x + 290 * k * u, y + (20 * u + 9 * Math.sin(u * 8 - t * 5)) * k * Math.min(1, u * 3)], out = 0.35 + 0.65 * beat(t);
  for (let i = 0; i < 7; i++) {
    const u = (i / 7 + t * 0.62) % 1, r = (5 + 30 * u) * k, [px, py] = path(u);
    P.fill(oval(px, py, r * 1.5, r * 0.8, 14), { col: "#d6e8ff", soft: r * 0.9, a1: 0.8 * out * Math.min(1, u * 5) * (1 - u), wob: 0 });
  }
  for (const [d, a, b] of [[0, 0, 0.72], [13, 0.12, 0.9]]) P.line([0, 0.25, 0.5, 0.75, 1].map((m) => { const [px, py] = path(mix(a, b, m)); return [px, py + d * m * k]; }), [2 * k, 9 * k, 7 * k, 3 * k, 0], "#eef6ff", { a1: 0.85 * out, soft: 3 * k, wob: 0 });
}
