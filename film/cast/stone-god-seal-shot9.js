// 9. The cup is set down and the ring it leaves is the loop; he turns to gold light and is the pup again, and the spray falls.
// Light: the gold of the ring, then the day. Moves: cup, ripple, cracks, the river running its loop, the ring outward, the change.
import * as H from "./stone-god-seal.js";
import { LOOK, AT, PUP, floor, oval, spray, rise, leaves } from "./stone-god-seal-kit.js";
import { homeward } from "./hero-kit.js";
import { burst, hash, inCubic, outCubic, ramp, shake } from "../fx.js";
import { mix, mixc, rgb } from "../painter.js";

export const T0 = 14.0, TINT = [0.36, 0.2, 0.1], LIGHT = [1.12, 0.98, 0.7]; // dusk over the plate, the light he turns into
const DOWN = 0.24, WIDE = 0.46;
const arc = (cx, cy, rx, ry, a0, a1, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const ring = (P, y, r, w, col, o) => { const q = arc(640, y, r, r * 0.4, 0, 6.2832, 60); P.line(q, q.map(() => w), col, o); };

function cracks(P, y, k, glow, r0 = 96) {
  for (let i = 0; i < 11; i++) {
    let a = i * 0.571 + 0.2, x = 640 + r0 * Math.cos(a), v = y + r0 * 0.4 * Math.sin(a); const q = [[x, v]];
    for (let j = 1; j <= 4; j++) { a += (hash(i * 7 + j) - 0.5) * 1.1; x += 120 * k * Math.cos(a); v += 48 * k * Math.sin(a); q.push([x, v, 1]); }
    P.line(q, [13, 9, 6, 3, 0], [0.7, 0.34, 0.02], { add: 1, soft: 9, a1: glow }); P.line(q, [6, 4, 3, 2, 0], [2.4, 1.4, 0.3], { a1: glow });
  }
}
function loop(P, t, y, r, k) {
  const band = (a, b, col) => P.fill(arc(640, y, a, a * 0.4, 0, 6.2832, 60), { col, cut: arc(640, y, b, b * 0.4, 0, 6.2832, 60), wob: 0 });
  P.fill(arc(640, y, r * 1.1, r * 0.44, 0, 6.2832, 60), { col: [0.7, 0.36, 0.02], add: 1, soft: 60, cut: arc(640, y, r * 0.6, r * 0.24, 0, 6.2832, 60), a1: k, wob: 0 });
  band(r, r * 0.74, "#127e88");
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832 + t * 5 + hash(i), q = arc(640, y, r * (0.79 + 0.16 * hash(i + 3)), r * (0.79 + 0.16 * hash(i + 3)) * 0.4, a, a + 0.16 + 0.2 * hash(i + 5), 8); P.line(q, [0, 7, 0], i % 3 ? "#8fe8d8" : "#ffffff"); }
  for (const [s, w] of [[1, 17], [0.74, 11]]) { ring(P, y, r * s, w + 6, "#3a1c04"); ring(P, y, r * s, w, [2.5, 1.5, 0.3]); ring(P, y - 2, r * s, w * 0.3, [2.9, 2.5, 1.2]); }
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.2832 - t * 3.4, x = 640 + r * 0.87 * Math.cos(a), v = y + r * 0.348 * Math.sin(a) - 24 - 30 * hash(i) * (0.5 + 0.5 * Math.sin(t * 9 + i)), s = 4 + 6 * hash(i + 9); P.fill([[x, v - s * 1.7, 1], [x + s, v + s * 0.2], [x, v + s], [x - s, v + s * 0.2]], { col: "#ffd66a", ink: "#7a3a04", inkW: 1.6, wob: 0 }); }
}
function close(F, t) {
  const hit = t >= DOWN, age = t - DOWN, y = mix(350, 430, inCubic(ramp(0, DOWN, t))) - (hit ? 16 * Math.sin(Math.PI * ramp(DOWN, DOWN + 0.12, t)) : 0);
  const cam = { x: 640, y: 420, zoom: mix(1.55, 1.42, outCubic(ramp(0, WIDE, t))), roll: -0.05 };
  F.jolt = shake(t, [[DOWN, 18, 0.09]]);
  floor(F, t, { h: -120, x: 640, y: 470, r: 2000, glow: 0.25, cam });
  F.cels((P) => {
    P.fill(oval(640, 484, 560, 250), { col: [0.34, 0.17, 0.02], add: 1, soft: 260, a1: 0.35 + 0.65 * rise(DOWN, DOWN + 0.08, t), wob: 0 });
    const up = outCubic(ramp(DOWN, DOWN + 0.3, t));
    P.with((x, y) => [640 + (x - 640) * (0.86 + 0.08 * up), y + 80 - 56 * up, 0.9], () => H.stones(P));
    cracks(P, 482, 1.3, 0.3);
    P.fill(oval(640, 488, 130, 30), { col: "#010206", a1: 0.75 * rise(0, DOWN, t), soft: 16, wob: 0 });
    if (hit) {
      cracks(P, 482, outCubic(ramp(DOWN, DOWN + 0.2, t)), 1);
      for (const d of [0, 0.07]) { const r = 150 + 520 * outCubic(ramp(DOWN + d, DOWN + d + 0.3, t)); if (age > d) ring(P, 482, r, 12 * (1 - ramp(DOWN + d, DOWN + d + 0.3, t)) + 1, [2.6, 1.8, 0.5]); }
      ring(P, 482, 168, 22, "#3a1c04"); ring(P, 482, 168, 14, [2.6, 1.55, 0.3]);
    }
    H.cup(P, { x: 640, y, s: 1.3, t });
    if (hit) {
      burst(P, age, 640, 486, 24, 620, [2.4, 1.5, 0.35], 17);
      const h = Math.sin(Math.PI * ramp(DOWN, DOWN + 0.42, t));
      for (const [dx, k, s] of [[-6, 1, 13], [52, 0.6, 7], [-58, 0.45, 6]]) { const x = 640 + dx * (0.6 + age), v = y - 62 - 120 * k * h; P.fill([[x, v - s * 1.8, 1], [x + s, v + s * 0.2], [x, v + s], [x - s, v + s * 0.2]], { col: [1.7, 0.9, 0.12], col2: "#c46a10", grad: [x - s, v - s, x + s, v + s], ink: "#4a2004", inkW: 2.4, wob: 0 }); }
    }
    leaves(P, t * 1.4, 5, 90, 1.5);
  }, cam);
}
function wide(F, t) {
  const u = outCubic(ramp(WIDE, 0.68, t)), dive = inCubic(ramp(0.62, 0.8, t)), r = mix(250, 500, u);
  const cam = { x: 640, y: 392, zoom: mix(1.16, 0.96, u) + 2.4 * dive, roll: -0.04 + 0.14 * dive };
  floor(F, t, { h: -120, x: 640, y: 392, r: 2000, glow: 0.3, cam });
  F.cels((P) => {
    cracks(P, 392, 0.9, 0.8, r * 1.12);
    loop(P, t, 392, r, 1);
    P.fill(oval(640, 410, 60, 14), { col: "#010206", a1: 0.75, soft: 10, wob: 0 });
    H.cup(P, { x: 640, y: 368, s: 0.8, t, bare: true });
    for (let i = 0; i < 26; i++) { const a = i * 0.9 + t * 3, d = r * (0.3 + hash(i)); H.leaf(P, 640 + d * Math.cos(a), 392 + d * 0.4 * Math.sin(a) - 180 * hash(i + 2) * u, 0.7 + hash(i + 4), a * 2); }
  }, cam);
}
// every tone of the drawing as gold leaf, so that the light he turns into still has his face, his hair and his spear
function gilded(S, pale) {
  const P = Object.create(S), g = (v) => {
    if (!v) return v;
    const [r, gr, b] = rgb(v), l = 0.3 * r + 0.59 * gr + 0.11 * b;
    return mixc(l < 0.13 ? [0.74, 0.38, 0.03] : l < 0.36 ? [0.95, 0.58, 0.1] : l < 0.6 ? [1.0, 0.76, 0.28] : [1.04, 0.96, 0.7], LIGHT, pale);
  };
  P.fill = (q, o = {}) => { if (!o.add) S.fill(q, { ...o, col: g(o.col), col2: g(o.col2), ink: "#7a3c04", tex: 0, rim: o.rim && LIGHT }); };
  P.line = (q, w, c, o = {}) => { if (!o.add) S.line(q, w, g(c), o); };
  return P;
}
export function shot9(F, t) {
  const T = t + AT[8];
  if (T < T0) {
    if (t < WIDE) close(F, t); else wide(F, t);
    return { ...LOOK, bloom: 0.55, vig: 0.52, zoomBlur: 0.11 * ramp(0.66, 0.8, t), flash: Math.max(t >= DOWN ? 0.3 * (1 - ramp(DOWN, DOWN + 0.1, t)) : 0, 0.7 * inCubic(ramp(0.7, 0.8, t))), flashC: [1, 0.86, 0.5] };
  }
  const a = T - T0;
  const look = homeward(F, T, {
    t0: T0, pup: [PUP[0], PUP[1] + 8], tint: TINT, light: LIGHT, glow: [0.55, 0.3, 0.03], spark: "#ffd468",
    draw: (_, o) => F.P.with((x, y) => [x, y - 340 * o.s], () => {
      for (const [rx, w] of [[760, 34], [590, 16]]) { const q = arc(640, 670, rx, rx * 0.22, 0, 6.2832, 60); F.P.line(q, q.map(() => w), [2.3, 1.4, 0.3]); }
      H.portrait(a < 0.2 - 1e-6 ? F.P : gilded(F.P, o.s), { t: o.t, open: 0.72, a: [70, 560], b: [1240, 270] });
    }),
    extra: (G, _, cam) => {
      const fall = 1.8 * Math.max(0, a - 0.5);
      G.cels((P) => {
        for (let i = 0; i < 5; i++) { const u = ramp(0.66 + 0.05 * i, 0.95 + 0.05 * i, a); if (u > 0 && u < 1) { const x = PUP[0] + (hash(i + 4) - 0.5) * 340, y = PUP[1] + 30 + (hash(i + 8) - 0.5) * 120, q = arc(x, y, 8 + 44 * u, 3 + 17 * u, 0, 6.2832, 24); P.line(q, q.map(() => 4 * (1 - u)), "#4aa8c8"); } }
        if (a < 1.2) spray(P, 0.9, { amber: 1 - rise(0, 0.5, fall), fall });
      }, cam);
    },
  });
  const pop = a - 0.62, q = 1 - rise(0.7, 1.18, a);
  return { ...look, sat: 1, knee: 1.04, bloom: 0.45 * q, flash: Math.max(0.7 * (1 - ramp(0, 0.14, a)), pop >= 0 ? 0.45 * Math.exp(-pop * 9) * q : 0), flashC: [1, 0.9, 0.62] };
}
