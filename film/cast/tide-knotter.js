// The Tide Knotter, an original form of the seal for the tangle dock: a harbour knot-keeper whose teal hair is one breaking wave,
// a marigold storm coat lined in indigo with a shoulder cape, and two linked cords (aqua and pink) that pull and cannot part.
// Head coordinates: face as in seal-head.js, the crest up to about y = -110; on the figure the soles are at y = 1310, centre x = 640.
import { curve, mix } from "../painter.js";
import { CX, flip, hash, sealHead, turn } from "./seal-head.js";

const INK = "#1a1020";
export const ROPE = { a: "#2fe6f2", b: "#ff3f93" };
export const PAL = {
  coat: { base: "#eea420", lit: "#ffd25c", dark: "#b0520f", deep: "#64230f" },
  lining: { base: "#262d6b", lit: "#4957a6", dark: "#12153a" },
  hair: { base: "#137480", lit: "#25a9a8", dark: "#093f51", deep: "#06222f", hi: "#cdfbee" },
  leg: { base: "#232955", lit: "#3d4788", dark: "#11132e" },
  skin: { base: "#c39a8e", dark: "#845d5c", lit: "#dfbcae" },
  eyes: { eye: "#14c3ad", eyeDark: "#05323c", eyeHot: [0.55, 1.75, 1.45] },
};
// whoever holds the other end of the cord
export const PARTNER = {
  ...PAL,
  coat: { base: "#d8487c", lit: "#ff86a6", dark: "#8c2262", deep: "#4a1045" },
  hair: { base: "#d9c49c", lit: "#f4e4bd", dark: "#99775e", deep: "#54393a", hi: "#fffbe8" },
  eyes: { eye: "#d94fa8", eyeDark: "#3a0830", eyeHot: [1.9, 0.75, 1.5] },
  lock: [ROPE.b],
};

// line weights, rims and soft edges are in sheet px, so a small figure has to shrink them with it; side = -1 keeps the rim
// on the right edge of a figure mirrored to run the other way
const weigh = (P, k, side = 1) => (k === 1 && side === 1 ? P : {
  fill: (q, o = {}) => { const d = o.rimDir ?? [0.7, -0.7]; P.fill(q, { ...o, rimDir: [d[0] * side, d[1]], inkW: (o.inkW ?? 0) * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: (o.soft ?? 0) * k, jag: (o.jag ?? 0) * k, wob: (o.wob ?? 0.8) * k }); },
  line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * k }),
  with: (f, d) => P.with(f, d),
});
// feet at (x, y), h sheet px from sole to hair
export const place = (x, y, h) => { const k = h / 1400; return (px, py) => [x + (px - 640) * k, y + (py - 1310) * k, k]; };
export const inkFor = (h) => Math.max(0.3, Math.min(1, Math.sqrt(h / 1400)));

// ---- the cords ------------------------------------------------------------------------------------------------------------------
// a braided cord along control points: ink, body, slanted plaits, a hot thread on the lit side
export function braid(P, pts, w, col, o = {}) {
  const { glow = 1, ink = INK, z } = o, c = curve(pts, false, w * 0.55);
  if (glow > 0) P.line(pts, [w * 3.2, w * 3.6, w * 3.2], col, { z, add: 1, soft: w * 1.8, a1: 0.22 * glow, wob: 0 });
  P.line(pts, [w * 1.55, w * 1.55], ink, { z, wob: 0.2 });
  P.line(pts, [w, w], col, { z, wob: 0.2 });
  for (let i = 1; i < c.length; i++) {
    const [x, y] = c[i], dx = x - c[i - 1][0], dy = y - c[i - 1][1], L = Math.hypot(dx, dy);
    if (L < 0.5) continue;
    const ux = dx / L, uy = dy / L, h = w * 0.46, s = i % 2 ? 1 : -1;
    P.line([[x - uy * h * s - ux * w * 0.34, y + ux * h * s - uy * w * 0.34], [x + ux * w * 0.34, y + uy * w * 0.34]], [w * 0.2, w * 0.1], ink, { z, a1: 0.6, wob: 0 });
  }
  P.line(pts.map(([x, y, k]) => [x - w * 0.12, y - w * 0.2, k]), [0, w * 0.28, w * 0.22, 0], [1.5, 1.7, 1.8], { z, a1: 0.65 * Math.min(1, glow), wob: 0.2 });
}
const disc = (x, y, rx, ry = rx, n = 10) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// a round stopper knot: the bead at a grip, on a lapel, at a lock's end
export function knot(P, x, y, r, col) {
  P.fill(disc(x, y, r), { col, ink: INK, inkW: r * 0.24, shade: "#3a1d4a", shadeW: r * 0.7, shadeA: 0.6 });
  for (const d of [-0.45, 0.25]) P.line([[x - r * 0.85, y + d * r - r * 0.2], [x, y + d * r + r * 0.3], [x + r * 0.85, y + d * r - r * 0.35]], [0, r * 0.22, 0], INK, { wob: 0 });
  P.line([[x - r * 0.55, y - r * 0.45], [x, y - r * 0.68], [x + r * 0.45, y - r * 0.5]], [0, r * 0.26, 0], "#ffffff", { a1: 0.75, wob: 0 });
}
// a cord's loose end: braid, stopper knot, and a split tassel
export function tail(P, pts, w, col, o = {}) {
  braid(P, pts, w, col, { glow: 0.5, ...o });
  const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2], l = Math.hypot(x - px, y - py) || 1, ux = (x - px) / l, uy = (y - py) / l, z = o.z;
  for (const d of [-0.5, -0.15, 0.2, 0.55]) {
    const q = [[x, y], [x + (ux - uy * d * 0.5) * w * 1.8, y + (uy + ux * d * 0.5) * w * 1.8], [x + (ux - uy * d) * w * 3.4, y + (uy + ux * d) * w * 3.4]];
    P.line(q, [w * 0.7, w * 0.4, 0], INK, { z }); P.line(q, [w * 0.4, w * 0.22, 0], col, { z });
  }
  P.with((a, b) => [a, b], () => knot(P, x, y, w * 0.85, col));
}
const star = (P, x, y, r, col = [1.9, 1.9, 1.8]) => P.fill([[x - r, y, 1], [x - r * 0.12, y - r * 0.12], [x, y - r, 1], [x + r * 0.12, y - r * 0.12], [x + r, y, 1], [x + r * 0.12, y + r * 0.12], [x, y + r, 1], [x - r * 0.12, y + r * 0.12]], { col, add: 0.8, wob: 0, soft: 1.2 });
// The proof: two loops, linked, each drawn out to a point where it is gripped. A passes over B above and under it below.
// Returns the two grip points [left, right]. glow above 0.6 adds the strain: popped fibres, spray and stars at the crossings.
export function loops(P, { x = 640, y = 620, rx = 150, ry = 82, gap = 82, tilt = -0.1, w = 17, glow = 1, t = 0, cols = [ROPE.a, ROPE.b] } = {}) {
  const c = Math.cos(tilt), s = Math.sin(tilt), tremble = w * 0.07 * Math.sin(t * 31) * glow;
  const world = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const at = (side, a) => {
    const pull = Math.max(0, side * Math.cos(a)) ** 4;
    return world(side * gap + rx * Math.cos(a) + side * rx * 0.36 * pull, ry * Math.sin(a) * (1 - 0.72 * pull) + tremble * Math.sin(3 * a));
  };
  const arc = (side, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => at(side, mix(a0, a1, i / n)));
  if (glow > 0) for (const side of [1, -1]) P.line(arc(side, 0, 6.2832, 30), [w * 3.8, w * 3.8], "#2a0a34", { soft: w * 1.7, a1: 0.45, wob: 0 });
  braid(P, arc(1, 0, 6.2832, 44), w, cols[1], { glow });
  braid(P, arc(-1, 0, 6.2832, 44), w, cols[0], { glow });
  const cross = Math.acos(-Math.min(0.99, gap / rx));
  braid(P, arc(1, cross - 0.34, cross + 0.34, 10), w, cols[1], { glow: 0 });
  if (glow > 0.6) for (const v of [-1, 1]) {
    const q = world(0, v * ry * Math.sqrt(Math.max(0, 1 - (gap / rx) ** 2)));
    for (let i = 0; i < 9; i++) {
      // fibres giving way, and the sea flung off the cord
      const a = v * 1.5708 + (hash(i + v * 9) - 0.5) * 2.6, len = w * (1.4 + 2.4 * hash(i + 4)), e = [q[0] + Math.cos(a) * len, q[1] + Math.sin(a) * len];
      P.line([[q[0] + Math.cos(a) * w * 0.5, q[1] + Math.sin(a) * w * 0.5], [(q[0] + e[0]) / 2 + 3 * Math.sin(t * 19 + i), (q[1] + e[1]) / 2], e], [w * 0.16, w * 0.1, 0], i % 2 ? cols[0] : cols[1], { wob: 0 });
      const u = (t * 1.7 + hash(i * 3 + v)) % 1, d = w * (1.5 + 6 * u), r = w * 0.26 * (1 - u);
      P.fill(disc(q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d + 30 * u * u, r, r * 1.5, 7), { col: "#d9fbff", ink: cols[0], inkW: w * 0.08, wob: 0 });
    }
    star(P, q[0], q[1], w * (1.8 + 0.6 * Math.sin(t * 9 + v)));
  }
  return [at(-1, Math.PI), at(1, 0)];
}

// ---- hair: the crest is one breaking wave. It rises on the right, throws over to the left and curls down beside the face --------
const WAVE = [[776, 262, 1], [792, 204], [812, 150], [862, 112, 1], [842, 90], [894, 40, 1], [838, 22], [846, -40, 1], [786, -46], [720, -92], [620, -108], [528, -92], [452, -52], [400, 8], [378, 82], [388, 146], [424, 196, 1], [420, 140], [438, 94], [478, 62], [530, 52], [578, 68], [598, 96], [570, 112], [530, 108], [504, 140], [496, 190], [506, 252, 1], [520, 196], [530, 160], [548, 138], [568, 158, 1], [580, 128], [610, 124], [632, 156, 1], [640, 122], [668, 126], [696, 160, 1], [700, 122], [724, 128], [752, 168, 1], [752, 142], [768, 180]];
const BACK = [[640, 40], [570, 130], [522, 222], [440, 236], [286, 232, 1], [404, 278], [306, 340, 1], [436, 328], [398, 412, 1], [486, 366], [528, 384, 1], [548, 290], [750, 260], [792, 330, 1], [806, 262], [872, 282, 1], [834, 210], [880, 176, 1], [812, 140], [780, 60]];
// hair moves more the further it is from the skull
const blow = (q, t, wind) => q.map(([x, y, c]) => { const d = Math.max(0, Math.hypot(x - 640, y - 170) - 120) / 160, ph = x * 0.013 + y * 0.009; return [x - d * wind * (6 + 8 * Math.sin(t * 5.3 + ph * 2)), y + d * wind * 7 * Math.sin(t * 4.1 + ph * 3), c]; });
function hairBack(P, { t, wind, pal, rim }) {
  const H = pal.hair, q = blow(BACK, t, wind), on = { z: -30, clip: q };
  P.fill(q, { z: -30, col: H.dark, col2: H.deep, grad: [600, 120, 660, 300], hard: 0.8, jag: 16, ink: INK, inkW: 4, rim, rimW: 7, rimDir: [0.8, -0.6] });
  for (const l of [[[544, 216], [430, 250], [310, 240]], [[540, 250], [430, 290], [324, 332]], [[536, 276], [476, 340], [408, 398]], [[760, 180], [822, 210], [866, 274]], [[770, 150], [830, 156], [870, 180]]]) {
    P.line(blow(l, t, wind), [0, 13, 0], H.base, on);
    P.line(blow(l.map(([x, y]) => [x + 4, y - 9]), t, wind), [0, 3.4, 0], H.lit, on);
  }
}
const FOAM = "#e9fff6";
const LIP = [[722, -92], [620, -108], [528, -92], [452, -52], [402, 8], [380, 82], [389, 146], [424, 196]];
// the point d along the lip from its root, and the way out of the wave there
function lip(d) {
  let i = 1, L = 0;
  for (; ; i++) { L = Math.hypot(LIP[i][0] - LIP[i - 1][0], LIP[i][1] - LIP[i - 1][1]); if (d <= L || i === LIP.length - 1) break; d -= L; }
  const [x0, y0] = LIP[i - 1], [x1, y1] = LIP[i], u = Math.min(1, d / L), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  return { at: (out) => [x0 + (x1 - x0) * u - uy * out, y0 + (y1 - y0) * u + ux * out], a: Math.atan2(ux, -uy) };
}
// foam on the lip: hooked tongues thrown ahead, then a band of unequal round lobes that hides their roots
function foam(P, t, w, H) {
  for (const [d, len, k] of [[44, 36, 1], [128, 56, 1.2], [176, 30, 0.7], [252, 62, 1.25], [330, 38, 0.85], [386, 52, 1.1], [472, 30, 0.8]]) {
    const { at, a } = lip(d), [x, y] = at(8), wob = 0.14 * Math.sin(t * 6 + d), p = (r, bend) => [x + Math.cos(a - bend) * r, y + Math.sin(a - bend) * r];
    const q = blow([p(0, 0), p(len * 0.62, -0.18), p(len, 0.16 + wob), p(len * 1.04, 0.5 + wob), p(len * 0.8, 0.62 + wob)], t, w);
    P.line(q, [30 * k, 20 * k, 14 * k, 8 * k, 0], INK, { z: 21 });
    P.line(q, [23 * k, 14 * k, 9 * k, 4 * k, 0], FOAM, { z: 21 });
    const [bx, by] = blow([p(len * 1.45, 0.4 + wob)], t, w)[0];
    P.fill(disc(bx, by, 5 * k), { z: 21, col: FOAM, ink: INK, inkW: 1.8 });
  }
  const outer = [], inner = [];
  let d = 4;
  for (const [step, bulge, deep] of [[46, 16, 20], [30, 10, 30], [62, 22, 24], [34, 12, 40], [56, 20, 28], [28, 9, 44], [66, 24, 26], [32, 11, 38], [54, 18, 24], [36, 12, 16], [44, 12, 8]]) {
    outer.push([...lip(d).at(2), 1], lip(d + step * 0.28).at(bulge), lip(d + step * 0.68).at(bulge * 0.85));
    inner.unshift(lip(d + step * 0.5).at(-deep), [...lip(d + step).at(-deep * 0.35), 1]);
    d += step;
  }
  const q = blow([...outer, [...LIP[7], 1], ...inner, [...lip(4).at(-10), 1]], t, w);
  P.fill(q, { z: 21, col: FOAM, col2: "#a6e4da", grad: [430, -40, 480, 8], hard: 0.8, jag: 14, ink: INK, inkW: 2.8, shade: "#7fcac6", shadeW: 9 });
  for (const [l, lw] of [[[[670, -90], [590, -88], [516, -66], [462, -24], [428, 30], [412, 84]], 3.4], [[[590, -74], [534, -56], [490, -24]], 2.4], [[[408, 110], [416, 150]], 2.4]]) P.line(blow(l, t, w), [0, lw, lw * 0.7, 0], "#3f9f9c", { z: 21 });
  for (let i = 0; i < 9; i++) {
    const [bx, by] = blow([lip(20 + i * 56 + 20 * hash(i)).at(30 + 30 * hash(i + 5) + 4 * Math.sin(t * 7 + i))], t, w)[0];
    P.fill(disc(bx, by, 2 + 4 * hash(i + 2)), { z: 21, col: i % 3 ? FOAM : H.lit, ink: INK, inkW: 1.5 });
  }
}
function hairFront(P, { t, wind, pal, rim }) {
  const H = pal.hair, w = wind * 0.7, k = blow(WAVE, t, w), on = { z: 20, clip: k };
  const band = (q, col, a1 = 1) => P.fill(blow(q, t, w), { ...on, col, a1, tex: 0.22 });
  P.fill(k, { z: 18, col: H.base, col2: H.dark, grad: [640, 30, 700, 150], hard: 0.9, jag: 22, ink: INK, inkW: 4.4, inkV: 0.55, tex: 0.25, rim, rimW: 7, rimDir: [0.6, -0.8] });
  // the barrel: the water darkens toward the eye of the curl
  band([[398, 196], [406, 110], [446, 52], [520, 22], [600, 34], [646, 80], [636, 124], [590, 120], [600, 90], [560, 62], [500, 62], [450, 94], [428, 150]], H.deep, 0.95);
  // long bands of light following the throw
  band([[830, 130, 1], [826, 40], [760, -44], [660, -78], [540, -66], [462, -20], [420, 46], [450, 24], [520, -26], [628, -46], [712, -28], [770, 18], [796, 74]], H.lit);
  band([[776, 140, 1], [750, 52], [682, 4], [588, -6], [510, 14], [460, 54], [516, 36], [590, 24], [660, 36], [712, 70], [740, 112]], H.lit, 0.8);
  band([[868, 40, 1], [834, -34], [790, -40], [826, 6]], H.lit);
  for (const [l, lw, c] of [
    [[[836, 176], [858, 70], [800, -34], [690, -82], [570, -86], [478, -48], [424, 14], [400, 90]], 6, INK],
    [[[800, 176], [812, 80], [750, 4], [648, -34], [540, -26], [468, 14], [424, 76], [408, 140]], 4.6, INK],
    [[[772, 150], [756, 82], [694, 32], [608, 14], [526, 24], [474, 56], [436, 108]], 4, INK],
    [[[718, 112], [668, 64], [590, 46], [516, 56], [470, 88], [446, 134]], 3.4, INK],
    [[[812, 160], [834, 70], [780, -18], [672, -64]], 8, H.deep],
    [[[748, 136], [722, 76], [656, 38]], 9, H.deep],
    [[[786, 60], [720, -6], [628, -46], [534, -42], [468, -6]], 5, H.hi],
    [[[716, 52], [650, 14], [566, 12], [508, 30]], 3.4, H.hi],
    [[[640, 130], [616, 80], [556, 60]], 3.2, INK], [[[700, 128], [690, 80], [650, 48]], 3, INK], [[[764, 186], [784, 130], [770, 88]], 3, INK],
    [[[578, 130], [570, 106]], 2.6, INK], [[[510, 232], [500, 168], [530, 120]], 2.8, INK],
  ]) P.line(blow(l, t, w), [0, lw, lw * 0.8, 0], c, on);
  foam(P, t, w, H);
  // spray torn off the lip
  for (let i = 0; i < 16; i++) {
    const u = (t * (0.5 + 0.7 * hash(i)) + hash(i + 7)) % 1, x = 420 - 70 * hash(i + 3) - 150 * u * wind, y = -90 + 250 * hash(i + 9) - 30 * u + 60 * u * u, r = (3 + 7 * hash(i + 11)) * (1 - u);
    if (r > 1) P.fill(disc(x, y, r * 1.3, r, 8), { z: 20, col: i % 3 ? FOAM : H.lit, ink: H.dark, inkW: 1.4 });
  }
}
// the keeper's lock: a length of each cord plaited into the right side of the mane
function lock(P, { t, wind, pal }) {
  const s = Math.sin(t * 4.4) * 8 * wind, end = [798 - 18 * wind + s, 356];
  braid(P, [[790, 160], [814, 226], [812 - 6 * wind + s * 0.5, 296], end], 9, pal.lock?.[0] ?? ROPE.a, { glow: 0.3, z: 24 });
  knot(P, 814, 236, 11, "#f4e6bf");
  for (const [dx, col] of [[-12, ROPE.a], [14, ROPE.b]]) tail(P, [end, [end[0] - 4 + dx - 12 * wind, 392], [end[0] - 14 + dx * 2 - 38 * wind + s * 0.6, 416]], 6, col, { z: 24 });
}

// ---- the face -------------------------------------------------------------------------------------------------------------------
const FACE = {
  calm: { open: 0.84, brow: -3, glow: 0.8, inner: [166, 156, 160] },
  power: { open: 1, brow: 1, glow: 1.6, inner: [188, 170, 152] },
  shout: { open: 0.9, brow: 4, glow: 1.4, inner: [194, 170, 146] },
};
function brows(P, pal, [yi, ym, yo]) {
  for (const m of [(p) => p, flip]) {
    const q = m([[624, yi + 4, 1], [604, ym + 1], [574, yo + 2], [542, yo + 6, 1], [566, yo - 8], [598, ym - 12], [626, yi - 8, 1]]);
    P.fill(q, { z: 16, col: pal.hair.dark, ink: INK, inkW: 2.2, tex: 0.3 });
    P.line(m([[554, yo - 2], [590, ym - 6], [618, yi - 4]]), [0, 3, 0], pal.hair.lit, { z: 16, clip: q });
  }
}
function shoutMouth(P, t) {
  const j = 2 * Math.sin(t * 37), q = [[590, 293, 1], [612, 299], [640, 292], [668, 299], [690, 293, 1], [688, 320], [668, 350 + j], [640, 360 + j], [612, 350 + j], [592, 320]];
  P.fill(q, { z: 24, col: "#3d0c1c", col2: "#1a040c", grad: [640, 310, 640, 350], ink: INK, inkW: 4 });
  P.fill([[608, 346], [624, 328], [640, 334], [656, 328], [672, 346], [640, 372]], { z: 24, clip: q, col: "#d9566a", ink: "#7a1f36", inkW: 2 });
  P.line([[640, 336], [640, 356]], [2.6, 0], "#8c2440", { z: 24, clip: q });
  P.fill([[588, 290], [692, 290], [690, 300], [672, 306], [664, 320, 1], [656, 306], [640, 304], [624, 306], [616, 320, 1], [608, 306], [590, 300]], { z: 25, clip: q, col: "#efe7e0", ink: INK, inkW: 1.8 });
  for (const x of [624, 640, 656]) P.line([[x, 292], [x, 306]], [1.2, 1.2], INK, { z: 25, clip: q, a1: 0.6 });
  for (const m of [(p) => p, flip]) P.fill(m([[606, 352, 1], [616, 336, 1], [622, 358, 1]]), { z: 25, clip: q, col: "#efe7e0", ink: INK, inkW: 1.6 });
}

const CREST = { back: hairBack, front: hairFront, extra: lock };

// o: t, wind, expr ("calm" | "power" | "shout"), yaw, pitch, roll, dx, dy, look [x, y], shut 0..1, glow, rim, pal, k (ink weight),
// hair { back, front, extra } (the crest if left out), side -1 when the caller has mirrored the sheet
export function head(Q, o = {}) {
  const P = weigh(Q, o.k ?? 1, o.side), { t = 0, wind = 1, expr = "calm", pal = PAL, rim = "#ff9a5c", shut = 0, hair = CREST } = o;
  const f = FACE[expr], glow = o.glow ?? f.glow, open = Math.max(0.02, f.open * (1 - shut));
  P.with(turn(o), () => {
    const h = { t, wind, pal, rim };
    hair.back(P, h);
    sealHead(P, { t, open, four: false, grin: 0, glow, brow: f.brow, look: o.look, rim, pal: pal.eyes });
    // two tiny linked rings caught in each eye
    if (open > 0.5) for (const x of [580, 700]) for (const [dx, col] of [[-2.6, [1.2, 2.2, 2.3]], [2.6, [2.3, 1.1, 1.7]]]) {
      const [lx, ly] = o.look ?? [0, 0];
      P.line(Array.from({ length: 13 }, (_, i) => [x + lx + dx + 4.2 * Math.cos(i * 0.5236), 195 + ly + 3.6 * Math.sin(i * 0.5236)]), [1.5, 1.5], col, { z: 16, a1: Math.min(1, glow * 0.7), wob: 0 });
    }
    if (expr === "shout") shoutMouth(P, t);
    else if (expr === "power") P.line([[606, 306], [622, 300], [640, 301], [658, 300], [674, 306]], [0, 3.4, 2.6, 3.4, 0], INK, { z: 24 });
    hair.front(P, h);
    brows(P, pal, f.inner);
    hair.extra?.(P, h);
  });
}

// ---- hands and arms --------------------------------------------------------------------------------------------------------------
// a fist seen from the knuckles, the forearm arriving from angle a; s = -1 mirrors it
export function fist(P, x, y, a = 0, s = 1, k = 1, pal = PAL) {
  const c = Math.cos(a), sn = Math.sin(a), S = pal.skin;
  const m = (q) => q.map(([u, v, w]) => [x + k * (u * c - v * s * sn), y + k * (u * sn + v * s * c), w]);
  const palm = m([[-52, -30], [-20, -46], [14, -50], [36, -40], [46, -14], [48, 16], [36, 40], [8, 48], [-28, 40], [-52, 24]]);
  const on = { col: S.base, ink: INK, inkW: 2.8, shade: S.dark, shadeW: 16 };
  P.fill(palm, on);
  for (let i = 0; i < 4; i++) {
    const v = -40 + i * 23, r = i === 3 ? 10 : 12;
    const q = m([[2, v - r + 3], [30, v - r], [50, v - r * 0.6], [55, v + 2], [46, v + r], [20, v + r + 1], [0, v + r - 2]]);
    P.fill(q, on);
    P.fill(m([[30, v - r], [52, v - r], [54, v - 2], [36, v]]), { clip: q, col: S.lit });
    P.line(m([[27, v - r + 3], [31, v + 1], [27, v + r - 2]]), [0, 2, 0], INK, { a1: 0.8 });
  }
  const thumb = m([[-40, 14], [-20, 4], [6, 8], [26, 18], [28, 30], [14, 34], [-4, 28], [-22, 40], [-40, 36]]);
  P.fill(thumb, on);
  P.line(m([[12, 14], [22, 20], [22, 28]]), [0, 1.8, 0], INK, { clip: thumb });
}
// an open hand reaching along angle a, fingers spread; s = -1 mirrors it
export function openHand(P, x, y, a = 0, s = 1, k = 1, pal = PAL) {
  const c = Math.cos(a), sn = Math.sin(a), S = pal.skin;
  const m = (q) => q.map(([u, v, w]) => [x + k * (u * c - v * s * sn), y + k * (u * sn + v * s * c), w]);
  const on = { col: S.base, ink: INK, inkW: 2.8, shade: S.dark, shadeW: 12 };
  const finger = (bx, by, ang, len, r) => {
    const d = [Math.cos(ang), Math.sin(ang)], p = (u, v) => [bx + d[0] * u - d[1] * v, by + d[1] * u + d[0] * v];
    const q = m([p(-8, -r), p(len * 0.55, -r * 0.92), p(len - 6, -r * 0.8), p(len + 3, 0), p(len - 6, r * 0.8), p(len * 0.55, r), p(-8, r)]);
    P.fill(q, on);
    P.line(m([p(len * 0.5, -r * 0.7), p(len * 0.54, 0), p(len * 0.5, r * 0.7)]), [0, 1.6, 0], INK, { a1: 0.8 });
    P.line(m([p(len * 0.5, -r * 0.4), p(len * 0.85, -r * 0.35)]), [0, 3, 0], S.lit, { clip: q });
  };
  finger(-14, 28, 1.05, 52, 13);
  for (const [u, v, g, l] of [[18, -30, -0.36, 58], [28, -10, -0.08, 68], [28, 11, 0.18, 64], [18, 29, 0.48, 50]]) finger(u, v, g, l, 11.5);
  const palm = m([[-46, -26], [-14, -42], [26, -40], [40, -12], [40, 18], [24, 40], [-10, 36], [-46, 22]]);
  P.fill(palm, on);
  P.line(m([[24, -18], [-4, -4], [-8, 26]]), [0, 2.2, 0], INK, { clip: palm, a1: 0.8 });
}
function sleeve(P, [sx, sy], [ex, ey], [wx, wy], pal, rim) {
  const C = pal.coat, unit = (ax, ay) => { const l = Math.hypot(ax, ay) || 1; return [ax / l, ay / l]; };
  const a = unit(ex - sx, ey - sy), b = unit(wx - ex, wy - ey), n = (d) => [-d[1], d[0]], m = unit(a[0] + b[0], a[1] + b[1]);
  const na = n(a), nb = n(b), nm = n(m), turnS = Math.sign(a[0] * b[1] - a[1] * b[0]) || 1;
  const o = (p, d, w) => [p[0] + d[0] * w, p[1] + d[1] * w];
  const side = (s) => [o([sx, sy], na, s * 66), o([(sx + ex) / 2, (sy + ey) / 2], na, s * 50), s === -turnS ? [...o([ex, ey], nm, s * 68), 1] : o([ex, ey], nm, s * 34), o([(ex + wx) / 2, (ey + wy) / 2], nb, s * 52), [...o([wx, wy], nb, s * 46), 1]];
  const q = [...side(1), ...side(-1).reverse()];
  P.fill(q, { col: C.base, ink: INK, inkW: 3.6, inkV: 0.5, shade: C.dark, shadeW: 46, rim, rimW: 7, rimDir: [Math.sign(ex - CX) * 0.8, -0.6], tex: 0.25 });
  const on = { clip: q }, s = -turnS;
  P.fill([o([sx, sy], na, s * 66), o([ex, ey], nm, s * 66), o([(sx + ex) / 2, (sy + ey) / 2], na, s * 6)], { ...on, col: C.lit, a1: 0.8 });
  for (const [u, w] of [[-34, 7], [4, 9], [38, 6]]) P.line([o([ex, ey], nm, turnS * 40), o([ex + m[0] * u, ey + m[1] * u], nm, -turnS * 6), o([ex + m[0] * u * 2, ey + m[1] * u * 2], nm, -turnS * 30)], [w * 1.6, w * 0.6, 0], C.deep, on);
  // turned-back cuff, its button, the wrist wrap
  const p = (u, v) => [wx + b[0] * u + nb[0] * v, wy + b[1] * u + nb[1] * v];
  P.fill([p(-4, 36), p(30, 32), p(30, -32), p(-4, -36)], { col: pal.skin.dark, ink: INK, inkW: 2.6 });
  P.fill([[...p(-66, 56), 1], p(-30, 56), [...p(4, 54), 1], p(10, 0), [...p(4, -54), 1], p(-30, -56), [...p(-66, -56), 1], p(-60, 0)], { col: pal.lining.base, ink: INK, inkW: 3.4, shade: pal.lining.dark, shadeW: 22, rim, rimW: 5, rimDir: [Math.sign(ex - CX) * 0.8, -0.6] });
  P.line([p(-52, -52), p(-48, 0), p(-52, 52)], [3, 3.4, 3], "#f1e3bd");
  const btn = p(-22, -30);
  P.fill(Array.from({ length: 8 }, (_, i) => [btn[0] + 10 * Math.cos(i * 0.785), btn[1] + 10 * Math.sin(i * 0.785)]), { col: "#f1e3bd", ink: INK, inkW: 2.2, shade: "#a98f5c", shadeW: 6 });
}
// shoulder, elbow, wrist for each arm (left of picture first)
const SHOULDERS = [[500, 478], [780, 470]];
const ARMS = {
  pull: [[[318, 610], [402, 596]], [[985, 528], [886, 538]]],
  reach: [[[392, 668], [360, 822]], [[958, 498], [1112, 420]]],
  rest: [[[436, 668], [430, 846]], [[850, 662], [858, 840]]],
  run: [[[356, 556], [262, 672]], [[952, 548], [1096, 486]]],
};

// ---- the coat, the legs ---------------------------------------------------------------------------------------------------------
// a boot standing at its ankle, toe toward s, tipped by ang
function boot(P, fx, fy, s, rim, ang = 0) {
  const c = Math.cos(ang), sn = Math.sin(ang), m = (q) => q.map(([u, v, w]) => [fx + u * c - v * sn, fy + u * sn + v * c, w]);
  const q = m([[-58, -70, 1], [54, -78, 1], [46, 30], [s * 30 + 40, 78], [s * 66 + 20, 104, 1], [s * 40 - 60, 112, 1], [-52, 60], [-44, 10]]);
  P.fill(q, { col: "#38202c", ink: INK, inkW: 4, shade: "#1c0e18", shadeW: 34, rim, rimW: 6, rimDir: [s, -0.3] });
  P.fill(m([[-72, -88, 1], [66, -96, 1], [60, -40, 1], [-2, -24], [-62, -34, 1]]), { col: "#7d4436", ink: INK, inkW: 3.4, shade: "#4a2224", shadeW: 26 });
  P.line(m([[-34, 6], [s * 14, 44], [s * 34, 84]]), [0, 7, 0], "#8a566a", { clip: q });
  P.line(m([[s * 44 - 60, 98], [s * 62 + 26, 90]]), [8, 8], INK, { clip: q });
  braid(P, m([[-58, -58], [-4, -48], [58, -66]]), 8, "#f4e6bf", { glow: 0 });
}
function legs(P, { pal, rim }) {
  const L = pal.leg;
  for (const [s, hip, knee, foot] of [[-1, [590, 760], [522, 990], [478, 1200]], [1, [690, 760], [776, 978], [818, 1188]]]) {
    const q = [[hip[0] - 76, hip[1]], [knee[0] - 66 + s * 8, knee[1]], [foot[0] - 62, foot[1] - 20, 1], [foot[0] - 18, foot[1] - 4], [foot[0] + 52, foot[1] - 30, 1], [knee[0] + 56, knee[1] + 10], [hip[0] + 70, hip[1] + 30]];
    P.fill(q, { col: L.base, ink: INK, inkW: 3.6, shade: L.dark, shadeW: 54, rim, rimW: 6, rimDir: [s, -0.3], tex: 0.3 });
    for (const d of [-26, 18]) P.line([[knee[0] - 50, knee[1] + d], [knee[0], knee[1] + d + 30], [knee[0] + 40, knee[1] + d + 6]], [0, 6, 0], L.dark, { clip: q });
    P.line([[hip[0] - 20, hip[1] + 40], [knee[0] - 30, knee[1] - 40], [foot[0] - 34, foot[1] - 40]], [0, 6, 0], L.lit, { clip: q });
    boot(P, foot[0], foot[1], s, rim);
  }
}
// a running leg toward picture-right: it swings from the hip, the shin folding up behind on the way forward
function stride(P, { pal, rim }, ph, far) {
  const L = pal.leg, th = 0.82 * Math.sin(ph), bend = 0.28 + 1.25 * Math.max(0, Math.cos(ph)) ** 1.5;
  const hip = [640, 770], knee = [hip[0] + 252 * Math.sin(th), hip[1] + 252 * Math.cos(th)], foot = [knee[0] + 250 * Math.sin(th - bend), knee[1] + 250 * Math.cos(th - bend)];
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; };
  const n1 = nrm(hip, knee), n2 = nrm(knee, foot), nm = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], o = (p, n, w) => [p[0] + n[0] * w, p[1] + n[1] * w];
  const q = [o(hip, n1, 74), o(knee, nm, 62), [...o(foot, n2, 48), 1], [...o(foot, n2, -48), 1], o(knee, nm, -56), o(hip, n1, -74)];
  P.fill(q, { col: far ? L.dark : L.base, ink: INK, inkW: 3.8, shade: L.dark, shadeW: 46, rim, rimW: 7, rimDir: [1, -0.3], tex: 0.3 });
  P.line([o(knee, nm, 46), o(knee, nm, -4), o(knee, nm, -36)], [0, 6, 0], far ? INK : L.lit, { clip: q });
  boot(P, foot[0], foot[1], 1, rim, Math.max(-1.2, Math.min(0.5, bend * 0.75 - th * 0.9)));
}
function skirt(P, { t, wind, pal, rim }) {
  const C = pal.coat, w = (i, a = 14) => wind * a * Math.sin(t * 4.6 + i * 1.9);
  const train = [[556, 700], [470, 800], [362 - 50 * wind + w(0), 888 + w(1)], [204 - 90 * wind + w(2, 24), 936 + w(3, 26), 1], [300 - 30 * wind + w(4), 978], [236 - 80 * wind + w(5, 20), 1076 + w(6, 18), 1], [430 + w(7), 1020], [560, 1046, 1], [590, 870], [616, 742]];
  const front = [[664, 742], [700, 880], [724, 1030, 1], [812 + w(8), 1002], [916 - 40 * wind + w(9), 1062 + w(10), 1], [866, 940], [800, 800], [728, 700]];
  for (const [q, s, i] of [[train, -1, 0], [front, 1, 1]]) {
    P.fill(q, { col: C.base, ink: INK, inkW: 4.4, inkV: 0.5, shade: C.dark, shadeW: 50, rim, rimW: 8, rimDir: [s, -0.2], tex: 0.3 });
    const on = { clip: q };
    if (!i) {
      // the indigo lining thrown open by the wind, sewn with a rope pattern
      const inside = [[600, 800], [478, 872], [330 - 60 * wind + w(2, 20), 944 + w(3, 20)], [372, 974], [276 - 70 * wind + w(5, 18), 1062 + w(6, 16)], [436, 996], [570, 1030], [620, 830]];
      P.fill(inside, { ...on, col: pal.lining.base, col2: pal.lining.dark, grad: [380, 900, 520, 1040], hard: 0.85, jag: 14, ink: INK, inkW: 2.6 });
      for (const d of [0, 56]) braid(P, [[560 - d, 868 + d], [480 - d, 930 + d * 0.6], [380 - d * 1.4, 962 + d]], 7, "#7f90d8", { glow: 0 });
    }
    const x = i ? 1 : -1, o = 640 + x * 60;
    for (const [dx, dy] of [[30, 250], [110, 260], [190, 180]]) P.line([[o - x * 10, 760], [o + x * dx * 0.5, 860], [o + x * dx, 760 + dy]], [9, 5, 0], C.deep, on);
    P.line([[o + x * 66, 744], [o + x * 128, 840], [o + x * 188 + w(11), 912]], [0, 11, 0], C.lit, on);
    P.line([[o + x * 30, 790], [o + x * 62, 900], [o + x * 80, 990]], [0, 5, 0], "#fff0b0", { ...on, a1: 0.7 });
  }
}
const TORSO = [[566, 372], [500, 414], [436, 452], [446, 540], [506, 600], [524, 712, 1], [640, 730], [756, 712, 1], [774, 596], [834, 532], [842, 444], [778, 408], [714, 372], [640, 366]];
function torso(P, { pal, rim }) {
  const C = pal.coat, on = { clip: TORSO };
  P.fill(TORSO, { col: C.base, ink: INK, inkW: 4.4, inkV: 0.5, shade: C.dark, shadeW: 60, rim, rimW: 8, rimDir: [0.85, -0.5], tex: 0.3 });
  P.fill([[436, 452], [500, 414], [590, 400], [540, 444], [500, 500], [470, 540], [444, 520]], { ...on, col: C.lit });
  P.fill([[566, 600], [520, 640], [524, 720], [610, 730], [588, 660], [620, 610]], { ...on, col: C.dark });
  P.fill([[842, 444], [770, 490], [706, 600], [740, 720], [830, 720]], { ...on, col: C.dark, a1: 0.9 });
  // the storm flap, closed to one side with horn toggles on cord loops
  P.fill([[560, 396], [648, 420], [700, 400], [712, 520], [700, 640], [712, 724, 1], [612, 728, 1], [590, 620], [560, 520]], { ...on, col: C.base, ink: INK, inkW: 3.4, shade: C.dark, shadeW: 22 });
  P.line([[574, 412], [606, 520], [626, 640], [628, 724]], [3, 3, 3], C.deep, on);
  P.line([[682, 430], [690, 540], [676, 640]], [0, 8, 0], "#fff0b0", { ...on, a1: 0.8 });
  for (const q of [[[492, 486], [552, 548], [552, 650]], [[470, 540], [520, 590], [578, 606]], [[800, 500], [736, 560], [724, 660]], [[812, 560], [760, 596], [712, 690]]]) P.line(q, [0, 8, 0], C.deep, on);
  for (const y of [500, 570, 640]) {
    braid(P, [[598 + (y - 500) * 0.1, y + 8], [640, y - 2], [672, y]], 9, "#f4e6bf", { glow: 0 });
    P.fill([[660, y - 9], [700, y - 13], [704, y + 2], [664, y + 9]], { col: "#6c3220", ink: INK, inkW: 2.6, shade: "#3a1810", shadeW: 6 });
  }
  const sash = [[520, 690], [640, 712], [760, 690], [766, 758], [640, 784], [514, 758]];
  P.fill(sash, { col: pal.lining.base, ink: INK, inkW: 3.6, shade: pal.lining.dark, shadeW: 28, rim, rimW: 5, rimDir: [0.9, -0.3] });
  for (const d of [20, 44]) P.line([[514, 694 + d], [640, 716 + d], [766, 694 + d]], [4, 4], pal.lining.lit, { clip: sash });
  // a coil of spare line on the hip
  braid(P, [[738, 730], [756, 800], [770, 836]], 14, pal.lining.lit, { glow: 0 });
  for (let i = 0; i < 4; i++) braid(P, disc(756 + i * 5, 826 + i * 6, 48 - i * 2, 58 - i * 3, 16).concat([[804 + i * 3, 826 + i * 6]]), 10, "#e8d3a0", { glow: 0 });
  for (const [a, col] of [[-1, ROPE.a], [1, ROPE.b]]) tail(P, [[628 + a * 8, 740], [580 + a * 14, 724], [578 + a * 10, 766], [612 + a * 6, 752], [598 + a * 30, 830], [584 + a * 44, 884]], 10, col);
  knot(P, 612, 744, 17, "#f4e6bf");
}
// the short shoulder cape of a storm coat, its long corner streaming off with the wind
function cape(P, { t, wind, pal, rim }) {
  const C = pal.coat, w = (i, a = 16) => wind * a * Math.sin(t * 5 + i * 1.7);
  const q = [[598, 420], [520, 400], [448, 418], [356 - 40 * wind + w(0), 428 + w(1)], [210 - 90 * wind + w(2, 24), 386 + w(3, 34), 1], [306 - 40 * wind + w(4), 458 + w(5)], [256 - 60 * wind + w(6, 22), 512 + w(7, 26), 1], [388 + w(8), 496], [446, 530, 1], [486, 496], [534, 516, 1], [566, 476], [590, 446]];
  // the lining, turned out under the hem
  P.fill([q[5], q[6], q[7], q[8], q[9], q[10], q[11], [556, 516], [530, 556, 1], [486, 534], [446, 566, 1], [384, 530 + w(8)], [236 - 70 * wind + w(6, 22), 548 + w(7, 26), 1]], { col: pal.lining.base, col2: pal.lining.lit, grad: [420, 560, 420, 480], hard: 0.8, ink: INK, inkW: 3.6, shade: pal.lining.dark, shadeW: 18 });
  P.fill(q, { col: C.base, ink: INK, inkW: 4.4, inkV: 0.5, shade: C.dark, shadeW: 30, rim, rimW: 8, rimDir: [-0.3, -1], tex: 0.3 });
  const on = { clip: q };
  for (const l of [[[540, 422], [430, 444], [280 - 60 * wind + w(2), 408 + w(3)]], [[548, 446], [450, 490], [312 - 40 * wind + w(6), 494 + w(7)]]]) {
    P.line(l, [0, 12, 0], C.dark, on);
    P.line(l.map(([x, y]) => [x, y - 12]), [0, 5, 0], C.lit, on);
  }
  P.line(q.slice(3, 12).map(([x, y]) => [x + 6, y - 16]), [5, 5, 5], "#f1e3bd", on);
  const r = [[682, 420], [760, 398], [838, 430], [866, 488, 1], [832, 478], [806, 510, 1], [770, 482], [736, 500, 1], [710, 456]];
  P.fill(r, { col: C.base, ink: INK, inkW: 4.4, inkV: 0.5, shade: C.dark, shadeW: 30, rim, rimW: 8, rimDir: [0.8, -0.7], tex: 0.3 });
  P.line(r.slice(2).map(([x, y]) => [x - 7, y - 14]), [5, 5, 5], "#f1e3bd", { clip: r });
  P.line([[700, 428], [770, 434], [830, 478]], [0, 9, 0], C.lit, { clip: r });
  for (const x of [596, 686]) knot(P, x, 446, 14, x < 640 ? ROPE.a : ROPE.b);
}
function collarBack(P, { pal }) {
  P.fill([[476, 314, 1], [548, 300], [640, 340], [732, 300], [804, 314, 1], [770, 420], [640, 440], [510, 420]], { col: pal.lining.dark, ink: INK, inkW: 3 });
}
function collar(P, { pal, rim, t, wind }) {
  const C = pal.coat, L = pal.lining;
  for (const s of [-1, 1]) {
    const m = s < 0 ? (q) => q : flip, f = wind * 5 * Math.sin(t * 4 + s);
    const wing = m([[642, 448, 1], [612, 418], [566, 392], [526, 364], [508, 322], [448 + f, 298 + f, 1], [456, 372], [482, 432], [556, 466], [618, 484, 1]]);
    P.fill(wing, { col: C.base, ink: INK, inkW: 3.8, inkV: 0.5, shade: C.dark, shadeW: 26, rim, rimW: 7, rimDir: [s * 0.9, -0.45], tex: 0.3 });
    const turned = m([[640, 446], [612, 418], [566, 392], [526, 364], [508, 322], [462 + f, 306 + f, 1], [492, 368], [532, 414], [590, 444]]);
    P.fill(turned, { col: L.base, col2: L.lit, grad: [500, 420, 640, 300], hard: 0.7, ink: INK, inkW: 2.6, clip: wing });
    P.line(m([[478 + f, 320], [504, 374], [544, 414], [618, 446]]), [2, 4, 4, 2], "#f1e3bd", { clip: turned });
    P.line(m([[470, 382], [506, 440], [580, 464]]), [0, 6, 0], C.lit, { clip: wing });
  }
}

// a mascot's head: larger than a man's, so the face still reads at a third of the frame
const HEAD = 1.14, big = (x, y) => [640 + (x - 640) * HEAD, 390 + (y - 390) * HEAD, HEAD];
// The whole seal. o: everything head() takes, plus pose ("pull" | "reach" | "rest" | "run"), dir (1 runs right, -1 left), phase
// (run cycle in radians, from t if left out), link (false hides the cords), flex 0..1 (the strain of the pull), cape false to
// leave it off. Draw inside P.with(place(x, y, h), ...) with k: inkFor(h) to put it in a scene.
export function figure(Q, o = {}) {
  const { t = 0, pose = "pull", pal = PAL, rim = "#ff9a5c", link = true, flex = 0 } = o, run = pose === "run";
  const dir = run ? o.dir ?? 1 : 1, wind = o.wind ?? (run ? 2 : 1), ph = o.phase ?? t * 9.4;
  const P = weigh(Q, o.k ?? 1, dir), s = { t, wind, pal, rim }, strain = flex * 14 + (pose === "pull" ? 1.6 * Math.sin(t * 23) : 0);
  const swing = run ? Math.sin(ph) : 0;
  const arms = ARMS[pose].map(([e, w], i) => [[e[0] + (i ? strain : -strain) + 22 * swing, e[1] + (i ? 14 : -14) * swing], [w[0] + (i ? strain : -strain) + 30 * swing, w[1] + (i ? 30 : -30) * swing]]);
  // a runner leans into it and bobs; the legs stay under the hips
  const c = Math.cos(run ? 0.22 : 0), sn = Math.sin(run ? 0.22 : 0), bob = run ? -26 * Math.abs(Math.cos(ph)) : 0;
  const lean = (x, y) => [640 + c * (x - 640) - sn * (y - 770), 770 + bob + sn * (x - 640) + c * (y - 770)];
  // the cord takes two turns round each pulling fist and its end flies loose
  const gripped = (a, b) => {
    for (const [p, dx, ang, side, i] of [[a, -8, -0.1, 1, 0], [b, 8, Math.PI - 0.14, -1, 1]]) {
      const X = p[0] + dx, Y = p[1], col = i ? ROPE.b : ROPE.a, f = Math.sin(t * 6 + i * 2) * 22 * wind;
      if (link) tail(P, i ? [[X + 10, Y + 30], [X + 76, Y + 110 + f * 0.5], [X + 40 - 20 * wind, Y + 196], [X + 104 - 40 * wind + f, Y + 262]] : [[X - 20, Y + 30], [X - 100, Y + 84 + f * 0.5], [X - 176 - 30 * wind, Y + 40 + f], [X - 272 - 50 * wind, Y + 84]], 11, col);
      fist(P, X, Y, ang, side, 1.16, pal);
      if (link) for (const d of [-18, 6]) braid(P, [[X + d - 14, Y - 58], [X + d + 4, Y], [X + d - 6, Y + 54]], 12, col, { glow: 0.3 });
    }
  };
  const upper = () => {
    skirt(P, s);
    torso(P, s);
    collarBack(P, s);
    Q.with(big, () => head(Q, { ...o, t, wind, pal, rim, side: dir, expr: o.expr ?? "calm", yaw: o.yaw ?? (run ? 0.32 : 0), roll: o.roll ?? (pose === "rest" || run ? 0 : -0.04) }));
    collar(P, s);
    arms.forEach(([e, w], i) => { if (!run || i) sleeve(P, SHOULDERS[i], e, w, pal, rim); });
    if (o.cape !== false) cape(P, s);
    if (pose === "pull") {
      const [a, b] = link ? loops(P, { x: 644, y: 584, rx: 158, ry: 90, gap: 90 + strain, tilt: -0.17, w: 19, t, glow: o.cordGlow ?? 1 }) : [arms[0][1], arms[1][1]];
      return gripped(a, b);
    }
    arms.forEach(([e, w], i) => {
      const ang = Math.atan2(w[1] - e[1], w[0] - e[0]), X = w[0] + 40 * Math.cos(ang), Y = w[1] + 40 * Math.sin(ang);
      if (run && !i) return;
      if (i && pose !== "rest") openHand(P, X, Y, ang - 0.1, -1, 1.15, pal); else fist(P, X, Y, ang, i ? -1 : 1, 1.05, pal);
    });
    // one cord still knotted round the wrist, streaming back
    if (link) {
      const [x, y] = arms[1][1], f = Math.sin(t * 5) * 20;
      braid(P, [[x - 26, y - 34], [x + 2, y + 4], [x + 8, y + 40]], 13, ROPE.b, { glow: 0.7 });
      tail(P, [[x, y + 20], [x - 90 - 30 * wind, y + 90 + f], [x - 220 - 80 * wind, y + 50 - f], [x - 340 - 120 * wind, y + 100 + f]], 11, ROPE.b);
    }
  };
  const body = () => {
    if (!run) { legs(P, s); return Q.with((x, y) => [x, y], upper); }
    // the far arm goes behind everything
    Q.with(lean, () => { sleeve(P, SHOULDERS[0], ...arms[0], pal, rim); fist(P, arms[0][1][0] - 30, arms[0][1][1] + 30, 2.3, 1, 1.05, pal); });
    Q.with((x, y) => [x, y + bob], () => { stride(P, s, ph + Math.PI, true); stride(P, s, ph, false); });
    Q.with(lean, upper);
  };
  if (dir < 0) Q.with((x, y) => [1280 - x, y], body); else body();
}

// flat shapes of the pull pose, for silhouettes: coat, skirt, legs, crest, back hair, arms, cape
export const SILHOUETTE = [
  TORSO,
  [[556, 700], [362, 888], [114, 940, 1], [270, 978], [156, 1076, 1], [430, 1020], [560, 1046, 1], [640, 800], [724, 1030, 1], [812, 1002], [876, 1062, 1], [800, 800], [728, 700]],
  [[514, 760], [456, 990], [418, 1180], [416, 1310, 1], [540, 1304, 1], [540, 1140], [588, 1000], [640, 830], [710, 1000], [764, 1130], [762, 1300, 1], [890, 1292, 1], [872, 1170], [842, 978], [766, 760]],
  WAVE.map(([x, y, c]) => { const [X, Y] = big(x, y); return [X, Y, c]; }),
  BACK.map(([x, y, c]) => { const [X, Y] = big(x, y); return [X, Y, c]; }),
  [[500, 420], [318, 540], [300, 640], [420, 640], [520, 520]],
  [[780, 414], [1000, 470], [1000, 580], [870, 590], [760, 510]],
  [[598, 420], [448, 418], [120, 386, 1], [266, 458], [196, 512, 1], [446, 530], [590, 446]],
];
export { turn };
