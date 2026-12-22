// Beacon's head (the shared seal under a sou'wester pushed back, a swept ginger forelock, heavy brows, a clipped moustache), and
// first what every Beacon drawing shares: the palette, a painter whose ink follows the drawing's scale, Ben-Day dots.
import { CX, both, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#0b0d22";
export const NAVY = { lit: "#3f5cb8", base: "#22347c", dark: "#141d4c", deep: "#0b1030" };
export const YEL = { hi: "#fff48a", base: "#ffcf12", shade: "#e08a00", deep: "#9a5200" };
export const GINGER = { hi: "#ffb04a", base: "#e06618", shade: "#9a3608", deep: "#5c1c06" };
export const HIDE = { lit: "#b3adae", base: "#8b858a", shade: "#5c5760", deep: "#3a3642" };
export const BRASS = { hi: "#ffe9a0", base: "#d89c28", shade: "#8a5a10", deep: "#4a2e08" };
export const SUN = "#fff3b0";

// painter.js scales line widths through a transform but not a fill's ink, rim or shade: this does, so a small figure is not all outline
export function inked(P, k) {
  if (Math.abs(k - 1) < 0.01) return P;
  const ik = k ** 0.75, step = Math.min(18, Math.max(3, 4 / k)), Q = Object.create(P);
  Q.fill = (pts, o = {}) => P.fill(pts, { step, ...o, inkW: (o.inkW ?? 0) * ik, rimW: (o.rimW ?? 4) * ik, shadeW: (o.shadeW ?? 10) * ik, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(1, ik), jag: (o.jag ?? 0) * k, clipSoft: (o.clipSoft ?? 0) * k });
  Q.line = (pts, w, col, o = {}) => P.line(pts, w, col, { step, ...o, soft: (o.soft ?? 0) * k, wob: (o.wob ?? 0.8) * Math.min(1, ik) });
  Q.with = (fn, draw) => P.with(fn, draw);
  return Q;
}

export const inside = (poly, x, y) => poly.reduce((s, a, i) => { const b = poly[(i + poly.length - 1) % poly.length]; return a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0] ? !s : s; }, false);
// halftone inside a polygon: dot size grows along from → to. No clip, so it costs a few points a dot
export function dots(P, poly, { from, to, pitch = 14, r = 5, col = INK, a1 = 1, z = 0 }) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]), dx = to[0] - from[0], dy = to[1] - from[1], L = dx * dx + dy * dy;
  for (let j = 0, y = Math.min(...ys); y < Math.max(...ys); y += pitch * 0.87, j++) for (let x = Math.min(...xs) + (j % 2) * pitch * 0.5; x < Math.max(...xs); x += pitch) {
    const u = Math.min(1, ((x - from[0]) * dx + (y - from[1]) * dy) / L), s = r * u;
    if (s > 0.9 && inside(poly, x, y)) P.fill([[x - s, y], [x, y - s], [x + s, y], [x, y + s]], { col, a1, z, step: 3, wob: 0 });
  }
}
// a four-point comic glint
export function glint(P, x, y, r, col = [2.2, 2.1, 1.7], z = 0) {
  if (r < 1) return;
  P.fill([[x, y - r, 1], [x + r * 0.13, y - r * 0.13], [x + r, y, 1], [x + r * 0.13, y + r * 0.13], [x, y + r, 1], [x - r * 0.13, y + r * 0.13], [x - r, y, 1], [x - r * 0.13, y - r * 0.13]], { col, z, wob: 0 });
}
export const ring = (x, y, rx, ry = rx, n = 16, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * 6.28319; return [x + rx * Math.cos(a), y + ry * Math.sin(a)]; });

// ---- the head ----
export const EXPRESSIONS = {
  calm: { open: 0.9, grin: 0.35, lift: -13, glow: 0.45, squint: 0.8, shout: 0 },
  power: { open: 1, grin: 1, lift: -2, glow: 1.3, squint: 0.3, shout: 0 },
  shout: { open: 1, grin: 1, lift: 5, glow: 1.7, squint: 0, shout: 1 },
};
const same = (p) => p;

// ---- the hat: pushed back, so the crown stands behind, the front brim flips up over the brow and the long back brim flares wide
const BACK = both([[640, 40], [566, 50], [512, 92], [482, 160], [466, 232], [436, 290], [388, 330], [340, 346, 1], [352, 374], [408, 392], [470, 378], [530, 330], [640, 300]]);
const CROWN = both([[640, -60], [574, -52], [524, -22], [500, 28], [500, 96], [640, 106]]);
const FLIP = [[424, 164, 1], [436, 100], [480, 46], [552, 6], [640, -8], [728, 6], [800, 46], [844, 100], [856, 164, 1], [810, 124], [736, 88], [640, 76], [544, 88], [470, 124]];
function hat(P, { rim }) {
  P.fill(BACK, { z: -46, col: YEL.shade, col2: "#b56800", grad: [640, 200, 640, 380], hard: 0.6, jag: 8, ink: INK, inkW: 5.5, inkV: 0.5, tex: 0.22, rim, rimW: 7, rimDir: [0.9, -0.45] });
  for (const m of [same, flip]) {
    // inner shadow of the back brim, its stitched rows and the lit lip along the bottom
    P.fill(m([[560, 80], [516, 140], [504, 240], [470, 310], [420, 346], [480, 356], [540, 310], [600, 200]]), { z: -44, clip: BACK, col: "#7a3f00" });
    for (const [d, c] of [[0, "#6a3600"], [17, "#6a3600"]]) P.line(m([[500 - d, 118 + d], [478 - d, 196 + d], [456 - d, 270 + d], [416 - d, 322 + d], [356, 356 + d * 0.7]]), [1.5, 3.4, 3.4, 2.6, 0], c, { z: -42, clip: BACK });
    P.line(m([[488, 150], [468, 232], [438, 292], [390, 334], [346, 350]]), [3, 9, 11, 12, 6], m === same ? YEL.hi : YEL.base, { z: -40, clip: BACK });
  }
  P.fill(CROWN, { z: -52, col: YEL.base, ink: INK, inkW: 5.5, shade: YEL.shade, shadeW: 42, rim, rimW: 6 });
  const on = { z: -52, clip: CROWN };
  for (const m of [same, flip]) { P.line(m([[606, -55], [572, -16], [560, 40]]), [0, 4.6, 2], YEL.deep, on); P.line(m([[596, -48], [560, -14], [549, 38]]), [0, 2.6, 0], YEL.hi, on); }
  P.fill([[512, 24], [534, -18], [580, -46], [606, -50], [564, -20], [536, 24]], { ...on, col: YEL.hi });
}
// the flipped front brim sits over the brow and in front of the crown
function brim(P, { rim }) {
  P.fill(FLIP, { z: -2, col: YEL.base, ink: INK, inkW: 6, inkV: 0.5, shade: YEL.shade, shadeW: 22, light: [0, -1], tex: 0.2, rim, rimW: 6, rimDir: [0.8, -0.6] });
  P.line([[446, 130], [492, 68], [556, 28], [640, 16], [724, 28], [788, 68], [834, 130]], [1.5, 3, 3.4, 3.4, 3.4, 3, 1.5], YEL.deep, { z: -2 });
  P.line([[438, 144], [478, 66], [550, 18], [640, 4], [730, 18], [802, 66], [842, 144]], [0, 8, 10, 10, 9, 7, 0], YEL.hi, { z: -2, clip: FLIP });
  P.line([[478, 122], [544, 84], [640, 72], [736, 84], [802, 122]], [0, 8, 10, 8, 0], "#8a4a00", { z: -2 });
}
// strap ends with brass toggles, flicked by the gale
function straps(P, { t }) {
  for (const [m, d] of [[same, -1], [flip, 1]]) {
    const sw = 10 * Math.sin(t * 6 + d), q = m([[496, 316], [482, 368], [458 + d * sw * 0.6, 404], [446 + d * sw * 1.6, 446]]);
    P.line(q, [14, 12, 11, 9], INK, { z: -10 }); P.line(q, [8, 7, 6, 4], NAVY.lit, { z: -10 });
    const e = q[3];
    P.fill([[e[0] - 9, e[1] - 4], [e[0] + 9, e[1] - 4], [e[0] + 7, e[1] + 26], [e[0] - 7, e[1] + 26]], { z: -10, col: BRASS.base, ink: INK, inkW: 3, shade: BRASS.shade, shadeW: 9 });
  }
}

// ---- the forelock: one mass, swept by the gale to the right, not a row of beads
function forelock(P, { t, wind }) {
  const s = (i, k) => k * wind * (6 * Math.sin(t * 7 + i * 1.7) + 3 * Math.sin(t * 13 + i));
  const q = [[552, 112, 1], [556, 86], [600, 72], [680, 70], [756, 80], [812, 76], [886 + s(1, 1.2), 52 + s(2, 0.8), 1], [850, 94], [930 + s(3, 1.6), 106 + s(4, 1), 1], [858, 122], [890 + s(5, 1.2), 166 + s(6, 0.8), 1], [820, 138], [772, 122], [750 + s(7, 0.4), 156, 1], [716, 118], [682, 124], [652 + s(8, 0.4), 158, 1], [636, 118], [604, 112], [568, 146, 1]];
  P.fill(q, { z: 12, col: GINGER.base, ink: INK, inkW: 4, inkV: 0.6, shade: GINGER.shade, shadeW: 20, light: [-0.3, -0.95], tex: 0.3 });
  const on = { z: 12, clip: q };
  P.fill([[590, 118], [660, 102], [740, 100], [800, 106], [930, 108], [856, 122], [890, 166], [812, 130], [760, 118], [750, 156], [716, 110], [672, 118], [652, 158], [634, 110]], { ...on, col: GINGER.shade });
  P.fill([[566, 96], [610, 78], [690, 76], [770, 84], [886, 56], [812, 92], [720, 90], [640, 90], [590, 102]], { ...on, col: GINGER.hi });
  for (const [a, b, c] of [[[580, 122], [586, 92], [634, 82]], [[640, 130], [640, 96], [700, 84]], [[690, 108], [748, 98], [850, 96]], [[724, 106], [810, 110], [880, 156]], [[700, 106], [736, 118], [750, 146]]]) P.line([a, b, c], [0, 3.6, 0], GINGER.deep, on);
  for (const [a, b, c] of [[[600, 108], [632, 84], [690, 82]], [[716, 92], [790, 94], [900, 104]]]) P.line([a, b, c], [0, 2.8, 0], GINGER.hi, on);
  for (let i = 0; i < 4; i++) { const y = 58 + i * 30, x = 828 + 30 * hash(i) + (i % 2) * 20; P.line([[x - 40, y + 18], [x, y + 4], [x + 40 + s(i, 1.4), y + 8 + s(i + 4, 0.8)]], [4, 2.8, 0], GINGER.shade, { z: 12 }); }
}

function brows(P, lift) {
  for (const m of [same, flip]) {
    const L = lift, o = -L * 0.5;
    const q = [[522, 158 + o, 1], [534, 148 + o], [544, 153 + o, 1], [556, 145 + o], [566, 156 + o, 1], [582, 155], [603, 169 + L], [630, 191 + L, 1], [608, 191 + L], [586, 181 + L * 0.7], [560, 170 + o * 0.3], [538, 167 + o]];
    const pts = m(q);
    P.fill(pts, { z: 18, col: GINGER.base, ink: INK, inkW: 3.4, shade: GINGER.shade, shadeW: 11, light: [0, -1] });
    for (const [a, b] of [[[534, 160 + o], [550, 151 + o]], [[550, 164 + o], [570, 157 + o]], [[572, 170 + L * 0.4], [590, 164 + L * 0.5]], [[592, 181 + L], [608, 176 + L]]]) P.line(m([a, b]), [2.6, 0], GINGER.deep, { z: 18, clip: pts });
    P.line(m([[530, 156 + o], [566, 158], [600, 175 + L]]), [0, 3, 0], GINGER.hi, { z: 18, clip: pts });
  }
}

// ---- mouths: blunt square teeth and turned-up corners, because the seal's own fangs read as a villain's
const teeth = { z: 25, col: "#fffaec", ink: INK, inkW: 2.6, shade: "#c3bbcc", shadeW: 9, light: [0, -1] };
function grinMouth(P, k) {
  const d = (y) => 288 + (y - 288) * (0.55 + 0.45 * k);
  const lip = [[536, 270, 1], [568, 291], [604, 298], [640, 293]];
  const maw = [...lip, ...flip(lip).reverse().slice(1), ...[[724, 302], [700, 328], [672, 345], [640, 350], [608, 345], [580, 328], [556, 302]].map(([x, y]) => [x, d(y)])];
  P.fill(maw, { z: 24, col: "#3a0a1e", ink: INK, inkW: 5.5, inkV: 0.4 });
  P.fill([[590, 360], [596, d(330)], [620, d(322)], [640, d(328)], [660, d(322)], [684, d(330)], [690, 360]], { z: 24, clip: maw, col: "#e4586c", shade: "#a32448", shadeW: 10 });
  P.fill([[556, 262], [724, 262], [716, 290], [692, d(314)], [640, d(318)], [588, d(314)], [564, 290]], { ...teeth, clip: maw });
  P.fill([[562, d(322)], [600, d(336)], [640, d(339)], [680, d(336)], [718, d(322)], [700, 370], [580, 370]], { ...teeth, z: 24, clip: maw });
  for (const x of [574, 596, 619, 640, 661, 684, 706]) P.line([[x, 285], [x, d(317)]], [0.8, 2, 0.8], "#8a7290", { z: 25, clip: maw });
  for (const x of [596, 618, 640, 662, 684]) P.line([[x, d(330)], [x, d(346)]], [1.8, 0.8], "#8a7290", { z: 25, clip: maw });
  for (const m of [same, flip]) P.line(m([[540, 259], [532, 267], [532, 277]]), [0, 3.4, 0], INK, { z: 14 });
}
function shoutMouth(P) {
  const lip = [[550, 276, 1], [584, 296], [614, 300], [640, 293]];
  const maw = [...lip, ...flip(lip).reverse().slice(1), [718, 316], [700, 350], [670, 372], [640, 378], [610, 372], [580, 350], [562, 316]];
  P.fill(maw, { z: 24, col: "#33071a", ink: INK, inkW: 6, inkV: 0.4 });
  P.fill([[598, 384], [590, 352], [610, 336], [632, 340], [640, 346], [648, 340], [670, 336], [690, 352], [682, 384]], { z: 24, clip: maw, col: "#e4586c", shade: "#a32448", shadeW: 12, ink: INK, inkW: 2.4 });
  P.line([[640, 346], [640, 366]], [2.4, 0], "#8a1a38", { z: 24, clip: maw });
  P.fill([[540, 265], [740, 265], [712, 299], [680, 308], [640, 312], [600, 308], [568, 299]], { ...teeth, clip: maw });
  for (const x of [580, 600, 620, 640, 660, 680, 700]) P.line([[x, 285], [x, 310]], [0.8, 2, 0.8], "#8a7290", { z: 25, clip: maw });
  P.fill([[576, 348], [604, 360], [640, 364], [676, 360], [704, 348], [696, 384], [584, 384]], { ...teeth, z: 24, clip: maw });
  for (const x of [620, 640, 660]) P.line([[x, 364], [x, 380]], [1.8, 0.8], "#8a7290", { z: 25, clip: maw });
  P.line([[606, 390], [640, 394], [674, 390]], [0, 3.6, 0], INK, { z: 16 });
}
// the cheeks push up under the eyes: what makes the grin reach them
function smileLids(P, k) {
  if (k <= 0) return;
  for (const m of [same, flip]) {
    const top = 228 - 30 * k, q = m([[536, top - 14], [560, top - 7], [586, top + 3], [608, 214], [604, 228], [570, 232], [538, 214]]);
    P.fill(q, { z: 15, col: "#827d81", tex: 0.3 });
    P.line(m([[534, top - 16], [560, top - 8], [586, top + 2], [611, 214]]), [0, 4.6, 4, 0], INK, { z: 15 });
  }
}

// clipped short and square: a brush, not handlebars
function moustache(P, { t, shout }) {
  const lift = shout * 6;
  for (const m of [same, flip]) {
    const q = m([[642, 272, 1], [624, 265], [600, 264], [574, 270], [550, 280 - lift], [532, 292 - lift, 1], [536, 309 - lift, 1], [549, 304 - lift], [556, 310 - lift, 1], [568, 300 - lift * 0.6], [580, 305 - lift * 0.5, 1], [592, 297], [606, 302, 1], [618, 294], [630, 298, 1], [642, 288, 1]]);
    P.fill(q, { z: 33, col: GINGER.base, ink: INK, inkW: 3, inkV: 0.5, shade: GINGER.shade, shadeW: 14, light: [0, -1], tex: 0.25 });
    for (let i = 0; i < 17; i++) { const u = i / 16, x = 636 - 96 * u, y = 270 + 16 * u * u - lift * u * u, sw = 0.8 * Math.sin(t * 5 + i); P.line(m([[x, y], [x - 7 - 3 * u + sw, y + 12], [x - 13 - 6 * u + sw, y + 24 + 2 * hash(i)]]), [0, 2.4, 0], i % 3 ? GINGER.deep : GINGER.hi, { z: 34, clip: q }); }
    P.line(m([[632, 270], [600, 268], [568, 277 - lift * 0.4]]), [0, 3.6, 0], GINGER.hi, { z: 34, clip: q });
  }
}

// options: t, yaw, pitch, roll, dx, dy, expr ("calm" | "power" | "shout"), glow, rim, wind, look
export function head(P, o = {}) {
  const e = EXPRESSIONS[o.expr ?? "power"], { t = 0, wind = 1, rim } = o, glow = o.glow ?? e.glow;
  P.with(turn(o), () => {
    hat(P, { rim });
    straps(P, { t });
    sealHead(P, { t, open: o.open ?? e.open, grin: 0, glow, four: false, look: o.look, brow: e.lift * 0.5 - 3, rim, pal: { eye: "#2b8cf0", eyeDark: "#061648", eyeHot: [0.55, 1.35, 2.1], nose: "#2e2c3c" } });
    for (const m of [same, flip]) P.line(m([[528, 118], [510, 160], [503, 205]]), [0, 4, 0], INK, { z: -2 });
    for (const m of [same, flip]) P.fill(m(ring(562, 238, 34, 17)), { z: 12, col: "#b3adae", a1: 0.55, soft: 11 });
    brim(P, { rim });
    forelock(P, { t, wind });
    smileLids(P, e.squint);
    brows(P, e.lift);
    if (e.shout) shoutMouth(P); else grinMouth(P, o.grin ?? e.grin);
    moustache(P, { t, shout: e.shout });
    if (glow > 1) { glint(P, 684, 300, 18 * Math.min(1, glow - 0.6), undefined, 36); glint(P, 589, 192, 6, undefined, 20); }
  });
}
// hat, forelock and jaw as flat shapes
export const HEAD_SHAPES = [BACK, CROWN, FLIP, both([[640, 90], [550, 110], [505, 210], [505, 320], [470, 470], [640, 480]]), [[552, 112], [640, 60], [812, 76], [886, 52], [850, 94], [930, 106], [858, 122], [890, 166], [772, 122]]];
export { turn };
