// Shot 5, eye then one huge dark place: he shuts his eyes; size, place and angle peel off, and each thing is one loop with one hole.
import { pose } from "./einseal.js";
import * as K from "./einseal-kit.js";
import { outCubic, ramp, smooth, twos } from "../fx.js";
import { curve, mix } from "../painter.js";

const CUT = 0.8, PEELS = [1.24, 1.52, 1.8], N = 72;
const ring = (f) => Array.from({ length: N + 1 }, (_, i) => f((i / N) * 6.2832, i / N));
const ZETA = [[-52, -132], [-4, -146], [66, -138], [6, -112], [-50, -70], [-84, -14], [-78, 38], [-34, 70], [26, 76], [66, 96], [62, 128], [30, 152], [8, 150]];
const SMOOTH = curve(ZETA.map(([x, y]) => [x * 1.08, y * 1.04]), false, 2);
const zeta = (u) => SMOOTH[Math.round(u * (SMOOTH.length - 1))];
// what each was before: a planet's long leaning path, a ring with a size and a place, a coil of ζ
const WAS = [
  ring((a) => [Math.cos(a) * 178 * Math.cos(-0.5) - Math.sin(a) * 58 * Math.sin(-0.5), Math.cos(a) * 178 * Math.sin(-0.5) + Math.sin(a) * 58 * Math.cos(-0.5)]),
  ring((a) => [Math.cos(a) * 82, Math.sin(a) * 82]),
  ring((a, u) => zeta(u)),
];
const AT = [[282, 296], [646, 262], [1002, 312]], SPIN = [[0.8, 0.35, -0.3], [0.55, -0.45, 0.15], [0.75, 0.4, 0.4]];

function eyes(F, t) {
  const cam = { x: 648, y: mix(212, 217, t / CUT), zoom: mix(3.0, 3.35, outCubic(t / CUT)) };
  K.slate(F, t, cam, { ring: [646, 222, 332, 0.6] });
  const shut = smooth(0.14, 0.52, t);
  F.cels((P) => pose(P, { t: twos(t), hand: false, shut: t > 0.5, lid: shut }), cam);
  return { ...K.LOOK, vig: mix(0.55, 0.85, shut), tint: [mix(1, 0.8, shut), mix(1, 0.78, shut), 1], flash: 0.3 * (1 - smooth(0, 0.12, t)), flashC: [0.5, 0.4, 0.9] };
}

export function shot5(F, t) {
  if (t < CUT) return eyes(F, t);
  const a = t - CUT, cam = { x: 640, y: 360, zoom: mix(1.0, 1.1, outCubic(ramp(CUT, 2.6, t))), roll: mix(-0.03, 0.02, a / 1.8) };
  K.slate(F, t, cam, { stars: 0.55 });
  const gone = PEELS.map((p) => smooth(p, p + 0.26, t)), bare = gone.reduce((s, g) => s + g, 0) / 3;
  F.cels((P) => {
    AT.forEach(([cx, cy], i) => {
      const [tilt, yaw, roll] = SPIN[i], loop = K.loop3(cx, cy, 128, tilt + 0.28 * Math.sin(t * 2.6 + i * 2), yaw + 0.42 * Math.sin(t * 2.1 + i * 2.2), roll + 0.5 * (t - 1.6) * (i % 2 ? -1 : 1), N);
      const shape = loop.map(([x, y, k], j) => [mix(cx + WAS[i][j][0], x, bare), mix(cy + WAS[i][j][1], y, bare), mix(1, k, bare)]);
      const was = (g, f, col) => { if (g > 0 && g < 1) K.chalk(P, shape.map(([x, y]) => { const [u, v] = f(x - cx, y - cy, g); return [cx + u, cy + v]; }), 4, { col, a1: 1 - g, taper: false }); };
      was(gone[0], (u, v, g) => [u * (1 + 0.9 * outCubic(g)), v * (1 + 0.9 * outCubic(g))], K.GOLD);
      was(gone[1], (u, v, g) => [u + (i - 1 || 0.3) * 190 * outCubic(g), v - 120 * outCubic(g)], "#c9b8ff");
      was(gone[2], (u, v, g) => { const c = Math.cos(1.7 * g), s = Math.sin(1.7 * g); return [u * c - v * s, u * s + v * c]; }, K.CHALK);
      if (gone[0] < 1) { K.chalk(P, [[cx - 150, cy + 168], [cx + 150, cy + 168]], 2, { col: K.DIM, a1: 1 - gone[0], taper: false }); for (let j = 0; j <= 10; j++) K.chalk(P, [[cx - 150 + 30 * j, cy + 160], [cx - 150 + 30 * j, cy + (j % 5 ? 172 : 180)]], 2, { col: K.DIM, a1: 1 - gone[0] }); }
      if (gone[1] < 1) for (const [dx, dy] of [[1, 0], [0, 1]]) K.chalk(P, [[cx - dx * 210, cy - dy * 190], [cx + dx * 210, cy + dy * 190]], 1.6, { col: K.DIM, a1: 0.6 * (1 - gone[1]), taper: false });
      if (gone[2] < 1) K.chalk(P, Array.from({ length: 16 }, (_, j) => [cx + 164 * Math.cos(-j * 0.09), cy + 164 * Math.sin(-j * 0.09)]), 2.4, { col: K.GOLD, a1: 1 - gone[2], taper: false });
      if (bare < 0.97) {
        if (i === 0) { const [x, y] = shape[Math.floor(((t * 0.45) % 1) * N)]; K.planet(P, x, y, 26 * (1 - bare)); }
        const line = shape.map(([x, y]) => [x, y]);
        K.chalk(P, line, mix(i === 2 ? 13 : 7, 16, bare), { col: K.CHALK, glow: bare, taper: false });
        if (i === 2) K.chalk(P, Array.from({ length: 241 }, (_, j) => { const f = (j / 240) * N, n = Math.floor(f), v = f - n, p = line[n], q = line[Math.min(N, n + 1)], w = (1 - bare) * 15; return [mix(p[0], q[0], v) + w * Math.cos(j * 0.72), mix(p[1], q[1], v) + w * Math.sin(j * 0.72)]; }), 2.4, { col: K.GOLD, a1: 1 - bare, taper: false });
      } else K.band(P, shape, 29 + 2 * Math.sin(t * 5 + i));
    });
  }, cam);
  F.cels((P) => K.dust(P, t, { n: 90, big: 8, seed: 61, speed: -0.8, k: 0.8 }));
  return { ...K.LOOK, bloom: 0.55, vig: 0.56, flash: Math.max(0.35 * (1 - smooth(CUT, CUT + 0.12, t)), ...PEELS.map((p) => (t >= p ? 0.14 * Math.exp(-(t - p) * 14) : 0))), flashC: [1, 0.9, 0.7] };
}
