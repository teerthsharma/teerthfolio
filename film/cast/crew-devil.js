// The Devil Is a Part-Timer's hero worn by the seal, on the 1280 x 720 head sheet: the crew worker in his visor, and the demon lord he is.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { both, flip, turn } from "./seal-head.js";

const id = (p) => p;
export const sides = [id, flip];
export const INK = "#150d1c", RED = [2.3, 0.2, 0.16], GOLD = ["#ffd873", "#b8741c"];
// one light a set: fur lit and shaded, cream lit and shaded, hair light, body, shade, gleam, rim
export const LIT = {
  shop: { fur: ["#c3bfcb", "#837d96"], pale: ["#fff3dc", "#d9bfae"], hair: ["#4a4058", "#2a2236", "#17101f", "#8d80a8"], rim: "#ffc98a", dusk: "#4c3f66" },
  night: { fur: ["#8f8fae", "#4f4c74"], pale: ["#d9d6e4", "#8f88ad"], hair: ["#332f52", "#1d1932", "#0f0b1c", "#6f7bc4"], rim: "#7fa4ff", dusk: "#1a1432" },
  demon: { fur: ["#8d819c", "#443458"], pale: ["#dcc4c6", "#7c5c7a"], hair: ["#33233f", "#1f142b", "#0c0713", "#6b3a72"], rim: [1.7, 0.16, 0.14], dusk: "#1a0a26" },
  foe: { fur: ["#c6c0d8", "#756e9c"], pale: ["#fbf3f6", "#b7a4c4"], hair: ["#9a62ea", "#6f3bc4", "#3f1f80", "#d3b0ff"], rim: "#a8c8ff", dusk: "#2a1c58" },
};
const SK = both([[640, 104], [566, 112], [506, 150], [474, 214], [466, 282], [486, 342], [540, 384], [600, 399], [640, 401]]);

// a limb or a horn: a spine with a half-width at each point, closed with a point or a flat end
export function tube(spine, blunt) {
  const n = spine.length, L = [], R = [];
  spine.forEach(([x, y, w], i) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (i === n - 1 && !blunt) return L.push([x, y, 1]); L.push([x + nx * w, y + ny * w, i === n - 1 ? 1 : 0]); R.push([x - nx * w, y - ny * w, i === n - 1 ? 1 : 0]); });
  return [...L, ...(blunt ? blunt : []), ...R.reverse()];
}
// one big lock: [root, tip, width, bow], a body, a shaded flank, a hard streak of light. A positive bow swells to the right of its direction
export function lock(P, [r, e, w, bow = 0], { pal, z = 0, ink = 3.2, i = 0, t = 0, wind = 1, blow = [0, 0], rim, leaf = 0.35, gleam = 1, fade = 0.2 } = {}) {
  const k = 0.5 + hash(i + 3), T = [e[0] + wind * 5 * Math.sin(t * 5 + i * 1.7) + blow[0] * k, e[1] + wind * 3 * Math.cos(t * 4 + i) + blow[1] * k];
  const dx = T[0] - r[0], dy = T[1] - r[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, b = (u) => bow * Math.sin(Math.PI * Math.min(1, u * 0.9));
  const at = (u, v, c) => [r[0] + dx * u + nx * (v * w * 0.5 + b(u)), r[1] + dy * u + ny * (v * w * 0.5 + b(u)), ...(c ? [c] : [])];
  const q = [at(-0.06, -leaf), at(0.14, -0.86), at(0.38, -1), at(0.7, -0.56), [...T, 1], at(0.72, 0.36), at(0.4, 0.86), at(0.14, 0.84), at(-0.06, leaf)], s = nx * 0.5 + ny * 0.86 > 0 ? 1 : -1;
  P.fill(q, { z, col: pal[1], ink: INK, inkW: ink, inkV: 0.5, grad: [...at(0, 0), ...at(1, 0)], inkFade: fade, rim, rimW: 7, rimDir: [-0.9, 0.1] });
  P.fill([at(-0.1, s * 0.1), at(0.35, s * 0.2), at(0.98, 0, 1), at(0.66, s * 0.9), at(0.3, s * 1.5), at(-0.1, s * 1.4)], { z, clip: q, col: pal[2] });
  if (gleam) P.fill([at(0.24, -s * 0.72, 1), at(0.42, -s * 0.66), at(0.62, -s * 0.36, 1), at(0.46, -s * 0.3), at(0.4, -s * 0.42, 1), at(0.32, -s * 0.34)], { z, clip: q, col: pal[3], a1: gleam });
  P.line([at(0.3, s * 0.12), at(0.6, s * 0.12), at(0.86, 0)], [0, 1.8, 0], INK, { z, clip: q, a1: 0.8 });
}
const locks = (P, list, o) => list.forEach((l, i) => lock(P, l, { ...o, i: i + (o.seed ?? 0) }));

// ---- the face -------------------------------------------------------------------------------------------------------------------------------------
// lid 0 shut .. 1 wide; devil 0 a tired kind eye, 1 a red slit cut on the slant
function eye(P, side, { lid = 0.6, devil = 0, look = [0, 0], glow = 0, dim = 0, iris, fear = 0 }) {
  const m = side ? flip : id, d = devil, cx = 562, cy = 234, z = 20;
  const top = [[518, mix(236, 226, d), 1], [530, mix(214, 214, d)], [560, mix(203, 214, d)], [592, mix(210, 228, d)], [608, mix(230, 249, d), 1]], bot = [[596, mix(254, 257, d)], [566, mix(263, 260, d)], [536, mix(256, 248, d)]];
  const yb = (x) => mix(mix(244, 256, d), mix(263, 262, d), Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 518) / 90)))), up = top.map(([x, y, c], i) => (i === 0 || i === 4 ? [x, mix(yb(x) - 4, y, Math.min(1, lid * 1.4)), c] : [x, mix(yb(x) - 2, y, lid), c]));
  if (lid < 0.06) { P.line(m([[516, 240], [538, 252], [566, 257], [592, 254], [610, 246]]), [1, 6, 7, 5, 1], INK, { z }); return; }
  const q = m([...up, ...bot]), [[ex, ey]] = m([[cx + 4, cy + mix(4, 6, d)]]), X = ex + look[0], Y = ey + look[1], on = { z, clip: q, wob: 0 };
  P.fill(q, { z, col: d > 0.5 ? "#f0c9c4" : "#fffaf2", col2: d > 0.5 ? "#7c4a66" : "#bdb2cc", grad: [ex, ey + 2, ex, ey - 14], hard: 0.8, wob: 0.2 });
  const rx = mix(19, 17, d) * (1 - 0.45 * fear), ry = mix(25, 21, d) * (1 - 0.45 * fear);
  P.fill(oval(X, Y, rx, ry, 18), { ...on, col: iris?.[0] ?? (d > 0.5 ? [1.5, 0.14, 0.12] : "#a4482e"), col2: iris?.[1] ?? (d > 0.5 ? "#6c0716" : "#3c1418"), grad: [X, Y + ry * 0.7, X, Y - ry * 0.5], hard: 0.5, ink: d > 0.5 ? "#3a0410" : "#241014", inkW: 3.4, inkV: 0.1 });
  if (d > 0.5) { P.fill([[X, Y - 21, 1], [X + 5, Y], [X, Y + 21, 1], [X - 5, Y]], { ...on, col: "#12020a" }); } else P.fill(oval(X, Y, 8 - 4 * fear, 11 - 6 * fear, 12), { ...on, col: "#1c0c10" });
  P.fill(oval(X - 7, Y - 9, mix(6, 3.6, d), mix(6.4, 3.4, d), 10), { ...on, col: [1.6, 1.5, 1.5] }); if (d < 0.5) P.fill(oval(X + 7, Y + 10, 3, 3, 8), { ...on, col: "#ffd9c0" });
  if (dim) P.fill(q, { z, col: "#1a0c24", a1: dim, wob: 0 });
  P.line(m([[511, up[0][1] + 5], ...up.map(([x, y]) => [x, y - 1]), [613, up[4][1] + 3]]), [0, 5, 8, 8, 6, 4, 0], INK, { z: z + 1, wob: 0.2 });
  P.line(m([[514, up[0][1] + 1], [506, up[0][1] - 7]]), [5, 0], INK, { z: z + 1 });
  P.line(m([[524, up[1][1] - 9], [558, up[2][1] - 11], [592, up[3][1] - 9]]), [0, 2.4, 0], INK, { z, a1: 0.7 });
  P.line(m([[540, 265], [566, 269], [592, 262]]), [0, 2, 0], INK, { z, a1: 0.6 });
  if (d < 0.5) P.line(m([[532, 277], [558, 283], [586, 278]]), [0, 2.6, 0], "#5c4a66", { z, a1: 0.8 });
  if (glow) P.fill(oval(X, Y, 62, 34, 14), { z: z + 1, col: [1.1 * glow, 0.06 * glow, 0.05 * glow], add: 1, soft: 34, wob: 0 });
}
// light: a key of LIT. smile 0..1, fang 0..1, shade 0..1: how far the shadow of the brim or the fringe comes down (1 covers the eyes)
export function face(P, o = {}) {
  const { light = "shop", devil = 0, smile = 1, shade = 0.3, sweat, t = 0 } = o, C = LIT[light], on = { clip: SK };
  P.fill(SK, { col: C.fur[0], col2: C.fur[1], grad: [610, 200, 760, 330], hard: 0.94, jag: 8, ink: INK, inkW: 4.4, rim: devil || light === "night" ? C.rim : undefined, rimW: 10, rimDir: [-0.9, 0.35] });
  // the pale lower face and its shadow
  const pale = both([[640, 262], [600, 250], [556, 272], [514, 278], [490, 312], [510, 356], [556, 388], [640, 402]]);
  P.fill(pale, { ...on, z: 3, clipZ: 0, col: C.pale[0], col2: C.pale[1], grad: [600, 290, 740, 380], hard: 0.95, jag: 8, wob: 1.4 });
  P.fill([[500, 372], [560, 366], [640, 380], [720, 366], [790, 330], [800, 430], [480, 430]], { ...on, z: 3, clipZ: 0, col: C.pale[1], a1: 0.9 });
  // the far side of the face
  P.fill([[716, 96], [742, 170], [736, 216], [764, 262], [752, 306], [764, 344], [730, 392], [840, 400], [840, 96]], { ...on, z: 3, clipZ: 0, col: C.dusk, a1: 0.42 });
  if (shade > 0.01) { const y = mix(150, 330, shade); P.fill([[440, 90], [840, 90], [840, y - 24], [772, y - 4], [716, y + 8], [664, y - 14], [640, y + 2], [616, y - 14], [560, y + 8], [508, y - 4], [440, y - 24]], { ...on, z: 5, clipZ: 0, col: C.dusk, a1: 0.8 }); }
  if (!devil && light === "shop") for (const m of sides) P.fill(oval(...m([[512, 296]])[0], 24, 11, 14), { ...on, z: 8, clipZ: 0, col: "#ff9a94", a1: 0.55, soft: 6 });
  // the whisker pads, the nose, the mouth
  for (const m of sides) {
    P.fill(m([[640, 300], [622, 286], [592, 284], [568, 302], [566, 330], [590, 346], [620, 342], [640, 330, 1]]), { z: 26, col: C.pale[0], col2: C.pale[1], grad: m === id ? [600, 300, 610, 344] : [660, 300, 690, 342], hard: 0.95, jag: 5, ink: INK, inkW: 1.6, inkA: 0.45 });
    for (const [x, y] of [[588, 312], [604, 322], [584, 328]]) P.fill(oval(...m([[x, y]])[0], 2.4, 2.2, 6), { z: 28, col: INK, wob: 0 });
    for (let i = 0; i < 3; i++) P.line(m([[576, 312 + i * 9], [520, 306 + i * 15], [446 + i * 8, 304 + i * 25 + 3 * Math.sin(t * 3 + i)]]), [2.6, 2, 0], i === 1 ? INK : C.pale[0], { z: 34, a1: 0.85 });
  }
  const nose = both([[640, 266], [618, 266], [605, 276], [612, 291], [630, 301], [640, 304]]);
  P.fill(nose, { z: 40, col: "#4b4258", col2: "#1d1626", grad: [632, 270, 646, 292], hard: 0.9, ink: INK, inkW: 3 });
  P.line([[620, 274], [634, 271], [648, 272]], [0, 4.4, 0], devil ? "#d9888c" : "#d8cfe4", { z: 40, a1: 0.9 });
  P.line([[640, 304], [640, 326]], [3, 3], INK, { z: 30 });
  const s = smile;
  if (o.mouth === "smirk") { P.line([[580, 340], [612, 344], [640, 329], [668, 343], [694, 334], [712, 312], [718, 306]], [0, 3.6, 4, 4.4, 4.6, 4, 0], INK, { z: 30 }); P.fill([[676, 341, 1], [698, 330, 1], [692, 352, 1]], { z: 30, col: "#ffffff", ink: INK, inkW: 2.4 }); }
  else if (o.mouth === "fear") { P.fill([[596, 344], [640, 332], [684, 344], [676, 380], [640, 388], [604, 380]], { z: 30, col: "#5a1030", col2: "#1c0418", grad: [640, 384, 640, 340], hard: 0.8, ink: INK, inkW: 4 }); P.fill([[602, 346, 1], [640, 335], [678, 346, 1], [672, 354, 1], [640, 346], [608, 354, 1]], { z: 30, col: "#ffffff", ink: INK, inkW: 1.6 }); }
  else if (devil) { P.line([[584, 343], [612, 341], [640, 329], [668, 341], [694, 338], [710, 324]], [0, 4.4, 4, 4.4, 4, 0], INK, { z: 30 }); P.fill([[676, 339, 1], [690, 339, 1], [684, 358, 1]], { z: 30, col: "#fff8f0", ink: INK, inkW: 2.4 }); } else {
    P.line([[572, 330 - 6 * s], [590, 343], [614, 346], [640, 329], [666, 346], [690, 343], [708, 330 - 6 * s]], [0, 3.6, 4, 3.4, 4, 3.6, 0], INK, { z: 30 });
    if (s > 0.05) { P.line([[616, 360], [640, 364], [664, 360]], [0, 2.4, 0], INK, { z: 24, a1: 0.7 }); for (const m of sides) P.line(m([[568, 332], [562, 322], [566, 312]]), [3, 3, 0], INK, { z: 30, a1: s }); }
  }
  if (sweat) P.fill([[486, 196, 1], [476, 216], [486, 226], [497, 216]], { z: 24, col: "#e4f4ff", col2: "#8ab8e8", grad: [482, 200, 494, 224], ink: INK, inkW: 2.4 });
  for (const n of o.one ? [0] : [0, 1]) eye(P, n, o);
  for (const m of sides) P.fill(m(o.fear ? [[512, 206, 1], [540, 176], [584, 166], [606, 172, 1], [580, 180], [546, 190]] : devil ? [[512, 196, 1], [548, 192], [596, 218], [618, 238, 1], [590, 224], [546, 204]] : [[516, 190], [548, 178], [586, 178], [604, 184, 1], [584, 187], [548, 188]]), { z: 22, col: C.hair[1], ink: INK, inkW: 3 });
}

// ---- first form ---------------------------------------------------------------------------------------------------------------------------------------
const BACK = [
  [[540, 170], [400, 236], 92, -12], [[740, 170], [884, 230], 92, 12], [[530, 210], [410, 318], 88, -14], [[750, 210], [868, 322], 88, 14], [[528, 250], [446, 398], 80, -10], [[752, 250], [838, 396], 80, 10],
  [[580, 120], [430, 128], 88, -18], [[700, 120], [854, 120], 88, 18], [[590, 110], [494, 30], 88, -16], [[690, 110], [800, 22], 90, 16], [[620, 100], [578, -8], 92, -14], [[668, 100], [696, -22], 94, 16],
];
const FRINGE = [[[520, 150], [476, 322], 58, 16], [[760, 150], [806, 318], 58, -16], [[556, 160], [530, 250], 52, 10], [[728, 160], [752, 252], 50, -10], [[592, 156], [570, 236], 56, 14], [[694, 156], [716, 232], 54, -12], [[668, 154], [674, 246], 58, -14], [[626, 154], [622, 256], 60, 14]];
// the visor: a red band round the head and a dark brim, hair standing out of its open top. lift: how far it has left the head
export function visor(P, { light = "shop", burn = 0, t = 0 } = {}) {
  const dark = light !== "shop", c = dark ? ["#a2203a", "#4c0e2c"] : ["#ee4034", "#a01a26"], b = dark ? ["#2c2444", "#120c20"] : ["#4a3f56", "#211a2c"];
  const band = [[486, 176, 1], [498, 116], [560, 84], [640, 76], [720, 84], [782, 116], [794, 176, 1], [720, 146], [640, 138], [560, 146]], z = 26;
  const cut = burn > 0 ? Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.2832, r = 330 * burn * (0.7 + 0.6 * hash(i + Math.floor(t * 12))); return [560 + r * Math.cos(a), 170 + r * 0.8 * Math.sin(a), 1]; }) : undefined, o = { z, cut };
  P.fill(band, { ...o, col: c[0], col2: c[1], grad: [600, 100, 730, 150], hard: 0.95, jag: 5, ink: INK, inkW: 4.4, rim: dark ? "#ff6a6a" : "#ffd0a0", rimW: 5, rimDir: [-0.4, -0.9] });
  P.fill([[592, 88, 1], [640, 80], [688, 88, 1], [682, 136, 1], [640, 132], [598, 136, 1]], { ...o, z: z + 2, col: dark ? "#8a7a9c" : "#fff2d8", col2: dark ? "#4c3f66" : "#e2b98c", grad: [610, 90, 676, 136], hard: 0.95, ink: INK, inkW: 3 });
  P.fill([[640, 92, 1], [656, 109, 1], [640, 126, 1], [624, 109, 1]], { ...o, z: z + 2, col: dark ? "#a2203a" : "#f2b12c", ink: INK, inkW: 2.6 });
  const brim = [[478, 182, 1], [500, 158], [566, 140], [640, 134], [714, 140], [780, 158], [802, 182, 1], [776, 206], [712, 196], [640, 192], [568, 196], [504, 206]];
  P.fill(brim, { ...o, z: z + 14, col: b[0], col2: b[1], grad: [640, 150, 640, 186], hard: 0.95, jag: 4, ink: INK, inkW: 4.6, rim: dark ? "#ff6a6a" : "#ffc98a", rimW: 6, rimDir: [-0.3, -0.95] });
  P.line([[500, 192], [568, 184], [640, 180], [712, 184], [780, 192]], [0, 2.4, 2.4, 2.4, 0], c[0], { ...o, z: z + 14, clip: brim });
  if (cut) P.line([...cut, cut[0]], [9, 9], [2.6, 0.9, 0.25], { z: z + 14, wob: 0, clip: [[440, 60], [840, 60], [840, 220], [440, 220]] });
}
export function crewBody(P, { light = "shop" } = {}) {
  const C = LIT[light], dark = light !== "shop", c = dark ? ["#8c1c34", "#430c28"] : ["#e63a30", "#9c1a28"], k = dark ? ["#2a2342", "#130d20"] : ["#473c54", "#1f1829"];
  P.fill(both([[640, 372], [540, 372], [520, 430], [430, 470], [320, 520], [262, 620], [244, 800], [640, 800]]), { col: c[0], col2: c[1], grad: [560, 480, 860, 640], hard: 0.95, jag: 10, ink: INK, inkW: 5 });
  for (const m of sides) {
    P.fill(m([[520, 424, 1], [430, 470], [318, 520], [262, 620], [246, 760, 1], [352, 760, 1], [380, 620], [470, 520], [548, 486, 1]]), { col: k[0], col2: k[1], grad: m === id ? [300, 520, 440, 640] : [980, 520, 830, 560], hard: 0.95, jag: 8, ink: INK, inkW: 4.4, rim: C.rim, rimW: 6, rimDir: [-0.8, -0.6] });
    P.line(m([[358, 760], [388, 624], [476, 528], [552, 494]]), [4, 4, 4, 4], dark ? "#b98a3c" : "#ffc648");
  }
  P.fill([[548, 366], [732, 366], [742, 430], [640, 520], [538, 430]], { col: C.pale[1], col2: C.fur[1], grad: [640, 500, 640, 400], hard: 0.95, ink: INK, inkW: 4 });
  for (const m of sides) P.fill(m([[536, 382, 1], [516, 428], [560, 516, 1], [636, 500, 1], [582, 440]]), { col: k[0], col2: k[1], grad: m === id ? [530, 420, 600, 480] : [740, 420, 690, 480], hard: 0.95, ink: INK, inkW: 4.4 });
  P.line([[640, 504], [640, 800]], [4, 4], INK); for (const y of [548, 620]) P.fill(oval(652, y, 7, 7, 10), { col: "#fff0d0", ink: INK, inkW: 2.6 });
  // the name tag, with a line where a name would be
  P.fill([[716, 556, 1], [826, 548, 1], [830, 598, 1], [720, 606, 1]], { col: "#fff6e0", col2: "#dcc4a4", grad: [730, 556, 820, 600], hard: 0.9, ink: INK, inkW: 3.6 }); P.line([[732, 580], [812, 573]], [6, 6], c[1]); P.line([[734, 592], [784, 588]], [3, 3], "#b9a694");
}
export function crewHead(P, o = {}) {
  const { light = "shop", t = 0, wear = true, wind = 1, blow, burn, horn = 0, lift } = o, pal = LIT[light].hair, w = { pal, t, wind, blow, rim: LIT[light].rim };
  P.with(turn(o), () => {
    locks(P, BACK, { ...w, z: -16 });
    P.fill([[474, 250], [480, 150], [540, 92], [640, 74], [740, 92], [800, 150], [806, 250], [640, 200]], { z: -12, col: pal[1], ink: INK, inkW: 3 });
    if (horn > 0) horns(P, { k: horn });
    face(P, o);
    P.fill([[474, 212, 1], [484, 140], [548, 96], [640, 84], [732, 96], [796, 140], [806, 212, 1], [770, 172], [640, 168], [510, 172]], { z: 12, col: pal[1] });
    locks(P, FRINGE, { ...w, z: 18, wind: wind * 0.5, seed: 30, rim: undefined, leaf: 0.6, fade: 0 });
    if (wear) P.with(lift ?? ((x, y) => [x, y]), () => visor(P, { light, burn, t }));
  });
}

// ---- the demon lord -------------------------------------------------------------------------------------------------------------------------------------
const HORN = [[540, 138, 40], [486, 106, 42], [430, 66, 38], [394, 6, 31], [390, -48, 23], [416, -92, 13], [462, -122, 0]];
// k: how much of it has grown; one of the two broke off long ago
export function horns(P, { k = 1, rim = RED, z = -8 } = {}) {
  for (const [n, m] of [[0, id], [1, flip]]) {
    const full = n ? HORN.slice(0, 4).map(([x, y, w]) => [x, y, w * 1.04]) : HORN, N = full.length - 1, end = N * Math.min(1, k), c = [];
    for (let i = 0; i <= N; i++) { if (i <= end) c.push(full[i]); else { const u = end - (i - 1); if (u > 0.02) c.push(full[i].map((v, j) => mix(full[i - 1][j], v, u))); break; } }
    if (c.length < 2) continue;
    const e = c.at(-1), broke = n && k >= 1, s = broke ? c : c.map(([x, y, w], i) => [x, y, i === c.length - 1 ? 0 : w]);
    const q = m(tube(s, broke ? [[0.8, 26], [0.5, -4], [0.1, 38], [-0.3, 2], [-0.7, 20]].map(([v, h]) => { const p = c.at(-2), l = Math.hypot(e[0] - p[0], e[1] - p[1]), dx = (e[0] - p[0]) / l, dy = (e[1] - p[1]) / l; return [e[0] - dy * e[2] * v + dx * h, e[1] + dx * e[2] * v + dy * h, 1]; }) : undefined));
    P.fill(q, { z, col: "#5b4a66", col2: "#1c1226", grad: n ? [840, 60, 800, 110] : [420, 0, 470, 60], hard: 0.95, jag: 10, ink: INK, inkW: 5, rim, rimW: 11, rimDir: [-0.95, 0.1] });
    for (let i = 0; i < c.length - 1; i++) for (const u of [0.25, 0.75]) { const a = c[i], b = c[i + 1], x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), w = mix(a[2], b[2], u), l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l; P.line(m([[x - dy * w, y + dx * w], [x + dx * w * 0.5, y + dy * w * 0.5], [x + dy * w, y - dx * w]]), [1.5, 3.6, 1.5], INK, { z, clip: q, a1: 0.9 }); P.line(m([[x + dx * 7 - dy * w * 0.8, y + dy * 7 + dx * w * 0.8], [x + dx * (w * 0.5 + 7), y + dy * (w * 0.5 + 7)]]), [0, 2.4], "#a58a9c", { z, clip: q, a1: 0.8 }); }
  }
}
const MANE = [
  [[560, 200], [330, 700], 190, -66], [[720, 200], [956, 694], 190, 66], [[536, 180], [322, 520], 150, -56], [[744, 180], [966, 512], 150, 56], [[528, 150], [356, 340], 122, -40], [[752, 150], [930, 330], 122, 40],
  [[540, 300], [392, 780], 150, -30], [[740, 300], [892, 780], 150, 30], [[548, 120], [400, 186], 104, -26], [[732, 120], [884, 176], 104, 26],
];
const TOP = [[[600, 104], [508, 38], 96, -20], [[684, 104], [782, 34], 96, 20], [[624, 100], [580, 8], 92, -16], [[664, 100], [708, 2], 96, 18]];
const BANGS = [[[512, 140], [442, 430], 92, 34], [[768, 140], [842, 436], 92, -34], [[546, 108], [506, 300], 92, 24], [[734, 108], [776, 294], 88, -24], [[700, 88], [722, 226], 86, -24], [[590, 88], [566, 224], 86, 22], [[664, 80], [676, 246], 84, -22], [[628, 78], [622, 276], 82, 22]];
// grow 0..1: the length of the hair
export function lordHead(P, o = {}) {
  const { t = 0, wind = 1.6, grow = 1, horn = 1, blow = [0, 0], light = "demon", over } = o, pal = LIT[light].hair, w = { pal, t, wind, blow, rim: LIT[light].rim }, len = (l) => l.map(([r, e, W, b]) => [r, [mix(r[0], e[0], grow), mix(r[1], e[1], grow)], W, b * grow]);
  P.with(turn(o), () => {
    if (grow > 0.02) locks(P, len(MANE), { ...w, z: -30, ink: 4 });
    P.fill([[470, 270], [470, 160], [530, 78], [640, 44], [750, 78], [810, 160], [810, 270], [640, 220]], { z: -14, col: pal[1], ink: INK, inkW: 4 });
    if (horn > 0) horns(P, { k: horn });
    locks(P, TOP, { ...w, z: -10, seed: 40 });
    face(P, { devil: 1, light, lid: 0.6, shade: 0.66, glow: 0.55, ...o });
    P.fill([[472, 220, 1], [478, 138], [544, 82], [640, 62], [736, 82], [802, 138], [808, 220, 1], [764, 150], [700, 124], [640, 120], [580, 124], [516, 150]], { z: 14, col: pal[1], col2: pal[0], grad: [600, 70, 660, 130], hard: 0.6, jag: 18, ink: INK, inkW: 3 });
    locks(P, BANGS, { ...w, z: 24, seed: 60, wind: wind * 0.5, leaf: 0.5, fade: 0.1, rim: undefined });
    over?.(P);
  });
}
const wave = (t, x, k = 1) => k * 9 * Math.sin(t * 4 + x * 0.012);
// the cloak: a standing collar lined in red, gold clasps, shoulders wider than the frame. open 0..1 as it falls into place
export function cloakBack(P, { open = 1 } = {}) {
  const h = (y) => mix(560, y, open);
  P.fill(both([[640, h(300)], [470, h(300)], [330, h(190)], [196, h(84), 1], [180, h(260)], [250, 470], [430, 620], [640, 660]]), { z: 0, col: "#a5142a", col2: "#4d0820", grad: [420, h(200), 560, h(470)], hard: 0.8, jag: 20, ink: INK, inkW: 5.5 });
  for (const m of sides) for (const [a, b] of [[262, 420], [310, 470], [360, 520]]) P.line(m([[a, h(a * 0.5 + 44)], [a + 34, h(360)], [b + 60, 520]]), [0, 6, 0], "#2c0416", { a1: 0.8 });
}
export function cloak(P, { t = 0, rim = RED } = {}) {
  const f = (x) => wave(t, x);
  P.fill(both([[640, 372], [540, 380], [524, 450], [560, 640], [600, 820], [640, 820]]), { col: "#e2cfc9", col2: "#7d6484", grad: [610, 480, 700, 560], hard: 0.94, jag: 10, ink: INK, inkW: 4 });
  for (const m of sides) {
    const s = m === id ? 1 : -1, q = m([[470, 470, 1], [380, 486], [250, 520], [120, 590], [40, 700 + f(40)], [0, 860], [600, 860, 1], [584, 740], [548, 600], [516, 520]]);
    P.fill(q, { col: "#2b2038", col2: "#0f0916", grad: s > 0 ? [200, 560, 470, 720] : [1000, 520, 800, 600], hard: 0.92, jag: 26, ink: INK, inkW: 6, rim, rimW: 13, rimDir: [-0.75, -0.65] });
    for (const [x, y, a] of [[200, 590, 0], [300, 560, 1], [398, 540, 2], [480, 560, 3]]) P.line(m([[x + 30, y - 20], [x - 6 + f(x) * 0.6, y + 90], [x - 26 + f(x + 40), 860]]), [0, 16, 34], a % 2 ? "#0a0610" : "#3d2c4c", { clip: q });
    // plates on the shoulder, edged in gold
    for (const [dx, dy, k] of [[-34, 44, 1], [0, 0, 0.94]]) { const g = m([[392, 500, 1], [300, 492], [196, 524], [120, 596], [104, 668, 1], [188, 640], [300, 626], [420, 640, 1]].map(([x, y, c]) => [392 + (x - 392) * k + dx, 500 + (y - 500) * k + dy, c])); P.fill(g, { z: 1, col: "#4a3a5c", col2: "#1a1024", grad: s > 0 ? [200, 520, 330, 640] : [1080, 520, 960, 600], hard: 0.93, jag: 12, ink: INK, inkW: 5, rim, rimW: 11, rimDir: [-0.6, -0.8] }); P.line(g.slice(4), [5, 9, 9, 5], INK, { z: 1 }); P.line(g.slice(4), [3, 5.6, 5.6, 3], GOLD[0], { z: 1 }); }
    // the front of the collar, gold at its edge
    const col = m([[196, 84, 1], [236, 230], [330, 370], [452, 470], [560, 540, 1], [520, 620], [404, 590], [288, 508], [216, 390], [184, 236]]);
    P.fill(col, { z: 2, col: "#33253f", col2: "#120a1a", grad: s > 0 ? [290, 300, 430, 420] : [980, 260, 860, 420], hard: 0.92, jag: 14, ink: INK, inkW: 5.5, rim, rimW: 10, rimDir: [-0.9, -0.2] });
    P.line(m([[196, 88], [236, 230], [330, 370], [452, 470], [556, 538]]), [2, 8, 9, 9, 7], INK, { z: 2 }); P.line(m([[197, 92], [236, 230], [330, 370], [452, 470], [554, 536]]), [1, 4.6, 5.6, 5.6, 5], GOLD[0], { z: 2 });
    const [[cx, cy]] = m([[532, 556]]);
    P.fill(oval(cx, cy, 34, 34, 20), { z: 3, col: GOLD[0], col2: GOLD[1], grad: [cx - 18, cy - 20, cx + 18, cy + 20], hard: 0.9, ink: INK, inkW: 5 }); P.fill([[cx, cy - 20, 1], [cx + 15, cy, 1], [cx, cy + 20, 1], [cx - 15, cy, 1]], { z: 3, col: [1.3, 0.14, 0.18], col2: "#5c0618", grad: [cx - 6, cy - 8, cx + 8, cy + 10], hard: 0.9, ink: INK, inkW: 3 });
  }
  for (const y of [0, 24]) { const c = [[560, 564], [598, 588 + y], [640, 597 + y], [682, 588 + y], [720, 564]]; P.line(c, [11, 11], INK, { z: 3 }); P.line(c, [6, 6], GOLD[y ? 1 : 0], { z: 3 }); }
}
export const lord = (P, o = {}) => { cloakBack(P, o); cloak(P, o); lordHead(P, o); };
export const crew = (P, o = {}) => { crewBody(P, o); crewHead(P, o); };
// from behind: the crew seal facing the street
export function crewBack(P, { t = 0, rim = RED } = {}) {
  const pal = ["#2a2140", "#171025", "#0b0713", "#3f2f5c"];
  P.fill(both([[640, 380], [540, 392], [430, 450], [300, 520], [236, 640], [220, 900], [640, 900]]), { col: "#2a1c36", col2: "#120a1a", grad: [500, 440, 820, 640], hard: 0.93, jag: 12, ink: INK, inkW: 5, rim, rimW: 12, rimDir: [0, -1] });
  P.fill(both([[640, 392], [560, 398], [520, 440], [640, 476]]), { col: "#5c1430", col2: "#2c0818", grad: [560, 400, 720, 470], hard: 0.93, ink: INK, inkW: 4 });
  for (const [i, l] of BACK.entries()) lock(P, l, { pal, z: 0, i, t, rim, ink: 4 });
  P.fill([[476, 260], [480, 150], [540, 92], [640, 74], [740, 92], [800, 150], [804, 260], [780, 340], [640, 380], [500, 340]], { col: pal[1], col2: pal[0], grad: [700, 300, 600, 100], hard: 0.9, jag: 18, ink: INK, inkW: 4 });
  for (const [i, l] of [[[540, 210], [500, 420], 90, 14], [[740, 210], [784, 416], 90, -14], [[600, 220], [572, 446], 96, 10], [[690, 220], [704, 440], 96, -10], [[640, 200], [640, 456], 100, 12]].entries()) lock(P, l, { pal, i: i + 20, t, leaf: 0.6, fade: 0.3 });
  P.fill([[480, 176, 1], [496, 118], [560, 86], [640, 78], [720, 86], [784, 118], [800, 176, 1], [724, 148], [640, 140], [556, 148]], { col: "#a81e38", col2: "#4c0c26", grad: [600, 90, 740, 160], hard: 0.93, ink: INK, inkW: 4.4, rim, rimW: 7, rimDir: [0, -1] });
}
// two of the shapes he had before: one armoured and straight-horned, one hooded under a crown
export function earlier(P, n) {
  P.fill(both([[640, 360], [540, 384], [400, 420], [270, 470], [180, 560], [150, 800], [640, 800]]), { col: INK });
  if (n === 0) {
    for (const m of sides) { P.fill(m(tube([[548, 150, 34], [520, 40, 26], [508, -60, 14], [512, -150, 0]])), { col: INK }); for (const [x, y] of [[400, 440], [310, 470], [230, 540]]) P.fill(m([[x - 50, y + 60, 1], [x - 66, y - 76, 1], [x + 44, y + 20, 1]]), { col: INK }); }
    P.fill([[470, 230], [500, 120], [640, 80], [780, 120], [810, 230], [780, 350], [640, 410], [500, 350]], { col: INK });
  } else {
    P.fill([[640, 40, 1], [520, 96], [430, 220], [404, 380], [440, 480], [640, 560], [840, 480], [876, 380], [850, 220], [760, 96]], { col: INK });
    for (let i = -2; i <= 2; i++) P.fill([[640 + 62 * i - 30, 96 + 12 * i * i, 1], [640 + 78 * i, -56 + 26 * i * i, 1], [640 + 62 * i + 30, 96 + 12 * i * i, 1]], { col: INK });
  }
}
