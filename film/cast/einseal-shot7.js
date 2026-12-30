// Shot 7, hand, then eight frames of face: silence; the gold ring lies on his flipper. A flat black and white photograph: the tongue.
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { hash, outCubic, smooth, twos } from "../fx.js";
import { mix } from "../painter.js";

const PHOTO = 1.35, LENGTH = 8 / 24;
const HIDE = { col: "#bfb9b7", col2: "#655e74", hard: 0.55, jag: 8, tex: 0.3, ink: "#15111f", inkW: 6 };
function open(P, t) {
  const sleeve = [[-80, 560], [210, 456], [330, 690], [130, 800], [-80, 800]];
  P.fill(sleeve, { col: "#77737f", col2: "#2f2a48", grad: [60, 540, 240, 740], hard: 0.55, tex: 0.5, ink: "#15111f", inkW: 6 });
  const paw = [[230, 468], [340, 404], [500, 366], [690, 350], [860, 352], [990, 372, 1], [968, 410], [1062, 436, 1], [996, 470], [1052, 520, 1], [956, 532], [960, 590, 1], [866, 580], [700, 634], [490, 668], [318, 670]];
  P.fill(paw.map(([x, y, c]) => [x + 14, y + 34, c]), { col: "#04020a", a1: 0.6, soft: 26 });
  P.fill(paw, { ...HIDE, grad: [420, 380, 760, 660], rim: "#ffd58a", rimW: 22, rimDir: [0.2, -1] });
  P.fill([[690, 520], [1100, 420], [1100, 700], [560, 700]], { clip: paw, col: "#2b1a62", a1: 0.4, soft: 30 });
  for (const q of [[[420, 470], [700, 388], [960, 384]], [[440, 520], [760, 450], [1020, 444]], [[460, 570], [760, 540], [1012, 520]], [[470, 620], [700, 610], [930, 578]]]) { P.line(q, [0, 9, 4], "#4a4256", { clip: paw }); P.line(q.map(([x, y]) => [x, y - 12]), [0, 10, 0], "#e8e0dc", { clip: paw, a1: 0.45 }); }
  for (const [x, y] of [[990, 372], [1062, 436], [1052, 520], [960, 590]]) P.fill([[x - 30, y - 8], [x + 22, y + 4, 1], [x - 26, y + 16]], { col: "#2a2432", ink: "#15111f", inkW: 3 });
  const cuff = [[180, 452], [262, 432], [350, 560], [372, 688], [296, 724], [280, 596]];
  P.fill(cuff, { col: "#8a8692", col2: "#4d4962", grad: [200, 470, 330, 700], hard: 0.55, ink: "#15111f", inkW: 6 });
  for (let i = 0; i < 12; i++) P.line([[176 + 13 * i, 456 + 24 * i], [262 + 9 * i, 436 + 24 * i]], [5, 5], "#35304a", { clip: cuff });
  for (let i = 0; i < 40; i++) { const x = 300 + 640 * hash(i + 3), y = 430 + 200 * hash(i + 8), r = 1.5 + 4 * hash(i + 5) ** 3; P.fill(K.oval(x, y, r, r * 0.7, 6), { clip: paw, col: "#fbf9ff", a1: 0.7 }); }
}
function ringShot(F, t) {
  const push = outCubic(t / 1.8), cam = { x: 640, y: mix(366, 380, push), zoom: mix(1.0, 1.12, push), roll: -0.02 };
  K.slate(F, t, cam, { stars: 0.35 });
  const loop = K.loop3(636, 396 + 3 * Math.sin(t * 2), 186, 1.22, 0.1 + 0.16 * Math.sin(t * 1.1), -0.1);
  F.cels((P) => {
    P.fill(K.oval(636, 400, 420, 250), { col: [0.55, 0.34, 0.1], add: 1, soft: 260, a1: 0.5 + 0.08 * Math.sin(t * 6), wob: 0 });
    open(P, t);
    P.fill(K.oval(636, 444, 210, 56), { col: "#ffc050", add: 0.8, soft: 46, a1: 0.45, wob: 0 });
    K.band(P, loop, 34);
  }, cam);
  F.cels((P) => K.dust(P, t * 0.5, { n: 80, big: 10, seed: 81, k: 0.8, avoid: [640, 420, 320] }));
  return { ...K.LOOK, bloom: 0.55, knee: 0.9, vig: 0.62, flash: 0.35 * (1 - smooth(0, 0.14, t)), flashC: [1, 0.9, 0.66] };
}
function photograph(F, t) {
  const cam = { x: 646, y: 270, zoom: 1.2, roll: 0.05 };
  F.sky("EK_SLATE", { t: 0, b: [646, 222, 340, 0], k: 0, aa: 0, ...cam });
  F.cels((P) => {
    P.fill([[240, -60, 1], [1060, -60, 1], [1060, 640, 1], [240, 640, 1]], { col: "#c9c6c2", tex: 0.2, wob: 1.5 });
    pose(P, { t: 0, tongue: true, lid: -0.3, hand: false, roll: -0.1, yaw: 0.1 });
    for (const [x0, x1] of [[-400, 270], [1030, 1700]]) P.fill([[x0, -200, 1], [x1, -200, 1], [x1, 900, 1], [x0, 900, 1]], { col: "#0b0a0c", wob: 0 });
    for (const q of [[[270, -200], [270, 900]], [[1030, -200], [1030, 900]]]) P.line(q, [18, 18], "#f4f2ee", { wob: 1 });
    for (let i = 0; i < 26; i++) P.fill(K.oval(280 + 740 * hash(i + 2), 60 + 560 * hash(i + 6), 0.8 + 2 * hash(i + 4), undefined, 6), { col: "#f4f2ee", a1: 0.8 });
  }, cam);
  return { bloom: 0, vig: 0.22, grain: 0.09, fringe: 0, sat: 0, bars: 0.085, flash: t - PHOTO < 1 / 24 ? 0.85 : 0, tint: [1.02, 1.02, 1.02] };
}
export function shot7(F, t) {
  return t >= PHOTO - 1e-3 && t < PHOTO + LENGTH - 1e-3 ? photograph(F, twos(t, 24)) : ringShot(F, t);
}
