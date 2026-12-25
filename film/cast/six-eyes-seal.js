// The strongest sorcerer worn by the seal, and the curse he meets. blind(): the band on and the hair up (from parody-heads.js). bare(): the band
// off, the hair down round the face, ice-blue eyes. sign(): the crossed fingers. curse(): the one-eyed volcano, from in front; curseBack(): from behind.
import { mix } from "../painter.js";
import { blade, eyes, INK, muzzle, sober } from "./instinct-seal.js";
import { HEROES } from "./parody-heads.js";
import { flip, hash, sealHead, turn } from "./seal-head.js";

const id = (p) => p, sides = [id, flip];
export const oval = (x, y, rx, ry = rx, n = 20) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.2832), y + ry * Math.sin((i / n) * 6.2832)]);
const SNOW = ["#ffffff", "#dbe5f6", "#97a5cf", "#565f92", "#ffffff"], BACK = ["#d3dcf0", "#8d99c4", "#565f92", "#3a4172", "#ffffff"];
const FACE = [[640, 96], [565, 114], [520, 176], [505, 250], [512, 322], [560, 372], [640, 392], [720, 372], [768, 322], [775, 250], [760, 176], [715, 114]];
const ICE = { col: [0.5, 1.15, 1.6], dark: "#1f7fd0", ink: "#0a2350", glow: [0, 0, 0] };

export const body = HEROES.gojo.body;
export const blind = (P, o = {}) => P.with(turn(o), () => HEROES.gojo.head(P, { rim: "#8fc4ff", ...o }));

// light from one side, laid over the face: [colour, side -1 or 1, strength]
export function wash(P, col, s, k) {
  const m = s < 0 ? id : flip;
  P.fill(m([[480, 90], [600, 90], [566, 170], [590, 250], [560, 330], [596, 400], [480, 400]]), { z: 24, clip: FACE, clipZ: 0, col, add: 1, a1: k, soft: 26, wob: 0 });
}
export function bare(P, o = {}) {
  const w = { t: o.t ?? 0, wind: o.wind ?? 1 }, lift = o.lift ?? 0, rim = o.rim ?? "#bfe0ff";
  // lift 0: the hair hangs in soft clumps; 1: his own power throws it up
  const H = (list, pal, z, seed, more = {}) => list.forEach(([a, b, wd, bow], i) => blade(P, [a, [b[0] + (b[0] - 640) * 0.35 * lift, b[1] - 170 * lift * (0.6 + 0.5 * hash(i + seed))], wd, bow * (1 - lift)], { ...w, z, i: i + seed, pal, ink: 3.6, ...more }));
  P.with(turn(o), () => {
    H(Array.from({ length: 15 }, (_, i) => { const a = mix(-2.05, 2.05, i / 14), r = [640 + 116 * Math.sin(a), 206 - 104 * Math.cos(a)], l = 96 + 62 * hash(i + 5), d = a * 1.12; return [r, [r[0] + l * Math.sin(d), r[1] - l * Math.cos(d) + 46 * Math.abs(Math.sin(a))], 70, -18 * Math.sign(a || 1)]; }), BACK, -26, 0);
    H(Array.from({ length: 13 }, (_, i) => { const a = mix(-1.75, 1.75, i / 12) + 0.05, r = [640 + 112 * Math.sin(a), 204 - 104 * Math.cos(a)], l = 84 + 50 * hash(i + 25), d = a * 0.98; return [r, [r[0] + l * Math.sin(d), r[1] - l * Math.cos(d) + 30 * Math.abs(Math.sin(a))], 66, 16 * Math.sign(a || 1)]; }), SNOW, -14, 30, { rim });
    P.with((x, y) => (o.grin ? muzzle(x, y) : sober(...muzzle(x, y))), () => sealHead(P, { grin: 0, ...o, four: false, open: 0, low: 0, pal: { fur: "#a8a19c", dark: "#6f6a70", light: "#d2cac4", pale: "#f2ece6" } }));
    P.fill([[728, 100], [738, 180], [730, 220], [752, 256], [742, 300], [748, 330], [706, 372], [680, 400], [800, 400], [800, 100]], { z: 2, clip: FACE, col: "#1a1c44", a1: 0.55 });
    P.fill([[505, 184], [510, 116], [552, 68], [640, 46], [728, 68], [770, 116], [775, 184], [742, 142], [690, 126], [640, 122], [590, 126], [538, 142]], { z: 11, col: SNOW[1], col2: SNOW[0], grad: [600, 60, 700, 160], hard: 0.5, jag: 18, tex: 0.2, ink: INK, inkW: 2.4 });
    for (const m of sides) P.fill(m([[520, 160, 1], [540, 153], [562, 154], [594, 170], [627, 196, 1], [594, 187], [560, 173], [538, 169]]), { z: 17, col: "#ffffff", col2: "#97a5cf", grad: [570, 154, 574, 186], hard: 0.9, ink: INK, inkW: 2.6 });
    eyes(P, { open: 1.05, ...o, iris: ICE });
    // light inside the iris
    if ((o.open ?? 1) > 0.5) for (const s of [0, 1]) for (let i = 0; i < 9; i++) { const c = [(s ? 704 : 576) + (o.look?.[0] ?? 0), 203 + (o.look?.[1] ?? 0)], a = i * 0.698 + 0.2; P.line([[c[0] + 5 * Math.cos(a), c[1] + 5 * Math.sin(a)], [c[0] + 9.6 * Math.cos(a), c[1] + 10 * Math.sin(a)]], [1.4, 0.5], [1.5, 2.1, 2.4], { z: 14.5, wob: 0 }); }
    H([[[532, 112], [474, 300], 52, 18], [[748, 112], [806, 300], 52, -18], [[556, 92], [512, 236], 56, 16], [[724, 92], [770, 236], 56, -16], [[588, 76], [548, 192], 54, 16], [[694, 76], [738, 184], 54, -14], [[618, 68], [604, 206], 48, 12], [[664, 68], [676, 176], 50, -12]], SNOW, 22, 60, { leaf: true, rim });
    if (lift > 0.15) H(Array.from({ length: 9 }, (_, i) => { const a = mix(-0.95, 0.95, i / 8), r = [640 + 118 * Math.sin(a), 204 - 66 * Math.cos(a)]; return [r, [r[0] + 70 * Math.sin(a * 0.8), r[1] - (30 + 26 * hash(i + 90))], 48, 8 * Math.sign(a || 1)]; }), SNOW, 21, 90, { rim });
    if (o.wash) for (const [c, s, k] of o.wash) wash(P, c, s, k);
  });
}
// the band across the open eyes: up 0 covers them, 1 is pushed over the brow
export function band(P, o = {}) {
  const u = -92 * (o.up ?? 0), tilt = 26 * (o.up ?? 0);
  P.with(turn(o), () => P.with((x, y) => [x, y + u + tilt * ((x - 640) / 130)], () => {
    const q = [[499, 200, 1], [508, 158], [560, 144], [640, 140], [720, 144], [772, 158], [781, 200, 1], [776, 232], [724, 240], [676, 236], [640, 226], [604, 236], [556, 240], [504, 232]];
    P.fill(q, { z: 26, col: "#23253f", col2: "#0a0a16", grad: [600, 150, 680, 236], hard: 0.75, jag: 8, ink: INK, inkW: 4, rim: "#6f8fe0", rimW: 5, rimDir: [-0.4, -0.9] });
    for (const m of sides) for (const [y, k] of [[166, -8], [186, 4], [206, 12], [222, 14]]) P.line(m([[506, y + 8], [556, y + k * 0.2], [608, y + k]]), [0, 3, 0], y < 190 ? "#5a6494" : "#04040a", { z: 26, clip: q });
  }));
}

// ---- hands: grey fur, a black sleeve ---------------------------------------------------------------------------------------------------------
const PAW = { col: "#d8d0ca", col2: "#7f7a84", hard: 0.8, jag: 8, ink: INK, inkW: 6, tex: 0.15 };
const finger = (P, pts, wd, o = {}) => { // a finger as a ribbon with a round tip
  const n = pts.length, L = [], R = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = Array.isArray(wd) ? wd[i] : wd; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); });
  const [e, d] = [pts[n - 1], pts[n - 2]], l = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, w = Array.isArray(wd) ? wd[n - 1] : wd;
  P.fill([...L, [e[0] + ((e[0] - d[0]) / l) * w * 1.05, e[1] + ((e[1] - d[1]) / l) * w * 1.05], ...R.reverse()], { ...PAW, grad: [pts[0][0] - 60, pts[0][1] - 40, pts[0][0] + 70, pts[0][1] + 20], ...o });
};
// the sign: first finger up, second crossed over its back, the thumb holding the other two down. Drawn round (640, 380)
export function sign(P, o = {}) {
  P.fill([[540, 640], [740, 640], [800, 900], [480, 900]], { col: "#2b2f4e", col2: "#0d0e20", grad: [500, 700, 760, 760], hard: 0.8, ink: INK, inkW: 7, rim: o.rim, rimW: 14, rimDir: [-1, -0.2] });
  P.line([[548, 676], [640, 692], [734, 676]], [6, 8, 6], "#5f6da8");
  P.fill([[528, 470], [560, 430], [700, 420], [762, 470], [770, 560], [738, 650], [640, 672], [546, 650], [516, 570]], { ...PAW, grad: [540, 480, 740, 560], rim: o.rim, rimW: 14, rimDir: [-1, -0.2] });
  finger(P, [[606, 480], [622, 350], [664, 230], [694, 130]], [38, 35, 31, 25]);                              // second, behind, leaning across
  finger(P, [[668, 480], [662, 350], [632, 230], [598, 118]], [40, 36, 32, 26], { rim: o.rim, rimW: 12, rimDir: [-1, -0.2] }); // first, in front
  for (const [x, y, a] of [[662, 352, 0.1], [644, 262, 0.2]]) P.line([[x - 26, y + 4], [x, y + 9 * a], [x + 26, y - 2]], [0, 4, 0], INK);
  finger(P, [[748, 470], [752, 520], [724, 574]], [34, 36, 32]); finger(P, [[716, 480], [712, 540], [676, 590]], [34, 36, 32]);       // the two that are folded
  finger(P, [[520, 560], [570, 556], [640, 566], [690, 572]], [40, 36, 31, 26]);                                                            // the thumb over them
  for (let i = 0; i < 22; i++) { const x = 540 + 200 * hash(i), y = 596 + 60 * hash(i + 9); P.line([[x, y], [x + 4, y + 12]], [2.4, 0], "#6f6a74", { a1: 0.7 }); }
}
// a palm held out with something hovering over it; drawn round the wrist at (640, 640), side -1 mirrors
export function palm(P, o = {}) {
  P.with(o.side < 0 ? (x, y) => [1280 - x, y] : (x, y) => [x, y], () => {
    P.fill([[560, 640], [716, 612], [900, 900], [600, 940]], { col: "#2b2f4e", col2: "#0d0e20", grad: [560, 700, 800, 760], hard: 0.8, ink: INK, inkW: 7, rim: o.rim, rimW: 14, rimDir: [-0.4, -0.9] });
    for (const [q, w] of [[[[700, 560], [740, 490], [752, 420]], [28, 26, 20]], [[[672, 540], [694, 450], [694, 366]], [30, 27, 21]], [[[634, 536], [636, 440], [624, 356]], [30, 27, 21]], [[[598, 548], [576, 462], [552, 392]], [28, 25, 20]]]) finger(P, q, w, { rim: o.rim, rimW: 9, rimDir: [0, -1] });
    P.fill([[566, 548], [610, 520], [690, 520], [732, 552], [724, 620], [640, 660], [570, 632]], { ...PAW, grad: [570, 540, 720, 600], rim: o.rim, rimW: 14, rimDir: [0, -1] });
    finger(P, [[584, 610], [536, 566], [506, 512]], [32, 28, 22], { rim: o.rim, rimW: 9, rimDir: [0, -1] });
    P.line([[590, 566], [640, 586], [700, 568]], [0, 5, 0], INK, { a1: 0.7 });
  });
}

// ---- the curse: a volcano for a skull, one eye ---------------------------------------------------------------------------------------------------
const ROCK = ["#c9a27a", "#6a4636", "#2c1a1c"];
const LAVA = [2.6, 1.0, 0.18];
const CONE = [[640, 128], [566, 134], [548, 170], [508, 246], [462, 300], [448, 372], [462, 440], [512, 500], [580, 530], [640, 536]];
const HEAD = [...CONE, ...flip(CONE.slice(1, -1)).reverse()];
export function curse(P, { t = 0, eye = 1, pupil = 1, look = [0, 0], mouth = 0.5, fire = 1 } = {}) {
  // the crater burns
  for (let i = 0; i < 14; i++) { const x = 570 + 140 * hash(i), h = (90 + 150 * hash(i + 3)) * fire * (0.7 + 0.3 * Math.sin(t * 14 + i * 2)); blade(P, [[x, 160], [x + 40 * (hash(i + 7) - 0.5) + 14 * Math.sin(t * 9 + i), 150 - h], 56, 12 * (i % 2 ? 1 : -1)], { z: -4, i, t, wind: 1.5, pal: [[2.6, 1.9, 0.7], [2.2, 0.9, 0.16], [1.3, 0.3, 0.06], [0.5, 0.06, 0.04], [2.8, 2.4, 1.4]], ink: 0 }); }
  // his collar and the cape with its spots
  P.fill([[380, 560], [520, 500], [640, 520], [760, 500], [900, 560], [1010, 760], [270, 760]], { col: "#e6dfc6", col2: "#8d8574", grad: [420, 540, 820, 700], hard: 0.8, ink: INK, inkW: 6 });
  for (const [x, y, r] of [[420, 630, 34], [500, 690, 26], [560, 600, 20], [720, 610, 26], [800, 680, 36], [880, 610, 22], [640, 690, 24]]) P.fill(oval(x, y, r, r * 0.8), { col: "#221a20", wob: 6 });
  P.fill(HEAD, { col: ROCK[0], col2: ROCK[1], grad: [500, 240, 760, 440], hard: 0.75, jag: 16, tex: 0.35, ink: INK, inkW: 6, rim: LAVA, rimW: 14, rimDir: [0.8, -0.5] });
  P.fill([[566, 134], [600, 122], [680, 122], [714, 134], [700, 160], [672, 152], [640, 168], [606, 150], [580, 160]], { col: LAVA, ink: "#5a1408", inkW: 5 });
  for (const m of sides) { P.line(m([[604, 154], [590, 200], [600, 236], [576, 270]]), [9, 6, 5, 0], LAVA); P.line(m([[480, 330], [506, 346], [500, 380]]), [0, 5, 0], INK); P.line(m([[536, 238], [520, 270], [488, 290]]), [0, 4, 0], INK, { a1: 0.7 }); P.fill(m([[452, 356], [424, 346], [410, 372], [420, 402], [454, 404]]), { col: "#c8b48a", col2: "#6f5a42", grad: [430, 350, 440, 400], hard: 0.8, ink: INK, inkW: 5, z: -1 }); }
  // one eye, wide
  const shape = [[536, 336], [570, 336 - 52 * eye], [640, 336 - 66 * eye], [710, 336 - 52 * eye], [744, 336], [710, 336 + 38 * eye], [640, 336 + 52 * eye], [570, 336 + 38 * eye]];
  P.fill(shape.map(([x, y]) => [640 + (x - 640) * 1.14, 338 + (y - 338) * 1.22]), { col: ROCK[2], a1: 0.8 });
  P.fill(shape, { col: "#fff8ea", col2: "#c5a78c", grad: [640, 340, 640, 286], hard: 0.7, ink: INK, inkW: 7 });
  const c = [640 + look[0], 334 + look[1]];
  P.fill(oval(...c, 40, 42), { clip: shape, col: [1.5, 0.5, 0.1], col2: "#8a1a0c", grad: [c[0], c[1] + 20, c[0], c[1] - 24], hard: 0.6, ink: INK, inkW: 5 });
  P.fill(oval(...c, 16 * pupil, 18 * pupil), { clip: shape, col: "#0a0408" }); P.fill(oval(c[0] - 14, c[1] - 14, 8, 7), { clip: shape, col: [1.4, 1.4, 1.3] });
  for (const m of sides) P.line(m([[560, 398], [590, 414], [618, 408]]), [0, 4, 0], INK);
  // black teeth
  const y0 = 440, y1 = 452 + 44 * mouth, jaw = [[548, y0 - 8], [592, y0 + 6], [640, y0 + 10], [688, y0 + 6], [732, y0 - 8], [712, y1], [640, y1 + 14], [568, y1]];
  P.fill(jaw, { col: "#8a1a14", ink: INK, inkW: 7 });
  for (let i = 0; i < 9; i++) { const x = 556 + 21 * i; P.fill([[x - 9, y0 - 6], [x + 10, y0 - 4], [x + 5, y0 + 28], [x - 4, y0 + 28]], { clip: jaw, col: "#1d1820", ink: "#7f6a60", inkW: 2 }); P.fill([[x - 9, y1 + 18], [x + 10, y1 + 18], [x + 4, y1 - 10], [x - 3, y1 - 10]], { clip: jaw, col: "#1d1820", ink: "#7f6a60", inkW: 2 }); }
}
// from behind, on bowed legs. Feet at (640, 700), crown near 300
export function curseBack(P, rim = [1.5, 1.7, 2.1]) {
  const r = { ink: "#05060e", inkW: 5, rim, rimW: 9, rimDir: [-0.9, -0.3] };
  for (const m of sides) P.fill(m([[628, 540], [566, 540], [548, 600], [556, 650], [540, 696], [586, 700], [598, 640], [622, 596]]), { col: "#0a0c1c", ...r });
  P.fill([[592, 372], [566, 420], [540, 520], [520, 566], [640, 588], [760, 566], [740, 520], [714, 420], [688, 372]], { col: "#c6cad8", col2: "#5d6380", grad: [560, 420, 730, 540], hard: 0.8, ...r });
  for (const [x, y, s] of [[590, 440, 15], [640, 420, 11], [684, 452, 17], [612, 500, 19], [660, 520, 14], [708, 512, 12], [566, 540, 11], [640, 566, 12]]) P.fill(oval(x, y, s, s * 0.85, 12), { col: "#10132a", wob: 4 });
  for (const m of sides) P.line(m([[606, 400], [596, 480], [604, 574]]), [0, 4, 3], "#10132a");
  P.fill([[576, 384], [600, 362], [640, 356], [680, 362], [704, 384], [690, 402], [640, 408], [590, 402]], { col: "#e6e9f2", col2: "#8088a8", grad: [600, 370, 690, 400], hard: 0.8, ...r });
P.fill([[610, 262, 1], [626, 268], [654, 260], [672, 264, 1], [692, 306], [716, 350], [712, 380], [640, 392], [568, 380], [564, 350], [590, 306]], { col: "#4a4668", col2: "#12111f", grad: [590, 300, 690, 350], hard: 0.8, ...r });
  P.fill([[612, 262], [640, 254], [670, 262], [640, 272]], { col: LAVA });
  for (let i = 0; i < 5; i++) P.fill(oval(640 + 16 * Math.sin(i * 2.1), 244 - 26 * i, 15 + 5 * i, 13 + 3 * i), { col: "#aab4e6", soft: 14, a1: 0.5 - 0.09 * i });
}
// his fist, thrown to the right: knuckles near (640, 360), the arm behind it on fire
export function fist(P, t) {
  for (let i = 0; i < 26; i++) { const x = 40 + 560 * hash(i), s = i % 2 ? 1 : -1; blade(P, [[x + 90, 360 + s * 60], [x - 110 - 120 * hash(i + 4), 360 + s * (90 + 130 * hash(i + 2) + 20 * Math.sin(t * 16 + i))], 74, 20 * s], { z: -2, i, t, wind: 2, pal: [[2.6, 1.9, 0.7], [2.2, 0.9, 0.16], [1.3, 0.3, 0.06], [0.5, 0.06, 0.04], [2.8, 2.4, 1.4]], ink: 0 }); }
  P.fill([[-60, 270], [300, 286], [470, 280], [480, 440], [300, 440], [-60, 470]], { col: ROCK[0], col2: ROCK[1], grad: [200, 290, 230, 420], hard: 0.8, tex: 0.3, ink: INK, inkW: 7 });
  P.fill([[450, 262], [540, 240], [624, 256], [648, 330], [640, 420], [596, 470], [500, 474], [448, 446]], { col: ROCK[0], col2: ROCK[1], grad: [500, 270, 570, 440], hard: 0.8, tex: 0.3, ink: INK, inkW: 7 });
  for (let i = 0; i < 4; i++) P.fill([[560, 254 + 50 * i], [632, 250 + 50 * i], [660, 276 + 50 * i], [634, 302 + 50 * i], [562, 300 + 50 * i]], { col: ROCK[0], col2: ROCK[1], grad: [590, 254 + 50 * i, 620, 300 + 50 * i], hard: 0.8, ink: INK, inkW: 5 });
  P.fill([[470, 420], [540, 396], [600, 408], [606, 440], [540, 456], [480, 462]], { col: ROCK[0], col2: ROCK[1], grad: [500, 400, 540, 452], hard: 0.8, ink: INK, inkW: 5 });
}
