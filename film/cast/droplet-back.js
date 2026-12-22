// Droplet from behind the shoulder, for the strike: large, back-lit, three-quarter, the arm chopping down at the glass.
import { mix } from "../painter.js";
import { jelly, place } from "./droplet.js";
import { pointHand, tube } from "./droplet-body.js";
import { crown, INK, ring } from "./droplet-drops.js";

const RIM = "#ffe9a0";
const cloth = { col: "#f4f0ff", col2: "#d6caf2", grad: [640, 360, 640, 1000], shade: "#b8a8e0", shadeW: 46, ink: INK, inkW: 6, rim: RIM, rimW: 13, rimDir: [0.9, -0.45] };

// every part in one colour: the figure as a cut-out
function flat(P, col) {
  const q = Object.create(P);
  q.fill = (pts, o = {}) => (o.add || o.soft ? null : P.fill.call(q, pts, { ...o, col, col2: undefined, shade: undefined, rim: undefined, ink: col, a1: 1 }));
  q.line = (pts, w, _, o = {}) => (o.add || o.soft ? null : P.line.call(q, pts, w, col, { ...o, a1: 1 }));
  q.put = (pts) => P.put(pts);
  return q;
}

// x, y: the head's centre on the sheet; k: size. sweep < 0 (wound back) .. 0 (arm high) .. 1 (pointing at the glass); blow: hair and coat thrown back; tilt: the head's nod; gape: the mouth
export function shoulder(P, o = {}) {
  const { x = 300, y = 330, k = 0.75, sweep = 0, blow = 0, tilt = 0, gape = 0, t = 0, only = null, glow = 1 } = o;
  const Q = only ? flat(P, only) : P, b = blow + 0.12 * Math.sin(t * 5);
  const c = Math.cos(tilt), sn = Math.sin(tilt), sq = 1 - 0.3 * Math.abs(tilt);
  const nod = (px, py) => [650 + (px - 650) * c - (py - 390) * sq * sn, 390 + (px - 650) * sn + (py - 390) * sq * c];
  Q.with(place(x, y + 1055 * k, k), () => {
    // the coat's back and its blown hem
    const coat = [[520, 370], [760, 380], [880, 470], [900, 620], [850, 860], [930 - 60 * b, 1120 - 40 * b], [780, 1060], [640 - 60 * b, 1180], [470 - 90 * b, 1080 - 40 * b], [250 - 190 * b, 1150 - 220 * b, 1], [330 - 60 * b, 900 - 60 * b], [390, 600], [420, 450]];
    Q.fill(coat, cloth);
    for (const l of [[[650, 450], [640, 700], [600 - 40 * b, 1000]], [[760, 520], [790, 760], [860, 1000]], [[480, 620], [440, 860], [360 - 100 * b, 1060 - 140 * b]]]) Q.line(l, [0, 9, 0], "#8f7ec2", { clip: coat });
    Q.line([[470, 480], [580, 640], [740, 760], [880, 800]], [30, 30, 30, 30], INK, { clip: coat });
    Q.line([[470, 480], [580, 640], [740, 760], [880, 800]], [22, 22, 22, 22], "#8c3f66", { clip: coat });
    Q.line([[466, 470], [578, 630], [740, 749], [880, 789]], [4, 4, 4, 4], "#d9739a", { clip: coat });
    Q.with(nod, () => {
      // the far whisker pad, behind the cheek
      Q.fill(ring(818, 280, 20, 18, 12), { col: "#d5cbe2", ink: INK, inkW: 4 });
      // a round seal skull seen from behind the cheek: a short blunt muzzle
      const skull = [[500, 250], [506, 170], [556, 112], [638, 90], [722, 108], [780, 158], [798, 214], [804, 244], [830, 256], [839, 278], [832, 302], [808, 314], [778, 318], [742, 350], [680, 374], [600, 372], [530, 332]];
      Q.fill(skull, { col: "#f7efe9", col2: "#d5cbe2", grad: [780, 220, 540, 330], shade: "#b8a8d8", shadeW: 34, ink: INK, inkW: 6, rim: "#fff6d8", rimW: 14, rimDir: [0.95, -0.3] });
      Q.fill(ring(800, 291, 39, 30, 18), { col: "#fffaf5", ink: "#8d77a8", inkW: 4 });
      for (const [dx, dy] of [[-16, -7], [2, -10], [-6, 9], [15, 4], [-19, 9]]) Q.fill(ring(802 + dx, 291 + dy, 3.4, 3.4, 6), { col: "#8d77a8" });
      for (const [dy, l] of [[-8, 116], [12, 112], [32, 84]]) for (const [w, col] of [[9, INK], [4.5, "#fff6ee"]]) Q.line([[810, 290 + dy * 0.5], [866, 282 + dy], [822 + l, 294 + dy * 2.2]], [w, w * 0.7, 0], col);
      Q.fill([[810, 250], [832, 244], [848, 256], [838, 274], [820, 270]], { col: "#453a54", ink: INK, inkW: 4 });
      Q.fill(ring(829, 252, 6, 4, 8), { col: "#ffffff" });
      if (gape > 0.05) {
        const m = [[778, 312, 1], [800, 316], [822, 308, 1], [812, 312 + 34 * gape], [794, 316 + 36 * gape]];
        Q.fill(m, { col: "#6a1440", ink: INK, inkW: 5 });
        Q.fill([[806, 311, 1], [801, 326, 1], [794, 314, 1]], { clip: m, col: "#ffffff" });
      } else Q.line([[776, 312], [794, 320], [812, 312]], [0, 5, 0], INK);
      // the one eye we see, big and rose-gold like the front
      const eye = ring(750, 222, 33, 37, 20);
      Q.fill(eye, { col: "#fffafc", ink: INK, inkW: 4 });
      Q.fill(ring(758, 225, 25, 31, 18), { col: "#5c1640", col2: "#ffa080", grad: [758, 204, 758, 254], ink: "#3a0a2a", inkW: 3, clip: eye });
      Q.fill(ring(760, 228, 8, 13, 10), { col: "#2a0822" });
      Q.fill(ring(748, 208, 10, 10, 8), { col: "#ffffff" });
      Q.fill(ring(768, 242, 4, 4, 6), { col: "#ffffff" });
      Q.line([[710, 214], [726, 190], [752, 182], [778, 192], [790, 208]], [0, 8, 13, 9, 0], INK);
      Q.line([[716, 208], [704, 200], [698, 188]], [8, 5, 0], INK);
      Q.line([[724, 164], [752, 154], [786, 170]], [0, 8, 2], INK);
      if (glow > 1) Q.fill(ring(752, 224, 62, 54, 16), { col: "#ff9a5a", a1: 0.3 * (glow - 1), add: 1, soft: 36 });
      Q.fill(ring(742, 278, 28, 16, 12), { col: "#ff6fa4", a1: 0.6, soft: 10 });
    });
    // the big collar standing behind the neck, edged in gold
    const collar = [[446, 392], [500, 340, 1], [566, 386], [640, 398], [716, 378], [772, 336, 1], [812, 390], [878, 470, 1], [786, 460], [700, 516], [640, 540, 1], [566, 502], [470, 520], [424, 470, 1]];
    Q.fill(collar, { ...cloth, col: "#fbf7ff", col2: "#e2d8f6", shadeW: 26, inkW: 6, rimW: 8 });
    Q.line([[500, 356], [452, 404], [436, 466], [474, 504], [566, 488], [640, 522], [698, 500], [786, 446], [860, 460], [804, 394], [772, 354]].map((p) => [p[0], p[1], 1]), [6, 8, 9, 9, 8, 9, 8, 9, 8, 7, 5], "#f2b646", { clip: collar });
    Q.line([[640, 400], [636, 460], [640, 524]], [0, 4, 3], "#8f7ec2", { clip: collar });
    Q.with(nod, () => {
      // hair: the back of the head, the same opal jelly as the front, thrown away from the glass
      const dome = [[492, 300], [486, 196], [528, 114], [610, 72], [700, 76], [766, 116], [798, 178], [764, 156], [742, 170], [712, 150], [690, 196], [694, 286], [662, 352], [600, 376], [528, 346]];
      Q.fill(dome, { col: "#b6fadd", col2: "#e8709f", grad: [700, 90, 520, 380], hard: 0.5, jag: 24, ink: INK, inkW: 5, shade: "#8556b8", shadeA: 0.45, shadeW: 30, rim: "#f4fffb", rimW: 12, rimDir: [0.4, -0.9] });
      const LOCKS = [
        [[[580, 96], [480, 190], [420, 330], [370, 470], [300, 560]], [26, 62, 60, 39, 4], "#56ddb2"],
        [[[612, 92], [540, 220], [520, 360], [462, 500], [462, 610]], [22, 58, 62, 40, 4], "#62e6bc"],
        [[[560, 108], [478, 168], [390, 250], [310, 370], [210, 410]], [20, 46, 43, 27, 3], "#7df0c6"],
        [[[634, 96], [602, 220], [612, 340], [572, 460], [592, 556]], [20, 39, 43, 27, 3], "#8ff5d2"],
        [[[540, 130], [500, 250], [460, 330], [380, 390], [330, 450]], [18, 36, 34, 22, 3], "#9df5d0"],
        [[[660, 90], [640, 180], [662, 270], [638, 370], [658, 440]], [16, 34, 30, 20, 3], "#b4fbdc"],
        [[[690, 82], [742, 96], [786, 140], [794, 180], [816, 204]], [18, 32, 24, 14, 2], "#c6ffe4"],
        [[[680, 84], [704, 118], [700, 158], [712, 176], [704, 200]], [16, 28, 22, 13, 2], "#b4fbdc"],
      ];
      LOCKS.forEach(([spine, W, from], n) => {
        const front = n > 5, bb = front ? b * 0.25 : b;
        const q = spine.map(([px, py], i) => { const u = (i / 4) ** 1.5; return [px - u * bb * (190 - 20 * n) + u * 12 * Math.sin(t * 7 + n + i), py - u * bb * (170 - 16 * n) + u * 9 * Math.cos(t * 6 + n * 2 + i)]; });
        if (only) return Q.line(q, W, only);
        jelly(Q, q, W, { from, to: "#e8538f", a: 0.62, seed: 40 + n, inkW: 4, spec: n % 2 === 0 });
        // a break down the lock, so it reads as strands
        Q.line(q.slice(1).map(([px, py]) => [px + 7, py + 3]), [0, 3.4, 0], "#6b3f9e", { a1: 0.75 });
      });
      for (const [a, z] of [[[542, 140], [592, 104]], [[612, 96], [628, 92]], [[694, 92], [736, 112]]]) Q.line([a, [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2 - 5], z], [0, 10, 0], "#ffffff");
      crown(Q, { t: t * 2, glow: only ? 0 : 0.8, drop: 16 + 46 * blow * Math.cos(t * 9), size: 1.05 });
    });
    // the arm: up, then down and across at the glass
    const s = sweep, sh = [800, 480], el = [mix(960, 940, s), mix(330, 500, s)], wr = [mix(920, 1080, s), mix(120, 400, s)];
    const arm = tube([sh, el, wr], [150, 120, 92], true);
    Q.fill(arm, { ...cloth, col2: "#c4b6e8", grad: [...sh, ...wr], inkW: 7 });
    for (const d of [-1, 0, 1]) Q.line([[el[0] - 46 + d * 12, el[1] + d * 26], [el[0] + d * 10, el[1] + d * 8], [el[0] + 40, el[1] - 22 + d * 18]], [0, 5, 0], "#8f7ec2", { clip: arm });
    const d = [wr[0] - el[0], wr[1] - el[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l];
    Q.line([[wr[0] - u[0] * 40 - u[1] * 56, wr[1] - u[1] * 40 + u[0] * 56], [wr[0] - u[0] * 40 + u[1] * 56, wr[1] - u[1] * 40 - u[0] * 56]], [20, 20], "#f2b646");
    pointHand(Q, wr[0], wr[1], { s: 1.05, m: -1, a: Math.atan2(u[0], -u[1]), drop: false, t });
  });
}
