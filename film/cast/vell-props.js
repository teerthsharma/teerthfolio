// Vell's props: the great quill, the writ of four hypotheses, the single writs he strikes through, and the stroke of ink light.
import { slash } from "../fx.js";
import { COAT, INK, MAGENTA, RED, SILVER, place, ring, scaled, sway } from "./vell-kit.js";
import { hash } from "./seal-head.js";

/** The great quill: (x, y) is where the hand grips it, a the direction of the plume in radians, k its size (1: 530 long). */
export function quill(P, { x = 640, y = 360, a = -1.15, k = 1, t = 0, glow = 0 } = {}) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + (c * u - s * v) * k, y + (s * u + c * v) * k], w = sway(t, 6, 1.5);
  const vane = [at(40, -4), at(110, -44), at(206, -62), [...at(246, -38), 1], at(252, -66), at(326, -58 + w), [...at(424, -8 + w * 1.5), 1], at(352, 30 + w), at(286, 42), [...at(262, 24), 1], at(268, 52), at(186, 52), [...at(142, 26), 1], at(140, 46), at(80, 30)];
  if (glow > 0) P.line([at(40, 0), at(220, 0), at(420, w)], [0, 70 * k, 0], "#3c6bff", { add: 1, soft: 44 * k, a1: 0.45 * glow, wob: 0 });
  P.fill(vane, { col: COAT.lit, col2: COAT.dark, grad: [...at(230, -30), ...at(230, 24)], hard: 0.9, jag: 8, ink: INK, inkW: 3, rim: "#cfe0ff", rimW: 4, rimDir: [s, -c] });
  P.fill([at(250, -26), at(330, -34 + w), at(424, -8 + w * 1.5), at(340, -4)], { clip: vane, col: "#d8249a" });
  for (let i = 0; i < 11; i++) for (const side of [-1, 1]) { const u = 70 + i * 28; P.line([at(u, 0), at(u + 30, side * 22), at(u + 56, side * 58)], [2.6 * k, 0], INK, { clip: vane, a1: 0.65 }); }
  P.line([at(-64, 2), at(100, -2), at(280, -6), at(404, -8 + w * 1.4)], [8 * k, 7 * k, 4 * k, 0], SILVER.lit);
  P.fill([[...at(-108, 4), 1], at(-72, -9), [...at(-46, -7), 1], [...at(-46, 11), 1], at(-72, 12)], { col: SILVER.base, shade: SILVER.dark, shadeW: 7, ink: INK, inkW: 2.4 });
  P.line([at(-106, 4), at(-70, 2)], [0, 2 * k], INK);
  if (glow > 0) P.fill(ring(...at(-108, 4), 18 * k), { col: [1.6, 1.8, 2.4], add: 1, soft: 22 * k, a1: 0.7 * glow, wob: 0 });
}

const paper = { col: "#f3e7cf", col2: "#c9ac8c", hard: 0.6, jag: 30, ink: INK, inkW: 3.4, shade: "#8a6a68", shadeW: 22, tex: 0.3 };
// a line of handwriting from x0, len long when n is 1
function script(P, x0, y, len, n, seed, w = 4.4) {
  const steps = Math.ceil((len / 5.8) * Math.min(1, n)), q = [];
  for (let i = 0; i < steps; i++) q.push([x0 + i * 5.8 + 5 * Math.sin(i * 2.4), y + (hash(i + seed * 61) - 0.5) * (i % 7 === 3 ? 52 : 24), i % 3 ? 0 : 1]);
  if (q.length > 1) P.line(q, [w, w * 0.78, w], INK, { wob: 0.4 });
}
// the stroke through a claim, left to right, with its spatter
function strike(P, x0, x1, y, n, seed) {
  if (n <= 0) return;
  const L = x1 - x0, q = [[x0, y + 16], [x0 + L * 0.5 * n, y - 2], [x0 + L * n, y - 20]];
  P.line(q, [0, 44, 0], [2.2, 0.15, 1.1], { add: 1, soft: 22, a1: 0.5, wob: 0 });
  P.line(q, [6, 32, 3], RED.lit, { wob: 2 });
  P.line(q, [0, 9, 0], [2.6, 2.2, 2.3], { wob: 0 });
  for (let j = 0; j < 9 * n; j++) P.fill(ring(x0 + 20 + (L - 40) * hash(j + seed * 9), y + (hash(j + seed * 17) - 0.5) * 74, 2 + 6 * hash(j + seed)), { col: j % 2 ? RED.base : "#d8249a" });
}
// I, II, III, IV in brush strokes, left edge at x
function numeral(P, x, y, n, h = 18, w = 5, col = RED.dark) {
  const I = (X) => P.line([[X, y - h], [X - 1, y + h]], [w, w * 0.6], col);
  if (n < 4) { for (let i = 0; i < n; i++) I(x + i * h * 0.72); return; }
  I(x); P.line([[x + h * 0.8, y - h], [x + h * 1.35, y + h], [x + h * 1.9, y - h]], [w, w * 0.8, w * 0.6], col);
}

const ROWS = [-150, -52, 46, 144];
/** The writ with all four hypotheses on one scroll, about 450 x 540 at k = 1 around (x, y). written 0..4, struck 0..3 strikes
    rows I, II, III in turn (IV stands); fractions draw part way. */
export function writ(P, { x = 640, y = 360, k = 1, written = 4, struck = 3, t = 0, lean = 0 } = {}) {
  P.with((a, b) => { const c = Math.cos(lean), s = Math.sin(lean); return [x + (a * c - b * s) * k, y + (a * s + b * c) * k, k]; }, () => scaled(P, k, () => {
    const w = (i) => sway(t, i, 1.4);
    const sheet = [[-196, -232, 1], [-60, -224], [70, -236], [196, -230, 1], [188, -90], [204 + w(1), 60], [190 + w(2), 232, 1], [70, 252 + w(3)], [-40, 232 + w(4)], [-186 + w(5), 250, 1], [-198, 80], [-184, -80]];
    P.fill(sheet, { ...paper, grad: [-80, -200, 190, 250] });
    for (const [a, b] of [[-226, -250], [226, -250]]) P.fill(ring(a, b + 14, 20, 26), { col: SILVER.base, shade: SILVER.dark, shadeW: 14, ink: INK, inkW: 3 });
    P.fill([[-222, -254, 1], [222, -254, 1], [222, -218, 1], [-222, -218, 1]], { col: "#e8d8bc", shade: "#8a6a68", shadeW: 16, light: [0, -1], ink: INK, inkW: 3 });
    ROWS.forEach((ry, r) => {
      const n = Math.min(1, written - r);
      if (n <= 0) return;
      numeral(P, -168, ry, r + 1);
      script(P, -104, ry, 266, n, r);
      P.line([[-108, ry + 28], [-108 + 270 * n, ry + 27]], [1.6, 1.6], "#9a7c74");
    });
    for (let r = 0; r < 3; r++) strike(P, -182, 184, ROWS[r], Math.min(1, struck - r), r);
  }));
}

/** One writ, about 300 x 430 at k = 1 centred on (x, y): n 1..4 is its numeral, written 0..1, struck 0..1 draws the stroke through
    it, stands 0..1 lights the one that survives (cobalt-white aura). */
export function decree(P, { x = 640, y = 360, k = 1, n = 4, written = 1, struck = 0, stands = 0, t = 0, lean = 0 } = {}) {
  P.with((a, b) => { const c = Math.cos(lean), s = Math.sin(lean); return [x + (a * c - b * s) * k, y + (a * s + b * c) * k, k]; }, () => scaled(P, k, () => {
    const w = (i) => sway(t, i + n * 3, 1.6);
    const sheet = [[-140, -190, 1], [0, -182], [140, -190, 1], [132, -40], [148 + w(1), 90], [136 + w(2), 206, 1], [60, 182], [34, 224 + w(3), 1], [-30, 190], [-136 + w(4), 212, 1], [-146, 60], [-132, -60]];
    if (stands > 0) P.fill(ring(0, 0, 210, 270, 24), { col: "#4a7cff", add: 1, soft: 110, a1: 0.6 * stands, wob: 0 });
    P.fill(sheet, { ...paper, grad: [-60, -160, 130, 220], rim: stands > 0 ? "#bcd4ff" : undefined, rimW: 9 * stands });
    P.fill([[-160, -212, 1], [160, -212, 1], [160, -178, 1], [-160, -178, 1]], { col: "#e8d8bc", shade: "#8a6a68", shadeW: 16, light: [0, -1], ink: INK, inkW: 3 });
    for (const a of [-166, 166]) P.fill(ring(a, -195, 16, 24), { col: SILVER.base, shade: SILVER.dark, shadeW: 12, ink: INK, inkW: 3 });
    numeral(P, [-4, -20, -36, -46][n - 1], -122, n, 38, 14, INK);
    P.line([[-90, -66], [0, -60], [90, -66]], [0, 4, 0], RED.base);
    for (let i = 0; i < 4; i++) script(P, -108, -28 + i * 44, i === 3 ? 120 : 216, written * 4 - i, i + n * 7, 4);
    P.fill(ring(78, 150, 30, 30, 18), { col: RED.lit, shade: RED.dark, shadeW: 14, ink: INK, inkW: 3, wob: 3 });
    P.line([[64, 150], [78, 136], [92, 150], [78, 164], [64, 150]], [4, 4], RED.dark);
    strike(P, -172, 172, 6, Math.min(1, struck), n);
  }));
}

/** A quill stroke as a slash of ink light centred on (x, y): age in seconds (0..0.5), ang radians, len, w width, col the light
    (HDR array or hex). The black-violet brush stroke and its droplets trail the white-hot cut. */
export function inkSlash(P, age, x, y, ang, len = 700, w = 9, col = MAGENTA) {
  if (age < 0 || age > 0.5) return;
  const c = Math.cos(ang), s = Math.sin(ang), grow = Math.min(1, age / 0.09), fade = Math.max(0, 1 - Math.max(0, age - 0.16) / 0.34);
  const at = (u, v) => [x + c * len * (u - 0.5) - s * v, y + s * len * (u - 0.5) + c * v];
  P.with(place(0, 0, 1, 0, 0), () => {
    P.line([at(0, w * 2), at(grow * 0.4, w * 4.5), at(grow * 0.75, w * 2.4), at(grow, 0)], [0, w * 6 * fade, w * 2.6 * fade, 0], "#160a2c", { wob: 3, a1: 0.9 });
    for (let i = 0; i < 26; i++) {
      const u = hash(i + ang * 31) * grow, v = (hash(i + 40) - 0.3) * w * 17, r = w * (0.16 + 0.75 * hash(i + 80) ** 3) * fade, d = age * 90 * (hash(i + 7) - 0.5);
      const p = at(u + d / len, v + d);
      P.fill(ring(p[0], p[1], r * 1.7, r, 8), { col: i % 3 ? "#180b30" : col, wob: 0 });
    }
  });
  const hdr = Array.isArray(col) ? col : [1, 3, 5].map((i) => (parseInt(col.slice(i, i + 2), 16) / 255) * 2.4);
  slash(P, Math.min(age, 0.41), x, y, ang, len * 1.08, w, hdr);
}
