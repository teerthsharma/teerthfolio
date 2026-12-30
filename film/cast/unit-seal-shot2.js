// The red sea, dead flat: rails running into the water, a level crossing, poles, a town, one lit window. The water holds a ring the sky does not have.
import { LOOK, oval, sea } from "./unit-seal-kit.js";
import { hash, outCubic, ramp, smooth } from "../fx.js";
import { mix } from "../painter.js";

const DARK = "#080207", WIRE = "#0b0308";
const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
const sag = (a, b, d) => [a, [mix(a[0], b[0], 0.25), mix(a[1], b[1], 0.25) + d * 0.75], [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) + d], [mix(a[0], b[0], 0.75), mix(a[1], b[1], 0.75) + d * 0.75], b];
const streak = (P, x, y, t, col, n, w, gap = 7) => { for (let i = 0; i < n; i++) { const k = 1 - i / n, dx = 3 * Math.sin(t * 2.3 + i * 1.7); P.line([[x + dx - w * (0.4 + 0.6 * hash(i)) * k, y + i * gap], [x + dx + w * (0.4 + 0.6 * hash(i + 7)) * k, y + i * gap]], [0.5, 2.6, 0.5], col.map((v) => v * k), { add: 1, soft: 1.6, wob: 0 }); } };

// a house standing in the water, its wall's foot at (x, y); s its size. A small round head waits in the one window that is lit
export function house(P, t, x, y, s, { lit = true, ring = 0, head = 0, mirror = true } = {}) {
  const at = (u, v, k) => [x + u * s, y + v * s, ...(k ? [k] : [])];
  const roof = [at(-92, -84, 1), at(-34, -136, 1), at(52, -134, 1), at(106, -84, 1)];
  const shell = [at(-78, 0, 1), at(-78, -88, 1), at(90, -88, 1), at(90, 0, 1)];
  P.fill(shell.map(([u, v]) => [u, 2 * y - v + 1, 1]), { col: DARK, a1: 0.78, soft: 2, wob: 9 });
  P.fill(roof.map(([u, v]) => [u, 2 * y - v + 1, 1]), { col: DARK, a1: 0.6, soft: 3, wob: 14 });
  P.fill(shell, { col: "#160610", col2: DARK, grad: [x, y, x, y - 90 * s], hard: 0.2, ink: DARK, inkW: 2 });
  P.fill(roof, { col: DARK, ink: DARK, inkW: 2 });
  P.line([at(-92, -84), at(-34, -136), at(52, -134), at(106, -84)], [1, 2.4 * s, 2.4 * s, 1], [0.34 + 0.45 * ring, 0.07 + 0.55 * ring, 0.12 + 0.6 * ring], { wob: 0 });
  P.line([at(-78, -2), at(90, -2)], [2, 2], [0.55, 0.08, 0.08], { wob: 0 });
  P.fill(box(x + 58 * s, y - 158 * s, 14 * s, 34 * s), { col: DARK });
  for (const u of [-62, 56]) P.fill(box(x + u * s, y - 66 * s, 20 * s, 30 * s), { col: "#0d040c", ink: "#2a0a14", inkW: 1.5 * s });
  if (!lit) return;
  const wx = x - 22 * s, wy = y - 72 * s, w = 48 * s, h = 52 * s;
  P.fill(oval(wx + w / 2, wy + h / 2, w * 1.5, h * 1.4), { col: [0.34, 0.17, 0.03], add: 1, soft: w * 1.3, wob: 0 });
  P.fill(box(wx, wy, w, h), { col: [2.3, 1.45, 0.5], col2: [1.6, 0.78, 0.2], grad: [wx, wy, wx + w, wy + h], hard: 0.3, ink: DARK, inkW: 3.4 * s, wob: 0 });
  P.fill([[wx, wy, 1], [wx + w * 0.34, wy, 1], [wx + w * 0.2, wy + h * 0.42], [wx + w * 0.08, wy + h * 0.6], [wx, wy + h, 1]], { col: "#8a2a16", col2: "#4a0e10", grad: [wx, wy, wx + w * 0.3, wy + h * 0.6], hard: 0.6, wob: 0 });
  const hx = wx + w * (0.68 - 0.34 * head), hy = wy + h * (0.82 - 0.17 * head);
  P.fill(oval(hx, hy, 10 * s, 10 * s), { col: DARK, clip: box(wx, wy, w, h), wob: 0 });
  P.fill(oval(hx, hy + h * 0.24, 15 * s, 11 * s), { col: DARK, clip: box(wx, wy, w, h), wob: 0 });
  for (const m of [-1, 1]) P.line([[hx + m * 5 * s, hy + h * 0.02], [hx + m * 15 * s, hy + h * 0.05]], [1.3 * s, 0], DARK, { wob: 0 });
  P.line([[wx + w / 2, wy], [wx + w / 2, wy + h]], [2.6 * s, 2.6 * s], DARK, { wob: 0 });
  P.line([[wx, wy + h * 0.36], [wx + w, wy + h * 0.36]], [2.6 * s, 2.6 * s], DARK, { wob: 0 });
  if (mirror) streak(P, wx + w / 2, 2 * y - wy - h + 4, t, [1.3, 0.62, 0.12], 13, w * 0.55, 6.4 * s);
}
// the level crossing: post, crossed boards, two lamps that take turns, the arm down
export function crossing(P, t, x, y, s, { ring = 0, arm = 330 } = {}) {
  const at = (u, v) => [x + u * s, y + v * s];
  const stripes = (a, b, w, n) => { for (let i = 0; i < n; i++) { const p = (k) => [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]; P.line([p(i), p(i + 1)], [w, w], i % 2 ? WIRE : [0.62, 0.36, 0.03], { wob: 0 }); } };
  P.line([at(0, 10), at(0, -330)], [15 * s, 11 * s], DARK, { wob: 0 });
  P.line([at(0, 2), at(0, 120)], [15 * s, 10 * s], DARK, { a1: 0.6, wob: 8 });
  P.line([at(-6, 0), at(-5, -326)], [2.2 * s, 1.6 * s], [0.5 + 0.3 * ring, 0.1 + 0.5 * ring, 0.14 + 0.55 * ring], { wob: 0 });
  for (const m of [-1, 1]) { stripes(at(-78, -308 - 40 * m), at(78, -308 + 40 * m), 17 * s, 9); P.line([at(-78, -316 - 40 * m), at(78, -316 + 40 * m)], [1.6, 1.6], [0.08 + 0.6 * ring, 0.04 + 0.66 * ring, 0.05 + 0.7 * ring], { wob: 0 }); }
  P.line([at(-52, -232), at(52, -232)], [9 * s, 9 * s], DARK, { wob: 0 });
  [-36, 36].forEach((u, i) => {
    const on = (t * 1.25 + 0.5 * i) % 1 < 0.5, [lx, ly] = at(u, -232);
    P.fill(oval(lx, ly, 27 * s), { col: DARK, wob: 0 });
    P.fill(oval(lx, ly, 17 * s), { col: on ? [3, 0.22, 0.12] : "#2a0408", col2: on ? [1.6, 0.02, 0.04] : "#140206", grad: [lx, ly - 14 * s, lx, ly + 14 * s], hard: 0.4, wob: 0 });
    P.fill([[lx - 28 * s, ly - 6 * s], [lx, ly - 30 * s], [lx + 28 * s, ly - 6 * s], [lx, ly - 18 * s]], { col: DARK, wob: 0 });
    if (on) { P.fill(oval(lx, ly, 72 * s), { col: [0.42, 0.02, 0.02], add: 1, soft: 62 * s, wob: 0 }); streak(P, lx, y + (y - ly) * 0.5, t, [1.3, 0.06, 0.05], 8, 22 * s, 8 * s); }
  });
  if (!arm) return;
  const a = at(-10, -92), b = at(arm, -66);
  P.line([at(-46, -96), a], [26 * s, 20 * s], DARK, { wob: 0 });
  stripes(a, b, 13 * s, 12);
  P.line([[a[0], a[1] - 7 * s], [b[0], b[1] - 7 * s]], [1.8, 1.2], [0.7 + 0.2 * ring, 0.16 + 0.6 * ring, 0.16 + 0.65 * ring], { wob: 0 });
  P.line([[a[0], 2 * y - a[1]], [b[0], 2 * y - b[1] - 30 * s]], [9 * s, 7 * s], DARK, { a1: 0.55, wob: 10 });
  for (const k of [0.34, 0.68, 0.98]) { const p = [mix(a[0], b[0], k), mix(a[1], b[1], k)]; P.fill(oval(p[0], p[1] + 9 * s, 5 * s), { col: [2.2, 0.14, 0.08], wob: 0 }); P.fill(oval(p[0], p[1] + 9 * s, 17 * s), { col: [0.3, 0.01, 0.01], add: 1, soft: 14 * s, wob: 0 }); }
}
export function pole(P, x, y, h, s, ring = 0) {
  P.line([[x, y], [x - 2 * s, y - h]], [17 * s, 11 * s], DARK, { wob: 0 });
  P.line([[x, y], [x + 1, y + h * 0.3]], [15 * s, 6 * s], DARK, { a1: 0.55, wob: 9 });
  P.line([[x - 7 * s, y - 4], [x - 7 * s, y - h]], [2 * s, 1.4 * s], [0.42 + 0.3 * ring, 0.08 + 0.55 * ring, 0.12 + 0.6 * ring], { wob: 0 });
  for (const [v, w] of [[0.06, 58], [0.14, 44]]) { const Y = y - h * (1 - v); P.line([[x - w * s, Y], [x + w * s, Y - 2]], [7 * s, 7 * s], DARK, { wob: 0 }); for (const k of [-0.9, -0.5, 0.5, 0.9]) P.fill(oval(x + k * w * s, Y - 7 * s, 3.4 * s, 6 * s), { col: DARK, wob: 0 }); }
  P.fill(box(x + 6 * s, y - h * 0.72, 22 * s, 42 * s), { col: DARK });
}
export const wire = (P, a, b, d, w, ring = 0) => { P.line(sag(a, b, d), [w, w], WIRE, { wob: 0 }); if (ring > 0) P.line(sag([a[0], a[1] - 1.4], [b[0], b[1] - 1.4], d), [1, 1], [0.34 * ring, 0.38 * ring, 0.42 * ring], { wob: 0 }); };
export function ash(P, t, n = 46) {
  for (let i = 0; i < n; i++) {
    const k = hash(i + 3), x = ((hash(i + 11) * 1400 - 14 * t * (0.4 + k)) % 1400 + 1400) % 1400 - 60, y = (hash(i + 29) * 760 + 22 * t * (0.3 + k)) % 760 - 20, r = 0.7 + 2.3 * k ** 4;
    P.fill(oval(x + 7 * Math.sin(t * 1.3 + i), y, r, r * 0.7, 6), { col: [0.34, 0.2, 0.24], a1: 0.35 + 0.5 * k, wob: 0 });
  }
}

export function shot2(F, t) {
  const k = ramp(0, 1.8, t), ring = smooth(1.15, 1.32, t), hz = 420;
  const cam = { x: 640, y: 380 - 6 * k, zoom: 1.04 + 0.05 * k };
  sea(F, t, { hz, ring, cam });
  F.cels((P) => {
    [[860, 0.5], [760, 0.36], [690, 0.26], [642, 0.18]].forEach(([x, s], i, a) => { pole(P, x, hz + 30 * s, 250 * s, s, ring); if (i) { const [px, ps] = a[i - 1]; wire(P, [px - 40 * ps, hz - 205 * ps], [x + 40 * s, hz - 205 * s], 14 * s, 1.1, ring); } });
    house(P, t, 1180, hz + 30, 0.56, { lit: false, ring });
    house(P, t, 790, hz + 14, 0.34, { lit: false, ring });
    house(P, t, 950, hz + 40, 1.0, { ring });
  }, cam);
  const near = { x: 640, y: 380 - 9 * k, zoom: 1.04 + 0.11 * k };
  F.cels((P) => {
    const V = [650, hz + 2], rail = (x) => [[x, 760], [mix(x, V[0], 0.55), mix(760, V[1], 0.55)], [mix(x, V[0], 0.9), mix(760, V[1], 0.9)]];
    for (let i = 0; i < 11; i++) { const u = 1 - 0.8 ** (i + 0.6), Y = mix(742, V[1], u), a = mix(318, V[0], u) - 24 * (1 - u), b = mix(566, V[0], u) + 24 * (1 - u); P.line([[a, Y], [b, Y]], [13 * (1 - u) + 1, 13 * (1 - u) + 1], DARK, { a1: 0.92 - 0.5 * u, wob: 2 }); }
    for (const x of [340, 544]) { P.line(rail(x), [12, 6, 1], DARK, { wob: 0 }); P.line(rail(x + 3), [3, 1.6, 0], [0.75 + 0.3 * ring, 0.12 + 0.5 * ring, 0.13 + 0.55 * ring], { wob: 0 }); }
    wire(P, [1138, hz - 318], [860, hz - 112], 40, 2.2, ring);
    wire(P, [1070, hz - 272], [855, hz - 108], 44, 2, ring);
    wire(P, [1138, hz - 318], [1420, hz - 450], 18, 3, ring);
    wire(P, [1222, hz - 318], [1430, hz - 320], 30, 3, ring);
    wire(P, [-90, hz - 330], [180, hz - 236], 34, 2.4, ring);
    pole(P, 1138, hz + 196, 545, 1.9, ring);
    crossing(P, t, 172, hz + 172, 1.04, { ring, arm: 318 });
    ash(P, t);
  }, near);
  return { ...LOOK, bloom: 0.55, vig: 0.34, flash: 0.35 * (1 - outCubic(ramp(0, 0.14, t))), flashC: [0, 0, 0] };
}
