// Shot 12, dusk falls down the giant (bust before the tower). Light: the dusk, the lit window, the hole. Moving: the dark coming down, the
// shrink, the sight of the hole in the shape of himself, the glasses pushed up, the bow.
import { hash, inCubic, outBack, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";
import { finger } from "./hero-kit.js";
import { drift, dusk, leaf, LOOK, motes, tower } from "./noon-seal-kit.js";
import { hero, INK, night, ring } from "./noon-seal.js";
import { inked, spark } from "./noon-seal-shot1.js";
import { banks, palmTree } from "./noon-seal-shot2.js";
import { mien } from "./noon-seal-shot3.js";

// the noon giant's outline round (0, 0): swept-back head, two slim curls below the eyes, wide level shoulders, his axe held up beside him
const SELF = [[-230,170,1], [-230,30], [-150,10], [-80,2], [-68,-16], [-70,-40], [-86,-64], [-90,-82], [-112,-56], [-142,-47], [-164,-55], [-170,-82,1], [-155,-66], [-138,-63], [-116,-72], [-88,-102], [-88,-118], [-80,-156], [-60,-176], [-44,-198,1], [-24,-188,1], [0,-208,1], [16,-189,1], [46,-202,1], [50,-180,1], [76,-160], [88,-118], [88,-102], [116,-72], [138,-63], [155,-66], [170,-82,1], [164,-55], [142,-47], [112,-56], [90,-82], [86,-64], [70,-40], [68,-16], [80,2], [150,12], [180,18,1], [180,-192,1], [192,-228,1], [204,-192,1], [204,-136,1], [234,-134,1], [240,-168], [212,-214,1], [262,-194], [286,-124], [266,-52], [214,-18,1], [248,-64], [248,-98], [234,-108,1], [204,-106,1], [204,22,1], [230,34], [230,170,1]];
const HOLE = [915, 532];
const at = ([x, y, c]) => [HOLE[0] + x * 0.92, HOLE[1] + y * 0.85, ...(c ? [c] : [])];

function hole(P, t) {
  const q = SELF.map(at), rough = SELF.map(([x, y, c], i) => at([x * 1.06 + 7 * (hash(i) - 0.5), y * 1.05 + 7 * (hash(i + 9) - 0.5), c]));
  P.fill(ring(HOLE[0], HOLE[1], 270, 260), { col: [0.34, 0.16, 0.04], add: 1, soft: 160, wob: 0 });
  P.fill(rough, { col: "#8a4a62", col2: "#d89078", grad: [HOLE[0] + 90, HOLE[1], HOLE[0] - 90, HOLE[1]], jag: 8, tex: 0.35, ink: INK, inkW: 5, wob: 2 });
  // dark indoors, one candle far down, so that the shape reads at a glance
  P.fill(q, { col: "#12072a", col2: "#3a1038", grad: [HOLE[0], HOLE[1] - 120, HOLE[0], HOLE[1] + 170], wob: 1.6 });
  for (const y of [HOLE[1] + 70, HOLE[1] + 118]) {
    for (let i = 0; i < 34; i++) { const x = HOLE[0] - 170 + i * 10.4; P.line([[x, y], [x, y - 20 - 20 * hash(i + y)]], [6.5, 6.5], ["#5a2040", "#2c2c66", "#7a3a18"][i % 3], { clip: q, a1: 0.45 }); }
    P.line([[HOLE[0] - 180, y + 2], [HOLE[0] + 180, y + 2]], [6, 6], "#241038", { clip: q });
  }
  P.fill(ring(HOLE[0] + 30, HOLE[1] + 84, 70, 80), { col: [0.8, 0.42, 0.1], add: 1, soft: 60, clip: q, wob: 0 });
  P.fill([[HOLE[0] + 30, HOLE[1] + 62, 1], [HOLE[0] + 37, HOLE[1] + 80], [HOLE[0] + 30, HOLE[1] + 87], [HOLE[0] + 23, HOLE[1] + 80]], { col: [2.6, 1.8, 0.6] });
  P.line([[HOLE[0] + 30, HOLE[1] + 86], [HOLE[0] + 30, HOLE[1] + 100]], [9, 9], "#ffe4b8");
  P.line([...q, q[0]].map(([x, y]) => [x, y]), q.map(() => 9).concat(9), INK, { step: 3 });
  for (const [x, y, dx, dy] of [[-230, 100, -26, 14], [230, 100, 26, 22], [-230, 170, -26, -6], [230, 170, 26, -10]]) P.line([at([x, y]), at([x + dx * 0.55 + 7, y + dy * 0.55 - 6]), at([x + dx, y + dy])], [8, 4, 0], INK);
  // what still comes out of it: dust and loose pages
  for (let i = 0; i < 9; i++) { const u = (hash(i + 4) + t * 0.55) % 1, a = i * 0.7 - 2.9; P.fill(ring(HOLE[0] + (100 + 110 * u) * Math.cos(a), HOLE[1] + (110 + 80 * u) * Math.sin(a) + 40 * u * u, 8 + 26 * u, 7 + 18 * u, 12), { col: "#b8809c", a1: 0.4 * (1 - u), soft: 10 }); }
  for (let i = 0; i < 7; i++) { const u = (hash(i + 14) + t * 0.6) % 1; leaf(P, HOLE[0] - 30 - 240 * u * hash(i + 2) + 60 * i * (1 - u) - 120, HOLE[1] - 20 + 200 * u * u - 90 * u + 20 * i - 60, 20 + 8 * hash(i), i + 5 * u, 0.8 - 0.5 * u, { tilt: 0.5, a1: 1 - u * u }); }
}

// three banks of smoke, low behind shoulders and waist: centre, then circles [dx, dy, r]
const BANKS = [
  [250, 570, [[-95, 30, 52], [-48, -20, 78], [30, -48, 58], [58, 28, 84], [-30, 62, 66], [104, 4, 40]]],
  [615, 580, [[92, 26, 50], [46, -26, 80], [-34, -50, 56], [-60, 26, 86], [32, 64, 68], [-106, 8, 38]]],
  [432, 672, [[-150, 12, 58], [-72, -14, 82], [20, 2, 90], [108, -18, 74], [168, 20, 52]]],
];
// u 0..1 swells (3 frames), v 0..1 tears into small round puffs that drift up
function smoke(P, t, u, v) {
  for (const [n, [x, y, list]] of BANKS.entries()) {
    const balls = v <= 0 ? list.map(([dx, dy, r]) => [x + dx * (0.6 + 0.4 * u), y + dy * (0.6 + 0.4 * u), r * (0.45 + 0.55 * outBack(u))])
      : list.flatMap(([dx, dy, r], i) => [0, 1].map((j) => { const h = hash(i * 7 + j + n * 31), a = 6.2832 * hash(i + j * 13 + n); return [x + dx * (1 + 0.4 * v) + 0.45 * r * Math.cos(a) * (0.5 + v), y + dy + 0.5 * r * Math.sin(a) - (60 + 110 * h) * v, r * (0.42 + 0.26 * h) * (1 - v * v)]; }));
    const o = { col: "#ffe4cc", col2: "#8a6aa8", grad: [x + 110, y - 40, x - 110, y + 30], hard: 0.55, wob: 0.5 };
    // ink first, then colour, so that the line runs only round the outside of the bank
    for (const [grow, paint] of [[5, { col: INK, wob: 0.5 }], [0, o]]) for (const [a, b, r] of balls) if (r > 6) P.fill(ring(Math.max(66 + r, Math.min(794 - r, a)), b, r + grow, r + grow, 20), paint);
  }
}

export function shot12(F, t) {
  const fall = smooth(0.04, 0.5, t), turned = t >= 0.46, bowIn = outCubic(ramp(0.88, 1.02, t)), cam = { x: mix(640, 660, smooth(0.6, 1.2, t)), y: mix(360, 368, bowIn), zoom: mix(1.06, 1.0, smooth(0, 0.5, t)) + 0.05 * bowIn };
  dusk(F, t, { h: 640, night: 0.45 * fall, cam });
  F.cels((P) => {
    banks(P, t, [[180, 420, 280, 70, 1], [620, 560, 240, 56, 3], [1240, 250, 220, 46, 4]]);
    for (let i = 0; i < 8; i++) P.line([[120 + 70 * hash(i) + 10 * Math.sin(t * 7 + i), 652 + i * 10], [340 - 60 * hash(i + 2), 652 + i * 10]], [0, 5, 0], [1.2, 0.56, 0.3], { a1: 0.8 - i * 0.08 });
  }, cam);
  F.cels((P) => palmTree(P, 30, 800, 520, 60, t, 0.9), cam);
  F.cels((P) => {
    tower(P, 960, 1450, 1550, { lit: 1.1 + 0.1 * Math.sin(t * 23), one: 5, fat: 1.36 });
    hole(P, t);
    P.fill([[560, 800, 1], [700, 706], [880, 678], [1000, 694], [1160, 672], [1380, 700], [1380, 800, 1]], { col: "#4a2458", col2: "#190a30", grad: [900, 680, 900, 760], tex: 0.3, ink: INK, inkW: 5, rim: "#ff9a6a", rimW: 8, rimDir: [0, -1] });
    P.fill([[870, 690, 1], [1090, 690, 1], [860, 800, 1], [420, 800, 1]], { col: [0.5, 0.26, 0.07], add: 1, soft: 40, wob: 0 });
    for (const [x, y, r, a] of [[870, 706, 30, 0.3], [1096, 704, 38, -0.5], [826, 728, 17, 0.9], [1150, 726, 20, 0.2], [930, 712, 12, -0.2]]) P.fill([[-1, -0.6], [0.3, -0.8], [1, -0.1], [0.7, 0.6], [-0.8, 0.5]].map(([u, v]) => [x + r * (u * Math.cos(a) - v * Math.sin(a)), y + r * (u * Math.sin(a) + v * Math.cos(a)), 1]), { col: "#e8b49c", col2: "#6a3458", grad: [x - r / 2, y - r, x + r / 2, y + r / 2], hard: 0.8, ink: INK, inkW: 4 });
  }, cam);
  // the poof, behind him
  const swell = ramp(0.45, 0.575, t), tear = ramp(0.575, 0.7, t);
  if (swell > 0 && tear < 1) F.cels((P) => smoke(P, t, swell, tear), cam);
  if (!turned) {
    const k = mix(0.88, 0.56, smooth(0.14, 0.46, t)) + 0.05 * Math.sin(Math.PI * ramp(0.02, 0.2, t));
    F.cels((P) => P.with((x, y) => [430 + (x - 640) * k, 720 + (y - 720) * k, k], () => hero(P, { t: twos(t), prop: t < 0.24, open: mix(0.66, 0.2, fall), pitch: -0.13 + 0.2 * fall })), cam);
  } else {
    const s = (0.86 + 0.14 * outBack(ramp(0.46, 0.64, t))) * 1.12, bow = bowIn * (1 - 0.18 * smooth(1.1, 1.2, t));
    const seen = t >= 0.56 && t < 0.72, push = smooth(0.72, 0.86, t), polite = t >= 0.88, hop = seen ? 16 * Math.exp(-(t - 0.56) * 18) : 0;
    const M = (x, y) => [430 + (x - 642) * s + 44 * bow, 770 + (y - 720) * s - hop + 62 * bow, s];
    F.cels((P) => {
      const ink = inked(P, 0.9);
      P.light = [0.8, -0.6];
      P.with(M, () => night(mien(P, polite ? "polite" : seen ? "scare" : "peek", [10, 1]), { t: twos(t), sweat: false, yaw: mix(0.42, 0.3, push) + 0.1 * bow, pitch: 0.1 + 0.24 * bow, roll: 0.05 + 0.15 * bow, slide: 24 * (1 - outBack(push)), lift: [0, 0] }));
      // the flipper that pushes the glasses home, then lies on his chest
      const up = outCubic(ramp(0.66, 0.78, t)) * (1 - smooth(0.86, 0.94, t));
      if (up > 0) finger(ink, [[322, 530], [mix(300, 254, up), mix(660, 546, up)], [mix(290, 366, up), mix(760, 358 - 34 * push, up)]], [38, 35, 21], { col: "#c4bbc0", col2: "#463c66", rim: "#ffc878", rimW: 10, rimDir: [-0.6, -0.8] });
      const rest = outBack(ramp(0.9, 1.04, t));
      if (rest > 0) {
        const tip = [mix(340, 512, rest), mix(790, 604, rest) + 40 * bow];
        finger(ink, [[336 + 44 * bow, 522 + 40 * bow], [mix(318, 320, rest) + 30 * bow, mix(660, 654, rest) + 40 * bow], tip], [36, 42, 27], { col: "#cfc6ca", col2: "#4a406c", rim: "#ffc878", rimW: 10, rimDir: [-0.8, -0.4] });
        for (const d of [-13, 8]) P.line([[tip[0] - 4, tip[1] + d], [tip[0] + 24, tip[1] + d - 7]], [5, 0], INK, { a1: 0.7 });
      }
      // one bead of sweat, sliding
      if (t > 0.56) { const x = 596 + 44 * bow, y = 196 + 62 * bow + 70 * inCubic(ramp(0.6, 1.2, t)), r = 26 * outBack(ramp(0.56, 0.68, t)); P.fill([[x, y - r * 1.9, 1], [x + r, y], [x + r * 0.6, y + r * 0.8], [x - r * 0.6, y + r * 0.8], [x - r, y]], { col: "#e4f4ff", col2: "#6a96d8", grad: [x - r / 2, y - r, x + r / 2, y + r], hard: 0.5, ink: INK, inkW: 4.6 }); P.line([[x - r * 0.5, y - r * 0.1], [x - r * 0.2, y - r * 0.8]], [0, 6, 0], "#ffffff"); }
      const ting = t - 0.84;
      if (ting > 0 && ting < 0.2) spark(P, 532, 318 - hop, 70 * Math.sin((Math.PI * ting) / 0.2));
    }, cam);
  }
  F.cels((P) => {
    const y = mix(-120, 900, fall);
    if (fall < 1) { P.fill([[-90, -200, 1], [1370, -200, 1], [1370, y - 40], [900, y + 20], [640, y - 26], [330, y + 30], [-90, y - 20]], { col: "#241458", a1: 0.62, soft: 40, wob: 0 }); P.line([[-60, y - 20], [330, y + 30], [640, y - 26], [900, y + 20], [1340, y - 40]], [6, 14, 6, 14, 6], "#ff9a6a", { a1: 0.3, soft: 12 }); }
    const puff = ramp(0.44, 0.8, t);
    // the air goes out of him: drawn in before, his loose pages after
    const suck = ramp(0.2, 0.46, t);
    if (suck > 0 && suck < 1) for (let i = 0; i < 16; i++) { const a = i * 0.393 + 0.2 * hash(i), r = mix(620, 250, inCubic(suck)) + 90 * hash(i + 5); P.line([[430 + r * Math.cos(a), 430 + r * 0.8 * Math.sin(a)], [430 + (r - 150) * Math.cos(a), 430 + (r - 150) * 0.8 * Math.sin(a)]], [0, 8], "#ffb088", { a1: 0.7 * suck }); }
    if (puff > 0 && puff < 1) for (let i = 0; i < 15; i++) { const a = i * 0.419 + 0.5 * hash(i + 11), r = 120 + (260 + 320 * hash(i + 12)) * outCubic(puff); leaf(P, 430 + r * Math.cos(a), 420 + r * 0.7 * Math.sin(a) + 190 * puff * puff, (26 + 46 * hash(i + 13)) * (1 - 0.6 * puff), a + 7 * puff * (hash(i) - 0.5), 0.7, { a1: 1 - puff * puff, tilt: 0.3 + 0.6 * hash(i + 14) }); }
    drift(P, t, 8, 33, 26, { clear: [200, 1180], lx: 1040, ly: 380, rise: -40 });
    motes(P, t, 30);
  }, cam);
  return { ...LOOK, bloom: 0.45, knee: 0.97, vig: 0.45, flash: 0.5 * Math.max(0, 1 - Math.abs(t - 0.47) * 12), flashC: [1, 0.86, 0.66] };
}
