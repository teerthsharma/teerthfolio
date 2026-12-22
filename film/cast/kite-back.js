// KITE from behind, over the rail shoulder, the rail laid down the street at its vanishing point.
import { bentOutline, badge, beads, hairBack, lock, wet } from "./kite.js";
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
  // the front's own mane, mirrored: the same thunderhead and tail seen from the other side
  P.with((x, y) => [320 - 26 * look - (x - 640) * 1.14, 296 + nod + (y - 214) * 1.14, 1.14], () => hairBack(P, { t, wind: 1.1 + surge, rim: "#8fe8ff", glow: 1 + 0.6 * surge }));
  P.with((x, y) => [x + turnX * Math.max(0, Math.min(1, (470 - y) / 200)), y + nod], () => {
    // whiskers out past both cheeks
    for (const s of [-1, 1]) [[352, 340, 318], [372, 372, 368], [392, 402, 420]].forEach(([y0, y1, y2], i) => {
      const x = 320 + s * 138, q = [[x, y0], [x + s * 62, y1], [x + s * (112 - i * 12) + (s > 0 ? 40 * look : 0), y2 + 3 * Math.sin(t * 3 + i)]];
      P.line(q, [11, 8, 0], INK);
      P.line(q, [6, 4, 0], "#fff8ec");
    });
    const cheek = 16 + 22 * look;
    const dome = [[320, 188], [392, 200], [446, 248], [470, 312], [474 + cheek * 0.4, 348], [478 + cheek * 1.3, 364], [480 + cheek * 1.55, 390], [470 + cheek * 1.1, 410], [455 + cheek * 0.3, 414], [432, 436], [430, 462], [470, 494], [512, 540], [128, 540], [168, 494], [212, 462], [208, 436], [180, 408, 1], [188, 394], [164, 378, 1], [178, 366], [168, 310], [194, 248], [248, 200]];
    P.fill(dome, { col: CREAM, ink: INK, inkW: 6, tex: 0.22, rim: "#ffe27a", rimW: 20, rimDir: [1, -0.15] });
    const C = { clip: dome };
    // the one shadow plane: the side away from the shot, and under the roll of the neck
    P.fill([[262, 190], [228, 250], [216, 320], [228, 388], [264, 436], [250, 480], [200, 560], [100, 560], [130, 300], [190, 190]], { ...C, col: SHADE });
    P.fill([[196, 436], [318, 462], [446, 434], [470, 500], [320, 520], [170, 500]], { ...C, col: SHADE });
    P.line([[214, 430], [318, 456], [428, 428]], [0, 8, 0], INK, C);
    P.line([[206, 466], [240, 480], [262, 482]], [0, 5, 0], INK, C);
    // the jowl rolling round under the near cheek
    P.line([[452 + 20 * look, 420], [414 + 16 * look, 424], [392 + 10 * look, 404]], [6, 4, 0], INK, C);
    // the muzzle tip and nose breaking the far outline: a hint from behind, the whole pad on the turn
    const k = 0.55 + 0.45 * look, mx = 484 + 14 * k + 24 * look;
    P.fill([[mx - 44 * k, 374], [mx - 16 * k, 356], [mx + 14 * k, 362], [mx + 22 * k, 388], [mx + 2, 406], [mx - 34 * k, 402]], { col: "#f5ddb4", shade: "#d7ab80", shadeW: 14, light: [0.3, -0.95], ink: INK, inkW: 4 });
    P.line([[mx + 14 * k, 392], [mx - 6, 398], [mx - 24 * k, 392]], [3, 4, 0], INK);
    P.fill(disc(mx + 14 * k, 366, 14 * k, 11 * k), { col: "#232636", ink: INK, inkW: 3 });
    for (const [dx, dy] of [[-10, 376], [-20, 384], [-4, 386]]) P.fill(disc(mx + dx * k, dy, 3.4, 3.4, 8), { col: "#5a3326", wob: 0 });
    for (const [dy, up] of [[0, -16], [12, 6]]) { const q = [[mx, 380 + dy], [mx + 36 * k, 376 + dy + up * 0.4], [mx + 68 * k, 380 + dy + up]]; P.line(q, [7, 5, 0], INK); P.line(q, [3.4, 2.4, 0], "#fff8ec"); }
    if (look > 0.05) {
      const ex = 432 + 20 * look;
      P.fill(disc(ex, 348, 18, 21 * look), { col: "#071024", ink: INK, inkW: 4 });
      P.fill(disc(ex + 2, 353, 11, 12 * look), { col: [0.5, 1.8, 2.1], wob: 0 });
      P.fill(disc(ex - 5, 342, 5, 6 * look), { col: [1.9, 2, 2.1], wob: 0 });
      P.line([[ex - 30, 316], [ex, 326], [ex + 26, 328]], [2, 12 * look, 3], "#2b234f");
      P.fill(disc(ex, 348, 44, 32), { col: [0.1, 0.5, 0.65], add: 1, a1: 0.4 * look, soft: 26, wob: 0 });
    }

    // the back of the head is mane: a cap of storm cloud rooted at the crown, its points hanging over the nape; it swings aside as he looks
    const HAIR = ["#5d548c", "#2b234f", "#140f2b"], LIT = ["#8a82c0", "#5d548c", "#2b234f"];
    const sway = (i) => (6 + 8 * surge) * Math.sin(t * 5.3 + i * 1.7);
    const round = (q) => q.map(([x, y, c]) => [x - (30 + 46 * look) * Math.max(0, Math.min(1, (x - 230) / 200)) * Math.max(0, Math.min(1, (y - 230) / 100)), y, c]);
    const cap = round([[170, 318], [172, 262], [198, 224, 1], [232, 206], [258, 176, 1], [300, 184], [338, 160, 1], [368, 186], [414, 186, 1], [424, 222], [466, 244, 1], [462, 282], [486, 322, 1], [444, 320], [446, 390, 1], [410, 350], [396, 424, 1], [364, 374], [334, 446, 1], [304, 380], [264, 438, 1], [250, 372], [206, 416, 1], [204, 354], [156, 386, 1]]);
    P.fill(cap.map(([x, y]) => [x + 8, y + 18]), { ...C, col: SHADE });
    P.fill(cap, { col: "#5d548c", col2: "#2b234f", grad: [350, 230, 250, 390], hard: 0.6, jag: 14, ink: INK, inkW: 5, tex: 0.32, rim: "#cdd2f2", rimW: 18, rimDir: [0.55, -0.83] });
    [[[288, 206], [340, 196], [212, 396], -0.14], [[316, 200], [372, 206], [314, 424], 0.1], [[344, 204], [398, 226], [412, 396], 0.14], [[262, 216], [308, 194], [138, 344], -0.18], [[368, 214], [420, 252], [462, 334], 0.14]].forEach(([a, c, tip, bow], i) => {
      const [ra, rc, rt] = round([a, c, [tip[0] + sway(i), tip[1] + sway(i + 3) * 0.5]]);
      lock(P, ra, rc, rt, bow, i % 2 ? LIT : HAIR, { z: 9, split: 0.45, rim: "#cdd2f2", hi: i === 2 });
    });
    // the whorl they all grow from
    for (const [r, a0] of [[18, 0.2], [34, 3.3], [50, 0.9]]) P.line(Array.from({ length: 9 }, (_, i) => [326 + r * 1.3 * Math.cos(a0 + i * 0.3), 226 + r * 0.8 * Math.sin(a0 + i * 0.3)]), [0, 5, 0], r > 40 ? "#cdd2f2" : "#140f2b", { clip: cap });
    // the goggle strap round the back of the head
    const strap = round([[170, 288], [236, 270], [320, 266], [404, 272], [470, 296]]);
    P.line(strap, [20, 22, 20], INK);
    P.line(strap, [12, 14, 12], "#8a4a32");
    P.fill(disc(320 - 30 * look, 267, 21, 18), { col: "#c98a3e", ink: INK, inkW: 3.4, shade: "#6e4320", shadeW: 10, rim: "#ffd58a", rimW: 6, rimDir: [-0.6, -0.8] });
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
