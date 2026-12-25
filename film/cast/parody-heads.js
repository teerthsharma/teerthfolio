// Nine named anime heroes worn by the seal, bust and head: gojo, dio, giorno, madara, allmight, minato, light, accelerator, rimuru.
// Each is head(P, o) over body(P); the caller turns the head. On seal-head.js's sheet; HEROES lists them with their backdrop.
import { mix } from "../painter.js";
import { blade, eyes, INK, muzzle, sober } from "./instinct-seal.js";
import { flip, hash, sealHead } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
const FUR = { fur: "#8f8a90", dark: "#67626c", light: "#bdb6b8", pale: "#e2dad8" };
// hair palettes: light, body, shade, deep, gleam
const SNOW = ["#ffffff", "#d3dcf0", "#8d99c4", "#565f92", "#ffffff"], GOLD = ["#ffe98a", "#f0bd3c", "#b4741c", "#6d3f10", "#fffbdc"];
const RAVEN = ["#3a3f5e", "#20223a", "#111222", "#08080f", "#7f8fc8"], CHESTNUT = ["#b9783e", "#87502a", "#57301a", "#331a10", "#eab27a"], SKY = ["#dff6ff", "#9fd6f4", "#5b9ad0", "#345f9c", "#ffffff"];

// n locks spread along the crown, drawn from the sides in: f(angle from the top, index) -> [root, tip, width, bow]
const row = (n, span, f) => Array.from({ length: n }, (_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)).map((i) => f(n > 1 ? mix(-span, span, i / (n - 1)) : 0, i));
const crown = (a, rx = 112, ry = 100, cy = 212) => [640 + rx * Math.sin(a), cy - ry * Math.cos(a)];
// swept up: leaves the crown along `lean` of its own angle
const up = (a, len, w, bow, lean = 0.6, push = 0, ry = 100) => { const r = crown(a, 112, ry), d = a * lean + push; return [r, [r[0] + len * Math.sin(d), r[1] - len * Math.cos(d)], w, bow]; };
const hair = (P, list, pal, w, o = {}) => list.forEach((b, i) => blade(P, b, { ...w, z: -20, i: i + (o.seed ?? 0), pal, ink: 3.6, ...o }));
const cap = (P, pal, y = 150, z = 11) => P.fill([[505, y + 34], [510, 116], [552, 68], [640, 46], [728, 68], [770, 116], [775, y + 34], [742, y - 8], [690, y - 26], [640, y - 30], [590, y - 26], [538, y - 8]], { z, col: pal[1], col2: pal[0], grad: [600, 60, 700, 160], hard: 0.5, jag: 18, tex: 0.2, ink: INK, inkW: 2.4 });

function face(P, o = {}) {
  P.with((x, y) => (o.grin ? muzzle(x, y) : sober(...muzzle(x, y))), () => sealHead(P, { grin: 0, ...o, four: false, open: 0, low: 0, pal: { ...FUR, ...o.pal } }));
  P.fill([[728, 100], [738, 180], [730, 220], [752, 256], [742, 300], [748, 330], [706, 372], [680, 400], [800, 400], [800, 100]], { z: 2, clip: FACE, col: o.shadow ?? "#241c3a", a1: 0.6 });
}
const brows = (P, pal, { y = 0, slant = 0, w = 1 } = {}) => { for (const m of sides) P.fill(m([[526, 166 + y - slant, 1], [556, 158 + y - slant * 0.6], [592, 170 + y], [624, 190 + y, 1], [592, 170 + y + 11 * w], [556, 158 + y + 11 * w - slant * 0.6]]), { z: 17, col: pal[0], col2: pal[2], grad: [570, 160, 576, 184], hard: 0.9, ink: INK, inkW: 2.6 }); };
const iris = (col, dark, glow = [0, 0, 0], slit = false) => ({ col, dark, ink: "#0b0914", glow, slit });

// ---- clothes ------------------------------------------------------------------------------------------------------------------------
const SHOULDERS = [[640, 404], [560, 404], [500, 430], [400, 468], [290, 512], [222, 600], [196, 760], [640, 780]];
const HULL = [...SHOULDERS, ...flip(SHOULDERS.slice(1, -1)).reverse()];
const cloth = (P, q, lit, base, o = {}) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); P.fill(q, { col: lit, col2: base, grad: [mix(a, b, 0.2), c, mix(a, b, 0.75), mix(c, d, 0.8)], hard: 0.8, jag: 10, tex: 0.12, ink: INK, inkW: 4.5, ...o }); };
const folds = (P, list, w = 5, col = INK) => { for (const l of list) for (const m of sides) P.line(m(l), [0, w, w * 0.7, 0], col, { a1: 0.75 }); };
const CREASE = [[[330, 520], [300, 600], [306, 720]], [[420, 480], [396, 560], [430, 660]], [[262, 620], [250, 680], [256, 750]], [[470, 640], [500, 700], [496, 760]]];
const neck = (P, col = "#6a646f") => P.fill([[548, 350], [732, 350], [748, 470], [640, 560], [532, 470]], { col, col2: "#37323f", grad: [640, 470, 640, 380], hard: 0.7, ink: INK, inkW: 4 });
const lapel = (P, q, lit, base) => { for (const m of sides) cloth(P, m(q), lit, base); };

// ---- the nine -----------------------------------------------------------------------------------------------------------------------
const gojo = {
  sky: ["#0a1046", "#3e7dff"], rim: "#8fc4ff",
  body(P) {
    cloth(P, HULL, "#2b2f4e", "#12132a"); folds(P, CREASE, 6, "#05050f");
    // the academy's tall collar, zipped to the jaw
    cloth(P, [[520, 330, 1], [560, 356], [640, 366], [720, 356], [760, 330, 1], [776, 440], [720, 486], [640, 500], [560, 486], [504, 440]], "#343a5e", "#14152c");
    P.line([[640, 372], [640, 520], [640, 760]], [5, 4, 4], "#05050f"); P.line([[645, 380], [645, 520], [645, 760]], [2, 2, 2], "#7f8fc8", { a1: 0.7 });
    folds(P, [[[540, 364], [548, 420], [580, 474]], [[590, 372], [596, 420], [612, 470]]], 4, "#05050f");
    P.fill([[676, 548], [690, 540], [704, 548], [704, 566], [690, 574], [676, 566]], { col: "#f0c95a", ink: INK, inkW: 3 });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1 };
    hair(P, row(11, 1.25, (a, i) => up(a, 150 + 44 * hash(i + 2), 66, -8 * Math.sign(a || 1), 0.62)), [SNOW[1], SNOW[2], SNOW[3], SNOW[3], SNOW[0]], w, { z: -26 });
    hair(P, row(11, 1.1, (a, i) => up(a + 0.05, 150 + 54 * hash(i + 12), 66, 14 * Math.sign(a || 1), 0.5)), SNOW, w, { z: -14, seed: 20, rim: o.rim });
    face(P, o); cap(P, SNOW, 158);
    hair(P, row(11, 1.05, (a, i) => up(a, 104 + 50 * hash(i + 31), 52, -12 * Math.sign(a || -1), 0.42, 0, 62)), SNOW, w, { z: 13, seed: 40 });
    // the blindfold: one black band from ear to ear, wrinkled where it is pulled
    const band = [[503, 196, 1], [512, 160], [560, 148], [640, 144], [720, 148], [768, 160], [777, 196, 1], [772, 226], [724, 234], [676, 232], [640, 222], [604, 232], [556, 234], [508, 226]];
    P.fill(band, { z: 18, col: "#23253f", col2: "#0a0a16", grad: [600, 150, 680, 232], hard: 0.75, jag: 8, ink: INK, inkW: 4 });
    for (const m of sides) for (const [y, k] of [[166, -8], [184, 4], [202, 12], [217, 14]]) P.line(m([[508, y + 8], [556, y + k * 0.2], [606, y + k]]), [0, 2.6, 0], y < 190 ? "#5a6494" : "#04040a", { z: 18, clip: band });
  },
};
const dio = {
  sky: ["#1c0a2e", "#c88a12"], rim: "#ffd36a",
  body(P) {
    P.fill(HULL, { col: "#8a8590", ink: INK, inkW: 5 }); neck(P, "#8f8a90");
    // the black sleeveless shirt, then the open yellow jacket
    cloth(P, [[540, 440], [600, 480], [640, 488], [680, 480], [740, 440], [800, 780], [480, 780]], "#2e2a44", "#100e1e");
    lapel(P, [[512, 404, 1], [440, 446], [330, 492], [232, 580], [196, 780], [500, 780], [536, 620], [560, 500]], "#ffd548", "#c47a14");
    lapel(P, [[500, 392, 1], [470, 440], [500, 560], [548, 660, 1], [572, 540], [546, 440]], "#ffe884", "#d8951e");
    folds(P, CREASE, 6, "#7a420c");
    P.line([[532, 760], [640, 776], [748, 760]], [20, 20, 20], "#3fae5a", {});
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.6 };
    // blond, swept back over the skull and down behind the neck
    hair(P, [[[520, 210], [430, 372], 66, -20], [[756, 210], [852, 372], 66, 20], [[530, 260], [470, 440], 60, -10], [[748, 260], [812, 440], 60, 10], ...row(9, 1.35, (a, i) => up(a, 92 + 40 * hash(i + 4), 72, -22 * Math.sign(a || 1), 0.86))], [GOLD[1], GOLD[2], GOLD[3], GOLD[3], GOLD[0]], w, { z: -26 });
    hair(P, row(9, 1.05, (a, i) => up(a, 80 + 40 * hash(i + 14), 70, 18 * Math.sign(a || 1), 1.05)), GOLD, w, { z: -12, seed: 30, rim: o.rim });
    face(P, { grin: 0.75, ...o, pal: { fur: "#a39a94", light: "#d2c8bd", pale: "#f1e6d8" } });
    cap(P, GOLD, 150); brows(P, GOLD, { slant: 8 }); eyes(P, { open: 0.86, ...o, iris: iris("#ff3a24", "#7a0610", [0.12, 0.01, 0.01], true) });
    hair(P, row(9, 0.95, (a, i) => up(a, 66 + 26 * hash(i + 24), 48, 10 * Math.sign(a || 1), 0.9, 0, 66)), GOLD, w, { z: 13, seed: 60 });
    // the band with its heart
    const band = [[506, 172], [540, 138], [590, 124], [640, 120], [690, 124], [740, 138], [774, 172], [772, 150], [738, 116], [690, 102], [640, 98], [590, 102], [542, 116], [508, 150]];
    P.fill(band, { z: 19, col: "#5fd67a", col2: "#1f8a4a", grad: [560, 100, 700, 170], hard: 0.8, ink: INK, inkW: 3.4 });
    P.fill([[640, 172, 1], [606, 136], [606, 110], [624, 100], [640, 114, 1], [656, 100], [674, 110], [674, 136]], { z: 22, col: "#8af09a", col2: "#27a052", grad: [622, 104, 660, 160], hard: 0.8, ink: INK, inkW: 3.6 });
    // the green on his lip and the earring
    for (const m of sides) { P.fill(m([[500, 270], [508, 280], [506, 296], [496, 300], [490, 284]]), { z: 0, col: "#3fae5a", ink: INK, inkW: 2.6 }); }
  },
};
const giorno = {
  sky: ["#2a0a44", "#ff5cab"], rim: "#ffd0f0",
  body(P) {
    neck(P); cloth(P, HULL, "#f05aa8", "#a01e70"); folds(P, CREASE, 6, "#5c0c44");
    // the heart cut open over the chest, the wing collar
    P.fill([[640, 700, 1], [566, 612], [556, 540], [596, 506], [640, 540, 1], [684, 506], [724, 540], [714, 612]], { col: "#c4bcbc", col2: "#77707a", grad: [610, 520, 680, 680], hard: 0.8, ink: INK, inkW: 5 });
    folds(P, [[[640, 560], [624, 600], [634, 650]]], 3);
    lapel(P, [[528, 380, 1], [486, 410], [470, 470], [520, 520, 1], [580, 490], [618, 510, 1], [566, 430]], "#ff86c6", "#b82a80");
    // ladybird brooches
    for (const [x, y] of [[470, 580], [810, 580], [640, 742]]) { P.fill(Array.from({ length: 14 }, (_, i) => [x + 27 * Math.cos(i * 0.4488), y + 23 * Math.sin(i * 0.4488)]), { col: "#ffb23c", col2: "#c2481c", grad: [x - 10, y - 14, x + 14, y + 16], hard: 0.8, ink: INK, inkW: 3.6 }); P.line([[x, y - 22], [x, y + 22]], [3, 3], INK); for (const [a, b] of [[-12, -7], [12, -7], [-11, 9], [11, 9]]) P.fill(Array.from({ length: 8 }, (_, i) => [x + a + 4.6 * Math.cos(i * 0.785), y + b + 4.6 * Math.sin(i * 0.785)]), { col: INK }); }
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.5 };
    // the plait over his shoulder
    for (let i = 5; i >= 0; i--) { const x = 792 + 9 * i, y = 300 + 40 * i, r = 32 - 2 * i; P.fill([[x - r, y - 24], [x, y - 30], [x + r, y - 18], [x + r * 0.7, y + 24], [x, y + 36, 1], [x - r * 0.8, y + 18]], { z: -30, col: GOLD[0], col2: GOLD[2], grad: [x - 20, y - 20, x + 20, y + 20], hard: 0.7, ink: INK, inkW: 3.6 }); P.line([[x - r * 0.6, y - 14], [x + 2, y + 8], [x + r * 0.7, y - 10]], [0, 3, 0], GOLD[3], { z: -30 }); }
    hair(P, row(9, 1.35, (a, i) => up(a, 56 + 22 * hash(i + 4), 74, -16 * Math.sign(a || 1), 1.2)), [GOLD[1], GOLD[2], GOLD[3], GOLD[3], GOLD[0]], w, { z: -20 });
    face(P, o); cap(P, GOLD, 152); brows(P, GOLD, { y: 4, w: 0.8 }); eyes(P, { open: 0.95, ...o, iris: iris("#34d0b4", "#0a5a62", [0.02, 0.1, 0.09]) });
    for (const m of sides) blade(P, [m([[526, 150]])[0], m([[498, 268]])[0], 38, m === id ? 10 : -10], { ...w, z: 12, i: 3, pal: GOLD, ink: 3 });
    // the three curls over the brow, each a rolled ring
    for (const [x, y, r] of [[572, 104, 37], [708, 104, 37], [640, 92, 43]]) {
      const ring = (k, n = 18) => Array.from({ length: n }, (_, i) => [x + r * k * Math.cos(i * 6.2832 / n), y + r * k * 0.96 * Math.sin(i * 6.2832 / n)]);
      P.fill(ring(1), { z: 20, col: GOLD[0], col2: GOLD[1], grad: [x - r * 0.6, y - r * 0.6, x + r * 0.7, y + r * 0.6], hard: 0.7, ink: INK, inkW: 4 });
      P.fill(ring(0.2), { z: 20, col: GOLD[2], ink: INK, inkW: 2.4 });
      P.line(Array.from({ length: 34 }, (_, i) => { const a = i * 0.36, k = mix(0.2, 0.98, i / 33); return [x + r * k * Math.cos(a), y + r * k * Math.sin(a)]; }), [4, 4.4, 4.4, 4, 3], INK, { z: 20 });
      P.line([[x - r * 0.72, y - r * 0.2], [x - r * 0.5, y - r * 0.56], [x - r * 0.1, y - r * 0.74]], [0, 6, 0], GOLD[4], { z: 20 });
    }
  },
};
const madara = {
  sky: ["#0a1238", "#2f6dff"], rim: "#7fb4ff",
  body(P) {
    neck(P, "#2a2c48"); cloth(P, HULL, "#2c3562", "#12152e");
    // the red lacquered war plate, laced in rows, and the great shoulder guards
    cloth(P, [[524, 470, 1], [640, 500], [756, 470, 1], [780, 780], [500, 780]], "#d23428", "#7c1016");
    for (let i = 0; i < 6; i++) { P.line([[504, 520 + 46 * i], [640, 540 + 46 * i], [776, 520 + 46 * i]], [5, 7, 5], INK); for (let k = 0; k < 9; k++) P.line([[524 + 29 * k, 526 + 46 * i], [524 + 29 * k, 542 + 46 * i]], [5, 3], "#f6c9a0"); }
    for (let k = 3; k >= 0; k--) lapel(P, [[470, 486 + 52 * k, 1], [380, 478 + 52 * k], [258 - 12 * k, 520 + 52 * k], [214 - 12 * k, 566 + 56 * k, 1], [330, 556 + 54 * k], [462, 548 + 52 * k, 1]], "#e2402e", "#861319");
    // the clan's high collar
    lapel(P, [[534, 318, 1], [500, 346], [488, 430], [540, 500], [632, 540, 1], [600, 440]], "#39447c", "#161a38");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.4 };
    // the mane: waist long, wild at the ends
    hair(P, [[[560, 250], [330, 640], 150, -60], [[720, 250], [950, 640], 150, 60], [[540, 200], [286, 480], 130, -50], [[740, 200], [994, 480], 130, 50], [[530, 170], [310, 320], 110, -40], [[750, 170], [970, 320], 110, 40], [[600, 260], [430, 700], 130, -20], [[680, 260], [850, 700], 130, 20]], [RAVEN[1], RAVEN[2], RAVEN[3], RAVEN[3], RAVEN[4]], w, { z: -34 });
    hair(P, row(9, 1.45, (a, i) => up(a, 108 + 60 * hash(i + 7), 84, -20 * Math.sign(a || 1), 1.0)), RAVEN, w, { z: -16, seed: 20, rim: o.rim });
    face(P, { ...o, pal: { fur: "#a19aa2", light: "#cfc7ca", pale: "#eee6e6" } }); cap(P, RAVEN, 140); brows(P, RAVEN, { slant: 6 });
    eyes(P, { open: 0.8, ...o, iris: iris("#ff2a1c", "#8a0410", [0.16, 0.01, 0.01]) });
    // the three marks round the pupil
    for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.6, c = s ? 704 : 576; P.fill(Array.from({ length: 7 }, (_, i) => [c + 7.4 * Math.cos(a) + 2.1 * Math.cos(i * 0.9), 203 + 7.4 * Math.sin(a) + 2.1 * Math.sin(i * 0.9)]), { z: 14, col: "#12040a", wob: 0 }); }
    for (const m of sides) P.line(m([[552, 226], [574, 236], [604, 228]]), [0, 3.4, 0], INK, { z: 15, a1: 0.8 });
    // the fringe that hides the right eye
    hair(P, [[[690, 84], [764, 300], 60, 22], [[676, 78], [728, 262], 62, 20], [[656, 74], [690, 226], 54, 18], [[560, 92], [510, 250], 50, -14], [[602, 82], [548, 176], 50, -16], [[630, 76], [610, 148], 40, -6]], RAVEN, w, { z: 22, seed: 50, leaf: true });
  },
};
const allmight = {
  sky: ["#0b2a7a", "#ffd23c"], rim: "#fff0a8",
  body(P) {
    neck(P, "#9a8f88");
    const W = HULL.map(([x, y]) => [640 + (x - 640) * 1.2, y + (y > 430 ? -14 : 0)]);
    cloth(P, W, "#2f62e0", "#142c82"); folds(P, CREASE, 7, "#0a1650");
    // red yoke, the white wedge and the gold straps
    lapel(P, [[560, 410, 1], [470, 440], [330, 480], [240, 530], [330, 560], [470, 560], [560, 620, 1]], "#f0382e", "#961420");
    cloth(P, [[560, 412], [720, 412], [720, 620], [640, 770, 1], [560, 620]], "#ffffff", "#b9c3e4");
    lapel(P, [[572, 412], [548, 420], [548, 620], [626, 778], [640, 760, 1], [574, 612]], "#ffd84a", "#c4851a");
    folds(P, [[[640, 470], [616, 540], [640, 610]]], 4, "#6d79ac");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.7 };
    hair(P, row(9, 1.4, (a, i) => up(a, 60 + 30 * hash(i + 4), 80, -20 * Math.sign(a || 1), 1.15)), [GOLD[1], GOLD[2], GOLD[3], GOLD[3], GOLD[0]], w, { z: -20 });
    face(P, { grin: 1.1, ...o, pal: { fur: "#b7a899", dark: "#82736a", light: "#e0d2bf", pale: "#f8ecda" }, shadow: "#3a2018" });
    cap(P, GOLD, 152);
    // eyes sunk in black shade, two sparks of blue in them
    for (const m of sides) {
      P.fill(m([[516, 176, 1], [556, 166], [600, 180], [628, 204, 1], [616, 226], [580, 234], [540, 226], [520, 204]]), { z: 15, col: "#120c18", ink: INK, inkW: 3 });
      const [x, y] = m([[582, 204]])[0]; P.fill(Array.from({ length: 10 }, (_, i) => [x + 7 * Math.cos(i * 0.6283), y + 4.6 * Math.sin(i * 0.6283)]), { z: 16, col: [0.55, 1.5, 2.6], wob: 0 }); P.fill(Array.from({ length: 10 }, (_, i) => [x + 22 * Math.cos(i * 0.6283), y + 14 * Math.sin(i * 0.6283)]), { z: 16, col: [0.05, 0.2, 0.5], add: 1, soft: 14, wob: 0 });
      P.line(m([[540, 246], [552, 276], [546, 306]]), [0, 5, 0], INK, { z: 15 }); P.line(m([[560, 250], [580, 254], [600, 248]]), [0, 3.4, 0], INK, { z: 15 });
    }
    brows(P, GOLD, { slant: 10, w: 1.5 });
    hair(P, row(7, 0.9, (a, i) => up(a, 56 + 18 * hash(i + 24), 52, 10 * Math.sign(a || 1), 1.0, 0, 64)), GOLD, w, { z: 13, seed: 60 });
    // the two tall forelocks, a V over his face
    hair(P, [[[606, 122], [430, -92], 74, 46], [[674, 122], [850, -92], 74, -46]], GOLD, w, { z: 24, seed: 80, ink: 4.6, rim: o.rim });
  },
};
const minato = {
  sky: ["#1b1406", "#ffb01e"], rim: "#fff2b0",
  body(P) {
    neck(P, "#23345c"); cloth(P, HULL, "#5a8a4e", "#294a30");
    P.line([[640, 480], [640, 780]], [6, 6], INK); for (const m of sides) for (const y of [600, 690]) cloth(P, m([[500, y], [600, y], [600, y + 66], [500, y + 66]]), "#6b9c5c", "#335a38");
    // the white cloak with fire at its hem and collar
    lapel(P, [[520, 372, 1], [420, 440], [300, 496], [214, 590], [190, 780], [430, 780], [470, 640], [560, 470], [590, 420, 1]], "#ffffff", "#bcc5dc");
    for (const m of sides) for (let i = 0; i < 6; i++) { const x = 196 + 42 * i, y = 780; P.fill(m([[x - 26, y + 10], [x - 14, y - 44], [x - 4, y - 74 - 26 * hash(i), 1], [x + 8, y - 40], [x + 26, y + 10]]), { col: "#ff5a26", col2: "#c21a18", grad: [x, y - 70, x, y], ink: INK, inkW: 3 }); }
    folds(P, CREASE.slice(0, 2), 5, "#66708e");
    lapel(P, [[534, 366, 1], [500, 400], [520, 470], [610, 540, 1], [596, 440]], "#ff5a26", "#a81818");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.1 };
    hair(P, row(11, 1.5, (a, i) => up(a, 128 + 50 * hash(i + 3), 74, -14 * Math.sign(a || 1), 0.86)), [GOLD[1], GOLD[2], GOLD[3], GOLD[3], GOLD[0]], w, { z: -26 });
    hair(P, row(9, 1.2, (a, i) => up(a + 0.06, 118 + 50 * hash(i + 13), 72, 16 * Math.sign(a || 1), 0.7)), GOLD, w, { z: -14, seed: 20, rim: o.rim });
    face(P, o); cap(P, GOLD, 146); hair(P, row(7, 0.7, (a, i) => up(a, 70 + 24 * hash(i + 33), 46, 8 * Math.sign(a || 1), 0.8, 0, 92)), GOLD, w, { z: 13, seed: 70 }); brows(P, GOLD, { y: 6, w: 0.85 }); eyes(P, { open: 1, ...o, iris: iris("#39a4ff", "#0c3a9c", [0.02, 0.08, 0.2]) });
    // the forehead plate and its leaf
    P.fill([[506, 160], [540, 130], [640, 116], [740, 130], [774, 160], [774, 188], [738, 162], [640, 148], [542, 162], [506, 188]], { z: 19, col: "#2c4aa0", col2: "#142458", grad: [560, 120, 720, 180], hard: 0.8, ink: INK, inkW: 3.4 });
    P.fill([[574, 122], [640, 112], [706, 122], [710, 158], [640, 148], [570, 158]], { z: 21, col: "#e8edf6", col2: "#8791aa", grad: [590, 114, 690, 158], hard: 0.85, jag: 6, ink: INK, inkW: 3.4 });
    P.line([[660, 122], [650, 116], [636, 118], [626, 128], [632, 140], [646, 142], [652, 132], [644, 127], [638, 132]], [2.6, 3, 3, 3, 3, 3, 3, 2, 0], INK, { z: 21 }); P.line([[628, 136], [612, 144], [622, 124]], [3, 3, 2.4], INK, { z: 21 });
    // the long locks beside his face, the fringe over the plate
    hair(P, [[[530, 128], [474, 346], 52, 18], [[750, 128], [806, 346], 52, -18], [[546, 100], [510, 214], 44, 10], [[734, 100], [770, 214], 44, -10], [[574, 84], [540, 150], 40, 8], [[706, 84], [740, 150], 40, -8]], GOLD, w, { z: 24, seed: 40, leaf: true });
  },
};
const light = {
  sky: ["#12030a", "#d01c2c"], rim: "#ff8a6a",
  body(P) {
    neck(P); cloth(P, [[540, 420], [740, 420], [760, 780], [520, 780]], "#ffffff", "#b9b6c8");
    cloth(P, [[618, 474, 1], [662, 474, 1], [656, 510], [680, 700], [640, 780, 1], [600, 700], [624, 510]], "#e0303a", "#7c0c1c"); P.line([[620, 512], [640, 518], [660, 512]], [2, 4, 2], INK);
    lapel(P, [[514, 414, 1], [420, 456], [300, 506], [224, 600], [196, 780], [570, 780], [600, 700], [530, 540]], "#cf9a62", "#86522c"); folds(P, CREASE, 6, "#4a2814");
    lapel(P, [[520, 400, 1], [484, 440], [470, 540, 1], [510, 556], [492, 590, 1], [590, 730, 1], [560, 540]], "#deb07a", "#95603a");
    lapel(P, [[548, 392, 1], [526, 420], [556, 500, 1], [630, 476, 1], [590, 440]], "#ffffff", "#c6c4d6");
    // the notebook, held up beside him
    P.with((x, y) => [x + 0.08 * (y - 600), y - 0.06 * (x - 300)], () => {
      cloth(P, [[214, 470, 1], [410, 470, 1], [410, 760, 1], [214, 760, 1]], "#2a2832", "#0c0b12", { inkW: 6 }); P.fill([[410, 474, 1], [424, 484, 1], [424, 752, 1], [410, 756, 1]], { col: "#e9e4d6", ink: INK, inkW: 3 });
      const L = (q, w = 5) => P.line(q, [w, w, w * 0.8], "#f2eee6", { wob: 0.8 });
      const word = (s, x, y, k) => { const G = { D: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0.16], [0.62, 0.8], [0, 1]]], E: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0]], [[0, 0.5], [0.5, 0.5]], [[0, 1], [0.62, 1]]], A: [[[0, 1], [0.34, 0], [0.68, 1]], [[0.14, 0.62], [0.54, 0.62]]], T: [[[0, 0], [0.7, 0]], [[0.35, 0], [0.35, 1]]], H: [[[0, 0], [0, 1]], [[0.6, 0], [0.6, 1]], [[0, 0.5], [0.6, 0.5]]], N: [[[0, 1], [0, 0], [0.6, 1], [0.6, 0]]], O: [[[0.32, 0], [0, 0.5], [0.32, 1], [0.64, 0.5], [0.32, 0]]] }; [...s].forEach((c, i) => G[c].forEach((q) => L(q.map(([a, b]) => [x + (i * 0.92 + a) * k, y + b * k * 1.3]), 4.4))); };
      word("DEATH", 234, 540, 36); word("NOTE", 250, 606, 36);
    });
    // the paw holding its edge
    for (let i = 0; i < 4; i++) P.fill([[404, 610 + 27 * i], [386, 602 + 27 * i], [352 + 6 * i, 606 + 27 * i], [350 + 6 * i, 624 + 27 * i], [386, 630 + 27 * i], [410, 630 + 27 * i]], { col: FUR.light, col2: FUR.fur, grad: [360, 604, 400, 630], hard: 0.8, ink: INK, inkW: 3.4 });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.5 };
    hair(P, [[[528, 220], [494, 372], 60, -8], [[752, 220], [790, 372], 60, 8], ...row(9, 1.35, (a, i) => up(a, 52 + 24 * hash(i + 4), 80, -24 * Math.sign(a || 1), 1.35))], [CHESTNUT[1], CHESTNUT[2], CHESTNUT[3], CHESTNUT[3], CHESTNUT[0]], w, { z: -20 });
    face(P, { grin: 0.32, ...o }); cap(P, CHESTNUT, 146); brows(P, CHESTNUT, { slant: 7, w: 0.8 }); eyes(P, { open: 0.8, ...o, iris: iris("#e02a1c", "#5c0a0c", [0.14, 0.01, 0.005]) });
    // a neat parted fringe falling to the brows
    hair(P, [[[540, 104], [496, 262], 48, 14], [[742, 104], [786, 262], 48, -14], [[566, 84], [530, 196], 56, 16], [[716, 84], [752, 196], 56, -16], [[602, 70], [566, 184], 60, 18], [[690, 72], [716, 184], 60, -14], [[660, 64], [676, 182], 58, -14], [[634, 62], [616, 190], 60, 16]], CHESTNUT, w, { z: 22, seed: 40, leaf: true });
  },
};
const accelerator = {
  sky: ["#0c0c12", "#d8dce8"], rim: "#ffffff",
  body(P) {
    neck(P); cloth(P, HULL, "#eef0f8", "#9aa0ba");
    // the black cuts of his shirt, pointed like arrows
    lapel(P, [[520, 440, 1], [420, 470], [300, 520], [236, 600], [300, 600], [420, 560], [560, 640], [640, 720, 1], [640, 620, 1], [576, 540]], "#34364a", "#0e0e18");
    lapel(P, [[196, 700], [300, 660], [420, 650], [560, 730], [600, 780, 1], [500, 780], [410, 716], [300, 730], [196, 780]], "#34364a", "#0e0e18");
    cloth(P, [[524, 428], [640, 470], [756, 428], [748, 464], [640, 510], [532, 464]], "#34364a", "#0e0e18");
    // the choker and its switch
    P.fill([[536, 380], [640, 410], [744, 380], [746, 412], [640, 444], [534, 412]], { col: "#22232f", ink: INK, inkW: 4 }); P.fill([[724, 376, 1], [764, 366, 1], [770, 414, 1], [730, 424, 1]], { col: "#c9cede", col2: "#70768e", grad: [730, 370, 768, 420], hard: 0.8, ink: INK, inkW: 3.4 }); P.fill([[742, 388], [754, 385], [756, 398], [745, 401]], { col: [2.2, 0.3, 0.2] });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.2 };
    hair(P, [[[522, 220], [448, 340], 66, -14], [[758, 220], [832, 340], 66, 14], ...row(11, 1.5, (a, i) => up(a, 72 + 50 * hash(i + 4), 76, -20 * Math.sign(a || 1), 1.1))], [SNOW[1], SNOW[2], SNOW[3], SNOW[3], SNOW[0]], w, { z: -22 });
    face(P, { grin: 0.95, ...o, pal: { fur: "#a6a2ac", light: "#d6d2d8", pale: "#f5f1f2" } }); cap(P, SNOW, 142); brows(P, SNOW, { slant: 12, w: 0.7 });
    eyes(P, { open: 1.12, ...o, iris: iris("#ff1c2a", "#84001a", [0.22, 0.01, 0.02]) });
    hair(P, [[[534, 112], [482, 282], 50, 16], [[746, 112], [798, 282], 50, -16], [[560, 92], [520, 214], 56, 14], [[722, 92], [764, 214], 56, -14], [[592, 76], [560, 200], 58, 14], [[694, 76], [736, 188], 56, -14], [[622, 68], [606, 206], 56, 14], [[664, 68], [664, 212], 54, -12]], SNOW, w, { z: 22, seed: 40, leaf: true });
  },
};
const rimuru = {
  sky: ["#071a3a", "#38c8ff"], rim: "#c8f4ff",
  body(P) {
    neck(P, "#2a2c40"); cloth(P, HULL, "#2c3048", "#0f1020"); folds(P, CREASE, 6, "#05050c");
    // the fur collar, the white shirt, the gold edge
    cloth(P, [[566, 440], [714, 440], [690, 780], [590, 780]], "#f2f6ff", "#aab4d2"); for (const m of sides) P.line(m([[560, 470], [584, 620], [588, 780]]), [6, 7, 7], "#e6b24a");
    for (const m of sides) for (let i = 0; i < 26; i++) { const u = i / 25, x = mix(556, 236, u), y = 420 + 110 * u * u + 30 * u; blade(P, [m([[x, y]])[0], m([[x - 14 - 16 * hash(i), y + 62 + 26 * hash(i + 9)]])[0], 46, m === id ? 6 : -6], { z: 0, i, pal: ["#ffffff", "#d9e2f4", "#93a0c4", "#66709a", "#ffffff"], ink: 2.6, wind: 0.4 }); }
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.9 };
    // long and straight, silver blue, falling past the shoulders
    hair(P, [[[540, 190], [430, 640], 110, -26], [[740, 190], [850, 640], 110, 26], [[560, 220], [492, 690], 96, -14], [[720, 220], [788, 690], 96, 14], [[526, 170], [404, 520], 80, -22], [[754, 170], [876, 520], 80, 22], ...row(7, 1.2, (a) => up(a, 40, 84, -22 * Math.sign(a || 1), 1.3))], [SKY[1], SKY[2], SKY[3], SKY[3], SKY[0]], w, { z: -26, rim: o.rim });
    face(P, { ...o, pal: { fur: "#a8a6b4", light: "#d4d4e0", pale: "#f2f2fa" } }); cap(P, SKY, 146); brows(P, SKY, { y: 6, w: 0.7 }); eyes(P, { open: 1.04, ...o, iris: iris("#ffd23a", "#b06a08", [0.16, 0.1, 0.01], true) });
    hair(P, [[[528, 116], [470, 420], 50, 20], [[752, 116], [810, 420], 50, -20], [[556, 90], [520, 238], 52, 14], [[724, 90], [760, 238], 52, -14], [[592, 74], [566, 206], 54, 12], [[688, 74], [714, 206], 54, -12], [[626, 66], [618, 200], 52, 8], [[656, 66], [664, 196], 46, -6]], SKY, w, { z: 22, seed: 40, leaf: true });
  },
};
// the drawing kit the second set (parody-heads-2.js) shares
export { brows, cap, cloth, CREASE, face, FACE, folds, GOLD, hair, HULL, id, iris, lapel, neck, row, sides, SNOW, up };
export const HEROES = { gojo, dio, giorno, madara, allmight, minato, light, accelerator, rimuru };
