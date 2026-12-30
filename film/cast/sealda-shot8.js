// Shot 8, 10.5 to 11.3 s: the flipper sinks, whips up past the lens and the hall bursts at 10.75. It is drawn here as one long stiff
// curved penguin's flipper out of the shoulder: black along the leading edge, grey below with soft feathers, the cloak off its back.
import { mix } from "../painter.js";
import { outBack, outCubic, ramp, smooth } from "../fx.js";
import { INK } from "./instinct-seal.js";
import { vader } from "./sealda-enemy.js";
import { debris, dust, hall, hash, LOOK, oval, THROWN } from "./sealda-kit.js";

const HOT = "#ff4a36", S = [440, 520], LONG = 500, ASIDE = 165; // ASIDE: the tall one stands clear of his own flipper
// the pose flung up; arm(k) turns it about the shoulder from hanging (0) to up (1), the tip arriving last
const arm = (k) => (x, y) => {
  const d = Math.hypot(x - S[0], y - S[1]) / 420, a = -(1 - k) * (2.1 + 0.55 * d), c = Math.cos(a), n = Math.sin(a), g = 0.76 + 0.36 * Math.min(1.2, k);
  return [S[0] + ((x - S[0]) * c - (y - S[1]) * n) * g, S[1] + ((x - S[0]) * n + (y - S[1]) * c) * g];
};
// u along the flipper from shoulder to tip, v across it: up to the leading edge (+). It bends back 25 degrees at a third.
const lean = (u) => 0.56 + 0.44 * smooth(0.18, 0.5, u);
const at = (u, v = 0) => {
  let x = S[0], y = S[1];
  for (let i = 0; i < 20; i++) { const a = lean((u * (i + 0.5)) / 20); x -= (Math.sin(a) * LONG * u) / 20; y -= (Math.cos(a) * LONG * u) / 20; }
  return [x + Math.cos(lean(u)) * v, y - Math.sin(lean(u)) * v];
};
const half = (u) => (85 - 40 * Math.max(0, Math.min(0.9, u)) ** 1.4) * Math.sqrt(1 - (Math.max(0, u - 0.9) / 0.17) ** 2);
const US = [-0.24, -0.12, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.88, 0.94, 0.99, 1.03, 1.055];
const WING = [...US.map((u) => at(u, half(u))), at(1.072), ...[...US].reverse().map((u) => at(u, -half(u)))];
const along = (from, to, v, n = 12) => Array.from({ length: n }, (_, i) => at(mix(from, to, i / (n - 1)), v(mix(from, to, i / (n - 1)))));

function flipper(P, k) {
  P.with(arm(k), () => {
    P.fill(WING, { col: "#1a1622", col2: "#040309", grad: [...at(0.5, 66), ...at(0.5, 6)], hard: 0.35, ink: INK, inkW: 9 });
    const on = { clip: WING };
    P.fill([...along(-0.24, 1.06, (u) => 0.16 * half(Math.min(1.05, u))), ...along(1.1, -0.24, () => -150, 5)], { ...on, col: "#4a4658", col2: "#716c82", grad: [...at(0.3, -30), ...at(1, -30)], hard: 0, tex: 0.2 });
    // five long soft feathers from the root, running with the bend
    for (const f of [-0.04, -0.24, -0.43, -0.62, -0.8]) P.line(along(0, 0.8, (u) => f * half(u), 16), [0, 6, 0], "#241640", { ...on, a1: 0.4, soft: 1 });
    P.line(along(0.3, 0.88, (u) => half(u) * 0.55), [0, 13, 11, 0], "#8d86a8", on);
    P.line(along(0.02, 1.02, (u) => half(u) - 5, 18), [8, 15, 18, 18, 14, 6], HOT, on);
    P.line(along(0.45, 0.9, (u) => half(u) - 11), [0, 5, 6, 0], [2.4, 0.9, 0.6], on);
  });
}
// the cloak hauled up after it from the shoulder: over the flipper's root, then hanging off its back edge in two big folds
function drape(P, k, t) {
  const a = arm(k), lag = 1 - ramp(0.1, 0.55, t), sw = 16 * Math.sin(t * 15) * (1 - t);
  const [p, m, r] = [0.52, 0.34, 0.17].map((u) => a(...at(u, 12 - half(u))));
  const join = a(...at(0.05, half(0.05) - 2)), brim = [652, 368], fall = [brim, [mix(brim[0], join[0], 0.5), mix(brim[1], join[1], 0.5) + 4], [...join, 1]];
  const top = [...fall, a(...at(0.1, -4)), r];
  const q = [...top, m, p, [p[0] - 30, p[1] + 110 + 80 * lag], [p[0] - 6 + sw, p[1] + 330 + 60 * lag, 1], [m[0] - 50, 660 + sw], [m[0] + 10 + sw, 750, 1], [r[0] - 10, 690], [520 - sw, 766, 1], [668, 700]];
  P.fill(q, { col: "#1c1826", col2: "#05040b", grad: [520, 470, 330, 640], hard: 0.4, jag: 8, tex: 0.35 });
  P.line(q.slice(q.indexOf(m)), [9, 9], INK);
  P.line(fall, [9, 9], INK);
  for (const [top, mid, end] of [[m, [m[0] - 30, m[1] + 160], [m[0] - 50 + sw, 720]], [a(...at(0.1, -20)), [r[0] + 44, r[1] + 100], [r[0] + 40 + sw, 740]]]) {
    P.line([top, mid, end], [8, 62, 30], "#030207", { clip: q });
    P.line([top, mid, end].map(([x, y]) => [x + 42, y - 4]), [0, 30, 14], "#41365a", { clip: q });
    P.line([top, mid, end].map(([x, y]) => [x + 56, y - 6]), [0, 7, 3], "#6a5a80", { clip: q, a1: 0.85 });
  }
  // the red rim of the leading edge goes on along it, so shoulder and flipper are one shape
  P.line(fall.map(([x, y]) => [x, y + 9]), [6, 10, 12], HOT, { clip: q });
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
  const cam = { x: mix(548, 584, push), y: mix(312, 278, push) + 8 * dip - 10 * jolt, zoom: mix(0.99, 1.09, push) + 0.06 * jolt, roll: 0.09 - 0.04 * jolt };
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
    // while it still hangs it is behind him, under his cloak; flung up, the cloak comes with it
    const up = t > 0.1;
    if (!up) flipper(P, k);
    P.with((x, y) => [x + ASIDE, y], () => vader(P, { t, saber: 1, breath: 1 + 0.6 * jolt, halo: 0.8 }));
    if (t > 0.09 && t < 0.3) {
      for (const [d, a1] of [[0.07, 0.18], [0.035, 0.34]]) P.fill(WING.map((p) => arm(pose(t - d))(...p)), { col: "#3a1020", a1, soft: 6 });
      for (const [p, w, c] of [[at(1.05), 30, [2.2, 0.5, 0.35]], [at(0.8, -48), 18, [1.6, 0.2, 0.2]], [at(0.55, -56), 10, [2, 1.4, 1.3]]]) P.line([0, 0.02, 0.04, 0.06, 0.08, 0.1].map((d) => arm(pose(t - d))(...p)), [w, w * 0.7, 0], c, { add: 0.5, soft: 3, wob: 0 });
    }
    if (up) { flipper(P, k); drape(P, k, t); }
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
