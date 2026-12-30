// Shot 7, hand, then eight frames of face: silence; the gold ring settles into his cupped flipper. His own snapshot: a herring tail in the moustache.
import { finger } from "./hero-kit.js";
import { pose } from "./einseal.js";
import { tinted } from "./einseal-shot4.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, ramp, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const PHOTO = 1.45, TOUCH = 0.3; // the photograph runs from here to the cut: eight frames
const INK = "#120e1e", VIOLET = "#9a80e6", GOLD = "#ffd58a";
const SKIN = { col: "#cfc6c6", col2: "#4b4266", hard: 0.45, jag: 7, tex: 0.28, ink: INK, inkW: 5.5 };

// one digit of the flipper: rounded, ringed by its joints, lit from the ring above, a claw at the end
function digit(P, pts, wd, lit) {
  finger(P, pts, wd, { ...SKIN, grad: [pts[1][0] - 20, pts[1][1] - wd[1], pts[1][0] + 30, pts[1][1] + wd[1] * 1.1], rim: GOLD, rimW: 11, rimDir: [-0.25, -1] });
  const at = (u) => { const i = u < 0.5 ? 0 : 1, v = u * 2 - i; return [mix(pts[i][0], pts[i + 1][0], v), mix(pts[i][1], pts[i + 1][1], v), wd[i] + (wd[i + 1] - wd[i]) * v, Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0])]; };
  const side = (u, k) => { const [x, y, w, a] = at(u); return [x - Math.sin(a) * w * k, y + Math.cos(a) * w * k]; };
  P.line([0.1, 0.35, 0.6, 0.85].map((u) => side(u, 0.62)), [0, wd[1] * 0.42, wd[1] * 0.4, 0], "#2b1f4a", { a1: 0.45, soft: 7 });
  P.line([0.15, 0.4, 0.65, 0.9].map((u) => side(u, -0.45)), [0, wd[1] * 0.2, wd[1] * 0.18, 0], "#fff1d6", { a1: 0.5 * lit, soft: 5 });
  for (const u of [0.42, 0.7]) P.line([side(u - 0.02, -0.55), side(u + 0.05, 0), side(u - 0.02, 0.62)], [0, 4, 0], "#4a4060", { a1: 0.85 });
  for (let i = 0; i < 12; i++) { const u = hash(i + pts[2][0]) * 0.85, k = hash(i + pts[2][1]) * 1.3 - 0.65, [, , , a] = at(u), [sx, sy] = side(u, k); P.line([[sx, sy], [sx + Math.cos(a) * 17, sy + Math.sin(a) * 17]], [2.2, 0], k < 0 ? "#f2e8e0" : "#6a6086", { a1: 0.6 }); }
  const [x, y, w, a] = at(1), c = Math.cos(a), s = Math.sin(a), p = (u, v) => [x + c * u * w - s * v * w, y + s * u * w + c * v * w];
  P.fill([p(0.45, -0.45), [...p(1.85, -0.3), 1], p(1.25, 0.12), p(0.55, 0.45)], { col: "#544a62", col2: "#171020", grad: [...p(0.6, -0.5), ...p(1.2, 0.3)], hard: 0.6, ink: INK, inkW: 3 });
}
// the flipper held palm up and cupped, the ring's place in the middle of it; flex curls the digits, part 1 is what lies under the ring
function hand(P, t, flex, lit, part) {
  if (part === 1) {
    const sleeve = [[-140, 640], [60, 590], [238, 508], [330, 520], [372, 620], [360, 700], [250, 790], [-140, 940]];
    P.fill(sleeve, { col: "#8a8694", col2: "#241d40", grad: [120, 560, 250, 800], hard: 0.4, tex: 0.5, jag: 12, ink: INK, inkW: 6, rim: GOLD, rimW: 14, rimDir: [0.2, -1] });
    for (const [q, w] of [[[[20, 640], [110, 690], [150, 790]], 30], [[[150, 584], [222, 668], [232, 760]], 22], [[[-60, 700], [20, 750], [40, 860]], 30]]) { P.line(q, [0, w, 0], "#171230", { clip: sleeve, a1: 0.75 }); P.line(q.map(([x, y]) => [x - w * 0.8, y - 4]), [0, w * 0.32, 0], "#c3bfd2", { clip: sleeve, a1: 0.55 }); }
    const cuff = [[238, 500], [326, 488], [392, 556], [404, 664], [348, 716], [316, 622]];
    P.fill(cuff, { col: "#9894a6", col2: "#3a3358", grad: [260, 500, 380, 700], hard: 0.45, ink: INK, inkW: 6, rim: GOLD, rimW: 10, rimDir: [0.6, -0.8] });
    for (let i = 0; i < 11; i++) P.line([[240 + 8 * i, 490 + 17 * i], [292 + 13 * i, 474 + 17 * i]], [3, 7, 3], "#2c2648", { clip: cuff });
    const under = [[330, 600], [420, 668], [560, 712], [720, 716], [860, 676], [976, 604], [1032, 512], [930, 540], [700, 620], [460, 600]];
    P.fill(under, { col: "#6c6486", col2: "#1c1538", grad: [620, 610, 650, 720], hard: 0.35, jag: 9, tex: 0.3, ink: INK, inkW: 6, rim: VIOLET, rimW: 16, rimDir: [0.2, 1] });
    const flap = flex * 0.8, web = [[318, 540], [420, 466], [560, 414], [690, 368], [822, 318 - flap, 1], [838, 372], [884, 376], [950, 352 - flap, 1], [950, 418], [968, 436], [1030, 418 - flap, 1], [1002, 476], [996, 490], [1010, 514 - flap, 1], [936, 556], [870, 590], [780, 640], [660, 674], [520, 686], [412, 660], [352, 616]];
    P.fill(web, { ...SKIN, col: "#b4aabb", col2: "#362c58", grad: [640, 420, 690, 690], rim: GOLD, rimW: 14, rimDir: [-0.1, -1] });
    for (const [x, y] of [[880, 372], [964, 430], [992, 492]]) for (let k = -1; k <= 1; k++) P.line([[x - 130, y + 40 + 14 * k], [x - 60, y + 14 + 12 * k], [x - 6, y + 4 * k - flap * 0.6]], [0, 3, 0], "#4a3e68", { clip: web, a1: 0.7 });
    digit(P, [[574, 470], [704, 392], [812, 334 - flex]], [52, 40, 23], lit);
    digit(P, [[618, 506], [788, 428], [932, 370 - flex]], [57, 45, 25], lit);
    digit(P, [[640, 546], [828, 494], [1008, 436 - flex]], [57, 45, 25], lit);
    digit(P, [[612, 596], [806, 578], [988, 524 - flex]], [55, 43, 24], lit);
    P.fill([[318, 540], [420, 466], [560, 414], [660, 420], [640, 480], [690, 548], [660, 640], [520, 686], [412, 660], [352, 616]], { ...SKIN, grad: [500, 470, 560, 690], inkW: 0 });
    P.line([[326, 532], [420, 466], [540, 420], [640, 396]], [2, 6, 5, 0], INK);
    P.line([[360, 620], [420, 662], [540, 688], [680, 668], [784, 628], [850, 580]], [2, 6, 7, 6, 4, 0], INK);
    P.fill(K.oval(632, 528, 232, 104), { clip: web, col: "#251a44", a1: 0.62, soft: 56, wob: 0 });
    for (const q of [[[372, 528], [470, 586], [590, 626]], [[430, 500], [470, 548], [520, 590]], [[760, 596], [820, 560], [850, 520]]]) { P.line(q, [0, 7, 0], "#362b52", { clip: web }); P.line(q.map(([x, y]) => [x - 6, y - 8]), [0, 6, 0], "#f0e6e0", { clip: web, a1: 0.4 }); }
    for (let i = 0; i < 70; i++) { const x = 340 + 500 * hash(i + 3), y = 440 + 240 * hash(i + 8), a = Math.atan2(y - 610, x - 330); P.line([[x, y], [x + 20 * Math.cos(a), y + 20 * Math.sin(a)]], [2.4, 0], i % 3 ? "#efe4dc" : "#5b5078", { clip: web, a1: 0.55 }); }
    for (let i = 0; i < 46; i++) { const x = 340 + 620 * hash(i + 41), y = 440 + 220 * hash(i + 57), r = 1.2 + 4.4 * hash(i + 77) ** 3; P.fill(K.oval(x, y, r, r * 0.7, 6), { clip: web, col: "#fbf9ff", a1: 0.75, wob: 0.6 }); }
  } else {
    digit(P, [[372, 646], [448, 650], [532, 596 - flex * 0.7]], [66, 52, 30], lit);
  }
}
// hand and ring stand up and left of centre, clear of line 4
const UP = (x, y) => [x - 58, y - 64];
function ringShot(F, t) {
  const push = outCubic(t / 1.8), touch = Math.max(0, t - TOUCH), hit = t >= TOUCH ? Math.exp(-touch * 4.5) : 0, again = Math.exp(-(((t - 1.02) / 0.12) ** 2));
  const cam = { x: mix(640, 656, push), y: mix(366, 424, push), zoom: mix(1.0, 1.17, smooth(0, 1.8, t)), roll: mix(0, -0.045, smooth(0, 1.8, t)) };
  const night = 1 - smooth(0.03, 0.42, t), shade = { col: "#030207", wob: 0 };
  K.slate(F, t, cam, { stars: 0.45 });
  const fall = smooth(0, TOUCH, t), bounce = hit * Math.sin(touch * 22) * 16, breath = 6 * Math.sin(t * 2.4);
  const cx = 636, cy = mix(396, 470, fall * fall) - bounce - 22 * smooth(0.7, 1.25, t) + breath, R = 186;
  const loop = K.loop3(cx, cy, R, 1.22 - 0.2 * smooth(0.5, 1.2, t) + 0.05 * Math.sin(t * 3), 0.1 + 0.34 * Math.sin((t - 0.1) * 2.3) * smooth(0.2, 0.6, t), -0.1 - 0.07 * smooth(0.4, 1.3, t));
  F.cels((P) => {
    [[190, 190, 96, 1.0], [1120, 160, 128, -0.7]].forEach(([x, y, r, w], i) => { const q = K.loop3(x + 14 * push * (i - 1), y, r, 0.9 + 0.3 * Math.sin(t * w + i), t * w * 0.7 + i, 0.4 * i, 48).map(([a, b]) => [a, b]); P.line(q, [15, 15], "#ffb84a", { add: 0.8, soft: 13, a1: 0.32, wob: 0 }); P.line(q, [4, 4], "#ffe2a8", { soft: 3, a1: 0.5, wob: 0 }); });
    const u = smooth(0, 0.62, t);
    if (u < 1) P.with(UP, () => P.line(Array.from({ length: 40 }, (_, i) => { const v = mix(u, 1, i / 39), a = -2.2 + v * 7.5 + t, d = 760 * (1 - v) + 60; return [cx + d * Math.cos(a), cy + d * 0.6 * Math.sin(a)]; }), [8, 5, 0], "#b69cff", { wob: 3, tex: 1, a1: 0.9 }));
    if (night > 0) P.fill([[-200, -200, 1], [1480, -200, 1], [1480, 920, 1], [-200, 920, 1]], { ...shade, a1: 0.95 * night });
  }, cam);
  F.cels((P) => P.with(UP, () => {
    P.fill(K.oval(cx, cy, 480, 280), { col: [0.55, 0.34, 0.1], add: 1, soft: 300, a1: (0.45 + 0.3 * hit + 0.18 * again + 0.04 * Math.sin(t * 9)) * (1 - night), wob: 0 });
    const lit = night > 0 ? tinted(P, "#030207", 0.95 * night) : P;
    hand(lit, t, 16 * smooth(TOUCH, 0.9, t) - 8 * hit, 0.8 + 0.2 * Math.sin(t * 5), 1);
    P.fill(K.oval(cx + 8, mix(560, 522, fall), mix(150, 200, fall), 50), { col: "#150e2c", a1: 0.3 + 0.3 * fall, soft: 30, wob: 0 });
    P.fill(K.oval(cx, cy + 34, 250, 92), { col: "#ffb23a", add: 0.8, soft: 76, a1: (0.42 + 0.3 * hit + 0.2 * again) * (1 - night), wob: 0 });
    for (const [t0, col] of [[TOUCH, "#fff1c8"], [0.98, "#ffd27a"]]) { const e = ramp(t0, t0 + 0.55, t); if (e > 0 && e < 1) { const r = 190 + 520 * outCubic(e), q = K.oval(cx, cy + 40, r, r * 0.42, 64).concat([[cx + r, cy + 40]]); P.line(q, [26 * (1 - e), 26 * (1 - e)], col, { add: 0.85, soft: 16, a1: 0.7 * (1 - e), wob: 5 }); } }
    // the hole in the ring is still the black hole: dark, with its stars, and embers going round
    const inside = loop.slice(0, -1).map(([x, y]) => [x, y]), dark = smooth(0.1, 0.5, t);
    P.fill(inside, { col: "#05030c", col2: "#2a1450", grad: [cx, cy - 40, cx, cy + 80], a1: 0.94 * dark, wob: 0 });
    for (let i = 0; i < 34; i++) { const a = hash(i + 410) * 6.2832 + t * (0.5 + hash(i + 411)), r = 0.9 * Math.sqrt(hash(i + 412)), [x, y] = loop[Math.floor((((a / 6.2832) % 1) * (loop.length - 1)))]; P.fill(K.oval(cx + (x - cx) * r, cy + (y - cy) * r, 1 + 2.2 * hash(i + 413) ** 3, undefined, 5), { col: "#efeaff", a1: dark, wob: 0 }); }
    const orbit = (k, R2, speed, col, w) => { const n = loop.length - 1, from = Math.floor((((t * speed + k) % 1) + 1) * n); P.line(Array.from({ length: 18 }, (_, i) => { const [x, y] = loop[(from + i) % n]; return [cx + (x - cx) * R2, cy + (y - cy) * R2]; }), [0, w, w * 1.6], col, { add: 0.85, soft: 2.5, wob: 1.5 }); };
    for (let i = 0; i < 4; i++) orbit(i / 4, 0.8 - 0.09 * i, 0.9 + 0.25 * i, "#ffb84a", 3.2);
    K.band(P, loop, 38);
    for (let i = 0; i < 5; i++) orbit(i / 5 + 0.1, 1.2 + 0.07 * (i % 3), 0.55 + 0.1 * i, i % 2 ? "#ffd27a" : "#fff1c8", 3.6);
    hand(lit, t, 14 * smooth(TOUCH, 0.9, t) - 8 * hit, 1, 2);
    const [gx, gy, gk] = loop[Math.floor(((t * 0.8 + 0.1) % 1) * (loop.length - 1))], g = (60 + 40 * again) * gk;
    for (const [dx, dy] of [[1, 0], [0, 0.55]]) P.line([[gx - dx * g, gy - dy * g], [gx, gy], [gx + dx * g, gy + dy * g]], [0, 9, 0], "#fffdf0", { add: 0.7, wob: 0 });
    P.fill(K.oval(gx, gy, 22), { col: [1.6, 1.4, 0.9], add: 1, soft: 20, a1: 0.9, wob: 0 });
    for (let i = 0; i < 26; i++) { const u = (hash(i + 300) + t * (0.18 + 0.2 * hash(i + 301))) % 1, x = cx + 300 * (hash(i + 302) - 0.5) + 16 * Math.sin(t * 3 + i), y = cy + 30 - 260 * u, r = 1.4 + 3.4 * hash(i + 303) ** 2; P.fill([[x - r, y], [x, y - r * 2], [x + r, y], [x, y + r * 2]], { col: "#ffe6a8", a1: (1 - u) * smooth(0, 0.4, t), wob: 0 }); }
  }), cam);
  F.cels((P) => P.fill([[560, 820], [662, 626], [742, 548], [860, 510], [990, 470], [1400, 440], [1400, 820]], { col: "#150c34", a1: 1 - night, soft: 34, wob: 0 }));
  F.cels((P) => K.dust(P, t * 0.5, { n: 80, big: 10, seed: 81, k: 0.9 * (1 - night), avoid: [640, 430, 340] }));
  return { ...K.LOOK, bloom: 0.55, knee: 0.9, vig: 0.64, flash: 0.1 * hit, flashC: [1, 0.9, 0.66], zoomBlur: 0.03 * hit };
}
// a herring's tail, sticking out of the right corner of the moustache, thirty degrees above level: silver on a dark line
function herring(P) {
  const A = -0.52, c = Math.cos(A), s = Math.sin(A);
  P.with((u, v) => [752 + c * u - s * v, 340 + s * u + c * v, 1], () => {
    const q = [[-20, -30], [50, -30], [140, -20], [214, -17, 1], [262, -44], [344, -84, 1], [318, -42], [288, 0, 1], [322, 42], [348, 86, 1], [262, 46], [214, 17, 1], [140, 22], [50, 34], [-20, 34]];
    P.fill(q.map(([x, y, k]) => [x + 2, y + 12, k]), { col: "#14101c", a1: 0.4, soft: 10 });
    P.fill(q, { col: "#ffffff", col2: "#d2d5da", grad: [120, -30, 130, 36], hard: 0.45, tex: 0.25, ink: "#08070c", inkW: 9, inkV: 0.3 });
    P.line([[0, -10], [110, -6], [224, 0]], [3, 9, 3], "#8a8e98", { clip: q, a1: 0.8 });
    for (let i = 0; i < 15; i++) { const x = 16 + 12.5 * i, y = -18 + 34 * hash(i + 7) * (1 - i / 34); P.line([[x + 9, y - 7], [x, y], [x + 9, y + 7]], [0, 2.6, 0], "#6c707c", { clip: q }); }
    for (const b of [[334, -76], [300, -46], [340, 78], [304, 48]]) P.line([[236, b[1] * 0.12], b], [4.6, 0], "#484b56", { clip: q });
  });
  const tuft = [[668, 306], [712, 312], [752, 336], [778, 364], [794, 398, 1], [764, 382], [762, 406, 1], [736, 380], [722, 392, 1], [704, 362], [672, 348]];
  P.fill(tuft, { col: "#9a94aa", col2: "#e2dee8", grad: [720, 390, 714, 310], hard: 0.35, jag: 16, tex: 0.36, ink: "#2c2640", inkW: 3.4, inkV: 0.6 });
  for (const [a, b, d] of [[[668, 318], [722, 336], [752, 376]], [[690, 316], [748, 326], [786, 352]], [[656, 334], [700, 356], [712, 392]]]) { P.line([a, b, d], [0, 11, 0], "#56525c"); P.line([a, b, d], [0, 6.4, 0], "#eae8ec"); }
}
function photograph(F, t) {
  const cam = { x: 690, y: 270, zoom: mix(1.18, 1.215, (t - PHOTO) * 3), roll: 0.03 };
  F.sky("EK_SLATE", { t: 0, b: [646, 222, 340, 0], k: 0, aa: 0, ...cam });
  F.cels((P) => {
    P.fill([[200, -60, 1], [1190, -60, 1], [1190, 640, 1], [200, 640, 1]], { col: "#c9c6c2", tex: 0.2, wob: 1.5 });
    P.fill(K.oval(960, 230, 300, 280), { col: "#efede8", a1: 0.85, soft: 190, wob: 0 });
    pose(P, { t: 0, lid: 0.38, hand: false, roll: -0.045, yaw: 0.1, cock: 25, grow: 0.9 });
    herring(P);
    P.fill(K.oval(652, 238, 27, 22), { col: "#f4f4f2", col2: "#c4c4c2", grad: [645, 225, 662, 258], hard: 0.3, tex: 1.1, jag: 12, a1: 0.95, soft: 2, wob: 5 });
    P.line([[636, 250], [656, 236], [682, 226]], [3, 12, 0], "#ffffff", { tex: 1.3, wob: 4 });
    for (let i = 0; i < 20; i++) P.fill(K.oval(618 + 74 * hash(i + 90), 214 + 54 * hash(i + 91), 1.6 + 2.4 * hash(i + 92), undefined, 5), { col: "#ffffff", wob: 0 });
    for (const [x0, x1] of [[-400, 250], [1150, 1700]]) P.fill([[x0, -200, 1], [x1, -200, 1], [x1, 900, 1], [x0, 900, 1]], { col: "#0b0a0c", wob: 0 });
    for (const q of [[[250, -200], [250, 900]], [[1150, -200], [1150, 900]]]) P.line(q, [18, 18], "#f4f2ee", { wob: 1 });
    for (let i = 0; i < 26; i++) P.fill(K.oval(260 + 880 * hash(i + 2), 60 + 560 * hash(i + 6), 0.8 + 2 * hash(i + 4), undefined, 6), { col: "#f4f2ee", a1: 0.8 });
  }, cam);
  return { bloom: 0, vig: 0.22, grain: 0.09, fringe: 0, sat: 0, bars: 0.085, flash: t - PHOTO < 1 / 24 ? 0.85 : 0, tint: [1.02, 1.02, 1.02] };
}
export function shot7(F, t) {
  return t >= PHOTO - 1e-3 ? photograph(F, twos(t, 24)) : ringShot(F, t);
}
