// ANTIPODE, an original: the seal as a storm-turner, named for the map v -> -v (every arrow reversed, every shape kept).
// Jet-black hair swept straight back, a bone coat marked with black arrows, electric orange eyes, two fingers that turn the wind.
import { curve, mix } from "../painter.js";
import { flip, turn } from "./seal-head.js";
import { PAL, face } from "./antipode-head.js";
import { BONE, arrow, ellipse, gale, uturn } from "./antipode-wind.js";

const INK = "#0b0708";
const HAIR = { base: "#100c12", lit: "#2b222c", deep: "#050406", sheen: "#80686e", strand: "#453643" };
const COAT = { base: "#eee6d2", lit: "#fffaea", shade: "#ab9a88", deep: "#6c5a57" };
const BLACK = { base: "#17111a", lit: "#35272f", deep: "#09070a" };
const ORANGE = { base: "#ff7410", lit: "#ffb43c", dark: "#a83a05" };
const FUR = { lit: "#fbf6ea", base: "#ece2d0", dark: "#bda896" };
export const RIM = "#ff8a1f";
export const EXPR = {
  calm: { open: 0.66, grin: 0.34, brow: 0, glow: 1 },
  power: { open: 1, grin: 0.95, brow: 6, glow: 1.6 },
  shout: { open: 1, grin: 1, brow: 8, glow: 2, shout: true },
  grit: { open: 0.55, grin: 0.2, brow: 10, glow: 1.6 },
  spent: { open: 0.3, grin: 0.4, brow: -3, glow: 1 },
};
const MIRROR = [(p) => p, flip];

// ---- ribbons: sleeves, coat tails and fingers are all a spine with a width ----------------------------------------------------
const wide = (W, u) => { const v = u * (W.length - 1), k = Math.min(W.length - 2, Math.floor(v)); return mix(W[k], W[k + 1], v - k); };
function side(spine, W, s) {
  const c = curve(spine, false, 18), n = c.length;
  return c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = wide(W, i / (n - 1)) * s; return [x - (dy / l) * w, y + (dx / l) * w]; });
}
function band(spine, W, s0 = -0.5, s1 = 0.5) {
  const a = side(spine, W, s0), b = side(spine, W, s1).reverse(), n = a.length, end = W[W.length - 1];
  a[0].push(1); b[n - 1].push(1);
  if (!end) { a[n - 1].push(1); b.shift(); }
  else { a[n - 1].push(1); b[0].push(1); }
  return [...a, ...b];
}
// wind: the far end of a spine moves most
const blow = (spine, t, amp, ph = 0) => spine.map(([x, y], i) => { const k = i / (spine.length - 1); return [x + k * amp * 0.5 * Math.sin(t * 5.3 + ph + i * 1.1), y + k * amp * Math.sin(t * 6.7 + ph - i * 1.7)]; });
const ball = (x, y, k) => (px, py) => [x + (px - 640) * k, y + (py - 1500) * k, k];
// a hard black arrow painted on cloth, pointing along ang
function stamp(P, x, y, ang, len, w, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), L = len / 2, h = Math.min(len * 0.48, w * 1.5);
  P.fill([[-L, -w * 0.3], [L - h, -w * 0.3], [L - h, -w], [L, 0], [L - h, w], [L - h, w * 0.3], [-L, w * 0.3]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c, 1]), { col: BLACK.base, wob: 0.4, ...o });
}

// ---- hair: slicked straight back off the brow, every lock on one arc over the crown and down behind ----------------------------
const tip = (x, y, i, t, wind) => [x + 8 * wind * Math.sin(t * 6.2 + i * 1.9) + 6 * wind, y + 4 * wind * Math.cos(t * 7.4 + i * 1.3), 1];
// comb 1: the hair still hangs forward over the face; 0: swept back
const combed = (k) => (x, y) => [640 + (x - 640) * (1 - 0.55 * k), y + 40 * k];
function hairBack(P, { t = 0, wind = 1, rim, comb = 0, yaw = 0 }) {
  const T = (x, y, i) => tip(x, y, i, t, wind);
  // three locks leaving from the back of the skull, up and out with the wind: [roots .. tip .. underside]
  const LOCKS = [
    [[590, 70], [690, 24], [830, 34], T(968, 108, 0), [872, 108], [930, 176], [800, 150], [720, 160]],
    [[680, 120], [802, 142], [878, 226], [896, 318], T(994, 404, 1), [858, 370], [780, 300], [700, 220]],
    [[680, 60], [580, 34], [470, 62], T(340, 128, 2), [446, 138], T(372, 232, 3), [500, 200], [580, 160]],
  ];
  const way = yaw > 0.1 ? flip : (q) => q;
  const nape = [[640, 56], [770, 96], [816, 210], [826, 300], [806, 384, 1], [786, 318], [758, 388, 1], [736, 322], [640, 300], [544, 322], [522, 388, 1], [494, 318], [474, 384, 1], [454, 300], [464, 210], [510, 96]];
  P.with(combed(comb), () => P.fill(nape, { z: -20, col: HAIR.base, col2: HAIR.deep, grad: [640, 90, 640, 380], hard: 0.4, ink: INK, inkW: 4, rim, rimW: 7, rimDir: [0.85, -0.5] }));
  P.with(combed(comb), () => LOCKS.forEach((raw, i) => {
    const q = way(raw), z = -16 - (i % 2) * 4, side = q[4][0] > 640 ? 0.85 : -0.85;
    P.fill(q, { z, col: HAIR.base, col2: HAIR.deep, grad: [640, 90, 640, 420], hard: 0.4, ink: INK, inkW: 4, rim, rimW: 8, rimDir: [side, -0.5] });
    const path = q.slice(0, 5).map(([x, y]) => [mix(x, 640, 0.05), y + 12]);
    P.line(path, [0, 8, 7, 3, 0], HAIR.lit, { z: z + 1, clip: q });
    P.line(path.map(([x, y]) => [mix(x, 640, 0.06), y + 20]), [0, 3, 2.5, 0], HAIR.strand, { z: z + 1, clip: q });
  }));
}
function hairFront(P, { t = 0, wind = 1, rim, comb = 0 }) {
  // one smooth cap off a high hairline, swept straight back
  const cap = [[508, 208, 1], [524, 156], [560, 122], [604, 114], [640, 130], [676, 114], [720, 122], [756, 156], [772, 208, 1], [796, 160], [782, 102], [732, 60], [662, 34], [584, 40], [526, 76], [494, 126], [488, 172]];
  const k = Math.max(0, comb);
  if (k > 0.02) cap.splice(0, 9, [508, 208, 1], [530, 162 + 110 * k, 1], [552, 140 + 30 * k], [582, 132 + 150 * k, 1], [606, 134 + 40 * k], [640, 130 + 188 * k, 1], [670, 132 + 40 * k], [702, 132 + 140 * k, 1], [728, 144 + 30 * k], [750, 162 + 100 * k, 1], [772, 208, 1]);
  P.fill(cap, { z: 6, col: HAIR.base, col2: HAIR.lit, grad: [640, 160, 640, 40], hard: 0.45, jag: 26, ink: INK, inkW: 4, rim, rimW: 8, rimDir: [0.45, -0.89] });
  const c = { z: 7, clip: cap }, sw = 2.5 * wind * Math.sin(t * 5);
  // comb lines: each leaves the hairline and runs back over the crown
  [[522, 166], [548, 132], [590, 116], [640, 128], [690, 116], [732, 132], [758, 166]].forEach(([x, y], i) => {
    const at = (s, v) => [640 + (x - 640) * s + sw * (1 - s), v], q = [at(1, y), at(0.84, y - 38), at(0.52, mix(y - 40, 44, 0.66)), at(0.16, 40)];
    P.line(q, [0, 7, 4, 0], HAIR.deep, c);
    P.line(q.map(([X, Y]) => [X + 10, Y - 2]), [0, 6, 3.5, 0], i % 3 === 1 ? HAIR.strand : HAIR.sheen, c);
  });
  P.line([[532, 112], [580, 76], [640, 62], [708, 70], [756, 104]], [0, 6, 8, 3, 0], HAIR.sheen, c);
}

// black brows, one clean slash each; calm lifts one
function brows(P, { brow = 0, shout: open = false, expr }) {
  MIRROR.forEach((m, s) => {
    const lift = expr === "calm" && s ? -9 : open ? -5 : 0;
    const q = [[540, 159, 1], [566, 164], [596, 174], [617, 186 + brow, 1], [604, 185 + brow, 1], [578, 176 + brow * 0.5], [553, 168]].map(([x, y, k]) => [x, y + lift, k]);
    P.fill(m(q), { z: 20, col: HAIR.base, ink: INK, inkW: 1.4 });
  });
}
// the charge leaking from the eyes: one flame of light drawn out from each outer corner
function trails(P, { t = 0, glow = 1 }) {
  if (glow < 1.4) return;
  MIRROR.forEach((m, s) => {
    const w = (i) => 3.5 * Math.sin(t * 9 + i * 1.7 + s * 2);
    for (const [q, k] of [[[[546, 180], [524, 171 + w(1)], [500, 174 + w(2)], [470, 160 + w(3)], [438, 164 + w(4)]], 1], [[[546, 177], [528, 160 + w(5)], [506, 156 + w(6)], [488, 141 + w(7)]], 0.6]]) {
      P.line(m(q), [3, 11 * k, 6 * k, 0], [1.5, 0.3, 0], { z: 44, add: 1, soft: 10, a1: 0.45, wob: 0 });
      P.line(m(q), [1, 4.6 * k, 2.6 * k, 0], [2.4, 0.85, 0.05], { z: 44, wob: 0 });
      P.line(m(q.slice(0, 3)), [0, 1.8 * k, 0], [2.6, 2.1, 1.2], { z: 44, wob: 0 });
    }
  });
}
export function head(P, o = {}) {
  const base = EXPR[o.expr] ?? EXPR.calm, e = { expr: "calm", ...base, ...o, glow: o.glow ?? base.glow, rim: "rim" in o ? o.rim : RIM };
  P.with(turn(e), () => {
    hairBack(P, e);
    face(P, e);
    brows(P, e);
    hairFront(P, e);
    trails(P, e);
  });
}

// ---- hands: wrist at (0, 0), fingers up; cream flippers in black gloves with the knuckles covered -----------------------------
const DIGITS = {
  two: { up: [], thumb: [[-40, -18], [-44, -54], [-10, -68], [34, -62]] },
  open: { up: [[[-28, -76], [-54, -124], [-72, -176]], [[-4, -86], [-8, -146], [-10, -204]], [[20, -82], [36, -138], [52, -186]], [[38, -66], [70, -102], [100, -132]]], thumb: [[-34, -10], [-72, -40], [-92, -80], [-108, -112]] },
  fist: { up: [], thumb: [[-34, -6], [-76, -44], [-66, -92], [-32, -122]] },
};
// palm and the two turning fingers as one outline, webbed at the root and tapered to the tips
const TWO = [[-42, 12, 1], [-56, -34], [-60, -78], [-55, -108], [-54, -152], [-47, -178], [-32, -186], [-18, -175], [-13, -146], [-7, -106, 1], [0, -150], [4, -186], [18, -198], [33, -188], [35, -150], [31, -108, 1], [50, -114], [65, -98], [59, -84, 1], [74, -70], [72, -48], [60, -36], [62, -14], [46, 12, 1]];
const MITTEN = [[-44, 12, 1], [-58, -38], [-52, -88], [-30, -112], [-10, -90, 1], [8, -118], [28, -92, 1], [48, -106], [66, -76], [60, -30], [44, 12, 1]];
// a digit with a round end
function capsule(sp, W) {
  const a = side(sp, W, -0.5), b = side(sp, W, 0.5), [x, y] = sp[sp.length - 1], [px, py] = sp[sp.length - 2], an = Math.atan2(y - py, x - px), r = W[W.length - 1] / 2;
  return [...a, ...[-1.05, -0.5, 0, 0.5, 1.05].map((d) => [x + r * Math.cos(an + d), y + r * Math.sin(an + d)]), ...b.reverse()];
}
export function hand(P, { x = 0, y = 0, ang = 0, s = 1, kind = "two", mirror = false, rim = RIM } = {}) {
  const c = Math.cos(ang) * s, n = Math.sin(ang) * s, mx = mirror ? -1 : 1, D = DIGITS[kind];
  P.with((u, v) => [x + u * mx * c - v * n, y + u * mx * n + v * c, s], () => {
    const skin = { col: FUR.base, col2: FUR.lit, hard: 0.85, jag: 6, ink: INK, inkW: 4.6, shade: FUR.dark, shadeW: 13, rim, rimW: 6, rimDir: [0.8 * mx, -0.6], tex: 0.18 };
    const glove = { col: BLACK.base, col2: BLACK.lit, grad: [-40, 10, 40, -90], hard: 0.8, ink: INK, inkW: 4, rim, rimW: 7, rimDir: [0.8 * mx, -0.6] };
    const finger = (sp, W) => {
      const q = capsule(sp, W), end = sp[sp.length - 1];
      P.fill(q, { ...skin, grad: [sp[0][0], sp[0][1], end[0], end[1]] });
      // the glove reaches up past the first joint
      const k = sp[1], p = sp[0], l = Math.hypot(k[0] - p[0], k[1] - p[1]) || 1, tx = (-(k[1] - p[1]) / l) * 40, ty = ((k[0] - p[0]) / l) * 40;
      P.fill([[p[0] - tx, p[1] - ty + 40, 1], [k[0] - tx, k[1] - ty + 6, 1], [k[0] + tx, k[1] + ty + 6, 1], [p[0] + tx, p[1] + ty + 40, 1]], { col: BLACK.base, clip: q });
      P.line([[k[0] - tx * 0.4, k[1] - ty * 0.4 + 4], [k[0], k[1] + 10], [k[0] + tx * 0.4, k[1] + ty * 0.4 + 4]], [2, 4, 2], ORANGE.base, { clip: q });
    };
    D.up.forEach((sp) => finger(sp, [44, 32, 25]));
    const ring = (q, w) => P.line([...q, q[0]], [w, w], INK, { wob: 0.4 });
    const crease = (q, col = "#8a7078") => P.line(q, [0, 5, 0], col);
    if (kind === "two") {
      const on = { clip: TWO };
      P.fill(TWO, { ...skin, grad: [0, -90, 0, -200] });
      for (const q of [[[-30, -182], [-18, -175], [-13, -146], [-7, -106], [-24, -110], [-24, -150]], [[20, -194], [33, -188], [35, -150], [31, -106], [16, -108], [20, -152]]]) P.fill(q, { ...on, col: FUR.dark });
      for (const q of [[[-52, -142], [-36, -136], [-17, -141]], [[3, -150], [17, -144], [34, -148]]]) crease(q, "#8a7568");
      const edge = [[-90, -90], [-58, -98], [-34, -112], [-8, -100], [14, -116], [36, -104], [92, -124]];
      P.fill([...edge, [90, 40, 1], [-90, 40, 1]], { ...glove, ...on });
      P.line(edge, [8, 8], ORANGE.base, on);
      ring(TWO, 5);
      // ring and little finger curled into the palm: two round knuckles the thumb lies over
      for (const [kx, ky] of [[40, -88], [50, -58]]) { P.fill(ellipse(kx, ky, 21, 15, 16), { col: BLACK.lit, col2: "#6a5058", grad: [kx, ky + 12, kx, ky - 14], ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.8 * mx, -0.6] }); }
      crease([[-42, -30], [-26, -56], [-4, -74]], "#5a4650");
    } else {
      const palm = kind === "fist" ? MITTEN : [[-42, 12], [-50, -34], [-46, -76], [-22, -94], [10, -96], [38, -88], [58, -66], [58, -32], [44, 12]];
      if (kind === "fist") {
        P.fill(palm, { ...skin, grad: [0, 0, 0, -110] });
        P.fill([[-90, -44], [-30, -54], [20, -40], [90, -58], [90, 40, 1], [-90, 40, 1]], { ...glove, clip: palm });
        ring(palm, 5);
        for (const q of [[[-10, -90], [-14, -68], [-6, -48]], [[28, -92], [26, -70], [36, -50]]]) crease(q, INK);
      } else P.fill(palm, glove);
    }
    stamp(P, 4, -24, -Math.PI / 2, 46, 20, { col: ORANGE.base, ink: INK, inkW: 2.6 });
    // the thumb laps over the curled knuckles
    const th = capsule(D.thumb, kind === "fist" ? [46, 40, 30, 18] : [36, 33, 29, 25]), [e, f] = [D.thumb[3], D.thumb[2]];
    P.fill(th, kind === "fist" ? { ...skin, grad: [e[0], e[1] + 40, e[0], e[1]] } : { ...glove, col: BLACK.lit, col2: "#6a5058", grad: [e[0], e[1] + 18, e[0], e[1] - 18], rimW: 10, rimDir: [0.2 * mx, -0.98] });
    P.line([[f[0] - 6, f[1] - 13], [f[0] + 2, f[1]], [f[0] - 2, f[1] + 15]], [0, 3.4, 0], ORANGE.base, { clip: th });
    const cuff = [[-48, 6], [0, 14], [48, 6], [60, 62, 1], [0, 74], [-60, 62, 1]];
    P.fill(cuff, { col: COAT.base, ink: INK, inkW: 4, shade: COAT.shade, shadeW: 22, rim, rimW: 6, rimDir: [0.8 * mx, -0.6] });
    P.line([[-58, 30], [0, 42], [58, 30]], [18, 20, 18], BLACK.base, { clip: cuff });
    P.line([[-58, 52], [0, 64], [58, 52]], [6, 7, 6], ORANGE.base, { clip: cuff });
  });
}

// ---- cloth -------------------------------------------------------------------------------------------------------------------
// a coat tail thrown downwind, its arrows all pointing back the way it flies
function tail(P, spine, W, { rim = RIM, dim = false }) {
  const q = band(spine, W), a = spine[0], b = spine[spine.length - 1], p = spine[spine.length - 2], L = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, cut = W[W.length - 1] * 0.8;
  q.splice(q.length / 2, 0, [b[0] - ((b[0] - p[0]) / L) * cut, b[1] - ((b[1] - p[1]) / L) * cut, 1]);
  P.fill(q, { col: dim ? COAT.shade : COAT.base, col2: dim ? COAT.deep : COAT.shade, grad: [a[0], a[1], b[0], b[1]], hard: 0.55, jag: 30, ink: INK, inkW: 4, tex: 0.3, rim, rimW: 7, rimDir: [0.1, -1] });
  P.fill(band(spine, W, 0.14, 0.9), { clip: q, col: dim ? COAT.deep : COAT.shade });
  P.line(side(spine, W, -0.3).slice(1, -2), [3, 9, 6], BLACK.base, { clip: q });
  const c = curve(spine, false, 6);
  for (const u of [0.4, 0.62, 0.84]) {
    const i = Math.floor(u * (c.length - 2)), [x, y] = c[i], ang = Math.atan2(c[i][1] - c[i + 1][1], c[i][0] - c[i + 1][0]), w = wide(W, u);
    stamp(P, x, y, ang, w * 0.9, w * 0.34, { clip: q });
  }
}
// two arrows, one sent back: the clasp
function emblem(P, x, y, r) {
  P.fill(ellipse(x, y, r, r, 18), { col: ORANGE.base, col2: ORANGE.lit, grad: [x, y + r * 0.4, x - r * 0.3, y - r], hard: 0.85, ink: INK, inkW: 3, shade: ORANGE.dark, shadeW: r * 0.45 });
  P.fill(ellipse(x, y, r * 0.76, r * 0.76, 18), { col: BLACK.base, ink: INK, inkW: 2 });
  for (const s of [1, -1]) arrow(P, { x, y: y - s * r * 0.26, ang: s > 0 ? 0 : Math.PI, len: r * 1.15, w: r * 0.15, col: BONE, glow: 0 });
}
function sleeve(P, spine, W, { rim = RIM }) {
  const q = band(spine, W), [s, e, w] = spine;
  P.fill(q, { col: COAT.base, col2: COAT.lit, grad: [s[0], s[1] + 60, w[0], w[1] - 60], hard: 0.85, jag: 30, ink: INK, inkW: 4.6, tex: 0.25, rim, rimW: 10, rimDir: [0.5, -0.86] });
  P.fill(band(spine, W, 0.1, 0.8), { clip: q, col: COAT.shade });
  for (const [dx, dy] of [[-34, -22], [-6, 30], [30, -34]]) P.line([[e[0] + dx, e[1] + dy], [e[0], e[1]], [e[0] + dy * 0.7, e[1] + dx]], [0, 8, 0], INK, { clip: q });
  // chevrons on the upper arm, one long arrow down the forearm to the fingers
  for (const u of [0.3, 0.55]) {
    const x = mix(s[0], e[0], u), y = mix(s[1], e[1], u), l = Math.hypot(e[0] - s[0], e[1] - s[1]) || 1, dx = (e[0] - s[0]) / l, dy = (e[1] - s[1]) / l;
    P.line([[x - dy * 80, y + dx * 80, 1], [x + dx * 46, y + dy * 46, 1], [x + dy * 80, y - dx * 80, 1]], [20, 26, 20], BLACK.base, { clip: q });
  }
  const l = Math.hypot(w[0] - e[0], w[1] - e[1]);
  stamp(P, mix(e[0], w[0], 0.55), mix(e[1], w[1], 0.55), Math.atan2(w[1] - e[1], w[0] - e[0]), l * 0.66, W[2] * 0.26, { clip: q });
}

const BUST = [[302, 800, 1], [316, 668], [350, 560], [396, 488], [452, 444], [524, 412], [578, 392], [640, 386], [706, 392], [770, 410], [842, 442], [900, 490], [940, 564], [966, 668], [988, 800, 1]];
function bustBack(P, { t = 0, wind = 1, rim }) {
  tail(P, blow([[760, 470], [900, 530], [1040, 540], [1180, 580], [1330, 570]], t, 18 * wind, 2), [70, 100, 92, 80, 66], { dim: true });
  tail(P, blow([[764, 420], [900, 420], [1040, 372], [1190, 362], [1350, 310]], t, 22 * wind, 0), [66, 108, 100, 88, 72], { rim });
  // the collar's far side, black inside
  P.fill([[452, 270, 1], [520, 330], [640, 350], [766, 326], [842, 260, 1], [826, 388], [640, 430], [466, 396]], { col: BLACK.base, col2: BLACK.lit, grad: [640, 420, 640, 300], hard: 0.5, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.5, -0.86] });
}
function bustCoat(P, { t = 0, rim = RIM }) {
  const on = { clip: BUST }, w = 2 * Math.sin(t * 2.4);
  P.fill(BUST, { col: COAT.base, col2: COAT.lit, grad: [560, 700, 420, 450], ink: INK, inkW: 5, inkV: 0.5, tex: 0.22, rim, rimW: 13, rimDir: [0.75, -0.66] });
  if (rim) P.fill(BUST, { col: COAT.base, a1: 0, rim, rimW: 7, rimDir: [-0.9, -0.4] });
  // one hard shadow down the lee side, under the chin, and in the folds
  for (const q of [
    [[800, 440, 1], [860, 520], [868, 600], [900, 690], [884, 800, 1], [1000, 800, 1], [970, 660], [930, 540], [870, 460]],
    [[500, 418, 1], [566, 470], [610, 560, 1], [640, 500], [680, 560, 1], [720, 466], [790, 418, 1], [640, 390]],
    [[420, 560, 1], [446, 640], [428, 720], [450, 800, 1], [404, 800, 1], [398, 690]],
    [[500, 530, 1], [546, 610], [590, 640], [560, 660], [520, 620]],
    [[780, 500, 1], [740, 590], [756, 690], [716, 800, 1], [756, 800, 1], [792, 690], [774, 610]],
  ]) P.fill(q, { ...on, col: COAT.shade });
  for (const q of [[[436, 540], [420, 650], [440, 790]], [[846, 530], [866, 640], [850, 790]], [[520, 520], [566, 604], [620, 640]], [[772, 480], [740, 590], [752, 700]]]) P.line(q.map(([x, y]) => [x + w, y]), [0, 5, 0], INK, on);
  // the shirt in the coat's opening, piped edges
  const open = [[560, 420, 1], [720, 420, 1], [678, 560], [666, 800, 1], [622, 800, 1], [610, 560]];
  P.fill(open, { col: BLACK.base, col2: BLACK.lit, grad: [640, 700, 690, 450], hard: 0.6, ink: INK, inkW: 4 });
  for (const q of [[[556, 424], [604, 562], [616, 800]], [[724, 424], [684, 562], [672, 800]]]) { P.line(q, [16, 18, 16], BLACK.base, on); P.line(q.map(([x, y]) => [x + (x < 640 ? -15 : 15), y]), [6, 7, 6], ORANGE.base, on); }
  P.line([[640, 470], [644, 600], [644, 790]], [5, 5, 5], ORANGE.dark, { clip: open });
  // the map and its antipode: the same arrow, up on one breast and down on the other
  stamp(P, 514, 582, -Math.PI / 2, 172, 52, { clip: BUST, ink: INK, inkW: 3 });
  stamp(P, 760, 582, Math.PI / 2, 172, 52, { clip: BUST, ink: INK, inkW: 3 });
  // shoulder chevrons
  for (const m of MIRROR) for (const [d, wd] of [[0, 30], [46, 13]]) P.line(m([[350 + d, 556 + d * 0.3, 1], [434 + d, 508 + d * 0.5, 1], [446 + d, 418 + d, 1]]), [wd, wd, wd], BLACK.base, on);
  // the storm collar: two wings standing to the jaw, cut to arrow points
  MIRROR.forEach((m, s) => {
    const col = m([[430, 286, 1], [500, 362], [566, 394], [626, 452, 1], [580, 510, 1], [520, 470], [470, 430], [446, 366]]);
    P.fill(col, { col: s ? COAT.shade : COAT.base, col2: s ? COAT.base : COAT.lit, grad: [s ? 800 : 480, 470, s ? 830 : 440, 300], ink: INK, inkW: 5, rim, rimW: 9, rimDir: [s ? 0.7 : -0.7, -0.7] });
    P.fill(m([[520, 470], [580, 510], [626, 452], [584, 462], [530, 440]]), { clip: col, col: s ? COAT.deep : COAT.shade });
    P.line(m([[430, 290], [498, 368], [564, 402], [622, 454]]), [14, 18, 16, 8], BLACK.base, { clip: col });
    stamp(P, s ? 770 : 510, 430, s ? -2.35 : -0.79, 100, 24, { clip: col });
  });
  emblem(P, 640, 486, 34);
}

// head, shoulders and, unless hands is false, the two-finger turn held up at the right
export function bust(P, o = {}) {
  const { t = 0, hands = true, rim = RIM, expr = "calm" } = o, b = 1.6 * Math.sin(t * 2.1), v = { ...o, t, rim, expr };
  bustBack(P, v);
  head(P, { ...v, dy: (o.dy ?? 0) + b });
  bustCoat(P, v);
  if (!hands) return;
  const x = 930, y = 516 + b;
  sleeve(P, [[872, 560], [960, 772], [936, 584]], [124, 158, 100], v);
  uturn(P, { x: x + 4, y: y - 180, r: 100, from: 2.5 + t * 0.6, w: 11 });
  hand(P, { x, y, ang: -0.1, s: 1.24, kind: "two", rim });
}

// ---- the full figure: 1520 units tall, soles at y = 1500 ----------------------------------------------------------------------
const H = 1520, DROP = 240; // the upper body sits low on short legs
export const POSES = {
  gather: { r: [[786, 492], [962, 420], [998, 232]], rh: { ang: 0.14, kind: "two" }, l: [[520, 500], [366, 628], [236, 566]], lh: { ang: -1.2, kind: "open" }, roll: -0.07 },
  turn: { r: [[786, 492], [940, 604], [1062, 492]], rh: { ang: 0.5, kind: "two" }, l: [[520, 500], [420, 690], [540, 800]], lh: { ang: 2.3, kind: "fist" }, roll: 0.05 },
  rest: { r: [[800, 510], [1040, 660], [932, 792]], rh: { ang: -1.9, kind: "fist" }, l: [[490, 520], [250, 668], [356, 798]], lh: { ang: 1.9, kind: "fist" }, roll: 0 },
  windup: { r: [[800, 500], [1030, 720], [650, 712]], rh: { ang: -1.25, kind: "two" }, l: [[500, 520], [320, 590], [270, 420]], lh: { ang: -0.5, kind: "open" }, roll: 0.11, yaw: -0.38 },
  cut: { r: [[800, 500], [1050, 420], [1262, 318]], rh: { ang: 1.15, kind: "two" }, l: [[500, 520], [340, 680], [250, 820]], lh: { ang: -2.5, kind: "fist" }, roll: -0.13, yaw: 0.3 },
  follow: { r: [[800, 500], [1070, 560], [1190, 770]], rh: { ang: 2.2, kind: "two" }, l: [[500, 520], [340, 600], [220, 530]], lh: { ang: -0.9, kind: "open" }, roll: 0.1, yaw: 0.2 },
  heave: { r: [[786, 492], [1030, 370], [1090, 130]], rh: { ang: -0.15, kind: "two" }, l: [[500, 500], [262, 388], [190, 156]], lh: { ang: -0.3, kind: "open" }, roll: -0.11, yaw: 0.05 },
  thrust: { r: [[800, 490], [1110, 210], [1230, -170]], rh: { ang: 0.2, kind: "two" }, l: [[500, 520], [240, 600], [10, 470]], lh: { ang: -1.35, kind: "open" }, roll: -0.08, yaw: 0.08 },
  spent: { r: [[800, 510], [950, 700], [956, 900]], rh: { ang: 2.85, kind: "two" }, l: [[490, 520], [350, 700], [330, 896]], lh: { ang: -2.9, kind: "open" }, roll: 0.09 },
  throw: { r: [[800, 500], [1020, 470], [1190, 370]], rh: { ang: 1.05, kind: "two" }, l: [[500, 520], [350, 690], [210, 730]], lh: { ang: -2.0, kind: "open" }, roll: 0.1 },
};
// where the right hand's fingertips are, so the film can hang the gale or an arrow on them
export function handAt(pose = "gather", { x = 640, y = 700, h = 660 } = {}) {
  const p = POSES[pose], w = p.r[2], k = h / H;
  return [x + (w[0] + 210 * Math.sin(p.rh.ang) - 640) * k, y + (w[1] + DROP - 210 * Math.cos(p.rh.ang) - 1500) * k];
}
export function sweep(P, a, b, { x = 640, y = 700, h = 660, bulge = 0.3, k = 1 } = {}) {
  const [x0, y0] = handAt(a, { x, y, h }), [x1, y1] = handAt(b, { x, y, h }), dx = x1 - x0, dy = y1 - y0, cx = (x0 + x1) / 2 + dy * bulge, cy = (y0 + y1) / 2 - dx * bulge;
  const at = (u, s = 0) => [mix(mix(x0, cx, u), mix(cx, x1, u), u) + s * (-dy / (Math.hypot(dx, dy) || 1)), mix(mix(y0, cy, u), mix(cy, y1, u), u) + s * (dx / (Math.hypot(dx, dy) || 1))];
  const path = (s) => Array.from({ length: 9 }, (_, i) => at(i / 8, s * Math.sin((Math.PI * i) / 10)));
  P.line(path(0), [0, h * 0.04 * k, h * 0.1 * k, h * 0.05 * k], "#f4ecdc", { a1: 0.92, wob: 0 });
  P.line(path(h * 0.04), [0, h * 0.02 * k, h * 0.05 * k, 0], ORANGE.base, { wob: 0 });
  P.line(path(-h * 0.07), [0, h * 0.012 * k, 0], [2.2, 1.3, 0.4], { wob: 0 });
  for (const u of [0.55, 1]) { const [hx, hy] = at(u), [px, py] = at(u - 0.1); hand(P, { x: hx - (hx - px) * 0.9, y: hy - (hy - py) * 0.9, ang: Math.atan2(hy - py, hx - px) + Math.PI / 2, s: (h / H) * (u < 1 ? 0.85 : 1.1), kind: "two", rim: null }); }
}
// ink, rim and softness are in screen px, so they shrink with the figure
const thin = (P, k) => ({
  with: (f, d) => P.with(f, d),
  fill: (q, o = {}) => P.fill(q, { ...o, inkW: o.inkW && o.inkW * k, rimW: (o.rimW ?? 4) * k, shadeW: (o.shadeW ?? 10) * k, soft: o.soft && o.soft * k }),
  line: (q, w, c, o = {}) => P.line(q, w, c, { ...o, soft: o.soft && o.soft * k }),
});

function leg(P, spine, dir, { rim }) {
  const q = band(spine, [164, 112, 80]), [, k, a] = spine;
  P.fill(q, { col: BLACK.base, col2: BLACK.deep, grad: [640, 900, 640, 1400], ink: INK, inkW: 4.4, tex: 0.3, rim, rimW: 11, rimDir: [0.9, -0.3] });
  P.fill(band(spine, [164, 112, 80], -0.5, -0.14), { clip: q, col: BLACK.lit });
  for (const d of [-6, 20]) P.line([[k[0] - 54, k[1] + d], [k[0], k[1] + d + 22], [k[0] + 56, k[1] + d - 8]], [0, 9, 0], INK, { clip: q });
  stamp(P, k[0] + 4 * dir, k[1] - 22, Math.atan2(k[1] - spine[0][1], k[0] - spine[0][0]), 80, 26, { col: ORANGE.base, clip: q });
  const boot = [[a[0] - 52 * dir, a[1] - 100], [a[0] + 46 * dir, a[1] - 108], [a[0] + 54 * dir, a[1] - 8], [a[0] + 134 * dir, a[1] + 34], [a[0] + 148 * dir, a[1] + 76, 1], [a[0] - 56 * dir, a[1] + 80, 1], [a[0] - 62 * dir, a[1] - 6]];
  P.fill(boot, { col: BLACK.lit, col2: BLACK.deep, grad: [a[0], a[1] - 100, a[0], a[1] + 80], hard: 0.5, ink: INK, inkW: 4.8, rim, rimW: 10, rimDir: [0.4, -0.9] });
  P.fill([[a[0] + 82 * dir, a[1] + 18], [a[0] + 138 * dir, a[1] + 40], [a[0] + 150 * dir, a[1] + 80, 1], [a[0] + 76 * dir, a[1] + 80, 1]], { col: ORANGE.base, ink: INK, inkW: 3, shade: ORANGE.dark, shadeW: 18 });
  for (const y of [-74, -30]) P.line([[a[0] - 56 * dir, a[1] + y], [a[0], a[1] + y + 14], [a[0] + 54 * dir, a[1] + y]], [22, 24, 22], COAT.base, { clip: boot });
  P.line([[a[0] - 60 * dir, a[1] + 62], [a[0] + 140 * dir, a[1] + 62]], [14, 14], ORANGE.dark, { clip: boot });
}

// the tail flippers, hung between the boots
function flipper(P, t, rim) {
  const w = 16 * Math.sin(t * 3.1), at = (x, y, c) => [x + w * Math.max(0, (560 - x) / 300), y, c];
  const q = [at(570, 850), at(660, 880), at(590, 1130), at(490, 1290), at(360, 1350), at(280, 1372), at(150, 1270, 1), at(206, 1380), at(130, 1478, 1), at(300, 1446), at(430, 1420), at(520, 1290), at(558, 1120)];
  P.fill(q, { col: FUR.base, col2: FUR.lit, grad: [640, 1000, 640, 1460], hard: 0.6, ink: INK, inkW: 5, shade: FUR.dark, shadeW: 40, rim, rimW: 10, rimDir: [0.8, -0.6], tex: 0.2 });
  for (const [y1, y2] of [[1350, 1300], [1400, 1400], [1420, 1456]]) P.line([at(400, 1384), at(290, y1), at(170, y2)], [0, 9, 0], FUR.dark, { clip: q });
}

// x, y: the soles; h: the height in sheet px; charge > 0 winds the torus over the raised hand
export function figure(P0, o = {}) {
  const { x = 640, y = 700, h = 660, pose = "gather", t = 0, wind = 1, rim = RIM, expr = "power", charge } = o;
  const k = h / H, P = thin(P0, Math.min(1, Math.max(0.42, k * 1.7))), p = POSES[pose], v = { t, rim }, s = (i) => 28 * wind * Math.sin(t * 5.6 + i);
  if (charge) { const [gx, gy] = handAt(pose, { x, y, h }); gale(P0, { x: gx - h * 0.05, y: gy - h * 0.15, r: h * 0.27, t, charge }); }
  const low = (d) => P.with((X, Y) => [X, Y + DROP], d);
  P.with(ball(x, y, k), () => {
    low(() => tail(P, blow([[700, 520], [870, 660], [1040, 700], [1200, 800], [1400, 820]], t, 40 * wind, 2), [70, 120, 112, 100, 80], { dim: true }));
    low(() => tail(P, blow([[860, 740], [990, 730], [1110, 660], [1250, 650], [1420, 580]], t, 40 * wind, 0), [40, 80, 76, 66, 54], { rim }));
    flipper(P, t, rim);
    leg(P, [[556, 1130], [502, 1268], [466, 1402]], -1, v);
    leg(P, [[724, 1130], [778, 1268], [822, 1402]], 1, v);
    // the coat: one pear with the head, a short skirt thrown downwind showing its orange lining
    low(() => {
      const skirt = [[860, 690, 1], [990, 790], [1120 + s(0), 850 + s(1)], [1292 + s(2), 830 + s(3), 1], [1180 + s(1), 940], [1214 + s(3), 1040 + s(4), 1], [1040, 990], [900, 930], [760, 900]];
      P.fill(skirt, { col: ORANGE.base, col2: ORANGE.dark, grad: [900, 820, 1100, 1020], hard: 0.6, jag: 30, ink: INK, inkW: 5, rim, rimW: 10, rimDir: [0.7, -0.7] });
      P.line([[870, 720], [1000, 830], [1130, 880], [1280 + s(2), 836 + s(3)]], [20, 30, 24, 0], BLACK.base, { clip: skirt });
      const torso = [[500, 420, 1], [570, 396], [710, 396], [780, 420, 1], [856, 520], [918, 650], [938, 780], [896, 888], [792, 946], [640, 964], [488, 946], [384, 888], [342, 780], [362, 650], [424, 520]];
      P.fill(torso, { col: COAT.base, col2: COAT.lit, grad: [760, 780, 500, 500], ink: INK, inkW: 5, tex: 0.22, rim, rimW: 16, rimDir: [0.8, -0.6] });
      const d = { clip: torso };
      P.fill([[800, 440], [856, 520], [918, 650], [938, 780], [896, 888], [792, 946], [640, 964], [700, 920], [820, 850], [850, 720], [820, 560]], { ...d, col: COAT.shade });
      P.fill([[342, 790], [430, 890], [540, 930], [640, 964], [488, 970], [380, 910]], { ...d, col: COAT.shade });
      const vee = [[592, 400, 1], [708, 400, 1], [678, 640], [668, 830], [612, 830], [602, 640]];
      P.fill(vee, { col: BLACK.base, ink: INK, inkW: 4 });
      stamp(P, 496, 664, -Math.PI / 2, 196, 54, d);
      stamp(P, 790, 664, Math.PI / 2, 196, 54, d);
      for (const q of [[[436, 560], [414, 660], [392, 740]], [[846, 560], [876, 660], [884, 750]], [[560, 560], [580, 640], [566, 720]]]) P.line(q, [0, 11, 0], INK, d);
      // a black hem of arrowheads under the belt
      for (const [hx, hy, a] of [[430, 896, 2.3], [528, 932, 1.9], [752, 932, 1.24], [852, 896, 0.85]]) stamp(P, hx, hy, a, 90, 34, d);
      const belt = [[336, 752], [480, 806], [640, 826], [800, 806], [944, 748], [938, 812], [800, 874], [640, 896], [480, 874], [342, 816]];
      P.fill(belt, { col: BLACK.base, ink: INK, inkW: 4, rim, rimW: 6, rimDir: [0.8, -0.6], clip: torso });
      P.line([[336, 784], [480, 840], [640, 862], [800, 840], [944, 780]], [9, 9, 9, 9, 9], ORANGE.base, { clip: torso });
      emblem(P, 640, 858, 48);
    });
    low(() => {
    sleeve(P, p.l, [132, 102, 80], v);
    // the pup's head, wider than tall, its chin down in the collar: no neck
    const big = (X, Y) => [640 + (X - 640) * 1.6, 446 + (Y - 398) * 1.44, 1.5];
    const hv = { t, wind, rim, expr, roll: o.roll ?? p.roll, yaw: o.yaw ?? p.yaw ?? -0.1, pitch: o.pitch ?? 0, ...o.face };
    P.with(big, () => head(P, hv));
    MIRROR.forEach((m, i) => {
      const col = m([[446, 300, 1], [530, 388], [640, 462, 1], [580, 510], [500, 452], [468, 400]]);
      P.fill(col, { col: i ? COAT.shade : COAT.base, ink: INK, inkW: 5, rim, rimW: 10, rimDir: [i ? 0.7 : -0.7, -0.7] });
      P.line(m([[446, 304], [528, 392], [636, 462]]), [20, 24, 12], BLACK.base, { clip: col });
    });
    emblem(P, 640, 478, 30);
    P.fill(band(p.r, [184, 154, 118]), { col: INK, wob: 0 });
    sleeve(P, p.r, [150, 122, 94], v);
    for (const [arm, hd, mirror] of [[p.l, p.lh, true], [p.r, p.rh, false]]) hand(P, { x: arm[2][0], y: arm[2][1], ang: hd.ang, s: hd.kind === "fist" ? 1.12 : 0.96, kind: hd.kind, mirror, rim });
    });
  });
}

export { arrow, gale, turn, uturn };
