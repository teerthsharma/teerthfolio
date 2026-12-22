// PLUMB's clothes and hands: the magenta coat with its chartreuse lining, the gloves, the legs and the line itself.
// Head-sheet coordinates (the seal's skull is x 505..775, y 96..392); the soles stand at FOOT. "L" is screen left.
import { mix } from "../painter.js";
import { flip, hash } from "./seal-head.js";

export const INK = "#160a24";
export const MAG = { lit: "#ff72bd", base: "#f2167f", dark: "#a70a6c", deep: "#560448" };
export const LIME = { lit: "#eeff7a", base: "#c4f21c", dark: "#72a80c", deep: "#2e5212" };
export const NIGHT = { lit: "#46358a", base: "#261b55", dark: "#150e36", deep: "#0a0620" };
export const GOLD = { lit: "#ffe58c", base: "#f0b12a", dark: "#a8621a", deep: "#5a2a14", hot: [2.3, 2.0, 1.0] };
export const SKIN = { base: "#8b868d", dark: "#585064", light: "#b5aeb2" };
export const RIM = "#fff3a6";
export const FOOT = 1345;

const M = (p) => p;
export const SIDES = [M, flip];

export const hatch = (P, clip, x, y, dx, dy, n, sx, sy, col = INK, w = 3) => {
  for (let i = 0; i < n; i++) { const k = 0.55 + 0.9 * hash(i + x); P.line([[x + sx * i, y + sy * i], [x + sx * i + dx * k, y + sy * i + dy * k]], [w, 0], col, { clip, a1: 0.9 }); }
};
// a limb: joints [x, y, half-width], drawn as one tube
export function tube(j) {
  const L = [], R = [];
  j.forEach(([x, y, w], i) => {
    const a = j[Math.max(0, i - 1)], b = j[Math.min(j.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    L.push([x - (dy / l) * w, y + (dx / l) * w]); R.push([x + (dy / l) * w, y - (dx / l) * w]);
  });
  return [...L, ...R.reverse()];
}
export function gold(P, q, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of q) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  P.fill(q, { col: GOLD.lit, col2: GOLD.base, grad: [x0, y0, mix(x0, x1, 0.6), y1], hard: 0.9, jag: 8, ink: INK, inkW: 3, shade: GOLD.dark, shadeW: 12, light: [-0.3, -0.95], rim: [2, 1.9, 1.4], rimW: 3, tex: 0.2, ...o });
}
const rect = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
const cloth = (rim, o = {}) => ({ col: MAG.base, col2: MAG.dark, hard: 0.75, jag: 16, ink: INK, inkW: 4, shade: MAG.deep, shadeW: 34, light: [-0.5, -0.86], rim, rimW: 7, tex: 0.3, ...o });

// ---- hands, in their own space: wrist at (0, 0), fingers toward -y, thumb on -x. The palm is gloved, the fingers bare
const HANDS = {
  // one finger, held still
  one: {
    glove: [[-30, 6, 1], [-40, -34], [-36, -76], [-4, -90], [34, -80], [42, -50], [38, -22], [30, 6, 1]],
    over: [
      [[-30, -70], [-32, -128], [-28, -188], [-18, -204], [-6, -192], [-3, -130], [0, -74]],
      [[-4, -76], [0, -108], [13, -114], [22, -102], [22, -76]], [[19, -74], [24, -100], [36, -100], [41, -86], [38, -64]], [[34, -62], [44, -82], [54, -70], [48, -44], [36, -40]],
      [[-34, -26], [-50, -62], [-42, -88], [-20, -84], [2, -66], [16, -58], [8, -44], [-12, -52]],
    ],
    marks: [[[-27, -128], [-10, -130]], [[-28, -164], [-12, -166]], [[-24, -186], [-19, -198], [-11, -187]]],
  },
  // thumb and forefinger closed on the cord at (26, -128), the rest curled below
  pinch: {
    glove: [[-30, 6, 1], [-40, -44], [-32, -80], [6, -90], [34, -68], [38, -28], [30, 6, 1]],
    over: [
      [[12, -66], [44, -76], [56, -56], [26, -44]], [[10, -48], [42, -52], [50, -32], [24, -24]], [[8, -30], [34, -32], [38, -14], [16, -8]],
      [[-20, -76], [-24, -118], [-8, -144], [18, -146], [34, -128, 1], [16, -122], [2, -114], [6, -82]],
      [[-32, -30], [-50, -76], [-32, -112], [-2, -124], [28, -126, 1], [10, -104], [-14, -92], [-12, -58]],
    ],
    marks: [[[-16, -112], [-4, -106]], [[-30, -92], [-18, -84]]],
  },
  fist: {
    glove: [[-32, 6, 1], [-44, -36], [-40, -80], [36, -86], [46, -40], [32, 6, 1]],
    over: [
      [[-40, -76], [-40, -108], [-24, -118], [-17, -84]], [[-18, -82], [-17, -114], [0, -122], [5, -86]], [[4, -84], [7, -116], [24, -118], [27, -82]], [[26, -80], [30, -108], [46, -100], [46, -74]],
      [[-40, -38], [-50, -70], [-30, -84], [16, -68], [10, -52], [-22, -50]],
    ],
    marks: [[[-34, -100], [-22, -101]], [[-12, -104], [1, -105]], [[10, -104], [22, -103]], [[31, -96], [41, -93]]],
  },
  open: {
    glove: [[-30, 6, 1], [-40, -38], [-34, -78], [36, -82], [42, -40], [30, 6, 1]],
    over: [
      [[-34, -70], [-54, -132], [-62, -166], [-50, -174], [-40, -160], [-22, -110], [-12, -76]],
      [[-14, -76], [-20, -150], [-17, -190], [-6, -198], [3, -186], [3, -140], [6, -80]],
      [[5, -80], [12, -142], [19, -184], [31, -188], [37, -174], [30, -130], [24, -80]],
      [[22, -78], [38, -122], [52, -152], [62, -150], [62, -136], [50, -104], [40, -64]],
      [[-32, -16], [-66, -52], [-84, -84], [-72, -92], [-56, -82], [-36, -60], [-18, -46]],
    ],
    marks: [[[-44, -130], [-32, -136]], [[-16, -140], [-2, -141]], [[14, -134], [27, -130]], [[38, -112], [48, -108]]],
  },
};
export function hand(P, kind, x, y, ang, s = 1, o = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), m = o.mirror ? -1 : 1, H = HANDS[kind], k = Math.max(1, Math.min(1.8, s * 0.75));
  P.with((px, py) => [x + s * (c * m * px - n * py), y + s * (n * m * px + c * py)], () => {
    const ink = { ink: INK, inkW: 3 * k, inkV: 0.6, rim: o.rim ?? RIM, rimW: 3.5 * s, tex: 0.2, light: [-0.4, -0.9] };
    const skin = { ...ink, col: o.col ?? SKIN.light, col2: SKIN.base, grad: [-20, -150, 20, -40], hard: 0.85, shade: SKIN.dark, shadeW: 13 * s };
    P.fill(H.glove, { ...ink, col: NIGHT.base, shade: NIGHT.deep, shadeW: 18 * s });
    H.over.forEach((q) => P.fill(q, skin));
    // the glove's knuckle bar and its cuff
    gold(P, [[-30, -74, 1], [30, -77, 1], [32, -62, 1], [-30, -58, 1]], { shadeW: 5 * s, inkW: 2 * k });
    P.line([[-24, -44], [-8, -34], [14, -36]], [0, 3, 0], INK);
    gold(P, [[-33, -6, 1], [33, -6, 1], [32, 8, 1], [-32, 8, 1]], { shadeW: 4 * s, inkW: 2 * k });
    H.marks.forEach((q) => P.line(q, [0, 2.6, 0], INK, { a1: 0.8 }));
  });
}

// ---- arms: [shoulder, elbow, wrist], the hand, its angle and size
export const ARMS = {
  rest: { L: [[446, 452], [392, 610], [398, 760], "fist", 3.25, 1], R: [[834, 452], [890, 610], [884, 760], "fist", -3.25, 1] },
  drop: { L: [[446, 452], [296, 596], [482, 716], "fist", 1.9, 1.05], R: [[834, 452], [1046, 556], [1036, 338], "pinch", -0.25, 1.25] },
  point: { L: [[446, 452], [330, 610], [240, 740], "open", -2.35, 1.1], R: [[834, 452], [1000, 450], [1150, 372], "one", 1.12, 1.35] },
  finger: { L: [[446, 452], [318, 566], [246, 712], "fist", -2.6, 1.1], R: [[834, 452], [1030, 680], [906, 656], "one", -0.06, 1.95] },
  // the arms are the volley itself (see volley in plumb.js)
  barrage: { L: [[446, 452], [330, 560], [420, 620], "fist", 1.2, 1], R: [[834, 452], [950, 560], [860, 620], "fist", -1.2, 1] },
};
const along = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
export function arm(P, side, a, o) {
  const [s, e, w, kind, ang, size] = a, rim = o.rim ?? RIM, back = along(e, s, 0.1);
  const up = tube([[...s, 58], [...along(s, e, 0.5), 46], [...e, 44]]).map(([x, y], i) => (i === 2 || i === 3 ? [x, y, 1] : [x, y]));
  P.fill(up, cloth(rim, { grad: [...s, ...e], shadeW: 24 }));
  P.line([along(s, e, 0.1), along(s, e, 0.55), along(s, e, 0.94)], [0, 9, 0], MAG.lit, { clip: up });
  const d = [e[0] - s[0], e[1] - s[1]], l = Math.hypot(...d) || 1;
  for (const [u, k] of [[0.72, 1], [0.86, -1], [0.55, -1]]) { const [x, y] = along(s, e, u), nx = (-d[1] / l) * k, ny = (d[0] / l) * k; P.line([[x + nx * 46, y + ny * 46], [x + nx * 6 + d[0] * 0.06, y + ny * 6 + d[1] * 0.06], [x - nx * 14 + d[0] * 0.1, y - ny * 14 + d[1] * 0.1]], [0, 6, 0], MAG.deep, { clip: up }); }
  hatch(P, up, ...[along(s, e, 0.3)[0] - 30, along(s, e, 0.3)[1]], 30, 40, 6, 12, 7, MAG.deep);
  const fore = tube([[...back, 44], [...along(e, w, 0.35), 36], [...w, 24]]).map(([x, y], i) => (i === 0 || i === 5 ? [x, y, 1] : [x, y]));
  P.fill(fore, cloth(rim, { grad: [...e, ...w], shadeW: 20 }));
  P.line([along(e, w, 0.02), along(e, w, 0.24), along(e, w, 0.42)], [0, 7, 0], MAG.lit, { clip: fore });
  // the turned cuff, chartreuse, a flat-ended funnel
  const cuff = tube([[...along(e, w, 0.42), 56], [...along(e, w, 0.68), 40], [...along(e, w, 0.82), 32]]).map(([x, y], i) => (i === 0 || i === 2 || i === 3 || i === 5 ? [x, y, 1] : [x, y]));
  P.fill(cuff, { col: LIME.base, col2: LIME.dark, grad: [...along(e, w, 0.4), ...along(e, w, 0.85)], hard: 0.6, jag: 8, ink: INK, inkW: 3.6, shade: LIME.deep, shadeW: 14, light: [-0.3, -0.95], rim, rimW: 4, tex: 0.25 });
  gold(P, tube([[...along(e, w, 0.66), 42], [...along(e, w, 0.72), 40]]), { shadeW: 5 });
  P.fill(tube([[...along(e, w, 0.82), 27], [...along(e, w, 1), 25]]), { col: NIGHT.base, ink: INK, inkW: 3, rim, rimW: 3 });
  hand(P, kind, w[0], w[1], ang, size, { mirror: side === "L", rim });
}
// the flat epaulette: the crest's level top again, on each shoulder
export function shoulders(P) {
  for (const m of SIDES) {
    gold(P, m([[520, 388, 1], [384, 394, 1], [368, 440, 1], [392, 448, 1], [410, 424], [516, 420, 1]]), { shadeW: 16 });
    gold(P, m([[500, 372, 1], [406, 374, 1], [398, 398, 1], [504, 398, 1]]), { shadeW: 8 });
    P.line(m([[396, 414], [440, 408], [508, 405]]), [3, 4, 3], GOLD.deep);
    for (let i = 0; i < 6; i++) { const x = 382 + i * 14; P.line(m([[x, 436 - i * 3], [x - 6, 480 - i * 5 + 6 * hash(i)]]), [7, 4], INK); P.line(m([[x, 436 - i * 3], [x - 6, 478 - i * 5 + 6 * hash(i)]]), [4, 2], GOLD.base); }
  }
}

// ---- the coat --------------------------------------------------------------------------------------------------------------------
const flap = (t, wind) => (x, y, i, k = 1, c = 0) => [x + wind * k * 26 * Math.sin(t * 3.1 + i), y + wind * k * 18 * Math.cos(t * 2.6 + i * 1.7), c];
// what shows behind the legs: the inside of the coat, flying
export function coatBack(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM, fly = 1 } = o, p = flap(t, wind), X = (x) => 640 + (x - 640) * fly;
  const q = [[540, 720, 1], [740, 720, 1], p(X(860), 860, 0, 0.4), p(X(1020), 1010, 1, 0.9), p(X(1210), 1100, 2, 1.7, 1), p(X(1020), 1130, 3), p(X(1050), 1270, 4, 1.4, 1), p(X(880), 1150, 5, 0.8), p(X(720), 1060, 6, 0.4), p(X(580), 1080, 7, 0.4), p(X(440), 1210, 8, 1, 1), p(X(420), 1100, 9, 0.6), p(X(250), 1150, 10, 1.3, 1), p(X(370), 990, 11, 0.8), p(X(470), 860, 12, 0.3)];
  P.fill(q, { col: LIME.base, col2: LIME.deep, grad: [640, 800, 640, 1150], hard: 0.45, jag: 36, ink: INK, inkW: 4.4, rim, rimW: 6, tex: 0.35 });
  for (const [a, b, c, i] of [[[700, 760], [860, 930], [1190, 1100], 2], [[690, 800], [800, 990], [1040, 1250], 4], [[590, 770], [480, 960], [260, 1145], 10], [[600, 800], [540, 980], [440, 1200], 8]]) {
    const e = p(X(c[0]), c[1], i, 1.4);
    P.fill([a, b, [e[0], e[1], 1], [b[0] - 46, b[1] + 40]], { clip: q, col: LIME.deep, a1: 0.9 });
    P.line([[a[0], a[1]], [b[0] + 20, b[1] - 10], [e[0], e[1] - 14]], [0, 9, 0], LIME.lit, { clip: q });
  }
  // the magenta hem turned over the edge
  const hem = q.slice(2).map((v) => [v[0], v[1], v[2]]);
  P.line(hem, [30, 30, 30], INK, { clip: q }); P.line(hem, [22, 22, 22], MAG.base, { clip: q });
  hatch(P, q, 780, 940, 50, 70, 10, 22, 4, LIME.deep, 4);
}
// the two front skirts, open down the middle, their edges folded back to show the lining
export function skirts(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM, fly = 1 } = o, p = flap(t, wind), X = (x) => 640 + (x - 640) * fly;
  const right = [[668, 758, 1], [764, 742, 1], p(X(850), 850, 1, 0.5), p(X(960), 920, 2, 1), p(X(1130), 940, 3, 1.6, 1), p(X(1010), 1010, 4, 1), p(X(1070), 1120, 5, 1.3, 1), p(X(890), 1070, 6, 0.8), p(X(780), 1010, 7, 0.5, 1), [712, 900]];
  const left = [[612, 758, 1], [516, 742, 1], p(X(470), 850, 8, 0.4), p(X(420), 980, 9, 0.8), p(X(330), 1090, 10, 1.2, 1), p(X(450), 1066, 11, 0.6), p(X(500), 1150, 12, 0.8, 1), p(X(552), 1030, 13, 0.4), [590, 900]];
  for (const [q, lead] of [[right, [right[0], [712, 900], right[8]]], [left, [left[0], [590, 900], left[7], left[6]]]]) {
    P.fill(q, cloth(rim, { grad: [640, 780, 640, 1060], inkW: 4.6, shadeW: 26 }));
    const edge = lead.map((v) => [v[0], v[1]]);
    P.line(edge, [64, 56, 20], INK, { clip: q }); P.line(edge, [54, 46, 12], LIME.base, { clip: q }); P.line(edge, [14, 12, 0], LIME.dark, { clip: q });
  }
  for (const [q, clip] of [[[[730, 770], [850, 900], p(X(1040), 955, 3, 1)], right], [[[745, 800], [820, 940], p(X(990), 1085, 5, 1)], right], [[[540, 770], [480, 920], p(X(370), 1070, 10, 1)], left]]) P.line(q, [0, 15, 0], MAG.deep, { clip });
  P.line([[760, 760], [900, 880], p(X(1100), 936, 3, 1.4)], [0, 7, 0], MAG.lit, { clip: right });
  hatch(P, right, 800, 860, 56, 60, 9, 20, 12, MAG.deep, 4);
  hatch(P, left, 440, 920, 30, 44, 7, 8, 18, MAG.deep, 4);
}
export const TORSO = [[566, 372], [520, 390, 1], [414, 398, 1], [398, 440], [420, 494], [470, 540], [498, 640], [522, 726], [516, 768, 1], [640, 790], [764, 768, 1], [758, 726], [782, 640], [810, 540], [860, 494], [882, 440], [866, 398, 1], [760, 390, 1], [714, 372]];
export function torso(P, o = {}) {
  const { rim = RIM, t = 0 } = o;
  const neck = [[548, 322], [536, 392], [522, 430], [640, 462], [758, 430], [744, 392], [732, 322]];
  P.fill(neck, { col: SKIN.base, ink: INK, inkW: 3, shade: SKIN.dark, shadeW: 30, light: [0, 1], tex: 0.3 });
  P.fill([[540, 340], [590, 392], [640, 412], [690, 392], [740, 340], [748, 380], [640, 440], [532, 380]], { clip: neck, col: "#372c52", a1: 0.9 });
  P.fill(TORSO, cloth(rim, { grad: [640, 440, 640, 800], inkW: 4.6, rimDir: [0.9, -0.44] }));
  const C = { clip: TORSO };
  // the planes: chest catching the light, the flanks falling away
  P.fill([[424, 430], [520, 410], [566, 440], [548, 560], [490, 520], [430, 480]], { ...C, col: MAG.lit, tex: 0.3 });
  P.fill([[856, 430], [770, 412], [722, 440], [740, 540], [800, 510]], { ...C, col: MAG.lit, a1: 0.75, tex: 0.3 });
  P.fill([[730, 540], [810, 520], [770, 640], [760, 770], [690, 780], [724, 640]], { ...C, col: MAG.dark });
  P.fill([[480, 540], [540, 576], [556, 660], [560, 780], [510, 770], [504, 640]], { ...C, col: MAG.dark, a1: 0.8 });
  for (const q of [[[440, 488], [506, 536], [556, 600]], [[842, 488], [780, 540], [732, 614]], [[508, 650], [560, 690], [590, 750]], [[774, 640], [736, 690], [690, 730]], [[516, 700], [548, 730], [560, 776]], [[768, 694], [722, 736], [712, 780]]]) P.line(q, [0, 8, 0], MAG.deep, C);
  hatch(P, TORSO, 746, 570, 40, 46, 11, -1, 17, MAG.deep, 4);
  hatch(P, TORSO, 452, 488, 40, 30, 8, 7, 12, MAG.deep, 4);
  // the shirt: night, high at the neck, with a line of its own down the front
  const shirt = [[574, 388, 1], [640, 412], [706, 388, 1], [694, 540], [668, 660], [640, 742, 1], [612, 660], [586, 540]];
  P.fill(shirt, { col: NIGHT.base, col2: NIGHT.dark, grad: [640, 420, 640, 700], ink: INK, inkW: 3.4, tex: 0.25 });
  const S = { clip: shirt };
  for (const m of SIDES) { P.fill(m([[588, 448], [636, 470], [630, 520], [592, 506]]), { ...S, col: NIGHT.lit, a1: 0.85 }); P.line(m([[590, 530], [618, 548], [640, 540]]), [0, 4, 3], NIGHT.deep, S); P.line(m([[598, 586], [622, 598], [640, 592]]), [0, 3, 2], NIGHT.deep, S); }
  // lapels: the lining again, cut square and flat
  for (const m of SIDES) {
    const lap = m([[578, 384, 1], [526, 404], [492, 470, 1], [540, 476, 1], [522, 500, 1], [576, 590], [634, 712, 1], [606, 610], [590, 500]]);
    P.fill(lap, { col: LIME.base, col2: LIME.dark, grad: [540, 400, 620, 700], hard: 0.7, jag: 10, ink: INK, inkW: 3.6, shade: LIME.deep, shadeW: 12, light: [-0.4, -0.9], tex: 0.3 });
    P.line(m([[566, 396], [536, 420], [512, 466]]), [0, 4, 0], LIME.lit, { clip: lap });
    P.line(m([[560, 500], [592, 570], [628, 690]]), [0, 3.4, 0], LIME.deep, { clip: lap });
  }
  for (const y of [548, 604, 660]) for (const m of SIDES) gold(P, m([[548, y, 1], [566, y + 2, 1], [568, y + 20, 1], [550, y + 18, 1]]), { shadeW: 5, inkW: 2.4 });
  // the pendant: a small plumb on a cord
  const sw = 3 * Math.sin(t * 2.3);
  for (const m of SIDES) P.line(m([[590, 396], [620, 450], [640, 476]]), [3.4, 3.4, 3.4], GOLD.base);
  P.line([[640, 476], [640 + sw, 572]], [3.4, 3.4], GOLD.lit);
  gold(P, [[630 + sw, 566, 1], [650 + sw, 566, 1], [650 + sw, 576], [662 + sw, 590, 1], [640 + sw, 634, 1], [618 + sw, 590, 1], [630 + sw, 576]], { shadeW: 8 });
}
// the standing collar, two flat-cornered wings either side of the jaw
export function collar(P, o = {}) {
  const { rim = RIM } = o;
  P.fill([[506, 352], [640, 318], [774, 352], [760, 420], [640, 444], [520, 420]], { col: LIME.dark, col2: LIME.deep, grad: [640, 340, 640, 430], ink: INK, inkW: 3 });
  for (const m of SIDES) {
    const q = m([[584, 406], [530, 372], [424, 298, 1], [486, 290, 1], [470, 306], [448, 388, 1], [488, 428], [566, 440, 1]]);
    P.fill(q, cloth(rim, { grad: [450, 300, 540, 440], shadeW: 12, inkW: 4.4 }));
    const lining = m([[580, 402], [534, 372], [446, 308, 1], [468, 302], [458, 380, 1], [500, 414], [562, 428]]);
    P.fill(lining, { col: LIME.base, col2: LIME.dark, grad: [460, 310, 540, 424], hard: 0.7, ink: INK, inkW: 3, tex: 0.3 });
    P.line(m([[462, 318], [510, 372], [560, 414]]), [0, 5, 0], LIME.deep, { clip: lining });
    P.line(m([[438, 300], [478, 295]]), [5, 5], GOLD.base);
  }
}
// the belt, its square buckle and the weights that hang from it
export function belt(P, o = {}) {
  const { t = 0 } = o, q = [[506, 722, 1], [640, 748], [774, 722, 1], [778, 776, 1], [640, 804], [502, 776, 1]];
  P.fill(q, { col: NIGHT.base, col2: NIGHT.dark, grad: [640, 730, 640, 800], ink: INK, inkW: 4, tex: 0.3 });
  P.line([[506, 736], [640, 762], [774, 736]], [5, 5, 5], LIME.base, { clip: q });
  for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) gold(P, rect(524 + i * 30, 758 + (i < 4 ? i : 7 - i) * 6, 538 + i * 30, 772 + (i < 4 ? i : 7 - i) * 6), { shadeW: 4, inkW: 2 });
  gold(P, rect(602, 742, 678, 806), { shadeW: 14 });
  P.fill(rect(618, 758, 662, 790), { col: "#8a3cff", col2: "#2b0a72", grad: [624, 762, 656, 788], hard: 0.95, ink: INK, inkW: 3 });
  P.line([[640, 752], [640, 796]], [5, 5], GOLD.hot);
  for (const [x, len, i] of [[548, 110, 0], [578, 176, 1], [738, 136, 2]]) {
    const sw = 8 * Math.sin(t * 2.6 + i), bx = x + sw, by = 776 + len;
    P.line([[x, 776], [x + sw * 0.4, 776 + len * 0.5], [bx, by]], [6, 6, 6], INK); P.line([[x, 776], [x + sw * 0.4, 776 + len * 0.5], [bx, by]], [3, 3, 3], GOLD.lit);
    gold(P, [[bx - 15, by, 1], [bx + 15, by, 1], [bx, by + 42, 1]], { shadeW: 8 });
  }
}
// ---- legs: hip, knee, ankle [x, y, half-width]
export const LEGS = {
  rest: { L: [[584, 780, 72], [556, 1030, 48], [532, 1262, 30]], R: [[696, 780, 72], [724, 1030, 48], [748, 1262, 30]] },
  drop: { L: [[584, 780, 72], [484, 1006, 50], [384, 1262, 30]], R: [[696, 780, 72], [808, 994, 52], [806, 1262, 30]] },
  point: { L: [[584, 780, 72], [468, 1000, 50], [356, 1262, 30]], R: [[696, 780, 72], [812, 1000, 52], [852, 1262, 30]] },
  finger: { L: [[584, 780, 72], [516, 1018, 50], [412, 1262, 30]], R: [[696, 780, 72], [832, 966, 54], [872, 1262, 30]] },
  barrage: { L: [[584, 780, 72], [430, 990, 54], [300, 1262, 30]], R: [[696, 780, 72], [868, 940, 56], [900, 1262, 30]] },
};
export function legs(P, pose, o = {}) {
  const { rim = RIM } = o;
  for (const [side, j] of Object.entries(LEGS[pose])) {
    const s = side === "L" ? -1 : 1, [hip, knee, ankle] = j, [kx, ky] = knee, [ax, ay] = ankle;
    const thigh = [hip, [mix(hip[0], kx, 0.45) + 6 * s, mix(hip[1], ky, 0.45), 62], knee];
    const leg = tube([...thigh, [mix(kx, ax, 0.3), mix(ky, ay, 0.3), 50], ankle]);
    P.fill(leg, { col: NIGHT.base, col2: NIGHT.dark, grad: [640, 800, 640, 1150], hard: 0.6, jag: 10, ink: INK, inkW: 4.4, shade: NIGHT.deep, shadeW: 40, light: [-0.6, -0.6], rim, rimW: 7, tex: 0.25 });
    P.line([[hip[0] + 40 * s, hip[1] + 20], [mix(hip[0], kx, 0.5) + 34 * s, mix(hip[1], ky, 0.5)], [kx + 20 * s, ky - 20]], [0, 14, 4], MAG.base, { clip: leg });
    P.line([[hip[0] - 20 * s, 850], [mix(hip[0], kx, 0.6) - 10 * s, mix(hip[1], ky, 0.6)], [kx - 6 * s, ky]], [0, 12, 0], NIGHT.lit, { clip: leg });
    for (const d of [-60, -34]) P.line([[kx - 44 * s, ky + d - 14], [kx, ky + d], [kx + 34 * s, ky + d - 22]], [0, 6, 0], NIGHT.deep, { clip: leg });
    hatch(P, leg, mix(hip[0], kx, 0.4) - 44 * s - 12, mix(hip[1], ky, 0.4), 30, 40, 7, 3 * s, 15, NIGHT.deep, 4);
    // the boot: a flat-topped shaft to below the knee, a square toe
    const top = [mix(kx, ax, 0.22), mix(ky, ay, 0.22)];
    const boot = [[top[0] - 52, top[1] - 6, 1], [top[0] + 52, top[1] - 6, 1], [mix(top[0], ax, 0.5) + 44, mix(top[1], ay, 0.5)], [ax + 30, ay - 8], [ax + 36 + 40 * s, ay + 30], [ax + 52 + 46 * s, FOOT - 22, 1], [ax + 52 + 46 * s, FOOT, 1], [ax - 52 + 46 * s, FOOT, 1], [ax - 52 + 46 * s, FOOT - 26, 1], [ax - 32, ay - 8], [mix(top[0], ax, 0.5) - 44, mix(top[1], ay, 0.5)]];
    P.fill(boot, { col: NIGHT.lit, col2: NIGHT.dark, grad: [top[0] - 40, top[1], ax + 40, ay], hard: 0.85, ink: INK, inkW: 4.4, shade: NIGHT.deep, shadeW: 26, light: [-0.5, -0.8], rim, rimW: 6, tex: 0.25 });
    gold(P, [[top[0] - 58, top[1] - 14, 1], [top[0] + 58, top[1] - 14, 1], [top[0] + 54, top[1] + 14, 1], [top[0] - 54, top[1] + 14, 1]], { shadeW: 8 });
    for (const u of [0.45, 0.7]) { const x = mix(top[0], ax, u), y = mix(top[1], ay, u); P.line([[x - 40, y - 4], [x, y + 6], [x + 40, y - 4]], [12, 12, 12], INK, { clip: boot }); P.line([[x - 40, y - 4], [x, y + 6], [x + 40, y - 4]], [7, 7, 7], GOLD.base, { clip: boot }); }
    gold(P, [[ax - 52 + 46 * s, FOOT - 24, 1], [ax + 52 + 46 * s, FOOT - 22, 1], [ax + 52 + 46 * s, FOOT, 1], [ax - 52 + 46 * s, FOOT, 1]], { shadeW: 8 });
  }
}
// the dividing line: a taut cord and its bob, hanging from (x, y) down len
export function plumbLine(P, x, y, len, o = {}) {
  const { glow = 1, size = 1, halo = 1 } = o, b = y + len, k = size;
  P.line([[x, y], [x, b]], [28, 28], [0.55, 0.45, 0.2], { add: 1, soft: 18, a1: 0.5 * glow, wob: 0 });
  P.line([[x, y], [x, b]], [8, 8], INK, { wob: 0 });
  P.line([[x, y], [x, b]], [4, 4], GOLD.hot, { wob: 0 });
  gold(P, [[x - 11 * k, b - 10 * k, 1], [x + 11 * k, b - 10 * k, 1], [x + 11 * k, b + 8 * k, 1], [x + 36 * k, b + 26 * k, 1], [x, b + 102 * k, 1], [x - 36 * k, b + 26 * k, 1], [x - 11 * k, b + 8 * k, 1]]);
  P.fill([[x, b + 26 * k], [x + 36 * k, b + 26 * k, 1], [x, b + 102 * k, 1]], { col: GOLD.dark, a1: 0.85 });
  P.line([[x - 34 * k, b + 27 * k], [x + 34 * k, b + 27 * k]], [3, 3], GOLD.deep);
  if (halo) P.fill(Array.from({ length: 8 }, (_, i) => [x + 70 * k * Math.cos(i * 0.785), b + 46 * k + 70 * k * Math.sin(i * 0.785)]), { col: [0.75, 0.6, 0.2], add: 1, soft: 60 * k, a1: 0.55 * glow, wob: 0 });
}
