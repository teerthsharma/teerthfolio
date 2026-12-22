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

// ---- flippers, in their own space: wrist at (0, 0), the tip toward -y, the thumb lobe on -x. Claws, not fingers
const PALM = [[-30, 8, 1], [-48, -30], [-46, -80], [-24, -110], [10, -116], [40, -100], [52, -62], [44, -20], [30, 8, 1]];
const HANDS = {
  // one tip held up, the rest folded
  one: {
    body: [[-30, 8, 1], [-50, -38], [-44, -92], [-40, -150], [-28, -196], [-10, -206], [2, -186], [4, -140], [6, -104], [28, -108], [50, -84], [54, -50], [30, 8, 1]],
    lines: [[[2, -102], [-8, -80], [-10, -62]], [[10, -84], [30, -90], [46, -76]], [[8, -62], [30, -68], [50, -54]]],
    claws: [[-22, -198, -0.25], [40, -94, 0.7], [52, -68, 1.3]],
  },
  // two digits closing on the cord at (26, -128) like tongs, open air between them
  pinch: {
    body: [[-30, 8, 1], [-50, -44], [-50, -104], [-30, -150], [4, -170], [30, -156], [34, -134, 1], [14, -134], [-6, -120], [-12, -94], [0, -72], [22, -62], [30, 8, 1]],
    lines: [[[-49, -96], [-28, -92], [-8, -100]], [[-40, -134], [-22, -124], [-8, -116]], [[-42, -68], [-24, -60], [-8, -68]], [[-36, -44], [-20, -38], [-4, -46]]],
    claws: [[30, -142, 2.2], [-38, -132, -0.9], [-50, -94, -1.4]],
    thumb: [[4, -20], [6, -56], [30, -66], [44, -86], [44, -106], [30, -118, 1], [46, -132], [68, -110], [70, -70], [54, -28], [34, 4]],
  },
  fist: { body: PALM, lines: [[[-22, -104], [-18, -84], [-20, -70]], [[4, -112], [8, -90], [6, -74]], [[28, -102], [30, -82], [27, -68]], [[-44, -42], [-14, -58], [14, -48]]], claws: [[-33, -101, -0.6], [-8, -114, -0.1], [18, -114, 0.25], [41, -96, 0.8]] },
  open: {
    body: [[-28, 8, 1], [-52, -34], [-80, -96], [-74, -122], [-52, -104, 1], [-46, -168], [-22, -176], [-14, -128, 1], [6, -188], [28, -180], [24, -126, 1], [56, -160], [70, -138], [48, -92, 1], [62, -50], [28, 8, 1]],
    lines: [[[-50, -100], [-28, -62]], [[-14, -124], [-8, -66]], [[22, -122], [12, -66]], [[46, -90], [28, -52]]],
    claws: [[-76, -118, -0.8], [-34, -176, -0.1], [20, -186, 0.2], [66, -148, 0.8]],
  },
};
export function hand(P, kind, x, y, ang, s = 1, o = {}) {
  const c = Math.cos(ang), n = Math.sin(ang), m = o.mirror ? -1 : 1, H = HANDS[kind], k = Math.max(1, Math.min(1.8, s * 0.75)) * (o.heavy ? 1.6 : 1);
  P.with((px, py) => [x + s * (c * m * px - n * py), y + s * (n * m * px + c * py)], () => {
    const skin = { col: o.col ?? SKIN.light, col2: o.col2 ?? SKIN.base, grad: [-20, -170, 26, -20], hard: 0.85, ink: INK, inkW: 4 * k, inkV: 0.6, rim: o.rim ?? RIM, rimW: 4 * s, shade: SKIN.dark, shadeW: 18 * s, light: [-0.4, -0.9], tex: 0.2 };
    if (!o.thumb) {
      P.fill(H.body, skin);
      // held close to the lens: a second, flat value down the side turned from the light
      if (o.heavy) P.fill([[-4, -220, 1], [4, -150], [2, -104], [-4, -66], [6, -30], [-2, 20, 1], [90, 20, 1], [90, -220, 1]], { clip: H.body, col: "#665d74" });
      H.lines.forEach((q) => P.line(q, [0, 3.6 * k, 0], INK, { clip: H.body }));
      for (const [cx, cy, a] of H.claws) { const u = Math.sin(a), v = -Math.cos(a); P.fill([[cx - v * 6, cy + u * 6, 1], [cx + u * 17, cy + v * 17, 1], [cx + v * 6, cy - u * 6, 1]], { col: INK, ink: INK, inkW: 2 }); }
      // the wrist band, kept inside the flipper's outline
      P.fill([[-90, -26, 1], [90, -30, 1], [90, -8, 1], [-90, -4, 1]], { clip: H.body, col: GOLD.lit, col2: GOLD.base, grad: [-20, -28, 20, -4], hard: 0.9, ink: INK, inkW: 2.4 * k });
    }
    if (H.thumb) { P.fill(H.thumb, { ...skin, shadeW: 10 * s }); P.line([[22, -44], [48, -62], [58, -92]], [0, 3, 0], INK, { clip: H.thumb }); }
  });
}

// ---- arms: [shoulder, elbow, wrist], the hand, its angle and size
const LONG = {
  rest: { L: [[446, 452], [392, 610], [398, 760], "fist", 3.25, 1], R: [[834, 452], [890, 610], [884, 760], "fist", -3.25, 1] },
  drop: { L: [[446, 452], [296, 596], [482, 716], "fist", 1.9, 1.05], R: [[834, 452], [1046, 556], [1036, 338], "pinch", -0.25, 1.25] },
  point: { L: [[446, 452], [330, 610], [240, 740], "open", -2.35, 1.1], R: [[834, 452], [1000, 450], [1150, 372], "one", 1.12, 1.35] },
  finger: { L: [[446, 452], [318, 566], [246, 712], "fist", -2.6, 1.1], R: [[834, 452], [1150, 470], [1045, 320], "one", -0.06, 1.16] },
  // winding the cord back, low
  wind: { L: [[446, 452], [262, 560], [126, 520], "one", -1.7, 1.25], R: [[834, 452], [1010, 650], [1150, 760], "fist", 2.3, 1.2] },
  // the finger flicked through
  flick: { L: [[446, 452], [318, 566], [246, 712], "fist", -2.6, 1.1], R: [[834, 452], [1150, 490], [1060, 335], "one", 0.62, 1.16] },
  // the flick's wind-up beside the cheek, and where the hand ends up after it
  cock: { L: [[446, 452], [318, 566], [300, 640], "fist", -2.2, 1.1], R: [[834, 452], [1060, 560], [700, 440], "one", -1.35, 1.2] },
  follow: { L: [[446, 452], [290, 520], [200, 600], "fist", -2.8, 1.1], R: [[834, 452], [1150, 420], [1090, 220], "one", 1.15, 1.2] },
  // the pinch let go
  release: { L: [[446, 452], [296, 596], [482, 716], "fist", 1.9, 1.05], R: [[834, 452], [1046, 556], [1060, 320], "open", 0.3, 1.15] },
  // the coat slung over one shoulder
  after: { L: [[446, 452], [392, 610], [420, 770], "fist", 3.25, 1.1], R: [[834, 452], [1010, 570], [860, 430], "fist", -0.9, 1.15] },
  // the arms are the volley itself (see volley in plumb.js)
  barrage: { L: [[446, 452], [330, 560], [420, 620], "fist", 1.2, 1], R: [[834, 452], [950, 560], [860, 620], "fist", -1.2, 1] },
};
// stubby: elbows and wrists pulled in toward the shoulder
const short = ([s, e, w, ...rest]) => [s, ...[e, w].map((p) => [s[0] + (p[0] - s[0]) * 0.86, s[1] + (p[1] - s[1]) * 0.86]), ...rest];
export const ARMS = Object.fromEntries(Object.entries(LONG).map(([k, v]) => [k, { L: short(v.L), R: short(v.R) }]));
const along = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
export function arm(P, side, a, o) {
  const [s, e, w, kind, ang, size] = a, rim = o.rim ?? RIM, back = along(e, s, 0.1);
  // heavy: shoulder, elbow and forearm in one piece, so the raised arm cannot read as two cushions
  const up = o.heavy && side === "R" ? tube([[...s, 70], [...along(s, e, 0.5), 54], [...e, 48], [...along(e, w, 0.3), 38], [...along(e, w, 0.55), 30]]) : tube([[...s, 58], [...along(s, e, 0.5), 46], [...e, 44]]).map(([x, y], i) => (i === 2 || i === 3 ? [x, y, 1] : [x, y]));
  P.fill(up, cloth(rim, { grad: [...s, ...e], shadeW: 24 }));
  P.line([along(s, e, 0.1), along(s, e, 0.55), along(s, e, 0.94)], [0, 9, 0], MAG.lit, { clip: up });
  const d = [e[0] - s[0], e[1] - s[1]], l = Math.hypot(...d) || 1;
  for (const [u, k] of [[0.72, 1], [0.86, -1], [0.55, -1]]) { const [x, y] = along(s, e, u), nx = (-d[1] / l) * k, ny = (d[0] / l) * k; P.line([[x + nx * 46, y + ny * 46], [x + nx * 6 + d[0] * 0.06, y + ny * 6 + d[1] * 0.06], [x - nx * 14 + d[0] * 0.1, y - ny * 14 + d[1] * 0.1]], [0, 6, 0], MAG.deep, { clip: up }); }
  hatch(P, up, ...[along(s, e, 0.3)[0] - 30, along(s, e, 0.3)[1]], 30, 40, 6, 12, 7, MAG.deep);
  const fore = tube([[...back, 44], [...along(e, w, 0.35), 36], [...w, 24]]).map(([x, y], i) => (i === 0 || i === 5 ? [x, y, 1] : [x, y]));
  if (o.heavy && side === "R") P.line([along(s, e, 0.86), [e[0] - 12, e[1] - 14], along(e, w, 0.2)], [0, 10, 0], MAG.deep, { clip: up });
  else P.fill(fore, cloth(rim, { grad: [...e, ...w], shadeW: 20 }));
  P.line([along(e, w, 0.02), along(e, w, 0.24), along(e, w, 0.42)], [0, 7, 0], MAG.lit, { clip: fore });
  // the turned cuff, chartreuse, a flat-ended funnel
  const cuff = tube([[...along(e, w, 0.42), 56], [...along(e, w, 0.68), 40], [...along(e, w, 0.82), 32]]).map(([x, y], i) => (i === 0 || i === 2 || i === 3 || i === 5 ? [x, y, 1] : [x, y]));
  P.fill(cuff, { col: LIME.base, col2: LIME.dark, grad: [...along(e, w, 0.4), ...along(e, w, 0.85)], hard: 0.6, jag: 8, ink: INK, inkW: 3.6, shade: LIME.deep, shadeW: 14, light: [-0.3, -0.95], rim, rimW: 4, tex: 0.25 });
  gold(P, tube([[...along(e, w, 0.66), 42], [...along(e, w, 0.72), 40]]), { shadeW: 5 });
  P.fill(tube([[...along(e, w, 0.82), 27], [...along(e, w, 1), 25]]), { col: NIGHT.base, ink: INK, inkW: 3, rim, rimW: 3 });
  hand(P, kind, w[0], w[1], ang, size * 1.12, { mirror: side === "L", rim, heavy: o.heavy && side === "R" });
}
// the flat epaulette: the crest's level top again, on each shoulder
export function shoulders(P, sway = 0) {
  for (const m of SIDES) {
    gold(P, m([[520, 388, 1], [384, 394, 1], [368, 440, 1], [392, 448, 1], [410, 424], [516, 420, 1]]), { shadeW: 16 });
    gold(P, m([[500, 372, 1], [406, 374, 1], [398, 398, 1], [504, 398, 1]]), { shadeW: 8 });
    P.line(m([[396, 414], [440, 408], [508, 405]]), [3, 4, 3], GOLD.deep);
    for (let i = 0; i < 6; i++) { const x = 382 + i * 14, w = x - 6 + sway * 16 * Math.sin(i * 0.7 + 1); P.line(m([[x, 436 - i * 3], [w, 480 - i * 5 + 6 * hash(i)]]), [7, 4], INK); P.line(m([[x, 436 - i * 3], [w, 478 - i * 5 + 6 * hash(i)]]), [4, 2], GOLD.base); }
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
  const right = [[668, 758, 1], [794, 742, 1], p(X(850), 850, 1, 0.5), p(X(960), 920, 2, 1), p(X(1130), 940, 3, 1.6, 1), p(X(1010), 1010, 4, 1), p(X(1070), 1120, 5, 1.3, 1), p(X(890), 1070, 6, 0.8), p(X(780), 1010, 7, 0.5, 1), [712, 900]];
  const left = [[612, 758, 1], [486, 742, 1], p(X(470), 850, 8, 0.4), p(X(420), 980, 9, 0.8), p(X(330), 1090, 10, 1.2, 1), p(X(450), 1066, 11, 0.6), p(X(500), 1150, 12, 0.8, 1), p(X(552), 1030, 13, 0.4), [590, 900]];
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
export const TORSO = [[566, 372], [520, 390, 1], [414, 398, 1], [398, 440], [420, 494], [462, 552], [456, 644], [474, 726], [500, 768, 1], [640, 794], [780, 768, 1], [806, 726], [824, 644], [818, 552], [860, 494], [882, 440], [866, 398, 1], [760, 390, 1], [714, 372]];
export function torso(P, o = {}) {
  const { rim = RIM, t = 0 } = o;
  // gust 0..1: the lapels lift and settle on their own, for a shot where nothing else may move
  const gust = o.gust ?? 0, lift = ([x, y, c]) => [x + gust * 11 * Math.sin(t * 9 + y * 0.03) * (y > 420 && y < 680 ? 1 : 0), y + gust * 5 * Math.cos(t * 7 + x * 0.04) * (y > 420 && y < 680 ? 1 : 0), c];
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
    const lap = m([[578, 384, 1], [526, 404], [492, 470, 1], [540, 476, 1], [522, 500, 1], [576, 590], [634, 712, 1], [606, 610], [590, 500]]).map(lift);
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
    const q = m([[640, 418], [530, 362], [392, 268, 1], [470, 262, 1], [442, 306], [404, 392, 1], [470, 446], [640, 470, 1]]);
    P.fill(q, cloth(rim, { grad: [450, 300, 540, 440], shadeW: 12, inkW: 4.4 }));
    const lining = m([[600, 414], [530, 368], [416, 280, 1], [456, 278], [424, 384, 1], [484, 430], [600, 444]]);
    P.fill(lining, { col: LIME.base, col2: LIME.dark, grad: [460, 310, 540, 424], hard: 0.7, ink: INK, inkW: 3, tex: 0.3 });
    P.line(m([[462, 318], [510, 372], [560, 414]]), [0, 5, 0], LIME.deep, { clip: lining });
    P.line(m([[408, 271], [460, 268]]), [5, 5], GOLD.base);
  }
}
// the belt, its square buckle and the weights that hang from it
export function belt(P, o = {}) {
  const { t = 0 } = o, q = [[474, 722, 1], [640, 752], [806, 722, 1], [806, 776, 1], [640, 808], [474, 776, 1]];
  P.fill(q, { col: NIGHT.base, col2: NIGHT.dark, grad: [640, 730, 640, 800], ink: INK, inkW: 4, tex: 0.3 });
  P.line([[474, 736], [640, 766], [806, 736]], [5, 5, 5], LIME.base, { clip: q });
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
  wind: { L: [[584, 780, 80], [356, 976, 58], [236, 1262, 34]], R: [[696, 780, 80], [928, 1010, 58], [1016, 1262, 34]] },
  flick: { L: [[584, 780, 72], [516, 1018, 50], [412, 1262, 30]], R: [[696, 780, 72], [832, 966, 54], [872, 1262, 30]] },
  cock: { L: [[584, 780, 72], [516, 1018, 50], [412, 1262, 30]], R: [[696, 780, 72], [832, 966, 54], [872, 1262, 30]] },
  follow: { L: [[584, 780, 72], [516, 1018, 50], [412, 1262, 30]], R: [[696, 780, 72], [832, 966, 54], [872, 1262, 30]] },
  release: { L: [[584, 780, 72], [484, 1006, 50], [384, 1262, 30]], R: [[696, 780, 72], [808, 994, 52], [806, 1262, 30]] },
  after: { L: [[584, 780, 72], [552, 1030, 48], [504, 1262, 30]], R: [[696, 780, 72], [760, 1016, 52], [800, 1262, 30]] },
};
// the barrel: the head's own width at the shoulders. Arms, hands and collar go through this
export const DROP = 181;
const along1 = (table, y) => { let i = 1; while (i < table.length - 1 && table[i][0] < y) i++; const [a, b] = [table[i - 1], table[i]]; return mix(a[1], b[1], Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])))); };
const WIDE = [[300, 1.02], [440, 1.08], [560, 1.28], [700, 1.48], [820, 1.46], [1000, 1.34], [1345, 1.24]];
export const barrel = (x, y) => [640 + (x - 640) * along1(WIDE, y), y <= 780 ? y + DROP : 780 + DROP + (y - 780) * 0.68];
// the trunk and coat: a seal's belly wider than its head, sitting low on stubs. Only the core swells; the coat's tails keep their spread
const GIRTH = [[440, 1.14], [580, 1.68], [720, 1.88], [860, 1.78], [1000, 1.5], [1345, 1.25]];
export function belly(x, y) {
  const dx = x - 640, X = 640 + dx * 1.2 + (along1(GIRTH, y) - 1.2) * Math.max(-160, Math.min(160, dx));
  return [X, y <= 440 ? y + DROP : y <= 780 ? 621 + (y - 440) * 1.34 : 1077 + (y - 780) * (268 / 565)];
}
// a stub of a leg and the hind flipper it stands on, already in sheet space. s: -1 left, 1 right
export function stub(pose, side) {
  const s = side === "L" ? -1 : 1, [hip, , [ax, ay]] = LEGS[pose][side], [hx, hy] = belly(hip[0], hip[1]), fx = 640 + (belly(ax, ay)[0] - 640) * 0.82, m = (x) => fx + s * x;
  return {
    s, m,
    leg: tube([[hx + s * 30, hy - 60, 100], [mix(hx, fx, 0.6), mix(hy, FOOT, 0.5), 78], [fx, FOOT - 52, 52]]),
    foot: [[m(-46), FOOT - 72], [m(42), FOOT - 76], [m(104), FOOT - 46], [m(166), FOOT + 2, 1], [m(114), FOOT - 10, 1], [m(100), FOOT + 14, 1], [m(56), FOOT - 6, 1], [m(32), FOOT + 14, 1], [m(-8), FOOT - 2, 1], [m(-46), FOOT + 6, 1], [m(-64), FOOT - 34]],
  };
}
export function legs(P, pose, o = {}) {
  const { rim = RIM } = o;
  for (const side of ["L", "R"]) {
    const { m, leg, foot } = stub(pose, side);
    P.fill(leg, { col: NIGHT.base, col2: NIGHT.dark, grad: [640, 1080, 640, 1300], hard: 0.6, jag: 10, ink: INK, inkW: 4.4, shade: NIGHT.deep, shadeW: 40, light: [-0.6, -0.6], rim, rimW: 7, tex: 0.25 });
    P.line([[m(-10), FOOT - 150], [m(4), FOOT - 110], [m(36), FOOT - 120]], [0, 8, 0], NIGHT.lit, { clip: leg });
    P.fill(foot, { col: SKIN.light, col2: SKIN.base, grad: [640, FOOT - 70, 640, FOOT], hard: 0.7, ink: INK, inkW: 4.4, shade: SKIN.dark, shadeW: 22, light: [-0.3, -0.95], rim, rimW: 6, tex: 0.25 });
    for (const [a, b] of [[[20, -50], [108, -10]], [[10, -40], [42, -4]], [[-8, -44], [-18, -6]]]) P.line([[m(a[0]), FOOT + a[1]], [m((a[0] + b[0]) / 2 + 8), FOOT + (a[1] + b[1]) / 2], [m(b[0]), FOOT + b[1]]], [0, 4.4, 0], INK, { clip: foot });
    for (const x of [160, 98, 30, -44]) P.fill([[m(x - 12), FOOT - 6, 1], [m(x + 8), FOOT + 12, 1], [m(x - 2), FOOT - 14, 1]], { col: INK, ink: INK, inkW: 2 });
    gold(P, tube([[m(-4), FOOT - 92, 58], [m(2), FOOT - 66, 54]]), { shadeW: 8 });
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
// the coat from behind: all magenta, one seam, a half belt, the lining only where the hem turns up
export function cape(P, o = {}) {
  const { t = 0, wind = 1, rim = RIM } = o, p = flap(t, wind);
  const q = [[566, 372, 1], [414, 398, 1], [420, 494], [480, 660], [506, 760], p(400, 960, 1), p(280, 1110, 2, 1.2, 1), p(460, 1070, 3), p(540, 1130, 4, 1, 1), [636, 960, 1], p(760, 1140, 5, 1, 1), p(850, 1070, 6), p(1040, 1120, 7, 1.3, 1), p(890, 930, 8), [774, 760], [800, 660], [868, 494], [866, 398, 1], [714, 372, 1]];
  P.fill(q, cloth(rim, { grad: [640, 440, 640, 1100], inkW: 5, shadeW: 46, rimDir: [-0.8, -0.5] }));
  P.line([[640, 420], [634, 760], [636, 960]], [3, 6, 4], INK, { clip: q });
  for (const c of [[[566, 420], [520, 640], [380, 1050]], [[730, 460], [760, 700], [900, 1040]], [[600, 800], [580, 940], [540, 1100]]]) { P.line(c, [0, 18, 0], MAG.deep, { clip: q }); P.line(c.map(([x, y]) => [x + 24, y]), [0, 7, 0], MAG.lit, { clip: q }); }
  P.line(q.slice(5, 14).map(([x, y]) => [x, y]), [30, 30], LIME.base, { clip: q });
  gold(P, [[508, 716, 1], [772, 716, 1], [770, 752, 1], [510, 752, 1]], { shadeW: 10 });
  for (const x of [540, 724]) gold(P, rect(x, 722, x + 18, 744), { shadeW: 5, inkW: 2.4 });
  hatch(P, q, 720, 800, 50, 70, 10, 18, 12, MAG.deep, 4);
  // turned away from the front: the coat's opening edge, the far side in shade
  if (!o.front) return;
  const C = { clip: q };
  P.fill([[720, 360], [900, 390], [900, 700], [1060, 1130], [820, 1130], [700, 760], [690, 500]], { ...C, col: MAG.dark, a1: 0.92 });
  // the front edge sits clear of the near arm
  P.with((x, y) => [x + 92, y], () => {
    const tail = 34 * wind * Math.sin(t * 9);
    const turned = [[560, 400, 1], [470, 420], [486, 600], [500, 760], [380, 960], [290 + tail, 1110, 1], [440 + tail, 1040], [520, 880], [560, 740], [548, 560], [590, 440]];
    P.fill(turned, { col: LIME.base, col2: LIME.dark, grad: [520, 400, 420, 1100], hard: 0.6, ink: INK, inkW: 5, shade: LIME.deep, shadeW: 18, light: [-0.4, -0.9] });
    P.line([[548, 430], [516, 600], [528, 760], [410, 980], [300 + tail, 1096]], [0, 9, 0], LIME.lit, { clip: turned });
    const lapel = [[590, 378, 1], [486, 400], [424, 500, 1], [494, 494, 1], [466, 540, 1], [552, 640, 1], [566, 520]];
    P.fill(lapel, { col: MAG.lit, col2: MAG.base, grad: [500, 390, 540, 620], hard: 0.6, ink: INK, inkW: 5 });
    P.line([[574, 396], [500, 414], [450, 490]], [0, 6, 0], LIME.base, { clip: lapel });
    for (const y of [640, 700]) gold(P, rect(566, y, 588, y + 22), { shadeW: 5, inkW: 2.4 });
  });
  P.line([[760, 420], [782, 560], [752, 712]], [3, 6, 3], INK, C);
  P.line([[850, 430], [810, 520], [770, 540]], [0, 9, 0], MAG.deep, C);
}
