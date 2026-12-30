// Shot 8, 10.5 to 11.3 s: the wing sinks, whips up past the lens and the hall bursts at 10.75. The wing is drawn here, seen from
// below and foreshortened: leading bone, plated underside lit hot by his own blade, a gauntlet, and the cloak dragged after it.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, hall, hash, LOOK, oval, THROWN } from "./sealda-kit.js";

const HOT = "#ff4a36", S = [520, 400];
// the pose flung up; arm(k) turns it about the shoulder from hanging (0) to up (1), the tip arriving last
const arm = (k) => (x, y) => {
  const d = Math.hypot(x - S[0], y - S[1]) / 420, a = -(1 - k) * (2.1 + 0.55 * d), c = Math.cos(a), n = Math.sin(a), g = 0.76 + 0.36 * Math.min(1.2, k);
  return [S[0] + ((x - S[0]) * c - (y - S[1]) * n) * g, S[1] + ((x - S[0]) * n + (y - S[1]) * c) * g];
};
const WING = [[552, 366], [466, 282], [396, 170], [306, 76], [196, 26], [78, 12, 1], [186, 82], [66, 112, 1], [188, 152], [86, 214, 1], [210, 216], [146, 300, 1], [260, 282], [248, 366, 1], [332, 336], [404, 412], [500, 462]];

function flipper(P, k) {
  P.with(arm(k), () => {
    P.fill(WING, { col: "#2a2338", col2: "#07050f", grad: [300, 110, 420, 380], hard: 0.45, tex: 0.3, ink: INK, inkW: 9, rim: HOT, rimW: 13, rimDir: [0.7, -0.7] });
    const on = { clip: WING };
    // the pale underside, hot where the blade reaches it
    P.fill([[640, 470], [470, 320], [380, 200], [286, 116], [160, 70], [190, 100], [110, 118], [214, 158], [130, 204], [232, 212], [190, 270], [274, 258], [274, 318], [340, 306], [440, 400], [540, 500]], { ...on, col: "#9c3c44", col2: "#1d1230", grad: [230, 270, 480, 330], hard: 0.55, jag: 26, tex: 0.45 });
    for (const [a, b, c] of [[[90, 24], [200, 66], [330, 130]], [[82, 116], [190, 132], [300, 186]], [[100, 212], [200, 196], [318, 232]], [[156, 294], [238, 260], [344, 282]], [[254, 354], [300, 316], [384, 330]]]) { P.line([a, b, c], [0, 9, 4], "#0a0612", on); P.line([a, b, c].map(([x, y]) => [x + 6, y - 10]), [0, 6, 0], "#ff7a60", { ...on, a1: 0.85 }); }
    // rows of short stiff plumage, each a lit edge over its own shadow
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row + 1; i++) {
      const u = 0.3 + row * 0.13, w = (i + 0.5) / (row + 2), x = mix(mix(540, 210, u), mix(500, 140, u), w) + 8 * hash(row * 7 + i), y = mix(mix(390, 84, u), mix(470, 240, u), w);
      const q = [[x + 26, y - 26], [x - 8, y - 4], [x - 30, y + 22]];
      P.line(q.map(([a, b]) => [a + 7, b + 9]), [0, 12, 0], "#150a18", { ...on, a1: 0.75 }); P.line(q, [0, 4, 0], "#e86a5c", { ...on, a1: 0.8 - 0.1 * row });
    }
    for (let i = 0; i < 4; i++) { const u = i / 3, a = [mix(420, 528, u), mix(268, 392, u)], c = [[a[0] - 74, a[1] + 40], [a[0] - 14, a[1] + 26], [a[0] + 40, a[1] - 22]]; P.line(c, [4, 16, 8], "#0c0914", on); P.line(c.map(([x, y]) => [x + 5, y - 10]), [0, 5, 3], "#d8463c", { ...on, a1: 0.8 }); }
    // the bone along the leading edge, and two hard highlights riding it
    P.line([[566, 374], [486, 268], [406, 172], [322, 96], [232, 60], [170, 56]], [66, 58, 46, 34, 18, 0], "#0d0a18", on);
    P.line([[560, 350], [480, 250], [402, 158], [330, 96]], [0, 10, 12, 0], [2.2, 0.55, 0.4], on);
    P.line([[296, 74], [244, 52], [196, 50]], [0, 9, 0], [2.4, 1.6, 1.4], on);
    // his gauntlet: a segmented cuff across the wrist with three lamps
    const cuff = [[392, 112, 1], [452, 186, 1], [360, 286, 1], [286, 222, 1]];
    P.fill(cuff, { ...on, col: "#4a4458", col2: "#0b0914", grad: [430, 160, 320, 250], hard: 0.6, ink: INK, inkW: 7, rim: HOT, rimW: 10, rimDir: [0.8, -0.6] });
    for (const f of [0.3, 0.7]) P.line([[mix(392, 286, f), mix(112, 222, f)], [mix(452, 360, f), mix(186, 286, f)]], [6, 6], "#05040a", on);
    ["#ff4a3a", "#e8f4ff", "#ffb13a"].forEach((c, i) => { const x = 406 - 30 * i, y = 180 + 30 * i; P.fill(oval(x, y, 9, 9, 10), { col: c, ink: INK, inkW: 4, wob: 0 }); P.fill(oval(x, y, 24, 24, 12), { col: c, add: 1, a1: 0.5, soft: 16, wob: 0 }); });
  });
}
// the cloak hauled up after the arm, hem still lagging
function drape(P, k, t) {
  const at = arm(k), lag = 1 - ramp(0.1, 0.55, t), sw = 16 * Math.sin(t * 15) * (1 - t);
  const top = [[562, 420], [430, 396], [330, 316]].map((p) => at(...p));
  const q = [[600, 420], ...top, [top[2][0] - 70, top[2][1] + 120 + 80 * lag], [top[2][0] - 40 + sw, 560 + 60 * lag, 1], [330, 540 + sw], [330 + sw, 690 + 50 * lag, 1], [430, 630], [470 - sw, 746, 1], [580, 690]];
  P.fill(q, { col: "#1e1828", col2: "#04030a", grad: [520, 440, 340, 640], hard: 0.45, jag: 12, tex: 0.35, ink: INK, inkW: 7, rim: HOT, rimW: 11, rimDir: [-0.9, 0.2] });
  for (const [i, e] of [[0, [360, 660]], [1, [440, 690]], [2, [530, 710]]]) {
    const l = [top[Math.min(2, i)], [mix(top[i][0], e[0], 0.5) + 40, mix(top[i][1], e[1], 0.5)], e];
    P.line(l, [0, 30, 4], "#030207", { clip: q }); P.line(l.map(([x, y]) => [x + 22, y - 6]), [0, 8, 0], "#c22c2a", { clip: q, a1: 0.85 });
  }
}
// a thing thrown from behind him out past the lens: u its flight 0..1
function chunk(P, i, u, from, to) {
  const e = u * u * 0.75 + u * 0.25, x = mix(from[0], to[0], e), y = mix(from[1], to[1], e) + 90 * u * u, s = mix(0.25, 2.5, e), th = i * 2.1 + u * (i % 2 ? 3.4 : -2.8), c = Math.cos(th), n = Math.sin(th);
  const m = (pts, dx = 0, dy = 0) => pts.map(([a, b]) => [x + dx * s + (a * c - b * n) * s, y + dy * s + (a * n + b * c) * s, 1]);
  const [face, side, rim] = [["#3b3450", "#17121f", HOT], ["#c02454", "#420a22", "#ff8a9a"], ["#14786e", "#06292a", "#8affea"]][i % 3];
  // a floor hexagon in its own colour, or a slab of column
  const q = i % 3 ? Array.from({ length: 6 }, (_, j) => [58 * Math.cos(j * 1.047), 42 * Math.sin(j * 1.047)]) : [[-52, -34], [30, -48], [60, -6], [34, 40], [-40, 30]];
  if (u > 0.2) P.line([[mix(from[0], x, 0.7), mix(from[1], y, 0.7)], [x, y]], [0, 46 * s], rim, { add: 1, soft: 16 * s, a1: 0.22, wob: 0 });
  P.fill(m(q, 9, 20), { col: side, col2: "#030207", grad: [x, y, x, y + 70 * s], ink: INK, inkW: 6 });
  P.fill(m(q), { col: face, col2: side, grad: [x - 50 * s, y - 40 * s, x + 40 * s, y + 50 * s], hard: 0.6, tex: 0.4, ink: INK, inkW: 6, rim, rimW: 9 * s, rimDir: [-0.6, -0.8] });
  P.line(m([[-30, -6], [-4, 4], [6, 24], [30, 30]]), [0, 3.4 * s, 2 * s, 0], INK);
}

export function shot8(F, t) {
  const dip = smooth(0, 0.08, t) * (1 - smooth(0.08, 0.12, t)), pose = (u) => outBack(ramp(0.09, 0.3, u)), k = pose(t) - 0.08 * dip + 0.012 * Math.sin(t * 40) * ramp(0.3, 0.4, t);
  const push = smooth(0, 0.8, t), b = t - (THROWN - 10.5), jolt = b >= 0 ? Math.exp(-b * 9) : 0;
  const cam = { x: mix(548, 584, push), y: mix(286, 250, push) + 8 * dip - 10 * jolt, zoom: mix(0.99, 1.09, push) + 0.06 * jolt, roll: 0.09 - 0.04 * jolt };
  const palm = arm(k)(290, 200);
  hall(F, 10.5 + t, { foe: 1, hor: 600, R: 380, win: [640, 230], broke: ramp(0.22, 0.3, t), cam });
  F.cels((P) => {
    if (b > 0.03) {
      // the window gives: white cracks, then rings of force leaving the flipper
      for (let i = 0; i < 9; i++) {
        const a = -3.1 + i * 0.72 + hash(i) * 0.3, pts = [0, 1, 2, 3, 4].map((j) => { const r = 130 * outCubic(b / 0.1) + j * (90 + 50 * hash(i + 4)) * outCubic(b / 0.1), o = j ? 46 * (hash(i * 9 + j) - 0.5) : 0; return [palm[0] + Math.cos(a) * r - Math.sin(a) * o, palm[1] + Math.sin(a) * r + Math.cos(a) * o, 1]; });
        P.line(pts, [0, 6, 3, 0], [1.1, 0.75, 0.95], { a1: 0.85 * (1 - ramp(0.2, 0.5, b)), wob: 0 });
      }
      for (const d of [0, 0.09, 0.2]) { const a = b - d; if (a > 0 && a < 0.3) { const r = 60 + 2400 * a; P.line([...oval(palm[0], palm[1], r, r * 0.78, 40), [palm[0] + r, palm[1]]], new Array(41).fill(30 * (1 - a / 0.3)), [1.5, 0.25, 0.2], { add: 0.7, soft: 8, wob: 0 }); } }
    }
    P.line([[916, 452], [995, 45]], [300, 260], [0.34, 0.01, 0.015], { add: 1, soft: 150, a1: 0.6, wob: 0 });
    debris(P, 10.5 + t, { from: [800, 210] });
    if (b >= 0) [[0, [380, 140], [-80, 260]], [1, [700, 100], [900, -90]], [2, [760, 420], [1330, 400]]].forEach(([i, f, to]) => chunk(P, i + 3, ramp(0.02 * i, 0.75 + 0.05 * i, b) * 0.62, f, to));
  }, cam);
  F.cels((P) => {
    vader(P, { t, saber: 1, breath: 1 + 0.6 * jolt, halo: 1.15 });
    drape(P, k, t);
    // the swing itself: two ghosts and the arcs the tip cuts
    if (t > 0.09 && t < 0.3) {
      for (const [d, a1] of [[0.07, 0.18], [0.035, 0.34]]) P.fill(WING.map((p) => [...arm(pose(t - d))(p[0], p[1]), p[2] ?? 0]), { col: "#3a1020", a1, soft: 6 });
      for (const [p, w, c] of [[[152, 46], 30, [2.2, 0.5, 0.35]], [[120, 212], 18, [1.6, 0.2, 0.2]], [[252, 352], 10, [2, 1.4, 1.3]]]) P.line([0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d) => arm(pose(t - d))(...p)), [w, w * 0.7, 0], c, { add: 0.5, soft: 3, wob: 0 });
    }
    flipper(P, k);
    dust(P, t, [1.2, 0.3, 0.2], 40, 23);
  }, cam);
  F.cels((P) => {
    debris(P, 10.5 + t, { from: [240, 560], near: true, seed: 3 });
    // the pieces that nearly hit the lens
    if (b >= 0) [[0, [420, 330], [40, 700]], [1, [760, 130], [1200, 30]], [2, [800, 300], [1230, 600]]].forEach(([i, f, to]) => chunk(P, i, ramp(0.03 * i, 0.62 + 0.06 * i, b) * 0.86, f, to));
    for (let i = 0; i < 46; i++) {
      if (b < 0) break;
      const a = hash(i + 7) * 6.2832, r = (260 + 900 * hash(i + 19)) * outCubic(b / 0.6), x = palm[0] + Math.cos(a) * r, y = palm[1] + Math.sin(a) * r * 0.8 + 260 * b * b;
      P.line([[x, y], [x + Math.cos(a) * 60 * jolt + 3, y + Math.sin(a) * 60 * jolt + 3]], [3 + 9 * hash(i + 2) ** 2, 0], i % 3 ? [2.4, 0.9, 0.5] : [1.6, 2, 2.6], { wob: 0 });
    }
  }, cam);
  return { ...LOOK, bloom: 0.55, zoomBlur: 0.05 * Math.max(0, 1 - Math.abs(t - 0.29) * 8), zoomAt: [0.3, 0.68], flash: 0.11 * Math.max(0, 1 - Math.abs(t - 0.26) * 12), flashC: [1, 0.35, 0.25], fringe: 0.003 + 0.01 * jolt };
}
