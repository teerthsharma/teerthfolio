// The boy with the golden wind, worn by the seal (bust from parody-heads.js); the pale stand with the arrow on its brow; and the boss with his
// red king, whose time it takes back. All drawn on the 1280 by 720 head sheet.
import { hash } from "../fx.js";
import { oval } from "./hero-kit.js";
import { blade, INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate, STAND } from "./rush-kit.js";
import { flip, turn } from "./seal-head.js";
import { visage } from "./stopped-hour-seal.js";

const id = (p) => p, sides = [id, flip];
export const RIM = "#ffd0f0", SLEEVE = ["#f05aa8", "#a01e70"];
export const body = HEROES.giorno.body;
export const head = (P, o = {}) => P.with(turn(o), () => HEROES.giorno.head(P, { rim: RIM, ...o }));

// ---- the arrow: a gold head with a beetle on it, point at (x, y), pointing along ang, length L ------------------------------------------------
export function arrow(P, x, y, ang, L, o = {}) {
  const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, k = 0) => [x - c * u * L - s * v * L, y - s * u * L + c * v * L, k], ink = { ink: INK, inkW: Math.max(1.6, L * 0.018), ...o };
  P.fill([at(0.5, -0.03, 1), at(1, -0.03, 1), at(1, 0.03, 1), at(0.5, 0.03, 1)], { col: "#a86a3a", col2: "#4a2418", grad: [...at(0.7, -0.03), ...at(0.7, 0.03)], hard: 0.7, ...ink });
  P.fill([at(0, 0, 1), at(0.2, -0.13), at(0.52, -0.24, 1), at(0.44, -0.09, 1), at(0.6, -0.06), at(0.6, 0.06), at(0.44, 0.09, 1), at(0.52, 0.24, 1), at(0.2, 0.13)], { col: "#fff0a0", col2: "#c47a14", grad: [...at(0.3, -0.15), ...at(0.3, 0.15)], hard: 0.85, ...ink });
  P.line([at(0.04, 0), at(0.42, 0)], [0, L * 0.022, L * 0.03], "#8a4a10", o);
  P.fill(oval(...at(0.34, 0).slice(0, 2), L * 0.055, L * 0.055, 12), { col: "#ff5aa8", col2: "#8a1450", grad: [...at(0.38, -0.05), ...at(0.3, 0.05)], hard: 0.7, ...ink });
}

// ---- the stand that takes things back to nothing ---------------------------------------------------------------------------------------------------
const [IV, SH, DK] = STAND.dawn.au, [VI, VD] = STAND.dawn.hide;
const pale = (P, q, o = {}) => plate(P, q, { col: IV, col2: SH, rim: "#ffffff", ...o });
export function requiem(P, { t = 0, glow = 1, look = [0, 0] } = {}) {
  P.fill([[556, 350], [724, 350], [760, 440], [930, 480], [1050, 570], [1080, 780], [200, 780], [230, 570], [350, 480], [520, 440]], { col: VI, col2: VD, grad: [400, 440, 860, 700], hard: 0.8, tex: 0.15, ink: INK, inkW: 6, rim: "#ffc8ff", rimW: 12, rimDir: [-0.8, -0.5] });
  for (const m of sides) {
    for (const [x, y] of [[420, 640], [360, 740], [560, 700]]) P.line([m([[x, y]])[0], m([[x + 60, y + 30]])[0], m([[x + 90, y + 90]])[0]], [0, 6, 0], INK, { a1: 0.7 });
    // wing cases on the shoulders, spotted
    pale(P, m([[400, 430], [320, 420], [230, 470], [176, 570], [196, 660], [270, 640], [350, 570], [410, 500]]));
    P.line(m([[396, 440], [300, 500], [206, 640]]), [3, 7, 3], DK); for (const [x, y, r] of [[300, 452, 17], [238, 530, 19], [330, 528, 15], [262, 600, 14]]) P.fill(oval(...m([[x, y]])[0].slice(0, 2), r, r, 12), { col: VD, ink: INK, inkW: 3 });
    pale(P, m([[634, 470, 1], [560, 480], [500, 540], [510, 640], [560, 700], [600, 640], [634, 620, 1]]));
    pale(P, m([[566, 372], [540, 420], [566, 470], [634, 490, 1], [634, 440, 1], [590, 420]]));
  }
  P.fill(oval(640, 566, 40, 40), { col: "#ff6ab4", col2: "#8a1450", grad: [620, 540, 664, 596], hard: 0.8, ink: INK, inkW: 5 });
  // the skull: tall, ridged, swept to three crests
  for (const m of sides) pale(P, m([[520, 230], [470, 150], [452, 30, 1], [520, 90], [566, 130]]), { z: -2 });
  pale(P, [[640, -50, 1], [596, 30], [540, 80], [510, 150], [506, 230], [524, 310], [566, 372], [610, 404], [640, 410], [670, 404], [714, 372], [756, 310], [774, 230], [770, 150], [740, 80], [684, 30]], { z: 2 });
  for (const m of sides) {
    P.line(m([[600, 40], [560, 110], [548, 180]]), [0, 6, 0], DK, { z: 3 }); P.line(m([[532, 250], [548, 310], [588, 364]]), [0, 6, 0], DK, { z: 3 });
    // cheeks in violet, eyes with the cross in them
    P.fill(m([[516, 262, 1], [560, 286], [578, 340], [604, 392], [566, 362], [530, 316]]), { z: 3, col: VI, col2: VD, grad: [524, 270, 580, 360], hard: 0.8, ink: INK, inkW: 4 });
    const e = m([[528, 214, 1], [566, 192], [618, 216, 1], [604, 242], [566, 246]]), c = m([[572, 218]])[0];
    P.fill([...e], { z: 4, col: "#2a0a3a", ink: INK, inkW: 6 }); P.fill(e, { z: 4, col: "#fbf4ff" });
    P.fill(oval(c[0] + look[0], c[1] + look[1], 21, 21), { z: 4, clip: e, col: [1.5 * glow, 0.5 * glow, 1.2 * glow], ink: INK, inkW: 4, wob: 0 });
    P.fill(oval(c[0] + look[0], c[1] + look[1], 11, 11), { z: 4, clip: e, col: "#3a0850" }); for (const [dx, dy] of [[20, 0], [0, 20]]) P.line([[c[0] + look[0] - dx, c[1] + look[1] - dy], [c[0] + look[0] + dx, c[1] + look[1] + dy]], [3.4, 3.4], "#ffffff", { z: 4, clip: e, wob: 0 });
    P.fill(m([[518, 196, 1], [566, 172], [632, 204, 1], [626, 222, 1], [568, 192], [526, 212, 1]]), { z: 5, col: IV, col2: DK, grad: [560, 176, 570, 208], hard: 0.8, ink: INK, inkW: 4 });
  }
  P.line([[630, 236], [622, 290], [640, 300], [658, 290], [650, 236]], [0, 4, 4, 4, 0], INK, { z: 4 }); P.line([[598, 340], [640, 332], [682, 340]], [0, 7, 0], INK, { z: 4 }); P.line([[616, 356], [640, 362], [664, 356]], [0, 4, 0], INK, { z: 4 });
  P.with((x, y) => [x, y], () => arrow(P, 640, 10, -1.571, 168, { z: 8 }));
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, y = 720 - ((t * 200 + 700 * hash(i)) % 760), x = 640 + s * (280 + 170 * hash(i + 4)); P.line([[x, y + 60], [x + 16 * Math.sin(t * 7 + i), y], [x, y - 70]], [0, 5 * hash(i + 2) + 2, 0], i % 3 ? [2, 1.5, 0.6] : [1.9, 0.7, 1.5], { z: -8, wob: 0 }); }
}

// ---- the boss: a mane of rose hair with dark spots, a lace shirt ------------------------------------------------------------------------------------------
const ROSE = ["#ff6fae", "#d23a86", "#8a1a5c", "#4a0c3a", "#ffc0dc"], TAN = ["#dca084", "#7e4450"];
export function boss(P, { t = 0, wide = 0, look = [0, 0], wind = 1 } = {}) {
  const w = { t, wind, ink: 3.6 };
  for (const m of sides) for (let i = 0; i < 7; i++) blade(P, [m([[540 + 14 * i, 96 + 6 * i]])[0], m([[330 + 34 * i + 40 * hash(i), 560 + 90 * hash(i + 9)]])[0], 86, (m === id ? 34 : -34) * (1 - i * 0.1)], { ...w, z: -20, i, pal: [ROSE[1], ROSE[2], ROSE[3], ROSE[3], ROSE[0]] });
  P.fill([[556, 340], [724, 340], [740, 460], [640, 560], [540, 460]], { col: TAN[1], col2: "#3c1c30", grad: [640, 460, 640, 370], hard: 0.8, ink: INK, inkW: 5 });
  const chest = [[536, 430], [640, 470], [744, 430], [880, 470], [1020, 550], [1060, 780], [220, 780], [260, 550], [400, 470]];
  P.fill(chest, { col: TAN[0], col2: TAN[1], grad: [380, 450, 860, 680], hard: 0.8, ink: INK, inkW: 6 });
  // the lace: a net of black, tight at the collar
  for (let i = -9; i <= 9; i++) { P.line([[640 + i * 52 - 120, 780], [640 + i * 40, 590], [640 + i * 26 + 40, 440]], [6, 5, 3], "#170a1e", { clip: chest }); P.line([[640 + i * 52 + 120, 780], [640 + i * 40, 590], [640 + i * 26 - 40, 440]], [6, 5, 3], "#170a1e", { clip: chest }); }
  P.fill([[520, 400, 1], [580, 440], [640, 452], [700, 440], [760, 400, 1], [756, 446], [640, 492], [524, 446]], { col: "#2a1634", col2: "#0e0616", grad: [560, 410, 700, 480], hard: 0.8, ink: INK, inkW: 5 });
  visage(P, { look, wide, skin: TAN, iris: "#3fd08a" });
  P.fill([[508, 150], [520, 70], [580, 26], [640, 14], [700, 26], [760, 70], [772, 150], [720, 120], [640, 108], [560, 120]], { z: 5, col: ROSE[0], col2: ROSE[1], grad: [560, 30, 720, 130], hard: 0.6, ink: INK, inkW: 5 });
  for (const m of sides) {
    for (let i = 0; i < 5; i++) blade(P, [m([[626 - 24 * i, 64 + 4 * i]])[0], m([[560 - 26 * i, 190 + 44 * i + 20 * hash(i)]])[0], 58, m === id ? 18 : -18], { ...w, z: 6, i: i + 9, pal: ROSE });
    for (let i = 0; i < 2; i++) blade(P, [m([[520 - 10 * i, 150]])[0], m([[470 - 40 * i, 470 + 60 * i]])[0], 66, m === id ? 26 : -26], { ...w, z: 6, i: i + 20, pal: ROSE });
    for (const [x, y, r, z] of [[580, 74, 9, 8], [542, 120, 8, 8], [506, 230, 10, 8], [486, 330, 11, 8], [430, 300, 13, -10], [396, 430, 14, -10], [452, 480, 10, 8]]) P.fill(oval(...m([[x, y]])[0].slice(0, 2), r, r * 1.3, 10), { z, col: ROSE[3] });
  }
}
// ---- his king: red, netted in white, a small face on its brow ----------------------------------------------------------------------------------------------
const RED = ["#e8283c", "#7a0a24"];
export function king(P, { glow = 1 } = {}) {
  const B = [[540, 390], [740, 390], [860, 430], [1010, 480], [1090, 580], [1120, 780], [160, 780], [190, 580], [270, 480], [420, 430]], H = [[640, -30], [560, -10], [506, 60], [492, 150], [500, 240], [526, 330], [576, 396], [640, 412], [704, 396], [754, 330], [780, 240], [788, 150], [774, 60], [720, -10]];
  const net = (q, step, o) => { for (let i = -14; i <= 14; i++) for (const s of [-1, 1]) P.line([[640 + i * step - s * 420, 800], [640 + i * step + s * 420, -60]], [3, 3], "#ffe8ea", { clip: q, a1: 0.85, ...o }); };
  P.fill(B, { col: RED[0], col2: RED[1], grad: [360, 440, 880, 700], hard: 0.8, ink: INK, inkW: 6, rim: "#ff9aa8", rimW: 12, rimDir: [-0.8, -0.5] }); net(B, 74);
  for (const m of sides) P.fill(m([[400, 440], [300, 440], [220, 500], [190, 600], [280, 590], [370, 530]]), { col: "#efe4ea", col2: "#8c7a96", grad: [240, 460, 360, 570], hard: 0.8, ink: INK, inkW: 5 });
  P.fill(H, { z: 1, col: RED[0], col2: RED[1], grad: [560, 60, 740, 330], hard: 0.8, ink: INK, inkW: 6, rim: "#ff9aa8", rimW: 8, rimDir: [-0.7, -0.7] });
  P.fill([[640, -30], [560, -10], [506, 60], [494, 140], [560, 150], [640, 156], [720, 150], [786, 140], [774, 60], [720, -10]], { z: 2, col: "#efe4ea", col2: "#8c7a96", grad: [560, 0, 740, 140], hard: 0.8, ink: INK, inkW: 5 });
  // the small face
  P.fill(oval(640, 78, 50, 58), { z: 3, col: RED[0], col2: RED[1], grad: [610, 40, 676, 120], hard: 0.8, ink: INK, inkW: 5 });
  for (const m of sides) {
    P.fill(oval(...m([[618, 72]])[0].slice(0, 2), 10, 8, 10), { z: 3, col: [0.7 * glow, 1.9 * glow, 1.1 * glow], ink: INK, inkW: 3 });
    P.fill(m([[526, 214, 1], [572, 206], [622, 238, 1], [596, 252], [554, 246]]), { z: 3, col: "#12060e", ink: INK, inkW: 5 }); P.fill(m([[548, 226, 1], [578, 220], [608, 238, 1], [578, 242]]), { z: 3, col: [0.8 * glow, 2.2 * glow, 1.2 * glow], wob: 0 });
    P.fill(m([[508, 192, 1], [572, 184], [634, 224, 1], [626, 242, 1], [572, 206], [518, 216, 1]]), { z: 4, col: "#efe4ea", col2: "#8c7a96", grad: [560, 186, 570, 220], hard: 0.8, ink: INK, inkW: 4 });
    P.line(m([[536, 282], [560, 312], [574, 360]]), [0, 6, 0], INK, { z: 3 });
  }
  P.line([[618, 104], [640, 98], [662, 104]], [0, 5, 0], INK, { z: 3 });
  P.fill([[566, 306, 1], [604, 298], [640, 304], [676, 298], [714, 306, 1], [696, 348], [640, 360], [584, 348]], { z: 3, col: "#fff6ea", ink: INK, inkW: 6 }); P.line([[568, 324], [640, 332], [712, 324]], [4, 4, 4], INK, { z: 3 }); for (let i = -4; i <= 4; i++) P.line([[640 + i * 15, 300], [640 + i * 14, 356]], [2.6, 2.6], INK, { z: 3 });
}
// flowers that open round a point: list of [x, y, r, when]; o: petals' colour
export function flower(P, x, y, r, open, col = "#ff8ac8", spin = 0) {
  if (open <= 0) return;
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + spin, R = r * open; P.fill([[x, y, 1], [x + R * Math.cos(a - 0.42) * 0.8, y + R * Math.sin(a - 0.42) * 0.56], [x + R * Math.cos(a), y + R * Math.sin(a) * 0.7], [x + R * Math.cos(a + 0.42) * 0.8, y + R * Math.sin(a + 0.42) * 0.56]], { col, ink: "#6a1048", inkW: Math.max(1, r * 0.07), wob: 0 }); }
  P.fill(oval(x, y, r * 0.24 * open, r * 0.18 * open, 10), { col: "#ffe25a", ink: "#8a4a10", inkW: 1.4, wob: 0 });
}
