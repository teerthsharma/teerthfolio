// The second set of named anime heroes worn by the seal, bust and head: ainz, iskandar, eren, misaka, frieren, aura, ayanokoji, sinbad, taki, mitsuha, teitoku.
// Same contract as parody-heads.js, whose drawing kit it uses.
import { mix } from "../painter.js";
import { blade, eyes, INK } from "./instinct-seal.js";
import { brows, cap, cloth, CREASE, face, FACE, folds, GOLD, hair, HULL, id, iris, lapel, neck, row, sides, up } from "./parody-heads.js";
import { hash } from "./seal-head.js";

const disc = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
// hair palettes: light, body, shade, deep, gleam
const FLAME = ["#ff7a4a", "#d8321e", "#8c1414", "#4a080c", "#ffc49a"], UMBER = ["#7a5640", "#4c3226", "#2c1a14", "#160c0a", "#c49a78"], TEA = ["#e0a468", "#b06c38", "#74401e", "#40200e", "#ffdcae"];
const PEARL = ["#ffffff", "#e4e6f2", "#a6aac8", "#6a6e98", "#ffffff"], ROSE = ["#ffb0dc", "#dc6cb0", "#8c3a80", "#4e1c50", "#ffe4f6"], HAY = ["#c89a66", "#94683e", "#5e3c22", "#341e10", "#f0cc9c"], PLUM = ["#b47aff", "#7a3ed0", "#4a1f92", "#280e58", "#e8ccff"], COAL = ["#4a4458", "#262232", "#14121c", "#08070c", "#9088ac"];
const PALE = { fur: "#aaa4aa", light: "#d8d2d4", pale: "#f6f0ee" };
const back = (pal) => [pal[1], pal[2], pal[3], pal[3], pal[0]];
const bead = (P, x, y, r, col, col2, z) => P.fill(disc(x, y, r), { z, col, col2, grad: [x - r, y - r, x + r, y + r], hard: 0.8, ink: INK, inkW: Math.max(2, r * 0.2), wob: 0 });

const ainz = {
  rim: "#c79aff",
  body(P) {
    // the ribs with the red orb hung in them, inside a robe of black and gold
    P.fill([[520, 420], [760, 420], [780, 780], [500, 780]], { col: "#0c0812" }); P.line([[640, 390], [640, 780]], [26, 22], "#d8cdb0", {}); P.line([[652, 390], [652, 780]], [6, 6], "#7a6a52", { wob: 0 });
    for (let i = 0; i < 6; i++) for (const m of sides) { const y = 456 + 54 * i; P.line(m([[640, y], [580, y - 14], [530, y + 14], [524, y + 44]]), [16, 18, 14, 6], "#e6dcc0"); P.line(m([[640, y + 7], [580, y - 6], [536, y + 20]]), [4, 4, 0], "#7a6a52", { wob: 0 }); }
    P.fill(disc(640, 640, 90), { col: [1.6, 0.06, 0.1], add: 1, soft: 60, a1: 0.7, wob: 0 }); P.fill(disc(640, 640, 46, 46, 24), { col: [2.2, 0.3, 0.25], col2: [0.6, 0, 0.05], grad: [610, 610, 670, 680], hard: 0.4, ink: INK, inkW: 5, wob: 0 }); P.fill(disc(624, 622, 10, 7), { col: "#ffffff", wob: 0 });
    lapel(P, [[520, 380, 1], [430, 440], [300, 500], [210, 590], [180, 780], [470, 780], [524, 640], [548, 500]], "#3c2c5c", "#120a20"); folds(P, CREASE, 6, "#05030a");
    for (const m of sides) { P.line(m([[526, 384], [552, 500], [528, 640], [474, 780]]), [16, 18, 18, 18], "#ffcf5a"); P.line(m([[526, 384], [552, 500], [528, 640], [474, 780]]), [3, 4, 4, 4], "#8a5410", { wob: 0 }); }
    // great shoulder plates with horns, a violet stone in each
    lapel(P, [[470, 452], [380, 430], [270, 450], [130, 380, 1], [176, 500], [120, 520, 1], [190, 590], [330, 590], [450, 540]], "#5a4484", "#1c1030"); lapel(P, [[450, 470], [370, 452], [286, 470], [240, 520], [330, 548], [430, 520]], "#ffcf5a", "#8a5410");
    for (const m of sides) { const [x, y] = m([[340, 498]])[0]; bead(P, x, y, 24, [1.1, 0.4, 1.9], "#3a1070"); }
    // the high collar behind the skull
    lapel(P, [[560, 420], [500, 380], [440, 260], [400, 130, 1], [470, 200], [520, 300], [580, 380]], "#4c3878", "#160c28");
  },
  head(P, o) {
    P.fill([[640, 30, 1], [566, 66], [506, 120], [470, 210], [452, 330], [400, 450], [540, 440], [740, 440], [880, 450], [828, 330], [810, 210], [774, 120], [714, 66]], { z: -30, col: "#241838", col2: "#0c0616", grad: [560, 60, 760, 400], hard: 0.6, ink: INK, inkW: 6, rim: o.rim, rimW: 7, rimDir: [-0.4, -0.9] });
    for (const m of sides) P.line(m([[640, 34], [566, 70], [508, 122], [474, 212], [456, 330], [404, 448]]), [4, 9, 10, 10, 10, 6], "#ffcf5a", { z: -29 });
    // a seal's skull: broad crown, short snout, the canines
    const S = [[640, 88], [560, 104], [508, 168], [500, 238], [526, 276], [540, 330], [580, 372], [640, 384], [700, 372], [740, 330], [754, 276], [780, 238], [772, 168], [720, 104]];
    P.fill(S, { z: 0, col: "#f4ead0", col2: "#a8987c", grad: [570, 110, 740, 340], hard: 0.6, jag: 10, tex: 0.2, ink: INK, inkW: 6, rim: o.rim, rimW: 7, rimDir: [-0.5, -0.8] }); P.fill([[740, 120], [752, 220], [726, 280], [716, 370], [800, 380], [800, 120]], { z: 1, clip: S, col: "#4a3a5c", a1: 0.55 });
    for (const m of sides) {
      const E = m([[612, 224, 1], [596, 180], [556, 168], [520, 184], [516, 222], [540, 250], [584, 250]]), g = (o.open ?? 0.9) / 0.9; P.fill(E, { z: 5, col: "#0a0408", ink: INK, inkW: 5 });
      const [x, y] = m([[566, 212]])[0]; P.fill(disc(x, y, 20 * g), { z: 6, clip: E, col: [0.8, 0.01, 0.03], add: 1, soft: 18, wob: 0 }); P.fill(disc(x, y, 8 * g), { z: 7, col: [3, 0.6, 0.5], wob: 0 });
      P.line(m([[506, 236], [540, 268], [600, 262], [622, 240]]), [0, 7, 6, 0], "#7a6a52", { z: 5 }); P.line(m([[520, 120], [540, 142], [534, 160]]), [0, 3, 0], "#6a5a48", { z: 5 }); P.fill(m([[634, 300, 1], [618, 270], [606, 284], [612, 304]]), { z: 6, col: "#120a10", ink: INK, inkW: 3 });
      for (let i = 0; i < 3; i++) P.line(m([[584 - 4 * i, 316 + 9 * i], [500 - 8 * i, 314 + 18 * i], [428, 330 + 26 * i]]), [3, 2.4, 0], "#e6dcc0", { z: 9 });
    }
    P.fill([[560, 326], [640, 318], [720, 326], [708, 360], [640, 368], [572, 360]], { z: 6, col: "#1a1014", ink: INK, inkW: 3 }); for (let i = 0; i < 9; i++) { const x = 572 + 17 * i, c = i === 1 || i === 7; P.fill([[x - 8, 322, 1], [x + 8, 322, 1], [x + 5, c ? 358 : 342], [x, c ? 366 : 346], [x - 5, c ? 358 : 342]], { z: 7, col: "#fff6e0", ink: INK, inkW: 2.4 }); if (i) P.fill([[x - 15, 364, 1], [x - 3, 364, 1], [x - 5, 348], [x - 13, 348]], { z: 6.5, col: "#e6dcc0", ink: INK, inkW: 2 }); }
  },
};
const iskandar = {
  rim: "#ffd08a",
  body(P) {
    neck(P, "#b08a74"); const W = HULL.map(([x, y]) => [640 + (x - 640) * 1.25, y - (y > 430 ? 20 : 0)]); cloth(P, W, "#a8502c", "#4a1810");
    // the king's cloak, with its collar of fur
    lapel(P, [[500, 420, 1], [380, 446], [220, 496], [110, 600], [80, 780], [400, 780], [440, 620], [500, 520]], "#e0281e", "#7a0a12"); folds(P, [[[260, 520], [210, 620], [220, 740]], [[360, 500], [320, 600], [340, 740]]], 7, "#3c0408");
    cloth(P, [[500, 460], [640, 500], [780, 460], [820, 780], [460, 780]], "#c4763a", "#5c2410"); for (let i = 0; i < 4; i++) P.line([[482 - 6 * i, 560 + 60 * i], [640, 590 + 60 * i], [798 + 6 * i, 560 + 60 * i]], [6, 9, 6], INK); for (const m of sides) for (let i = 0; i < 4; i++) { const [x, y] = m([[520 - 6 * i, 536 + 60 * i]])[0]; bead(P, x, y, 9, GOLD[0], GOLD[2]); }
    P.fill(disc(640, 560, 46, 46, 20), { col: GOLD[0], col2: GOLD[2], grad: [606, 526, 676, 600], hard: 0.7, ink: INK, inkW: 6 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; P.line([[640 + 14 * Math.cos(a), 560 + 14 * Math.sin(a)], [640 + 38 * Math.cos(a), 560 + 38 * Math.sin(a)]], [6, 2], GOLD[3]); }
    for (const m of sides) for (let i = 0; i < 16; i++) { const u = i / 15, x = mix(560, 170, u), y = 430 + 90 * u * u; blade(P, [m([[x, y - 10]])[0], m([[x - 20 - 14 * hash(i), y + 58 + 24 * hash(i + 9)]])[0], 60, m === id ? 6 : -6], { z: 0, i, pal: ["#fff0d8", "#e2c49a", "#a07850", "#5c3c24", "#ffffff"], ink: 3 }); }
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.8 };
    hair(P, row(11, 1.5, (a, i) => up(a, 70 + 40 * hash(i + 4), 82, -18 * Math.sign(a || 1), 0.95)), back(FLAME), w, { z: -20 }); hair(P, row(9, 1.2, (a, i) => up(a, 66 + 34 * hash(i + 14), 78, 16 * Math.sign(a || 1), 0.8)), FLAME, w, { z: -14, seed: 20, rim: o.rim });
    // the beard, from ear to ear, under and then over the jaw
    hair(P, [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((k, i) => [[640 + 122 * k, 296 + 60 * (1 - k * k)], [640 + 150 * k, 408 + 60 * (1 - k * k) + 16 * hash(i)], 64, 12 * k]), back(FLAME), w, { z: -8, seed: 40 });
    face(P, { grin: 1.05, ...o, pal: { fur: "#c09a86", dark: "#84604e", light: "#e2c0a8", pale: "#f8e0ca" }, shadow: "#4a1a18" }); cap(P, FLAME, 142); brows(P, FLAME, { slant: 8, w: 2.2 }); eyes(P, { open: 0.88, ...o, iris: iris("#ff5a3a", "#8a1410", [0.14, 0.02, 0.01]) });
    hair(P, [[[522, 262], [534, 400], 46, -8], [[758, 262], [746, 400], 46, 8], [[546, 336], [574, 430], 52, -8], [[734, 336], [706, 430], 52, 8], [[596, 366], [610, 446], 50, -4], [[684, 366], [670, 446], 50, 4], [[640, 372], [640, 456], 54, 0]], FLAME, w, { z: 20, seed: 60 }); hair(P, row(9, 0.95, (a, i) => up(a, 58 + 26 * hash(i + 24), 52, 10 * Math.sign(a || 1), 0.8, 0, 66)), FLAME, w, { z: 13, seed: 80 });
  },
};
const eren = {
  rim: "#ffb08a",
  body(P) {
    neck(P, "#a09698"); cloth(P, HULL, "#4a4c5c", "#1c1c28"); folds(P, CREASE, 6, "#0a0a12"); cloth(P, [[566, 420], [714, 420], [690, 560], [640, 610, 1], [590, 560]], "#b0a4a4", "#6a6068"); P.line([[596, 466], [640, 480], [684, 466]], [0, 4, 0], INK);
    lapel(P, [[540, 392, 1], [486, 420], [470, 500], [560, 600], [636, 640, 1], [600, 540]], "#5e6074", "#262834");
    // the key on its cord
    P.line([[566, 430], [610, 540], [640, 596]], [3, 3, 3], "#2a1a12"); P.line([[714, 430], [670, 540], [640, 596]], [3, 3, 3], "#2a1a12"); P.line(disc(640, 612, 13).concat([[653, 612]]), [7, 7], "#ffd05a"); P.line([[640, 624], [640, 684]], [8, 8], "#ffd05a", { wob: 0 }); P.line([[640, 672], [658, 672]], [8, 8], "#ffd05a", { wob: 0 });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1 };
    hair(P, [[[530, 190], [446, 470], 84, -22], [[750, 190], [834, 470], 84, 22], [[548, 220], [500, 500], 70, -10], [[732, 220], [780, 500], 70, 10], ...row(9, 1.35, (a, i) => up(a, 40 + 16 * hash(i), 84, -20 * Math.sign(a || 1), 1.3))], back(UMBER), w, { z: -24, rim: o.rim });
    face(P, { ...o, pal: { fur: "#a8a0a2", light: "#d2cac8", pale: "#f0e8e4" } }); cap(P, UMBER, 140); brows(P, UMBER, { slant: 6, y: 4, w: 1.2 }); eyes(P, { open: 0.72, ...o, iris: iris("#3cc894", "#0c5a48", [0.02, 0.12, 0.08]) });
    // the marks burned under his eyes
    if (o.marks) for (const m of sides) for (const [a, b] of [[540, 296], [562, 310], [586, 288]]) P.line(m([[a + 6, 234], [a, 262], [a + 4, b]]), [6, 7, 0], "#c43a2a", { z: 14 });
    hair(P, [[[540, 104], [478, 400], 52, 22], [[740, 104], [802, 400], 52, -22], [[572, 84], [504, 276], 56, 26], [[708, 84], [776, 276], 56, -26], [[616, 72], [552, 190], 56, 22], [[664, 72], [728, 190], 56, -22]], UMBER, w, { z: 22, seed: 40, leaf: true });
  },
};
const misaka = {
  rim: "#9ae0ff",
  body(P) {
    neck(P); cloth(P, HULL, "#ffffff", "#b4bcd8"); folds(P, CREASE, 5, "#6a7296"); cloth(P, [[470, 440, 1], [560, 540], [640, 640, 1], [720, 540], [810, 440, 1], [850, 780], [430, 780]], "#e8c890", "#a07844"); lapel(P, [[560, 392, 1], [500, 420], [500, 480], [620, 560, 1], [606, 460]], "#ffffff", "#c4cae2");
    P.line([[474, 452], [562, 552], [640, 652], [718, 552], [806, 452]], [8, 8, 8, 8, 8], "#8a5c30"); for (const m of sides) P.fill(m([[636, 556, 1], [574, 530], [560, 590], [634, 582, 1]]), { col: "#e03a4a", col2: "#8a1424", grad: [570, 530, 640, 590], hard: 0.8, ink: INK, inkW: 4 }); P.fill(disc(640, 570, 14, 16), { col: "#ff6a72", ink: INK, inkW: 4 });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.9 };
    hair(P, [[[522, 180], [474, 386], 82, -26], [[758, 180], [806, 386], 82, 26], [[540, 230], [522, 408], 66, -10], [[740, 230], [758, 408], 66, 10], ...row(9, 1.35, (a, i) => up(a, 40 + 18 * hash(i), 82, -20 * Math.sign(a || 1), 1.25))], back(TEA), w, { z: -20, rim: o.rim });
    face(P, { grin: 0.4, ...o, pal: PALE }); cap(P, TEA, 144); brows(P, TEA, { slant: 7, y: 2, w: 0.7 }); eyes(P, { open: 1, ...o, iris: iris("#c0702a", "#5a2a0c", [0.06, 0.03, 0.01]) });
    hair(P, [[[532, 112], [486, 350], 52, 18], [[748, 112], [796, 350], 52, -18], [[562, 90], [520, 222], 54, 14], [[720, 90], [764, 222], 54, -14], [[596, 74], [566, 206], 56, 14], [[688, 74], [716, 200], 56, -12], [[630, 66], [616, 204], 54, 10], [[660, 66], [670, 196], 50, -8]], TEA, w, { z: 22, seed: 40, leaf: true });
    // the white flower clip over her left ear
    for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 0.6; P.fill(disc(776 + 17 * Math.cos(a), 146 + 17 * Math.sin(a), 13), { z: 26, col: "#ffffff", col2: "#ffc4d4", grad: [760, 130, 796, 166], ink: INK, inkW: 3 }); } P.fill(disc(776, 146, 8), { z: 26, col: "#ffd24a", ink: INK, inkW: 2.4 });
  },
};
const frieren = {
  rim: "#d8ffe4",
  body(P) {
    neck(P); cloth(P, HULL, "#ffffff", "#b8bfd8"); folds(P, CREASE, 5, "#6e7698"); cloth(P, [[560, 450], [720, 450], [710, 780], [570, 780]], "#4a4468", "#201c34"); for (const y of [540, 620, 700]) P.line([[574, y], [706, y]], [4, 4], "#ffcf5a");
    // the white cape with its gold edge, tied at the throat
    lapel(P, [[556, 410, 1], [440, 446], [310, 494], [220, 590], [190, 780], [540, 780], [566, 600]], "#ffffff", "#c0c6dc"); for (const m of sides) { P.line(m([[556, 416], [568, 600], [542, 780]]), [12, 13, 13], "#ffcf5a"); P.line(m([[470, 460], [360, 500], [262, 560], [214, 640]]), [9, 9, 9, 6], "#ffcf5a"); }
    lapel(P, [[580, 384, 1], [510, 402], [490, 450], [560, 480], [630, 450, 1]], "#ffffff", "#c8cde2"); bead(P, 640, 466, 20, [1.6, 0.16, 0.2], "#6a0612");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.2 };
    // two tails, tied high, falling a long way
    for (const m of sides) { const q = m([[500, 150]])[0], s = m === id ? 1 : -1; hair(P, [[q, m([[330, 620]])[0], 104, -46 * s], [q, m([[410, 690]])[0], 92, -28 * s], [q, m([[286, 500]])[0], 72, -50 * s]], PEARL, w, { z: -30, rim: o.rim }); }
    // her ears, and the red drops that hang from them
    for (const m of sides) { P.fill(m([[520, 220], [450, 176], [352, 168, 1], [420, 232], [512, 276]]), { z: -6, col: "#cbc3c6", col2: "#8f8a90", grad: [420, 180, 500, 270], hard: 0.7, ink: INK, inkW: 4.4 }); P.line(m([[500, 232], [440, 204], [392, 186]]), [0, 5, 0], "#6a606a", { z: -6 }); const [x, y] = m([[452, 252]])[0]; P.line([[x, y - 10], [x, y + 14]], [4, 4], "#ffcf5a", { z: 24 }); P.fill([[x, y + 10, 1], [x - 12, y + 40], [x, y + 56], [x + 12, y + 40]], { z: 24, col: [1.5, 0.14, 0.18], col2: "#6a0612", grad: [x - 8, y + 16, x + 8, y + 54], ink: INK, inkW: 3 }); }
    hair(P, row(9, 1.35, (a) => up(a, 30, 84, -20 * Math.sign(a || 1), 1.35)), back(PEARL), w, { z: -16 }); face(P, { ...o, pal: PALE }); cap(P, PEARL, 144); brows(P, PEARL, { y: 2, w: 0.7 }); eyes(P, { open: 0.72, ...o, iris: iris("#3cd49a", "#0c6a52", [0.02, 0.12, 0.08]) });
    for (const m of sides) bead(P, ...m([[506, 140]])[0], 15, "#ffcf5a", "#9a5c14", 25); hair(P, [[[526, 122], [496, 372], 44, 14], [[754, 122], [784, 372], 44, -14], [[552, 96], [528, 214], 54, 12], [[728, 96], [752, 214], 54, -12], [[588, 78], [574, 190], 56, 14], [[692, 78], [706, 190], 56, -14], [[640, 66], [622, 176], 52, 10], [[650, 66], [668, 172], 44, -8]], PEARL, w, { z: 22, seed: 40, leaf: true });
  },
};
const aura = {
  rim: "#ff9ae0",
  body(P) {
    neck(P, "#b49aa8"); cloth(P, HULL, "#6a4a7c", "#24122e"); folds(P, CREASE, 6, "#10061a"); lapel(P, [[556, 430, 1], [440, 456], [320, 500], [250, 590], [380, 640], [560, 700, 1]], "#ffffff", "#c0a8c8"); cloth(P, [[570, 440], [710, 440], [690, 780], [590, 780]], "#3a2048", "#160a1e"); bead(P, 640, 520, 22, [1.7, 0.4, 1.2], "#5a0a4a");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.8 };
    for (const m of sides) { P.fill(m([[560, 110], [500, 60], [430, 40], [356, -24, 1], [388, 60], [440, 116], [530, 150]]), { z: 24, col: "#5a4a60", col2: "#1c1220", grad: [400, 0, 520, 140], hard: 0.6, jag: 8, ink: INK, inkW: 5, rim: o.rim, rimW: 6, rimDir: [-0.4, -0.9] }); for (let i = 0; i < 3; i++) P.line(m([[500 - 34 * i, 64 - 14 * i], [486 - 34 * i, 104 - 18 * i]]), [0, 4, 0], "#120a16", { z: 24 }); }
    // braids looped behind the ears
    for (const m of sides) for (let i = 9; i >= 0; i--) { const a = 0.1 + i * 0.32, [x, y] = m([[500 - 84 * Math.sin(a), 236 + 100 * (1 - Math.cos(a))]])[0]; P.fill([[x, y - 34, 1], [x + 30, y - 8], [x + 20, y + 22], [x, y + 30, 1], [x - 20, y + 22], [x - 30, y - 8]], { z: -24, col: ROSE[0], col2: ROSE[2], grad: [x - 18, y - 18, x + 18, y + 18], hard: 0.7, ink: INK, inkW: 3.6 }); }
    hair(P, row(9, 1.4, (a, i) => up(a, 40 + 14 * hash(i), 84, -20 * Math.sign(a || 1), 1.3)), back(ROSE), w, { z: -16 }); face(P, { grin: 0.8, ...o, pal: PALE }); cap(P, ROSE, 144); brows(P, ROSE, { slant: 9, w: 0.7 }); eyes(P, { open: 0.92, ...o, iris: iris("#e03aa8", "#5a0a4a", [0.12, 0.01, 0.08], true) });
    hair(P, [[[530, 116], [490, 330], 50, 16], [[750, 116], [790, 330], 50, -16], [[562, 92], [532, 216], 56, 14], [[718, 92], [750, 216], 56, -14], [[604, 74], [584, 196], 58, 14], [[676, 74], [694, 196], 58, -14], [[640, 68], [640, 206], 50, 0]], ROSE, w, { z: 22, seed: 40, leaf: true });
  },
};
const ayanokoji = {
  rim: "#ffc48a",
  body(P) {
    neck(P); cloth(P, [[540, 420], [740, 420], [760, 780], [520, 780]], "#ffffff", "#b9b6c8"); cloth(P, [[618, 474, 1], [662, 474, 1], [656, 510], [680, 700], [640, 780, 1], [600, 700], [624, 510]], "#3a62d8", "#12246c"); P.line([[620, 512], [640, 518], [660, 512]], [2, 4, 2], INK);
    // the school's red blazer, dark at the edge
    lapel(P, [[514, 414, 1], [420, 456], [300, 506], [224, 600], [196, 780], [570, 780], [600, 700], [530, 540]], "#d02a34", "#6e0a18"); folds(P, CREASE, 6, "#3a040c"); lapel(P, [[520, 400, 1], [484, 440], [470, 540, 1], [510, 556], [492, 590, 1], [590, 730, 1], [560, 540]], "#e84650", "#8a1220"); for (const m of sides) P.line(m([[484, 440], [470, 540], [510, 556], [492, 590], [590, 730]]), [5, 5, 5, 5, 5], "#ffffff");
    lapel(P, [[548, 392, 1], [526, 420], [556, 500, 1], [630, 476, 1], [590, 440]], "#ffffff", "#c6c4d6"); P.fill([[826, 600, 1], [878, 600, 1], [874, 650], [852, 668], [830, 650]], { col: "#ffcf5a", col2: "#a8641a", grad: [830, 600, 876, 660], hard: 0.8, ink: INK, inkW: 4 });
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.5 };
    hair(P, [[[528, 220], [500, 372], 62, -8], [[752, 220], [782, 372], 62, 8], ...row(9, 1.35, (a, i) => up(a, 46 + 20 * hash(i + 4), 82, -22 * Math.sign(a || 1), 1.35))], back(HAY), w, { z: -20, rim: o.rim });
    face(P, o); cap(P, HAY, 146); brows(P, HAY, { y: 6, slant: -2, w: 0.8 }); eyes(P, { open: 0.7, ...o, iris: iris("#d8922a", "#5a300a", [0.05, 0.03, 0]) });
    hair(P, [[[536, 108], [492, 290], 50, 16], [[744, 108], [790, 290], 50, -16], [[564, 86], [526, 222], 56, 14], [[718, 86], [756, 222], 56, -14], [[596, 72], [570, 214], 58, 14], [[688, 72], [706, 206], 58, -10], [[632, 64], [622, 222], 56, 8], [[658, 64], [668, 204], 50, -8]], HAY, w, { z: 22, seed: 40, leaf: true });
  },
};
const sinbad = {
  rim: "#ffe08a",
  body(P) {
    neck(P, "#b48e76"); cloth(P, HULL, "#ffffff", "#b6bcd8"); folds(P, CREASE, 5, "#6a7296"); cloth(P, [[560, 420], [720, 420], [690, 640], [640, 720, 1], [590, 640]], "#c49a80", "#7c563e"); P.line([[640, 480], [634, 560], [640, 640]], [0, 4, 0], INK);
    lapel(P, [[520, 400, 1], [420, 440], [300, 490], [222, 590], [196, 780], [520, 780], [630, 740, 1], [566, 580]], "#7a3ed0", "#321466"); for (const m of sides) P.line(m([[524, 404], [570, 580], [632, 744]]), [12, 13, 11], "#ffcf5a");
    // the metal vessels he wears: neck rings, a jewel, the shoulder band
    for (let i = 0; i < 3; i++) P.line([[534 - 10 * i, 400 + 26 * i], [640, 446 + 32 * i], [746 + 10 * i, 400 + 26 * i]], [12, 15, 12], i % 2 ? "#e0962a" : "#ffdc6a"); for (let i = 0; i < 7; i++) bead(P, 550 + 30 * i, 478 + 34 * Math.sin((i / 6) * 3.1416), 10, i % 2 ? [0.3, 1.3, 1.7] : [1.7, 0.2, 0.3], i % 2 ? "#0c5a7a" : "#7a0a18"); bead(P, 640, 548, 24, [0.3, 1.2, 1.9], "#0c3a8a");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.3 };
    hair(P, [[[720, 170], [960, 560], 130, 70], [[720, 190], [900, 660], 120, 40], [[540, 190], [420, 540], 92, -30], [[560, 220], [470, 600], 80, -12], [[740, 180], [1010, 440], 90, 70], ...row(9, 1.35, (a, i) => up(a, 44 + 16 * hash(i), 84, -20 * Math.sign(a || 1), 1.25))], back(PLUM), w, { z: -24, rim: o.rim });
    face(P, { grin: 0.55, ...o, pal: { fur: "#c0a08c", dark: "#7e6050", light: "#e0c4ac", pale: "#f8e6d2" }, shadow: "#3a1c3a" }); cap(P, PLUM, 142); brows(P, PLUM, { slant: 6, w: 1.3 }); eyes(P, { open: 0.86, ...o, iris: iris("#ffc42a", "#a05a08", [0.16, 0.1, 0.01]) });
    hair(P, [[[534, 116], [470, 420], 50, 22], [[746, 116], [812, 420], 50, -22], [[566, 104], [516, 240], 54, 16], [[714, 104], [764, 240], 54, -16], [[610, 100], [574, 204], 54, 16], [[672, 100], [708, 204], 54, -16]], PLUM, w, { z: 22, seed: 40, leaf: true });
    // the white turban band, its feather and stone; hoops in his ears
    P.fill([[500, 160], [520, 96], [570, 54], [640, 38], [710, 54], [760, 96], [780, 160], [740, 118], [690, 100], [640, 96], [590, 100], [540, 118]], { z: 26, col: "#ffffff", col2: "#bcc4e0", grad: [560, 50, 720, 140], hard: 0.7, jag: 6, ink: INK, inkW: 5 }); for (const k of [-60, -20, 24, 62]) P.line([[640 + k * 1.5, 104 + Math.abs(k) * 0.2], [640 + k * 1.1, 76], [640 + k * 0.7, 48]], [0, 4, 0], "#7a84aa", { z: 26 });
    blade(P, [[640, 66], [790, -92], 60, 30], { z: 25, i: 2, pal: ["#ffffff", "#ffe9b0", "#e0a83a", "#8a5410", "#ffffff"], ink: 4 }); P.fill(disc(640, 82, 30, 26), { z: 27, col: "#ffdc6a", col2: "#a8641a", grad: [620, 62, 660, 106], ink: INK, inkW: 4 }); bead(P, 640, 82, 15, [1.7, 0.2, 0.3], "#7a0a18", 28);
    for (const m of sides) { const [x, y] = m([[492, 300]])[0]; P.line(disc(x, y, 22, 26, 18).concat([[x + 22, y]]), [8, 8], INK, { z: 23, wob: 0 }); P.line(disc(x, y, 22, 26, 18).concat([[x + 22, y]]), [5, 5], "#ffdc6a", { z: 23, wob: 0 }); }
  },
};
const uniform = (P, bow) => { neck(P); cloth(P, HULL, "#ffffff", "#aab4d8"); folds(P, CREASE, 5, "#66709a"); lapel(P, [[548, 392, 1], [506, 424], [530, 500, 1], [636, 470, 1], [590, 440]], "#ffffff", "#c6cce6"); if (bow) for (const m of sides) { P.fill(m([[634, 480, 1], [566, 450], [548, 520], [632, 512, 1]]), { col: "#ff4a4a", col2: "#961420", grad: [556, 456, 636, 516], hard: 0.8, ink: INK, inkW: 4 }); P.fill(m([[636, 506, 1], [590, 590], [616, 604, 1], [640, 520]]), { col: "#e03a40", ink: INK, inkW: 4 }); } else cloth(P, [[620, 470, 1], [660, 470, 1], [676, 700], [640, 780, 1], [604, 700]], "#4a6ac8", "#1a2a6a"); };
const taki = {
  rim: "#ffd0a0", body: (P) => uniform(P, false),
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1 };
    hair(P, row(11, 1.5, (a, i) => up(a, 58 + 30 * hash(i + 4), 78, -16 * Math.sign(a || 1), 1.05)), back(UMBER), w, { z: -20, rim: o.rim }); face(P, { ...o, pal: PALE }); cap(P, UMBER, 146); brows(P, UMBER, { y: 4, w: 1.1 }); eyes(P, { open: 1, ...o, iris: iris("#4a7ad8", "#14286a", [0.02, 0.05, 0.12]) });
    hair(P, [[[534, 112], [490, 268], 50, 14], [[746, 112], [792, 268], 50, -14], [[564, 88], [534, 208], 54, 12], [[718, 88], [752, 204], 54, -14], [[604, 72], [592, 196], 56, 10], [[680, 74], [700, 190], 54, -10], [[640, 66], [650, 198], 52, -6]], UMBER, w, { z: 22, seed: 40, leaf: true });
  },
};
const mitsuha = {
  rim: "#ffc0d0", body: (P) => uniform(P, true),
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 0.8 };
    hair(P, [[[524, 180], [484, 386], 84, -22], [[756, 180], [796, 386], 84, 22], [[540, 240], [528, 404], 66, -8], [[740, 240], [752, 404], 66, 8], ...row(9, 1.35, (a, i) => up(a, 26 + 10 * hash(i), 84, -20 * Math.sign(a || 1), 1.35))], back(COAL), w, { z: -20, rim: o.rim });
    face(P, { ...o, pal: PALE }); cap(P, COAL, 144); brows(P, COAL, { y: 4, w: 0.7 }); eyes(P, { open: 1.02, ...o, iris: iris("#b06a3a", "#4a200c", [0.06, 0.03, 0.01]) });
    hair(P, [[[530, 116], [492, 358], 50, 14], [[750, 116], [788, 358], 50, -14], [[558, 92], [536, 212], 56, 10], [[722, 92], [746, 212], 56, -10], [[596, 76], [584, 204], 56, 8], [[684, 76], [698, 204], 56, -8], [[634, 68], [632, 206], 54, 4]], COAL, w, { z: 22, seed: 40, leaf: true });
    // the red cord, worn as a band and tied in a bow over her ear
    P.line([[506, 168], [540, 112], [590, 78], [640, 68], [690, 78], [740, 112], [774, 168]], [13, 13, 13, 13, 13, 13, 13], INK, { z: 27 }); P.line([[506, 168], [540, 112], [590, 78], [640, 68], [690, 78], [740, 112], [774, 168]], [8, 8, 8, 8, 8, 8, 8], "#ff3a3a", { z: 27 }); for (const [x, y] of [[822, 96], [838, 162]]) P.fill([[776, 138, 1], [(776 + x) / 2, y - 22], [x, y], [(776 + x) / 2, y + 18]], { z: 28, col: "#ff4a3a", col2: "#9a101c", grad: [780, 100, 830, 160], ink: INK, inkW: 4 });
  },
};
// the number two: long tawny hair, a wine jacket over an open white shirt; his six wings are in cast/six-wings-film.js
const teitoku = {
  rim: "#ffffff",
  body(P) {
    neck(P); cloth(P, [[530, 420], [750, 420], [780, 780], [500, 780]], "#ffffff", "#b4b8d0"); P.line([[640, 500], [644, 780]], [4, 4], "#7a7e9a"); cloth(P, [[566, 560], [640, 660, 1], [714, 560], [730, 780], [550, 780]], "#3c3a5c", "#16142a");
    lapel(P, [[514, 414, 1], [420, 456], [300, 506], [224, 600], [196, 780], [560, 780], [580, 700], [524, 540]], "#a8203c", "#4e0a20"); folds(P, CREASE, 6, "#2c0412"); lapel(P, [[520, 400, 1], [476, 446], [458, 556, 1], [506, 570], [486, 604, 1], [576, 760, 1], [548, 540]], "#c83a54", "#6c1028"); lapel(P, [[548, 392, 1], [500, 424], [516, 540, 1], [606, 520, 1], [588, 440]], "#ffffff", "#c2c6dc");
  },
  head(P, o) {
    const w = { t: o.t ?? 0, wind: 1.2 };
    hair(P, [[[526, 190], [452, 420], 84, -22], [[754, 190], [828, 420], 84, 22], [[540, 230], [492, 440], 70, -12], [[740, 230], [788, 440], 70, 12], ...row(11, 1.45, (a, i) => up(a, 56 + 26 * hash(i + 2), 80, -22 * Math.sign(a || 1), 1.1))], back(HAY), w, { z: -22, rim: o.rim });
    face(P, { grin: 0.7, ...o, pal: PALE }); cap(P, HAY, 146); brows(P, HAY, { slant: 9, w: 1 }); eyes(P, { open: 0.92, ...o, iris: iris("#c8803a", "#4a2408", [0.1, 0.05, 0.01]) });
    hair(P, [[[528, 114], [470, 340], 52, 20], [[752, 114], [812, 340], 52, -20], [[556, 90], [512, 236], 56, 18], [[724, 90], [770, 236], 56, -18], [[592, 74], [548, 200], 58, 20], [[692, 74], [742, 196], 58, -18], [[634, 66], [606, 190], 56, 16], [[664, 66], [700, 186], 52, -14]], HAY, w, { z: 22, seed: 40, leaf: true });
  },
};
export const MORE = { ainz, iskandar, eren, misaka, frieren, aura, ayanokoji, sinbad, taki, mitsuha, teitoku };
