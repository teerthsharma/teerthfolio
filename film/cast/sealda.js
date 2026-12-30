// Sealda, the seal as the very old, very small green master: moss fur, two long ear tufts, a coarse sand robe, a knotted stick and
// a blade of green light that is the only lamp on him. head(P, o) is on seal-head.js's sheet; bust(P, o, rig) is in frame pixels.
import { oval } from "./hero-kit.js";
import { blade, eyes, INK, muzzle, sober } from "./instinct-seal.js";
import { flip, hash, sealHead, SKULL } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
const FUR = { fur: "#8a9862", dark: "#55653f", light: "#a5b27a", pale: "#d8dab2", nose: "#1f2224" };
const COLD = "#a8dcff";
const AT = { x: 602, y: 422, s: 0.8 };
const BLADE = { grip: [368, 646], tip: [190, 558] };
const seat = (x, y) => [AT.x + (x - 640) * AT.s, AT.y + (y - 235) * AT.s];

const TUFT = [[548, 146], [480, 130], [396, 138], [316, 160], [256, 192], [222, 232], [206, 290, 1], [244, 258], [296, 244], [362, 254], [430, 270], [494, 274], [548, 266]];
const LOCKS = [[[548, 238], [318, 266], 58, 6], [[548, 208], [226, 262], 100, 34], [[546, 172], [292, 158], 56, 16], [[306, 188], [204, 298], 34, 18], [[548, 214], [382, 214], 44, 8]];
const GREEN = [["#a9ba74", "#7f9152", "#566a38", "#35472a", "#eef8c4"], ["#5d704a", "#475838", "#32422c", "#212d22", "#b4d8d0"]];
function tufts(P, t, droop) {
  sides.forEach((m, far) => {
    const pal = GREEN[far], sag = (p) => { const u = Math.max(0, Math.min(1, (540 - p[0]) / 330)); return [p[0], p[1] + droop * u * u + 2 * u * Math.sin(t * 2.4 + far), ...p.slice(2)]; };
    const shape = m(TUFT.map(sag));
    P.fill(shape, { z: -22, col: pal[1], col2: pal[2], grad: [...m([[420, 150]])[0], ...m([[400, 290]])[0]], hard: 0.6, jag: 20, tex: 0.3, ink: INK, inkW: 7, rim: far ? COLD : "#a6ff9c", rimW: far ? 7 : 16, rimDir: far ? [0.4, -0.9] : [-0.2, 1] });
    LOCKS.forEach(([r, e, w, bow], i) => blade(P, [m([sag(r)])[0], m([sag(e)])[0], w, far ? -bow : bow], { z: -20 + i * 0.4, i: i + far * 7, t, wind: 0.35, pal, ink: 3.4, leaf: true }));
    P.line(m([[496, 164], [418, 156], [336, 174], [274, 210]].map(sag)), [0, 13, 9, 0], far ? "#8fb8b4" : "#f4fccd", { z: -16, a1: far ? 0.7 : 1 });
    if (far) P.line(m([[520, 136], [396, 134], [300, 162], [232, 222], [208, 284]].map(sag)), [0, 5, 6, 5, 0], COLD, { z: -15, a1: 0.95 });
  });
}

// big overlapping locks that overhang the lids; cream in the lamp, blue-grey away from it
const SNOW = [["#fffdf0", "#e2e8d4", "#9aa890", "#5b6a58", "#ffffff"], ["#c4d4d6", "#8fa4ac", "#607480", "#3f5060", "#eef8ff"]];
function brows(P, t) {
  sides.forEach((m, far) => {
    [[[618, 172], [540, 120], 30, 16], [[622, 176], [458, 214], 44, 24], [[616, 170], [478, 150], 40, 18], [[614, 180], [522, 226], 26, 12]].forEach(([r, e, w, bow], i) => blade(P, [m([r])[0], m([e])[0], w, far ? -bow : bow], { z: 38 + i * 0.3, i: i + far * 5, t, wind: 0.3, pal: SNOW[far], ink: 3, leaf: true }));
    P.line(m([[610, 166], [566, 146], [520, 160]]), [0, 5, 0], [1.25, 1.3, 1.15], { z: 40, a1: far ? 0.5 : 1 });
  });
}
// long tapered whiskers from the muzzle spots, out past the face and over the collar
export function whiskers(P, t) {
  for (const [m, far] of [[id, 0], [flip, 1]]) [[[598, 258], [520, 236], [428, 262]], [[592, 267], [510, 268], [404, 322]], [[598, 275], [520, 300], [420, 380]], [[588, 281], [530, 330], [452, 424]], [[606, 284], [570, 340], [516, 408]]].forEach((q, i) => {
    const w = 4 * Math.sin(t * 2.6 + i + far), s = m([q[0], [q[1][0], q[1][1] + w * 0.4], [q[2][0], q[2][1] + w]]);
    P.line(s, [8, 5.6, 0], INK, { z: 42 }); P.line(s, [5, 3.2, 0], far ? "#b4d0d8" : "#f8ffe8", { z: 42 });
    P.fill(oval(...m([q[0]])[0], 3.4, 3, 8), { z: 43, col: INK });
  });
}

export function head(P, o = {}) {
  const t = o.t ?? 0, open = o.open ?? 0.46;
  tufts(P, t, o.droop ?? 0);
  [[[646, 138], [618, 70], [566, 42], 11], [[668, 140], [658, 56], [606, 4], 14], [[690, 140], [696, 70], [656, 30], 9], [[622, 146], [580, 92], [528, 86], 8], [[708, 148], [728, 96], [704, 68], 7]].forEach(([r, m, e, w], i) => {
    const sway = 7 * Math.sin(t * 2.2 + i * 1.3), q = [r, [m[0] + sway * 0.4, m[1]], [e[0] + sway, e[1] + 2 * Math.cos(t * 2 + i)]];
    P.line(q, [w + 4.4, w * 0.6 + 3, 0], INK, { z: 2 }); P.line(q, [w, w * 0.55, 0], i % 2 ? "#cfe0d8" : "#f6f8ea", { z: 2 });
  });
  P.with((x, y) => sober(...muzzle(x, y)), () => sealHead(P, { t, grin: 0, four: false, open: 0, low: 0, pal: FUR }));
  for (const m of sides) P.fill(m([[632, 276], [612, 256], [592, 250], [572, 268], [574, 286], [594, 293], [626, 291]]), { z: 27, col: "#e6e7c6", a1: 0.7, soft: 7 });
  P.with((x, y) => { const cx = x < 640 ? 576 : 704; return [cx + (x - cx) * 1.24, 204 + (y - 204) * 1.36]; }, () => {
    if (!o.shut) return eyes(P, { open, iris: { col: "#f2a93c", dark: "#6b2f0c", ink: "#1b0c0a", glow: [0.09, 0.05, 0.01] }, glow: 1 });
    for (const m of sides) {
      P.fill(m([[534, 189], [574, 187], [613, 209], [578, 217], [545, 202]]), { z: 14, col: "#8a9862", col2: "#55653f", grad: [575, 214, 575, 188], ink: INK, inkW: 2 });
      P.line(m([[534, 192], [562, 209], [592, 213], [615, 209]]), [1.6, 6, 6, 2], INK, { z: 15 });
    }
  });
  const fold = (q, w, z = 16) => { P.line(q, [0, w, w * 0.8, 0], INK, { z, a1: 0.85 }); P.line(q.map(([x, y]) => [x, y + 5]), [0, w * 0.7, 0], "#c6d292", { z, a1: 0.55 }); };
  for (const m of sides) {
    fold(m([[540, 216], [560, 229], [584, 232], [608, 222]]), 4.2);
    fold(m([[530, 226], [552, 244], [576, 248], [600, 240]]), 3.4);
    fold(m([[528, 244], [540, 257], [556, 262], [572, 258]]), 2.8);
    fold(m([[620, 214], [612, 232], [600, 246], [590, 250]]), 2.4);
  }
  for (const [y, w, k] of [[164, 34, 3.2], [146, 66, 3.8], [127, 54, 3]]) fold([[640 - w, y + 7], [640 - w / 2, y - 1], [640 + w / 3, y + 3], [640 + w, y + 6]], k, 14);
  for (const [x, y, r] of [[576, 122, 7], [590, 134, 4], [714, 136, 6], [700, 114, 3.5]]) P.fill(oval(x, y, r, r * 0.75, 10), { z: 12, clip: SKULL, col: "#3f5130", a1: 0.6 });
  // one lamp, low on his left: a hard terminator, the far side dropped, a thin cold edge
  P.fill([[702, 80], [672, 150], [690, 204], [668, 244], [684, 296], [662, 340], [650, 410], [830, 410], [830, 80]], { z: 34, clip: SKULL, col: "#0b1820", a1: 0.68 });
  P.fill([[500, 196], [532, 250], [590, 300], [640, 352], [660, 400], [500, 400]], { z: 35, clip: SKULL, col: [0.1, 0.42, 0.14], add: 1, soft: 30, wob: 0 });
  P.line([[506, 236], [506, 292], [516, 326], [552, 366], [608, 388]], [0, 9, 11, 9, 0], [0.55, 1.5, 0.6], { z: 36, add: 0.6, a1: 0.95 });
  P.line([[718, 118], [756, 160], [772, 214], [776, 270], [766, 326]], [0, 4.5, 5.5, 5, 0], COLD, { z: 0, a1: 0.95 });
  if (!o.shut) for (const [x, k] of [[571, 1], [704, 0.55]]) P.fill(oval(x, 210, 3.8, 3.8, 8), { z: 37, col: [1.6 * k, 2.8 * k, 1.8 * k], wob: 0 });
  brows(P, t);
  if (!o.noWhisk) whiskers(P, t);
}

const SAND = { col: "#b08f5e", col2: "#2f241e", hard: 0.55, jag: 14, tex: 0.6, ink: INK, inkW: 5 };
// a few long folds: dark crease, a lit lip beside it
function cloth(P, q, g, o = {}) {
  P.fill(q, { ...SAND, grad: g, ...o });
  const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x0 = Math.min(...xs), w = Math.max(...xs) - x0, y0 = Math.min(...ys), h = Math.max(...ys) - y0;
  for (const [u, v, du] of [[0.3, 0.2, -0.08], [0.62, 0.3, 0.06]]) {
    const l = [[x0 + w * u, y0 + h * v], [x0 + w * (u + du), y0 + h * (v + 0.35)], [x0 + w * (u + du * 0.5), y0 + h * 0.96]];
    P.line(l, [0, 8, 2], "#1a100c", { clip: q, a1: 0.7 }); P.line(l.map(([x, y]) => [x - 7, y]), [0, 4, 1], "#e8c993", { clip: q, a1: 0.55 });
  }
}

function hood(P) {
  cloth(P, [[602, 452], [514, 462], [462, 512], [448, 576], [504, 618], [602, 632], [700, 618], [756, 576], [742, 512], [690, 462]], [480, 480, 720, 600], { col: "#8a6a47", col2: "#201815", rim: COLD, rimW: 6, rimDir: [0.9, -0.4] });
}

function collar(P) {
  const q = [[470, 286], [505, 290], [538, 320], [580, 348], [640, 358], [700, 348], [742, 320], [775, 290], [810, 286], [846, 340], [834, 404], [770, 446], [700, 468], [640, 474], [580, 468], [510, 446], [446, 404], [434, 340]];
  P.with(seat, () => {
    cloth(P, q, [500, 330, 770, 420], { col: "#6e5334", inkW: 7 });
    for (const [f, edge, col] of [
      [[[810, 286], [846, 340], [834, 404], [770, 446], [676, 470], [640, 446], [690, 398], [742, 336], [774, 290]], [[774, 290], [742, 336], [690, 398], [640, 446]], "#94744a"],
      [[[470, 286], [506, 290], [540, 338], [592, 398], [668, 468], [628, 486], [510, 446], [446, 404], [434, 340]], [[506, 290], [540, 338], [592, 398], [668, 468]], "#b8955f"],
    ]) {
      cloth(P, f, [480, 320, 780, 470], { col, inkW: 6 });
      const out = edge[0][0] < 640 ? -34 : 34, l = edge.map(([x, y], i) => [x + out * (1 - 0.2 * i), y + 9 * i]);
      P.line(l, [3, 9, 8, 0], INK, { clip: f }); P.line(l.map(([x, y]) => [x, y - 9]), [0, 7, 6, 0], "#e4c38c", { clip: f, a1: 0.8 });
    }
    P.line([[478, 300], [508, 306], [532, 336]], [0, 9, 0], [0.5, 1.3, 0.55], { clip: q, add: 0.6 });
    P.line([[780, 292], [836, 340], [826, 402], [766, 444]], [0, 6, 6, 0], COLD, { a1: 0.9 });
    P.fill([[420, 360], [520, 410], [620, 452], [690, 470], [640, 510], [420, 470]], { clip: q, col: [0.12, 0.6, 0.18], add: 1, soft: 30, wob: 0 });
    P.line([[438, 396], [480, 440], [560, 466], [640, 474]], [0, 9, 8, 0], [0.5, 1.6, 0.65], { add: 0.7 });
  });
}

function robe(P) {
  const q = [[540, 548], [494, 596], [466, 660], [444, 716, 1], [530, 706], [602, 718], [682, 706], [760, 716, 1], [738, 650], [710, 590], [664, 548]];
  P.fill(oval(602, 714, 210, 22), { col: "#020208", a1: 0.75, soft: 16 });
  for (const m of [(p) => p, (p) => p.map(([x, y]) => [1204 - x, y])]) {
    P.fill(m([[560, 696], [522, 708], [484, 728], [516, 724], [528, 736], [548, 724], [568, 734], [592, 708]]), { col: "#7f9152", col2: "#2b3b2a", grad: [580, 700, 500, 732], hard: 0.55, ink: INK, inkW: 5, rim: "#b6ffb0", rimW: 5, rimDir: [-0.6, 0.7] });
  }
  cloth(P, q, [480, 600, 720, 660]);
  for (let i = 0; i < 19; i++) { const x = 450 + 17 * i, y = 706 + 8 * Math.sin(i * 2.1), d = 8 + 16 * hash(i + 5); P.fill([[x - 9, y - 6, 1], [x + 9, y - 6, 1], [x - 3 + 7 * hash(i), y + d, 1]], { col: i % 3 ? "#8a6a47" : "#5c4430", ink: INK, inkW: 2.6 }); }
  for (const l of [[[548, 600], [524, 656], [516, 712]], [[610, 610], [598, 662], [604, 716]], [[668, 596], [690, 650], [686, 708]]]) { P.line(l, [0, 9, 8], "#140d0a", { clip: q, a1: 0.85 }); P.line(l.map(([x, y]) => [x - 9, y]), [0, 4, 3], "#d5b07a", { clip: q, a1: 0.6 }); }
  P.line([[470, 668], [602, 684], [736, 668]], [22, 26, 22], INK, { clip: q }); P.line([[470, 668], [602, 684], [736, 668]], [14, 18, 14], "#4a3324", { clip: q });
  P.line([[540, 556], [494, 600], [466, 662], [446, 712]], [0, 7, 7, 0], [0.5, 1.3, 0.55], { add: 0.6 });
  P.line([[668, 552], [712, 592], [740, 652], [758, 710]], [0, 5, 5, 0], COLD, { a1: 0.85 });
}

function arm(P, sleeve, cuff, paw, lit, held) {
  cloth(P, sleeve, [sleeve[0][0], sleeve[0][1], sleeve[0][0] + 110, sleeve[0][1] + 130], { rim: lit ? "#b6ffb0" : COLD, rimW: 7, rimDir: lit ? [-0.5, 0.85] : [0.8, -0.6], ...(!lit && { col: "#8a6c4a", col2: "#1c1514" }) });
  P.line([sleeve[0], sleeve[1], sleeve[2]].map(([x, y]) => [x, y + 9]), [0, 6, 0], lit ? "#dcb983" : "#b49a70", { clip: sleeve });
  P.line([sleeve[0], [(sleeve[0][0] + cuff[0]) / 2, (sleeve[0][1] + cuff[1]) / 2 + 30], [cuff[0], cuff[1] + 8]], [0, 9, 0], "#120c0a", { clip: sleeve, a1: 0.8 });
  const [x, y, rx, ry] = cuff;
  P.fill(oval(x, y, rx, ry, 18), { col: "#120c0c", ink: INK, inkW: 5 });
  P.line(oval(x, y, rx - 3, ry - 3, 18).concat([[x + rx - 3, y]]), [5, 5], lit ? "#d9b47e" : "#8e7452");
  held?.();
  P.fill(paw, { col: lit ? "#a5b27a" : "#6c7d55", col2: "#2b3b2a", grad: [paw[0][0] - 20, paw[0][1] + 30, paw[0][0] + 40, paw[0][1] - 20], hard: 0.55, jag: 7, tex: 0.3, ink: INK, inkW: 5, rim: lit ? "#b6ffb0" : COLD, rimW: 7, rimDir: lit ? [-0.5, 0.85] : [0.9, -0.3] });
}

const WOOD = [[840, 714], [828, 640], [842, 566], [826, 480], [842, 402], [828, 340], [844, 292], [830, 262], [802, 258], [780, 276]];
export function stick(P) {
  P.fill(oval(840, 716, 46, 9), { col: "#020208", a1: 0.7, soft: 7 });
  P.line(WOOD, [26, 30, 34, 29, 32, 29, 34, 40, 36, 24], INK);
  P.line(WOOD, [16, 20, 24, 19, 22, 19, 24, 30, 26, 15], "#7a5a3e");
  P.line(WOOD.map(([x, y]) => [x - 6, y]), [0, 6, 7, 6, 6, 6, 7, 8, 6, 0], "#c39a68");
  P.line(WOOD.map(([x, y]) => [x + 9, y]), [0, 4, 4, 4, 4, 4, 4, 4, 3, 0], COLD, { a1: 0.6 });
  for (const [x, y, r] of [[826, 480, 16], [828, 340, 14], [840, 274, 25], [834, 614, 13]]) {
    P.fill(oval(x, y, r, r * 1.15, 11), { col: "#8a6744", col2: "#34231a", grad: [x - r, y - r, x + r, y + r], hard: 0.6, jag: 9, tex: 0.5, ink: INK, inkW: 4 });
    P.line([[x - r * 0.5, y + r * 0.2], [x - r * 0.1, y - r * 0.4], [x + r * 0.4, y - r * 0.1], [x + r * 0.1, y + r * 0.3]], [0, 3.4, 3, 0], "#241610");
  }
}

export function saber(P, o = {}) {
  const [ax, ay] = BLADE.grip, [bx, by] = BLADE.tip, t = o.t ?? 0, L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
  const at = (u, v = 0) => [ax + dx * u - dy * v, ay + dy * u + dx * v], k = 1 + 0.06 * Math.sin(t * 23);
  P.line([at(8), at(L)], [110, 110], [0.05, 0.42, 0.12], { add: 1, soft: 55, a1: 0.5 * k, wob: 0 });
  P.line([at(6), at(L - 2)], [34, 30], [0.16, 1.25, 0.34], { add: 0.55, soft: 7, wob: 0 });
  P.line([at(4), at(L)], [23, 20], [0.45, 2.1, 0.7], { wob: 0 });
  P.line([at(6), at(L - 4)], [10, 8], [2.8, 3.2, 2.8], { wob: 0 });
  const grip = [at(-78), at(2)];
  P.line(grip, [32, 32], INK); P.line(grip, [23, 23], "#3d3a48");
  for (let i = 0; i < 6; i++) P.line([at(-66 + 11 * i, -12), at(-60 + 11 * i, 12)], [3.6, 3.6], "#c9a56c");
  P.line([at(-3, -18), at(-3, 18)], [13, 13], INK); P.line([at(-3, -15), at(-3, 15)], [7, 7], "#d9c38c");
  P.fill(oval(...at(-84), 15, 15, 12), { col: "#b8b4ac", col2: "#3c3a46", grad: [...at(-72, -10), ...at(-94, 10)], hard: 0.6, ink: INK, inkW: 4 });
}

const motes = (P, t) => {
  for (let i = 0; i < 80; i++) {
    const u = (hash(i + 2) + t * 0.03) % 1, x = 140 + 660 * hash(i + 31) + 14 * Math.sin(t + i), y = 730 - 520 * u, near = Math.max(0, 1 - Math.hypot(x - 330, y - 570) / 480), r = 0.8 + 3.6 * hash(i + 51) ** 4;
    P.fill(oval(x, y, r, r, 8), { col: [0.6, 2, 0.8], wob: 0, soft: r * 0.6, a1: near });
  }
};

// the bust from the side, facing right: a narrow body with the hood down its back and the collar's V at the front edge
function profile(P, o, rig) {
  cloth(P, [[566, 478], [508, 490], [474, 540], [486, 592], [536, 580], [600, 510]], [480, 480, 590, 590], { col: "#8a6a47", col2: "#201815", rim: COLD, rimW: 6, rimDir: [-0.9, -0.4] });
  P.fill(oval(596, 716, 150, 20), { col: "#020208", a1: 0.75, soft: 16 });
  P.fill([[644, 696], [682, 708], [720, 728], [688, 724], [676, 736], [656, 724], [636, 734], [612, 708]], { col: "#7f9152", col2: "#2b3b2a", grad: [624, 700, 704, 732], hard: 0.55, ink: INK, inkW: 5, rim: "#b6ffb0", rimW: 5, rimDir: [0.6, 0.7] });
  const q = [[548, 505], [506, 545], [488, 620], [472, 716, 1], [540, 704], [606, 720], [668, 706], [712, 716, 1], [704, 640], [716, 566], [706, 505]];
  cloth(P, q, [490, 600, 710, 660]);
  P.line([[470, 668], [600, 684], [716, 668]], [22, 26, 22], INK, { clip: q }); P.line([[470, 668], [600, 684], [716, 668]], [14, 18, 14], "#4a3324", { clip: q });
  P.line([[546, 512], [506, 552], [490, 624], [478, 708]], [0, 7, 7, 0], [0.5, 1.3, 0.55], { add: 0.6 });
  const sleeve = [[566, 556], [608, 552], [648, 606], [668, 650], [634, 670], [590, 640], [558, 592]];
  cloth(P, sleeve, [570, 560, 660, 660], { col: "#8a6c4a", col2: "#2a1d18" });
  P.fill(oval(651, 658, 18, 12, 14), { col: "#120c0c", ink: INK, inkW: 5 });
  P.with(seat, () => (rig ? P.with(rig, () => side(P, o)) : side(P, o)));
  cloth(P, [[500, 488], [540, 516], [602, 530], [670, 512], [716, 480], [726, 520], [716, 566], [660, 560], [566, 548], [506, 524]], [520, 490, 700, 570], { col: "#6e5334", inkW: 7 });
  for (const [f, lip, col] of [
    [[[716, 480], [728, 522], [724, 560], [708, 608, 1], [690, 560], [690, 510]], [[716, 484], [724, 528], [708, 600]], "#94744a"],
    [[[526, 512], [590, 530], [660, 556], [708, 608, 1], [656, 592], [590, 560], [520, 540]], [[532, 516], [650, 556], [704, 602]], "#b8955f"],
  ]) {
    cloth(P, f, [520, 500, 720, 600], { col, inkW: 6 });
    P.line(lip, [0, 7, 0], "#e4c38c", { a1: 0.85 });
  }
  P.line([[506, 520], [566, 548], [650, 588], [704, 606]], [0, 8, 8, 0], [0.5, 1.5, 0.6], { add: 0.6 });
  motes(P, o.t ?? 0);
}

// o.saber false: the hilt stays dark; o.stick false: he has let go of it; o.arm false: no stick arm
export function bust(P, o = {}, rig) {
  if (o.face === side) return profile(P, o, rig);
  if (o.stick !== false) stick(P);
  hood(P);
  robe(P);
  const on = (draw) => P.with(seat, () => (rig ? P.with(rig, draw) : draw()));
  on(() => (o.face ?? head)(P, { ...o, noWhisk: true }));
  collar(P);
  if (!o.face) on(() => whiskers(P, o.t ?? 0));
  if (o.arm !== false) {
    // elbow out and down, forearm back up to the stick beside him, the cuff open toward us
    arm(P, [[668, 560], [724, 566], [790, 600], [806, 566], [800, 536], [852, 530], [862, 590], [838, 644, 1], [790, 652], [720, 634], [672, 618]], [826, 540, 30, 19], [[812, 532], [820, 504], [848, 492], [872, 508], [874, 536], [852, 552], [826, 550]], false);
    for (const y of [516, 532]) P.line([[842, y - 6], [862, y - 2], [874, y + 5]], [0, 4, 0], INK);
  }
  arm(P, [[540, 590], [496, 592], [458, 628], [428, 646], [402, 632], [400, 686], [440, 710], [492, 700], [540, 650]], [406, 660, 17, 31], [[414, 640], [392, 632], [368, 644], [362, 666], [376, 684], [402, 688], [424, 676]], true, () => {
    if (o.saber !== false) return saber(P, o);
    const [x, y] = BLADE.grip;
    P.line([[x + 66, y + 33], [x - 2, y - 1]], [32, 32], INK); P.line([[x + 66, y + 33], [x - 2, y - 1]], [23, 23], "#3d3a48");
    P.fill(oval(x - 6, y - 3, 46, 40), { col: [0.1, 0.55, 0.18], add: 1, soft: 40, wob: 0 });
  });
  for (const y of [658, 673]) P.line([[388, y - 8], [372, y - 2], [364, y + 4]], [0, 4, 0], INK);
  motes(P, o.t ?? 0);
}

// from behind, mid-turn: a plain moss dome, the white hairs, both tufts flung right as long smears, one seam down the robe
export function back(P, k = 0.5) {
  // k: how far round he is; the seam and the hair roots cross from left of the middle to right, the smears shorten
  const dx = 60 * k - 30, smear = 1 - 0.4 * k;
  P.with(seat, () => {
    [[[560, 196], [700, 104], [930, 92], [1190, 66], [1010, 134], [880, 150], [1040, 160], [760, 214]], [[700, 190], [900, 168], [1080, 190], [1260, 236], [1060, 236], [1150, 276], [900, 262], [690, 300]]].forEach((q, far) => {
      const shape = q.map(([x, y], i) => [q[0][0] + (x - q[0][0]) * smear, y, i === 3 || i === 5 ? 1 : 0]);
      P.fill(shape, { col: GREEN[far ? 0 : 1][1], col2: GREEN[far ? 0 : 1][3], grad: [700, 150, 1200, 240], hard: 0.6, jag: 20, tex: 0.3, ink: INK, inkW: 7, rim: "#a6ff9c", rimW: 9, rimDir: [0, 1] });
      for (const d of [-22, 4, 30]) P.line([[q[0][0] + 60, q[0][1] + d * 0.6 + 40], [q[2][0], q[2][1] + 46 + d], [q[3][0] + 30, q[3][1] + 6 + d * 0.3]].map(([x, y]) => [q[0][0] + (x - q[0][0]) * smear, y]), [0, 7, 0], d ? "#c6d292" : "#eef8c4", { a1: 0.85 });
    });
    // his face on the far side shows past the outline: cheek and muzzle go out of sight on the left, then come round on the right
    const turned = Math.abs(2 * k - 1);
    if (turned > 0.1) {
      const out = k < 0.5 ? -1 : 1, q = (l) => l.map(([u, y, c]) => [640 + out * (148 + (u > 0 ? u * turned : u)), y, c]);
      const cheek = q([[-60, 176], [0, 184], [44, 200], [88, 222], [96, 250], [78, 278], [36, 292], [-30, 300]]);
      P.fill(cheek, { col: FUR.fur, col2: FUR.dark, grad: [640 + out * 150, 200, 640 + out * 200, 290], hard: 0.55, tex: 0.3, ink: INK, inkW: 7, rim: "#b6ffb0", rimW: 10, rimDir: [out, -0.4] });
      P.fill(q([[4, 232], [56, 222], [94, 244], [76, 276], [34, 288], [0, 280]]), { clip: cheek, col: "#e6e7c6", col2: "#a5b27a", grad: [640 + out * 170, 230, 640 + out * 190, 290], hard: 0.5 });
      P.fill(q([[72, 222], [92, 226], [98, 240], [82, 246], [70, 236]]), { col: FUR.nose, ink: INK, inkW: 4 });
      for (const [a, b] of [[[120, 252], [150, 282]], [[108, 280], [126, 326]], [[78, 296], [72, 350]]]) { const w = q([[60, 260], a, b]); P.line(w, [8, 5.6, 0], INK); P.line(w, [5, 3.2, 0], "#f8ffe8"); }
      const brow = q([[-20, 196], [30, 168], [86, 182]]);
      P.line(brow, [22, 14, 0], INK); P.line(brow, [15, 9, 0], "#f6f8ea");
      if (turned > 0.6) P.fill(q([[8, 206, 1], [36, 198], [52, 210, 1], [28, 218]]), { col: "#f2a93c", ink: INK, inkW: 4 });
    }
    // wider than tall from behind: a seal's round head, not a post
    const dome = SKULL.map(([x, y, c]) => [640 + (x - 640) * 1.18, 330 + (y - 330) * 0.86, c]);
    P.fill(dome, { col: "#71864c", col2: "#2b3b2a", grad: [560, 120, 720, 360], hard: 0.55, tex: 0.3, ink: INK, inkW: 7, rim: "#b6ffb0", rimW: 16, rimDir: [-0.9, -0.3] });
    for (const q of [[[600, 142], [636, 106], [702, 96]], [[636, 132], [690, 80], [770, 68]], [[668, 140], [722, 122], [778, 130]]]) { const h = q.map(([x, y]) => [x + dx + 5, y]); P.line(h, [13, 8, 0], INK); P.line(h, [8, 5, 0], "#eef4ea"); }
  });
  // sloped shoulders and a torn hem: a cloak, with the hood hanging down it
  const q = [[540, 428], [446, 468], [376, 548], [340, 650], [280, 732, 1], [382, 704, 1], [456, 744, 1], [542, 710, 1], [628, 746, 1], [716, 708, 1], [804, 740, 1], [920, 726, 1], [858, 640], [826, 540], [756, 464], [664, 428], [602, 436]];
  cloth(P, q, [420, 440, 800, 660], { col: "#8a6a47", col2: "#201815", rim: "#b6ffb0", rimW: 10, rimDir: [-0.9, -0.2], inkW: 7 });
  const hood = [[506, 446, 1], [602, 436], [702, 444, 1], [682, 540], [602 + dx, 628, 1], [552, 548]];
  P.fill(hood, { col: "#6e5334", col2: "#2a1d18", grad: [540, 450, 660, 590], hard: 0.45, jag: 12, tex: 0.6, ink: INK, inkW: 7, rim: "#b6ffb0", rimW: 9, rimDir: [-0.8, 0.3] });
  P.line([[602 + dx, 440], [612 + dx, 540], [606 + dx, 624], [600 + dx, 724]], [2, 7, 6, 2], INK);
}

// the head in profile, facing right, mid-turn: one heavy lid, the muzzle out in front, the near tuft flung back
export function side(P, o = {}) {
  const t = o.t ?? 0;
  P.with((x, y) => [x + 70, y + 8], () => tufts(Object.assign(Object.create(P), { fill: (q, f) => f.z !== undefined && q[0][0] < 640 && P.fill(q, f), line: (q, w, c, f) => q[0][0] < 640 && P.line(q, w, c, f) }), t, -20));
  const skull = [[640, 100], [574, 112], [526, 160], [508, 232], [522, 310], [566, 368], [640, 396], [712, 382], [750, 340], [800, 322], [850, 290], [858, 254], [836, 232], [790, 216], [756, 196], [738, 148], [696, 112]];
  P.fill(skull, { col: FUR.fur, col2: FUR.dark, grad: [700, 180, 560, 330], hard: 0.55, tex: 0.3, ink: INK, inkW: 7, rim: COLD, rimW: 10, rimDir: [-0.9, -0.3] });
  P.fill([[752, 240], [806, 222], [850, 244], [856, 272], [840, 298], [792, 320], [744, 322], [720, 288]], { clip: skull, col: "#e6e7c6", col2: "#a5b27a", grad: [800, 240, 780, 320], hard: 0.5 });
  P.fill([[500, 290], [600, 330], [700, 350], [760, 330], [760, 420], [500, 420]], { clip: skull, col: [0.1, 0.42, 0.14], add: 1, soft: 30, wob: 0 });
  P.fill([[824, 226], [856, 232], [868, 250], [854, 264], [832, 256]], { col: FUR.nose, ink: INK, inkW: 5 });
  P.line([[856, 278], [814, 294], [772, 292], [752, 280]], [2, 6, 5, 0], INK);
  const eye = [[668, 204, 1], [700, 188], [738, 196, 1], [712, 214], [688, 214]];
  P.fill(eye, { col: "#f2a93c", col2: "#6b2f0c", grad: [704, 214, 704, 190], ink: INK, inkW: 4 });
  P.fill(oval(718, 204, 6, 9, 10), { clip: eye, col: "#1b0c0a" });
  P.line([[662, 204], [700, 194], [742, 198]], [3, 10, 4], INK);
  for (const w of [4.2, 3]) P.line(w > 4 ? [[660, 224], [706, 232], [740, 218]] : [[668, 242], [704, 248], [730, 238]], [0, w, 0], INK, { a1: 0.85 });
  blade(P, [[748, 178], [548, 118], 30, 18], { i: 1, t, wind: 0.3, pal: SNOW[0], ink: 3, leaf: true });
  blade(P, [[744, 186], [592, 176], 22, 10], { i: 2, t, wind: 0.3, pal: SNOW[0], ink: 3, leaf: true });
  for (const [a, b, c] of [[[600, 108], [558, 76], [508, 74]], [[640, 100], [620, 52], [574, 38]], [[672, 106], [668, 66], [636, 40]]]) { P.line([a, b, c], [13, 8, 0], INK); P.line([a, b, c], [8, 5, 0], "#f6f8ea"); }
  for (const [m, e] of [[[880, 262], [940, 300]], [[872, 290], [908, 350]], [[842, 316], [840, 384]], [[760, 268], [672, 300]]]) { const q = [[808, 272], m, e]; P.line(q, [8, 5.6, 0], INK); P.line(q, [5, 3.2, 0], "#f8ffe8"); }
}
