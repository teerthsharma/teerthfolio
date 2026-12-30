// The one with the black wings, who has come before; the flipper that ends it; and the burger tray of the first shot. On the 1280 x 720 head sheet.
import { hash } from "../fx.js";
import { mix } from "../painter.js";
import { oval } from "./hero-kit.js";
import { face, GOLD, INK, LIT, lock, RED, sides } from "./crew-devil.js";
import { both, turn } from "./seal-head.js";

const [id] = sides, C = LIT.foe;
// one feather, quill at (x, y), pointing along a
export function feather(P, x, y, a, L, w, o = {}) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v, k = 0) => [x + c * u * L - s * v * w, y + s * u * L + c * v * w, k];
  const q = [at(0, -0.12), at(0.2, -0.5), at(0.6, -0.56), at(0.9, -0.3), at(1, 0.05, 1), at(0.82, 0.3), at(0.7, 0.34, 1), at(0.66, 0.46), at(0.3, 0.5), at(0, 0.14)];
  P.fill(q, { col: "#2d2748", col2: "#0d0a1a", grad: [...at(0.5, -0.4).slice(0, 2), ...at(0.5, 0.4).slice(0, 2)], hard: 0.9, ink: INK, inkW: 3, rim: "#8fb0ff", rimW: 4, rimDir: [0, -1], ...o });
  P.line([at(0.02, 0), at(0.5, -0.04), at(0.95, 0.02)], [2.4, 1.8, 0], o.vein ?? "#5a5490");
}
// a wing out of the shoulder; open 0 folded .. 1 spread, flap in radians
export function wing(P, m, { open = 1, t = 0, flap = 0 } = {}) {
  const f = (deg) => -Math.PI + (deg * Math.PI) / 180, sway = 0.03 * Math.sin(t * 5);
  const bone = [[520, 520], [mix(470, 372, open), mix(330, 190, open)], [mix(440, 120, open), mix(200, 70, open)]], P1 = bone[1], P2 = bone[2];
  P.with((x, y) => { const c = Math.cos(flap), s = Math.sin(flap), u = x - 520, v = y - 520; return [520 + u * c - v * s, 520 + u * s + v * c]; }, () => {
    const mir = m === id ? (x, y) => [x, y] : (x, y) => [1280 - x, y];
    P.with(mir, () => {
      for (let i = 8; i >= 0; i--) { const u = i / 8, x = mix(P1[0], P2[0], u), y = mix(P1[1], P2[1], u); feather(P, x, y, f(mix(-74, mix(-50, 30, open), u) + 180 * sway), mix(330, 460, u), 74, {}); }
      for (let i = 6; i >= 0; i--) { const u = i / 6, x = mix(bone[0][0], P1[0], u), y = mix(bone[0][1] - 60, P1[1], u); feather(P, x, y, f(mix(-96, -70, u)), mix(180, 300, u), 66); }
      for (let i = 11; i >= 0; i--) { const u = i / 11, k = u * 2, a = k < 1 ? bone[0] : P1, b = k < 1 ? P1 : P2, v = k < 1 ? k : k - 1; feather(P, mix(a[0], b[0], v), mix(a[1], b[1], v), f(mix(-84, mix(-60, 6, open), u)), 150, 58, { col: "#3c3462" }); }
      const arm = [[540, 540], [P1[0] + 30, P1[1] + 24], [P1[0] - 12, P1[1] - 26], [P2[0] + 14, P2[1] - 22], [P2[0] - 22, P2[1] - 4, 1], [P2[0] + 10, P2[1] + 26], [P1[0] + 4, P1[1] + 40], [500, 560]];
      P.fill(arm, { col: "#4a4078", col2: "#191230", grad: [300, 120, 330, 220], hard: 0.9, ink: INK, inkW: 4, rim: "#a8c8ff", rimW: 7, rimDir: [-0.2, -1] });
    });
  });
}
const BOB = [[[540, 170], [414, 420], 130, -50], [[740, 170], [872, 424], 130, 50], [[530, 220], [470, 470], 92, -20], [[750, 220], [812, 470], 92, 20], [[560, 120], [430, 210], 110, -34], [[720, 120], [858, 206], 110, 34], [[620, 104], [560, 26], 90, -14], [[668, 104], [742, 30], 90, 16]];
const SWEEP = [[[540, 120], [470, 320], 78, 26], [[760, 130], [826, 340], 80, -24], [[570, 98], [520, 236], 70, 20], [[596, 92], [580, 224], 62, 12], [[738, 112], [792, 300], 92, -26], [[624, 80], [652, 246], 70, -20], [[676, 78], [764, 316], 104, -26], [[646, 74], [706, 330], 108, -30]];
// proud 1: the smirk; 0: he has seen it
export function foe(P, o = {}) {
  const { t = 0, open = 1, flap = 0, proud = 1, wings = true, wind = 1.6, blow } = o, w = { pal: C.hair, t, wind, blow, ink: 3.6 };
  if (wings) for (const m of sides) wing(P, m, { open, t, flap: 0.05 * Math.sin(t * 4) + flap });
  if (o.tail) { P.fill(both([[640, 740], [300, 740], [330, 900], [450, 1080], [560, 1200], [600, 1260], [640, 1270]]), { col: "#40307a" }); for (const m of sides) P.fill(m([[640, 1220], [580, 1230], [500, 1330], [430, 1400, 1], [560, 1400], [640, 1330]]), { col: "#40307a" }); }
  const coat = both([[640, 380], [560, 384], [500, 440], [380, 480], [306, 570], [290, 800], [640, 800]]);
  P.fill(coat, { col: "#40307a", col2: "#1a1040", grad: [460, 480, 820, 640], hard: 0.93, jag: 14, ink: INK, inkW: 5, rim: C.rim, rimW: 9, rimDir: [-0.6, -0.8] });
  P.fill([[570, 392], [710, 392], [724, 470], [640, 640, 1], [556, 470]], { col: C.pale[0], col2: C.pale[1], grad: [600, 440, 690, 520], hard: 0.94, ink: INK, inkW: 4 });
  for (const m of sides) { P.fill(m([[560, 376, 1], [520, 410], [500, 470], [560, 560], [636, 700, 1], [600, 540], [572, 460]]), { col: "#594498", col2: "#241650", grad: m === id ? [530, 440, 590, 560] : [760, 430, 700, 520], hard: 0.93, ink: INK, inkW: 4.4 }); P.line(m([[562, 384], [572, 460], [602, 544], [636, 690]]), [4, 5, 5, 3], "#e2c06a"); }
  P.with(turn(o), () => {
    BOB.forEach((l, i) => lock(P, l, { ...w, z: -20, i, rim: C.rim }));
    P.fill([[472, 260], [474, 160], [536, 88], [640, 62], [744, 88], [806, 160], [808, 260], [640, 210]], { z: -12, col: C.hair[1], ink: INK, inkW: 3 });
    face(P, { t, light: "foe", devil: 0.42, lid: 0.66, shade: 0.24, iris: ["#a04cff", "#32106e"], mouth: proud > 0.5 ? "smirk" : "fear", fear: 1 - proud, one: true, ...(proud > 0.5 ? {} : { lid: 1, sweat: true }), ...o.face });
    P.fill([[474, 220, 1], [480, 142], [546, 88], [640, 68], [734, 88], [800, 142], [808, 220, 1], [764, 150], [700, 124], [640, 120], [580, 124], [516, 150]], { z: 14, col: C.hair[1], col2: C.hair[0], grad: [600, 80, 670, 140], hard: 0.6, jag: 18, ink: INK, inkW: 3 });
    SWEEP.forEach((l, i) => lock(P, l, { ...w, z: 24, i: i + 40, wind: wind * 0.5, leaf: 0.5, fade: 0.1 }));
  });
}
// the demon lord's flipper, wrist at (640, 640), claws up. curl 0 open .. 1 shut
export function flipper(P, { curl = 0, rim = RED, t = 0 } = {}) {
  const B = LIT.demon, w = 10 * Math.sin(t * 4);
  P.fill([[500, 700, 1], [780, 690, 1], [980, 900], [1120 + w, 1300], [260 - w, 1300], [380, 900]], { col: "#2b2038", col2: "#0f0916", grad: [420, 800, 760, 860], hard: 0.92, jag: 20, ink: INK, inkW: 8, rim, rimW: 20, rimDir: [-0.9, -0.2] });
  P.fill([[520, 690, 1], [760, 682, 1], [860, 900], [820, 1300], [500, 1300], [470, 900]], { col: "#a5142a", col2: "#4d0820", grad: [540, 760, 740, 820], hard: 0.92, jag: 14, ink: INK, inkW: 6 });
  P.fill([[560, 560], [724, 552], [740, 760], [540, 760]], { col: B.fur[0], col2: B.fur[1], grad: [600, 640, 700, 670], hard: 0.94, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-1, 0] });
  P.fill([[506, 672, 1], [640, 700], [772, 660, 1], [780, 716, 1], [640, 758], [498, 728, 1]], { col: GOLD[0], col2: GOLD[1], grad: [560, 690, 720, 730], hard: 0.94, ink: INK, inkW: 7 });
  const F = [[-104, -30, -0.46, 176, 46], [-42, -70, -0.16, 222, 50], [30, -72, 0.12, 224, 50], [94, -36, 0.42, 180, 46]];
  if (curl < 0.6) P.fill([[486, 380 + 90 * curl], [420, 330 + 150 * curl], [520, 300 + 150 * curl], [572, 262 + 170 * curl], [640, 300 + 150 * curl], [706, 262 + 170 * curl], [760, 312 + 150 * curl], [850, 344 + 130 * curl], [790, 420], [640, 470]], { col: "#6d5c80", col2: "#35284a", grad: [600, 320, 720, 420], hard: 0.94, ink: INK, inkW: 6, rim, rimW: 10, rimDir: [-0.6, -0.8] });
  for (const [dx, dy, a0, L0, hw] of F) {
    const a = a0 * (1 - 0.8 * curl), L = L0 * (1 - 0.62 * curl), x = 640 + dx * (1 - 0.15 * curl), y = 470 + dy + 60 * curl, s = Math.sin(a), c = Math.cos(a), at = (u, v, k = 0) => [x + s * L * u + c * hw * v, y - c * L * u + s * hw * v, k];
    P.fill([at(0.9, -0.42), at(1.0, -0.34), at(1.26, 0.02, 1), at(1.0, 0.36), at(0.9, 0.42)], { col: "#f4e6dc", col2: "#8a6478", grad: [...at(1, -0.2).slice(0, 2), ...at(1, 0.3).slice(0, 2)], hard: 0.9, ink: INK, inkW: 5 });
    P.fill([at(-0.3, -1), at(0.4, -1), at(0.86, -0.82), at(1.02, 0), at(0.86, 0.82), at(0.4, 1), at(-0.3, 1)], { col: B.fur[0], col2: B.fur[1], grad: [...at(0.5, -0.2).slice(0, 2), ...at(0.5, 0.7).slice(0, 2)], hard: 0.94, jag: 8, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-0.95, -0.1] });
  }
  P.fill([[504, 470], [540, 408], [640, 392], [736, 404], [780, 470], [764, 570], [700, 632], [580, 636], [516, 570]], { col: B.fur[0], col2: B.fur[1], grad: [600, 480, 730, 560], hard: 0.94, jag: 12, ink: INK, inkW: 7, rim, rimW: 18, rimDir: [-0.95, 0.1] });
  P.fill([[566, 500], [600, 470], [660, 464], [706, 490], [702, 552], [654, 588], [600, 578]], { col: B.pale[1], col2: "#4c3552", grad: [600, 490, 690, 560], hard: 0.94, ink: INK, inkW: 4 });
  // the thumb
  P.fill([[520, 590], [452, 540], [408, 462], [420, 420], [458, 418], [506, 476], [566, 520]], { col: B.fur[0], col2: B.fur[1], grad: [450, 460, 540, 560], hard: 0.94, ink: INK, inkW: 7, rim, rimW: 14, rimDir: [-0.95, -0.1] });
  P.fill([[412, 430], [408, 372, 1], [450, 418]], { col: "#f4e6dc", col2: "#8a6478", grad: [412, 380, 440, 420], ink: INK, inkW: 5 });
}
// a grey flipper of the crew seal, squaring the tray's corner
export function hand(P, m, x, y) {
  P.with((a, b) => { const [q] = m([[a, b]]); return [q[0] + (m === id ? x : -x), q[1] + y]; }, () => {
    P.fill([[250, 760], [300, 640], [372, 566], [432, 552, 1], [486, 640], [420, 760]], { col: "#473c54", col2: "#1f1829", grad: m === id ? [320, 600, 430, 700] : [430, 600, 330, 700], hard: 0.95, ink: INK, inkW: 4.4 });
    P.line([[424, 548], [482, 646]], [12, 12], "#ee4034"); P.line([[424, 548], [482, 646]], [0, 0], INK);
    P.fill([[430, 560], [470, 528], [520, 520], [560, 532], [574, 556], [560, 580], [520, 600], [478, 630]], { col: LIT.shop.fur[0], col2: LIT.shop.fur[1], grad: [500, 540, 520, 590], hard: 0.95, ink: INK, inkW: 4.4 });
    for (const q of [[[572, 552], [546, 556], [524, 556]], [[562, 578], [540, 576], [520, 574]]]) P.line(q, [4, 3, 0], INK);
  });
}
export function tray(P, { t = 0 } = {}) {
  const j = (i) => 5 * Math.sin(t * 60 + i * 2);
  P.fill([[300, 596, 1], [980, 596, 1], [1060, 700, 1], [220, 700, 1]], { col: "#e8392e", col2: "#8f1626", grad: [640, 590, 640, 700], hard: 0.9, ink: INK, inkW: 5.5 });
  P.fill([[336, 606, 1], [944, 606, 1], [1004, 690, 1], [276, 690, 1]], { col: "#fff1d6", col2: "#dcbc98", grad: [500, 610, 900, 690], hard: 0.95, ink: INK, inkW: 3 });
  // the cup
  P.fill([[756, 470, 1], [856, 470, 1], [842, 640, 1], [772, 640, 1]].map(([x, y, c]) => [x, y + j(1), c]), { col: "#f6f1ff", col2: "#a79cc4", grad: [780, 500, 846, 520], hard: 0.95, ink: INK, inkW: 4.4 }); P.fill([[760, 520, 1], [852, 520, 1], [846, 590, 1], [766, 590, 1]].map(([x, y, c]) => [x, y + j(1), c]), { col: "#ee4034", col2: "#a01a26", grad: [780, 520, 846, 540], hard: 0.95 });
  P.fill([[748, 456, 1], [864, 456, 1], [860, 480, 1], [752, 480, 1]].map(([x, y, c]) => [x, y + j(1), c]), { col: "#ffffff", col2: "#b9aed4", grad: [780, 460, 850, 478], hard: 0.95, ink: INK, inkW: 4 }); P.line([[812, 458 + j(1)], [824, 392 + j(1), 1], [858, 380 + j(1)]], [9, 9, 9], INK); P.line([[812, 458 + j(1)], [824, 392 + j(1), 1], [858, 380 + j(1)]], [5, 5, 5], "#ffc648");
  // fries
  for (let i = 0; i < 9; i++) { const x = 430 + 13 * i, y = 500 + 26 * hash(i + 2) + j(2), a = (i - 4) * 5; P.fill([[x - 6 + a, y, 1], [x + 6 + a, y - 3, 1], [x + 7, 600, 1], [x - 7, 600, 1]], { col: "#ffd45a", col2: "#d98a1e", grad: [x - 5, y, x + 7, y], hard: 0.9, ink: INK, inkW: 3 }); }
  P.fill([[414, 548, 1], [480, 574], [552, 546, 1], [536, 652, 1], [432, 652, 1]].map(([x, y, c]) => [x, y + j(2), c]), { col: "#ee4034", col2: "#a01a26", grad: [440, 570, 540, 610], hard: 0.95, ink: INK, inkW: 4.4 });
  // the burger
  const b = (q, o) => P.fill(q.map(([x, y, c]) => [x, y + j(3), c]), { ink: INK, inkW: 4, hard: 0.92, ...o });
  b([[566, 640], [572, 668], [650, 676], [726, 668], [732, 640]], { col: "#eaa04c", col2: "#a85e24", grad: [600, 640, 710, 674] });
  b([[560, 624], [650, 616], [738, 624], [736, 648], [650, 654], [562, 648]], { col: "#7a3c26", col2: "#3c1820", grad: [600, 620, 700, 652] });
  b([[556, 612, 1], [742, 612, 1], [716, 628], [690, 646, 1], [664, 626], [600, 630], [580, 640, 1]], { col: "#ffd23c", col2: "#e08c14", grad: [600, 612, 690, 640] });
  b([[552, 604], [580, 594], [650, 600], [720, 594], [746, 604], [724, 618], [690, 612], [650, 620], [610, 612], [574, 618]], { col: "#8ed04a", col2: "#3c8a34", grad: [600, 596, 690, 618] });
  b([[560, 600], [566, 556], [604, 528], [650, 520], [696, 528], [732, 556], [738, 600], [650, 608]], { col: "#f6b45e", col2: "#b8682a", grad: [620, 540, 710, 596] }); for (const [x, y] of [[606, 556], [640, 540], [676, 552], [656, 572], [622, 580], [700, 576]]) P.fill(oval(x, y + j(3), 6, 3.6, 8), { col: "#fff0c8", ink: INK, inkW: 1.6 });
}
