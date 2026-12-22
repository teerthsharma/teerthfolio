// Droplet from behind the shoulder, for the strike: large, back-lit, three-quarter, the arm chopping down at the glass.
import { mix } from "../painter.js";
import { jelly, place } from "./droplet.js";
import { pointHand, tube } from "./droplet-body.js";
import { crown, INK, ring } from "./droplet-drops.js";

const RIM = "#ffe9a0";
const cloth = { col: "#6b58a8", col2: "#2c1c58", grad: [640, 360, 640, 1000], shade: "#24144a", shadeW: 46, ink: INK, inkW: 6, rim: RIM, rimW: 13, rimDir: [0.9, -0.45] };

// every part in one colour: the figure as a cut-out
function flat(P, col) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => (o.add || o.soft ? null : P.fill.call(q, pts, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, a1: 1 }));
  q.line = (pts, w, _, o = {}) => (o.add || o.soft ? null : P.line.call(q, pts, w, col, { ...o, a1: 1 }));
  q.put = (pts) => P.put(pts);
  return q;
}

// x, y: the head's centre on the sheet; k: size. sweep 0 (arm high) .. 1 (pointing at the glass); blow: hair and coat thrown back
export function shoulder(P, o = {}) {
  const { x = 300, y = 330, k = 0.75, sweep = 0, blow = 0, t = 0, only = null, glow = 1 } = o;
  const Q = only ? flat(P, only) : P, b = blow + 0.12 * Math.sin(t * 5);
  Q.with(place(x, y + 1055 * k, k), () => {
    // the coat's back and its blown hem
    const coat = [[520, 370], [760, 380], [880, 470], [900, 620], [850, 860], [930, 1120], [780, 1060], [640, 1180], [470, 1080], [250 - 110 * b, 1150 - 120 * b, 1], [330 - 40 * b, 900 - 40 * b], [390, 600], [420, 450]];
    Q.fill(coat, cloth);
    for (const l of [[[650, 450], [640, 700], [600, 1000]], [[760, 520], [790, 760], [860, 1000]], [[480, 620], [440, 860], [360 - 60 * b, 1060 - 80 * b]]]) Q.line(l, [0, 9, 0], "#1f1040", { clip: coat });
    Q.line([[470, 480], [580, 640], [740, 760], [880, 800]], [26, 26, 26, 26], "#8c3f66", { clip: coat });
    Q.line([[466, 468], [578, 628], [740, 747], [880, 787]], [4, 4, 4, 4], RIM, { clip: coat });
    // the head, turned to the target: cheek, muzzle and one lit eye past the hair
    const head = [[500, 250], [515, 160], [575, 108], [660, 98], [745, 125], [795, 190], [808, 230], [868, 244], [900, 282], [880, 320], [814, 332], [772, 352], [700, 376], [600, 372], [530, 330]];
    Q.fill(head, { col: "#c9b6d6", col2: "#6d5a96", grad: [830, 230, 540, 330], shade: "#54427e", shadeW: 34, ink: INK, inkW: 6, rim: "#fff6d8", rimW: 16, rimDir: [0.95, -0.3] });
    Q.fill(ring(890, 268, 22, 17, 10), { col: "#453a54", ink: INK, inkW: 3 });
    for (const [dy, l] of [[0, 120], [16, 110], [31, 90]]) Q.line([[846, 294 + dy * 0.5], [904, 290 + dy], [854 + l, 300 + dy * 1.8]], [4, 3, 0], "#fff0e0");
    Q.line([[884, 312], [850, 330], [812, 320]], [3, 5, 0], INK);
    Q.fill(ring(772, 222, 30, 34, 18), { col: "#5c1640", col2: "#ffc070", grad: [772, 200, 772, 254], ink: INK, inkW: 6 });
    Q.fill(ring(776, 224, 7, 12, 10), { col: "#2a0822" });
    Q.fill(ring(762, 208, 9, 9, 8), { col: "#ffffff" });
    Q.line([[728, 196], [762, 176], [808, 196]], [0, 13, 4], INK);
    Q.fill(ring(772, 222, 66, 52, 16), { col: "#ff9a5a", a1: 0.55 * glow, add: 1, soft: 40 });
    Q.fill(ring(752, 286, 30, 18, 12), { col: "#ff6fa4", a1: 0.6, soft: 10 });
    Q.line([[800, 270], [830, 252], [868, 256]], [0, 4, 0], "#fff6e8");
    // hair: the back of the head, thrown away from the glass
    const dome = [[500, 280], [496, 170], [556, 92], [652, 72], [736, 100], [772, 156], [712, 144], [666, 190], [640, 300], [580, 360], [520, 340]];
    Q.fill(dome, { col: "#8ee8cc", col2: "#4a3c8c", grad: [700, 80, 520, 360], jag: 26, ink: INK, inkW: 5, rim: "#f4fffb", rimW: 14, rimDir: [0.4, -0.9] });
    const LOCKS = [
      [[[580, 100], [480, 190], [420, 330], [370, 470], [300, 560]], [40, 96, 92, 60, 6], "#56ddb2"],
      [[[610, 96], [540, 220], [520, 360], [460, 500], [460, 610]], [34, 90, 96, 62, 6], "#62e6bc"],
      [[[560, 110], [480, 170], [390, 250], [310, 370], [210, 410]], [30, 70, 66, 42, 4], "#7df0c6"],
      [[[630, 100], [600, 220], [610, 340], [570, 460], [590, 550]], [30, 60, 66, 42, 4], "#8ff5d2"],
      [[[690, 88], [724, 118], [700, 170], [694, 230], [668, 290]], [20, 40, 34, 20, 2], "#b4fbdc"],
    ];
    LOCKS.forEach(([spine, W, from], n) => {
      const q = spine.map(([px, py], i) => { const u = (i / 4) ** 1.5; return [px - u * b * (190 - 20 * n) + u * 12 * Math.sin(t * 7 + n + i), py - u * b * (170 - 18 * n) + u * 9 * Math.cos(t * 6 + n * 2 + i)]; });
      if (only) Q.line(q, W, only); else jelly(P, q, W, { from, to: "#e8538f", a: 0.6, seed: 40 + n, rim: RIM, inkW: 4, spec: n % 2 === 0 });
    });
    crown(Q, { t: t * 2, glow: only ? 0 : 0.8, drop: 16 + 46 * blow * Math.cos(t * 9), size: 1.05 });
    // the arm: up, then down and across at the glass
    const s = sweep, sh = [800, 480], el = [mix(960, 940, s), mix(330, 500, s)], wr = [mix(920, 1080, s), mix(120, 400, s)];
    const arm = tube([sh, el, wr], [150, 120, 92], true);
    Q.fill(arm, { ...cloth, col: "#8a76c8", col2: "#4a3488", grad: [...sh, ...wr], inkW: 7 });
    const d = [wr[0] - el[0], wr[1] - el[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l];
    Q.line([[wr[0] - u[0] * 40 - u[1] * 56, wr[1] - u[1] * 40 + u[0] * 56], [wr[0] - u[0] * 40 + u[1] * 56, wr[1] - u[1] * 40 - u[0] * 56]], [16, 16], "#f2b646");
    pointHand(Q, wr[0], wr[1], { s: 1.05, m: -1, a: Math.atan2(u[0], -u[1]), drop: false, t });
  });
}
