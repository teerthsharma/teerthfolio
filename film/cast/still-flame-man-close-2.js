// Still Flame close up, the drawings still-flame.js does not have: his head and shoulder in true profile (facing -x), and the
// hatching that goes on every close picture of him. Profile space: the neck's pivot at 0, 0, the crown at about y -240.
import { mix } from "../painter.js";
import { lock, RED } from "./still-flame-action.js";
import { hash } from "./seal-head.js";
import * as S from "./still-flame.js";

const INK = S.INK;
const BONE = { hi: "#fffdf4", lit: "#e3dde6", mid: "#c6bdd4", dark: "#8a7cab", deep: "#46376a" };
const FUR = { base: "#9b93b0", lit: "#c2bcd2", hi: "#ebe7f4", dark: "#5f5682", deep: "#2a2150", core: "#140d2e" };
export const oval = (x, y, rx, ry, n = 22) => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 6.283), y + ry * Math.sin((i / n) * 6.283)]);

// parallel pen strokes, uneven, inside a shape: the shadow's grain
export function hatch(P, clip, { x, y, w, h, n = 60, ang = 2.1, len = 22, wd = 1.8, col = INK, a1 = 0.6, seed = 1 }) {
  const c = Math.cos(ang), s = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const cols = Math.ceil(Math.sqrt((n * w) / h)), u = ((i % cols) + hash(i + seed)) / cols, v = (Math.floor(i / cols) + hash(i + seed + 41)) / Math.ceil(n / cols);
    const px = x + u * w, py = y + v * h, L = len * (0.5 + hash(i + seed + 7));
    P.line([[px, py], [px + c * L, py + s * L]], [0, wd, 0], col, { clip, a1, wob: 0.3 });
  }
}

// a man's side view: the brow overhangs, the muzzle is short and blunt, the jaw deep and square, the neck thick
const SKULL = [[40, -236], [-30, -240], [-84, -220], [-112, -194], [-128, -172], [-164, -152, 1], [-150, -136, 1], [-124, -128, 1], [-134, -112], [-160, -102], [-190, -92], [-200, -74], [-192, -56, 1], [-196, -40], [-192, -28, 1], [-180, -22], [-188, -6], [-184, 18], [-168, 36, 1], [-128, 46], [-70, 40], [-20, 32], [14, 20, 1], [20, -14], [34, -40], [84, -54], [122, -98], [136, -158], [106, -212]];
const NECK = [[-118, 20], [-104, 72], [-110, 108], [-136, 150], [-160, 230], [190, 230], [140, 120], [118, 40], [118, -60], [0, -20]];
const SHOULDER = [[-290, 330], [-236, 196], [-134, 142], [-50, 168], [30, 160], [106, 122], [226, 132], [336, 196], [420, 320], [450, 720, 1], [-310, 720, 1]];
const BACK_LEAF = [[64, 24, 1], [118, 38], [178, 92], [222, 150, 1], [160, 158], [96, 148], [56, 96]];
const FRONT_LEAF = [[110, 76, 1], [122, 140], [78, 192], [0, 214], [-72, 286, 1], [-58, 200, 1], [-12, 158], [52, 138]];
const FAR_LEAF = [[-124, 80, 1], [-92, 130], [-72, 286, 1], [-150, 214, 1], [-156, 130]];
const WRAPS = [[-134, 130], [-60, 160], [-40, 250], [-70, 330], [-180, 330], [-176, 200]];

const EYE = [-126, -116];

// below the chin: the thick neck, the wrapped chest, the collar stood up round it and the near shoulder shutting the frame
export function profileBody(P, { breath = 0 } = {}) {
  P.with((x, y) => [x, y - 9 * breath * Math.max(0, Math.min(1, (420 - y) / 260)), 1], () => {
    const leaf = (q, lit) => {
      P.fill(q, { col: INK, ink: INK, inkW: 14, inkV: 0.6 });
      P.fill(q, { col: lit ? RED.lit : RED.base, ink: INK, inkW: 4, tex: 0.3 });
    };
    leaf(BACK_LEAF);
    P.line([[72, 34], [120, 50], [170, 98], [206, 146]], [2, 8, 8, 2], RED.edge, { clip: BACK_LEAF });
    P.fill(NECK, { col: INK, ink: INK, inkW: 18, inkV: 0.6 });
    P.fill(NECK, { col: FUR.dark, ink: INK, inkW: 3, tex: 0.24 });
    const n = { clip: NECK };
    P.fill([[-140, 20], [-104, 72], [-110, 108], [-136, 150], [-150, 200], [-84, 150], [-60, 80], [-70, 30]], { ...n, col: FUR.base });
    P.fill([[-140, 40], [-108, 72], [-112, 108], [-140, 160], [-100, 120], [-92, 70]], { ...n, col: FUR.lit });
    P.fill([[-90, 20], [160, -40], [150, 80], [60, 90], [-40, 76]], { ...n, col: FUR.deep });
    P.fill([[-30, 20], [130, -30], [130, 46], [50, 68]], { ...n, col: FUR.core });
    P.line([[66, -10], [10, 56], [-66, 146]], [3, 13, 3], INK, n);
    P.line([[-84, 50], [-72, 80], [-88, 104]], [0, 6, 0], INK, n);
    hatch(P, NECK, { x: -20, y: 60, w: 150, h: 90, n: 44, ang: 1.9, len: 30, seed: 5 });
    P.fill(SHOULDER, { col: INK, ink: INK, inkW: 24 });
    P.fill(SHOULDER, { col: RED.base, ink: INK, inkW: 4, tex: 0.36, rim: RED.edge, rimW: 14, rimDir: [-0.6, -0.8] });
    const s = { clip: SHOULDER };
    P.fill([[-230, 196], [-134, 146], [-50, 170], [-90, 190, 1], [-120, 250], [-150, 204, 1], [-210, 250]], { ...s, col: RED.lit });
    P.fill([[90, 134], [226, 136], [330, 200], [200, 176, 1], [130, 214], [100, 166]], { ...s, col: RED.lit });
    P.fill([[220, 220], [340, 210], [450, 400], [450, 720], [240, 720], [300, 380]], { ...s, col: RED.deep });
    P.fill([[-60, 230, 1], [60, 300], [20, 330, 1], [130, 720], [-60, 720]], { ...s, col: RED.dark });
    for (const q of [[[-160, 190], [-60, 250], [-30, 340]], [[190, 160], [130, 260], [150, 380]], [[300, 230], [250, 320], [270, 430]]]) P.line(q, [0, 15, 0], INK, s);
    P.fill(WRAPS, { col: "#c6b49c", ink: INK, inkW: 4, tex: 0.34 });
    const w = { clip: WRAPS };
    P.fill([[-90, 130], [-30, 160], [-30, 330], [-110, 330]], { ...w, col: "#5a4668" });
    for (let i = 0; i < 4; i++) P.line([[-200, 168 + 44 * i], [-120, 206 + 44 * i + 5 * hash(i)], [-30, 186 + 44 * i]], [4, 7, 4], INK, w);
    leaf(FAR_LEAF);
    P.line([[-124, 84], [-92, 134], [-76, 270]], [3, 9, 2], RED.edge, { clip: FAR_LEAF });
    leaf(FRONT_LEAF);
    const f = { clip: FRONT_LEAF };
    P.fill([[120, 60], [124, 140], [80, 176], [10, 196], [-60, 262], [-34, 196], [30, 160], [86, 132]], { ...f, col: RED.lit });
    P.line([[110, 80], [70, 132], [10, 158], [-52, 200], [-70, 280]], [3, 10, 10, 8, 2], RED.edge, f);
    P.line([[112, 150], [50, 192], [-30, 222]], [0, 9, 0], INK, f);
    for (let i = 0; i < 7; i++) P.line([[88 - 22 * i, 146 + 15 * i], [80 - 22 * i, 156 + 15 * i]], [3, 3], "#e08a70", f);
  });
}

// acting: lid as in still-flame.js, brow 1 knit, fall 0..1 the forelock down over the eye, wind, t; flat: a silhouette
export function profileHead(P, { lid = 0.9, brow = 1, fall = 0, wind = 0.3, t = 0, flat, tight = 0 } = {}) {
  const Q = S.toned(P, { flat }), fl = (i, k) => wind * k * (Math.sin(t * 7.3 + i * 1.7) * 11 + 9);
  const tress = (a, ca, tip, cb, b, col, i, k = 1) => lock(Q, a, ca, [tip[0] + fl(i, k), tip[1] + wind * k * Math.sin(t * 9 + i * 2.3) * 12], cb, b, col);
  const under = [[-40, -250], [80, -286], [190, -262], [262 + fl(1, 1), -282], [234, -214], [318 + fl(2, 1), -204], [262, -158], [332 + fl(3, 1), -96], [220, -96], [252 + fl(4, 1), -18], [160, -40], [150 + fl(5, 1), 24], [110, -40], [80, -80]];
  Q.fill(under.map(([x, y], i) => [x, y, i % 2]), { col: BONE.deep, ink: INK, inkW: 12, inkV: 0.5, tex: 0.2 });
  Q.fill(SKULL, { col: INK, ink: INK, inkW: 20, inkV: 0.7 });
  Q.fill(SKULL, { col: FUR.base, ink: INK, inkW: 3, inkV: 2, tex: 0.24 });
  const c = { clip: SKULL };
  // one hard key from the front above: forehead, the top of the brow and of the muzzle, the front of the chin
  Q.fill([[-30, -240], [-84, -220], [-112, -194], [-128, -172], [-168, -152], [-120, -166], [-84, -190], [-20, -214]], { ...c, col: FUR.hi });
  Q.fill([[-134, -112], [-160, -102], [-192, -92], [-206, -76], [-180, -82], [-150, -90], [-118, -96], [-104, -108]], { ...c, col: FUR.hi });
  Q.fill([[-192, -10], [-188, 20], [-168, 36], [-160, 20], [-172, -12]], { ...c, col: FUR.lit });
  // mid shadow behind the cheekbone, the darker core under it and along the whole jaw
  Q.fill([[-86, -106, 1], [-40, -110], [20, -190], [10, -244], [150, -244], [150, 60], [-150, 60], [-150, 0, 1], [-96, -34, 1], [-70, -76, 1]], { ...c, col: FUR.dark });
  Q.fill([[-106, -68, 1], [-30, -84], [40, -130], [66, -200], [60, -244], [150, -244], [150, 60], [-40, 60], [-30, -10], [-62, -40, 1]], { ...c, col: FUR.deep });
  Q.fill([[-150, 24, 1], [-60, 10], [10, -20], [44, -60], [60, 40], [-60, 60], [-150, 56]], { ...c, col: FUR.core });
  Q.fill([[-116, -72, 1], [-52, -84], [6, -62], [-40, -52], [-90, -48, 1]], { ...c, col: FUR.core, a1: 0.9 });
  hatch(Q, SKULL, { x: -110, y: -44, w: 130, h: 60, n: 40, ang: 2.3, len: 26, seed: 21 });
  hatch(Q, SKULL, { x: 30, y: -200, w: 90, h: 130, n: 34, ang: 1.2, len: 24, seed: 27, col: FUR.core });
  // the socket deep under the brow; the eye seen from the side, a wedge
  Q.fill([[-154, -144], [-100, -146], [-68, -122], [-84, -96], [-120, -100], [-134, -112]], { ...c, col: FUR.core, a1: 0.9 });
  const [ex, ey] = EYE;
  if (lid > 0.08) {
    const up = mix(3, -8, Math.min(1.2, lid));
    const eye = [[ex - 8, ey - 4, 1], [ex + 12, ey + up], [ex + 38, ey + 1, 1], [ex + 14, ey + 9], [ex - 5, ey + 10, 1]];
    Q.fill(eye, { col: "#e8880a", col2: "#4a1602", grad: [ex, ey + 8, ex, ey - 6], ink: INK, inkW: 3 });
    Q.fill(oval(ex, ey + 2, 5, 9, 14), { col: [2.2, 1.3, 0.18], clip: eye });
    Q.fill(oval(ex - 2, ey + 2, 2, 7, 10), { col: "#12030a", clip: eye });
    Q.fill(oval(ex + 3, ey - 1, 2.2, 1.8, 10), { col: [2.5, 2.4, 2.1], clip: eye });
    Q.fill(oval(ex + 6, ey + 2, 30, 18), { col: [1.1, 0.5, 0.03], add: 1, soft: 16, a1: 0.22, wob: 0 });
    Q.line([[ex - 14, ey - 6], [ex + 8, ey + up - 3], [ex + 30, ey - 2], [ex + 48, ey + 3]], [3, 10, 8, 0], INK);
    Q.line([[ex - 6, ey + 14], [ex + 16, ey + 13], [ex + 36, ey + 6]], [0, 2.6, 0], INK);
  } else Q.line([[ex - 10, ey], [ex + 12, ey + 6], [ex + 42, ey]], [2, 9, 1], INK);
  const b = 4 * brow;
  const ridge = [[-168, -153, 1], [-132, -144 + b], [-70, -124, 1], [-90, -150], [-124, -168], [-150, -168]];
  Q.fill(ridge, { col: "#5d5279", ink: INK, inkW: 3 });
  Q.line(ridge.slice(0, 3), [3, 12, 0], INK);
  Q.line([[-154, -168], [-124, -167], [-96, -152]], [0, 4.6, 0], FUR.hi);
  Q.line([[-132, -184], [-104, -186], [-76, -170]], [0, 3, 0], INK);
  // the blunt muzzle: a short pad, its crease, the whisker roots
  const pad = [[-196, -64], [-170, -74], [-142, -66], [-130, -44], [-144, -28], [-178, -28], [-194, -40]];
  Q.fill(pad, { col: FUR.lit, clip: SKULL });
  Q.fill([[-200, -44], [-170, -38], [-128, -50], [-126, -22], [-200, -22]], { clip: pad, col: FUR.dark });
  Q.line([[-146, -80], [-128, -56], [-130, -34], [-142, -22]], [0, 4.4, 3.6, 0], INK);
  for (const [x, y] of [[-180, -58], [-166, -60], [-153, -56], [-176, -46], [-162, -47], [-148, -44]]) Q.fill(oval(x, y, 2.3, 1.9, 8), { col: INK });
  const nose = [[-202, -90], [-188, -102], [-168, -98], [-166, -84, 1], [-182, -72], [-200, -74]];
  Q.fill(nose, { col: "#2c2838", col2: "#59536c", grad: [-190, -78, -190, -94], hard: 0.7, ink: INK, inkW: 4, tex: 0.3 });
  Q.fill([[-200, -76], [-192, -84], [-184, -78], [-188, -73]], { col: "#07050c" });
  Q.line([[-192, -96], [-180, -100], [-170, -95]], [0, 3.4, 0], "#b9bdd0");
  // shut mouth, level; the square of the jaw from the chin to its corner and up
  Q.line([[-192, -29], [-170, -30], [-142, -30], [-118, -24], [-106, -14]].map(([x, y]) => [x, y - 2 * tight]), [2, 6, 6.4, 5, 2], INK);
  Q.line([[-176, -6], [-160, -3], [-146, -6]], [0, 3.4, 0], INK);
  Q.line([[-180, 22], [-166, 34], [-128, 43], [-60, 36], [10, 20], [18, -16], [28, -40]], [0, 5, 8, 8, 9, 6, 0], INK);
  Q.line([[-92, -76], [-56, -60], [-8, -62]], [0, 4, 0], INK);
  // the scar along the jaw, as heavy as the outer line
  const scar = [[-108, -12], [-92, 4, 1], [-78, 4], [-62, 22, 1], [-32, 26]];
  Q.line(scar.map(([x, y, k]) => [x + 4, y + 5, k]), [0, 12, 13, 12, 0], "#0c0620");
  Q.line(scar, [0, 10, 11, 9, 0], "#e6e0f4");
  Q.line(scar, [0, 2.4, 3, 2.2, 0], "#6d5c90");
  for (const [p, q] of [[[-84, -16], [-102, 6]], [[-64, -4], [-84, 20]], [[-44, 12], [-60, 34]]]) Q.line([p, q], [0, 4, 0], "#1c1036");
  // fur breaking only the back of the jaw
  for (let i = 0; i < 16; i++) {
    const x = -24 + 4 * i, y = 24 - 3.4 * i, r = hash(i + 3);
    Q.line([[x, y - 6], [x + 10 + 5 * r, y + 2 + 4 * r], [x + 22 + 12 * r, y + 3 + 8 * r]], [0, 6, 0], INK);
    Q.line([[x, y - 7], [x + 10 + 5 * r, y + 1 + 4 * r], [x + 21 + 12 * r, y + 2 + 8 * r]], [0, 3.2, 0], i % 3 ? FUR.dark : FUR.base);
  }
  if (!flat) for (const [i, q] of [[[-168, -50], [-120, -52], [-70, -26], [-40, 10]], [[-160, -42], [-124, -26], [-102, 10], [-94, 52]], [[-180, -48], [-220, -42], [-244, -12]], [[-172, -38], [-204, -18], [-214, 18]]].entries()) Q.line(q, [2.4, 1.8, 0.9, 0], i < 2 ? "#e8f6ff" : "#c3bcda", { wob: 0.3 });
  // the mane, back to front
  tress([70, -130], [170, -110], [262, 2], [120, -50], [70, -60], BONE.dark, 6, 1);
  tress([60, -170], [170, -190], [322, -62], [180, -104], [92, -96], BONE.mid, 1, 1);
  tress([10, -214], [150, -282], [356, -172], [220, -168], [86, -148], BONE.lit, 2, 1);
  tress([-50, -232], [70, -330], [296, -298], [160, -240], [44, -198], BONE.mid, 3, 0.9);
  tress([-104, -200], [-60, -316], [182, -338], [50, -262], [-4, -214], BONE.lit, 4, 0.8);
  tress([-104, -192], [-92, -276], [62, -316], [-20, -240], [-52, -212], BONE.hi, 7, 0.5);
  // the sideburn and the crop at the temple
  tress([-10, -180], [30, -130], [22, -28], [62, -100], [66, -168], BONE.mid, 8, 0.4);
  tress([20, -200], [90, -150], [106, -40], [120, -130], [108, -184], BONE.lit, 9, 0.6);
  // the forelock over the brow, short of the eye
  tress([-50, -236], [-134, -240], [mix(-178, -130, fall), mix(-188, -60, fall)], [-124, -206], [-88, -204], BONE.lit, 10, 0.35);
  tress([-20, -234], [-70, -218], [mix(-90, -86, fall), mix(-170, -66, fall)], [-60, -186], [-30, -196], BONE.hi, 11, 0.35);
}

// the thin hard strips the lights cut on him: the flame behind (cyan), the light on the face side. Drawn in head space
export function profileRim(P, { back = S.RIM, front, wd = 7 } = {}) {
  if (back) {
    P.line([[150, -268], [240, -292], [292, -296]], [0, wd, 0], back);
    P.line([[190, -218], [286, -200], [348, -172]], [0, wd, 0], back);
    P.line([[210, -112], [280, -92], [316, -66]], [0, wd * 0.8, 0], back);
    P.line([[-30, -296], [50, -330], [150, -338]], [0, wd * 0.7, 0], back);
  }
  if (front) {
    P.line([[-112, -192], [-130, -172], [-162, -154]], [0, wd * 0.7, 0], front);
    P.line([[-138, -112], [-168, -100], [-198, -84], [-196, -70]], [0, wd * 0.7, wd * 0.7, 0], front);
    P.line([[-190, -12], [-186, 16], [-170, 33], [-130, 44], [-80, 41]], [0, wd * 0.8, wd * 0.8, wd * 0.6, 0], front);
    P.line([[-106, 70], [-112, 108], [-136, 148]], [0, wd, 0], front);
  }
}
