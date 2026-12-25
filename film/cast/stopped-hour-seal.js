// The vampire who stops time, worn by the seal (bust from parody-heads.js), the golden figure at his back, the man he has stopped, the sounds of
// menace drawn in the air, and the clock.
import { mix } from "../painter.js";
import { finger, oval } from "./hero-kit.js";
import { blade, INK } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { plate, STAND } from "./rush-kit.js";
import { flip, hash, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const JACKET = ["#ffd548", "#c47a14"], RIM = "#ffe08a";
export const body = HEROES.dio.body;
export const head = (P, o = {}) => P.with(turn(o), () => HEROES.dio.head(P, { rim: RIM, ...o }));

const AU = STAND.gold.au, HIDE = STAND.gold.hide;
// ---- the figure at his back: a gold helm, a mask, tanks on the shoulders. Drawn round the same head as the bust ----------------------------------------
export function world(P, { t = 0, glow = 1 } = {}) {
  for (const m of sides) {
    // tanks and their hoses
    plate(P, m([[380, 330], [410, 300], [450, 316], [462, 420], [440, 500], [390, 490]]), { z: -4 });
    P.line(m([[420, 306], [430, 220], [500, 210], [530, 290]]), [16, 18, 16, 14], "#4a2410"); P.line(m([[420, 306], [430, 220], [500, 210], [530, 290]]), [8, 9, 8, 6], AU[1]);
  }
  P.fill([[540, 380], [740, 380], [820, 430], [980, 470], [1060, 560], [1090, 780], [190, 780], [220, 560], [300, 470], [460, 430]], { col: HIDE[0], col2: HIDE[1], grad: [360, 440, 860, 700], hard: 0.8, tex: 0.2, ink: INK, inkW: 6, rim: "#fff0b0", rimW: 12, rimDir: [-0.8, -0.5] });
  for (const m of sides) {
    plate(P, m([[330, 460], [250, 480], [196, 560], [210, 630], [300, 612], [372, 540], [392, 480]]));
    P.fill(oval(m([[290, 548]])[0][0], 548, 34, 32), { col: AU[2], ink: INK, inkW: 5 }); plate(P, oval(m([[290, 548]])[0][0], 548, 22, 20));
    for (const l of [[[640, 560], [560, 600], [470, 590], [420, 530]], [[640, 700], [570, 690], [540, 640]], [[600, 470], [560, 440], [520, 436]]]) P.line(m(l), [3, 7, 5, 0], INK, { a1: 0.8 });
    plate(P, m([[600, 432, 1], [528, 460], [470, 560], [470, 780], [506, 780], [512, 590], [560, 500], [620, 470, 1]]));
  }
  // helm: a cone swept back, a ridge up the middle, cheek guards to the jaw
  plate(P, [[640, -60, 1], [600, -10], [552, 60], [512, 130], [498, 210], [506, 290], [534, 356], [576, 396], [640, 410], [704, 396], [746, 356], [774, 290], [782, 210], [768, 130], [728, 60], [680, -10]], { z: 2 });
  P.fill([[640, 170, 1], [584, 158], [536, 176, 1], [532, 250], [556, 320], [600, 366], [640, 376], [680, 366], [724, 320], [748, 250], [744, 176, 1], [696, 158]], { z: 3, col: HIDE[0], col2: HIDE[1], grad: [560, 190, 700, 340], hard: 0.85, ink: INK, inkW: 5 });
  P.line([[640, -60], [640, 60], [640, 166]], [3, 12, 6], AU[2], { z: 3 }); for (const m of sides) P.line(m([[620, 0], [574, 80], [552, 156]]), [0, 6, 3], AU[2], { z: 3 });
  for (const m of sides) {
    P.fill(m([[534, 184, 1], [580, 186], [626, 208, 1], [618, 236], [580, 238], [544, 222]]), { z: 4, col: "#1a0a14", ink: INK, inkW: 4 });
    P.fill(m([[552, 204, 1], [582, 200], [612, 212, 1], [584, 222]]), { z: 5, col: [2.2 * glow, 1.7 * glow, 0.8 * glow], wob: 0 });
    P.fill(m([[526, 172, 1], [580, 160], [634, 196, 1], [628, 212, 1], [580, 184], [530, 192, 1]]), { z: 6, col: AU[0], col2: AU[2], grad: [560, 164, 570, 196], hard: 0.8, ink: INK, inkW: 4 });
    P.fill(m([[530, 268, 1], [566, 286], [572, 330], [604, 368], [560, 350], [534, 312]]), { z: 5, col: AU[0], col2: AU[1], grad: [534, 280, 580, 350], hard: 0.8, ink: INK, inkW: 4 });
  }
  P.line([[628, 250], [620, 284], [640, 290], [660, 284], [652, 250]], [0, 4, 4, 4, 0], INK, { z: 5 }); P.line([[594, 326], [640, 320], [686, 326]], [2, 8, 2], INK, { z: 5 }); P.line([[616, 344], [640, 348], [664, 344]], [0, 4, 0], INK, { z: 5 });
  // a heart on the brow
  P.fill([[640, 168, 1], [604, 128], [604, 102], [624, 92], [640, 108, 1], [656, 92], [676, 102], [676, 128]], { z: 7, col: "#7df09a", col2: "#1f8a4a", grad: [620, 96, 662, 156], hard: 0.8, ink: INK, inkW: 4 });
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, y = 700 - ((t * 260 + 640 * hash(i)) % 700), x = 640 + s * (300 + 130 * hash(i + 4)); P.line([[x, y + 60], [x + 14 * Math.sin(t * 9 + i), y], [x, y - 70]], [0, 5 * hash(i + 2) + 2, 0], [2, 1.3, 0.4], { z: -8, wob: 0 }); }
}
// ---- the man who is stopped: a cap that runs into his hair, a long dark coat, a chain ---------------------------------------------------------------------
const SKIN = ["#e2a47a", "#8e5442"];
// a man's face with no hair on it
export function visage(P, { look = [0, 0], wide = 0, skin = SKIN, iris = "#2fa090" } = {}) {
  for (const m of sides) P.fill(m([[520, 200], [500, 210], [502, 256], [528, 286]]), { col: skin[0], col2: skin[1], grad: [500, 210, 526, 260], hard: 0.7, ink: INK, inkW: 5 });
  const F = [[640, 120], [540, 130], [522, 210], [530, 290], [566, 350], [614, 386], [640, 392], [666, 386], [714, 350], [750, 290], [758, 210], [740, 130]];
  P.fill(F, { z: 1, col: skin[0], col2: skin[1], grad: [560, 220, 730, 320], hard: 0.85, jag: 8, ink: INK, inkW: 6 });
  P.fill([[520, 120], [760, 120], [762, 206], [700, 226], [640, 216], [580, 226], [518, 206]], { z: 2, clip: F, col: "#43222e", a1: 0.85 });
  P.fill([[700, 210], [690, 270], [712, 310], [680, 392], [780, 392], [780, 200]], { z: 2, clip: F, col: "#43222e", a1: 0.6 });
  for (const m of sides) {
    P.fill(m([[548, 176, 1], [592, 184], [628, 204, 1], [590, 198], [552, 192]]), { z: 4, col: "#120c18" });
    const e = m([[552, 212, 1], [584, 200 - 6 * wide], [620, 216, 1], [590, 228 + 4 * wide], [566, 226]]);
    P.fill(e, { z: 4, col: "#f4f4f0", ink: INK, inkW: 4.5 }); const x = m([[590, 214]])[0][0] + look[0];
    P.fill(oval(x, 214 + look[1], 10 - 3 * wide, 11 - 3 * wide), { z: 4, clip: e, col: iris, ink: INK, inkW: 3 }); P.fill(oval(x, 214 + look[1], 3.6), { z: 4, clip: e, col: INK });
    P.line(m([[556, 244], [580, 250], [606, 244]]), [0, 3, 0], INK, { z: 4, a1: 0.8 }); P.line(m([[560, 290], [576, 320], [600, 340]]), [0, 4, 0], INK, { z: 4, a1: 0.8 });
  }
  P.line([[634, 226], [622, 268], [640, 280], [656, 272]], [0, 5, 5, 0], INK, { z: 4 }); P.line([[600, 318], [630, 312 + 4 * wide], [650, 314 + 4 * wide], [680, 320]], [0, 7 + 5 * wide, 7 + 5 * wide, 0], INK, { z: 4 }); P.line([[622, 336], [640, 340], [658, 336]], [0, 3.4, 0], INK, { z: 4 });
}
const COAT = ["#2f3a78", "#0e1230"];
export function man(P, { look = [0, 0], wide = 0 } = {}) {
  const c = (q, o = {}) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); P.fill(q, { col: COAT[0], col2: COAT[1], grad: [Math.min(...xs), Math.min(...ys), mix(Math.min(...xs), Math.max(...xs), 0.7), Math.max(...ys)], hard: 0.85, jag: 8, tex: 0.12, ink: INK, inkW: 6, ...o }); };
  P.fill([[560, 340], [720, 340], [730, 470], [640, 540], [550, 470]], { col: SKIN[1], col2: "#4a2830", grad: [640, 440, 640, 370], hard: 0.8, ink: INK, inkW: 5 });
  c([[540, 420], [640, 520], [740, 420], [880, 470], [1010, 560], [1040, 780], [240, 780], [270, 560], [400, 470]]);
  P.fill([[570, 470], [640, 530], [710, 470], [730, 780], [550, 780]], { col: "#6d4a8a", col2: "#2c1a48", grad: [570, 500, 700, 640], hard: 0.8, ink: INK, inkW: 5 });
  for (const m of sides) c(m([[528, 340, 1], [486, 370], [440, 470], [470, 620], [540, 780, 1], [600, 780, 1], [566, 560], [548, 440]]));
  // the chain across his collar
  P.line([[742, 520], [700, 566], [630, 560]], [15, 15, 15], INK); for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(742, 630, u), y = 520 + 46 * Math.sin(u * 2.2); P.fill(oval(x, y, 11, 8), { col: "#ffe27a", col2: "#b0701a", grad: [x - 6, y - 6, x + 6, y + 6], hard: 0.7, ink: INK, inkW: 3 }); }
  visage(P, { look, wide });
  for (const m of sides) for (let i = 0; i < 4; i++) blade(P, [m([[520 + 8 * i, 150 + 14 * i]])[0], m([[486 - 6 * i, 214 + 26 * i]])[0], 44, m === id ? 8 : -8], { z: 0, i, pal: ["#3a3f5e", "#1a1c30", "#0e0f1e", "#07070e", "#6f7fb8"], ink: 3 });
  // the cap: peak, band with its plate, torn at the back
  c([[508, 156], [516, 80], [570, 24], [650, 10], [730, 30], [772, 90], [778, 156], [640, 128]], { z: 6 });
  P.fill([[520, 146, 1], [640, 116], [760, 146, 1], [792, 178], [716, 180], [640, 170], [564, 180], [488, 178]], { z: 7, col: "#1d2450", col2: "#080a1c", grad: [540, 140, 680, 186], hard: 0.8, ink: INK, inkW: 6 });
  P.fill([[612, 66], [640, 54], [668, 66], [668, 98], [640, 112], [612, 98]], { z: 7, col: "#ffe27a", col2: "#b0701a", grad: [616, 60, 664, 104], hard: 0.8, ink: INK, inkW: 4 });
}

// ---- a clock face: hour 0..12, line only --------------------------------------------------------------------------------------------------------------------------
const NUM = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
export function clock(P, x, y, R, hour, { col = "#ffe08a", flat: q = 1, a1 = 1 } = {}) {
  const at = (a, r) => [x + r * R * Math.sin(a), y - r * R * Math.cos(a) * q], o = { a1, wob: 0 };
  for (const [r, w] of [[1, 0.035], [0.93, 0.01], [0.62, 0.01]]) P.line(Array.from({ length: 49 }, (_, i) => at((i / 48) * 6.2832, r)), [w * R, w * R], col, o);
  for (let i = 0; i < 60; i++) P.line([at(i * 0.10472, 0.93), at(i * 0.10472, i % 5 ? 0.89 : 0.85)], [R * (i % 5 ? 0.008 : 0.022), R * (i % 5 ? 0.008 : 0.022)], col, o);
  NUM.forEach((s, i) => { const a = i * 0.5236, W = { I: 0.045, V: 0.1, X: 0.1 }, tot = [...s].reduce((v, ch) => v + W[ch], 0); let u = -tot / 2; for (const ch of s) { const w = W[ch], p = (dx, r) => { const c = at(a, r); return [c[0] + dx * R * Math.cos(a), c[1] + dx * R * Math.sin(a) * q]; }; for (const [m0, m1] of { I: [[0.5, 0.5]], V: [[0, 0.5], [1, 0.5]], X: [[0, 1], [1, 0]] }[ch]) P.line([p(u + w * m0, 0.82), p(u + w * m1, 0.67)], [R * 0.016, R * 0.016], col, o); u += w; } });
  for (const [a, r, w] of [[(hour / 12) * 6.2832, 0.44, 0.06], [(hour % 1) * 6.2832, 0.78, 0.035]]) P.line([at(a + 3.1416, 0.1), at(a, r * 0.6), at(a, r)], [w * R, w * R, 0], col, o);
}
// his paw with n knives between the fingers, drawn round (640, 440), points up
export function fan(P, n, knife, out = 0) {
  for (let i = 0; i < 4; i++) if (i < n) { const a = -1.571 + (i - 1.5) * 0.3; knife(P, 640 + (430 + 600 * out) * Math.cos(a), 560 + (430 + 600 * out) * Math.sin(a), a, 400); }
  P.fill([[566, 600], [716, 600], [800, 900], [480, 900]], { col: JACKET[0], col2: JACKET[1], grad: [500, 640, 760, 760], hard: 0.8, ink: INK, inkW: 7 });
  P.fill([[540, 470], [580, 430], [700, 430], [744, 470], [738, 570], [704, 630], [576, 630], [542, 570]], { col: "#d8d0ca", col2: "#7f7a84", grad: [550, 460, 720, 570], hard: 0.8, ink: INK, inkW: 6 });
  for (let i = 0; i < 5; i++) finger(P, [[552 + 44 * i, 520], [546 + 47 * i, 460], [552 + 44 * i, 404], [560 + 41 * i, 440]], [21, 22, 20, 15]);
  finger(P, [[540, 590], [600, 560], [676, 556]], [28, 28, 22]);
}
