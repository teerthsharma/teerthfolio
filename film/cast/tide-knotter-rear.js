// The two of them from behind, for the quiet shot and over a shoulder: coat backs in dimmed local colour with a marigold rim, the
// hair as mass, one cheek turned toward the other. Figure coordinates (feet at 640, 1310); faces to picture right.
import { mixc } from "../painter.js";
import { blow, braid, fist, foam, legs, PARTNER, PAL, tail, WAVE, weigh } from "./tide-knotter.js";
import { FUR } from "./tide-knotter-face.js";

const INK = "#160a24", NIGHT = "#2c0d48";
const oval = (x, y, rx, ry = rx, n = 18) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const dim = (set, k) => Object.fromEntries(Object.entries(set).map(([n, c]) => [n, mixc(c, NIGHT, k)]));
const BIG = ([x, y, c]) => [640 + (x - 640) * 1.14, 390 + (y - 390) * 1.14, c];

// hand: where the near arm ends; the cord and then rearFist() go over it
export function rear(Q, { t, who = PAL, hand = [1000, 600], k = 1, side = 1, rim = "#ffb04a", watch = false, nod = 0, wind = 1 }) {
  const P = weigh(Q, k, side), C = dim(who.coat, 0.34), L = dim(who.lining, 0.25), H = dim(who.hair, 0.2), F = dim(FUR, 0.1);
  const w = (i, a = 14) => 2.2 * wind * a * Math.sin(t * 4.2 + i * 1.9), cel = { ink: INK, inkW: 6, inkV: 0.4, rim, rimW: 17, rimDir: [1, -0.35] };
  legs(P, { pal: { leg: dim(who.leg, 0.25) }, rim });
  // the coat's long back, split to the knee, streaming away from the other one
  const skirt = [[540, 690], [500, 830], [404 + w(0), 960], [236 + w(1, 22), 1096 + w(2), 1], [420, 1040], [520 + w(3), 1092, 1], [622, 900], [652, 906], [724, 1070 + w(4), 1], [800, 1012], [884 + w(5), 1052, 1], [800, 850], [750, 690]];
  P.fill(skirt, { ...cel, col: C.base });
  P.fill([[520, 660], [640, 700], [622, 900], [520, 1092, 1], [420, 1040], [236, 1096, 1], [404, 960], [500, 830]], { col: C.dark, clip: skirt });
  for (const q of [[[636, 700], [636, 860]], [[566, 720], [500, 880], [420, 1010]], [[714, 720], [748, 900], [790, 1000]]]) P.line(q, [4, 12, 0], C.deep, { clip: skirt });
  // far arm, hanging
  const far = [[470, 430], [560, 452], [486, 620], [470, 760, 1], [392, 752, 1], [396, 600]];
  P.fill(far, { ...cel, col: C.dark, shade: C.deep, shadeW: 30 });
  fist(P, 428, 786, 1.65, 1, 1, { skin: F });
  const torso = [[540, 384], [744, 384], [838, 444], [818, 566], [756, 640], [766, 724], [640, 746], [514, 724], [526, 640], [458, 560], [440, 448]];
  P.fill(torso, { ...cel, col: C.base });
  P.fill([[420, 360], [600, 390], [560, 500], [590, 600], [560, 680], [590, 760], [420, 760]], { col: C.dark, clip: torso });
  P.line([[642, 540], [636, 640], [640, 724]], [5, 7, 5], C.deep, { clip: torso });
  const sash = [[510, 690], [640, 714], [768, 690], [772, 760], [640, 790], [506, 760]];
  P.fill(sash, { col: L.base, ink: INK, inkW: 5, shade: L.dark, shadeW: 34, rim, rimW: 8, rimDir: [1, -0.3] });
  P.line([[508, 724], [640, 750], [770, 724]], [6, 6, 6], "#c9a88a", { clip: sash });
  // the storm cape over the shoulders
  const cape = [[552, 386], [724, 386], [830, 430], [862, 512, 1], [790, 500], [744, 570, 1], [690, 518], [636, 578, 1], [576, 522], [500, 566, 1], [462, 506], [356 + w(6), 556 + w(7), 1], [398, 470], [462, 414]];
  P.fill(cape, { ...cel, col: mixc(C.base, C.lit, 0.35), rimDir: [0.7, -0.7] });
  P.fill([[350, 380], [600, 390], [556, 470], [576, 540], [500, 590], [340, 580]], { col: C.dark, clip: cape });
  for (const q of [[[600, 400], [520, 452], [412, 528]], [[640, 404], [640, 480], [636, 560]], [[690, 400], [770, 450], [830, 492]]]) P.line(q, [0, 13, 0], C.deep, { clip: cape });
  P.fill([[560, 344, 1], [640, 374], [724, 344, 1], [748, 414], [640, 444], [536, 414]], { col: L.base, ink: INK, inkW: 5, shade: L.dark, shadeW: 22, rim, rimW: 8, rimDir: [1, -0.4] });
  const tipHead = (x, y) => { const c = Math.cos(nod), n = Math.sin(nod); return [640 + (x - 640) * c - (y - 410) * n, 410 + (x - 640) * n + (y - 410) * c]; };
  Q.with(tipHead, () => {
  // the head, turned a little: a round cheek, and only the whisker pad and nose peep past it
  const headline = [[640, 96], [736, 112], [802, 166], [834, 236], [858, 288], [860, 340], [832, 386], [770, 412], [680, 420], [580, 410], [506, 366], [482, 290], [494, 196], [552, 126]];
  P.fill(headline, { col: F.base, ink: INK, inkW: 6, shade: F.shade, shadeW: 40, rim, rimW: 14, rimDir: [1, -0.2] });
  const muzzle = oval(846, 322, 38, 30);
  P.fill(muzzle, { col: F.muzzle, ink: INK, inkW: 4 });
  for (const [x, y] of [[844, 322], [858, 330], [840, 336]]) P.fill(oval(x, y, 3.4, 3.4, 6), { col: "#6a4038", wob: 0 });
  P.fill(oval(760, 320, 30, 19), { col: F.blush, clip: headline });
  for (const d of [-12, 1, 14]) P.line([[762 + d + 5, 313], [762 + d - 4, 328]], [0, 3.6, 0], "#b83a62");
  if (watch) {
    P.fill(oval(768, 248, 24, 33), { col: "#171028", ink: INK, inkW: 4 });
    P.fill(oval(768, 265, 18, 14), { col: who.eyes.eye, clip: oval(768, 248, 24, 33) });
    P.fill(oval(776, 236, 8, 10), { col: [1.8, 1.8, 1.8], wob: 0 });
    P.line(watch === "soft" ? [[734, 208], [768, 200], [802, 208]] : [[736, 204], [768, 214], [800, 228]], [4, 12, 11], INK);
  } else P.line([[742, 252], [768, 270], [798, 254]], [3, 10, 3], INK);
  P.fill(oval(874, 303, 15, 12), { col: "#1c1222", ink: INK, inkW: 2 });
  for (const d of [-4, 12, 28]) P.line([[852, 322 + d * 0.5], [900, 316 + d * 1.2], [950, 322 + d * 1.8]], [6, 4, 0], INK);
  if (who === PARTNER) {
    const hair = [[640, 58], [730, 80], [772, 136], [734, 152, 1], [690, 140], [648, 196], [642, 280], [666, 330, 1], [620, 326], [592, 392], [524, 380], [486, 320], [476, 210], [508, 116]];
    P.fill(hair, { col: H.base, col2: H.dark, grad: [560, 120, 640, 340], hard: 0.9, jag: 18, ink: INK, inkW: 5.5, rim, rimW: 13, rimDir: [0.7, -0.7] });
    P.fill([[500, 130], [580, 76], [690, 84], [610, 116], [556, 180], [540, 270, 1], [516, 190]], { col: H.lit, a1: 0.8, clip: hair });
    for (const q of [[[660, 90], [560, 150], [520, 280]], [[660, 120], [600, 220], [590, 350]], [[580, 80], [510, 170], [500, 260]]]) P.line(q, [0, 9, 0], H.deep, { clip: hair });
    P.line([[600, 82], [680, 80], [750, 130]], [0, 12, 0], H.hi, { clip: hair });
    P.fill(oval(636, 22, 82, 74), { col: H.base, ink: INK, inkW: 5.5, shade: H.dark, shadeW: 34, rim, rimW: 11, rimDir: [0.7, -0.7] });
    braid(P, [[572, 68], [640, 90], [706, 62]], 15, PARTNER.cord, { glow: 0.3 });
    const s = w(8, 18), path = [[560, 40], [450 - s, 130], [430 + s, 290], [386 - s, 420], [330 + s, 520]];
    braid(P, path, 50, H.base, { glow: 0, ink: INK });
    tail(P, [[356, 480], [330 + s, 522], [304 + s, 590]], 17, PARTNER.cord);
  } else {
    const hair = [[640, 64], [722, 82], [776, 136], [728, 150, 1], [684, 140], [640, 200], [630, 270], [662, 318, 1], [614, 318], [608, 372], [640, 420, 1], [582, 400], [548, 452, 1], [522, 396], [448, 412, 1], [468, 340], [420, 330, 1], [492, 274], [474, 200], [504, 112]];
    P.fill(hair, { col: H.base, col2: H.deep, grad: [560, 140, 620, 360], hard: 0.9, jag: 22, ink: INK, inkW: 5.5, rim, rimW: 14, rimDir: [0.8, -0.6] });
    P.fill([[496, 150], [560, 100], [680, 96], [600, 130], [554, 190], [538, 300, 1], [520, 210]], { col: H.base, clip: hair });
    for (const q of [[[640, 90], [540, 170], [520, 300], [470, 340]], [[660, 130], [598, 230], [590, 340], [608, 410]], [[716, 130], [660, 170], [640, 250]]]) P.line(q, [0, 11, 0], H.dark, { clip: hair });
    // the wave, seen from its other face: the same crest, thrown the same way
    const crest = blow(WAVE, t, 0.7 * wind).map(BIG);
    const shape = crest.filter((p) => !(p[1] > 100 && p[0] > 486));
    P.fill(shape, { col: H.base, col2: H.dark, grad: [640, 30, 690, 170], hard: 0.9, jag: 22, ink: INK, inkW: 6, rim, rimW: 14, rimDir: [0.7, -0.7] });
    for (const [q, lw] of [[[[836, 170], [850, 50], [770, -50], [620, -78], [490, -40], [424, 40], [404, 130]], 12], [[[780, 140], [770, 50], [670, -10], [540, -6], [464, 60], [444, 130]], 9], [[[740, 120], [690, 60], [590, 34], [504, 70]], 7]]) P.line(q.map(([x, y]) => BIG([x, y])), [0, lw, lw * 0.7, 0], H.lit, { clip: shape });
    Q.with((x, y, z) => { const [X, Y] = BIG([x, y]); return [X, Y, 1.14 + 0 * z]; }, () => foam(P, t, 0.7 * wind, H));
    braid(P, [[640, 120], [574, 230], [560, 330], [590, 430]], 13, PAL.cord, { glow: 0.3 });
  }
  });
  // the near arm, reaching across
  const [hx, hy] = hand, elbow = [(748 + hx) / 2 - 10, Math.max(470, hy) + 70];
  const arm = [[730, 420], [820, 440], [elbow[0] + 36, elbow[1] - 40], [hx - 6, hy - 38, 1], [hx + 8, hy + 40, 1], [elbow[0] + 10, elbow[1] + 56], [724, 560]];
  P.fill(arm, { ...cel, col: C.base, rimDir: [0.3, -1] });
  P.fill([[724, 560], [elbow[0] + 10, elbow[1] + 70], [hx + 10, hy + 50], [hx - 30, hy + 8], [elbow[0], elbow[1] + 12], [740, 500]], { col: C.dark, clip: arm });
  P.line([[760, 470], [elbow[0], elbow[1] - 6], [hx - 30, hy + 2]], [0, 12, 0], C.deep, { clip: arm });
}
export function rearFist(Q, { hand = [1000, 600], who = PAL, k = 1 }) {
  const P = weigh(Q, k), [x, y] = hand;
  fist(P, x + 30, y, -0.05, 1, 1.25, { skin: dim(FUR, 0.22) });
  for (const d of [14, 40]) braid(P, [[x + d - 8, y - 58], [x + d + 8, y], [x + d - 6, y + 54]], 13, who.cord, { glow: 0.3 });
}
