// Beacon's head (the shared seal in the pup's white coat and dark eyes, under a sou'wester pushed back, a clipped moustache), and
// first what every Beacon drawing shares: the palette, a painter whose ink follows the drawing's scale, Ben-Day dots.
import { CX, both, flip, hash, sealHead, turn } from "./seal-head.js";

export const INK = "#0b0d22";
export const NAVY = { lit: "#3f5cb8", base: "#22347c", dark: "#141d4c", deep: "#0b1030" };
export const YEL = { hi: "#fff48a", base: "#ffcf12", shade: "#e08a00", deep: "#9a5200" };
export const GINGER = { hi: "#ffb04a", base: "#e06618", shade: "#9a3608", deep: "#5c1c06" };
// the pup's own white coat, lavender in shade, so the hero is visibly the same animal
export const HIDE = { lit: "#ffffff", base: "#eeebf2", shade: "#bfbfdc", deep: "#8c89b2" };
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
  calm: { open: 0.85, lift: -8, glow: 0.45, squint: 0.8, fierce: 0, mouth: "grin" },
  power: { open: 1, lift: -4, glow: 1.3, squint: 0.35, fierce: 0, mouth: "grin" },
  warm: { open: 1, lift: -10, glow: 1.4, squint: 0.75, fierce: 0, mouth: "grin" },
  cheer: { open: 1, lift: -12, glow: 1.6, squint: 0.5, fierce: 0, mouth: "open" },
  fierce: { open: 1, lift: 10, glow: 1.6, squint: 0, fierce: 1, mouth: "grit" },
  shout: { open: 1, lift: 10, glow: 1.7, squint: 0, fierce: 1, mouth: "shout" },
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

// the pup's eyes grown up: big, dark, no white at all; the lower lid curves up to smile, the upper one comes down to fight
const EYE = [578, 203];
const oval = (x, y, rx, ry, n = 24) => ring(x, y, rx, ry, n);
function eyes(P, { open, glow, fierce, squint, look = [0, 0], reflect }) {
  for (const [m, d] of [[same, 1], [flip, -1]]) {
    // fur over the shared slit eyes and their angry folds, then the soft shade of a socket
    P.fill(m([[520, 166], [552, 148], [596, 156], [626, 188], [632, 220], [610, 248], [560, 252], [528, 232]]), { z: 14, col: HIDE.base, soft: 7, tex: 0.25 });
    P.fill(m(oval(EYE[0], EYE[1], 40, 41, 16)), { z: 14, col: HIDE.shade, a1: 0.45, soft: 10 });
    const cx = m([EYE])[0][0] + look[0], cy = EYE[1] + look[1];
    if (open < 0.12) { P.line(m([[546, 214], [562, 196], [579, 190], [596, 196], [610, 214]]), [1, 9, 11, 9, 1], INK, { z: 16 }); continue; }
    const ry = 33 * Math.min(1, open), q = oval(cx, cy, 28, ry), on = { z: 16, clip: q, wob: 0 };
    P.fill(q, { z: 16, col: "#1a1026", ink: INK, inkW: 5, inkV: 0.3, wob: 0.3 });
    P.fill(oval(cx, cy + ry * 0.45, 24, ry * 0.55), { ...on, col: "#4a2c52", soft: 6 });
    // the lamp's warm light caught low in the eye
    P.fill(oval(cx + 3, cy + ry * 0.66, 17, ry * 0.2), { ...on, col: [1.15 * glow, 0.72 * glow, 0.22 * glow], soft: 4 });
    if (reflect) sign(P, cx + d * 9, cy + 6, d > 0 ? "a" : "b", q);
    P.fill(oval(cx - 9, cy - ry * 0.34, 10, 11), { ...on, col: [2.3, 2.3, 2.2] });
    P.fill(oval(cx + 11, cy + ry * 0.24, 4.5, 5), { ...on, col: [2.2, 2.0, 1.6] });
    if (fierce > 0.02) {
      const lid = m([[540, 148], [624, 148], [620, 172 + 30 * fierce], [592, 178 + 16 * fierce], [546, 168 + 2 * fierce]]);
      P.fill(lid, { z: 16, clip: q, col: HIDE.base });
      P.line(m([[546, 170 + 2 * fierce], [590, 178 + 17 * fierce], [612, 172 + 30 * fierce]]), [4, 10, 7], INK, { z: 17 });
    } else P.line(m([[548, 190], [560, 172], [580, 166], [600, 173], [609, 188]]), [0, 6, 7, 6, 0], INK, { z: 17 });
    if (squint > 0.02) {
      const y = 246 - 34 * squint, lid = m([[536, y + 10], [556, y], [578, y - 6], [600, y], [620, y + 10], [620, 262], [536, 262]]);
      P.fill(lid, { z: 16, col: HIDE.base });
      P.line(m([[546, y + 4], [562, y - 3], [578, y - 7], [595, y - 3], [611, y + 5]]), [1, 6, 7, 6, 1], INK, { z: 17 });
    }
    if (glow > 1) P.fill(oval(cx, cy, 44, 40), { z: 17, col: [1.2, 0.75, 0.2], a1: 0.1 * (glow - 1), add: 1, soft: 24, wob: 0 });
    P.fill(m(oval(538, 250, 24, 12, 16)), { z: 18, col: "#ff8fae", a1: 0.45, soft: 8 });
  }
}
// the answer mirrored in the eye, squashed to the ball of it
function sign(P, x, y, kind, clip) {
  const c = kind === "a" ? "#ff2f8e" : "#9cff2a", o = { z: 16, clip, wob: 0 };
  P.fill(ring(x, y, 11, 13, 20), { ...o, col: c, a1: 0.85 });
  const q = kind === "a" ? [[x, y - 9, 1], [x + 2, y - 2, 1], [x + 7, y, 1], [x + 2, y + 2, 1], [x, y + 9, 1], [x - 2, y + 2, 1], [x - 7, y, 1], [x - 2, y - 2, 1]] : [[x + 4, y - 8, 1], [x - 4, y - 6], [x - 8, y], [x - 4, y + 6], [x + 4, y + 8, 1], [x - 2, y + 3], [x - 3, y], [x - 2, y - 3]];
  P.fill(q, { ...o, col: "#ffffff", a1: 0.85 });
}
// short pale tufts: high and round at rest, the inner ends come down to fight
function brows(P, lift) {
  for (const m of [same, flip]) {
    const o = -Math.max(0, lift) * 0.4, q = m([[538, 158 + o, 1], [556, 142 + o], [582, 138 + o * 0.3 + lift * 0.3], [606, 150 + lift], [612, 162 + lift, 1], [586, 154 + lift * 0.6], [560, 154 + o * 0.6]]);
    P.fill(q, { z: 18, col: HIDE.lit, ink: INK, inkW: 4, shade: HIDE.shade, shadeW: 9, light: [0, -1] });
  }
}

// a broad white muzzle, wider than the shared one, and its own nose on top
function muzzle(P) {
  for (const m of [same, flip]) {
    const q = m([[642, 252], [612, 244], [578, 252], [552, 272], [546, 296], [562, 316], [594, 324], [626, 316], [642, 300]]);
    P.fill(q, { z: 26, col: "#ffffff", ink: INK, inkW: 3.4, inkV: 0.6, shade: HIDE.shade, shadeW: 18, light: [0, -1] });
    for (const [x, y] of [[566, 280], [582, 272], [600, 270], [572, 296], [590, 290], [610, 288]]) P.fill(m(ring(x, y, 2.6, 2.6, 8)), { z: 30, col: HIDE.deep, wob: 0 });
  }
  P.line([[640, 266], [640, 302]], [4, 3], INK, { z: 30 });
  const nose = [[614, 240], [640, 232], [666, 240], [662, 254], [648, 266], [640, 270], [632, 266], [618, 254]];
  P.fill(nose, { z: 40, col: "#23202e", ink: INK, inkW: 3.4 });
  P.fill(ring(628, 243, 9, 4.5, 14), { z: 40, col: "#c9c8e0", wob: 0 });
}
const teeth = { z: 25, col: "#fffdf6", ink: INK, inkW: 4, shade: "#cfc8e0", shadeW: 9, light: [0, -1] };
const MOUTH = {
  // closed teeth, corners right up
  grin(P) {
    const q = [[550, 296, 1], [590, 312], [640, 316], [690, 312], [730, 296, 1], [712, 334], [678, 356], [640, 362], [602, 356], [568, 334]];
    P.fill(q, { ...teeth, z: 22, inkW: 6 });
    P.line([[560, 312], [598, 334], [640, 338], [682, 334], [720, 312]], [1, 4, 4.5, 4, 1], INK, { z: 23, clip: q });
    for (const x of [608, 640, 672]) P.line([[x, 318], [x, 358]], [1.6, 1.6], "#8a84a8", { z: 23, clip: q });
    for (const m of [same, flip]) P.line(m([[554, 288], [545, 298], [546, 309]]), [0, 4.6, 0], INK, { z: 22 });
  },
  open(P) {
    const q = [[554, 298, 1], [596, 312], [640, 314], [684, 312], [726, 298, 1], [712, 342], [680, 374], [640, 384], [600, 374], [568, 342]];
    P.fill(q, { z: 22, col: "#3a0a1e", ink: INK, inkW: 6 });
    P.fill([[596, 390], [606, 352], [640, 346], [674, 352], [684, 390]], { z: 22, clip: q, col: "#ff6c86", shade: "#b82c54", shadeW: 10 });
    for (const m of [same, flip]) P.fill(m([[584, 302, 1], [608, 306, 1], [595, 332, 1]]), { ...teeth, z: 23, clip: q });
  },
  shout(P) {
    const q = [[560, 296, 1], [600, 310], [640, 306], [680, 310], [720, 296, 1], [714, 356], [682, 392], [640, 402], [598, 392], [566, 356]];
    P.fill(q, { z: 22, col: "#2e0618", ink: INK, inkW: 7 });
    P.fill([[590, 410], [604, 362], [640, 356], [676, 362], [690, 410]], { z: 22, clip: q, col: "#ff6c86", shade: "#b82c54", shadeW: 12 });
    for (const m of [same, flip]) { P.fill(m([[580, 298, 1], [606, 306, 1], [593, 340, 1]]), { ...teeth, z: 23, clip: q }); P.fill(m([[592, 396, 1], [616, 398, 1], [604, 368, 1]]), { ...teeth, z: 23, clip: q }); }
  },
  grit(P) {
    const q = [[556, 322, 1], [592, 306], [640, 312], [688, 306], [724, 322, 1], [704, 346], [640, 340], [576, 346]];
    P.fill(q, { ...teeth, z: 22, inkW: 6 });
    P.line([[560, 324], [640, 326], [720, 324]], [3, 4, 3], INK, { z: 23, clip: q });
    for (let x = 584; x <= 700; x += 28) P.line([[x, 300], [x, 350]], [3, 3], INK, { z: 23, clip: q });
  },
};

// clipped short and square: a brush, not handlebars
export function moustache(P, { t, shout, blow = 0 }) {
  const lift = shout * 6 + blow * (22 + 8 * Math.sin(t * 30));
  for (const m of [same, flip]) {
    const q = m([[642, 272, 1], [624, 265], [600, 264], [574, 270], [550, 280 - lift], [524, 290 - lift, 1], [534, 310 - lift, 1], [548, 304 - lift], [556, 311 - lift, 1], [568, 300 - lift * 0.6], [580, 306 - lift * 0.5, 1], [592, 297], [606, 302, 1], [618, 294], [630, 298, 1], [642, 288, 1]]);
    P.fill(q, { z: 33, col: GINGER.base, ink: INK, inkW: 3.6, inkV: 0.5, shade: GINGER.shade, shadeW: 14, light: [0, -1], tex: 0.25 });
    for (let i = 0; i < 17; i++) { const u = i / 16, x = 636 - 96 * u, y = 270 + 16 * u * u - lift * u * u, sw = 0.8 * Math.sin(t * 5 + i); P.line(m([[x, y], [x - 7 - 3 * u + sw, y + 12], [x - 13 - 6 * u + sw, y + 24 + 2 * hash(i)]]), [0, 2.4, 0], i % 3 ? GINGER.deep : GINGER.hi, { z: 34, clip: q }); }
    P.line(m([[632, 270], [600, 268], [568, 277 - lift * 0.4]]), [0, 3.6, 0], GINGER.hi, { z: 34, clip: q });
  }
}

// the same head for a figure a few dozen pixels high: round, two big glossy eyes, the moustache and one mouth line
function small(P, e, { rim }) {
  hat(P, { rim });
  P.fill(ring(640, 244, 148, 146, 28), { col: HIDE.base, shade: HIDE.shade, shadeW: 40, rim, rimW: 14 });
  brim(P, { rim });
  const loud = e.mouth === "shout" || e.mouth === "open";
  for (const m of [same, flip]) {
    if (e.squint > 0.6 || e.open < 0.5) P.line(m([[532, 218], [552, 186], [578, 176], [604, 186], [622, 218]]), [6, 22, 28, 22, 6], INK);
    else { const [x] = m([[576, 0]])[0]; P.fill(ring(x, 204, 42, 50, 20), { col: "#140c1c", wob: 0 }); P.fill(ring(x - 13, 186, 17, 18, 12), { col: [2.3, 2.3, 2.2], wob: 0 }); P.fill(ring(x + 14, 224, 8, 9, 10), { col: [2.2, 2.0, 1.6], wob: 0 }); }
    if (e.fierce > 0.5) P.line(m([[524, 136], [616, 166]]), [14, 26], INK);
    P.fill(m([[642, 250], [590, 244], [546, 276], [552, 318], [600, 334], [642, 316]]), { col: "#ffffff" });
  }
  if (loud) P.fill(ring(640, 346, 48, 38, 18), { col: "#3a0a1e", ink: INK, inkW: 9 });
  else P.line([[572, 326], [606, 350], [640, 356], [674, 350], [708, 326]], [3, 13, 15, 13, 3], INK);
  for (const m of [same, flip]) P.fill(m([[642, 272], [604, 262], [558, 276], [520, 310, 1], [574, 312], [642, 298]]), { col: GINGER.base, ink: INK, inkW: 5 });
  P.fill([[608, 236], [640, 226], [672, 236], [660, 258], [640, 270], [620, 258]], { col: "#23202e" });
}

// options: t, yaw, pitch, roll, dx, dy, expr, glow, rim, wind, look, reflect (the answers in the eyes), small (distant figure), blow
export function head(P, o = {}) {
  const e = { ...EXPRESSIONS[o.expr ?? "power"] }, { t = 0, rim } = o, glow = o.glow ?? e.glow;
  if (o.open !== undefined) e.open = o.open;
  if (o.small) {
    const at = turn(o);
    P.with((x, y, z) => at(640 + (x - 640) * 1.45, 400 + (y - 390) * 1.45, z), () => small(P, e, { rim }));
    return;
  }
  P.with(turn(o), () => {
    hat(P, { rim });
    straps(P, { t });
    sealHead(P, { t, open: 0, grin: 0, glow, four: false, brow: -8, rim, pal: { fur: HIDE.base, dark: "#d4d1e6", light: "#fbfaff", pale: "#ffffff", eye: "#1a1026", eyeDark: "#0a0610", eyeHot: [0.8, 0.5, 0.2], nose: "#23202e" } });
    for (const m of [same, flip]) P.line(m([[528, 118], [510, 160], [503, 205]]), [0, 4, 0], INK, { z: -2 });
    // the jaw has no edge of its own: head runs into neck as one body
    P.fill(both([[640, 356], [580, 350], [522, 326], [516, 390], [560, 418], [640, 428]]), { z: 6, col: HIDE.base, tex: 0.3, wob: 0 });
    // one hard shade down the side away from the lamp, and the light along the other
    P.fill([[508, 190], [540, 176], [530, 240], [544, 300], [580, 350], [620, 372], [640, 420], [540, 412], [512, 330], [500, 260]], { z: 6, col: HIDE.shade, a1: 0.8, clip: ring(640, 270, 137, 170, 32), wob: 0 });
    P.line([[762, 176], [774, 240], [770, 300], [752, 346]], [0, 9, 8, 0], rim ?? "#ffffff", { z: 6 });
    eyes(P, { open: e.open, glow, fierce: o.fierce ?? e.fierce, squint: o.fierce > 0.5 ? 0 : e.squint, look: o.look, reflect: o.reflect });
    brim(P, { rim });
    brows(P, e.lift);
    MOUTH[e.mouth](P);
    muzzle(P);
    moustache(P, { t, shout: e.mouth === "shout" ? 1 : 0, blow: o.blow });
    if (glow > 1) glint(P, 684, 318, 16 * Math.min(1, glow - 0.6), undefined, 36);
  });
}
export { turn };
