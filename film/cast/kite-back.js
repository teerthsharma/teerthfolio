// KITE from behind, over the rail shoulder, the rail laid down the street at its vanishing point.
import { bentOutline, badge, beads, lock, wet } from "./kite.js";
import { fork } from "./kite-rig.js";

const INK = "#140d1c";
const COAT = { base: "#f0b21e", lit: "#ffdb57", dark: "#bd7417", deep: "#6d3a1c" };
// the front head's cream, in two flat tones
const CREAM = "#eee6da", SHADE = "#a7aac4";
const NAVY = "#1c2247";
const disc = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// look 0..1: the head comes round far enough to show a cheek, the muzzle tip and one lit eye
export function back(P, { t, charge = 1, regrip = 0, look = 0, drop = 0, surge = 0 }) {
  const cloth = { ink: INK, inkW: 4.5, tex: 0.3, shade: COAT.dark, shadeW: 56, light: [0.6, -0.8], rim: "#ffdf6a", rimW: 11, rimDir: [0.95, -0.3] };
  const flap = 7 * Math.sin(t * 4.2), sink = (x, y) => [x, y + drop];
  // the back of the slicker, shoulders to the foot of the frame
  P.with(sink, () => {
    const coat = [[150, 505], [250, 468], [400, 468], [500, 500], [566, 560], [556, 660], [600, 800, 1], [-40, 800, 1], [20 + flap, 640], [74, 548]];
    P.fill(coat, { ...cloth, col: COAT.base });
    P.fill([[325, 500], [362, 500], [384, 800], [330, 800]], { clip: coat, col: COAT.dark });
    for (const q of [[[150, 560], [210, 640], [190, 760]], [[500, 590], [450, 650], [462, 760]], [[240, 520], [300, 590], [316, 700]]]) P.line(q, [0, 9, 0], COAT.deep, { clip: coat });
    P.fill([[-60, 668], [620, 640], [620, 692], [-60, 724]], { clip: coat, col: "#bfe9f2", ink: INK, inkW: 3, shade: "#6fa3bd", shadeW: 24 });
    P.with((x, y) => [430 + (x - 552) * 1.7, 596 + (y - 540) * 1.7, 1.7], () => badge(P, 552, 540));
    for (const [i, q] of [[[180, 520], [230, 496], [290, 486]], [[470, 520], [520, 556], [540, 600]], [[120, 600], [96, 650], [88, 700]]].entries()) wet(P, coat, q, 11 - i);
    beads(P, 14, 140, 540, 140, 90, 7); beads(P, 12, 400, 700, 120, 70, 9);
  });

  // head and nape are one seal: a round dome that pinches a little and spreads into the shoulders
  const nod = drop * 0.6 + 3 * Math.sin(t * 2.1), turnX = 16 * look;
  P.with((x, y) => [x + turnX * Math.max(0, Math.min(1, (470 - y) / 200)), y + nod], () => {
    // whiskers out past both cheeks
    for (const s of [-1, 1]) [[352, 340, 318], [372, 372, 368], [392, 402, 420]].forEach(([y0, y1, y2], i) => {
      const x = 320 + s * 138, q = [[x, y0], [x + s * 62, y1], [x + s * (112 - i * 12) + (s > 0 ? 40 * look : 0), y2 + 3 * Math.sin(t * 3 + i)]];
      P.line(q, [11, 8, 0], INK);
      P.line(q, [6, 4, 0], "#fff8ec");
    });
    const cheek = 34 * look;
    const dome = [[320, 188], [392, 200], [446, 248], [470, 312], [474 + cheek * 0.4, 348], [478 + cheek * 1.3, 364], [480 + cheek * 1.55, 390], [470 + cheek * 1.1, 410], [455 + cheek * 0.3, 414], [432, 436], [430, 462], [470, 494], [512, 540], [128, 540], [168, 494], [212, 462], [208, 436], [180, 408, 1], [188, 394], [164, 378, 1], [178, 366], [168, 310], [194, 248], [248, 200]];
    P.fill(dome, { col: CREAM, ink: INK, inkW: 6, tex: 0.22, rim: "#ffe27a", rimW: 20, rimDir: [1, -0.15] });
    const C = { clip: dome };
    // the one shadow plane: the side away from the shot, and under the roll of the neck
    P.fill([[262, 190], [228, 250], [216, 320], [228, 388], [264, 436], [250, 480], [200, 560], [100, 560], [130, 300], [190, 190]], { ...C, col: SHADE });
    P.fill([[196, 436], [318, 462], [446, 434], [470, 500], [320, 520], [170, 500]], { ...C, col: SHADE });
    P.line([[214, 430], [318, 456], [428, 428]], [0, 8, 0], INK, C);
    P.line([[206, 466], [240, 480], [262, 482]], [0, 5, 0], INK, C);
    if (look > 0.05) {
      // the muzzle tip and nose breaking the far outline
      const k = look, mx = 478 + 34 * k;
      P.fill([[mx - 44, 374], [mx - 16, 356], [mx + 14, 362], [mx + 22, 388], [mx + 2, 406], [mx - 34, 402]], { clip: dome, col: "#f5ddb4", shade: "#d7ab80", shadeW: 14, light: [0.3, -0.95] });
      P.line([[mx - 40, 372], [mx - 14, 356], [mx + 6, 356]], [0, 4, 3], INK);
      P.line([[mx + 14, 392], [mx - 6, 398], [mx - 24, 392]], [3, 4, 0], INK);
      P.fill(disc(mx + 12, 366, 14 * k, 11 * k), { col: "#232636", ink: INK, inkW: 3 });
      for (const [dx, dy] of [[-10, 376], [-20, 384], [-4, 386]]) P.fill(disc(mx + dx, dy, 3.4, 3.4, 8), { col: "#5a3326", wob: 0 });
      for (const [dy, up] of [[0, -16], [12, 6]]) { const q = [[mx, 380 + dy], [mx + 36, 376 + dy + up * 0.4], [mx + 68, 380 + dy + up]]; P.line(q, [7, 5, 0], INK); P.line(q, [3.4, 2.4, 0], "#fff8ec"); }
      const ex = 436 + 16 * k;
      P.fill(disc(ex, 346, 18, 21 * k), { col: "#071024", ink: INK, inkW: 4 });
      P.fill(disc(ex + 2, 351, 11, 12 * k), { col: [0.5, 1.8, 2.1], wob: 0 });
      P.fill(disc(ex - 5, 340, 5, 6 * k), { col: [1.9, 2, 2.1], wob: 0 });
      P.line([[ex - 32, 316], [ex, 325], [ex + 24, 326]], [2, 12 * k, 3], "#2b234f");
      P.fill(disc(ex, 346, 44, 32), { col: [0.1, 0.5, 0.65], add: 1, a1: 0.4 * k, soft: 26, wob: 0 });
    }

    // the mane: rooted on the crown, falling over the top of the dome and streaming away to the left
    const HAIR = ["#5d548c", "#2b234f", "#140f2b"], LIT = ["#8a82c0", "#5d548c", "#2b234f"];
    const sway = (i) => (8 + 8 * surge) * Math.sin(t * 5.3 + i * 1.7), k = 1 + 0.2 * surge;
    const locks = (set, z) => set.forEach(([a, c, tip, bow], i) => {
      const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2], end = [mid[0] + (tip[0] - mid[0]) * k + sway(i), mid[1] + (tip[1] - mid[1]) * k + sway(i + 3)];
      lock(P, a, c, end, bow, i % 3 === 1 ? LIT : HAIR, { z, split: 0.5, rim: "#8fe8ff", hi: i % 3 === 1 });
    });
    locks([[[250, 220], [330, 196], [40, 96], -0.14], [[320, 190], [400, 214], [210, 74], -0.2], [[370, 200], [440, 250], [380, 84], -0.18], [[200, 260], [250, 208], [-10, 196], 0.14], [[180, 320], [210, 240], [20, 300], 0.16], [[210, 330], [230, 270], [60, 400], 0.1]], 8);
    P.fill([[168, 312], [192, 244], [248, 196], [320, 180], [394, 194], [450, 246], [470, 300, 1], [438, 272, 1], [424, 320, 1], [386, 266, 1], [356, 336, 1], [320, 268, 1], [278, 326, 1], [256, 264, 1], [214, 322, 1], [208, 280, 1]], { col: "#5d548c", col2: "#2b234f", grad: [320, 190, 320, 330], hard: 0.6, jag: 12, ink: INK, inkW: 4.5, tex: 0.3, rim: "#cdd2f2", rimW: 14, rimDir: [0.5, -0.85] });
    locks([[[350, 200], [440, 252], [418, 316], 0.1], [[310, 196], [404, 224], [336, 336], 0.18], [[260, 210], [360, 204], [240, 340], 0.22], [[220, 236], [318, 200], [116, 320], 0.2]], 9);
    // the goggle strap round the back of the head
    const strap = [[172, 290], [236, 268], [320, 262], [404, 268], [468, 294]];
    P.line(strap, [18, 20, 18], INK);
    P.line(strap, [11, 13, 11], "#8a4a32");
    P.fill(disc(320, 263, 19, 16), { col: "#c98a3e", ink: INK, inkW: 3.4, shade: "#6e4320", shadeW: 10, rim: "#ffd58a", rimW: 6, rimDir: [-0.6, -0.8] });
  });

  P.with(sink, () => {
    // the collar standing behind the nape
    const collar = [[196, 452, 1], [250, 500], [330, 516], [414, 498], [470, 446, 1], [500, 492], [424, 552], [330, 568], [236, 554], [164, 498]];
    P.fill(collar, { ...cloth, col: COAT.base, shadeW: 24 });
    P.line([[190, 490], [250, 530], [330, 544], [416, 528], [476, 486]], [0, 5, 0], COAT.deep, { clip: collar });

    // the rail arm, forward into the street
    const arm = bentOutline([496, 560], [640, 566], [694, 484 - drop * 0.5], [72, 56, 40]);
    P.fill(arm, { ...cloth, col: COAT.base, shadeW: 34 });
    for (const g of [-16, 8, 30]) P.line([[598, 556 + g], [640, 576 + g], [682, 550 + g]], [0, 5, 0], COAT.deep, { clip: arm });
    P.fill([[640, 500], [720, 540], [700, 570], [620, 530]], { clip: arm, col: NAVY, ink: INK, inkW: 2.6 });
    wet(P, arm, [[520, 520], [580, 524], [626, 534]], 9);
  });
  fork(P, { x: 708, y: 458 + drop * 0.5, ang: 0.75, k: 0.78, charge, t, rim: "#8fe8ff", lift: regrip });
}
