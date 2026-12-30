// The culprit: a penguin's outline in flat black, two white eyes and a white grin, whispering into a little seal's ear.
// culprit(P, { t, lean, face, stand, gold, wide, lift }): face 0 puts out eyes and grin; stand is the upright whole body, its feet at y 864; sink lets its head down into the shoulders.
import { ring } from "./bowtie-seal.js";

const INK = "#0b0616", BLACK = "#020106", WHITE = [1.12, 1.14, 1.2];

// turned by a about (cx, cy), then moved
const spin = (a, cx, cy, dx, dy) => { const c = Math.cos(a), k = Math.sin(a); return (x, y) => [cx + (x - cx) * c + (y - cy) * k + dx, cy - (x - cx) * k + (y - cy) * c + dy]; };
const HEAD_TOP = [[714, 98], [808, 108], [874, 172], [898, 256], [880, 340], [856, 390]];
const BEAK = [[590, 414], [566, 356], [556, 316, 1], [468, 262, 1], [566, 236, 1], [544, 196], [568, 144], [630, 106]];
// upright: narrow shoulders, widest low down, a flipper hanging on each side, two webbed feet, a tail
const STAND = [
  [[850, 170], [878, 262], [896, 370], [926, 480], [952, 600], [962, 720], [940, 806], [890, 842, 1], [580, 842, 1], [530, 806], [508, 720], [518, 600], [548, 480], [578, 370], [598, 260], [640, 200]],
  [[868, 292], [950, 384], [1018, 494], [1058, 604], [1108, 668, 1], [1032, 660], [992, 584], [940, 484], [884, 420]],
  [[602, 292], [520, 384], [452, 494], [412, 604], [362, 668, 1], [438, 660], [478, 584], [530, 484], [586, 420]],
  [[928, 776], [1052, 830, 1], [920, 842]],
  [[598, 836], [714, 836], [732, 872, 1], [700, 860], [680, 878, 1], [660, 862], [636, 878, 1], [620, 860], [590, 872, 1]],
  [[764, 836], [880, 836], [888, 872, 1], [858, 860], [842, 878, 1], [818, 862], [798, 878, 1], [778, 860], [746, 872, 1]],
];

export function culprit(P, { t = 0, lean = 0, face = 1, stand = false, gold = 0, wide = 0, lift = 0, sink = 0 } = {}) {
  const sway = 0.015 * Math.sin(t * 1.8) + 0.1 * lean, flat = (q) => P.fill(q, { col: BLACK, wob: 0.5 });
  const features = () => {
    if (face < 0.5) return;
    for (const q of [[[608, 204, 1], [660, 212], [712, 248, 1], [662, 254], [624, 236]], [[750, 248, 1], [800, 212], [858, 204, 1], [838, 236], [800, 254]]]) P.fill(q, { col: WHITE, wob: 0.3 });
    const grin = [[568, 304, 1], [638, 336], [722, 346], [806, 330], [878, 280, 1], [854, 356], [796, 406], [718, 424], [644, 402], [596, 358]];
    P.with((x, y) => [722 + (x - 722) * (1 + 0.14 * wide), 400 + (y - 400) * (1 + 0.14 * wide) - lift], () => {
      P.fill(grin, { col: WHITE.map((v, i) => v + ([1.5, 0.82, 0.02][i] - v) * gold), col2: WHITE, grad: [722, 424, 722, 318], wob: 0.3 });
      for (let i = 0; i < 5; i++) { const x = 622 + 50 * i; P.line([[x, 300], [x + 12 * (i - 2), 440]], [5, 5], BLACK, { clip: grin }); }
    });
  };
  if (stand) {
    P.with(spin(sway, 735, 864, 0, 0), () => {
      STAND.forEach(flat);
      P.with(spin(0.22 * (1 - sink), 735, 390, 0, -190 + 200 * sink), () => P.with((x, y) => [735 + (x - 735) * (1 - 0.45 * sink), y], () => { flat([...HEAD_TOP, [730, 462], ...BEAK]); features(); }));
    });
    return;
  }
  P.with(spin(0.25 + sway, 750, 840, 64, 0), () => {
    // the far flipper, a long point, raised so the belly swells clear under it
    flat([[860, 380], [990, 392], [1112, 462], [1222, 604, 1], [1108, 548], [996, 498], [900, 476]]);
    // round head, a short sharp beak with a notch up to the brow, a pinch of neck, a round belly
    flat([...HEAD_TOP, [928, 440], [1030, 538], [1088, 660], [1070, 784], [1000, 866], [470, 864], [410, 772], [396, 662], [436, 546], [516, 458], ...BEAK]);
    features();
  });
}

// the one being told, small and near the lens, facing away, worried; its answer is the false star in the bubble
export function listener(P, { t = 0, say = 1 } = {}) {
  P.with((x, y) => [542 - x, y - 78], () => {
    const head = [[-60, 880, 1], [20, 690], [40, 590], [90, 500], [172, 462], [260, 468], [330, 516], [362, 580], [392, 612], [402, 646], [372, 668], [372, 700], [330, 730], [352, 880, 1]];
    P.fill(head, { col: "#948da9", col2: "#2a2248", grad: [330, 520, 60, 740], hard: 0.55, tex: 0.25, ink: INK, inkW: 6 });
    P.line([[356, 580], [392, 614], [398, 646], [372, 668], [372, 700], [334, 730]], [0, 9, 9, 7, 6, 0], "#ffb35c", { clip: head });
    P.line([[40, 596], [90, 508], [172, 468], [260, 474], [320, 516]], [0, 8, 10, 9, 0], "#8fcaff", { clip: head });
    P.fill([[300, 600], [352, 592], [398, 622], [400, 652], [368, 668], [318, 666], [290, 634]], { col: "#e8d6d0", col2: "#6c5c88", grad: [360, 600, 320, 670], hard: 0.6, ink: INK, inkW: 4.5 });
    P.fill(ring(390, 620, 17, 13), { col: "#171024", ink: INK, inkW: 3 });
    P.fill(ring(372, 682, 9, 12), { col: "#3a1630", ink: INK, inkW: 4 });
    for (let i = 0; i < 3; i++) P.line([[350, 640 + 9 * i], [420, 636 + 18 * i], [470 - 8 * i, 660 + 30 * i]], [3.2, 2.2, 0], "#ffe2bc", {});
    P.fill(ring(272, 580, 36, 39), { col: "#f4f0f8", col2: "#b4aed0", grad: [272, 596, 272, 548], hard: 0.6, ink: INK, inkW: 6 });
    P.fill(ring(258, 582, 13, 15), { col: "#120a20" });
    P.fill(ring(253, 576, 4), { col: [1.9, 1.9, 2] });
    P.line([[226, 540], [268, 528], [306, 500]], [4, 10, 5], INK, {});
    P.line([[108, 552], [124, 540], [142, 550], [138, 566]], [5, 8, 7, 3], INK, {});
    P.fill([[196, 514, 1], [208, 544], [196, 558], [184, 544]], { col: "#bfe4ff", col2: "#5c98e0", grad: [190, 530, 206, 556], hard: 0.6, ink: INK, inkW: 3.4 });
  });
  const x = 204, y = 232 + 4 * Math.sin(t * 3), star = (R) => Array.from({ length: 10 }, (_, i) => { const a = -1.5708 + i * 0.6283, q = i % 2 ? R * 0.46 : R; return [x + q * Math.cos(a), y + 6 + q * Math.sin(a), 1]; });
  const bubble = [[x - 108, y], [x - 80, y - 72], [x, y - 98], [x + 80, y - 72], [x + 108, y], [x + 80, y + 70], [x + 10, y + 96], [x - 24, y + 160, 1], [x - 40, y + 90], [x - 84, y + 62]];
  if (say <= 0) return;
  P.with((a, b) => [x + (a - x) * say, y + 120 + (b - y - 120) * say], () => {
  P.fill(bubble, { col: "#fdf8ff", col2: "#c4bce8", grad: [x - 20, y + 20, x + 90, y + 110], hard: 0.6, ink: INK, inkW: 7, wob: 0.3 });
  P.fill(star(68), { col: "#ffc22e", col2: "#e8700c", grad: [x - 20, y - 20, x + 30, y + 40], hard: 0.65, ink: INK, inkW: 6 });
  });
}

export function clasp(P, { t = 0 } = {}) {
  const w = 3 * Math.sin(t * 1.8), q = [[790, 556], [672, 574], [576, 604 + w], [488, 614 + w], [406, 602 + w], [346, 608 + w, 1], [390, 638 + w], [470, 656], [570, 660], [700, 650], [830, 626]];
  P.fill(q, { col: BLACK, wob: 0.5 });
}
