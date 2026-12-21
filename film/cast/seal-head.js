// The seal's head, front view, on the 1280 x 720 sheet (centre x = 640, crown y = 105, chin y = 360). Every part carries a depth z, and
// turn() slides parts by it, so a flat drawing turns like a head. A character is this plus hair, eyes, marks and clothes.
import { mix, mixc, scale } from "../painter.js";

export const CX = 640;
export const flip = (pts) => pts.map((p) => { const q = [2 * CX - p[0], p[1], ...p.slice(2)]; return q; });
// a left half, top to bottom, closed by its mirror
export const both = (half) => [...half, ...flip(half).reverse().filter((p) => Math.abs(p[0] - CX) > 0.5)];
export const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// yaw, pitch in radians; roll about the neck
export const turn = ({ yaw = 0, pitch = 0, roll = 0, dx = 0, dy = 0 } = {}) => (x, y, z) => {
  const u = (x - CX) / 150, v = (y - 235) / 150;
  const dome = Math.sqrt(Math.max(0, 1 - 0.55 * u * u)) * 60 + z;
  let X = CX + (x - CX) * Math.cos(yaw) + Math.sin(yaw) * dome, Y = 235 + (y - 235) * Math.cos(pitch) + Math.sin(pitch) * (dome - 20 * v);
  const c = Math.cos(roll), s = Math.sin(roll), rx = X - CX, ry = Y - 350;
  return [CX + rx * c - ry * s + dx, 350 + rx * s + ry * c + dy];
};

export const SKULL = both([[640, 96], [600, 100], [565, 114], [538, 140], [520, 176], [510, 212], [505, 250], [505, 290], [512, 322], [560, 372], [640, 392]]);
const EYE = [[540.5, 175.5, 1], [563, 181], [585, 191], [602, 206], [610, 214, 1], [592, 212.5], [573, 206], [556, 194]];
const EYE_IN = [[551, 183, 1], [568, 186], [586, 195], [602, 208, 1], [586, 209.5], [571, 205], [559, 196]];
const LOW = [[535, 209, 1], [553, 215], [570, 225], [582, 236.5, 1], [566, 237.5], [551, 231], [542, 221]];
const LOW_IN = [[542, 217, 1], [555, 219], [567, 227], [577, 236, 1], [564, 236], [552, 230]];

const lid = (pts, open, y) => pts.map(([x, yy, c]) => [x, mix(y(x), yy, open), c]);

export function sealHead(P, o = {}) {
  const c = { fur: "#7d797c", dark: "#625d62", light: "#aaa3a4", pale: "#cfc5c3", ink: "#17131a", eye: "#e0141c", eyeDark: "#3a0508", eyeHot: [1.9, 0.62, 0.5], nose: "#34363e", ...o.pal };
  const { open = 1, low = 1, grin = 1, glow = 1, four = true, look = [0, 0], brow = 0, t = 0 } = o;
  const ink = c.ink, skull = SKULL;

  // cheeks' fur, standing off the outline, drawn before the skull so their roots are hidden
  for (const s of [0, 1]) for (let i = 0; i < 46; i++) {
    const v = i / 45, y = 200 + 128 * v, r = hash(i * 3 + s * 200), x = 514 - 9 * Math.sin(v * 2.6) + 3 * r;
    const L = 13 + 13 * r, sway = 1.6 * Math.sin(t * 5 + i * 0.7);
    const q = [[x + 14, y - 8], [x + 1 + sway * 0.3, y + L * 0.35], [x - 7 - 6 * r + sway, y + L]];
    P.line(s ? flip(q) : q, [11, 7, 0], ink, { z: -14 });
    P.line(s ? flip(q) : q, [8.5, 4.6, 0], i % 3 ? c.pale : c.light, { z: -14 });
  }
  P.fill(skull, { col: c.fur, col2: c.dark, grad: [640, 215, 640, 128], ink, inkW: 2.4, tex: 0.3 });
  const on = { clip: skull };
  // the form: side planes light, brow and centre dark, the hair's cast shadow
  P.fill(both([[640, 80], [500, 80], [500, 200], [531, 186], [556, 150], [596, 133], [640, 129]]), { ...on, col: scale(c.dark, 0.8), a1: 0.75, soft: 5 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[498, 196], [520, 205], [534, 226], [548, 246], [566, 252], [560, 268], [546, 280], [552, 306], [574, 330], [560, 356], [498, 345]]), { ...on, col: c.light, tex: 0.3, soft: 1.2 });
    P.fill(m([[490, 205], [507, 203], [512, 232], [509, 262], [514, 292], [512, 322], [522, 348], [490, 350]]), { ...on, col: c.pale, soft: 8, tex: 0.3 });
    // jaw plane in shade under the cheek
    P.fill(m([[550, 285], [580, 318], [606, 332], [640, 336], [640, 400], [560, 400], [536, 350]]), { ...on, col: c.dark, a1: 0.72, soft: 2, tex: 0.3 });
    P.fill(m([[592, 339], [640, 344], [640, 400], [585, 400]]), { ...on, col: scale(c.dark, 0.62), a1: 0.8, soft: 6 });
    // sockets
    P.fill(m([[528, 172], [560, 170], [596, 184], [619, 212], [611, 232], [589, 243], [556, 240], [531, 212]]), { ...on, z: 8, col: scale(c.dark, 0.72), a1: 0.85, soft: 7 });
    // the pale brow patch
    P.fill(m([[559, 169, 1], [570, 166], [574, 160, 1], [580, 164], [588, 155, 1], [598, 161], [610, 172], [619.5, 186], [614, 193], [602, 189], [582, 177]]), { z: 14, col: c.light, col2: c.pale, grad: [575, 172, 612, 184], tex: 0.4 });
  }
  // bridge of the muzzle
  P.fill(both([[640, 196], [624, 200], [618, 222], [612, 240], [640, 246]]), { ...on, z: 22, col: c.fur, tex: 0.3, soft: 4 });
  for (const m of [(p) => p, flip]) {
    // fur ticks: forehead, bridge, cheeks, neck
    for (let i = 0; i < 34; i++) {
      const a = hash(i), b = hash(i + 50), k = hash(i + 90);
      const [x, y, dx, dy] = i < 12 ? [532 + 100 * a, 140 + 26 * b, -7 - 4 * k, -5 + 6 * a] : i < 20 ? [618 + 20 * a, 198 + 24 * b, -5 * (1 - a), 8] : [526 + 40 * a, 268 + 66 * b, 2 + 8 * a, 13];
      P.line(m([[x, y], [x + dx * 0.5 + 1, y + dy * 0.5], [x + dx, y + dy]]), [0, 1.3, 0], scale(c.dark, 0.55), { z: 8, ...on, a1: 0.7 });
    }
    for (let i = 0; i < 9; i++) { const u = i / 8; P.line(m([[540 + 34 * u, 306 + 14 * u], [556 + 34 * u, 330 + 12 * u], [574 + 36 * u, 352 + 14 * u]]), [0, 1.8, 0], ink, { ...on, a1: 0.65 }); }
  }

  // ---- mouth: the lip line is fixed, the jaw drops with grin
  const lipU = [[564, 283, 1], [585, 296], [612, 297.5], [640, 290.5]], g = grin;
  const jaw = [[640, mix(294, 324, g)], [612, mix(299, 322, g)], [590, mix(298, 307, g)], [564, 283, 1]];
  const maw = [...lipU, ...flip(lipU).reverse().slice(1), ...flip(jaw).reverse().slice(1, -1), ...jaw.slice(0, -1)];
  // muzzle pads
  for (const m of [(p) => p, flip]) P.fill(m([[640, 272], [626, 262], [616, 246], [611, 231, 1], [597, 239], [582, 251], [572, 266], [570, 281], [582, 294], [612, 297.5], [640, 290.5, 1]]), { z: 26, col: c.pale, col2: c.light, grad: [602, 262, 606, 292], hard: 0.86, jag: 9, tex: 0.32 });
  P.fill(both([[640, 268], [631, 270], [622, 282], [604, 291], [612, 298], [640, 291]]), { z: 26, col: scale(c.light, 0.86), tex: 0.3, soft: 2 });
  if (g > 0.03) {
    P.fill(maw, { z: 22, col: "#1a0a0f", ink, inkW: 3 });
    // teeth: an upper row that hangs from the lip, a lower one that stands on the jaw, canines longer
    const top = (x) => { const u = Math.abs(x - 640) / 76; return 291 + 7 * Math.sin(Math.min(1, u * 1.6) * 1.57) - 11 * Math.max(0, u - 0.62); };
    const bot = (x) => { const u = Math.abs(x - 640) / 76; return mix(top(x), 324 - 30 * u * u * u - 6 * u * u, g); };
    const W = [11, 10, 9.5, 11, 9, 8, 7, 6];
    for (const s of [-1, 1]) for (const row of [1, 0]) {
      let x = 640;
      W.forEach((w, i) => {
        const x0 = x, x1 = x + s * w; x = x1;
        const xm = (x0 + x1) / 2, a = top(xm), b = bot(xm), h = b - a, fang = i === 3, mid = row ? a + h * 0.52 : a + h * 0.5;
        const tone = mixc("#ded6d0", "#6d5a5c", Math.min(1, (i / 8) ** 1.3 + (row ? 0.18 : 0)));
        const q = row
          ? [[x0 + s * 0.6, b + 1], [x0 + s * 0.8, mid + 2], [xm, mid - 1.5], [x1 - s * 0.8, mid + 2], [x1 - s * 0.6, b + 1]]
          : [[x0 + s * 0.3, a - 2], [x0 + s * 0.8, a + h * 0.32], fang ? [xm, a + h * 0.8, 1] : i > 3 ? [xm, a + h * 0.62, 1] : [xm + s * 1.5, mid + 1, i === 2 ? 1 : 0], [x1 - s * 0.8, a + h * 0.32], [x1 - s * 0.3, a - 2]];
        P.fill(q, { z: 22, clip: maw, col: tone, col2: scale(tone, 0.72), grad: row ? [xm, mid + h * 0.12, xm, b] : [xm, a + h * 0.22, xm, a - 1], hard: 0.5, ink, inkW: 1.5, inkV: 0.2 });
      });
    }
    P.fill([[560, 278], [720, 278], [700, 303], [640, 297], [580, 303]], { z: 22, clip: maw, col: "#1a0a0f", a1: 0.4, soft: 4 });
  }
  P.line(both(lipU).slice(0, 7).map(([x, y]) => [x, y]), [0.6, 3.6, 2.4, 3.6, 0.6], ink, { z: 26 });
  P.line([[640, 271], [640.5, 281], [640, 291]], [2.6, 2, 2.6], ink, { z: 30 });
  if (g > 0.03) P.line([...jaw].reverse().concat(flip(jaw).slice(1)), [3, 2.6, 2.2, 2.6, 3], ink, { z: 22 });
  P.line([[618, 331 - 8 * (1 - g)], [640, 333 - 8 * (1 - g)], [662, 331 - 8 * (1 - g)]], [0, 2, 0], ink, { z: 20, a1: 0.7 });
  for (const m of [(p) => p, flip]) {
    P.line(m([[572, 291], [562, 283], [557, 277], [562, 272]]), [3.4, 2.8, 1.8, 0], ink, { z: 22 });
    P.line(m([[553, 291], [551, 299], [556, 312], [570, 326]]), [0, 1.8, 1.8, 0], ink, { z: 14, a1: 0.8 });
    [[585.5, 261], [594, 263.5], [582, 270.5], [602, 267], [609.5, 270.5], [591, 274.5], [600.5, 276.5], [609, 278.5], [584, 282], [592, 284]].forEach(([x, y], i) => P.fill(m([[x - 1.5, y], [x, y - 1.1], [x + 1.6, y + 0.3], [x, y + 1.2]]), { z: 30, col: ink, wob: 0.4, a1: i > 7 ? 0.8 : 1 }));
    for (let i = 0; i < 5; i++) {
      const w = 1.5 * Math.sin(t * 3 + i * 1.4), y = 262 + i * 6;
      P.line(m([[594 - 3 * i % 7, y + 2], [560, y - 3 + i * 2 + w], [512 - 8 * hash(i), y + 2 + i * 7 + 3 * w]]), [1.8, 1.4, 0], i % 2 ? "#f2e9e6" : ink, { z: 34, a1: 0.75 });
    }
  }
  // ---- nose
  const nose = both([[640, 235.5], [626, 236.5], [615, 242], [613, 250], [618, 258], [627, 261.5], [633, 268], [640, 273]]);
  P.fill(nose, { z: 40, col: c.nose, col2: scale(c.nose, 1.75), grad: [640, 253, 640, 241], hard: 0.7, jag: 5, ink, inkW: 2.6, tex: 0.25 });
  for (const m of [(p) => p, flip]) {
    P.fill(m([[621, 252, 1], [627, 250], [633, 254], [631, 260], [625, 258]]), { z: 40, col: "#08070b" });
    P.line(m([[617, 246], [623, 241], [632, 239.5]]), [0, 2.2, 0], "#a9adbb", { z: 40, a1: 0.8 });
  }

  // ---- eyes
  const eye = (m, shape, inner, k, at, r, z) => {
    if (k < 0.04) return P.line(m([[shape[0][0], mix(at[1], shape[0][1], 0.5)], [at[0], at[1] + 4], [shape[4]?.[0] ?? at[0] + 20, at[1] + 11]]), [0, 4.5, 0], ink, { z });
    const y = (x) => at[1] + 3 + (x - at[0]) * 0.32, o1 = m(lid(shape, k, y)), i1 = m(lid(inner, k, y)), c0 = m([at])[0];
    P.fill(o1, { z, col: ink, ink, inkW: 2.5 });
    P.fill(i1, { z, col: c.eye, col2: c.eyeDark, grad: [c0[0], at[1] + r * 0.6, c0[0] - r * 0.3, at[1] - r * 1.15] });
    const e = [c0[0] + look[0], at[1] + look[1]], circ = (rx, ry, dx = 0, dy = 0) => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return [e[0] + dx + rx * Math.cos(a), e[1] + dy + ry * Math.sin(a)]; });
    const cl = { z, clip: i1, wob: 0 };
    P.fill(circ(r, r * 1.05), { ...cl, col: scale(c.eye, 0.55), col2: scale(c.eyeHot, 0.8 * glow), grad: [e[0], e[1] - r * 0.7, e[0], e[1] + r * 0.8], ink: c.eyeDark, inkW: 1.5 });
    P.fill(circ(r * 0.62, r * 0.66), { ...cl, col: c.eyeDark, a1: 0.55 });
    P.fill(circ(r * 0.5, r * 0.36, 0, r * 0.52), { ...cl, col: scale(c.eyeHot, 1.25 * glow), soft: 2.2 });
    P.fill(circ(r * 0.2, r * 0.42), { ...cl, col: "#0a0204" });
    P.fill(circ(r * 0.17, r * 0.17, -r * 0.36, -r * 0.3), { ...cl, col: [2, 1.8, 1.7] });
    P.fill(circ(r * 2.4, r * 1.7), { z, col: scale(c.eyeHot, 0.2 * glow), add: 1, soft: r * 1.4, wob: 0 });
    P.line(o1.slice(0, 5).map(([x, yy]) => [x, yy]), [2, 5, 4.2, 3, 1], ink, { z });
  };
  for (const m of [(p) => p, flip]) {
    eye(m, EYE, EYE_IN, open, [580, 198], 10, 14);
    if (four) eye(m, LOW, LOW_IN, low, [560, 228], 7.6, 12);
    // folds round the eyes, the angry brow
    P.line(m([[530, 170], [558, 170], [592, 182 + brow], [614, 202 + brow], [620, 208]]), [0, 3, 3.6, 3, 0], ink, { z: 14 });
    P.line(m([[545, 158], [575, 163], [600, 177], [618, 196]]), [0, 1.6, 1.6, 0], ink, { z: 14, a1: 0.75 });
    P.line(m([[606, 158], [617, 171], [621, 186], [617, 194]]), [0, 1.7, 1.8, 0], ink, { z: 16, a1: 0.9 });
    P.line(m([[622, 176], [626, 188], [623, 199]]), [0, 1.8, 0], ink, { z: 18, a1: 0.8 });
    P.line(m([[566, 213], [586, 218], [604, 217], [613, 211]]), [0, 1.8, 1.6, 0], ink, { z: 14, a1: 0.8 });
    P.line(m([[548, 243], [566, 245], [586, 243], [598, 236]]), [0, 1.7, 1.5, 0], ink, { z: 14, a1: 0.75 });
    P.line(m([[528, 214], [533, 228], [546, 239]]), [0, 1.6, 0], ink, { z: 10, a1: 0.7 });
  }
  // the coat of fur breaks the outline from the ear hollow down to the collar
  for (const m of [(p) => p, flip]) for (let i = 0; i < 64; i++) {
    const v = i / 63, r = hash(i * 5 + 1), r2 = hash(i * 9 + 4), y = 196 + 132 * v, x = 512 - 9 * Math.sin(v * 2.8) + 22 * r2 * r2, L = 12 + 17 * r, sw = 1.4 * Math.sin(t * 5 + i * 0.6);
    const q = [[x + 5, y - 9], [x - 1, y + L * 0.4], [x - 6 - 5 * r + sw, y + L]];
    if (r2 < 0.45) P.line(m(q), [0, 6.4, 0], ink, { z: -6 });
    P.line(m(q), [0, 4.6, 0], r2 < 0.3 ? c.pale : r > 0.5 ? c.light : scale(c.pale, 0.93), { z: -6 });
  }
  // light from behind on the outline
  if (o.rim) for (const m of [(p) => p, flip]) P.line(m([[522, 190], [510, 225], [505, 262], [508, 300], [514, 330]]), [0, 9, 7, 9, 0], o.rim, { z: -4, soft: 7, a1: 0.3, add: 0.7 });
}
