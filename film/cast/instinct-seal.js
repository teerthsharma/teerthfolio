// Goku in Ultra Instinct worn by the seal, the head: the silver spikes, the silver eyes and brows, the calm closed mouth.
import { mix } from "../painter.js";
import { hash, sealHead, turn } from "./seal-head.js";

export const INK = "#140f1c";
export const HAIR = { lit: "#dfe5f4", mid: "#aab4d2", dark: "#6f7aa6", deep: "#3f4670", hi: "#f8fbff" };
export const RIM = "#a9d4ff";
// the BASE form, head(P, { silver: 0 }): black hair with blue light on it, black eyes. 0 < silver < 1 is silver risen from the roots
export const BASE = { lit: "#2c3052", mid: "#1b1c34", dark: "#0e0e1d", deep: "#070710", hi: "#5f7fd0", rim: "#5675d6" };
export const BLACK = { col: "#1c1626", dark: "#030207", ink: "#0a080e", glow: [0, 0, 0] };

const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the seal's lip curls up at its corners; a grown man's does not
export const sober = (x, y) => { const d = Math.abs(x - 640), w = smooth(28, 72, d) * (1 - smooth(105, 135, d)), v = smooth(255, 277, y) * (1 - smooth(300, 334, y)); return [x, y + 12 * w * v]; };

// a seal's whisker pads: the muzzle swelled wide, the eyes above it left alone
export const muzzle = (x, y) => { const dx = x - 640, dy = y - 262, w = (1 - smooth(0.7, 1.45, Math.hypot(dx / 105, dy / 72))) * smooth(208, 236, y); return [640 + dx * (1 + 0.27 * w), 262 + dy * (1 + 0.2 * w)]; };

// hatching: short tapered strokes side by side, inside a shape
export function hatch(P, clip, x, y, n, step, dx, dy, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = x + i * step + 5 * hash(i + x), b = y + 6 * hash(i * 3 + y), k = 0.6 + 0.6 * hash(i * 7 + 2);
    P.line([[a, b], [a + dx * k * 0.5, b + dy * k * 0.5], [a + dx * k, b + dy * k]], [0, o.w ?? 1.5, 0], o.col ?? INK, { clip, a1: o.a1 ?? 0.6, z: o.z, wob: 0.3 });
  }
}

// one thick spike of hair: [root, tip, width at the root, bow]. A positive bow swells it to the right of the way it points
export function blade(P, b, o = {}) {
  const s = o.silver ?? 1;
  if (s >= 1) return spike(P, b, o);
  spike(P, b, { ...o, pal: o.pal ? [BASE.mid, BASE.dark, BASE.deep, BASE.deep, BASE.hi] : [BASE.lit, BASE.mid, BASE.dark, BASE.deep, BASE.hi], rim: o.rim && (o.rimCol ?? BASE.rim) });
  if (s > 0) spike(P, b, { ...o, rise: s });
}
function spike(P, [root, tip, w, bow], o) {
  const { z = 0, t = 0, wind = 1, i = 0, pal = [HAIR.lit, HAIR.mid, HAIR.dark, HAIR.deep], rim, ink = 4.4, leaf } = o, r = leaf ? 0.08 : 0.7, r1 = leaf ? 0.62 : 1;
  const end = [tip[0] + wind * 3.4 * Math.sin(t * 6.3 + i * 1.7), tip[1] + wind * 2.4 * Math.cos(t * 5.1 + i)];
  if (o.blow) { const k = 0.5 + hash(i + 3); end[0] += o.blow[0] * k; end[1] += o.blow[1] * k; }
  const dx = end[0] - root[0], dy = end[1] - root[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const at = (u, v) => [root[0] + dx * u + nx * (v * w * 0.5 + bow * Math.sin(Math.PI * u)), root[1] + dy * u + ny * (v * w * 0.5 + bow * Math.sin(Math.PI * u))];
  const q = [at(-0.12, -r), at(0.1, -r1), at(0.36, -0.82), at(0.66, -0.47), [...end, 1], at(0.66, 0.4), at(0.36, 0.78), at(0.1, 0.98 * r1), at(-0.12, r)];
  // silver only as far up the lock as o.rise: the same lock cut off there with a torn edge
  if (o.rise !== undefined) {
    const R = o.rise, side = [[-0.12, r], [0.1, r1], [0.36, 0.8], [0.66, 0.45], [1, 0]].filter(([u]) => u < R);
    q.splice(0, q.length, ...side.map(([u, v]) => at(u, -v)), ...[[0.06, -0.3], [-0.05, -0.12], [0.08, 0], [-0.05, 0.14], [0.06, 0.3]].map(([d, v]) => [...at(R + d, v * Math.max(0.2, 1 - R)), 1]), ...side.reverse().map(([u, v]) => at(u, v)));
  }
  P.fill(q, { z, col: pal[1], col2: pal[0], grad: [...at(-0.05, 0), ...at(0.5, 0)], hard: 0.35, jag: 30, ink: INK, inkW: ink, inkV: 0.7, inkFade: 0.34, tex: 0.22, rim, rimW: 8, rimDir: [0.95, 0.15] });
  const s = nx * 0.5 + ny * 0.86 > 0 ? 1 : -1, C = { z, clip: q };
  // the flank turned from the light, its core, the crease along the spine, the streak of light
  P.fill([at(-0.15, s * 0.05), at(0.3, s * 0.12), [...at(0.93, s * 0.02), 1], at(0.6, s * 0.9), at(0.2, s * 1.4), at(-0.15, s * 1.2)], { ...C, col: pal[2] });
  P.fill([at(-0.15, s * 0.5), at(0.18, s * 0.52), [...at(0.62, s * 0.4), 1], at(0.3, s * 0.95), at(-0.15, s * 1.4)], { ...C, col: pal[3] });
  P.line([at(0.16, s * 0.05), at(0.45, s * 0.1), at(0.82, s * 0.02)], [0, 2.4, 0], INK, C);
  P.line([at(0.22, -s * 0.52), at(0.5, -s * 0.4), at(0.8, -s * 0.16)], [0, w * 0.085, 0], pal[4] ?? HAIR.hi, C);
  P.line([at(0.14, -s * 0.2), at(0.36, -s * 0.18), at(0.6, -s * 0.07)], [0, 1.5, 0], pal[3], { ...C, a1: 0.7 });
  for (let k = 0; k < 5; k++) P.line([at(0.14 + 0.055 * k, s * (0.84 - 0.05 * k)), at(0.3 + 0.07 * k, s * (0.56 - 0.05 * k))], [0, 1.5, 0], INK, { ...C, a1: 0.65 });
}

const UNDER = [[[560, 185], [426, 66], 96, -10], [[608, 150], [496, -26], 104, 16], [[660, 140], [652, -62], 112, 10], [[712, 152], [808, -34], 100, -14], [[725, 205], [900, 60], 96, 18], [[540, 225], [416, 208], 76, -12], [[742, 232], [884, 222], 72, 12]];
const CROWN = [
  [[548, 206], [398, 250], 62, 14], [[732, 206], [884, 250], 58, -14],
  [[570, 186], [334, 152], 126, -34], [[722, 192], [926, 150], 108, 28],
  [[594, 146], [392, 8], 132, -36], [[706, 150], [886, 24], 120, 34],
  [[620, 128], [524, -44], 134, 30], [[668, 122], [734, -54], 148, 38],
];
export function hairBack(P, o = {}) {
  const base = (o.silver ?? 1) <= 0;
  P.fill([[505, 262], [496, 170], [534, 84], [640, 44], [748, 84], [784, 170], [776, 262], [640, 220]], { z: -20, col: base ? BASE.deep : HAIR.dark, ink: INK, inkW: 3 });
  UNDER.forEach((b, i) => blade(P, b, { ...o, z: -24, i: i + 20, pal: [HAIR.mid, HAIR.dark, HAIR.deep, HAIR.deep] }));
  CROWN.forEach((b, i) => blade(P, b, { ...o, z: -18 + i * 0.5, i, rim: b[1][0] > 700 ? o.rimCol ?? RIM : undefined }));
  // splinter locks riding on the big ones
  CROWN.forEach(([r, e, w, bow], i) => {
    if (i < 2) return;
    const dx = e[0] - r[0], dy = e[1] - r[1], L = Math.hypot(dx, dy), s = i % 2 ? 1 : -1, nx = (-dy / L) * s, ny = (dx / L) * s;
    const at = (u, v) => [r[0] + dx * u + nx * v, r[1] + dy * u + ny * v];
    blade(P, [at(0.18, w * 0.12), at(0.7, w * 0.56), w * 0.3, bow * 0.3], { ...o, z: -18 + i * 0.5, i: i + 60, ink: 2.6 });
  });
}
// the front: a cap over the skull and the thick locks that fall from it
const LOCKS = [
  [[540, 108], [492, 198], 44, 4], [[740, 108], [790, 196], 44, -4],
  [[596, 70], [528, 146], 70, 18], [[694, 72], [756, 140], 66, -18],
  [[664, 58], [710, 148], 66, -16], [[640, 56], [668, 122], 48, -8],
  [[614, 50], [596, 180], 76, 22],
];
export function hairFront(P, o = {}) {
  const cap = [[506, 178], [512, 108], [556, 62], [640, 40], [728, 62], [770, 108], [776, 178], [750, 118], [702, 94], [640, 100], [578, 94], [530, 118]];
  const H = (o.silver ?? 1) <= 0 ? BASE : HAIR;
  P.fill(cap, { z: 14, col: H.lit, col2: H.mid, grad: [590, 66, 730, 140], hard: 0.55, jag: 22, tex: 0.22 });
  const C = { z: 14, clip: cap };
  P.fill([[690, 30], [710, 90], [762, 150], [800, 210], [800, 30]], { ...C, col: H.dark });
  for (const q of [[[556, 100], [584, 74], [620, 52]], [[702, 98], [688, 72], [660, 50]], [[526, 122], [532, 96], [560, 74]], [[750, 122], [744, 98], [722, 76]]]) P.line(q, [3, 2.4, 0], INK, C);
  LOCKS.forEach((b, i) => blade(P, b, { ...o, z: 16 + i * 0.4, i: i + 40, ink: 3.6, wind: (o.wind ?? 1) * 0.5 }));
}

// ---- eyes and brows -------------------------------------------------------------------------------------------------------------
const flipX = (pts) => pts.map(([x, y, ...r]) => [1280 - x, y, ...r]);
const TOP = [[534, 189, 1], [553, 187], [574, 189], [594, 196], [613, 209, 1]];
const BOT = [[613, 209, 1], [598, 215], [578, 217], [558, 212], [545, 202], [534, 189, 1]];
// open 1 is the calm open eye; less lowers the upper lid
const SILVER = { col: "#eef3fa", dark: "#77819a", ink: "#333a4e", glow: [0.13, 0.18, 0.36] };
export function eyes(P, { open = 1, glow = 1, look = [0, 0], silver = 1, iris = silver > 0 ? SILVER : BLACK, sides = [0, 1], shut }) {
  const lower = BOT.slice(0, -1).reverse(), yb = (x) => { let i = 0; while (i < lower.length - 2 && lower[i + 1][0] < x) i++; const a = lower[i], b = lower[i + 1]; return mix(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1)))); };
  const top = TOP.map(([x, y, c], i) => (i === 0 || i === 4 ? [x, y, c] : [x, mix(yb(x) - 3, y, open), c]));
  for (const side of sides) {
    const m = side ? flipX : (p) => p, shape = m([...top, ...BOT.slice(1, -1)]), c = m([[576, 202]])[0];
    const e = [c[0] + look[0], c[1] + look[1]];
    const circ = (rx, ry, dx = 0, dy = 0) => Array.from({ length: 14 }, (_, i) => [e[0] + dx + rx * Math.cos(i * 0.4488), e[1] + dy + ry * Math.sin(i * 0.4488)]);
    // one hard shadow under the brow, in the fur's own grey
    P.fill(m([[526, 176, 1], [560, 172], [594, 184], [622, 204, 1], [612, 214], [590, 196], [560, 186], [534, 190, 1]]), { z: 12, col: "#37333d", a1: 0.85 });
    if (shut) {
      // closed: the lid in the fur's grey, one heavy line along its lower edge and a crease over it, no lashes
      P.fill(shape, { z: 14, col: "#8d878d", col2: "#4a4450", grad: [c[0], c[1] + 8, c[0], c[1] - 12], hard: 0.6, ink: INK, inkW: 1.6 });
      P.line(m([[534, 192], [552, 204], [574, 211], [596, 212], [615, 209]]), [1.6, 5.4, 7, 6, 2], INK, { z: 15, wob: 0.2 });
      P.line(m([[544, 192], [566, 188], [592, 194], [606, 202]]), [0, 2.4, 2, 0], INK, { z: 15, a1: 0.8 });
      P.line(m([[556, 219], [578, 224], [600, 220]]), [0, 1.8, 0], INK, { z: 15, a1: 0.7 });
      continue;
    }
    P.fill(shape, { z: 14, col: "#dfe3ea", col2: "#7a7f92", grad: [c[0], c[1] + 2, c[0], c[1] - 14], hard: 0.7, ink: INK, inkW: 2.6, inkV: 0.3, wob: 0.2 });
    const cl = { z: 14, clip: shape, wob: 0 };
    P.fill(circ(11.5, 12.5), { ...cl, col: iris.col, col2: iris.dark, grad: [e[0], e[1] + 6, e[0], e[1] - 9], hard: 0.6, ink: iris.ink, inkW: 3.4, inkV: 0.1 });
    P.fill(circ(...(iris.slit ? [1.9, 7.6] : [3.6, 4.2])), { ...cl, col: "#0c0d18" });
    P.fill(circ(2.8, 2.6, side ? 4 : -4, -3.6), { ...cl, col: [1.35, 1.35, 1.4] });
    P.fill(circ(30, 22), { z: 14, col: iris.glow.map((v) => v * glow), add: 1, soft: 18, wob: 0 });
    P.line(m(top), [2.4, 7, 7.6, 6, 2.2], INK, { z: 15, wob: 0.2 });
    P.line(m([[550, 207], [568, 217], [591, 220], [605, 215]]), [0, 2, 1.8, 0], INK, { z: 15, a1: 0.9 });
    P.line(m([[560, 227], [580, 232], [599, 227]]), [0, 1.5, 0], INK, { z: 15, a1: 0.6 });
  }
}
// thick silver brows with a torn upper edge, clear of the lids: nothing surprises him
function brows(P, { brow = 0, silver = 1 }) {
  const on = silver > 0.1;
  for (const m of [(p) => p, flipX]) {
    const q = m([[520, 157, 1], [540, 157], [543, 149, 1], [556, 157], [566, 151, 1], [578, 163], [590, 162, 1], [602, 175 + brow], [622, 190 + brow, 1], [600, 184 + brow], [574, 172 + brow * 0.5], [548, 165], [530, 166]]);
    P.fill(q, { z: 17, col: on ? "#f6f8fc" : "#262842", col2: on ? "#aeb4c6" : "#0c0c18", grad: [580, 162, 576, 178], hard: 0.9, ink: INK, inkW: 3.2, tex: 0.15 });
    for (let i = 0; i < 5; i++) P.line(m([[540 + 15 * i, 163 + 4 * i], [550 + 15 * i, 158 + 4.6 * i]]), [1.8, 0], on ? "#7c8298" : "#4c66ac", { z: 17, clip: q });
  }
  P.line([[628, 182], [631, 194], [629, 204]], [0, 2.4, 0], INK, { z: 18 });
  P.line([[653, 184], [650, 193], [651, 200]], [0, 1.8, 0], INK, { z: 18 });
}

// grim 0..1 pulls the corners of the mouth down, for the shots where the pad's curl would read as a smile
const grim = (k) => (x, y) => { const [a, b] = sober(...muzzle(x, y)); if (!k) return [a, b]; const d = Math.abs(a - 640); return [a, b + 18 * k * smooth(28, 76, d) * (1 - smooth(100, 135, d)) * smooth(255, 280, b) * (1 - smooth(308, 338, b))]; };

function face(P, o) {
  P.with(grim(o.grim), () => sealHead(P, { ...o, four: false, grin: 0, open: 0, low: 0, rim: undefined, pal: { fur: "#9a9597", dark: "#6b6670", light: "#c3bcbc", pale: "#e8dfdc" } }));
  const skullClip = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
  // one key light from the upper left: the far side of the face falls into a hard shadow, with a darker core at its edge
  P.fill([[714, 100], [728, 170], [722, 214], [742, 250], [736, 290], [748, 320], [710, 364], [668, 394], [800, 400], [800, 100]], { z: 2, clip: skullClip, col: "#322c44", a1: 0.6, wob: 0 });
  P.fill([[752, 130], [758, 200], [750, 248], [764, 292], [742, 344], [720, 372], [800, 380], [800, 120]], { z: 2, clip: skullClip, col: "#17122a", a1: 0.78 });
  hatch(P, skullClip, 700, 300, 8, 8, -12, 20, { z: 8, a1: 0.5 });
  // the mottling of a seal's coat on the bare dome and the cheeks
  [[590, 128, 9], [610, 112, 5], [570, 148, 6], [668, 122, 7], [694, 140, 10], [714, 122, 4], [540, 270, 8], [534, 300, 5], [552, 316, 4], [736, 272, 7], [728, 306, 5], [626, 140, 4]].forEach(([x, y, r], i) =>
    P.fill(Array.from({ length: 9 }, (_, k) => { const a = k * 0.698, q = 0.85 * r * (0.7 + 0.6 * hash(i * 11 + k)); return [x + q * 1.25 * Math.cos(a), y + q * Math.sin(a)]; }), { z: 6, clip: skullClip, col: "#3d3844", a1: 0.5, soft: 1.5 }));
  // the key light: brow ridge, the near cheek
  for (const q of [[[520, 236], [540, 232], [552, 244], [530, 254], [514, 282], [510, 252]]]) P.fill(q, { z: 8, col: "#f4eef2", a1: 0.4, soft: 5 });
  // the aura's cold light on both edges
  for (const m of [(p) => p, flipX]) P.line(m([[522, 176], [508, 232], [508, 296], [522, 340], [556, 368]]), [0, 8, 9, 7, 0], o.edge ?? ((o.silver ?? 1) > 0 ? "#cfeaff" : "#7288d4"), { z: 2, clip: skullClip });
  for (const q of [[[507, 250], [505, 292], [516, 326], [556, 368], [604, 385]], [[773, 250], [775, 292], [764, 326], [724, 368], [676, 385]]]) P.line(q, [0, 7, 8, 5, 0], INK, { z: -5 });
  for (let i = 0; i < 130; i++) {
    const x = 512 + 256 * hash(i + 11), y = 215 + 165 * hash(i * 3 + 5), d = x - 640;
    if (Math.abs(d) < 100 && y < 325) continue;
    P.line([[x, y], [x + d * 0.04 + 1, y + 5], [x + d * 0.09, y + 9 + 6 * hash(i)]], [0, 1.5, 0], i % 3 ? "#453d52" : "#f2ecf0", { z: 8, clip: skullClip, a1: 0.55 });
  }
  P.line(o.grim ? [[590, 318 + 12 * o.grim], [612, 318], [640, 315], [668, 318], [690, 318 + 12 * o.grim]] : [[598, 320], [640, 316], [682, 320]], [0, o.grim ? 4.4 : 3.2, 0], INK, { z: 24, a1: 0.85 });
  // long thick whiskers that droop from dark roots, the seal's own
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = 2 * Math.sin((o.t ?? 0) * 3 + i), x = 640 + s * (66 - 7 * i + 3 * (i % 2)), y = 258 + i * 11, k = o.whisk ?? 1;
    const q = [[x, y], [640 + s * (120 + 4 * i), y - 8 + 6 * i + w], [640 + s * (170 - 2 * i), y + 12 + 14 * i + w * 2], [640 + s * (188 - 8 * i), y + 34 + 18 * i + w * 2]];
    P.line(q, [7 * k, 5 * k, 3 * k, 0], INK, { z: 36, a1: 0.9 }); P.line(q, [4.4 * k, 3 * k, 1.6 * k, 0], "#f4f4fa", { z: 36 });
    P.fill([[x - 3.4, y], [x, y - 3], [x + 3.4, y], [x, y + 3]], { z: 36, col: INK, wob: 0 });
  }
}

export function head(P, o = {}) {
  P.with(turn(o), () => {
    hairBack(P, o);
    face(P, o);
    brows(P, o);
    eyes(P, o);
    hairFront(P, o);
  });
}
