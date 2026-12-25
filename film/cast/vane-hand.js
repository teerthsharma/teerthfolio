// Vane's right hand thrust at the lens, palm out: a shard of the pane clamped between two fingers, ring and little folded under the thumb.
import { COAT, RED, dial } from "./vane-coat.js";

const INK = "#070410";
const SKIN = { lit: "#adaebf", base: "#777790", dark: "#3d3a5a", deep: "#1b1630", nail: "#b9b8ca" };
// its own space: wrist at the origin, fingers up
const AT = { x: 345, y: 672, k: 2.25, a: 0.08 };
const put = (x, y) => { const c = Math.cos(AT.a), s = Math.sin(AT.a); return [AT.x + (x * c - y * s) * AT.k, AT.y + (x * s + y * c) * AT.k, AT.k]; };

const PALM = [[-40, 4], [-50, -28], [-56, -62], [-52, -86], [-36, -104], [-16, -110], [4, -112], [26, -108], [42, -96], [46, -74], [60, -56], [72, -32], [62, -6], [46, 6]];
// ring and little, curled into the palm: their tips point down under the thumb
const RING = [[-40, -74], [-41, -116, 1], [-32, -130], [-16, -131], [-6, -119, 1], [-4, -82], [-9, -68], [-22, -61], [-35, -65]];
const LITTLE = [[-60, -74], [-64, -99, 1], [-57, -113], [-45, -113], [-38, -102, 1], [-37, -78], [-42, -68], [-52, -65]];
const MIDDLE = [[-15, -80], [-17, -102], [-18, -138], [-23, -149, 1], [-19, -160], [-21, -187], [-24, -197, 1], [-20, -208], [-16, -221], [-8, -227], [1, -224], [5, -213], [5, -197, 1], [7, -188], [6, -162], [11, -151, 1], [8, -139], [13, -104], [14, -82]];
const INDEX = [[15, -78], [13, -100], [11, -136], [7, -147, 1], [10, -157], [8, -181], [5, -190, 1], [8, -199], [10, -209], [17, -215], [25, -212], [29, -202], [29, -188, 1], [33, -178], [33, -166], [39, -147], [43, -137, 1], [40, -124], [45, -94], [42, -72]];
const THUMB = [[58, 2], [73, -24], [72, -50, 1], [57, -66], [34, -77, 1], [14, -88], [-6, -93], [-20, -91], [-27, -81], [-22, -71], [-6, -69], [10, -64], [22, -52, 1], [29, -34], [28, -10]];
const GLASS = [[100, -62, 1], [33, -154, 1], [-28, -221, 1], [-82, -252, 1], [-52, -203, 1], [13, -133, 1]];

const move = (q, dx, dy) => q.map(([x, y, c]) => [x + dx, y + dy, c]);
const skin = (P, q, from, to, o = {}) => P.fill(q, { col: SKIN.base, col2: SKIN.lit, grad: [...from, ...to], hard: 0.3, ink: INK, inkW: 2.3, inkV: 0.7, inkFade: 0.2, tex: 0.18, ...o });
const crease = (P, x, y, w, q, lean = 0) => { for (const k of [0, 1]) P.line([[x - w, y + k * 4.5 - lean], [x, y + k * 4.5 + 2.4], [x + w, y + k * 4 + lean - 1]], [0, k ? 1 : 1.7, 0], INK, { clip: q, a1: k ? 0.7 : 0.95 }); };

// shard: px still to travel down its own length into the fingers
export function hand(P, rim, { shard: off = 0 } = {}) {
  const SHARD = move(GLASS, -0.69 * off, -0.72 * off);
  P.with(put, () => {
    // the forearm comes out of the frame toward us, widening
    const sleeve = [[-52, 16, 1], [58, 12, 1], [84, 62], [112, 200], [-150, 200], [-98, 74]];
    P.fill(sleeve, { col: COAT.base, col2: COAT.low, grad: [0, 20, -20, 80], ink: INK, inkW: 3, tex: 0.3, rim, rimW: 6, rimDir: [-0.9, -0.4] });
    P.fill([[-52, 20], [-10, 34], [-30, 90], [-24, 200], [-140, 200], [-96, 74]], { clip: sleeve, col: "#031016", a1: 0.75 });
    P.fill([[48, 30, 1], [76, 62], [100, 180], [70, 110], [40, 56]], { clip: sleeve, col: COAT.lit });
    for (const q of [[[46, 34], [6, 60], [-30, 100]], [[-58, 40], [-16, 56], [18, 100]], [[76, 70], [44, 98], [40, 160]]]) {
      P.fill([[...q[0], 1], [q[1][0], q[1][1] - 5], [...q[2], 1], [q[1][0] + 3, q[1][1] + 12]], { clip: sleeve, col: COAT.dark });
      P.line(q, [0, 3.4, 0], INK, { clip: sleeve });
    }

    P.fill(PALM, { col: SKIN.base, col2: SKIN.lit, grad: [-10, -40, 40, -70], hard: 0.4, ink: INK, inkW: 2.4, inkV: 0.7, tex: 0.18, rim, rimW: 3.4, rimDir: [-1, -0.2] });
    const on = { clip: PALM };
    P.fill([[-70, -110], [-30, -100], [-24, -70], [-30, -36], [-16, 12], [-70, 12]], { ...on, col: SKIN.dark });
    P.fill([[-70, -70], [-44, -56], [-42, -24], [-30, 12], [-70, 12]], { ...on, col: SKIN.deep, a1: 0.85 });
    // the life line round the ball of the thumb, the heart line, the wrist
    P.line([[40, -92], [14, -68], [2, -40], [4, -6]], [0, 2.4, 2, 0], INK, on);
    P.line([[-52, -62], [-24, -72], [2, -86], [20, -104]], [0, 2, 1.6, 0], INK, { ...on, a1: 0.8 });
    P.line([[-40, -40], [-8, -48], [12, -66]], [0, 1.4, 0], INK, { ...on, a1: 0.6 });
    P.line([[-38, -6], [0, -1], [42, -8]], [0, 1.6, 0], INK, { ...on, a1: 0.7 });
    P.fill(move(THUMB, -9, 9), { ...on, col: SKIN.deep, a1: 0.8 });

    for (const [q, x] of [[LITTLE, -51], [RING, -23]]) {
      skin(P, q, [x + 4, -66], [x + 10, -116], { inkW: 2.5, inkFade: 0 });
      const in_ = { clip: q };
      P.fill([[x - 20, -135], [x - 6, -122], [x - 6, -90], [x, -58], [x - 24, -58]], { ...in_, col: SKIN.dark });
      P.fill(move(THUMB, -6, 10), { ...in_, col: SKIN.deep, a1: 0.85 });
      // the fold of the joint, and the pad of the tip turned in
      P.line([[x - 14, -103], [x, -109], [x + 14, -103]], [0, 2.4, 0], INK, in_);
      P.line([[x - 10, -97], [x, -101], [x + 10, -97]], [0, 1.2, 0], INK, { ...in_, a1: 0.7 });
      P.line([[x - 9, -72], [x, -68], [x + 9, -74]], [0, 1.6, 0], INK, { ...in_, a1: 0.8 });
    }

    skin(P, MIDDLE, [-2, -80], [2, -190], { inkFade: 0.36 });
    const mid = { clip: MIDDLE };
    P.fill([[-30, -235], [-12, -221], [-9, -197], [-9, -160], [-7, -100], [-10, -66], [-30, -66]], { ...mid, col: SKIN.dark });
    P.fill(move(SHARD, -9, 12), { ...mid, col: SKIN.deep, a1: 0.9, wob: 0 });
    crease(P, -7, -150, 17, MIDDLE);
    crease(P, -10, -195, 15, MIDDLE);
    P.line([[-13, -218], [-7, -222], [0, -218]], [0, 1.3, 0], INK, { ...mid, a1: 0.7 });

    // the glass: two faces and a bright edge
    P.fill(SHARD, { col: "#daf6f2", col2: "#1c7880", grad: [-10, -214, -26, -176], hard: 0.85, ink: "#021418", inkW: 1.8, wob: 0, a1: 0.82 });
    const slid = (q) => q.map(([x, y, c]) => [x - 0.69 * off, y - 0.72 * off, c]);
    P.fill(slid([[-82, -252, 1], [-30, -206, 1], [32, -143, 1], [100, -62, 1], [13, -133, 1], [-52, -203, 1]]), { clip: SHARD, col: "#0b4a57", a1: 0.8, wob: 0 });
    P.line(slid([[-82, -252], [-27, -207], [34, -141], [100, -62]]), [0.4, 2.2, 2, 0.2], [1.4, 1.8, 1.75], { wob: 0 });
    P.line(slid([[-68, -241], [-23, -224], [30, -160]]), [0, 2, 0], [1.6, 2.1, 2], { wob: 0 });
    if (off) for (const [u, v] of [[-60, -220], [0, -180], [40, -100]]) P.line([[u - 0.69 * off, v - 0.72 * off], [u - 0.69 * (off + 190), v - 0.72 * (off + 190)]], [5, 0], "#cdfaf4", { wob: 0 });
    P.line(slid([[-48, -198], [-20, -172]]), [0, 3.2, 0], "#c8fffa", { clip: SHARD, a1: 0.6 });

    // in front of the glass: the index, its shadow laid on the pane
    P.fill(move(INDEX, -8, 6), { clip: SHARD, col: "#03151c", a1: 0.7, wob: 0 });
    skin(P, INDEX, [28, -76], [20, -190], { inkFade: 0.36 });
    const ix = { clip: INDEX };
    P.fill([[-4, -225], [13, -210], [16, -188], [17, -160], [22, -130], [22, -96], [30, -60], [-4, -60]], { ...ix, col: SKIN.dark });
    P.fill([[0, -150], [12, -146], [15, -120], [13, -92], [0, -86]], { ...ix, col: SKIN.deep, a1: 0.8 });
    crease(P, 23, -147, 17, INDEX, -2);
    crease(P, 19, -186, 15, INDEX, -1);
    P.line([[13, -207], [19, -210], [25, -205]], [0, 1.3, 0], INK, { ...ix, a1: 0.7 });
    P.line([[28, -206], [31, -184], [36, -166], [43, -138], [45, -104]], [0, 2.2, 2.6, 2, 0], "#f2f0ff", ix);

    // the thumb across the folded two
    skin(P, THUMB, [44, -10], [6, -90], { inkW: 2.6, inkFade: 0.28 });
    const th = { clip: THUMB };
    P.fill([[80, -10], [50, -36], [22, -62], [-6, -77], [-32, -79], [-32, -55], [30, -50], [34, 8], [80, 8]], { ...th, col: SKIN.dark });
    P.fill([[24, -52], [12, -62], [-10, -68], [-6, -56], [36, -30], [40, 8], [24, 8]], { ...th, col: SKIN.deep, a1: 0.8 });
    P.line([[70, -46], [56, -63], [34, -74], [6, -88]], [0, 2.4, 2, 0], "#f2f0ff", th);
    for (const k of [0, 1]) P.line([[31 - k * 5, -75 - k * 3], [30 - k * 5, -63 - k * 2], [22 - k * 5, -53 - k]], [0, k ? 1.2 : 2, 0], INK, { ...th, a1: k ? 0.7 : 1 });
    P.fill([[-24, -86], [-18, -91], [-8, -91], [-7, -87], [-13, -84], [-21, -83]], { col: SKIN.nail, col2: SKIN.base, grad: [-6, -91, -20, -83], hard: 0.5, ink: INK, inkW: 1.1, inkV: 0.2 });
    P.line([[-17, -89], [-10, -89]], [0, 1, 0], "#f4eefa");

    // the cuff: turned back, wide round the wrist, the lining showing
    const cuff = [[-50, -6, 1], [55, -12, 1], [66, 28, 1], [-62, 34, 1]];
    P.fill(move(cuff, 0, -7), { clip: PALM, col: SKIN.deep, a1: 0.75 });
    P.fill(cuff, { col: COAT.lit, col2: COAT.dark, grad: [44, -4, -34, 24], hard: 0.7, ink: INK, inkW: 2.6, tex: 0.3 });
    P.line([[-59, 26], [2, 22], [63, 20]], [1.4, 2, 1.4], COAT.edge);
    P.fill([[-51, -7, 1], [1, -15], [55, -13, 1], [54, -4, 1], [1, -5], [-50, 2, 1]], { col: RED.lit, col2: RED.dark, grad: [34, -8, -40, 0], hard: 0.6, ink: INK, inkW: 1.8 });
    dial(P, 40, 8, 10);

    // the light the point of the glass throws
    P.line(slid([[-93, -252], [-71, -252]]), [0, 1.8, 0], [2, 2.4, 2.3], { wob: 0 });
    P.line(slid([[-82, -265], [-82, -239]]), [0, 1.8, 0], [2, 2.4, 2.3], { wob: 0 });
    P.fill(slid([[-94, -252], [-82, -264], [-70, -252], [-82, -240]]), { col: [0.25, 0.75, 0.72], add: 1, soft: 14, a1: 0.45, wob: 0 });
  });
}

// ---- the same hand at a distance: standing and seated, drawn on the 1280 x 720 sheet ----------------------------------------------
// one finger along its joints: a tapered tube with a round tip, one side in shadow, a crease at each joint, a nail
function finger(P, sp, w0, w1, o = {}) {
  const n = sp.length - 1, side = o.side ?? 1;
  const dir = (i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const half = (i) => ((w0 + ((w1 - w0) * i) / n) / 2) * (i && i < n ? 1.06 : 1);
  const at = (i, k) => { const [tx, ty] = dir(i); return [sp[i][0] - ty * half(i) * k, sp[i][1] + tx * half(i) * k]; };
  const [tx, ty] = dir(n), h = half(n), tip = [sp[n][0] + tx * h * 1.2, sp[n][1] + ty * h * 1.2];
  const q = [[...at(0, 1), 1], ...sp.slice(1).map((_, i) => at(i + 1, 1)), tip, ...sp.map((_, i) => at(i, -1)).reverse()];
  P.fill(q, { col: SKIN.base, col2: SKIN.lit, grad: [...sp[0], ...sp[1]], hard: 0.4, ink: INK, inkW: o.ink ?? 1.7, inkV: 0.6, inkFade: o.fade ?? 0.3, wob: 0.2 });
  const on = { clip: q, wob: 0.1 };
  P.fill([...sp.map((_, i) => at(i, side * 0.12)), tip, ...sp.map((_, i) => at(i, side * 1.7)).reverse()], { ...on, col: SKIN.dark });
  for (let i = 1; i < n; i++) { const [ux, uy] = dir(i); P.line([at(i, -0.7), [sp[i][0] + ux * 1.6, sp[i][1] + uy * 1.6], at(i, 0.7)], [0, 1.1, 0], INK, { ...on, a1: 0.9 }); }
  if (o.nail !== false) {
    const e = (u, v) => [sp[n][0] + tx * u * h - ty * v * h * -side, sp[n][1] + ty * u * h + tx * v * h * -side];
    P.fill([e(-0.9, 0.1), e(0, -0.05), e(0.8, 0.25), e(0.5, 0.7), e(-0.7, 0.7)], { col: SKIN.nail, ink: INK, inkW: 0.8, inkV: 0.2, wob: 0 });
  }
}
const palm = (P, q, shade) => {
  P.fill(q, { col: SKIN.base, col2: SKIN.lit, grad: [q[0][0], q[0][1], q[2][0], q[2][1]], hard: 0.4, ink: INK, inkW: 1.8, inkV: 0.6, wob: 0.2 });
  if (shade) P.fill(shade, { clip: q, col: SKIN.dark, wob: 0.2 });
};
export function cuff(P, a, b, d) {
  const q = [[a[0], a[1], 1], [b[0], b[1], 1], [b[0] + d[0], b[1] + d[1], 1], [a[0] + d[0], a[1] + d[1], 1]];
  P.fill(q, { col: COAT.lit, col2: COAT.dark, grad: [b[0], b[1], a[0] + d[0], a[1] + d[1]], hard: 0.6, ink: INK, inkW: 2 });
  P.line([a, b], [4.6, 4.6], INK); P.line([a, b], [2.8, 2.8], RED.lit);
  P.line([[a[0] + d[0] * 0.72, a[1] + d[1] * 0.72], [b[0] + d[0] * 0.72, b[1] + d[1] * 0.72]], [1.4, 1.4], COAT.edge);
}

// his left hand slid into the front of the coat: the back of it, the knuckles, the thumb left outside
export function tucked(P) {
  P.fill([[716, 398], [692, 424], [656, 424], [644, 396], [664, 376]], { col: "#020d14", a1: 0.75, soft: 3 });
  palm(P, [[724, 379], [704, 364], [680, 360], [660, 366], [656, 404], [676, 412], [700, 415], [720, 414]], [[724, 402], [690, 398], [654, 394], [650, 416], [724, 420]]);
  for (const [y, w] of [[373, 13.5], [387, 14], [400, 13]]) finger(P, [[682, y - 1], [662, y + 1], [648, y + 5]], w, w - 2, { nail: false, ink: 1.5 });
  P.line([[684, 368], [678, 373], [684, 380], [679, 387], [685, 394], [680, 401]], [0, 1.5, 1.5, 0], INK, { a1: 0.9 });
  for (const y of [374, 388]) P.line([[718, y + 9], [686, y + 1]], [0, 1, 0], INK, { a1: 0.6 });
  finger(P, [[713, 376], [694, 356], [675, 348], [661, 351]], 16, 11, { side: 1, ink: 1.6 });
}

export function hanging(P) {
  finger(P, [[510, 544], [514, 565], [512, 581], [506, 591]], 12, 9);
  palm(P, [[488, 504], [517, 508], [522, 533], [515, 552], [495, 556], [481, 542], [480, 521]], [[488, 504], [500, 506], [493, 530], [498, 558], [476, 546], [477, 519]]);
  finger(P, [[486, 540], [480, 557], [476, 570], [474, 580]], 11, 8);
  finger(P, [[494, 546], [492, 569], [488, 585], [483, 594]], 12.5, 9);
  finger(P, [[503, 548], [504, 572], [501, 590], [495, 600]], 13, 9.5);
  finger(P, [[515, 519], [524, 537], [523, 553], [518, 563]], 14, 9.5, { side: -1 });
  for (const x of [493, 502, 511]) P.line([[x - 3, 545], [x, 541], [x + 3, 545]], [0, 1.2, 0], INK, { a1: 0.8 });
}

// seated: index and middle laid on the cheek together, the thumb under the jaw meeting them, ring and little folded
export function onCheek(P, face) {
  const up = [[[758, 252], [744, 223], [730, 206], [718, 197]], [[772, 250], [760, 219], [745, 201], [729, 190]]], thumb = [[764, 291], [733, 271], [716, 240], [713, 207]];
  for (const f of [...up, thumb]) P.line(f.map(([x, y]) => [x - 9, y + 7]), [21, 20, 16, 11], "#0a1330", { clip: face, a1: 0.7, wob: 0 });
  finger(P, [[789, 265], [787, 243], [774, 234], [761, 236]], 14, 10, { side: 1 });
  finger(P, [[783, 254], [772, 228], [757, 217], [744, 219]], 15, 11, { side: 1 });
  palm(P, [[764, 294], [746, 268], [748, 246], [772, 240], [791, 256], [799, 284], [790, 299]], [[791, 250], [776, 270], [780, 300], [806, 300], [806, 252]]);
  finger(P, up[1], 17, 11.5, { side: 1 });
  finger(P, up[0], 16.5, 11, { side: 1 });
  finger(P, thumb, 20, 10.5, { side: -1 });
  for (const [a, b] of [[[752, 248], [770, 280]], [[767, 246], [779, 278]]]) P.line([a, [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2], b], [0, 1.1, 0], INK, { a1: 0.6 });
}

export function draped(P) {
  for (const q of [[[509, 416], [501, 434], [498, 452]], [[484, 418], [470, 436], [466, 458]]]) P.line(q, [16, 14, 7], "#020d14", { a1: 0.7, wob: 0 });
  finger(P, [[523, 399], [518, 416], [515, 431], [514, 441]], 11.5, 9);
  palm(P, [[530, 385], [526, 410], [508, 422], [484, 423], [470, 409], [485, 392], [509, 381]], [[530, 394], [500, 416], [469, 410], [480, 430], [532, 424]]);
  finger(P, [[510, 411], [505, 428], [504, 443], [508, 452]], 13, 9.5);
  finger(P, [[497, 414], [490, 432], [488, 451], [489, 465]], 14, 10);
  finger(P, [[482, 410], [471, 424], [466, 442], [465, 457]], 13.5, 9.5);
  finger(P, [[523, 396], [537, 406], [543, 421], [541, 433]], 13.5, 9, { side: -1 });
  for (const [x, y] of [[482, 409], [497, 412], [510, 409]]) P.line([[x - 4, y - 1], [x, y - 4], [x + 4, y - 2]], [0, 1.3, 0], INK, { a1: 0.85 });
}
