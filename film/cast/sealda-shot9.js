// Shot 9, 11.3 to 12.1 s: Sealda lifts one flipper and everything stops in the air.
// A hand: the flipper large in front, palm in shadow, his calm face beyond it. It all hangs; then only the motes move.
import { mix } from "../painter.js";
import { hash, outBack, outCubic, ramp } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { turn } from "./seal-head.js";
import { bust } from "./sealda.js";
import { debris, dust, FREEZE, hall, lamp, LOOK, oval, place } from "./sealda-kit.js";

const STOP = FREEZE - 11.3, PALM = [406, 372];
const PIECES = [
  [190, 196, 2.0, 0.5, 0], [1130, 188, 1.7, -0.7, 1], [520, 128, 1.25, 1.2, 2], [1018, 112, 0.95, 0.3, 0], [112, 452, 1.5, -0.3, 1], [1196, 450, 2.3, 0.9, 0],
  [756, 118, 0.8, -1.1, 1], [352, 118, 0.7, 2.1, 0], [1188, 620, 1.5, -1.4, 2], [112, 640, 2.5, 1.7, 0], [636, 190, 0.55, 0.9, 2], [906, 168, 0.6, -0.4, 1],
];
const SHAPES = [
  [[-34, -62], [26, -70], [40, -10], [30, 52], [4, 74], [-28, 58], [-18, 6]],
  [[0, -52], [46, -26], [46, 26], [0, 52], [-46, 26], [-46, -26]],
  [[-48, -14], [8, -44], [52, 22], [-6, 16]],
];
// k: 1 in flight, 0 where it hangs; held: how far the green has taken it
function piece(P, [x, y, s, a, kind], i, k, held, tremble) {
  const dx = x - 640, dy = y - 330, far = Math.hypot(dx, dy), px = x - (dx / far) * 420 * k + tremble * (hash(i + 3) - 0.5), py = y - (dy / far) * 300 * k + tremble * (hash(i + 8) - 0.5);
  const sc = s * (1 - 0.55 * k), th = a + 3.6 * k * (i % 2 ? 1 : -1), c = Math.cos(th) * sc, n = Math.sin(th) * sc, at = ([u, v]) => [px + u * c - v * n, py + u * n + v * c, 1];
  const q = SHAPES[kind].map(at);
  if (k > 0.02) for (const j of [0, 2, 3]) P.line([q[j % q.length], [q[j % q.length][0] - (dx / far) * 340 * k, q[j % q.length][1] - (dy / far) * 250 * k]], [13 * sc * k + 2, 0], j ? "#8fc8e8" : "#ff6a4a", { a1: 0.75 });
  if (held > 0) {
    P.line([...q, q[0]], new Array(q.length + 1).fill(17 + 5 * sc), [0.1, 0.8, 0.3], { add: 1, soft: 13, a1: held, wob: 0 });
    P.line([...q, q[0]], new Array(q.length + 1).fill(9), [0.5, 2, 0.8], { a1: held, wob: 0 });
  }
  if (kind === 2) {
    P.fill(q, { col: [0.3, 0.65, 0.95], col2: [0.06, 0.16, 0.3], grad: [px - 40 * sc, py - 40 * sc, px + 40 * sc, py + 30 * sc], a1: 0.75, ink: "#dff4ff", inkW: 4 });
    P.line([at([-30, -16]), at([4, -34])], [2, 8 * sc], [2, 2.4, 2.8], { wob: 0 });
    return;
  }
  P.fill(q, { col: kind ? "#4a3f70" : "#5a5478", col2: "#0b0916", grad: [px - 40 * sc, py - 50 * sc, px + 40 * sc, py + 50 * sc], hard: 0.62, jag: 8, tex: 0.4, ink: INK, inkW: 4 + 2.4 * sc, rim: held > 0.3 ? "#9dffb4" : "#8fd8ff", rimW: 9 * sc, rimDir: [-dx / far, -dy / far] });
  if (kind) {
    const lid = SHAPES[1].map(([u, v]) => at([u * 0.66 - 6, v * 0.66 - 6]));
    P.fill(lid, { col: [["#d99a22", "#17a596", "#c22a5a", "#6a4ad0"][i % 4], "#140f2a"][0], col2: "#140f2a", grad: [px - 30 * sc, py - 36 * sc, px + 34 * sc, py + 40 * sc], hard: 0.4, ink: INK, inkW: 3 });
  } else {
    P.line([at([-8, -66]), at([-2, -8]), at([-12, 56])], [2, 7 * sc, 2], "#e8332a");
    P.line([at([16, -40]), at([8, 4]), at([20, 44])], [0, 5 * sc, 0], INK);
  }
  P.line([at([-30, -30]), at([-6, -48])], [0, 4 * sc, 0], "#e8f4ff", { a1: 0.7 });
}
// a seal's front flipper seen from the palm: five blunt finger ridges, the first the longest, a claw from each, shallow notches between
const TIPS = [[322, 176], [373, 188], [422, 209], [468, 236], [510, 270]];
const HAND = [[366, 660], [352, 560], [314, 484], [288, 380], [286, 280], [292, 212], [304, 178], [322, 164], [342, 176], [348, 212, 1],
  [356, 188], [373, 174], [392, 190], [398, 232, 1], [405, 210], [422, 196], [442, 212], [445, 256, 1], [452, 236], [468, 223], [488, 240],
  [490, 282, 1], [498, 266], [514, 258], [532, 276], [544, 336], [540, 430], [516, 508], [510, 570], [516, 660]];
const spread = (k) => (x, y) => [412 + (x - 412) * (1 + 0.1 * k * ramp(470, 250, y)), y - 3 * k * ramp(330, 180, y)];
function flipper(P, k) {
  P.with(spread(k), () => {
    P.fill(HAND, { col: "#48563a", col2: "#141d16", grad: [340, 240, 520, 580], hard: 0.4, tex: 0.3, ink: INK, inkW: 11 });
    const on = { clip: HAND };
    TIPS.forEach(([x, y], i) => {
      const base = [398 + 11 * i, 372 + 8 * i], mid = [mix(base[0], x, 0.55), mix(base[1], y, 0.55)];
      P.line([base, mid, [x, y + 18]], [6, 25, 30], "#59693f", on);
      P.line([base, mid, [x, y + 18]].map(([u, v]) => [u + 17, v + 3]), [0, 9, 7], "#111a10", on);
      P.line([base, mid, [x, y + 16]].map(([u, v]) => [u - 8, v]), [0, 4, 4], "#809256", on);
    });
    // the soft pad in the middle and the wrinkles at the wrist
    P.fill(oval(414, 418, 74, 62, 22), { clip: HAND, col: "#77795a", col2: "#414a34", grad: [390, 370, 450, 480], hard: 0.3, soft: 5 });
    P.line([[364, 398], [388, 370], [428, 362]], [0, 9, 0], "#a3a57e", on);
    for (let i = 0; i < 3; i++) { const l = [[336 + 14 * i, 508 + 25 * i], [420, 530 + 25 * i], [506 - 4 * i, 504 + 25 * i]]; P.line(l, [0, 9, 0], "#0e140e", on); P.line(l.map(([u, v]) => [u, v + 8]), [0, 4, 0], "#71824c", on); }
    // one hard green edge all the way round: the light is behind it
    P.line([...HAND, HAND[0]].map(([u, v]) => [u, v]), new Array(HAND.length + 1).fill(15), [0.35, 1.7, 0.55], { clip: HAND, wob: 0 });
    // short broad nails grown out of the ridges' ends, hooked a little inward: inked round the free end only
    TIPS.forEach(([x, y], i) => {
      const tx = x + (i === 4 ? 4 : 0), ty = y - 12, l = Math.hypot(tx - 398 - 11 * i, ty - 372 - 8 * i), dx = (tx - 398 - 11 * i) / l, dy = (ty - 372 - 8 * i) / l, in_ = (-dy * (412 - tx) + dx * (400 - ty) > 0 ? 1 : -1) * 4;
      const at = (u, v) => [tx + dx * u - dy * v, ty + dy * u + dx * v];
      const nail = [at(-12, -7), at(-2, -8.5), at(6, -6 + in_ * 0.6), at(10, in_), at(6, 6 + in_ * 0.6), at(-2, 8.5), at(-12, 7)];
      P.fill(nail, { col: "#5e3a20", col2: "#24130a", grad: [...at(-12, 0), ...at(10, 0)], hard: 0.3 });
      P.line(nail.slice(1, 6), [0, 4, 5, 4, 0], INK);
      P.line([at(-4, -3.5), at(3, -2)], [0, 3.6, 0], [0.55, 1.8, 0.7], { wob: 0 });
    });
    // the sleeve's cuff
    const cuff = [[322, 582], [380, 562], [430, 576], [482, 560], [544, 584], [574, 830, 1], [300, 830, 1]];
    P.fill(cuff, { col: "#8a6a47", col2: "#2f241e", grad: [330, 570, 540, 720], hard: 0.45, jag: 12, tex: 0.6, ink: INK, inkW: 8, rim: "#8dffa0", rimW: 11, rimDir: [-0.5, -0.86] });
    P.line([[318, 612], [430, 596], [550, 614]], [20, 24, 20], INK, { clip: cuff }); P.line([[318, 612], [430, 596], [550, 614]], [10, 14, 10], "#c49a62", { clip: cuff });
    for (const x of [376, 438, 496]) P.line([[x, 626], [x - 8, 700], [x - 4, 820]], [0, 12, 8], "#1a100c", { clip: cuff });
  });
}
const ring = (P, [x, y], R, w, col, o) => { const q = oval(x, y, R, R, 48); P.line([...q, q[0]], new Array(49).fill(w), col, { wob: 0, ...o }); };
export function shot9(F, t) {
  // b: the two frames in which it stops; past them nothing in the picture moves but the motes
  const a = t - STOP, held = Math.min(t, STOP), up = outBack(ramp(0.02, 0.3, t)), k = 1 - outCubic(ramp(0, STOP, t)) ** 0.8;
  const b = ramp(-0.02, 0.055, a), still = a > 0.06, jolt = a >= 0 && !still ? Math.exp(-a * 16) : 0;
  const cam = { x: 640, y: 360, zoom: mix(1.0, 1.04, b) + 0.04 * jolt, roll: mix(-0.055, -0.035, ramp(0, STOP, t)) };
  hall(F, 11.3 + held, { foe: 0.45, hor: 570, R: 420, win: [720, 270], broke: 1, cam });
  F.cels((P) => { debris(P, 11.3 + t, { from: [200, 230], k: 0.8 }); debris(P, 11.3 + t, { from: [1100, 160], k: 0.55, seed: 60 }); }, cam);
  const taken = () => b;
  const tremble = a >= 0 && !still ? 16 * Math.exp(-a * 9) : 0;
  F.cels((P) => PIECES.forEach((q, i) => q[2] < 1.4 && piece(P, q, i, k, taken(i), tremble)), cam);
  lamp(F, t, [820, 390], 230, 300, 0.45, [0.002, 0.004, 0.012], cam);
  F.cels((P) => { P.with(place(848, 414, 1.26, 602, 422), () => bust(P, { t: held, open: a > 0 ? 0.52 : 0.36, saber: false, stick: false, arm: false, droop: 14 * (1 - b) }, turn({ yaw: -0.3, pitch: 0.02, roll: 0.03 }))); }, cam);
  F.cels((P) => PIECES.forEach((q, i) => q[2] >= 1.4 && piece(P, q, i, k, taken(i), tremble)), cam);
  F.cels((P) => {
    P.fill(oval(PALM[0] + 10, PALM[1], 270, 280), { col: [0.02, 0.24, 0.09], add: 1, soft: 160, a1: up * (0.5 + 0.5 * ramp(STOP - 0.1, STOP, t)), wob: 0 });
    P.with((x, y) => [x - 20, y + 360 * (1 - up)], () => flipper(P, b));
    if (a < 0 && t > 0.14) for (let i = 0; i < 2; i++) { const u = (t * 5 + i * 0.5) % 1; ring(P, PALM, 40 + 190 * (1 - u), 7 * u, [0.6, 2, 0.8], { a1: u }); }
    if (a >= 0) {
      if (!still) for (const [lag, w] of [[0, 26], [0.03, 11]]) if (a > lag) ring(P, PALM, 1300 * outCubic((a - lag) / 0.2), w, [0.6, 2.2, 0.9]);
      for (let i = 0; i < 34; i++) {
        const x = 1280 * hash(i + 71), y = 90 + 520 * hash(i + 13), d = Math.hypot(x - PALM[0], y - PALM[1]); if (d < 190) continue;
        const r = (4 + 13 * hash(i + 5) ** 2) * b;
        P.fill(Array.from({ length: 8 }, (_, j) => { const u = (j / 8) * 6.2832 + i, s = j % 2 ? r * 0.22 : r; return [x + s * Math.cos(u), y + s * Math.sin(u), 1]; }), { col: i % 3 ? [1.4, 2.6, 1.6] : [2.8, 1.5, 0.7], wob: 0 });
      }
    }
    dust(P, t, [0.6, 1.6, 0.8], 50, 29);
  }, cam);
  return { ...LOOK, bloom: 0.55 + 0.25 * jolt, sat: 1.08 - 0.22 * b, flash: still ? 0 : 0.17 * Math.max(0, 1 - Math.abs(a - 0.02) * 16), flashC: [0.6, 1, 0.7], zoomBlur: a < 0 ? 0.035 * k : 0 };
}
