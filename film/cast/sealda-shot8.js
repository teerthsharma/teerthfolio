// Shot 8, 10.5 to 11.3 s: the flipper sinks, whips up past the lens and the hall bursts at 10.75. It is drawn here as one long stiff
// penguin's flipper, broad toward the lens: black on top, grey below with scale feathers, a plain cuff, the cloak dragged after it.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, hall, hash, LOOK, oval, THROWN } from "./sealda-kit.js";

const HOT = "#ff4a36", S = [455, 515], LONG = 450, ASIDE = 140; // ASIDE: the tall one stands clear of his own flipper
// the pose flung up; arm(k) turns it about the shoulder from hanging (0) to up (1), the tip arriving last
const arm = (k) => (x, y) => {
  const d = Math.hypot(x - S[0], y - S[1]) / 420, a = -(1 - k) * (2.1 + 0.55 * d), c = Math.cos(a), n = Math.sin(a), g = 0.76 + 0.36 * Math.min(1.2, k);
  return [S[0] + ((x - S[0]) * c - (y - S[1]) * n) * g, S[1] + ((x - S[0]) * n + (y - S[1]) * c) * g];
};
// u along the flipper from shoulder to tip, v across it: up to the leading edge (+), down to the trailing one (-). The tip sweeps back.
const at = (u, v = 0) => { const w = v - 74 * u * u + 30 * u; return [S[0] - 0.693 * LONG * u + 0.721 * w, S[1] - 0.721 * LONG * u - 0.693 * w]; };
const LEAD = [[0, 32], [0.2, 40], [0.45, 58], [0.68, 74], [0.86, 70], [0.97, 48]], TRAIL = [[0, 34], [0.2, 48], [0.45, 70], [0.68, 82], [0.86, 70], [0.97, 46]];
const wide = (u) => { const i = Math.max(1, TRAIL.findIndex(([x]) => x >= u)), [a, v] = TRAIL[i - 1], [b, w] = TRAIL[i]; return mix(v, w, ramp(a, b, u)); };
const WING = [...LEAD.map(([u, v]) => at(u, v)), at(1.04, 34), at(1.085, 4), at(1.07, -30), at(1.01, -52), ...Array.from({ length: 11 }, (_, i) => { const u = 0.9 - i * 0.068; return [at(u + 0.03, -wide(u + 0.03) - 11), [...at(u, -wide(u) + 3), 1]]; }).flat(), at(0.12, -40), at(0, -34)];
const along = (from, to, v, n = 9) => Array.from({ length: n }, (_, i) => at(mix(from, to, i / (n - 1)), v(mix(from, to, i / (n - 1)))));

function flipper(P, k) {
  P.with(arm(k), () => {
    P.fill(WING, { col: "#1a1622", col2: "#040309", grad: [...at(0.5, 44), ...at(0.5, -10)], hard: 0.35, ink: INK, inkW: 9 });
    const on = { clip: WING };
    P.fill([...along(-0.05, 1.1, (u) => -4 - 8 * u, 8), ...along(1.1, -0.05, () => -150, 4)], { ...on, col: "#716c82", col2: "#413d4f", grad: [...at(0.6, -6), ...at(0.55, -66)], hard: 0.3, tex: 0.2 });
    for (const row of [1, 0]) for (let i = 12; i >= 0; i--) {
      const u = 0.17 + 0.062 * i + row * 0.031, v = -wide(u) + 6 + 21 * row, lip = [at(u - 0.01, v + 12), at(u + 0.032, v + 8), at(u + 0.05, v - 1), at(u + 0.032, v - 9), at(u - 0.01, v - 11)];
      P.line(lip, [2, 5, 6, 5, 2], "#1c1828", on); P.line(lip.map(([x, y]) => [x + 3, y + 4]), [0, 2.4, 3, 2.4, 0], "#8b86a0", on);
    }
    P.line(along(0.6, 0.93, () => 32), [0, 17, 0], "#8d86a8", on);
    P.line(along(0.0, 1.03, (u) => (u > 0.98 ? 40 : mix(32, 74, smooth(0, 0.75, u)) - 22 * smooth(0.82, 1, u)), 14), [7, 13, 17, 17, 13, 5], HOT, on);
    P.line(along(0.45, 0.9, (u) => mix(54, 66, smooth(0.45, 0.75, u))), [0, 5, 6, 0], [2.4, 0.9, 0.6], on);
    const cuff = [at(0.19, 58), at(0.29, 64), at(0.3, -78), at(0.2, -72)].map((q) => [...q, 1]);
    P.fill(cuff, { ...on, col: "#6a6580", col2: "#1c1926", grad: [...at(0.25, 46), ...at(0.26, -56)], hard: 0.45, ink: INK, inkW: 8 });
    for (const u of [0.215, 0.29]) P.line([at(u, 52), at(u + 0.008, -68)], [5, 5], "#0b0912", on);
    P.line([at(0.19, 52), at(0.29, 58)], [12, 12], HOT, on);
  });
}
// the cloak hauled up after it, hanging in two big folds, the hem still lagging
function drape(P, k, t) {
  const a = arm(k), lag = 1 - ramp(0.1, 0.55, t), sw = 16 * Math.sin(t * 15) * (1 - t);
  const under = [0.66, 0.4, 0.14].map((u) => a(...at(u, -wide(u) + 20)));
  const [p, m, r] = under;
  const q = [[590, 430], [...a(...at(0.1, 20))], r, m, p, [p[0] - 34, p[1] + 110 + 80 * lag], [p[0] - 10 + sw, p[1] + 330 + 60 * lag, 1], [m[0] - 50, 640 + sw], [m[0] + 6 + sw, 740, 1], [r[0] - 20, 668], [500 - sw, 746, 1], [600, 690]];
  P.fill(q, { col: "#231d30", col2: "#05040b", grad: [520, 440, 300, 620], hard: 0.45, jag: 12, tex: 0.35, ink: INK, inkW: 7, rim: HOT, rimW: 8, rimDir: [-0.9, 0.2] });
  for (const [top, mid, end] of [[m, [m[0] - 40, m[1] + 150], [m[0] - 60 + sw, 700]], [r, [r[0] - 6, r[1] + 110], [r[0] - 4 + sw, 710]]]) {
    P.line([top, mid, end], [8, 62, 30], "#030207", { clip: q });
    P.line([top, mid, end].map(([x, y]) => [x + 42, y - 4]), [0, 24, 10], "#3d3350", { clip: q });
    P.line([top, mid, end].map(([x, y]) => [x + 56, y - 6]), [0, 7, 3], "#c22c2a", { clip: q, a1: 0.85 });
  }
}
// a thing thrown from behind him out past the lens: u its flight 0..1
function chunk(P, i, u, from, to) {
  const e = u * u * 0.75 + u * 0.25, x = mix(from[0], to[0], e), y = mix(from[1], to[1], e) + 90 * u * u, s = mix(0.25, 2.5, e), th = i * 2.1 + u * (i % 2 ? 3.4 : -2.8), c = Math.cos(th), n = Math.sin(th);
  const m = (pts, dx = 0, dy = 0) => pts.map(([a, b]) => [x + dx * s + (a * c - b * n) * s, y + dy * s + (a * n + b * c) * s, 1]);
  const [face, side, rim] = [["#3b3450", "#17121f", HOT], ["#c02454", "#420a22", "#ff8a9a"], ["#14786e", "#06292a", "#8affea"]][i % 3];
  const q = i % 3 ? Array.from({ length: 6 }, (_, j) => [58 * Math.cos(j * 1.047), 42 * Math.sin(j * 1.047)]) : [[-52, -34], [30, -48], [60, -6], [34, 40], [-40, 30]];
  if (u > 0.2) P.line([[mix(from[0], x, 0.7), mix(from[1], y, 0.7)], [x, y]], [0, 46 * s], rim, { add: 1, soft: 16 * s, a1: 0.22, wob: 0 });
  P.fill(m(q, 9, 20), { col: side, col2: "#030207", grad: [x, y, x, y + 70 * s], ink: INK, inkW: 6 });
  P.fill(m(q), { col: face, col2: side, grad: [x - 50 * s, y - 40 * s, x + 40 * s, y + 50 * s], hard: 0.6, tex: 0.4, ink: INK, inkW: 6, rim, rimW: 9 * s, rimDir: [-0.6, -0.8] });
  P.line(m([[-30, -6], [-4, 4], [6, 24], [30, 30]]), [0, 3.4 * s, 2 * s, 0], INK);
}

export function shot8(F, t) {
  const dip = smooth(0, 0.08, t) * (1 - smooth(0.08, 0.12, t)), pose = (u) => Math.min(1.02, outBack(ramp(0.09, 0.3, u))), k = pose(t) - 0.08 * dip + 0.012 * Math.sin(t * 40) * ramp(0.3, 0.4, t);
  const push = smooth(0, 0.8, t), b = t - (THROWN - 10.5), jolt = b >= 0 ? Math.exp(-b * 9) : 0;
  const cam = { x: mix(548, 584, push), y: mix(286, 250, push) + 8 * dip - 10 * jolt, zoom: mix(0.99, 1.09, push) + 0.06 * jolt, roll: 0.09 - 0.04 * jolt };
  const palm = arm(k)(...at(0.6));
  hall(F, 10.5 + t, { foe: 1, hor: 600, R: 320, win: [760, 220], broke: ramp(0.22, 0.3, t), cam });
  F.cels((P) => {
    if (b > 0.03) {
      // the window gives: white cracks, then rings of force leaving the flipper
      for (let i = 0; i < 9; i++) {
        const a = -3.1 + i * 0.72 + hash(i) * 0.3, pts = [0, 1, 2, 3, 4].map((j) => { const r = 130 * outCubic(b / 0.1) + j * (90 + 50 * hash(i + 4)) * outCubic(b / 0.1), o = j ? 46 * (hash(i * 9 + j) - 0.5) : 0; return [palm[0] + Math.cos(a) * r - Math.sin(a) * o, palm[1] + Math.sin(a) * r + Math.cos(a) * o, 1]; });
        P.line(pts, [0, 6, 3, 0], [1.1, 0.75, 0.95], { a1: 0.85 * (1 - ramp(0.2, 0.5, b)), wob: 0 });
      }
      for (const d of [0, 0.09, 0.2]) { const a = b - d; if (a > 0 && a < 0.3) { const r = 60 + 2400 * a; P.line([...oval(palm[0], palm[1], r, r * 0.78, 40), [palm[0] + r, palm[1]]], new Array(41).fill(30 * (1 - a / 0.3)), [1.5, 0.25, 0.2], { add: 0.7, soft: 8, wob: 0 }); } }
    }
    P.line([[916 + ASIDE, 452], [995 + ASIDE, 45]], [300, 260], [0.34, 0.01, 0.015], { add: 1, soft: 150, a1: 0.6, wob: 0 });
    debris(P, 10.5 + t, { from: [910, 210] });
    if (b >= 0) [[0, [380, 140], [-80, 260]], [1, [700, 100], [900, -90]], [2, [760, 420], [1330, 400]]].forEach(([i, f, to]) => chunk(P, i + 3, ramp(0.02 * i, 0.75 + 0.05 * i, b) * 0.62, f, to));
  }, cam);
  F.cels((P) => {
    P.with((x, y) => [x + ASIDE, y], () => vader(P, { t, saber: 1, breath: 1 + 0.6 * jolt, halo: 0.8 }));
    drape(P, k, t);
    if (t > 0.09 && t < 0.3) {
      for (const [d, a1] of [[0.07, 0.18], [0.035, 0.34]]) P.fill(WING.map((p) => arm(pose(t - d))(...p)), { col: "#3a1020", a1, soft: 6 });
      for (const [p, w, c] of [[at(1), 30, [2.2, 0.5, 0.35]], [at(0.8, -52), 18, [1.6, 0.2, 0.2]], [at(0.55, -60), 10, [2, 1.4, 1.3]]]) P.line([0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d) => arm(pose(t - d))(...p)), [w, w * 0.7, 0], c, { add: 0.5, soft: 3, wob: 0 });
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
