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
  const nod = (px, py) => [650 + (px - 650) * c - (py - 390) * sq * sn, 364 + (px - 650) * sn + (py - 390) * sq * c];
  Q.with(place(x, y + 1055 * k, k), () => {
    // the coat's back and its blown hem
    const coat = [[520, 370], [760, 380], [880, 470], [900, 620], [850, 860], [930 - 60 * b, 1120 - 40 * b], [780, 1060], [640 - 60 * b, 1180], [470 - 90 * b, 1080 - 40 * b], [250 - 190 * b, 1150 - 220 * b, 1], [330 - 60 * b, 900 - 60 * b], [390, 600], [420, 450]];
    Q.fill(coat, cloth);
    for (const l of [[[650, 450], [640, 700], [600 - 40 * b, 1000]], [[760, 520], [790, 760], [860, 1000]], [[480, 620], [440, 860], [360 - 100 * b, 1060 - 140 * b]]]) Q.line(l, [0, 9, 0], "#8f7ec2", { clip: coat });
    Q.line([[470, 480], [580, 640], [740, 760], [880, 800]], [30, 30, 30, 30], INK, { clip: coat });
    Q.line([[470, 480], [580, 640], [740, 760], [880, 800]], [22, 22, 22, 22], "#8c3f66", { clip: coat });
    Q.line([[466, 470], [578, 630], [740, 749], [880, 789]], [4, 4, 4, 4], "#d9739a", { clip: coat });
    // the neck, out of the collar to the skull, so the head stands clear of the shoulders
    const neck = [[540, 250, 1], [700, 290], [752, 320], [748, 370], [776, 470, 1], [484, 470, 1], [522, 380]];
    Q.fill(neck.map((p) => (p[1] > 440 ? p : [...nod(p[0], p[1]), p[2]])), { col: "#f7efe9", col2: "#d5cbe2", grad: [760, 360, 520, 420], shade: "#b8a8d8", shadeW: 30, ink: INK, inkW: 6, rim: "#fff6d8", rimW: 10, rimDir: [0.95, -0.3] });
    // the collar, open and low enough to show it
    const collar = [[446, 420], [496, 384, 1], [566, 430], [640, 442], [716, 424], [774, 388, 1], [816, 432], [878, 494, 1], [786, 486], [700, 532], [640, 556, 1], [566, 520], [470, 536], [424, 492, 1]];
    Q.fill(collar, { ...cloth, col: "#fbf7ff", col2: "#e2d8f6", shadeW: 26, inkW: 6, rimW: 8 });
    Q.line([[496, 400], [452, 430], [436, 488], [474, 522], [566, 506], [640, 538], [698, 516], [786, 470], [860, 482], [806, 420], [774, 404]].map((p) => [p[0], p[1], 1]), [6, 8, 9, 9, 8, 9, 8, 9, 8, 7, 5], "#f2b646", { clip: collar });
    Q.line([[640, 444], [636, 496], [640, 540]], [0, 4, 3], "#8f7ec2", { clip: collar });
    Q.with(nod, () => {
      // the lower jaw, dropped when it calls out
      if (gape > 0.05) {
        Q.fill([[776, 296], [852, 306 + 30 * gape], [838, 324 + 30 * gape], [796, 340 + 14 * gape], [748, 332]], { col: "#f7efe9", col2: "#d5cbe2", grad: [850, 320, 760, 340], ink: INK, inkW: 5 });
        const m = [[780, 290, 1], [866, 292, 1], [850, 308 + 28 * gape], [814, 312 + 14 * gape]];
        Q.fill(m, { col: "#6a1440", ink: INK, inkW: 5 });
        Q.fill(ring(836, 312 + 26 * gape, 24, 7 + 8 * gape, 10), { clip: m, col: "#ff7596" });
      }
      // a seal's skull in three-quarter: a domed brow, a dip, then a full round muzzle
      const skull = [[512, 240], [520, 164], [566, 110], [642, 88], [716, 100], [764, 140], [782, 184], [792, 214], [822, 224], [856, 234], [878, 260], [880, 286], [866, 302, 1], [820, 298], [792, 306], [766, 332], [706, 356], [626, 362], [552, 336], [518, 292]];
      Q.fill(skull, { col: "#f7efe9", col2: "#d5cbe2", grad: [780, 220, 540, 330], shade: "#b8a8d8", shadeW: 34, ink: INK, inkW: 6, rim: "#fff6d8", rimW: 14, rimDir: [0.95, -0.3] });
      for (const [px, py] of [[574, 330], [604, 346], [640, 350]]) Q.line([[px + 8, py - 14], [px, py], [px - 12, py + 8]], [0, 5, 0], "#b8a8d8");
      // the muzzle: the near whisker pad, a flat nose set into its top, the lip under it
      const pad = [[794, 250], [826, 232], [860, 244], [878, 270], [872, 296], [838, 302], [804, 298], [784, 276]];
      Q.fill(pad, { clip: skull, col: "#fffaf5" });
      Q.line([[816, 238], [790, 256], [784, 280], [800, 298]], [0, 4, 4.5, 0], "#8d77a8");
      Q.fill([[838, 232, 1], [862, 236], [879, 250], [874, 262], [862, 268, 1], [848, 256], [836, 244]], { col: "#453a54", ink: INK, inkW: 4 });
      Q.line([[846, 240], [858, 239], [868, 244]], [0, 4, 0], "#ffffff");
      for (const [px, py] of [[816, 270], [832, 264], [830, 282], [846, 276], [814, 286]]) Q.fill(ring(px, py, 3.2, 3.2, 6), { col: "#6a5488" });
      Q.line([[862, 268], [864, 284], [858, 296]], [3.5, 3, 0], INK);
      if (gape <= 0.05) Q.line([[866, 300], [846, 312], [822, 306], [800, 312], [784, 298]], [0, 4, 5, 4.5, 0], INK);
      else Q.fill([[838, 297, 1], [830, 312, 1], [822, 298, 1]], { col: "#ffffff", ink: INK, inkW: 2 });
      for (const [dy, l, drop] of [[0, 70, -2], [12, 64, 20], [22, 46, 36]]) for (const [w, col] of [[6, INK], [3, "#fff6ee"]]) Q.line([[842, 274 + dy * 0.6], [876, 272 + dy], [842 + l, 272 + drop]], [w, w * 0.7, 0], col);
      // one eye, round and dark-rimmed, mostly iris
      const eye = [[718, 222], [726, 196], [750, 188], [772, 198], [780, 222], [768, 244], [744, 250], [724, 240]];
      Q.fill(eye, { col: "#fffafc", ink: INK, inkW: 5 });
      Q.fill(ring(756, 222, 23, 30, 18), { col: "#5c1640", col2: "#ffa080", grad: [756, 200, 756, 250], ink: "#3a0a2a", inkW: 3, clip: eye });
      Q.fill(ring(760, 224, 8, 13, 10), { col: "#2a0822", clip: eye });
      Q.fill(ring(748, 208, 9, 10, 8), { col: "#ffffff" });
      Q.fill(ring(764, 238, 4, 4, 6), { col: "#ffffff" });
      Q.line([[706, 222], [720, 198], [746, 184], [772, 192], [784, 212]], [0, 9, 14, 8, 0], INK);
      Q.line([[716, 208], [702, 204], [692, 194]], [8, 5, 0], INK);
      Q.line([[722, 164], [750, 158], [776, 174]], [0, 8, 3], INK);
      if (glow > 1) Q.fill(ring(752, 224, 62, 54, 16), { col: "#ff9a5a", a1: 0.3 * (glow - 1), add: 1, soft: 36 });
      Q.fill(ring(742, 278, 30, 16, 12), { col: "#ff6fa4", a1: 0.6, soft: 10 });
      for (let i = 0; i < 3; i++) Q.line([[728 + i * 12, 286], [738 + i * 12, 270]], [0, 3, 0], "#d93f74");
      // hair in the front view's opal, gathered into a few broad masses thrown away from the glass
      const thrown = (u, i) => [-u * b * 150 + u * 10 * Math.sin(t * 7 + i), -u * b * 120 + u * 8 * Math.cos(t * 6 + i * 2)];
      const mass = [[640, 90], [560, 102], [500, 160], [476, 250], [446, 350], [380, 430], [290, 470, 1], [384, 478], [340, 566, 1], [446, 512], [446, 610, 1], [526, 510], [552, 420], [610, 340], [660, 200]]
        .map(([px, py, c], i) => { const [dx, dy] = thrown(Math.min(1, Math.max(0, (py - 120) / 420)) ** 1.5, i); return [px + dx, py + dy, c]; });
      if (only) Q.fill(mass, { col: only });
      else Q.fill(mass, { col: "#5fe3b8", col2: "#e8709f", grad: [640, 130, 420, 540], hard: 0.6, jag: 26, ink: INK, inkW: 5, shade: "#6b3f9e", shadeA: 0.5, shadeW: 34, rim: "#f4fffb", rimW: 10, rimDir: [0.3, -0.9] });
      const dome = [[504, 270], [500, 180], [540, 112], [620, 78], [702, 82], [760, 112], [790, 160], [756, 150], [738, 176], [716, 142], [682, 154], [668, 200], [662, 262], [626, 318], [552, 326]];
      Q.fill(dome, { col: "#b6fadd", col2: "#72dfc2", grad: [640, 90, 600, 300], hard: 0.4, jag: 24, ink: INK, inkW: 5, shade: "#8556b8", shadeA: 0.4, shadeW: 30, rim: "#f4fffb", rimW: 12, rimDir: [0.4, -0.9] });
      const LOCKS = [
        [[[590, 108], [516, 180], [474, 292], [414, 384], [346, 424]], [44, 96, 84, 52, 4], "#62e6bc", b],
        [[[634, 106], [590, 200], [580, 312], [540, 404], [536, 494]], [40, 82, 68, 42, 4], "#8ff5d2", b],
        [[[660, 100], [668, 190], [690, 270], [672, 344], [692, 406]], [26, 50, 40, 26, 4], "#b4fbdc", b * 0.3],
        [[[650, 88], [712, 96], [758, 128], [772, 164], [800, 190]], [30, 52, 42, 24, 3], "#c6ffe4", b * 0.2],
      ];
      LOCKS.forEach(([spine, W, from, bb], n) => {
        const q = spine.map(([px, py], i) => { const u = (i / 4) ** 1.5; return [px - u * bb * 150 + u * 10 * Math.sin(t * 7 + n + i), py - u * bb * 120 + u * 8 * Math.cos(t * 6 + n * 2 + i)]; });
        if (only) return Q.line(q, W, only);
        jelly(Q, q, W, { from, to: "#e8538f", a: 0.8, seed: 40 + n, inkW: 4.5, spec: n % 2 === 0 });
      });
      for (const [p, z] of [[[542, 148], [592, 108]], [[612, 100], [632, 96]], [[696, 96], [736, 114]]]) Q.line([p, [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2 - 5], z], [0, 10, 0], "#ffffff");
      crown(Q, { t: t * 2, glow: only ? 0 : 0.8, drop: 16 + 46 * blow * Math.cos(t * 9), size: 1.05 });
    });
    // the arm: an upper arm, an elbow, a tapered forearm; up, then down and across at the glass
    const s = sweep, sh = [756, 540], elAt = (v) => [mix(1010, 962, v), mix(420, 536, v)], wrAt = (v) => [mix(940, 1090, v), mix(196, 420, v)];
    const el = elAt(s), wr = wrAt(s);
    if (o.smear !== undefined && !only) { // the chop: one thin arc along the fingertip's path, ending at the finger
      const arc = Array.from({ length: 12 }, (_, i) => { const v = mix(o.smear, s, i / 11), e = elAt(v), w = wrAt(v), l = Math.hypot(w[0] - e[0], w[1] - e[1]), r = 175 + 50 * Math.sin((i / 11) * 3.14); return [w[0] + ((w[0] - e[0]) / l) * r, w[1] + ((w[1] - e[1]) / l) * r]; });
      Q.line(arc, [0, 10, 26, 34, 8], "#74f0c2");
      Q.line(arc, [0, 4, 12, 17, 4], "#fffbe6");
    }
    // a full shoulder, a break at the elbow, a forearm narrowing to the cuff
    const upper = tube([sh, el], [150, 100], true), fore = tube([el, wr], [108, 64], true), at = (k) => [mix(wr[0], el[0], k), mix(wr[1], el[1], k)];
    const sleeve = { ...cloth, col2: "#c4b6e8", inkW: 7 };
    Q.fill(upper, { ...sleeve, grad: [...sh, ...el] });
    Q.fill(fore, { ...sleeve, grad: [...el, ...wr] });
    for (const k of [-1, 1]) Q.line([[el[0] - 36, el[1] + k * 8 - 6], [el[0] - 4, el[1] + k * 18], [el[0] + 22, el[1] + k * 28 - 8]], [0, 6, 0], "#8f7ec2", { clip: fore });
    const cuff = tube([at(0.34), at(0.02)], [80, 90]);
    Q.fill(cuff, { ...sleeve, col: "#efe8ff", grad: [...at(0.34), ...at(0)] });
    Q.line([tube([at(0.3), at(0.1)], [84, 88])[0], tube([at(0.3), at(0.1)], [84, 88]).at(-1)], [10, 10], "#f2b646", { clip: cuff });
    const d = [wr[0] - el[0], wr[1] - el[1]], l = Math.hypot(...d);
    pointHand(Q, wr[0], wr[1], { s: 1.05, m: -1, a: Math.atan2(d[0] / l, -d[1] / l), drop: false, t });
  });
}
