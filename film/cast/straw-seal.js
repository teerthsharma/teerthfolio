// The letter film's captain, the grey seal as One Piece's straw hat (red band, open red vest, the scar under the eye), and the pup up close.
import { mix } from "../painter.js";
import { maw, oval } from "./hero-kit.js";
import { muzzle, sober } from "./instinct-seal.js";
import { flip, sealHead, SKULL, turn } from "./seal-head.js";

export const INK = "#141026";
export const NAVY = { lit: "#2c4478", base: "#182850", deep: "#0c1430" };
export const SUN = { lit: "#ffdd5c", base: "#f5a81c", low: "#b9670c" };
const VEST = { lit: "#f0402e", base: "#c01f22", deep: "#7c1020" };
const STRAW = { lit: "#ffe08a", base: "#eeb548", low: "#b97a22", line: "#a86c1e" };
const HAIR = { col: "#1c1a26", lit: "#3f4260" };
export const CORAL = { lit: "#ff7a5c", base: "#d8382c" };
export const SAILW = { lit: "#fffaf0", base: "#d5dcef" };
const FUR = { fur: "#8f93a0", dark: "#666a7c", light: "#c6c7d0", pale: "#fff0d4" };
const id = (p) => p, sides = [id, flip];
const chub = (x, y) => [640 + (x - 640) * (1.16 + 0.17 * Math.min(1, Math.max(0, (y - 200) / 130))), y];

export function rose(P, x, y, r, o = {}) {
  const star = (k, n, a0, col) => P.fill(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + (i / (n * 2)) * 6.2832, q = i % 2 ? r * 0.26 : r * k; return [x + q * Math.cos(a), y + q * Math.sin(a), 1]; }), { col, ink: o.ink ?? INK, inkW: o.inkW ?? r * 0.07, wob: 0, z: o.z });
  star(0.66, 4, -0.785, o.back ?? SUN.low); star(1, 4, -1.5708, o.col ?? SUN.lit);
  P.fill(oval(x, y, r * 0.17), { col: o.eye ?? CORAL.base, ink: o.ink ?? INK, inkW: r * 0.05, wob: 0, z: o.z });
}

// the shared head without its hunter's folds, brow patches and slit eyes
function calm(P, o) {
  const fill = P.fill, line = P.line;
  P.fill = (q, f = {}) => (f.z === 14 ? null : fill.call(P, q, f.z === 8 ? { ...f, a1: 0.4 } : f));
  P.line = (q, w, c, f = {}) => ([-6, 10, 12, 14, 16, 18].includes(f.z) ? null : line.call(P, q, w, c, f));
  try { P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t: o.t, open: 0, low: 0, four: false, grin: 0, pal: { ...FUR, ink: INK, nose: "#2b2740" } })); } finally { P.fill = fill; P.line = line; }
}

function eye(P, x, y, m, { lid = 0.62, look = [0, 0], glow = 0 }) {
  const at = (dx, dy, c = 0) => [x + dx * m, y + dy, c], top = mix(6, -19, lid);
  if (lid < 0.08) return P.line([at(-30, 0), at(-8, 9), at(14, 9), at(30, -2)], [2, 8, 7, 2], INK, { z: 20 });
  const q = [at(-31, -2, 1), at(-10, top), at(14, top + 1), at(31, -5, 1), at(20, 12), at(0, 16), at(-20, 11)];
  P.fill(q, { z: 20, col: "#fbf7ee", col2: "#b9bdd4", grad: [x, y + 2, x, y - 12], hard: 0.7, ink: INK, inkW: 2.4 });
  const on = { z: 20, clip: q, wob: 0 }, ix = x + look[0] + 2 * m, iy = y + look[1] - 1;
  P.fill(oval(ix, iy, 14.5, 16), { ...on, col: "#3a2420", col2: "#0d0709", grad: [ix, iy + 12, ix, iy - 8], hard: 0.45, ink: INK, inkW: 2.6 });
  P.fill(oval(ix, iy, 6, 8.5, 12), { ...on, col: "#170a0c" });
  P.fill(oval(ix - 5 * m, iy - 4, 4.6, 4, 10), { ...on, col: [1.9, 1.85, 1.8] });
  P.fill(oval(ix + 6 * m, iy + 5, 2, 2, 8), { ...on, col: [1.5, 1.4, 1.3] });
  P.line([at(-37, 2), at(-31, -3), at(-10, top - 1), at(14, top), at(31, -6), at(39, -11)], [0, 6, 10, 10, 7, 1], INK, { z: 21 });
  P.line([at(-24, 20), at(0, 24), at(22, 17)], [0, 2.4, 0], INK, { z: 20, a1: 0.6 });
  if (glow > 0.02) P.fill(oval(ix, iy, 46, 30, 14), { z: 21, col: [0.75 * glow, 0.42 * glow, 0.05 * glow], add: 1, soft: 26, wob: 0 });
}

const brows = (P, sure = 0) => { for (const [i, m] of sides.entries()) { const up = i ? sure * 10 : 0; P.line(m([[542, 176 - up * 0.4], [568, 166 - up], [598, 170 - up], [620, 181 - up * 0.3]]), [3, 13, 12, 4], "#2a2540", { z: 22, ink: INK }); } };

function smirk(P, k) {
  P.line([[586, 314], [612, 322], [650, 321], [682, 311 - 5 * k], [698, 298 - 8 * k]], [2, 5.5, 6, 6, 1], INK, { z: 34 });
  P.line([[690, 290 - 8 * k], [701, 298 - 8 * k], [704, 309 - 8 * k]], [0, 3.4, 0], INK, { z: 34, a1: k });
}

export function hat(P, { t = 0, rim = "#8fd4ff" } = {}) {
  const z = 30, f = 3 * Math.sin(t * 4.2);
  const crown = [[514, 146, 1], [512, 88], [540, 38], [590, 12], [640, 6], [690, 12], [740, 38], [768, 88], [766, 146, 1]];
  P.fill(crown, { z: z - 2, col: STRAW.lit, col2: STRAW.base, grad: [590, 30, 700, 120], hard: 0.6, tex: 0.18, ink: INK, inkW: 5.5, rim, rimW: 7, rimDir: [-0.5, -0.86] });
  for (let i = 0; i < 4; i++) P.line([[506, 74 - i * 17], [570, 84 - i * 18], [640, 87 - i * 18], [710, 84 - i * 18], [774, 74 - i * 17]], [1.6, 2.6, 2.6, 2.6, 1.6], STRAW.line, { z: z - 2, clip: crown, a1: 0.75 });
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; P.line([[640 + 124 * u, 96], [640 + 112 * u, 52], [640 + 60 * u, 14]], [2, 1.6, 0], STRAW.line, { z: z - 2, clip: crown, a1: 0.45 }); }
  P.fill([[500, 78], [570, 90], [640, 94], [710, 90], [780, 78], [780, 124], [710, 138], [640, 142], [570, 138], [500, 124]], { z: z - 1, clip: crown, col: VEST.lit, col2: VEST.base, grad: [540, 80, 740, 130], hard: 0.6, ink: INK, inkW: 4.5 });
  const brim = [[384, 150 + f], [432, 118], [520, 106], [640, 116], [760, 106], [848, 118], [896, 150 - f], [846, 176], [760, 192], [640, 200], [520, 192], [434, 176]];
  P.fill(brim, { z, col: STRAW.lit, col2: STRAW.base, grad: [640, 120, 640, 178], hard: 0.55, tex: 0.2, ink: INK, inkW: 6, rim, rimW: 7, rimDir: [-0.4, -0.9] });
  for (const k of [0.84, 0.66, 0.47]) P.line(Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (i / 20); return [640 - 256 * k * Math.cos(a), 146 + 54 * k * Math.sin(a) + 3]; }), [1.4, 2.8, 2.8, 2.8, 1.4], STRAW.line, { z, clip: brim, a1: 0.8 });
  for (let i = 0; i < 27; i++) { const a = Math.PI * ((i + 0.5) / 27), c = Math.cos(a), n = Math.sin(a); P.line([[640 - 120 * c, 150 + 24 * n], [640 - 252 * c, 148 + 52 * n]], [1.2, 2], STRAW.line, { z, clip: brim, a1: 0.5 }); }
  P.line([[430, 173], [520, 189], [640, 197], [760, 189], [850, 173]], [0, 7, 9, 7, 0], STRAW.low, { z, clip: brim, a1: 0.75 });
  for (const [x, y, dx, dy] of [[418, 170, -16, 9], [470, 184, -9, 14], [866, 168, 17, 10], [806, 186, 8, 13], [394, 146, -17, -5]]) P.line([[x, y], [x + dx, y + dy + f]], [4, 0], STRAW.base, { z, ink: INK });
}

const chest = [[590, 440], [690, 440], [716, 540], [724, 660], [712, 800], [568, 800], [556, 660], [564, 540]];
export const torso = (P) => { P.fill([[540, 400], [740, 400], [826, 470], [900, 600], [930, 800], [350, 800], [380, 600], [454, 470]], { col: FUR.fur, col2: FUR.dark, grad: [500, 500, 820, 700], hard: 0.6, ink: INK, inkW: 6, tex: 0.25 }); P.fill(chest, { col: FUR.pale, col2: "#cdb594", grad: [600, 500, 710, 640], hard: 0.5, soft: 9 }); };

// the vest, open on the bare chest and its crossed scar; the arms stay bare
export function coat(P, { t = 0, rim = "#8fd4ff" } = {}) {
  const w = 5 * Math.sin(t * 5.2);
  for (const m of sides) {
    P.fill(m([[486, 430], [400, 462], [318, 500], [262, 560], [226, 660], [212, 800], [420, 800], [440, 620]]), { col: FUR.light, col2: FUR.dark, grad: [300, 480, 430, 700], hard: 0.6, tex: 0.25, ink: INK, inkW: 6, rim, rimW: 11, rimDir: [-0.7, -0.7] });
    const vest = m([[560, 396, 1], [500, 410], [436, 440], [388, 470, 1], [412, 540], [420, 640], [404, 800, 1], [574, 800, 1], [566 + w, 700], [550 + w, 600], [540, 500], [548, 440]]);
    P.fill(vest, { col: VEST.lit, col2: VEST.base, grad: [430, 470, 560, 700], hard: 0.65, jag: 8, ink: INK, inkW: 6.5, rim, rimW: 8, rimDir: [-0.6, -0.7] });
    P.line(m([[402, 482], [432, 560], [438, 660], [424, 790]]), [3, 8, 8, 4], VEST.deep, { clip: vest });
    P.line(m([[470, 520], [496, 600], [486, 700]]), [0, 8, 0], VEST.deep, { clip: vest });
    P.line(m([[556, 404], [536, 440], [528, 500], [538, 600], [553, 700], [560, 790]]), [4, 6, 6, 6, 6, 5], VEST.deep, { clip: vest });
    for (const y of [520, 604, 688]) { const [x] = m([[516 + (y - 520) * 0.09, y]])[0]; P.fill(oval(x, y, 12, 12, 14), { col: SUN.lit, col2: SUN.low, grad: [x - 6, y - 8, x + 8, y + 10], hard: 0.6, ink: INK, inkW: 3.5 }); }
  }
  for (const m of sides) P.fill(m([[606, 520], [622, 522], [652, 566], [688, 610], [676, 622], [634, 584]]), { col: "#a8606a", col2: "#8a4654", grad: [610, 520, 680, 620], hard: 0.4, ink: "#54283a", inkW: 2.6 });
}

// black hair, under the hat and over the brow
function hair(P) {
  for (const m of sides) P.fill(m([[520, 130, 1], [496, 176], [470, 222, 1], [496, 214], [478, 268, 1], [510, 244], [506, 292, 1], [532, 240], [540, 196], [548, 150, 1]]), { z: 24, col: HAIR.lit, col2: HAIR.col, grad: [480, 160, 530, 200], hard: 0.7, ink: INK, inkW: 4 });
  P.fill([[520, 140, 1], [534, 196, 1], [560, 180], [578, 204, 1], [604, 182], [630, 210, 1], [652, 182], [684, 206, 1], [704, 180], [738, 200, 1], [760, 140, 1]], { z: 24, col: HAIR.lit, col2: HAIR.col, grad: [560, 150, 600, 190], hard: 0.7, ink: INK, inkW: 4 });
}
const scar = (P) => { P.line([[682, 240], [704, 247], [728, 241]], [3, 6, 3], "#5c2432", { z: 23 }); for (const x of [694, 714]) P.line([[x - 1, 237], [x + 2, 252]], [4, 4], "#5c2432", { z: 23 }); };

// shade 0..1: how much of the face the brim takes. wear: false leaves the head bare for the frame the hat has not reached
export function head(P, o = {}) {
  const { t = 0, lid = 0.62, shade = 0.75, grin = 0, sure = 0.6, rim = "#8fd4ff", wear = true, look, glow = 0 } = o;
  P.with(turn(o), () => {
    // the thick neck the head sits on, so that it is never a ball in the air
    const neck = [[540, 300], [740, 300], [762, 372], [780, 432], [640, 480], [500, 432], [518, 372]];
    P.fill(neck, { z: -8, col: FUR.fur, col2: FUR.dark, grad: [560, 360, 760, 480], hard: 0.6, tex: 0.25, rim, rimW: 9, rimDir: [-0.8, -0.4] });
    P.fill([[590, 380], [690, 380], [706, 430], [690, 482], [590, 482], [574, 430]], { z: -8, col: FUR.pale, col2: "#cdb594", grad: [600, 400, 690, 470], hard: 0.5, soft: 7 });
    for (const m of sides) P.line(m([[528, 340], [516, 384], [496, 424], [462, 446]]), [4, 6, 6, 2], INK, { z: -8 });
    P.with(chub, () => {
      calm(P, o);
      const on = { z: 2, clip: SKULL };
      P.fill([[716, 90], [712, 190], [746, 250], [736, 318], [690, 372], [620, 400], [640, 440], [830, 420], [830, 90]], { ...on, col: "#3a3566", a1: 0.45 });
      if (shade > 0.01) P.fill([[490, 60], [790, 60], [790, mix(150, 232, shade)], [720, mix(168, 246, shade)], [640, mix(176, 232, shade)], [560, mix(168, 246, shade)], [490, mix(150, 232, shade)]], { z: 3, clip: SKULL, col: "#181338", a1: 0.72 });
      for (const m of sides) P.line(m([[514, 262], [514, 302], [536, 344], [566, 366]]), [0, 4, 4, 0], rim, { z: 4, clip: SKULL, a1: 0.6 });
      P.line([...SKULL, SKULL[0]], [4.5, 4.5], INK, { z: 5, a1: 0.9, cut: [[420, 60], [860, 60], [860, 250], [420, 250]] });
    });
    eye(P, 576, 208, 1, { lid, look, glow }); eye(P, 704, 208, -1, { lid, look, glow });
    brows(P, sure);
    if (grin > 0.03) maw(P, grin, ["#fff0d4", "#c9b49c"]); else smirk(P, sure);
    scar(P);
    hair(P);
    if (wear) hat(P, { t, rim });
  });
}
export const bust = (P, o = {}) => { P.with((x, y) => [x, y - 26], () => { torso(P); coat(P, o); }); head(P, o); };

// the captain's flipper, wrist at (640, 640), raised; side -1 mirrors it
export function flipper(P, { side = 1, rim = "#8fd4ff" } = {}) {
  P.with(side < 0 ? (x, y) => [1280 - x, y] : (x, y) => [x, y], () => {
    const arm = [[540, 620, 1], [712, 604, 1], [830, 800], [870, 1100], [520, 1100], [548, 780]];
    P.fill(arm, { col: FUR.light, col2: FUR.dark, grad: [560, 700, 800, 820], hard: 0.6, tex: 0.25, ink: INK, inkW: 9, rim, rimW: 18, rimDir: [-0.8, -0.3] });
    const paw = [[560, 620, 1], [522, 540], [512, 440], [526, 358], [556, 318], [586, 340], [596, 300], [630, 278], [658, 306], [676, 288], [712, 296], [724, 336], [752, 342], [766, 390], [756, 484], [728, 566], [700, 622, 1]];
    P.fill(paw, { col: FUR.light, col2: FUR.dark, grad: [560, 340, 720, 540], hard: 0.6, ink: INK, inkW: 10, rim, rimW: 20, rimDir: [-0.8, -0.5], tex: 0.2 });
    for (const q of [[[586, 342], [592, 390], [588, 430]], [[658, 310], [656, 366], [648, 420]], [[722, 340], [714, 388], [700, 434]]]) P.line(q, [10, 7, 0], INK, { clip: paw });
    for (const [x, y] of [[548, 340], [620, 292], [694, 298], [748, 356]]) P.fill([[x - 15, y + 8], [x - 2, y - 30, 1], [x + 15, y + 6]], { col: "#f4ecdc", ink: INK, inkW: 6 });
    P.line([[560, 520], [610, 556], [690, 540]], [0, 7, 0], FUR.dark, { clip: paw });
    P.fill([[556, 584], [706, 572], [716, 640], [556, 656]], { col: FUR.light, col2: FUR.dark, grad: [560, 600, 720, 660], hard: 0.6, soft: 6, tex: 0.2 });
  });
}

const LINE = "#27305a";
const BLUE = { col: "#9fc0f0", col2: "#5a80c8", ink: LINE, inkW: 6, rim: "#e4f0ff", rimW: 9, rimDir: [0, -1], hard: 0.6 };
export const pupFlip = (P, q) => P.fill(q, { ...BLUE, grad: [q[0][0], q[0][1], q[0][0] + 40, q[0][1] + 110] });

// head centre (640, 330), about 460 across. open: the eyes; wow: the little mouth opens
export function pupFace(P, o = {}) {
  const { open = 1, wow = 0, t = 0, look = [0, 0], halo = true } = o;
  if (halo) { const y = 62 + 6 * Math.sin(t * 2.2); P.line([...oval(640, y, 118, 27, 32), [758, y]], 15, "#c99a3a", { wob: 0 }); P.line([...oval(640, y, 118, 27, 32), [758, y]], 8, [1.5, 1.3, 0.55], { wob: 0 }); }
  for (const m of sides) pupFlip(P, m([[462, 520], [380, 540], [300, 618], [268, 690, 1], [346, 680], [430, 652], [500, 610]]));
  P.fill([[640, 420], [500, 450], [424, 560], [408, 800], [872, 800], [856, 560], [780, 450]], { col: "#eef3fc", col2: "#adc2e8", grad: [560, 480, 800, 660], hard: 0.55, ink: LINE, inkW: 7 });
  const head = [[640, 104], [516, 128], [430, 214], [404, 334], [436, 448], [528, 532], [640, 556], [752, 532], [844, 448], [876, 334], [850, 214], [764, 128]];
  P.fill(head, { col: "#f4f8ff", col2: "#bed0f0", grad: [600, 280, 780, 500], hard: 0.45, ink: LINE, inkW: 7.5, rim: "#ffffff", rimW: 10, rimDir: [-0.6, -0.8] });
  P.fill([[640, 300], [500, 330], [446, 420], [500, 508], [640, 548], [780, 508], [834, 420], [780, 330]], { clip: head, col: "#fdf0dc", col2: "#f2dcc0", grad: [640, 380, 640, 540], hard: 0.3, soft: 16 });
  for (const m of sides) {
    const e = m([[534, 342]])[0], [x, y] = [e[0] + look[0], e[1] + look[1]];
    if (open < 0.15) P.line([[x - 40, y - 4], [x, y + 18], [x + 40, y - 4]], [3, 14, 3], LINE);
    else {
      P.fill(oval(x, y, 40, 45 * open, 24), { col: "#0e0a1c", col2: "#3a3470", grad: [x, y - 10, x, y + 34], hard: 0.4, ink: LINE, inkW: 4 });
      P.fill(oval(x - 13, y - 17 * open, 14, 13 * open, 14), { col: [1.3, 1.3, 1.35], wob: 0 });
      P.fill(oval(x + 14, y + 18 * open, 7, 7 * open, 10), { col: "#cdd8ff", wob: 0 });
    }
    P.fill(oval(...m([[470, 418]])[0], 38, 24, 16), { col: "#ff9fb0", a1: 0.85, soft: 9 });
  }
  for (const m of sides) P.fill(m([[640, 396], [600, 384], [560, 408], [556, 448], [590, 472], [640, 462]]), { col: "#fffaf0", col2: "#f0dcc2", grad: [600, 400, 620, 470], hard: 0.6, ink: "#b9925e", inkW: 3 });
  for (const m of sides) for (const [x, y] of [[578, 424], [596, 446], [612, 426], [570, 446]]) P.fill(oval(...m([[x, y]])[0], 3.6, 3.6, 7), { col: "#7a5a3a", wob: 0 });
  if (wow > 0.05) P.fill(oval(640, 500, 20 * wow + 6, 26 * wow, 18), { col: "#3a0f20", ink: LINE, inkW: 5 });
  else P.line([[596, 474], [618, 494], [640, 478], [662, 494], [684, 474]], [3, 8, 6, 8, 3], LINE);
  P.fill([[608, 376], [640, 368], [672, 376], [662, 396], [640, 408], [618, 396]], { col: "#14101e", ink: LINE, inkW: 3 });
  P.fill(oval(628, 380, 9, 5, 9), { col: "#cdd2e8", wob: 0 });
}
export function pupBack(P, { t = 0 } = {}) {
  const up = 14 * Math.sin(t * 8);
  pupFlip(P, [[770, 500], [842 + up * 0.3, 420], [912 + up, 300], [968 + up, 250, 1], [972 + up * 0.6, 340], [920, 450], [838, 560]]);
  for (const m of sides) pupFlip(P, m([[470, 530], [372, 520 + 8 * Math.sin(t * 6)], [280, 560], [232, 626, 1], [330, 632], [420, 634], [500, 610]]));
  P.fill([[640, 420], [500, 450], [424, 560], [408, 800], [872, 800], [856, 560], [780, 450]], { col: "#e6eefb", col2: "#8ea6d8", grad: [560, 480, 800, 660], hard: 0.55, ink: LINE, inkW: 7 });
  const head = [[640, 104], [516, 128], [430, 214], [404, 334], [436, 448], [528, 532], [640, 556], [752, 532], [844, 448], [876, 334], [850, 214], [764, 128]];
  P.fill(head, { col: "#eef4ff", col2: "#a8bce6", grad: [600, 260, 760, 500], hard: 0.45, ink: LINE, inkW: 7.5, rim: "#fff2cc", rimW: 22, rimDir: [-0.4, -0.9] });
  for (const [x, y, r] of [[560, 220, 20], [590, 196, 9], [720, 300, 14]]) P.fill(oval(x, y, r, r * 0.8, 12), { col: "#b9cbee", a1: 0.7 });
  for (const m of sides) for (const [a, b, c] of [[[440, 400], [370, 392], [318, 408]], [[444, 424], [380, 438], [338, 468]]]) P.line(m([a, b, c]), [7, 4, 0], LINE);
  const y = 62 + 6 * Math.sin(t * 2.2);
  P.line([...oval(640, y, 118, 27, 32), [758, y]], 15, "#c99a3a", { wob: 0 }); P.line([...oval(640, y, 118, 27, 32), [758, y]], 8, [1.5, 1.3, 0.55], { wob: 0 });
}
