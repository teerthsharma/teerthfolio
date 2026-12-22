// Vell's props: the great quill, the writ of four hypotheses, the single writs he strikes through, and the stroke of ink light.
import { slash } from "../fx.js";
import { mixc } from "../painter.js";
import { COAT, INK, MAGENTA, RED, SILVER, place, ring, scaled, sway } from "./vell-kit.js";
import { hash } from "./seal-head.js";

/** The great quill: (x, y) is where the hand grips it, a the direction of the plume in radians, k its size (1: 530 long). */
export function quill(P, { x = 640, y = 360, a = -1.15, k = 1, t = 0, glow = 0, edge = false, star = false } = {}) {
  const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + (c * u - s * v) * k, y + (s * u + c * v) * k], w = sway(t, 6, 1.5);
  const vane = [at(40, -4), at(110, -44), at(206, -62), [...at(246, -38), 1], at(252, -66), at(326, -58 + w), [...at(424, -8 + w * 1.5), 1], at(352, 30 + w), at(286, 42), [...at(262, 24), 1], at(268, 52), at(186, 52), [...at(142, 26), 1], at(140, 46), at(80, 30)];
  if (glow > 0) P.line([at(40, 0), at(220, 0), at(420, w)], [0, 70 * k, 0], "#3c6bff", { add: 1, soft: 44 * k, a1: 0.45 * glow, wob: 0 });
  if (edge) P.line([...vane, vane[0]], Array(8).fill(13 * k), "#dce8ff", { wob: 0 }); // a lit edge, so the navy plume reads off navy cloth
  P.fill(vane, { col: COAT.lit, col2: COAT.dark, grad: [...at(230, -30), ...at(230, 24)], hard: 0.9, jag: 8, ink: INK, inkW: 3, rim: "#cfe0ff", rimW: 4, rimDir: [s, -c] });
  P.fill([at(250, -26), at(330, -34 + w), at(424, -8 + w * 1.5), at(340, -4)], { clip: vane, col: "#d8249a" });
  for (let i = 0; i < 11; i++) for (const side of [-1, 1]) { const u = 70 + i * 28; P.line([at(u, 0), at(u + 30, side * 22), at(u + 56, side * 58)], [2.6 * k, 0], INK, { clip: vane, a1: 0.65 }); }
  P.line([at(-64, 2), at(100, -2), at(280, -6), at(404, -8 + w * 1.4)], [8 * k, 7 * k, 4 * k, 0], SILVER.lit);
  P.fill([[...at(-108, 4), 1], at(-72, -9), [...at(-46, -7), 1], [...at(-46, 11), 1], at(-72, 12)], { col: SILVER.base, shade: SILVER.dark, shadeW: 7, ink: INK, inkW: 2.4 });
  P.line([at(-106, 4), at(-70, 2)], [0, 2 * k], INK);
  if (star) { const [X, Y] = at(-108, 4), R = 46 * k, r = 7 * k; P.fill([[X - R, Y, 1], [X - r, Y - r, 1], [X, Y - R, 1], [X + r, Y - r, 1], [X + R, Y, 1], [X + r, Y + r, 1], [X, Y + R, 1], [X - r, Y + r, 1]], { col: [2.4, 2.3, 2.6], wob: 0 }); }
}

const paper = { col: "#f3e7cf", col2: "#c9ac8c", hard: 0.6, jag: 30, ink: INK, inkW: 3.4, shade: "#8a6a68", shadeW: 22, tex: 0.3 };
// a line of handwriting from x0, len long when n is 1
function script(P, x0, y, len, n, seed, w = 4.4) {
  const steps = Math.ceil((len / 5.8) * Math.min(1, n)), q = [];
  for (let i = 0; i < steps; i++) q.push([x0 + i * 5.8 + 5 * Math.sin(i * 2.4), y + (hash(i + seed * 61) - 0.5) * (i % 7 === 3 ? 52 : 24), i % 3 ? 0 : 1]);
  if (q.length > 1) P.line(q, [w, w * 0.78, w], INK, { wob: 0.4 });
}
// the stroke through a claim: a loaded black brush with a crimson heart, dry streaks and spatter
function strike(P, x0, y0, x1, y1, n, seed, w) {
  if (n <= 0) return;
  const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, at = (u, v = 0) => [x0 + (x1 - x0) * u * n + nx * v, y0 + (y1 - y0) * u * n + ny * v];
  const q = [at(0), at(0.3, -w * 0.12), at(0.7, -w * 0.08), at(1, w * 0.1)];
  P.line(q, [w * 0.35, w * 1.15, w * 0.8, w * 0.12], "#0c0512", { wob: 5 });
  for (const v of [-0.72, 0.66]) P.line([at(0.08, w * v), at(0.6, w * v * 0.8), at(1.06, w * v * 1.1)], [0, w * 0.13, 0], "#0c0512", { wob: 3 });
  P.line([at(0.04, w * 0.06), at(0.4, -w * 0.06), at(0.92, w * 0.05)], [0, w * 0.46, w * 0.3, 0], RED.lit, { wob: 3 });
  for (let j = 0; j < 14 * n; j++) {
    const u = hash(j + seed * 9), v = (hash(j + seed * 17) - 0.5) * w * 2.9, r = w * (0.04 + 0.15 * hash(j + seed) ** 2);
    P.fill(ring(x0 + (x1 - x0) * u + nx * v, y0 + (y1 - y0) * u + ny * v, r * 1.3, r, 8), { col: j % 3 ? "#0c0512" : RED.base, wob: 0 });
  }
}
// the mark only the survivor gets: a cobalt court stamp with the bell in it
function stamp(P, x, y, r, k) {
  if (k <= 0) return;
  const s = r * (1.5 - 0.5 * Math.min(1, k * 1.6)), a1 = Math.min(1, k * 1.8), c = [0.08, 0.28, 1.25];
  P.fill(ring(x, y, s, s, 30), { col: "#cfe0ff", a1: 0.8 * a1, wob: 2 });
  for (const [R, wd] of [[s, 0.17], [s * 0.74, 0.06]]) P.line([...ring(x, y, R, R, 30), [x + R, y]], [s * wd, s * wd], c, { a1, wob: 2 });
  P.fill([[x - s * 0.12, y - s * 0.44], [x + s * 0.12, y - s * 0.44], [x + s * 0.27, y - s * 0.22], [x + s * 0.32, y + s * 0.14], [x + s * 0.54, y + s * 0.34, 1], [x - s * 0.54, y + s * 0.34, 1], [x - s * 0.32, y + s * 0.14], [x - s * 0.27, y - s * 0.22]], { col: c, a1, ink: "#06103a", inkW: 3 });
  P.fill(ring(x, y + s * 0.45, s * 0.11), { col: c, a1 });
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
    for (let r = 0; r < 3; r++) strike(P, -182, ROWS[r] + 20, 184, ROWS[r] - 24, Math.min(1, struck - r), r, 44);
  }));
}

/** One writ, about 300 x 430 at k = 1 centred on (x, y): n 1..4 is its numeral, written 0..1, struck 0..1 draws the stroke through
    it, stands 0..1 lights the one that survives (cobalt-white aura). torn: seconds since the stroke cut the sheet through; the two
    halves part along it, the lower one drops and ink flies on along the stroke. */
export function decree(P, { x = 640, y = 360, k = 1, n = 4, written = 1, struck = 0, stands = 0, t = 0, lean = 0, torn } = {}) {
  P.with((a, b) => { const c = Math.cos(lean), s = Math.sin(lean); return [x + (a * c - b * s) * k, y + (a * s + b * c) * k, k]; }, () => scaled(P, k, () => {
    const body = () => {
    const w = (i) => sway(t, i + n * 3, 1.6);
    const sheet = [[-140, -190, 1], [0, -182], [140, -190, 1], [132, -40], [148 + w(1), 90], [136 + w(2), 206, 1], [60, 182], [34, 224 + w(3), 1], [-30, 190], [-136 + w(4), 212, 1], [-146, 60], [-132, -60]];
    if (stands > 0) P.fill(ring(0, 0, 210, 270, 24), { col: "#4a7cff", add: 1, soft: 110, a1: 0.6 * stands, wob: 0 });
    const dead = Math.min(1, struck);
    // a struck sheet loses its warmth and tears from the foot
    P.fill(sheet, { ...paper, col: mixc(paper.col, "#9b93ae", dead), col2: mixc(paper.col2, "#5d5474", dead), grad: [-60, -160, 130, 220], rim: stands > 0 ? "#bcd4ff" : undefined, rimW: 9 * stands, cut: dead > 0.5 ? [[14, 260, 1], [40, 176, 1], [34, 140, 1], [62, 186, 1], [58, 214, 1], [88, 260, 1]] : undefined });
    P.fill([[-160, -212, 1], [160, -212, 1], [160, -178, 1], [-160, -178, 1]], { col: "#e8d8bc", shade: "#8a6a68", shadeW: 16, light: [0, -1], ink: INK, inkW: 3 });
    for (const a of [-166, 166]) P.fill(ring(a, -195, 16, 24), { col: SILVER.base, shade: SILVER.dark, shadeW: 12, ink: INK, inkW: 3 });
    numeral(P, [-4, -20, -36, -46][n - 1], -122, n, 38, 14, INK);
    P.line([[-90, -66], [0, -60], [90, -66]], [0, 4, 0], RED.base);
    for (let i = 0; i < 4; i++) script(P, -108, -28 + i * 44, i === 3 ? 120 : 216, written * 4 - i, i + n * 7, 4);
    P.fill(ring(78, 150, 30, 30, 18), { col: RED.lit, shade: RED.dark, shadeW: 14, ink: INK, inkW: 3, wob: 3 });
    P.line([[64, 150], [78, 136], [92, 150], [78, 164], [64, 150]], [4, 4], RED.dark);
    if (torn === undefined || torn < 0) strike(P, -186, 150, 186, -130, Math.min(1, struck), n, 74);
    stamp(P, 0, 40, 96, stands);
    };
    if (torn === undefined || torn < 0) return body();
    const o = 1 - (1 - Math.min(1, torn / 0.16)) ** 3, fall = Math.min(1.1, torn);
    const EDGE = [[-138, 112, 1], [-104, 112, 1], [-72, 56, 1], [-36, 52, 1], [-2, -2, 1], [34, -6, 1], [62, -52, 1], [100, -50, 1], [138, -100, 1]];
    const cutLine = [[-320, 250, 1], ...EDGE, [320, -240, 1]];
    for (const [region, dx, dy, rot] of [[[[-320, -340, 1], [320, -340, 1], ...[...cutLine].reverse()], -34 * o, -52 * o, -0.11 * o], [[...cutLine, [320, 340, 1], [-320, 340, 1]], 40 * o + 40 * fall, 84 * o + 260 * fall * fall, 0.24 * o + 0.35 * fall * fall]]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      P.with((a, b) => [a * c - b * s + dx, a * s + b * c + dy], () => {
        const was = ["fill", "line"].map((m) => [m, Object.hasOwn(P, m), P[m]]), [fill, line] = was.map((v) => v[2]);
        P.fill = (q, op = {}) => fill.call(P, q, { ...op, clip: op.clip ?? region });
        P.line = (q, wd, col, op = {}) => line.call(P, q, wd, col, { ...op, clip: op.clip ?? region });
        try { body(); } finally { for (const [m, had, own] of was) if (had) P[m] = own; else delete P[m]; }
        P.line(EDGE, [17, 17], "#0c0512", { wob: 3.5 }); P.line(EDGE.map(([a, b, c]) => [a, b + (dy > 0 ? 7 : -7), c]), [5, 5], RED.lit, { wob: 2.5 }); P.line(EDGE, [3.4, 3.4], "#fff6e2", { wob: 2.5 });
      });
    }
    if (torn < 0.6) for (let i = 0; i < 16; i++) {
      const d = (120 + 420 * hash(i + n * 5)) * (1 - (1 - torn / 0.6) ** 3), v = (hash(i + 33) - 0.5) * 90, r = (5 + 9 * hash(i + 60)) * (1 - torn / 0.6);
      const X = 130 + 0.8 * d + 0.6 * v, Y = -90 - 0.6 * d + 0.8 * v + 500 * torn * torn;
      P.line([[X - 0.8 * r * 4, Y + 0.6 * r * 4], [X, Y]], [0, r * 1.6], i % 4 ? "#0c0512" : RED.lit, { wob: 0 });
    }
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
