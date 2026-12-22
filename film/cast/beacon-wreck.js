// The opponent: one heap of storm wreckage with two faces, iron to the left and splintered hull to the right, each throwing its own answer.
import { hash } from "./seal-head.js";
import { INK, SUN, glint, inked, ring } from "./beacon-head.js";

export const ANSWERS = { a: { hot: [2.4, 0.25, 1.3], col: "#ff2f8e", deep: "#5c0636" }, b: { hot: [1.1, 2.3, 0.25], col: "#9cff2a", deep: "#1f4a06" }, sun: { hot: [2.6, 2.1, 0.8], col: "#ffd21f", deep: "#8a4a00" } };
// struck: both faces go out
const DEAD = { hot: [0.05, 0.06, 0.1], col: "#343a5e", deep: "#05060f" };
export const WRECK_MOUTHS = { a: [392, 424], b: [888, 424] };
const RIM = "#6f8fff";
const sharp = (pts) => pts.map(([x, y]) => [x, y, 1]);
// a jaw coming open: everything from y0 down drops with it
const gape = (pts, y0, drop) => pts.map(([x, y]) => [x, y >= y0 ? y + drop : y]);
// a head on its neck: dx, dy move it, rot and s turn and swell it about the neck
const NECKS = { a: [410, 520], b: [868, 540] };
const headFn = (kind, { dx = 0, dy = 0, rot = 0, s = 1 } = {}) => { const [cx, cy] = NECKS[kind], c = Math.cos(rot) * s, n = Math.sin(rot) * s; return (x, y) => [cx + dx + (x - cx) * c - (y - cy) * n, cy + dy + (x - cx) * n + (y - cy) * c]; };
// where a head's open mouth is, in the wreck's design units
export const mouthOf = (kind, h = {}) => { const [x, y] = WRECK_MOUTHS[kind]; return headFn(kind, h)(x, y + 16 + 0.55 * (h.jaw ?? 0) * 110); };

// the neck it rears on: riveted drums under the iron face, a bundle of broken hull ribs under the other
function neck(Q, kind, h) {
  const [cx, cy] = NECKS[kind], side = kind === "a" ? -1 : 1, top = headFn(kind, h)(cx, cy - 70), base = [cx + side * 40, 800];
  for (let i = 0; i < 8; i++) {
    const u = i / 7, x = base[0] + (top[0] - base[0]) * u + side * 70 * Math.sin(Math.PI * u), y = base[1] + (top[1] - base[1]) * u, r = 112 - 36 * u, tilt = (h.rot ?? 0) * u + side * 0.25 * Math.cos(Math.PI * u);
    const at = ([a, b]) => [x + a * Math.cos(tilt) - b * Math.sin(tilt), y + a * Math.sin(tilt) + b * Math.cos(tilt)];
    const q = (kind === "a" ? [[-r, -34], [0, -46], [r, -34], [r * 1.05, 24], [0, 44], [-r * 1.05, 24]] : [[-r, -50], [-r * 0.3, -30], [r * 0.2, -56], [r, -26], [r * 0.8, 40], [0, 24], [-r * 0.9, 48]]).map(at);
    Q.fill(sharp(q), { col: kind === "a" ? "#2e3154" : "#3a2640", ink: INK, inkW: 7, rim: RIM, rimW: 14, rimDir: [side * 0.9, -0.45], tex: 0.6, shade: "#0e0f22", shadeW: 30 });
    if (kind === "a") for (const a of [-0.62, 0, 0.62]) Q.fill(ring(...at([r * a, -12]), 7, 7, 8), { col: "#5a629a", ink: INK, inkW: 2.4 });
    else Q.line([at([-r * 0.5, -34]), at([-r * 0.3, 30])], [0, 8, 0], INK);
  }
}
// the hole the light has been through: torn plate bent out round it, sky and broken ribs behind; hot: the lip still glowing
function hole(Q, x, y, r, plate, hot = 0) {
  if (r < 2) return;
  const n = 19, at = (a, d) => [x + d * r * Math.cos(a), y + d * r * Math.sin(a), 1];
  const edge = (s) => Array.from({ length: n }, (_, i) => at(((i + 0.8 * hash(i + 7)) / n) * 6.283, s * (0.55 + 0.6 * hash(i + 3) * hash(i + 11) + 0.25 * hash(i))));
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.5 * hash(i), d = 1.3 + 0.7 * hash(i + 2); Q.line([at(a, 0.8), at(a + 0.16, 1.15), at(a + 0.02, d)], [8, 5, 0], INK); }
  Q.fill(edge(1.14), { col: "#05060f", wob: 0 });
  const gap = edge(0.95);
  Q.fill(gap, { col: "#2b4a94", col2: "#cfe2ff", grad: [x, y - r, x, y + r], hard: 0.35, ink: hot > 0 ? [1.9, 1.0, 0.15] : INK, inkW: hot > 0 ? 4 + 6 * hot : 4 });
  for (const [a, b, w] of [[2.6, 0.5, 15], [4.4, 1.3, 10]]) Q.line([at(a, 1.05), at((a + b) / 2 + 0.3, 0.2), at(b, 0.45)], [w, w * 0.6, 0], "#0a0b1c", { clip: gap });
  for (let i = 0; i < 6; i++) { // flaps of plate curled back off the rim
    const a = i * 1.05 + 0.7 * hash(i + 4), L = 1.25 + 0.6 * hash(i + 9);
    Q.fill([at(a - 0.28, 0.9), at(a - 0.05, L), at(a + 0.14, L * 0.82), at(a + 0.3, 0.92), at(a, 0.72)], { col: plate, ink: INK, inkW: 5, rim: "#c8d4ff", rimW: 8, rimDir: [-0.7, -0.7] });
  }
}

function beam(P, a, b, w, col, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * w * 0.5, ny = (dx / L) * w * 0.5;
  // a plank snapped at both ends
  P.fill(sharp([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] + dx * 0.06 + nx * 0.2, b[1] + dy * 0.06 + ny * 0.2], [b[0] - dx * 0.02 - nx * 0.3, b[1] - dy * 0.02 - ny * 0.3], [b[0] + dx * 0.04 - nx, b[1] + dy * 0.04 - ny], [a[0] - nx, a[1] - ny], [a[0] - dx * 0.05 - nx * 0.1, a[1] - dy * 0.05 - ny * 0.1]]),
    { col, ink: INK, inkW: 4, rim: RIM, rimW: w * 0.16, rimDir: [-0.5, -0.86], tex: 0.6, ...o });
  for (const s of [-0.18, 0.2]) P.line([[a[0] + nx * s * 2, a[1] + ny * s * 2], [b[0] - dx * 0.12 + nx * s * 2.4, b[1] - dy * 0.12 + ny * s * 2.4]], [0, 3, 0], INK);
  for (const u of [0.08, 0.9]) P.fill(ring(a[0] + dx * u, a[1] + dy * u, Math.max(2.5, w * 0.08), Math.max(2.5, w * 0.08), 7), { col: "#55608c", ink: INK, inkW: 2 });
}
function chain(P, a, b, sag, n, t, seed) {
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = a[0] + (b[0] - a[0]) * u + 6 * u * (1 - u) * Math.sin(t * 2 + seed) * 4, y = a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u);
    const q = ring(x, y, i % 2 ? 9 : 15, i % 2 ? 17 : 11, 9);
    P.fill(q, { col: "#2b3050", ink: INK, inkW: 3, rim: RIM, rimW: 4, rimDir: [-0.6, -0.8] });
    if (!(i % 2)) P.fill(ring(x, y, 6, 4, 8), { col: "#05060f" });
  }
}

function sail(P, pts, t, seed) {
  const q = pts.map(([x, y, c], i) => [x + 9 * Math.sin(t * 4 + i + seed), y + 6 * Math.sin(t * 5 + i * 2 + seed), c ?? 1]);
  P.fill(q, { col: "#272b52", col2: "#141633", grad: [q[0][0], q[0][1], q[0][0] + 60, q[0][1] + 260], hard: 0.6, jag: 20, ink: INK, inkW: 4.5, tex: 0.5, rim: RIM, rimW: 7, rimDir: [-0.5, -0.86] });
}

// the iron face: boiler plate, porthole eyes, a furnace grate for a mouth
function ironFace(P, t, glow, dead, jaw = 0) {
  const drop = jaw * 110, g = dead ? DEAD : ANSWERS.a, q = gape([[266, 196], [318, 118], [430, 96], [540, 134], [588, 232], [566, 360], [536, 470], [446, 532], [330, 512], [266, 430], [244, 306]], 425, drop);
  P.fill(sharp(q), { col: "#2a2c4e", col2: "#141530", grad: [330, 160, 520, 480], hard: 0.6, jag: 30, ink: INK, inkW: 7, tex: 0.55, rim: RIM, rimW: 14, rimDir: [-0.9, -0.45] });
  const on = { clip: q };
  P.fill(sharp([[260, 190], [324, 122], [430, 100], [530, 136], [440, 150], [340, 190], [290, 280], [250, 300]]), { ...on, col: "#414672" });
  P.fill(sharp(gape([[590, 230], [566, 360], [536, 470], [446, 532], [330, 512], [420, 488], [500, 440], [528, 350], [530, 240]], 425, drop)), { ...on, col: "#0c0d20" });
  for (const s of [[[260, 250], [420, 232], [590, 262]], [[270, 390], [400, 372], [560, 396]], [[430, 100], [418, 232], [430, 300]]]) { P.line(s, [5, 7, 5], INK, on); P.line(s.map(([x, y]) => [x, y + 8]), [2, 3, 2], "#525a90", on); }
  for (let i = 0; i < 30; i++) { const x = i < 14 ? 276 + i * 23 : 292 + (i % 2) * 250, y = i < 14 ? 242 + 8 * Math.sin(i) : 150 + (i - 14) * 22; P.fill(ring(x, y, 6, 6, 8), { ...on, col: "#5a629a", ink: INK, inkW: 2.4 }); }
  // a slab of brow, and the eyes under it
  P.fill(sharp([[286, 236], [350, 214], [440, 262], [530, 240], [548, 278], [440, 316], [346, 270], [278, 278]]), { col: "#383c68", ink: INK, inkW: 6, rim: RIM, rimW: 8, rimDir: [-0.4, -0.9], tex: 0.5 });
  for (const [x, y, r] of [[350, 304, 36], [486, 318, 28]]) {
    P.fill(ring(x, y, r * 2.4), { col: g.hot, a1: 0.16 * glow, add: 1, soft: r * 1.3, wob: 0 });
    P.fill(ring(x, y, r), { col: "#4a5080", ink: INK, inkW: 6, shade: "#1a1c38", shadeW: 16 });
    P.fill(ring(x, y, r * 0.66), { col: g.deep, ink: INK, inkW: 4 });
    P.fill(ring(x, y + 3, r * 0.42, r * 0.42 * (0.85 + 0.15 * Math.sin(t * 17 + x))), { col: g.hot.map((v) => v * glow), soft: 2.5 });
    P.fill(ring(x, y + 3, r * 0.09, r * 0.3, 8), { col: INK });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; P.fill(ring(x + r * 0.83 * Math.cos(a), y + r * 0.83 * Math.sin(a), 3.5, 3.5, 7), { col: "#8a92c8" }); }
  }
  // grate
  const m = gape([[304, 390], [366, 414], [430, 396], [506, 410], [488, 468], [430, 492], [358, 486], [314, 446]], 440, drop);
  P.fill(sharp(m), { col: g.deep, ink: INK, inkW: 7 });
  P.fill(ring(396, 448 + drop * 0.6, 78, 40 + drop * 0.4), { clip: m, col: g.hot.map((v) => v * glow * 0.85), soft: 22 });
  // shut, the grate is barred; open, the bars have parted into iron fangs above and below
  if (jaw < 0.25) for (let x = 324; x < 500; x += 30) { P.line([[x, 384], [x - 3, 440], [x, 500]], [13, 11, 13], INK, { clip: m }); P.line([[x - 4, 390], [x - 6, 440], [x - 3, 494]], [3, 3, 3], g.col, { clip: m, a1: 0.8 }); }
  else for (let i = 0; i < 6; i++) { const x = 324 + 31 * i, L = 34 + 20 * hash(i), up = 398 + 6 * Math.sin(i * 2.1), lo = 486 + drop - 26 * Math.abs(i - 2.5) * 0.5; for (const [y, d] of [[up, L], [lo, -L * 0.85]]) P.fill(sharp([[x - 14, y], [x + 16, y + 2], [x + 2, y + d]]), { col: "#9aa2d0", ink: INK, inkW: 4, shade: "#4a5080", shadeW: 9, clip: m }); }
  // a stovepipe horn
  beam(P, [320, 150], [246, 22], 62, "#24264a"); P.fill(ring(246, 22, 40, 17), { col: "#05060f", ink: "#525a90", inkW: 5 });
}
// the hull face: split planks, slit eyes, splinters for teeth
function hullFace(P, t, glow, dead, jaw = 0) {
  const drop = jaw * 110, g = dead ? DEAD : ANSWERS.b, q = gape([[700, 150], [770, 70], [806, 130], [862, 58], [884, 128], [968, 106], [1010, 204], [1040, 312], [996, 420], [940, 528], [838, 560], [760, 486], [710, 366], [688, 244]], 450, drop);
  P.fill(sharp(q), { col: "#38243c", col2: "#1a1028", grad: [960, 160, 740, 500], hard: 0.6, jag: 34, ink: INK, inkW: 7, tex: 0.7, rim: RIM, rimW: 13, rimDir: [0.85, -0.5] });
  const on = { clip: q };
  for (let i = 0; i < 8; i++) { const x = 716 + i * 44; P.line([[x + 26, 40], [x - 6 + 10 * hash(i), 300], [x + 8, 600]], [7, 8, 6], INK, on); P.line([[x + 36, 40], [x + 4 + 10 * hash(i), 300], [x + 18, 600]], [2.6, 3, 2], "#6a4468", on); for (let k = 0; k < 3; k++) { const y = 130 + 130 * k + 60 * hash(i * 3 + k); P.line([[x + 20, y], [x + 10, y + 34], [x + 15, y + 62]], [0, 3.4, 0], INK, on); } }
  P.fill(sharp(gape([[700, 250], [712, 366], [760, 486], [838, 560], [800, 460], [760, 360], [760, 240]], 450, drop)), { ...on, col: "#0e0816" });
  P.fill(sharp([[690, 196], [816, 272], [852, 252], [900, 270], [1036, 190], [1046, 236], [906, 330], [850, 306], [800, 330], [684, 250]]), { col: "#4a3050", ink: INK, inkW: 6, rim: RIM, rimW: 8, rimDir: [0.4, -0.9], tex: 0.7 });
  for (const [a, b, c, d] of [[[716, 278], [756, 312], [812, 338], [744, 346]], [[1012, 268], [956, 320], [896, 336], [968, 354]]]) {
    P.fill(ring((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 90, 70), { col: g.hot, a1: 0.13 * glow, add: 1, soft: 52, wob: 0 });
    P.fill(sharp([a, b, c, d]), { col: g.hot.map((v) => v * glow), ink: INK, inkW: 6 });
    P.fill(ring((a[0] + c[0] + d[0]) / 3, (b[1] + d[1] + c[1]) / 3 - 4, 4, 17, 8), { col: INK });
  }
  const m = gape([[764, 400], [820, 376], [880, 392], [948, 368], [1000, 392], [956, 470], [900, 520], [828, 510]], 440, drop);
  P.fill(sharp(m), { col: g.deep, ink: INK, inkW: 7 });
  P.fill(ring(884, 440 + drop * 0.6, 70, 44 + drop * 0.4), { clip: m, col: g.hot.map((v) => v * glow * 0.8), soft: 24 });
  for (const [x, y, h] of [[776, 392, 52], [812, 376, 34], [850, 383, 66], [892, 388, 40], [936, 372, 70], [978, 383, 36]]) P.fill(sharp([[x - 15, y], [x + 17, y], [x + 3 + 8 * hash(x), y + h]]), { col: "#8d7a94", ink: INK, inkW: 4, shade: "#45324e", shadeW: 9 });
  for (const [x, y, h] of [[800, 500, 58], [844, 518, 36], [884, 518, 64], [930, 496, 40], [962, 462, 46]]) P.fill(sharp([[x - 16, y + 6 + drop], [x + 16, y - 4 + drop], [x - 2 + 10 * hash(x), y - h + drop]]), { col: "#7a6884", ink: INK, inkW: 4, shade: "#3a2a44", shadeW: 9 });
}

// options: t, x, y (where design (640, 360) lands), k, glow 0..2, split 0..1 (the two faces torn apart by the blow), and a, b for
// each head: dx, dy, rot, s (how it rears on its neck), jaw 0..1, dead, glow, hole (radius torn through it), hot (0..1), act (a P.with function)
export function wreck(P, { t = 0, x = 640, y = 360, k = 1, glow = 1, split = 0, dead = false, a = {}, b = {} } = {}) {
  const Q = inked(P, k), bob = 6 * Math.sin(t * 1.7);
  const at = (dx, dy, a) => { const c = Math.cos(a), s = Math.sin(a); return (px, py) => [x + (640 + (px - 640) * c - (py - 620) * s + dx - 640) * k, y + (620 + (px - 640) * s + (py - 620) * c + dy - 360) * k, k ** 0.75]; };
  Q.with(at(0, bob, 0), () => {
    // masts, a fallen crane jib, the sails
    beam(Q, [600, 420], [470, -40], 34, "#181a36"); beam(Q, [690, 430], [868, -86], 30, "#181a36"); beam(Q, [420, 46], [660, 96], 16, "#181a36");
    sail(Q, [[436, 40], [640, 90], [600, 130], [630, 200], [556, 176], [520, 250], [502, 168], [440, 190], [470, 110]], t, 1);
    sail(Q, [[832, -30], [1010, 40], [956, 62], [1060, 130], [960, 118], [986, 196], [888, 150], [840, 220], [806, 90]], t, 4);
    for (const s of [[[470, -40], [330, 110], [150, 300]], [[868, -86], [1040, 90], [1140, 300]], [[470, -40], [660, 40], [868, -86]]]) Q.line(s, [5, 6, 5], INK);
    // one keel across both skulls: it is a single thing with two faces
    beam(Q, [330, 200], [950, 176], 78, "#2a2244"); beam(Q, [520, 130], [780, 330], 42, "#1b1e40"); beam(Q, [760, 130], [500, 340], 42, "#241c38");
    chain(Q, [520, 240], [760, 236], 74, 11, t, 5);
    // the mound
    const mound = [[120, 760], [150, 600], [80, 540], [220, 500], [160, 420], [300, 440], [330, 300], [480, 340], [560, 200], [640, 290], [720, 210], [800, 340], [960, 300], [970, 440], [1120, 420], [1070, 520], [1210, 550], [1110, 620], [1180, 760]];
    Q.fill(sharp(mound), { col: "#141530", col2: "#0a0b1c", grad: [640, 340, 640, 700], ink: INK, inkW: 8, tex: 0.7, rim: RIM, rimW: 12, rimDir: [-0.4, -0.9] });
    for (const [a, b, w] of [[[190, 700], [520, 390], 46], [[1100, 690], [760, 400], 50], [[150, 540], [560, 640], 40], [[1140, 570], [720, 660], 42], [[430, 720], [700, 440], 36], [[840, 730], [600, 500], 34]]) beam(Q, a, b, w, hash(a[0]) > 0.5 ? "#241c38" : "#1b1e40");
    // a lifebuoy, a porthole and a barrel caught in it
    Q.fill(ring(628, 590, 62), { col: "#d8303c", ink: INK, inkW: 6, shade: "#741028", shadeW: 20, rim: RIM, rimW: 7 }); Q.fill(ring(628, 590, 28), { col: "#0a0b1c", ink: INK, inkW: 5 });
    // four white bands wrapped round the one torus
    const tube = ring(628, 590, 62);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.6, p = (r, d) => [628 + r * Math.cos(a + d), 590 + r * Math.sin(a + d), 1]; Q.fill([p(20, -0.3), p(76, -0.24), p(76, 0.24), p(20, 0.3)], { clip: tube, cut: ring(628, 590, 29), col: "#e8e4f4", ink: INK, inkW: 4, shade: "#8a84ac", shadeW: 14 }); }
    Q.line([...ring(628, 590, 45), [673, 590]], [3, 3], "#ffffff", { a1: 0.35 });
    // arms: an anchor on a chain to the left, a cargo hook to the right
    chain(Q, [300, 420], [90, 470], 40, 9, t, 1);
    const anchor = [[76, 470], [110, 470], [116, 640], [170, 620], [184, 580], [214, 660, 1], [140, 710], [96, 730, 1], [44, 706], [-20, 650, 1], [20, 584], [32, 622], [78, 640]];
    Q.fill(anchor, { col: "#2b3050", ink: INK, inkW: 7, rim: RIM, rimW: 10, rimDir: [-0.7, -0.7], tex: 0.5, shade: "#11132a", shadeW: 24 });
    Q.fill(ring(94, 458, 30), { col: "#2b3050", ink: INK, inkW: 6, rim: RIM, rimW: 6 }); Q.fill(ring(94, 458, 13), { col: "#05060f", ink: INK, inkW: 3 });
    chain(Q, [980, 430], [1180, 430], 46, 8, t, 3);
    Q.line([[1184, 430], [1196, 540], [1262, 610], [1230, 700], [1140, 690], [1126, 630]], [34, 34, 38, 32, 22, 0], INK); Q.line([[1184, 430], [1196, 540], [1262, 610], [1230, 700], [1140, 690], [1126, 630]], [24, 24, 28, 22, 12, 0], "#353b60");
    Q.line([[1190, 452], [1204, 540], [1262, 614]], [4, 6, 4], RIM);
  });
  const part = split * split;
  for (const [kind, h, face, side, ph] of [["a", a, ironFace, -1, 0], ["b", b, hullFace, 1, 2]]) {
    Q.with(at(side * 260 * part, bob - 60 * split + 4 * Math.sin(t * 2.6 + ph), side * 0.3 * split), () => {
      const f = headFn(kind, h), draw = () => {
        neck(Q, kind, h);
        Q.with((px, py) => [...f(px, py), h.s ?? 1], () => { face(Q, t, h.glow ?? glow, h.dead ?? dead, h.jaw ?? 0); hole(Q, kind === "a" ? 420 : 868, 300, h.hole ?? 0, kind === "a" ? "#383c68" : "#4a3050", h.hot); });
      };
      if (h.act) Q.with(h.act, draw); else draw();
    });
  }
}

// one answer: a ball of its colour with its own sign in it. kind "a" (cross star), "b" (crescent), "sun" (the two made one)
export function answer(P, { x, y, r = 60, kind = "a", t = 0, k = 1 } = {}) {
  const c = ANSWERS[kind], n = kind === "sun" ? 14 : 9, spin = t * (kind === "b" ? -2.2 : 2.2);
  P.fill(ring(x, y, r * 2.3), { col: c.hot, a1: 0.22 * k, add: 1, soft: r * 1.2, wob: 0 });
  const flame = (s, a0) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 6.283 + a0, R = r * (i % 2 ? s * (kind === "sun" && i % 4 === 1 ? 2 : 1.3 + 0.35 * hash(i + Math.floor(t * 12))) : 1); return [x + R * Math.cos(a), y + R * Math.sin(a), i % 2 ? 1 : 0]; });
  P.fill(flame(1.1, spin * 0.4), { col: c.col, ink: INK, inkW: r * 0.08, a1: k });
  P.fill(ring(x, y, r * 0.9, r * 0.9, 20), { col: c.deep, ink: INK, inkW: r * 0.07, a1: k });
  P.fill(ring(x, y, r * 0.72, r * 0.72, 20), { col: c.hot, soft: r * 0.12, a1: k });
  const sign = { col: kind === "sun" ? [2.8, 2.7, 2.2] : "#ffffff", ink: INK, inkW: r * 0.07, a1: k, wob: 0 };
  const poly = (m, R, a0) => Array.from({ length: m }, (_, i) => { const a = a0 + (i / m) * 6.283; return [x + R * Math.cos(a), y + R * Math.sin(a), 1]; });
  if (kind === "a") P.fill(poly(8, 1, spin).map(([, , c1], i) => { const a = spin + (i / 8) * 6.283, R = r * (i % 2 ? 0.16 : 0.58); return [x + R * Math.cos(a), y + R * Math.sin(a), c1]; }), sign);
  else if (kind === "b") { // a crescent, horns sharp
    const arc = (R, a, off) => [x + R * Math.cos(spin + a) + off * Math.cos(spin), y + R * Math.sin(spin + a) + off * Math.sin(spin)];
    P.fill([[...arc(r * 0.56, 0.75, 0), 1], ...[1.6, 2.4, 3.14, 3.9, 4.7].map((a) => arc(r * 0.56, a, 0)), [...arc(r * 0.56, -0.75, 0), 1], ...[4.5, 3.7, 3.14, 2.6, 1.8].map((a) => arc(r * 0.4, a, r * 0.13))], sign);
  }
  else { P.fill(ring(x, y, r * 0.34), { ...sign }); glint(P, x, y, r * 1.5, SUN); }
}
export const wreckPoint = ([px, py], { x = 640, y = 360, k = 1 } = {}) => [x + (px - 640) * k, y + (py - 360) * k];
