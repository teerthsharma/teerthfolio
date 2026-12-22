// The Sexton, keeper of the cathedral's doors: a pale bone seal mask under a crown of old iron keys, violet candle flames for eyes,
// an ash-violet robe with brass clasps, a bell-shaped sleeve, a ring of keys on a staff. Head and bust are in sealHead's coordinates;
// full() stands on its own with the hem at y 700.
import { mix } from "../painter.js";
import { CX, both, flip, hash, sealHead, turn } from "./seal-head.js";
import { BRASS, INK, IRON, RIM, circ, key, pen, staff } from "./sexton-keys.js";

export { staff, turn };

const BONE = { lit: "#f8efd8", base: "#e0d2b8", shade: "#a8939c", deep: "#6d5578" };
const HAIR = { lit: "#6d568c", mid: "#47355f", dark: "#2b1f3f", deep: "#1b132a", hi: "#c3abe4" };
const ROBE = { lit: "#9d84b3", base: "#5f4a76", dark: "#37274d", deep: "#1d1231" };
const SKIN = { base: "#c6b8c4", shade: "#7d6a8d" };
const PAL = { fur: "#6d6578", dark: "#4b435a", light: "#8f879a", pale: "#b9b0bd", ink: "#17121c", nose: "#2a2634" };

// expression -> mouth, flame height, glow
export const EXPR = { calm: { grin: 0, flame: 0.42, glow: 1 }, power: { grin: 0.28, flame: 1, glow: 1.5 }, shout: { grin: 1.2, flame: 0.82, glow: 1.8 } };
const opts = (o) => ({ t: 0, wind: 1, burst: 0, rim: RIM, expression: "calm", ...EXPR[o.expression ?? "calm"], ...o });

const M = [(p) => p, flip];

// ---- hair: long, lank, plum-black under the crown -----------------------------------------------------------------------------------
function strand(P, spine, w, o = {}) {
  const { f, l } = pen(P), { z = 0, col = HAIR.mid, col2 = HAIR.dark, rim, hi = true } = o, n = spine.length;
  const side = (s) => spine.map(([x, y], i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1);
    const h = (w / 2) * (u < 0.3 ? mix(0.55, 1, u / 0.3) : 1 - ((u - 0.3) / 0.7) ** 1.7) * s;
    return [x - ((b[1] - a[1]) / L) * h, y + ((b[0] - a[0]) / L) * h];
  });
  const a = side(1), b = side(-1), tip = spine[n - 1], q = [...a.slice(0, -1), [tip[0], tip[1], 1], ...b.slice(0, -1).reverse()];
  f(q, { z, col, col2, grad: [a[1][0], a[1][1], b[2][0], b[2][1]], hard: 0.9, jag: 14, ink: INK, inkW: 2.2, tex: 0.3, rim, rimW: 3.4, rimDir: [spine[0][0] < CX ? -0.9 : 0.9, -0.35] });
  l(spine.map(([x, y], i) => [x + w * 0.12 * (x < CX ? 1 : -1), y + 4 * (i % 2)]), [0, 2, 2.4, 0], HAIR.deep, { z, clip: q });
  if (hi) l(spine.slice(0, 4).map(([x, y]) => [x - w * 0.22, y + 6]), [0, 3.4, 2.4, 0], HAIR.hi, { z, clip: q, a1: 0.55 });
}
// sway grows toward the ends; burst (the shockwave off the floor) lifts them
const blow = (o, i) => ([x, y]) => {
  const k = Math.max(0, (y - 180) / 320), s = x < CX ? -1 : 1;
  return [x + k * (o.wind * (7 * Math.sin(o.t * 2.3 + i) + 3 * Math.sin(o.t * 5.7 + i * 2.1 + y * 0.02)) + s * 90 * o.burst * k), y - 110 * o.burst * k * k];
};
export function hairBack(P, o0 = {}) {
  const o = opts(o0), { f } = pen(P);
  P.with(turn(o), () => {
    const half = [[640, 108], [576, 116], [526, 150], [494, 204], [474, 282], [458, 362], [428, 446], [352, 548, 1], [424, 514], [380, 640, 1], [452, 572], [438, 704, 1], [500, 596], [524, 690, 1], [548, 540], [640, 450]];
    f(both(half).map((p, i) => [...blow(o, i > half.length ? 2 : 0)(p), p[2]]), { z: -30, col: HAIR.dark, col2: HAIR.deep, grad: [640, 200, 640, 520], ink: INK, inkW: 2.8, tex: 0.3 });
    M.forEach((m, s) => {
      [[[540, 140], [488, 220], [458, 330], [420, 440], [322, 520]], [[530, 170], [488, 280], [468, 400], [430, 500], [372, 632]], [[552, 200], [516, 320], [500, 440], [470, 560], [462, 690]]]
        .forEach((sp, i) => strand(P, m(sp).map(blow(o, i + s * 3)), 56 - i * 8, { z: -28, col: HAIR.mid, col2: HAIR.dark, rim: o.rim }));
    });
  });
}
export function hairFront(P, o0 = {}) {
  const o = opts(o0);
  P.with(turn(o), () => M.forEach((m, s) => {
    strand(P, m([[540, 138], [500, 196], [490, 290], [500, 390], [478, 470], [486, 530]]).map(blow(o, s * 2 + 1)), 34, { z: 4, col: HAIR.lit, col2: HAIR.mid, rim: o.rim });
    strand(P, m([[528, 158], [488, 236], [466, 336], [462, 410], [430, 470]]).map(blow(o, s * 2 + 4)), 26, { z: -2, rim: o.rim });
    strand(P, m([[546, 148], [512, 210], [510, 280], [522, 340], [540, 388]]).map(blow(o, s * 2 + 6)), 15, { z: 10, col: HAIR.mid, col2: HAIR.dark, hi: false });
  }));
}

// ---- the mask ------------------------------------------------------------------------------------------------------------------------
const MASK = both([[640, 112], [596, 115], [556, 130], [528, 160], [516, 196], [517, 232], [524, 268], [540, 312, 1], [553, 276], [570, 254], [594, 240], [613, 228], [627, 222], [640, 230]]);
const SOCKET = [[524, 177, 1], [558, 175], [594, 189], [627, 215, 1], [608, 232], [574, 235], [540, 218]];

function mask(P, o) {
  const { f, l } = pen(P), on = { clip: MASK }, z = 22;
  // the mask's shadow on the muzzle
  f(MASK.map(([x, y, c]) => [x, y + 11, c]), { z: 16, col: "#241a33", a1: 0.45, soft: 6 });
  f(MASK, { z, col: BONE.base, col2: BONE.lit, grad: [720, 250, 566, 130], hard: 0.55, jag: 10, shade: BONE.shade, shadeW: 17, light: [-0.55, -0.83], ink: INK, inkW: 3.4, tex: 0.26, rim: o.rim, rimW: 5, rimDir: [0.92, -0.3] });
  // the right half turns from the light
  f([[652, 100], [800, 100], [800, 330], [700, 330], [712, 262], [690, 236], [662, 222], [652, 160]], { ...on, z, col: BONE.shade, a1: 0.38, soft: 2 });
  M.forEach((m, s) => {
    // under the carved brow, the cheek hollow, the flange
    f(m([[522, 176], [556, 162], [594, 174], [630, 206], [628, 232], [604, 236], [566, 230], [526, 208]]), { ...on, z, col: BONE.deep, a1: s ? 0.85 : 0.7, soft: 3 });
    f(m([[518, 232], [548, 236], [580, 238], [560, 254], [546, 274], [540, 306], [524, 268]]), { ...on, z, col: BONE.shade, a1: 0.9, tex: 0.2 });
    f(m([[528, 236], [546, 248], [545, 268], [539, 298], [527, 268]]), { ...on, z, col: BONE.deep, a1: 0.75 });
    // the brow ridge itself
    f(m([[522, 168, 1], [552, 148], [592, 156], [622, 180], [634, 204, 1], [610, 186], [588, 174], [556, 165]]), { ...on, z: z + 4, col: s ? BONE.base : BONE.lit, ink: INK, inkW: 2, inkV: 1.6 });
    l(m([[524, 156], [556, 139], [596, 144], [622, 164]]), [0, 2.2, 2, 0], INK, { ...on, z, a1: 0.75 });
    // engraved groove under the eye with its ticks
    l(m([[528, 226], [546, 240], [572, 236], [592, 230], [608, 222]]), [0, 3.4, 2.8, 1.6, 0], INK, { ...on, z });
    l(m([[528, 230], [546, 244], [572, 240], [592, 234]]), [0, 1.8, 1.4, 0], BONE.lit, { ...on, z });
    for (let i = 0; i < 6; i++) { const x = 535 + i * 11, y = 246 - i * 3.2 + (i === 0 ? 3 : 0); l(m([[x, y], [x + 2.5, y + 7]]), [1.9, 0], INK, { ...on, z, a1: 0.8 }); }
    // bone pores
    for (let i = 0; i < 16; i++) { const a = hash(i + s * 40), b = hash(i * 3 + 7 + s * 9), p = m([[528 + 90 * a, 132 + 34 * b + 20 * (1 - a)]])[0]; f(circ(p[0], p[1], 0.8 + 1.3 * hash(i), 0.8 + hash(i + 2), 6), { ...on, z, col: BONE.deep, a1: 0.7, wob: 0.3 }); }
    // rivets along the edge
    for (const [x, y] of [[528, 176], [524, 210], [527, 246]]) { const p = m([[x, y]])[0]; f(circ(p[0], p[1], 4.2), { z, col: BRASS.base, col2: BRASS.deep, grad: [p[0] - 3, p[1] - 3, p[0] + 3, p[1] + 3], hard: 0.8, ink: INK, inkW: 1.8 }); }
  });
  // the bridge: one lit flank, one dark
  f([[640, 172], [634, 196], [628, 224], [640, 230]], { ...on, z: z + 6, col: BONE.lit, a1: 0.9 });
  f([[640, 172], [649, 196], [656, 224], [640, 230]], { ...on, z: z + 6, col: BONE.deep, a1: 0.8 });
  l([[640, 172], [640, 200], [640, 228]], [0, 2.4, 1.4], INK, { z: z + 6, a1: 0.8 });
  // old cracks; they light up when it shouts
  const cracks = [[[578, 134], [570, 146, 1], [580, 153, 1], [568, 164, 1], [571, 172]], [[570, 146], [557, 148, 1], [552, 156]], [[764, 236], [742, 240, 1], [736, 254, 1], [720, 250, 1], [712, 244]], [[736, 254], [738, 268, 1], [732, 276]]];
  cracks.forEach((c, i) => {
    if (o.expression === "shout") l(c, [1, 9, 0], [0.9, 0.4, 1.9], { ...on, z, add: 1, soft: 5, a1: 0.9 });
    l(c, [2.6, 1.8, 0], o.expression === "shout" ? [1.6, 1.1, 2.4] : INK, { ...on, z });
    l(c.map(([x, y, k]) => [x + 2, y + 1.5, k]), [1.4, 1, 0], BONE.lit, { ...on, z, a1: 0.8 });
    if (i > 3) return;
  });
  // the keyhole let into the forehead
  f(circ(640, 158, 15, 16, 16), { z: z + 8, col: BRASS.base, col2: BRASS.dark, grad: [632, 148, 648, 170], hard: 0.7, ink: INK, inkW: 2.6, rim: BRASS.lit, rimW: 3, rimDir: [-0.6, -0.8] });
  f([[636, 160], [634, 155], [636, 150], [640, 148.5], [644, 150], [646, 155], [644, 160, 1], [647, 169, 1], [633, 169, 1], [636, 160, 1]], { z: z + 8, col: "#170a2a", ink: INK, inkW: 1 });
}

// ---- the eyes: sockets cut in the bone, a candle flame standing in each --------------------------------------------------------------
function eyes(P, o) {
  const { f, l } = pen(P), { t, flame, glow } = o, z = 24, lit = Math.min(1, flame * 4);
  M.forEach((m, s) => {
    const sock = m(SOCKET), c = m([[576, 204]])[0], x = c[0], dir = s ? 1 : -1;
    f(sock, { z, col: "#0e0619", col2: "#2b1150", grad: [x, 196, x, 236], hard: 0.4, ink: INK, inkW: 5, inkV: 0.3 });
    l(m([[520, 175], [558, 172], [595, 186], [630, 215]]), [1, 9, 7, 1], INK, { z });
    l(m([[538, 222], [573, 240], [609, 237], [624, 222]]), [0, 3.4, 2.8, 0], BONE.lit, { z });
    if (flame <= 0.02) return;
    // its light on the bone round it
    f(circ(x, 205, 60, 42, 18), { z, clip: MASK, cut: sock, col: [0.36, 0.1, 0.85], add: 0.6, soft: 20, a1: Math.min(1, 0.28 * glow * lit), wob: 0 });
    const sw = (k) => k * (3 * Math.sin(t * 11 + s * 2.3 + k * 2) + 1.6 * Math.sin(t * 23 + s + k * 5));
    const tongue = (h, w, lean, base) => [[x, base + 4], [x - w * 0.82, base - 2], [x - w, base - h * 0.2], [x - w * 0.7 + sw(0.5), base - h * 0.44], [x - w * 0.62 + lean * 0.2 + sw(0.9), base - h * 0.72, 1], [x - w * 0.16 + lean * 0.3 + sw(0.7), base - h * 0.54], [x + lean + sw(1.4), base - h, 1], [x + w * 0.3 + lean * 0.45 + sw(1), base - h * 0.64], [x + w * 0.76 + sw(0.6), base - h * 0.4], [x + w, base - h * 0.17], [x + w * 0.78, base - 1]];
    const h = 16 + 70 * flame, w = 11 + 5 * flame, lean = dir * (7 + 24 * flame) * (o.expression === "shout" ? 1.7 : 1);
    f(tongue(h * 1.06, w * 1.35, lean, 224), { z: z + 6, col: [0.42, 0.12, 1.0], add: 0.8, soft: 6, a1: Math.min(1, 0.65 * glow) * lit, wob: 2 });
    f(tongue(h, w, lean, 225), { z: z + 6, col: "#8438ea", col2: "#3a0f8c", grad: [x, 220, x + lean * 0.6, 225 - h], ink: "#1d0a3a", inkW: 1.6, wob: 2.2 });
    f(tongue(h * 0.62, w * 0.72, lean * 0.6, 224), { z: z + 6, col: [0.8, 0.42, 1.3], wob: 1.4 });
    f(tongue(h * 0.36, w * 0.52, lean * 0.26, 223), { z: z + 6, col: [1.4, 1.2, 1.65], wob: 0.9 });
    // the wick: a slit that looks back
    f([[x, 207, 1], [x + 3.6, 215], [x, 223, 1], [x - 3.6, 215]], { z: z + 6, col: "#24093f", wob: 0.3 });
    // a catchlight on each side toward the lamp, and sparks off the tip
    f(circ(x - 9, 209, 2.2), { z: z + 6, col: [1.8, 1.7, 2.0], wob: 0 });
    for (let i = 0; i < 3; i++) {
      const u = (t * (0.9 + 0.2 * i) + hash(i + s * 7)) % 1, ex = x + lean * (0.7 + u) + 9 * Math.sin(u * 7 + i), ey = 224 - h * (0.85 + 0.6 * u), r = 4 * (1 - u) * lit;
      if (r > 0.6 && flame > 0.6) f([[ex, ey - r * 2.1, 1], [ex + r * 0.8, ey], [ex, ey + r], [ex - r * 0.8, ey]], { z: z + 6, col: [1.0, 0.5, 1.8], wob: 0 });
    }
  });
}

// ---- the crown -----------------------------------------------------------------------------------------------------------------------
// [root x, root y, angle, length, tip, bow shape, size]
const CROWN_BACK = [[602, 116, -0.2, 122, "bit", 0, 22], [680, 116, 0.22, 112, "bit", 0, 21], [528, 160, -1.5, 66, "bit", 0, 17], [752, 160, 1.52, 64, "bit", 0, 17]];
const CROWN = [[640, 120, 0.02, 176, "bow", 1, 40], [586, 122, -0.45, 122, "bit", 0, 33], [694, 122, 0.45, 132, "bit", 0, 34], [548, 138, -0.9, 146, "bow", 0, 33], [732, 138, 0.88, 134, "bow", 2, 33], [522, 166, -1.34, 104, "bit", 0, 28], [758, 166, 1.33, 114, "bit", 0, 29]];
const BAND = [[503, 160, 1], [528, 134], [570, 116], [640, 108], [710, 116], [752, 134], [777, 160, 1], [771, 180, 1], [742, 154], [704, 138], [640, 132], [576, 138], [538, 154], [509, 180, 1]];
const BACKMAT = { lit: IRON.base, dark: IRON.deep };
function crownBack(P, o) { for (const [x, y, a, len, tip, kind, r] of CROWN_BACK) key(P, [x, y + 6], a, len, { tip, kind, r, w: 11, side: x < CX ? -1 : 1, z: -18, rim: o.rim, mat: BACKMAT }); }
function crown(P, o) {
  const { f, l } = pen(P), z = 26;
  for (const [x, y, a, len, tip, kind, r] of CROWN) key(P, [x, y + 12], a, len + 6, { tip, kind, r, w: 18, side: x < CX ? -1 : 1, z, rim: o.rim });
  f(BAND, { z, col: IRON.base, col2: IRON.deep, grad: [590, 108, 720, 180], hard: 0.6, jag: 8, ink: INK, inkW: 3, tex: 0.5, rim: o.rim, rimW: 4, rimDir: [0.6, -0.8] });
  for (const d of [3.5, -3.5]) l(BAND.slice(d > 0 ? 0 : 7, d > 0 ? 7 : 14).map(([x, y]) => [x, y + d]), [1, 4.6, 4.6, 1], BRASS.base, { z });
  l(BAND.slice(0, 5).map(([x, y]) => [x, y + 2]), [0, 1.6, 1.6, 0], BRASS.lit, { z });
  for (const [x, y] of [[522, 156], [550, 137], [586, 126], [616, 121], [664, 121], [694, 126], [730, 137], [758, 156]]) f(circ(x, y, 4.6), { z, col: BRASS.base, col2: BRASS.deep, grad: [x - 3, y - 3, x + 3, y + 3], hard: 0.8, ink: INK, inkW: 1.8 });
  f([[640, 101, 1], [655, 120, 1], [640, 139, 1], [625, 120, 1]], { z: z + 2, col: BRASS.base, col2: BRASS.dark, grad: [628, 110, 652, 130], hard: 0.9, ink: INK, inkW: 2.4, rim: BRASS.lit, rimDir: [-0.8, -0.6] });
  f([[640, 109, 1], [647, 120, 1], [640, 131, 1], [633, 120, 1]], { z: z + 2, col: "#7a3fd8", col2: "#2c1060", grad: [640, 112, 640, 130], hard: 0.6, ink: INK, inkW: 1.6 });
  // a key hangs at each temple
  M.forEach((m, s) => {
    const p = m([[507, 172]])[0], sw = 0.1 * Math.sin(o.t * 2.8 + s * 2) * o.wind + (s ? -1 : 1) * 0.5 * o.burst;
    l([p, [p[0], p[1] + 16]], [2.4, 2.4], BRASS.dark, { z: 12 });
    key(P, [p[0], p[1] + 22], Math.PI + sw + (s ? -0.06 : 0.06), 74, { tip: "bit", base: true, w: 7, r: 15, side: s ? 1 : -1, z: 12, rim: o.rim, mat: { lit: BRASS.lit, dark: BRASS.dark } });
  });
}

// the shout: the jaw dropped further than a grin goes
function maw(P, o) {
  const { f, l } = pen(P), k = Math.min(1, (o.grin - 0.6) / 0.6), j = 12 * k + 3 * Math.sin(o.t * 34) * k, z = 26;
  const q = [[566, 284, 1], [590, 294], [616, 292], [640, 286], [664, 292], [690, 294], [714, 284, 1], [704, 318 + j * 0.5], [678, 344 + j], [640, 354 + j], [602, 344 + j], [576, 318 + j * 0.5]];
  f(q.map(([x, y, c]) => [x + (x - 640) * 0.09, y + (y > 300 ? 11 : 0), c]), { z: 20, col: PAL.light, col2: PAL.dark, grad: [640, 320, 640, 380], hard: 0.6, ink: INK, inkW: 2.6, tex: 0.3 });
  f(q, { z, col: "#2a0b22", col2: "#12040f", grad: [640, 340, 640, 290], ink: INK, inkW: 4 });
  const on = { z, clip: q };
  f([[592, 350 + j], [604, 330 + j], [628, 322 + j], [640, 328 + j], [652, 322 + j], [678, 332 + j], [690, 350 + j], [640, 372 + j]], { ...on, col: "#b0507a", col2: "#6a2450", grad: [640, 324 + j, 640, 360 + j], hard: 0.7, ink: INK, inkW: 2 });
  l([[640, 332 + j], [640, 350 + j]], [2, 0], "#6a2450", on);
  const tooth = (x, y, w, h) => f([[x - w, y, 1], [x + w, y, 1], [x + w * 0.3, y + h * 0.6], [x, y + h, 1], [x - w * 0.3, y + h * 0.6]], { ...on, col: "#efe6dc", col2: "#a999a8", grad: [x - w, y, x + w, y + h], hard: 0.8, ink: INK, inkW: 1.6, wob: 0.3 });
  for (const s of [-1, 1]) {
    for (const [dx, w, h, y] of [[7, 7.5, 12, 287], [22, 7.5, 13, 290], [37, 9, 30, 290], [53, 6, 12, 290], [65, 5, 9, 287]]) tooth(640 + s * dx, y, w, h);
    for (const [dx, w, h, y] of [[9, 6.5, -10, 352], [23, 6, -11, 347], [37, 8, -24, 339], [50, 5, -9, 325]]) tooth(640 + s * dx, y + j, w, h);
  }
}

// seal head, mask, crown, flames: everything that turns, except the long hair
export function face(P, o0 = {}) {
  const o = opts(o0), { l } = pen(P);
  P.with(turn(o), () => {
    crownBack(P, o);
    sealHead(P, { t: o.t, pal: PAL, open: 0, low: 0, four: false, grin: Math.min(1, o.grin), rim: o.rim });
    if (o.grin > 0.6) maw(P, o);
    mask(P, o);
    // whiskers lie over the mask's points
    M.forEach((m) => { for (let i = 0; i < 4; i++) { const w = 1.5 * Math.sin(o.t * 3 + i * 1.4), y = 262 + i * 7; l(m([[592 - (i % 2) * 5, y + 1], [556, y - 5 + i * 2 + w], [500 - 9 * hash(i + 3), y - 1 + i * 8 + 3 * w]]), [1.9, 1.3, 0], i % 2 ? "#f4eee8" : "#cfc4d4", { z: 34, a1: 0.9 }); } });
    crown(P, o);
    eyes(P, o);
  });
}
export function head(P, o = {}) { hairBack(P, o); face(P, o); hairFront(P, o); }

// ---- hands and the bell sleeve -------------------------------------------------------------------------------------------------------
const place = ([ox, oy], ang, s, mir = 1) => (x, y) => { const c = Math.cos(ang), n = Math.sin(ang), X = x * s * mir, Y = y * s; return [ox + X * c - Y * n, oy + X * n + Y * c, s]; };
const flesh = { col: SKIN.base, shade: SKIN.shade, shadeW: 9, ink: INK, inkW: 2.4, tex: 0.2 };
// a fist closed round a shaft that runs along its y axis
export function fist(P, at, ang = 0, s = 1, mir = 1) {
  P.with(place(at, ang, s, mir), () => {
    const { f, l } = pen(P);
    f([[6, -40], [34, -34], [44, -6], [42, 26], [30, 46], [6, 44], [0, 0]], flesh);
    for (let i = 0; i < 4; i++) {
      const y = -34 + i * 20, w = [30, 34, 33, 27][i];
      f([[14, y - 8], [-w + 8, y - 11], [-w, y - 2], [-w + 6, y + 8], [-6, y + 10], [16, y + 11]], flesh);
      l([[-w + 9, y - 6], [-w + 13, y + 5]], [0, 2, 0], INK, { a1: 0.7 });
      f([[-w + 2, y - 4], [-w + 8, y - 6], [-w + 9, y + 1], [-w + 3, y + 3]], { col: "#3b2a52", ink: INK, inkW: 1.2 });
    }
    f([[36, -26], [20, -40], [-4, -44], [-13, -36], [-4, -30], [12, -28], [20, -14], [34, -4]], flesh);
    l([[30, -8], [36, 12], [28, 36]], [0, 2, 0], INK, { a1: 0.8 });
  });
}
// an open hand, wrist at its origin, fingers up
export function palm(P, at, ang = 0, s = 1, mir = 1) {
  P.with(place(at, ang, s, mir), () => {
    const { f, l } = pen(P);
    const finger = (bx, by, a, len, w) => {
      const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)], p = (u, v, c) => [bx + d[0] * u + n[0] * v, by + d[1] * u + n[1] * v, c];
      f([p(-6, -w), p(len * 0.5, -w * 0.82), p(len * 0.9, -w * 0.6), p(len * 1.12, w * 0.15, 1), p(len * 0.9, w * 0.62), p(len * 0.5, w * 0.86), p(-6, w)], flesh);
      f([p(len * 0.86, -w * 0.4), p(len * 1.12, w * 0.15, 1), p(len * 0.84, w * 0.42)], { col: "#3b2a52", ink: INK, inkW: 1.2 });
      l([p(len * 0.45, -w * 0.5), p(len * 0.47, w * 0.4)], [0, 1.8, 0], INK, { a1: 0.6 });
    };
    finger(18, -34, 1.15, 40, 11);
    finger(13, -58, 0.4, 52, 9.5); finger(0, -64, 0.06, 60, 9.5); finger(-13, -61, -0.25, 54, 9.5); finger(-23, -50, -0.62, 42, 8.5);
    f([[-20, 8], [-30, -22], [-30, -52], [-14, -66], [0, -68], [15, -63], [24, -44], [22, -20], [18, 8]], flesh);
    l([[14, -16], [4, -34], [-16, -42]], [0, 2, 0], INK, { a1: 0.75 }); l([[18, -30], [2, -50], [-18, -54]], [0, 1.6, 0], INK, { a1: 0.55 });
  });
}

// from the shoulder S through the elbow E to the hand H: narrow above, a bell at the wrist with a brass lip and a dark mouth
export function sleeve(P, S, E, H, o = {}) {
  const { f, l } = pen(P), { w = 30, flare = 80, droop = 30, rim = RIM, t = 0, open = 0.2 } = o;
  const L = Math.hypot(H[0] - E[0], H[1] - E[1]) || 1, d = [(H[0] - E[0]) / L, (H[1] - E[1]) / L];
  const n = d[0] >= 0 ? [-d[1], d[0]] : [d[1], -d[0]], sway = 3 * Math.sin(t * 2.6);
  const c0 = [H[0] - d[0] * flare * 0.3, H[1] - d[1] * flare * 0.3];
  const up = [c0[0] - n[0] * flare * 0.34, c0[1] - n[1] * flare * 0.34], lo = [c0[0] + n[0] * flare + sway, c0[1] + n[1] * flare + droop];
  const mc = [(up[0] + lo[0]) / 2, (up[1] + lo[1]) / 2], A = [(lo[0] - up[0]) / 2, (lo[1] - up[1]) / 2], R = Math.hypot(...A), B = [d[0] * R * open, d[1] * R * open];
  const rimPt = (a) => [mc[0] + A[0] * Math.cos(a) + B[0] * Math.sin(a), mc[1] + A[1] * Math.cos(a) + B[1] * Math.sin(a)];
  const sh = (p, k, dy = 0) => [p[0] + n[0] * k, p[1] + n[1] * k + dy];
  const nS = (() => { const l0 = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, v = [-(E[1] - S[1]) / l0, (E[0] - S[0]) / l0]; return v[1] < 0 ? [-v[0], -v[1]] : v; })();
  const q = [[S[0] - nS[0] * w, S[1] - nS[1] * w], sh(E, -w * 1.05), [...up, 1], rimPt(2.36), rimPt(1.57), rimPt(0.78), [...lo, 1], sh(E, w * 1.3, droop * 0.7), [S[0] + nS[0] * w, S[1] + nS[1] * w]];
  f(q.map((p) => [p[0] + 4, p[1] + 14, p[2]]), { col: "#140b22", a1: 0.55, soft: 9 });
  f(q, { col: ROBE.base, col2: ROBE.lit, grad: [...sh(E, w * 0.4), ...sh(E, -w * 1.3)], hard: 0.92, jag: 16, shade: ROBE.dark, shadeW: 24, light: [-0.4, -0.9], ink: INK, inkW: 3.4, tex: 0.35, rim, rimW: 8, rimDir: [0.3, -0.95] });
  const on = { clip: q };
  // folds gather at the elbow and fan into the bell
  for (const [a, b, wd] of [[0.15, 1.15, 30], [0.6, 1.8, 20], [-0.35, 0.5, 14]]) {
    const p0 = sh(E, a * w), p1 = rimPt(b), mid = [(p0[0] + p1[0]) / 2 - n[0] * 8, (p0[1] + p1[1]) / 2 - n[1] * 8];
    f([p0, mid, [...p1, 1], [mid[0] + n[0] * wd, mid[1] + n[1] * wd]], { ...on, col: ROBE.deep, soft: 1 });
    l([p0, mid, p1], [0, 3, 1], INK, { ...on, a1: 0.85 });
  }
  l([sh(E, -w * 0.7), rimPt(2.7)], [0, 5, 0], ROBE.lit, on);
  l([[S[0], S[1]], sh(E, -w * 0.2)], [0, 3, 0], INK, { ...on, a1: 0.8 });
  // the mouth: dark inside, a lining, the brass lip heavy on the near side
  const mouth = Array.from({ length: 18 }, (_, i) => rimPt((i / 18) * 6.283));
  f(mouth, { col: "#2c1747", col2: "#0c0615", grad: [...rimPt(1.57), ...rimPt(4.71)], hard: 0.6, ink: INK, inkW: 3 });
  const near = [0, 0.4, 0.8, 1.2, 1.57, 1.94, 2.34, 2.74, 3.14].map(rimPt), far = [3.14, 3.7, 4.3, 4.71, 5.1, 5.7, 6.283].map(rimPt);
  l(far, [2, 5, 2], BRASS.dark);
  const band = near.map((p) => [p[0] - d[0] * 7, p[1] - d[1] * 7]);
  const bw = Math.max(5, Math.min(15, flare * 0.14));
  l(band, [6, bw + 5, bw + 5, 6], INK); l(band, [3, bw, bw, 3], BRASS.base);
  l(band.map((p) => [p[0] - d[0] * 3, p[1] - d[1] * 3]), [0, 4, 3, 0], BRASS.lit);
  l(near.map((p) => [p[0] - d[0] * 24, p[1] - d[1] * 24]), [0, 4, 4, 0], BRASS.base, on);
  return { mouth: mc, d };
}
// wrist from inside the bell to the hand
function wrist(P, from, to, r) {
  const { f } = pen(P), L = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, n = [-(to[1] - from[1]) / L * r, (to[0] - from[0]) / L * r];
  f([[from[0] + n[0] * 1.15, from[1] + n[1] * 1.15], [to[0] + n[0] * 0.8, to[1] + n[1] * 0.8], [to[0] - n[0] * 0.8, to[1] - n[1] * 0.8], [from[0] - n[0] * 1.15, from[1] - n[1] * 1.15]], flesh);
}

// ---- clasps and cloth ----------------------------------------------------------------------------------------------------------------
export function clasp(P, x, y, r) {
  const { f, l } = pen(P), lit = { rim: BRASS.lit, rimW: 3.4, rimDir: [-0.6, -0.8] };
  f(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283, k = i % 2 ? 0.93 : 1.14; return [x + r * k * Math.cos(a), y + r * k * Math.sin(a)]; }), { col: BRASS.base, col2: BRASS.dark, grad: [x - r * 0.5, y - r * 0.5, x + r * 0.7, y + r * 0.7], hard: 0.8, ink: INK, inkW: 2.6, ...lit });
  f(circ(x, y, r * 0.64), { col: BRASS.dark, col2: BRASS.base, grad: [x - r * 0.4, y - r * 0.4, x + r * 0.4, y + r * 0.5], hard: 0.7, ink: INK, inkW: 1.6 });
  f(circ(x, y - r * 0.14, r * 0.2), { col: "#190b26" });
  f([[x - r * 0.1, y - r * 0.08, 1], [x + r * 0.1, y - r * 0.08, 1], [x + r * 0.2, y + r * 0.44, 1], [x - r * 0.2, y + r * 0.44, 1]], { col: "#190b26" });
  l([[x - r * 0.62, y - r * 0.36], [x - r * 0.3, y - r * 0.66], [x + r * 0.1, y - r * 0.74]], [0, r * 0.13, 0], "#fff6d8");
}
function chain(P, a, b, sag, r) {
  const { f, l } = pen(P), n = Math.max(5, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r * 1.5)));
  for (let i = 1; i < n; i++) {
    const u = i / n, x = mix(a[0], b[0], u), y = mix(a[1], b[1], u) + 4 * sag * u * (1 - u), ry = i % 2 ? r * 0.72 : r * 0.42;
    f(circ(x, y, r, ry, 10), { col: BRASS.base, col2: BRASS.dark, grad: [x, y - ry, x, y + ry], hard: 0.7, ink: INK, inkW: 2 });
    l([[x - r * 0.45, y], [x + r * 0.45, y]], [0, ry * 0.55, 0], BRASS.deep);
  }
}
const brassEdge = (P, pts, w) => { const { l } = pen(P); l(pts, Array(3).fill(w + 4), INK); l(pts, Array(3).fill(w), BRASS.base); l(pts.map(([x, y, c]) => [x, y - w * 0.22, c]), [1, w * 0.3, 1], BRASS.lit); };

// ---- the bust --------------------------------------------------------------------------------------------------------------------------
function collarBack(P, o) {
  const { f, l } = pen(P), half = [[640, 318], [540, 316], [500, 292], [452, 236, 1], [446, 310], [452, 390], [474, 430], [640, 450]];
  f(both(half), { col: ROBE.dark, col2: ROBE.deep, grad: [640, 290, 640, 420], ink: INK, inkW: 3.2, tex: 0.35, rim: o.rim, rimW: 6, rimDir: [0.95, -0.2] });
  M.forEach((m) => { brassEdge(P, m([[454, 242], [492, 288], [538, 318]]), 6); l(m([[462, 280], [478, 340], [510, 380]]), [0, 3, 0], INK); });
}
const BODY = both([[640, 392], [560, 392], [512, 404], [420, 430], [340, 468], [288, 520], [256, 600], [228, 690], [196, 790], [176, 910, 1], [640, 920]]);
const CAPE = both([[640, 418], [556, 408], [470, 420], [380, 452], [314, 500], [270, 566], [248, 640, 1], [304, 618], [336, 668, 1], [398, 634], [446, 686, 1], [512, 646], [566, 700, 1], [610, 652], [640, 660]]);
function robeBust(P, o) {
  const { f, l } = pen(P), w = (i) => 2 * o.wind * Math.sin(o.t * 2.2 + i);
  f(BODY, { col: ROBE.base, col2: ROBE.dark, grad: [640, 560, 640, 880], ink: INK, inkW: 3.6, tex: 0.35, rim: o.rim, rimW: 9, rimDir: [0.9, -0.45] });
  M.forEach((m, s) => {
    for (const [q, i] of [[[[356, 650], [372, 720], [350, 800], [356, 910], [318, 910], [322, 780], [348, 700]], 0], [[[446, 690], [468, 770], [452, 910], [418, 910], [436, 790]], 1], [[[530, 680], [566, 760], [562, 910], [528, 910], [536, 780]], 2], [[[262, 660], [268, 740], [232, 860], [206, 860], [244, 740]], 3]]) {
      f(m(q.map(([x, y]) => [x + w(i), y])), { clip: BODY, col: ROBE.deep, a1: s ? 0.95 : 0.75 });
      l(m([[q[0][0], q[0][1]], [q[1][0] + 3, q[1][1]], [q[3][0] + 4, q[3][1]]]), [0, 3.4, 2], INK, { clip: BODY });
    }
    if (!s) for (const q of [[[300, 660], [308, 740], [284, 840]], [[402, 700], [408, 800], [392, 890]], [[496, 720], [504, 800], [496, 890]]]) l(q, [0, 9, 0], ROBE.lit, { clip: BODY });
  });
  f([[712, 380], [1100, 380], [1100, 930], [742, 930], [724, 720], [748, 640]], { clip: BODY, col: ROBE.deep, a1: 0.62 });
  // the capelet, and the shadow it throws
  f(CAPE.map(([x, y, c]) => [x, y + 20, c]), { clip: BODY, col: "#180f26", a1: 0.7, soft: 8 });
  f(CAPE, { col: ROBE.base, col2: ROBE.lit, grad: [720, 660, 420, 420], hard: 0.8, jag: 20, shade: ROBE.dark, shadeW: 26, light: [-0.5, -0.86], ink: INK, inkW: 3.6, tex: 0.35, rim: o.rim, rimW: 9, rimDir: [0.85, -0.5] });
  const on = { clip: CAPE };
  f([[726, 390], [770, 470], [738, 520], [790, 560], [760, 616], [800, 720], [1100, 720], [1100, 380]], { ...on, col: ROBE.deep, a1: 0.68 });
  M.forEach((m, s) => {
    for (const q of [[[500, 430], [470, 520], [450, 684], [488, 540], [530, 450]], [[420, 450], [360, 540], [338, 668], [382, 560], [446, 470]], [[330, 500], [290, 560], [260, 636], [316, 570], [350, 520]], [[560, 440], [552, 560], [566, 698], [590, 560]]]) f(m(q), { ...on, col: ROBE.dark, a1: s ? 1 : 0.8 });
    f(m([[512, 412], [420, 442], [340, 486], [380, 484], [450, 448]]), { ...on, col: s ? ROBE.base : "#b29cc2" });
    brassEdge(P, m([[250, 638], [284, 614], [304, 616]]), 8); brassEdge(P, m([[304, 618], [322, 646], [336, 664]]), 8); brassEdge(P, m([[338, 664], [372, 640], [398, 632]]), 8); brassEdge(P, m([[400, 636], [426, 664], [444, 682]]), 8); brassEdge(P, m([[448, 682], [480, 658], [512, 644]]), 8); brassEdge(P, m([[514, 648], [544, 678], [564, 696]]), 8); brassEdge(P, m([[568, 696], [590, 664], [610, 650]]), 8);
    // stitched inner line with little keyholes
    l(m([[290, 592], [340, 620], [398, 596], [446, 636], [512, 602], [566, 646], [600, 616]]), [1, 2.4, 2.4, 1], BRASS.dark, on);
    for (const [x, y] of [[352, 566], [458, 592], [552, 612]]) { const p = m([[x, y]])[0]; f(circ(p[0], p[1], 8), { col: BRASS.dark, ink: INK, inkW: 2 }); f([[p[0] - 3, p[1] + 2, 1], [p[0] - 6, p[1] + 18, 1], [p[0] + 6, p[1] + 18, 1], [p[0] + 3, p[1] + 2, 1]], { col: BRASS.dark, ink: INK, inkW: 2 }); f(circ(p[0], p[1], 2.6), { col: "#1a0c28" }); }
  });
  // the stole down the front
  const stole = [[604, 470, 1], [676, 470, 1], [696, 910, 1], [584, 910, 1]];
  f(stole, { col: ROBE.deep, col2: "#160d24", grad: [590, 600, 690, 600], hard: 0.9, ink: INK, inkW: 3, tex: 0.4 });
  for (const s of [-1, 1]) brassEdge(P, [[640 + s * 30, 472], [640 + s * 40, 690], [640 + s * 52, 906]], 7);
  clasp(P, 640, 706, 24); clasp(P, 640, 812, 24);
  l([[640, 736], [640, 782]], [4, 4], BRASS.base);
}
function collarFront(P, o) {
  const { f, l } = pen(P);
  const half = [[640, 420], [590, 412], [540, 388], [504, 352], [478, 298, 1], [462, 356], [462, 412], [486, 452], [548, 486], [640, 500]];
  const col = both(half);
  f(col.map(([x, y, c]) => [x, y + 14, c]), { col: "#180f26", a1: 0.6, soft: 8 });
  f(col, { col: ROBE.base, col2: ROBE.dark, grad: [500, 340, 760, 480], hard: 0.8, jag: 14, ink: INK, inkW: 3.4, tex: 0.35, rim: o.rim, rimW: 7, rimDir: [0.95, -0.2] });
  M.forEach((m, s) => {
    f(m([[478, 298], [508, 360], [544, 392], [590, 418], [640, 428], [640, 448], [560, 434], [506, 398], [482, 358]]), { clip: col, col: s ? ROBE.base : ROBE.lit, tex: 0.3 });
    brassEdge(P, m([[479, 302], [506, 356], [542, 388]]), 8); brassEdge(P, m([[543, 390], [590, 414], [640, 422]]), 8);
    l(m([[490, 420], [540, 456], [610, 470]]), [0, 3, 0], INK, { clip: col });
    l(m([[472, 380], [500, 430], [556, 462]]), [0, 2.4, 0], BRASS.dark, { clip: col });
  });
  chain(P, [592, 478], [688, 478], 34, 10);
  clasp(P, 578, 466, 27); clasp(P, 702, 466, 27);
}

// the right arm of the bust with the ring beside the head. lift raises it
function armBust(P, o) {
  const { lift = 0 } = o, grip = [mix(962, 972, lift), mix(590, 490, lift)], S = [800, 520], E = [mix(1090, 1100, lift), mix(720, 640, lift)];
  sleeve(P, S, E, [grip[0] + 20, grip[1] + 44], { w: 70, flare: 130, droop: 90, rim: o.rim, t: o.t });
  staff(P, { grip, ang: mix(0.04, 0.16, lift), above: mix(255, 205, lift), below: 460, R: 118, t: o.t, rim: o.rim, swing: 1 + o.burst * 2 });
  wrist(P, [grip[0] + 46, grip[1] + 54], [grip[0] + 14, grip[1] + 6], 24);
  fist(P, grip, mix(0.04, 0.16, lift), 1.35, 1);
}

// opts: t, expression ("calm" | "power" | "shout"), yaw, pitch, roll, grin, flame (0 = dark sockets), glow, rim, wind, burst, staff (show the ring), lift
export function bust(P, o0 = {}) {
  const o = opts(o0), breathe = 1.5 * Math.sin(o.t * 1.9), h = { ...o, dy: (o.dy ?? 0) + breathe };
  hairBack(P, h);
  collarBack(P, o);
  robeBust(P, o);
  face(P, h);
  collarFront(P, o);
  hairFront(P, h);
  if (o.staff) armBust(P, o);
}

// ---- the whole figure: hem at y 700, centre x 640, crown tip near y 70 ----------------------------------------------------------------
const HK = 0.43, onBody = (x, y) => [640 + (x - 640) * HK, 232 + (y - 396) * HK, HK];
// the shockwave off the floor throws the skirts out and up
const skirts = (o) => (x, y) => {
  const k = Math.min(1, Math.max(0, (y - 340) / 360)), s = (x - 640) / 190;
  return [x + (x - 640) * o.burst * 0.55 * k * k + o.wind * 5 * k * Math.sin(o.t * 2.1 + y * 0.016 + s), y - o.burst * 76 * k * k * Math.abs(s) + o.wind * 2 * k * Math.sin(o.t * 2.8 + x * 0.04)];
};
const HEM = [[462, 694, 1], [490, 672, 1], [512, 704, 1], [544, 682, 1], [566, 708, 1], [600, 690, 1], [622, 706], [640, 700]];
const ROBEF = both([[640, 228], [592, 230], [556, 250], [546, 300], [556, 380], [540, 450], [514, 540], [488, 620], ...HEM]);
const CAPEF = both([[640, 224], [592, 227], [546, 244], [514, 276], [498, 330, 1], [528, 316], [546, 354, 1], [574, 326], [598, 366, 1], [620, 338], [640, 352]]);

function bodyFull(P, o) {
  const { f, l } = pen(P);
  P.with(skirts(o), () => {
    // the dark lining that shows when the skirts lift
    f(both([[640, 360], [560, 400], [500, 560], [446, 690, 1], [520, 670], [640, 682]]), { col: ROBE.deep, ink: INK, inkW: 3 });
    f(ROBEF, { col: ROBE.base, col2: ROBE.dark, grad: [640, 420, 640, 710], ink: INK, inkW: 3.6, tex: 0.3, rim: o.rim, rimW: 8, rimDir: [0.95, -0.25] });
    const on = { clip: ROBEF };
    f([[668, 300], [700, 420], [684, 450], [708, 560], [694, 600], [720, 730], [960, 730], [960, 280]], { ...on, col: ROBE.deep, a1: 0.66 });
    // big folds: wedges that open toward the hem, lit ridges on the lamp side
    M.forEach((m, s) => {
      for (const q of [[[586, 390], [566, 520], [548, 700], [512, 710], [552, 540]], [[616, 400], [612, 540], [606, 710], [580, 710], [598, 540]], [[560, 372], [526, 490], [478, 690], [452, 690], [512, 500]]]) { f(m(q), { ...on, col: ROBE.deep, a1: s ? 1 : 0.72 }); l(m([q[0], q[1], q[2]]), [0, 3, 1.6], INK, on); }
      if (!s) { for (const q of [[[572, 420], [532, 540], [494, 690]], [[598, 430], [584, 560], [570, 700]], [[556, 290], [560, 340], [558, 376]]]) l(q, [0, 9, 1], ROBE.lit, on); }
    });
    brassEdge(P, [...HEM.slice(0, -1).map(([x, y]) => [x, y - 10, 1])], 5); brassEdge(P, flip(HEM.slice(0, -1).map(([x, y]) => [x, y - 10, 1])), 5);
    // stole
    const stole = [[618, 300, 1], [662, 300, 1], [678, 664, 1], [640, 690, 1], [602, 664, 1]];
    f(stole, { col: ROBE.deep, col2: "#180f28", grad: [600, 480, 680, 480], hard: 0.9, ink: INK, inkW: 2.6 });
    brassEdge(P, [[619, 302], [611, 480], [604, 662]], 4.6); brassEdge(P, [[661, 302], [669, 480], [676, 662]], 4.6); brassEdge(P, [[604, 662], [640, 688], [676, 662]], 4.6);
    for (const [y, r] of [[454, 13], [528, 14], [604, 16]]) clasp(P, 640, y, r);
    // belt and the small keys on it
    const belt = [[552, 372, 1], [640, 386], [728, 372, 1], [730, 394, 1], [640, 410], [550, 394, 1]];
    f(belt, { col: IRON.base, col2: IRON.deep, grad: [560, 370, 720, 410], hard: 0.6, ink: INK, inkW: 2.8 });
    brassEdge(P, [[553, 376], [640, 390], [727, 376]], 3.6);
    clasp(P, 640, 397, 17);
    for (const [x, len, i] of [[572, 82, 0], [590, 62, 1], [694, 68, 2], [712, 90, 3]]) key(P, [x, 402], Math.PI + 0.09 * Math.sin(o.t * 3 + i * 2) * o.wind + (x < 640 ? 0.12 : -0.12) * (1 + 3 * o.burst), len, { tip: "bit", base: true, w: 6, r: 12, side: i % 2 ? 1 : -1, rim: o.rim, mat: i % 2 ? { lit: BRASS.lit, dark: BRASS.dark } : IRON });
  });
}
function capeFull(P, o) {
  const { f } = pen(P), on = { clip: CAPEF };
  f(CAPEF.map(([x, y, c]) => [x, y + 13, c]), { clip: ROBEF, col: "#180f26", a1: 0.7, soft: 6 });
  f(CAPEF, { col: ROBE.base, col2: ROBE.lit, grad: [690, 360, 560, 230], hard: 0.8, jag: 12, shade: ROBE.dark, shadeW: 14, ink: INK, inkW: 3.4, tex: 0.3, rim: o.rim, rimW: 7, rimDir: [0.85, -0.5] });
  f([[672, 220], [686, 270], [668, 290], [690, 316], [680, 380], [800, 380], [800, 210]], { ...on, col: ROBE.deep, a1: 0.6 });
  M.forEach((m, s) => {
    for (const q of [[[580, 240], [560, 290], [546, 352], [576, 290], [600, 250]], [[540, 256], [514, 288], [500, 326], [532, 296]], [[612, 260], [604, 300], [599, 362], [620, 300]]]) f(m(q), { ...on, col: ROBE.dark, a1: s ? 1 : 0.8 });
    brassEdge(P, m([[500, 328], [516, 318], [528, 315]]), 4.6); brassEdge(P, m([[529, 316], [538, 336], [546, 351]]), 4.6); brassEdge(P, m([[547, 350], [560, 334], [574, 326]]), 4.6); brassEdge(P, m([[575, 328], [586, 346], [598, 363]]), 4.6); brassEdge(P, m([[600, 362], [608, 346], [620, 338]]), 4.6);
  });
}
function collarFull(P, o) {
  const { f } = pen(P), col = both([[640, 252], [612, 246], [586, 222], [566, 188, 1], [562, 232], [578, 262], [608, 276], [640, 282]]);
  f(col, { col: ROBE.base, col2: ROBE.dark, grad: [580, 200, 700, 280], hard: 0.8, ink: INK, inkW: 3, rim: o.rim, rimW: 5, rimDir: [0.95, -0.2] });
  M.forEach((m) => brassEdge(P, m([[568, 192], [586, 224], [612, 246]]), 4)); brassEdge(P, [[612, 246], [640, 252], [668, 246]], 4);
  chain(P, [622, 270], [658, 270], 16, 5);
  clasp(P, 615, 263, 13); clasp(P, 665, 263, 13);
}
// where the two hands and the ring are for a lift of 0 (planted at his side) .. 1 (raised, ready to strike)
export function pose(lift = 0, o = {}) {
  const k = lift, grip = [mix(826, 862, k), mix(392, 262, k)], ang = mix(0.015, 0.34, k), above = mix(214, 150, k), R = 72;
  const ringAt = [grip[0] + Math.sin(ang) * (above + R * 0.92), grip[1] - Math.cos(ang) * (above + R * 0.92)];
  const free = o.free ?? k;
  return { grip, ang, above, below: 310, R, ring: ringAt, hand: [mix(592, 428, free), mix(384, 300, free)], butt: [grip[0] - Math.sin(ang) * 310, grip[1] + Math.cos(ang) * 310] };
}
// opts: as bust, plus lift 0..1, burst 0..1 (skirts, hair and keys thrown by the strike), free 0..1 (the other hand thrown out; follows lift)
export function full(P, o0 = {}) {
  const o = opts(o0), lift = o.lift ?? (o.expression === "power" ? 1 : 0), p = pose(lift, o), free = o.free ?? lift;
  const h = { ...o, wind: o.wind * 1.4 };
  P.with(onBody, () => hairBack(P, h));
  bodyFull(P, o);
  capeFull(P, o);
  const E1 = [mix(530, 494, free), mix(352, 306, free)], w1 = p.hand;
  sleeve(P, [566, 262], E1, [w1[0] + mix(-6, 16, free), w1[1] + mix(0, 6, free)], { w: 24, flare: mix(44, 54, free), droop: mix(30, 70, free), rim: o.rim, t: o.t + 2 });
  if (free > 0.5) { wrist(P, [w1[0] + 30, w1[1] + 6], w1, 11); palm(P, w1, -1.05, 0.62, -1); }
  else { wrist(P, [w1[0] - 30, w1[1] - 4], w1, 9); key(P, [w1[0] + 5, w1[1] + 6], 0.12, 72, { tip: "bit", base: true, w: 7, r: 14, rim: o.rim, mat: { lit: BRASS.lit, dark: BRASS.dark } }); fist(P, [w1[0] + 3, w1[1] - 8], 0.12, 0.44, -1); }
  P.with(onBody, () => { face(P, h); });
  collarFull(P, o);
  P.with(onBody, () => hairFront(P, h));
  // the bell arm and the ring
  const E = [mix(772, 782, lift), mix(380, 318, lift)];
  sleeve(P, [708, 260], E, [p.grip[0] - mix(12, 22, lift), p.grip[1] + mix(10, 12, lift)], { w: 30, flare: 74, droop: mix(40, 92, lift), rim: o.rim, t: o.t });
  staff(P, { grip: p.grip, ang: p.ang, above: p.above, below: p.below, R: p.R, t: o.t, rim: o.rim, swing: 1 + o.burst * 2 });
  wrist(P, [p.grip[0] - 34, p.grip[1] + mix(2, 22, lift)], p.grip, 12);
  fist(P, p.grip, p.ang, 0.56, 1);
}

// flat shapes of the standing figure (lift 0), in full()'s coordinates
const crownTips = CROWN.map(([x, y, a, len]) => onBody(x + Math.sin(a) * len, y + 12 - Math.cos(a) * len));
export const SILHOUETTE = [
  ROBEF, CAPEF,
  [onBody(506, 180), ...[5, 3, 1, 0, 2, 4, 6].flatMap((i) => { const [x, y, a] = CROWN[i]; return [[...crownTips[i].slice(0, 2), 1], onBody(x + Math.sin(a) * 40 + 14, y - Math.cos(a) * 20 + 10)]; }), onBody(774, 180), onBody(800, 420), onBody(850, 560), onBody(640, 440), onBody(430, 560), onBody(480, 420)].map((q) => [q[0], q[1], q[2] === 1 ? 1 : 0]),
  [[821, 150, 1], [833, 150, 1], [831, 700, 1], [819, 700, 1]],
  circ(829, 112, 74, 74, 24),
];
