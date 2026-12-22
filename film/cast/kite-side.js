// KITE from the side, stood on the parapet and facing the city, the smoking rail laid across it.
import { mix } from "../painter.js";
import { badge, bentOutline, fork, hairBack, INK, lock, wet } from "./kite.js";

const COAT = { base: "#f0b21e", dark: "#bd7417", deep: "#6d3a1c" };
const HAIR = ["#5d548c", "#2b234f", "#140f2b"], LIT = ["#8a82c0", "#5d548c", "#2b234f"];
const NAVY = { base: "#1c2247", dark: "#0c0e24", lit: "#4553a0" };
const disc = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);
const FIST = [662, 478];

// the profile head, in head coordinates about (640, 220), facing left. glance 0..1: the eye comes round to the lens
function profile(P, t, glance) {
  hairBack(P, { t, wind: 1, rim: "#ffd23a", glow: 0.6 });
  const dome = [[640, 108], [704, 114], [756, 150], [778, 214], [770, 282], [736, 342], [680, 370], [604, 366], [552, 348], [526, 320, 1], [494, 318], [464, 302], [448, 278], [444, 256], [452, 238], [474, 230], [510, 228], [532, 204], [546, 164], [584, 122]];
  P.fill(dome, { col: "#eee6da", ink: INK, inkW: 5, tex: 0.22, rim: "#ffe27a", rimW: 12, rimDir: [-1, -0.2] });
  const C = { clip: dome };
  P.fill([[640, 90], [800, 130], [800, 380], [650, 390], [690, 320], [676, 240], [640, 170], [590, 126]], { ...C, col: "#8f9bb5" });
  P.fill([[520, 330], [600, 342], [690, 330], [740, 300], [760, 390], [520, 390]], { ...C, col: "#a7aac4" });
  P.fill(disc(618, 270, 26, 15), { col: "#ff8f9e", a1: 0.6, soft: 7 });
  // muzzle pad, nose, mouth, whiskers streaming ahead of him
  P.fill([[452, 262], [470, 244], [504, 242], [538, 262], [540, 294], [514, 316], [476, 312], [450, 290]], { col: "#f5ddb4", shade: "#d7ab80", shadeW: 14, light: [-0.3, -0.95], ink: INK, inkW: 3.4 });
  P.fill(disc(458, 248, 18, 14), { col: "#232636", ink: INK, inkW: 3 });
  P.line([[450, 243], [461, 238], [470, 243]], [0, 4, 0], "#c3c8dc");
  P.line([[462, 300], [490, 312 + 5 * glance], [520, 308], [538, 294 - 12 * glance]], [2, 5, 4, 1.5], INK);
  for (const [x, y] of [[484, 272], [500, 284], [482, 294], [514, 270]]) P.fill(disc(x, y, 4, 4, 8), { col: "#5a3326", wob: 0 });
  [[268, 262, 244], [282, 290, 292], [296, 314, 340]].forEach(([y0, y1, y2], i) => {
    const q = [[488, y0], [428, y1], [372 + i * 16, y2 + 3 * Math.sin(t * 3 + i)]];
    P.line(q, [7, 5, 0], INK);
    P.line(q, [3.4, 2.4, 0], "#fff8ec");
  });
  // one big eye under a flat brow
  const ball = disc(588, 214, 25, 31);
  P.fill(ball, { col: "#071024", col2: "#1591b4", grad: [588, 200, 588, 246], hard: 0.3, ink: INK, inkW: 4.5 });
  P.fill(disc(582 + 9 * glance, 218, 10, 15), { col: "#050912" });
  P.fill(disc(578 + 9 * glance, 204, 8, 10), { col: [1.9, 2, 2.1], wob: 0 });
  P.fill(disc(596, 232, 4), { col: [1.8, 2, 2.1], wob: 0 });
  const lid = 188 + 16 * glance;
  P.fill([[540, 150, 1], [640, 150, 1], [640, lid, 1], [540, lid - 4, 1]], { clip: disc(588, 214, 29, 36), col: "#c6cad8" });
  P.line([[560, lid - 3], [590, lid], [618, lid + 1]], [2, 8, 3], INK);
  P.fill([[548, 170, 1], [590, 164], [642, 174, 1], [636, 185], [590, 177], [552, 181]], { col: "#2b234f", ink: INK, inkW: 2 });
  // the mane over the back of the skull
  const cap = [[550, 156], [566, 112], [622, 84], [702, 80], [768, 112], [802, 176], [806, 250, 1], [778, 270], [782, 340, 1], [746, 282], [720, 352, 1], [712, 258], [672, 300, 1], [676, 204], [648, 152], [598, 140], [566, 176, 1]];
  P.fill(cap, { col: HAIR[0], col2: HAIR[1], grad: [760, 120, 660, 300], hard: 0.6, jag: 14, ink: INK, inkW: 4, tex: 0.32, rim: "#cdd2f2", rimW: 14, rimDir: [0.2, -1] });
  [[[640, 92], [706, 100], [808, 266], -0.2], [[622, 96], [684, 92], [704, 232], -0.22], [[650, 90], [702, 82], [868, 150], -0.16], [[634, 92], [666, 106], [534, 168], 0.2]].forEach(([a, c, tip, bow], i) => {
    const sway = (i < 3 ? 6 : 2) * Math.sin(t * 5.3 + i * 1.7);
    lock(P, a, c, [tip[0] + sway, tip[1] + sway * 0.6], bow, i % 2 ? LIT : HAIR, { z: 9, split: 0.4, rim: "#cdd2f2", hi: i === 0 });
  });
  // goggles pushed up, seen edge on
  P.line([[574, 138], [650, 132], [730, 160], [792, 196]], [15, 15, 12], INK);
  P.line([[574, 138], [650, 132], [730, 160], [792, 196]], [8, 8, 6], "#8a4a32");
  for (const [x, y, k] of [[552, 126, 0.7], [584, 134, 1]]) {
    P.fill(disc(x, y, 22 * k, 30 * k), { col: "#c98a3e", ink: INK, inkW: 3.2, shade: "#6e4320", shadeW: 12, rim: "#ffd58a", rimW: 5, rimDir: [-0.6, -0.8] });
    P.fill(disc(x - 4 * k, y, 13 * k, 20 * k), { col: "#10546e", col2: "#4ee3f0", grad: [x, y - 20, x, y + 20], hard: 0.5, ink: INK, inkW: 2.4 });
    P.line([[x - 11 * k, y - 4], [x - 1, y - 14 * k]], [0, 5 * k, 0], "#dffbff");
  }
}

// spin 0..1: the twirl of the rail about the fist, held clear of the arm as up, a blur, then down
export function side(P, { t, spin = 0, glance = 0 }) {
  const flap = 8 * Math.sin(t * 4.6), cloth = { ink: INK, inkW: 5, tex: 0.3, shade: COAT.dark, shadeW: 40, light: [-0.7, -0.6], rim: "#ffe27a", rimW: 10, rimDir: [-0.95, -0.2] };
  // the slicker's tail flying out behind, like a hind flipper
  const hem = [[968, 556], [1070, 592 + flap], [1186, 556 + 2 * flap, 1], [1146, 604 + flap], [1208, 646 + flap, 1], [1074, 644], [950, 624]];
  P.fill(hem, { ...cloth, col: COAT.dark, shade: COAT.deep });
  P.line([[996, 588], [1070, 618 + flap], [1150, 624 + flap]], [0, 9, 0], COAT.deep, { clip: hem });
  for (const [x, w] of [[838, 0], [942, 8]]) P.fill([[x - 4, 596], [x + 52, 596], [x + 58, 654, 1], [x - 50 + w, 656, 1], [x - 46 + w, 636], [x - 8, 620]], { col: "#15172c", ink: INK, inkW: 4.5, shade: "#08091a", shadeW: 20, rim: "#ffd23a", rimW: 8, rimDir: [-0.4, -0.9] });
  // one seal-shaped mass: chest forward, a round back
  const coat = [[814, 396], [928, 392], [990, 440], [1024, 512], [1016, 578], [968, 626], [846, 630], [798, 606], [772, 540], [778, 460]];
  P.fill(coat, { ...cloth, col: COAT.base, shadeW: 66 });
  const C = { clip: coat };
  P.fill([[760, 536], [1040, 520], [1040, 544], [760, 562]], { ...C, col: "#bfe9f2", ink: INK, inkW: 3, shade: "#6fa3bd", shadeW: 20 });
  P.fill([[760, 578], [1040, 566], [1040, 592], [760, 606]], { ...C, col: NAVY.base, ink: INK, inkW: 3 });
  for (const q of [[[940, 420], [980, 480], [978, 528]], [[890, 610], [950, 596], [996, 558]], [[800, 440], [830, 490], [830, 530]]]) P.line(q, [0, 7, 0], COAT.deep, C);
  wet(P, coat, [[786, 470], [782, 516], [792, 560]], 9);
  wet(P, coat, [[890, 404], [944, 420], [984, 462]], 8);
  badge(P, 820, 478);
  const collar = [[786, 384, 1], [840, 414], [890, 406], [952, 366, 1], [958, 420], [900, 456], [830, 454], [782, 424]];
  P.fill(collar, { ...cloth, col: COAT.base, shadeW: 20 });
  P.line([[800, 420], [850, 438], [910, 432], [944, 406]], [0, 5, 0], COAT.deep, { clip: collar });
  P.with((x, y) => [868 + (x - 640) * 0.95, 274 + (y - 220) * 0.95, 0.95], () => profile(P, t, glance));
  // the near flipper reaching forward to the rail
  const arm = bentOutline([920, 462], [842, 548], [732, 494], [46, 36, 30]);
  P.fill(arm, { ...cloth, col: "#ffc62e", inkW: 5.5, shadeW: 26 });
  for (const g of [-10, 10]) P.line([[826, 530 + g], [848, 548 + g], [874, 534 + g]], [0, 5, 0], COAT.deep, { clip: arm });
  const level = spin <= 0.02 || spin >= 0.98, ang = level ? -1.5708 : spin < 0.34 ? -0.55 : spin < 0.66 ? null : -2.05;
  if (ang !== null) fork(P, { x: FIST[0], y: FIST[1], ang, k: 0.95, t, charge: 0, rim: "#ffd23a", mitt: true });
  // wrist and storm cuff run over the handle from the heel of the glove, the butt peeking out under them
  P.fill(disc(FIST[0] + 80, FIST[1] + 36, 20, 15), { col: "#d98a45", ink: INK, inkW: 3 });
  P.fill([[FIST[0] + 36, FIST[1] - 34, 1], [746, 462], [752, 522], [FIST[0] + 36, FIST[1] + 34, 1]], { col: NAVY.base, ink: INK, inkW: 4, shade: NAVY.dark, shadeW: 20, rim: "#ffd23a", rimW: 6, rimDir: [0, -1] });
  P.line([[732, 466], [738, 518]], [7, 7], "#bfe9f2");
  // edge over edge: the rail only as ghosts of itself
  if (ang === null) for (const [q, a1] of [[2.3, 0.3], [2.95, 0.5], [3.6, 0.75], [4.3, 0.95]]) for (const g of [-0.13, 0.13]) P.line([FIST, [FIST[0] + 130 * Math.cos(q + g * 0.6), FIST[1] + 130 * Math.sin(q + g * 0.6)], [FIST[0] + 262 * Math.cos(q + g * 0.25), FIST[1] + 262 * Math.sin(q + g * 0.25)]], [12, 24, 0], "#e8a860", { a1 });
  if (ang === null) P.fill(disc(...FIST, 46, 44), { col: NAVY.base, ink: INK, inkW: 4, rim: NAVY.lit, rimW: 8, rimDir: [-0.5, -0.8] });
  // the sweep of the twirl, above and ahead of the fist only
  if (!level) {
    const from = mix(1.9, 4.9, spin < 0.34 ? 0 : spin < 0.66 ? 0.6 : 0);
    for (const [r, w] of [[270, 18], [212, 11], [150, 8]]) P.line(Array.from({ length: 14 }, (_, i) => { const q = from - 0.9 + (i / 13) * (spin > 0.34 && spin < 0.66 ? 2.4 : 1.6); return [FIST[0] + r * Math.cos(q), FIST[1] + r * Math.sin(q)]; }), [0, w, 0], r === 212 ? "#ffd9a0" : "#dff3ff", { a1: 0.85 });
  }
  if (!level) return;
  for (let i = 0; i < 14; i++) {
    const q = (i / 14 + (t - 15) * 0.8) % 1, x = 392 + 34 * (i % 3) + 34 * Math.sin(q * 5 + i) + 60 * q, y = 460 - 250 * q;
    P.fill(disc(x, y, 14 + 36 * q, 11 + 26 * q), { col: "#c8dcff", a1: 0.5 * (1 - q) * Math.min(1, q * 5), soft: 9 + 14 * q });
  }
}
